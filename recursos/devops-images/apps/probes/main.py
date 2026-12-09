"""Aplicación mínima para demostrar sondas de Kubernetes.

Práctica 701.1 (demostración). Separa a propósito los dos conceptos:

* ``/healthz``  -> **liveness**: ¿el proceso está vivo? No consulta dependencias.
* ``/readyz``   -> **readiness**: ¿puede recibir tráfico? Puede fallar sin que el
  proceso muera (dependencia caída, arranque incompleto, mantenimiento).

Los endpoints ``/admin/*`` permiten romper y arreglar cada sonda a voluntad para
ver el efecto en los *endpoints* del Service y en el contador de reinicios.
"""

import os
import socket
import urllib.error
import urllib.request

from fastapi import FastAPI, HTTPException, Query

SERVICE_NAME = os.getenv("SERVICE_NAME", "probes")
APP_VERSION = os.getenv("APP_VERSION", "dev")
DEPENDENCY_URL = os.getenv("DEPENDENCY_URL", "").strip()
INSTANCE = socket.gethostname()

app = FastAPI(
    title="Aula · sondas de salud",
    version=APP_VERSION,
    description="701.1: liveness frente a readiness, con fallo provocado a voluntad.",
)

_estado = {"live": True, "ready": True}


@app.get("/", tags=["info"])
def raiz():
    return {
        "service": SERVICE_NAME,
        "version": APP_VERSION,
        "instance": INSTANCE,
        "estado": _estado,
        "dependency": DEPENDENCY_URL or None,
    }


@app.get("/healthz", tags=["salud"])
def healthz():
    """Liveness: si falla, Kubernetes **reinicia** el contenedor."""
    if not _estado["live"]:
        raise HTTPException(status_code=503, detail="liveness desactivada a propósito")
    return {"status": "ok", "instance": INSTANCE}


@app.get("/readyz", tags=["salud"])
def readyz():
    """Readiness: si falla, Kubernetes **saca el pod del Service** (no lo reinicia)."""
    if not _estado["ready"]:
        raise HTTPException(status_code=503, detail="readiness desactivada a propósito")
    if DEPENDENCY_URL:
        try:
            with urllib.request.urlopen(DEPENDENCY_URL, timeout=1) as resp:
                if resp.status >= 500:
                    raise HTTPException(status_code=503, detail="dependencia no disponible")
        except (urllib.error.URLError, OSError) as exc:
            raise HTTPException(status_code=503, detail=f"dependencia no disponible: {exc}") from exc
    return {"status": "ready", "instance": INSTANCE}


@app.post("/admin/break", tags=["admin"])
def romper(target: str = Query("ready", pattern="^(ready|live|both)$")):
    if target in {"ready", "both"}:
        _estado["ready"] = False
    if target in {"live", "both"}:
        _estado["live"] = False
    return {"instance": INSTANCE, "estado": _estado}


@app.post("/admin/fix", tags=["admin"])
def arreglar():
    _estado["ready"] = True
    _estado["live"] = True
    return {"instance": INSTANCE, "estado": _estado}


@app.get("/admin/state", tags=["admin"])
def estado():
    return {"instance": INSTANCE, "estado": _estado}
