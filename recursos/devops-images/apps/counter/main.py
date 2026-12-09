"""Contador para demostrar estado en memoria frente a estado externalizado.

Práctica 701.1. El mismo binario se comporta de dos maneras según ``MODE``:

``MODE=memory``
    El contador vive en una variable del proceso. Dos réplicas no lo comparten y
    al reiniciar el contenedor se pierde: es el ejemplo de servicio **con estado**.

``MODE=redis``
    El contador vive en Redis. Cualquier réplica lee y escribe el mismo valor y
    sobrevive al reinicio: ejemplo de **estado externalizado**.
"""

import os
import socket

import redis
from fastapi import FastAPI, HTTPException

SERVICE_NAME = os.getenv("SERVICE_NAME", "counter")
APP_VERSION = os.getenv("APP_VERSION", "dev")
MODE = os.getenv("MODE", "memory").lower()
REDIS_URL = os.getenv("REDIS_URL", "redis://redis:6379/0")
KEY = os.getenv("COUNTER_KEY", "aula:contador")
INSTANCE = os.getenv("INSTANCE_ID") or socket.gethostname()

if MODE not in {"memory", "redis"}:
    raise RuntimeError(f"MODE debe ser memory o redis, no {MODE!r}")

app = FastAPI(
    title="Aula · contador con y sin estado",
    version=APP_VERSION,
    description="701.1: estado en el proceso frente a estado externalizado en Redis.",
)

_EN_MEMORIA = {"count": 0}
_redis = (
    redis.Redis.from_url(REDIS_URL, socket_timeout=2, socket_connect_timeout=2)
    if MODE == "redis"
    else None
)


def _contar() -> int:
    if MODE == "memory":
        _EN_MEMORIA["count"] += 1
        return _EN_MEMORIA["count"]
    try:
        return int(_redis.incr(KEY))
    except redis.RedisError as exc:  # Redis caído: el servicio no puede atender
        raise HTTPException(status_code=503, detail=f"Redis no disponible: {exc}") from exc


def _leer() -> int:
    if MODE == "memory":
        return _EN_MEMORIA["count"]
    try:
        return int(_redis.get(KEY) or 0)
    except redis.RedisError as exc:
        raise HTTPException(status_code=503, detail=f"Redis no disponible: {exc}") from exc


@app.get("/healthz", tags=["salud"])
def healthz():
    """Liveness: no toca dependencias, solo dice que el proceso responde."""
    return {"status": "ok", "service": SERVICE_NAME, "version": APP_VERSION}


@app.get("/readyz", tags=["salud"])
def readyz():
    """Readiness: si el contador está en Redis, comprueba que Redis responde."""
    if MODE == "redis":
        try:
            _redis.ping()
        except redis.RedisError as exc:
            raise HTTPException(status_code=503, detail=f"Redis no disponible: {exc}") from exc
    return {"status": "ready", "mode": MODE}


@app.get("/info", tags=["info"])
def info():
    return {
        "service": SERVICE_NAME,
        "version": APP_VERSION,
        "mode": MODE,
        "instance": INSTANCE,
        "count": _leer(),
    }


@app.post("/increment", tags=["contador"])
@app.get("/increment", tags=["contador"])
def increment():
    return {"instance": INSTANCE, "mode": MODE, "count": _contar()}


@app.post("/reset", tags=["contador"])
def reset():
    if MODE == "memory":
        _EN_MEMORIA["count"] = 0
    else:
        _redis.delete(KEY)
    return {"instance": INSTANCE, "mode": MODE, "count": 0}
