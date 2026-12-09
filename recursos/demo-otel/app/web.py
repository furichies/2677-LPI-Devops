"""aula-web — frontend mínimo que llama a aula-api y propaga el contexto OTel."""

import logging
import os
import time

import httpx
from fastapi import FastAPI
from fastapi.responses import JSONResponse
from opentelemetry import trace

from .tracing import setup_logging, setup_tracing

BACKEND_URL = os.getenv("BACKEND_URL", "http://api:8080").rstrip("/")

app = FastAPI(title="aula-web", version="1.0.0")
setup_logging("web")
setup_tracing(app, "web")

log = logging.getLogger("aula-web")
tracer = trace.get_tracer("aula-web")


@app.get("/healthz")
def healthz() -> dict:
    return {"estado": "ok", "servicio": "web", "backend": BACKEND_URL}


@app.get("/pedido")
def pedido(falla: int = 0):
    """Llama al backend y devuelve el resultado; propaga `traceparent` vía httpx."""
    with tracer.start_as_current_span("web.llamar_api") as span:
        span.set_attribute("web.backend", BACKEND_URL)
        span.set_attribute("pedido.falla", bool(falla))
        inicio = time.perf_counter()

        try:
            respuesta = httpx.get(
                f"{BACKEND_URL}/pedido", params={"falla": falla}, timeout=5.0
            )
        except httpx.HTTPError as exc:
            log.error("backend inaccesible: %s", exc)
            return JSONResponse(
                status_code=502,
                content={
                    "estado": "error",
                    "servicio": "web",
                    "detalle": f"backend inaccesible: {exc}",
                },
            )

        latencia = round((time.perf_counter() - inicio) * 1000, 1)
        span.set_attribute("web.backend.status", respuesta.status_code)
        span.set_attribute("web.latencia_ms", latencia)

        if respuesta.status_code >= 500:
            log.error(
                "backend devolvio status=%s latencia_ms=%s",
                respuesta.status_code,
                latencia,
            )
            return JSONResponse(
                status_code=502,
                content={
                    "estado": "error",
                    "servicio": "web",
                    "backend_status": respuesta.status_code,
                    "latencia_ms": latencia,
                },
            )

        log.info(
            "pedido atendido status=%s latencia_ms=%s",
            respuesta.status_code,
            latencia,
        )
        return {
            "estado": "ok",
            "servicio": "web",
            "latencia_ms": latencia,
            "api": respuesta.json(),
        }
