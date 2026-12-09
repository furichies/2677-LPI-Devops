"""Backend de la demo 701.5.

Expone una "base de datos" de productos en SQLite (en /tmp, sin volumen) y
exige un token válido. No conoce las credenciales: valida el token preguntando
al middleware (introspección), que es una llamada servicio a servicio real.
"""

import datetime as dt
import os
import random
import sqlite3
import time

import requests
from flask import Flask, jsonify, request

SERVICE = "backend"
MIDDLEWARE_URL = os.getenv("MIDDLEWARE_URL", "http://middleware:8000").rstrip("/")
DB_PATH = os.getenv("DB_PATH", "/tmp/app.db")
PORT = int(os.getenv("PORT", "8000"))

SEED = [
    ("Teclado mecánico", 79.90),
    ("Ratón inalámbrico", 24.50),
    ("Monitor 27\"", 219.00),
    ("Cable USB-C", 9.95),
    ("Hub USB 4 puertos", 34.00),
]

CATALOGO = [
    ("Webcam 1080p", 49.90),
    ("SSD externo 1 TB", 109.00),
    ("Soporte de portátil", 19.90),
    ("Auriculares USB", 29.90),
    ("Dock USB-C", 89.00),
]

app = Flask(__name__)


def log(msg: str) -> None:
    print(f"[{SERVICE}] {msg}", flush=True)


def connect() -> sqlite3.Connection:
    con = sqlite3.connect(DB_PATH, timeout=5)
    con.row_factory = sqlite3.Row
    return con


def init_db() -> None:
    with connect() as con:
        con.execute(
            """
            CREATE TABLE IF NOT EXISTS products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                price REAL NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        total = con.execute("SELECT COUNT(*) FROM products").fetchone()[0]
        if total == 0:
            ahora = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
            con.executemany(
                "INSERT INTO products (name, price, created_at) VALUES (?, ?, ?)",
                [(n, p, ahora) for n, p in SEED],
            )
            log(f"base de datos inicializada con {len(SEED)} filas en {DB_PATH}")
        else:
            log(f"base de datos existente con {total} filas en {DB_PATH}")


def verify_token(authorization: str | None):
    """Devuelve (usuario, info_traza) o (None, info_traza) si no es válido."""
    if not authorization or not authorization.lower().startswith("bearer "):
        return None, {
            "service": "middleware",
            "status": 401,
            "ms": 0,
            "note": "sin cabecera Authorization: Bearer",
        }

    token = authorization.split(" ", 1)[1].strip()
    started = time.perf_counter()
    try:
        resp = requests.post(
            f"{MIDDLEWARE_URL}/introspect",
            json={"token": token},
            timeout=3,
        )
    except requests.RequestException as exc:
        ms = round((time.perf_counter() - started) * 1000)
        log(f"introspección fallida: {exc}")
        return None, {
            "service": "middleware",
            "status": "ERR",
            "ms": ms,
            "note": f"middleware inaccesible: {exc.__class__.__name__}",
        }

    ms = round((time.perf_counter() - started) * 1000)
    body = resp.json() if resp.content else {}
    info = {
        "service": "middleware",
        "status": resp.status_code,
        "ms": ms,
        "note": "introspección del token desde el backend",
    }
    if resp.status_code == 200 and body.get("active"):
        info["user"] = body.get("user")
        return body.get("user"), info
    info["note"] = f"token no activo ({body.get('reason', 'desconocido')})"
    return None, info


def rows_to_dicts(rows) -> list[dict]:
    return [dict(row) for row in rows]


@app.get("/")
def index():
    return jsonify(
        service=SERVICE,
        descripcion="Productos en SQLite; requiere token emitido por el middleware",
        endpoints={
            "GET /products": "lista de productos (requiere Bearer)",
            "POST /products": "inserta un producto (requiere Bearer)",
            "GET /healthz": "estado del servicio y de la base de datos",
        },
    )


@app.get("/healthz")
def healthz():
    try:
        with connect() as con:
            total = con.execute("SELECT COUNT(*) FROM products").fetchone()[0]
    except sqlite3.Error as exc:
        return jsonify(status="error", service=SERVICE, error=str(exc)), 503
    return jsonify(status="ok", service=SERVICE, db="sqlite", rows=total)


@app.get("/products")
def list_products():
    user, auth = verify_token(request.headers.get("Authorization"))
    if not user:
        return (
            jsonify(
                error="no autorizado",
                detalle="el backend no pudo validar el token con el middleware",
                auth=auth,
            ),
            503 if auth.get("status") == "ERR" else 401,
        )

    with connect() as con:
        rows = con.execute(
            "SELECT id, name, price, created_at FROM products ORDER BY id"
        ).fetchall()

    log(f"consulta de {user}: {len(rows)} filas")
    return jsonify(
        products=rows_to_dicts(rows),
        count=len(rows),
        auth=auth,
        db={"engine": "sqlite", "path": DB_PATH, "persistente": False},
    )


@app.post("/products")
def add_product():
    user, auth = verify_token(request.headers.get("Authorization"))
    if not user:
        return (
            jsonify(error="no autorizado", auth=auth),
            503 if auth.get("status") == "ERR" else 401,
        )

    name, price = random.choice(CATALOGO)
    price = round(price + random.uniform(-3, 3), 2)
    ahora = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")

    with connect() as con:
        cur = con.execute(
            "INSERT INTO products (name, price, created_at) VALUES (?, ?, ?)",
            (name, price, ahora),
        )
        new_id = cur.lastrowid
        rows = con.execute(
            "SELECT id, name, price, created_at FROM products ORDER BY id"
        ).fetchall()

    log(f"inserción de {user}: {name} ({new_id})")
    return (
        jsonify(
            inserted={"id": new_id, "name": name, "price": price, "created_at": ahora},
            products=rows_to_dicts(rows),
            count=len(rows),
            auth=auth,
            db={"engine": "sqlite", "path": DB_PATH, "persistente": False},
        ),
        201,
    )


if __name__ == "__main__":
    init_db()
    log(f"escuchando en :{PORT} middleware={MIDDLEWARE_URL}")
    app.run(host="0.0.0.0", port=PORT)
