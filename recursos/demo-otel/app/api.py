"""aula-api — backend mínimo instrumentado con OpenTelemetry (OTLP)."""

import logging
import random
import time

from fastapi import FastAPI
from fastapi.responses import JSONResponse
from opentelemetry import trace

from .tracing import setup_logging, setup_tracing

app = FastAPI(title="aula-api", version="1.0.0")
setup_logging("api")
setup_tracing(app, "api")

log = logging.getLogger("aula-api")
tracer = trace.get_tracer("aula-api")


@app.get("/healthz")
def healthz() -> dict:
    return {"estado": "ok", "servicio": "api"}


@app.get("/pedido")
def pedido(falla: int = 0, delay: float = 0.05):
    """Procesa un pedido. `?falla=1` fuerza un error 500; `delay` añade latencia."""
    pausa = max(0.0, min(delay, 2.0))
    with tracer.start_as_current_span("api.procesar_pedido") as span:
        span.set_attribute("pedido.falla", bool(falla))
        span.set_attribute("pedido.delay_ms", round(pausa * 1000, 1))
        time.sleep(pausa)

        if falla:
            log.error("pedido fallido por ?falla=1")
            return JSONResponse(
                status_code=500,
                content={
                    "estado": "error",
                    "servicio": "api",
                    "detalle": "fallo simulado",
                },
            )

        pedido_id = random.randint(1000, 9999)
        log.info("pedido procesado id=%s", pedido_id)
        return {"estado": "ok", "servicio": "api", "pedido_id": pedido_id}
