"""Middleware de autenticación de la demo 701.5.

Emite un token firmado tras validar usuario/clave y lo valida para el backend
(introspección). Es el único servicio que conoce las credenciales.
"""

import os

from flask import Flask, jsonify, request
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer

SERVICE = "middleware"
AUTH_USER = os.getenv("AUTH_USER", "student")
AUTH_PASSWORD = os.getenv("AUTH_PASSWORD", "student")
TOKEN_TTL = int(os.getenv("TOKEN_TTL", "3600"))
SECRET_KEY = os.getenv("SECRET_KEY", "demo-7015")
PORT = int(os.getenv("PORT", "8000"))
SALT = "demo-7015-token"

app = Flask(__name__)
serializer = URLSafeTimedSerializer(SECRET_KEY, salt=SALT)


def log(msg: str) -> None:
    print(f"[{SERVICE}] {msg}", flush=True)


@app.get("/")
def index():
    return jsonify(
        service=SERVICE,
        descripcion="Autenticación: emite y valida tokens de la demo 701.5",
        endpoints={
            "POST /login": "usuario y clave -> token",
            "POST /introspect": "token -> ¿sigue activo?",
            "GET /healthz": "estado del servicio",
        },
    )


@app.get("/healthz")
def healthz():
    return jsonify(status="ok", service=SERVICE)


@app.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    username = str(data.get("username", ""))
    password = str(data.get("password", ""))

    if username != AUTH_USER or password != AUTH_PASSWORD:
        log(f"login rechazado usuario={username!r}")
        return jsonify(error="credenciales inválidas"), 401

    token = serializer.dumps({"sub": username})
    log(f"login OK usuario={username} ttl={TOKEN_TTL}s")
    return jsonify(
        token=token,
        token_type="Bearer",
        expires_in=TOKEN_TTL,
        user=username,
    )


@app.post("/introspect")
def introspect():
    data = request.get_json(silent=True) or {}
    token = str(data.get("token", ""))

    try:
        payload = serializer.loads(token, max_age=TOKEN_TTL)
    except SignatureExpired:
        log("introspección: token caducado")
        return jsonify(active=False, reason="expired")
    except BadSignature:
        log("introspección: token inválido")
        return jsonify(active=False, reason="invalid")

    log(f"introspección: token válido usuario={payload.get('sub')}")
    return jsonify(active=True, user=payload.get("sub"), expires_in=TOKEN_TTL)


if __name__ == "__main__":
    log(f"escuchando en :{PORT} usuario={AUTH_USER} ttl={TOKEN_TTL}s")
    app.run(host="0.0.0.0", port=PORT)
