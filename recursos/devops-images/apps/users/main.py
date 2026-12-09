"""Servicio de registro de usuarios sin estado, con JWT y PostgreSQL.

Práctica 701.1. El servicio **no guarda sesiones**: emite un JWT firmado y lo
valida en cada petición. Los datos viven en PostgreSQL, nunca en el contenedor.

La columna ``phone`` se escribe/lee de forma distinta según ``COMPAT``, para
poder demostrar la migración *expand -> migrate -> contract* con **una sola
imagen**:

``COMPAT=legacy``  versión antigua: solo conoce ``telefono``.
``COMPAT=dual``    versión nueva escribiendo en las dos columnas (transición).
``COMPAT=phone``   versión final: solo conoce ``phone``.
"""

import base64
import hashlib
import hmac
import os
import re
import secrets
from datetime import datetime, timedelta, timezone

import jwt
import psycopg
from fastapi import Depends, FastAPI, Header, HTTPException, status
from pydantic import BaseModel, Field

SERVICE_NAME = os.getenv("SERVICE_NAME", "users")
APP_VERSION = os.getenv("APP_VERSION", "dev")
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:aula@pg:5432/aula")
JWT_SECRET = os.getenv("JWT_SECRET", "aula-secret")
JWT_ALG = "HS256"
JWT_TTL = int(os.getenv("JWT_TTL", "1800"))
COMPAT = os.getenv("COMPAT", "legacy").lower()
PBKDF2_ITER = int(os.getenv("PBKDF2_ITER", "200000"))
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]{2,}$")

if COMPAT not in {"legacy", "dual", "phone"}:
    raise RuntimeError(f"COMPAT debe ser legacy, dual o phone, no {COMPAT!r}")

app = FastAPI(
    title="Aula · registro de usuarios sin estado",
    version=APP_VERSION,
    description="701.1: alta de usuarios, hash de contraseña, JWT y PostgreSQL.",
)


# --------------------------------------------------------------------------- #
# Contraseñas: pbkdf2_sha256 con sal aleatoria (sin dependencias externas)
# --------------------------------------------------------------------------- #
def _b64(datos: bytes) -> str:
    return base64.b64encode(datos).decode("ascii")


def hash_password(password: str) -> str:
    sal = secrets.token_bytes(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode(), sal, PBKDF2_ITER)
    return f"pbkdf2_sha256${PBKDF2_ITER}${_b64(sal)}${_b64(dk)}"


def verify_password(password: str, almacenado: str) -> bool:
    try:
        algoritmo, iteraciones, sal_b64, hash_b64 = almacenado.split("$", 3)
    except ValueError:
        return False
    if algoritmo != "pbkdf2_sha256":
        return False
    dk = hashlib.pbkdf2_hmac(
        "sha256", password.encode(), base64.b64decode(sal_b64), int(iteraciones)
    )
    return hmac.compare_digest(_b64(dk), hash_b64)


# --------------------------------------------------------------------------- #
# Base de datos
# --------------------------------------------------------------------------- #
def _sql_insert() -> str:
    if COMPAT == "legacy":
        return (
            "insert into users (email, password_hash, telefono) "
            "values (%s, %s, %s) returning id, email"
        )
    if COMPAT == "dual":
        return (
            "insert into users (email, password_hash, telefono, phone) "
            "values (%s, %s, %s, %s) returning id, email"
        )
    return (
        "insert into users (email, password_hash, phone) "
        "values (%s, %s, %s) returning id, email"
    )


def _sql_select() -> str:
    if COMPAT == "legacy":
        return "select id, email, telefono as phone from users where id = %s"
    if COMPAT == "dual":
        return "select id, email, coalesce(phone, telefono) as phone from users where id = %s"
    return "select id, email, phone from users where id = %s"


def _params_insert(email: str, password_hash: str, phone: str | None) -> tuple:
    if COMPAT == "legacy":
        return (email, password_hash, phone)
    if COMPAT == "dual":
        return (email, password_hash, phone, phone)
    return (email, password_hash, phone)


# --------------------------------------------------------------------------- #
# Modelos
# --------------------------------------------------------------------------- #
class Registro(BaseModel):
    email: str = Field(examples=["ana@aula.lpi"])
    password: str = Field(min_length=6, examples=["secreta"])
    phone: str | None = Field(default=None, examples=["600111222"])


class Usuario(BaseModel):
    id: int
    email: str
    phone: str | None = None


