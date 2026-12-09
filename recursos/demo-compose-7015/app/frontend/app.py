"""Frontend de la demo 701.5.

Página mínima con formulario de login, botones para consultar o añadir filas y
un panel de trazas que muestra, paso a paso, qué servicio habló con cuál.
"""

import os
import time

import requests
from flask import Flask, render_template, request, session

SERVICE = "frontend"
MIDDLEWARE_URL = os.getenv("MIDDLEWARE_URL", "http://middleware:8000").rstrip("/")
BACKEND_URL = os.getenv("BACKEND_URL", "http://backend:8000").rstrip("/")
PORT = int(os.getenv("PORT", "8080"))

app = Flask(__name__)
app.secret_key = os.getenv("FLASK_SECRET", "demo-7015-frontend")


def log(msg: str) -> None:
    print(f"[{SERVICE}] {msg}", flush=True)


def call(service: str, method: str, url: str, **kwargs):
    """Llama a otro servicio y devuelve (status, body, ms, error)."""
    started = time.perf_counter()
    try:
        resp = requests.request(method, url, timeout=4, **kwargs)
    except requests.RequestException as exc:
        ms = round((time.perf_counter() - started) * 1000)
        log(f"{method} {url} -> error {exc.__class__.__name__}")
        return "ERR", {}, ms, str(exc)

    ms = round((time.perf_counter() - started) * 1000)
    try:
        body = resp.json()
    except ValueError:
        body = {}
    log(f"{method} {url} -> {resp.status_code} ({ms} ms)")
    return resp.status_code, body, ms, None


def render_page(**extra):
    return render_template(
        "index.html",
        urls={"middleware": MIDDLEWARE_URL, "backend": BACKEND_URL},
        **extra,
    )


@app.get("/healthz")
def healthz():
    return {"status": "ok", "service": SERVICE}


@app.get("/")
def index():
    return render_page(
        user=session.get("user"),
        products=None,
        trace=[],
        message=None,
        message_kind="info",
        count=None,
        db_info=None,
    )


@app.post("/login")
def login():
    username = request.form.get("username", "").strip()
    password = request.form.get("password", "")

    status, body, ms, error = call(
        "middleware",
        "POST",
        f"{MIDDLEWARE_URL}/login",
        json={"username": username, "password": password},
    )
    trace = [
        {
            "step": 1,
            "service": "middleware",
            "method": "POST /login",
            "status": status,
            "ms": ms,
            "note": f"usuario={username or '(vacío)'}",
        }
    ]

    if error or status != 200:
        detalle = error or body.get("error", "credenciales inválidas")
        log(f"login fallido: {detalle}")
        return render_page(
            user=None,
            products=None,
            trace=trace,
            message=f"No se pudo autenticar: {detalle}",
            message_kind="error",
            count=None,
            db_info=None,
        )

    session["token"] = body["token"]
    session["user"] = body.get("user", username)
    log(f"sesión iniciada para {session['user']}")
    return render_page(
        user=session["user"],
        products=None,
        trace=trace,
        message=f"Token recibido del middleware para {session['user']}.",
        message_kind="ok",
        count=None,
        db_info=None,
    )


@app.post("/query")
def query():
    token = session.get("token")
    if not token:
        return render_page(
            user=None,
            products=None,
            trace=[],
            message="Primero hay que autenticarse en el middleware.",
            message_kind="error",
            count=None,
            db_info=None,
        )

    status, body, ms, error = call(
        "backend",
        "GET",
        f"{BACKEND_URL}/products",
        headers={"Authorization": f"Bearer {token}"},
    )
    trace = [
        {
            "step": 1,
            "service": "backend",
            "method": "GET /products",
            "status": status,
            "ms": ms,
            "note": "consulta con Authorization: Bearer",
        }
    ]
    auth = body.get("auth") if isinstance(body, dict) else None
    if auth:
        trace.append(
            {
                "step": 2,
                "service": "middleware",
                "method": "POST /introspect",
                "status": auth.get("status"),
                "ms": auth.get("ms"),
                "note": auth.get("note", "introspección desde el backend"),
                "user": auth.get("user"),
            }
        )

    if error or status != 200:
        detalle = error or body.get("error", f"HTTP {status}")
        if auth and auth.get("status") == "ERR":
            detalle = "el backend no alcanza el middleware"
        return render_page(
            user=session.get("user"),
            products=None,
            trace=trace,
            message=f"Consulta fallida: {detalle}",
            message_kind="error",
            count=None,
            db_info=None,
        )

    return render_page(
        user=session.get("user"),
        products=body.get("products", []),
        trace=trace,
        message=f"{body.get('count', 0)} filas devueltas por el backend.",
        message_kind="ok",
        count=body.get("count"),
        db_info=body.get("db"),
    )


@app.post("/add")
def add():
    token = session.get("token")
    if not token:
        return render_page(
            user=None,
            products=None,
            trace=[],
            message="Primero hay que autenticarse en el middleware.",
            message_kind="error",
            count=None,
            db_info=None,
        )

    status, body, ms, error = call(
        "backend",
        "POST",
        f"{BACKEND_URL}/products",
        headers={"Authorization": f"Bearer {token}"},
    )
    trace = [
        {
            "step": 1,
            "service": "backend",
            "method": "POST /products",
            "status": status,
            "ms": ms,
            "note": "inserción con Authorization: Bearer",
        }
    ]
    auth = body.get("auth") if isinstance(body, dict) else None
    if auth:
        trace.append(
            {
                "step": 2,
                "service": "middleware",
                "method": "POST /introspect",
                "status": auth.get("status"),
                "ms": auth.get("ms"),
                "note": auth.get("note", "introspección desde el backend"),
                "user": auth.get("user"),
            }
        )

    if error or status not in (200, 201):
        detalle = error or body.get("error", f"HTTP {status}")
        return render_page(
            user=session.get("user"),
            products=None,
            trace=trace,
            message=f"No se pudo insertar: {detalle}",
            message_kind="error",
            count=None,
            db_info=None,
        )

    inserted = body.get("inserted", {})
    return render_page(
        user=session.get("user"),
        products=body.get("products", []),
        trace=trace,
        message=f"Fila insertada: {inserted.get('name')} ({inserted.get('price')} €).",
        message_kind="ok",
        count=body.get("count"),
        db_info=body.get("db"),
    )


@app.post("/logout")
def logout():
    user = session.pop("user", None)
    session.pop("token", None)
    log(f"sesión cerrada para {user}")
    return render_page(
        user=None,
        products=None,
        trace=[],
        message="Sesión cerrada; el token se ha descartado en el navegador.",
        message_kind="info",
        count=None,
        db_info=None,
    )


if __name__ == "__main__":
    log(f"escuchando en :{PORT} middleware={MIDDLEWARE_URL} backend={BACKEND_URL}")
    app.run(host="0.0.0.0", port=PORT)