# --------------------------------------------------------------------------- #
# Autenticación
# --------------------------------------------------------------------------- #
def usuario_actual(authorization: str | None = Header(default=None)) -> dict:
    """Valida el JWT **sin consultar la base de datos ni el servicio de login**."""
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Falta el token (cabecera Authorization: Bearer ...)",
            headers={"WWW-Authenticate": "Bearer"},
        )
    token = authorization.split(" ", 1)[1].strip()
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])
    except jwt.ExpiredSignatureError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token caducado",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc
    except jwt.PyJWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Token inválido"
        ) from exc


# --------------------------------------------------------------------------- #
# Endpoints
# --------------------------------------------------------------------------- #
@app.get("/healthz", tags=["salud"])
def healthz():
    """Liveness: barata y sin dependencias (no consulta PostgreSQL)."""
    return {"status": "ok", "service": SERVICE_NAME, "version": APP_VERSION}


@app.get("/readyz", tags=["salud"])
def readyz():
    """Readiness: exige base de datos accesible **y** esquema migrado."""
    try:
        with psycopg.connect(DATABASE_URL, connect_timeout=2) as conn:
            conn.execute("select 1 from users limit 1")
    except psycopg.errors.UndefinedTable as exc:
        raise HTTPException(
            status_code=503, detail="Falta el esquema: ejecuta las migraciones"
        ) from exc
    except psycopg.Error as exc:
        raise HTTPException(status_code=503, detail=f"PostgreSQL no disponible: {exc}") from exc
    return {"status": "ready", "compat": COMPAT}


@app.get("/info", tags=["info"])
def info():
    return {
        "service": SERVICE_NAME,
        "version": APP_VERSION,
        "compat": COMPAT,
        "hint": "COMPAT=legacy|dual|phone simula las versiones de la aplicación",
    }


@app.post("/register", status_code=status.HTTP_201_CREATED, tags=["usuarios"])
def register(datos: Registro):
    if not EMAIL_RE.match(datos.email):
        raise HTTPException(status_code=422, detail="Email no válido")
    try:
        with psycopg.connect(DATABASE_URL, connect_timeout=2) as conn:
            fila = conn.execute(
                _sql_insert(), _params_insert(datos.email, hash_password(datos.password), datos.phone)
            ).fetchone()
    except psycopg.errors.UniqueViolation as exc:
        raise HTTPException(status_code=409, detail="Ese email ya está registrado") from exc
    except psycopg.errors.UndefinedColumn as exc:
        raise HTTPException(
            status_code=503,
            detail=f"El esquema no encaja con COMPAT={COMPAT}: aplica la migración que toca",
        ) from exc
    except psycopg.Error as exc:
        raise HTTPException(status_code=503, detail=f"PostgreSQL no disponible: {exc}") from exc
    return {"id": fila[0], "email": fila[1], "compat": COMPAT}


@app.post("/login", tags=["usuarios"])
def login(datos: Registro):
    try:
        with psycopg.connect(DATABASE_URL, connect_timeout=2) as conn:
            fila = conn.execute(
                "select id, email, password_hash from users where email = %s", (datos.email,)
            ).fetchone()
    except psycopg.Error as exc:
        raise HTTPException(status_code=503, detail=f"PostgreSQL no disponible: {exc}") from exc

    if fila is None or not verify_password(datos.password, fila[2]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Credenciales incorrectas"
        )

    ahora = datetime.now(timezone.utc)
    payload = {
        "sub": str(fila[0]),
        "email": fila[1],
        "iat": ahora,
        "exp": ahora + timedelta(seconds=JWT_TTL),
    }
    token = jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)
    return {"access_token": token, "token_type": "bearer", "expires_in": JWT_TTL}


@app.get("/me", response_model=Usuario, tags=["usuarios"])
def me(claims: dict = Depends(usuario_actual)):
    """Devuelve el usuario del token leyendo de PostgreSQL (no de la sesión)."""
    try:
        with psycopg.connect(DATABASE_URL, connect_timeout=2) as conn:
            fila = conn.execute(_sql_select(), (int(claims["sub"]),)).fetchone()
    except psycopg.Error as exc:
        raise HTTPException(
            status_code=503, detail=f"El esquema no encaja con COMPAT={COMPAT}: {exc}"
        ) from exc
    if fila is None:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return {"id": fila[0], "email": fila[1], "phone": fila[2]}
