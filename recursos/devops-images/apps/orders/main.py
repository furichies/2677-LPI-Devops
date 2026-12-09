"""Microservicio de pedidos: valida contra el catálogo y demuestra dependencias."""
import asyncio
import itertools
import socket
import time
from contextlib import asynccontextmanager
from datetime import datetime, timezone

import httpx
from fastapi import FastAPI, HTTPException, Request
from prometheus_client import Counter, Histogram
from pydantic import BaseModel, Field

from common.config import APP_VERSION, CATALOG_URL, HTTP_TIMEOUT, SERVICE_NAME
from common.logging_utils import get_logger, setup_logging
from common.metrics import REGISTRY, metrics_response
from common.middleware import ObservabilityMiddleware

setup_logging()
logger = get_logger(__name__)

ORDERS: list[dict] = []
ORDER_SEQ = itertools.count(1)
LOCK = asyncio.Lock()

ORDERS_CREATED = Counter(
    "orders_created_total",
    "Pedidos creados por estado.",
    ["service", "status"],
    registry=REGISTRY,
)
CATALOG_CALLS = Counter(
    "catalog_calls_total",
    "Llamadas al servicio de catálogo.",
    ["service", "result"],
    registry=REGISTRY,
)
CATALOG_LATENCY = Histogram(
    "catalog_call_duration_seconds",
    "Latencia de las llamadas al catálogo.",
    ["service"],
    buckets=(0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1.0, 2.5, 5.0),
    registry=REGISTRY,
)


class PedidoIn(BaseModel):
    producto_id: int = Field(gt=0)
    cantidad: int = Field(gt=0, le=99)


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.http = httpx.AsyncClient(timeout=httpx.Timeout(HTTP_TIMEOUT, connect=1.0))
    logger.info(
        "pedidos iniciado",
        extra={"event": "startup"},
    )
    yield
    await app.state.http.aclose()


app = FastAPI(
    title="DevOps Orders Service",
    version=APP_VERSION,
    description="Crea pedidos validando el producto contra el servicio de catálogo.",
    lifespan=lifespan,
)
app.add_middleware(ObservabilityMiddleware)


async def _catalog_product(request: Request, producto_id: int) -> dict:
    url = f"{CATALOG_URL}/productos/{producto_id}"
    started = time.perf_counter()
    try:
        response = await request.app.state.http.get(url)
    except httpx.RequestError as exc:
        CATALOG_CALLS.labels(service=SERVICE_NAME, result="error").inc()
        logger.error(
            "catálogo no disponible",
            extra={"event": "catalog_error", "product_id": producto_id, "catalog_status": "error"},
        )
        raise HTTPException(status_code=503, detail="Catálogo no disponible") from exc
    finally:
        CATALOG_LATENCY.labels(service=SERVICE_NAME).observe(time.perf_counter() - started)

    if response.status_code == 404:
        CATALOG_CALLS.labels(service=SERVICE_NAME, result="not_found").inc()
        raise HTTPException(status_code=404, detail=f"Producto {producto_id} no existe")
    if response.status_code != 200:
        CATALOG_CALLS.labels(service=SERVICE_NAME, result="bad_status").inc()
        raise HTTPException(status_code=502, detail="Respuesta inválida del catálogo")

    CATALOG_CALLS.labels(service=SERVICE_NAME, result="ok").inc()
    return response.json()


@app.get("/", tags=["info"])
async def index():
    return {
        "service": SERVICE_NAME,
        "version": APP_VERSION,
        "catalog_url": CATALOG_URL,
        "endpoints": ["POST /pedidos", "GET /pedidos", "/healthz", "/readyz", "/metrics"],
        "docs": "/docs",
    }


@app.get("/healthz", tags=["salud"])
async def healthz():
    return {"status": "ok", "service": SERVICE_NAME, "version": APP_VERSION}


@app.get("/readyz", tags=["salud"])
async def readyz(request: Request):
    try:
        response = await request.app.state.http.get(f"{CATALOG_URL}/healthz", timeout=1.0)
        if response.status_code == 200:
            return {"status": "ready", "service": SERVICE_NAME, "catalog": "ok"}
    except httpx.RequestError:
        pass
    raise HTTPException(status_code=503, detail="Catálogo no disponible")


@app.get("/info", tags=["salud"])
async def info():
    return {
        "service": SERVICE_NAME,
        "version": APP_VERSION,
        "hostname": socket.gethostname(),
        "pedidos": len(ORDERS),
        "catalog_url": CATALOG_URL,
        "timestamp": _now(),
    }


@app.post("/pedidos", status_code=201, tags=["pedidos"])
async def crear_pedido(payload: PedidoIn, request: Request):
    producto = await _catalog_product(request, payload.producto_id)
    if producto["stock"] < payload.cantidad:
        ORDERS_CREATED.labels(service=SERVICE_NAME, status="sin_stock").inc()
        raise HTTPException(
            status_code=409,
            detail=f"Stock insuficiente: quedan {producto['stock']} unidades",
        )

    async with LOCK:
        pedido = {
            "id": next(ORDER_SEQ),
            "producto_id": producto["id"],
            "producto": producto["nombre"],
            "cantidad": payload.cantidad,
            "precio_unitario": producto["precio"],
            "total": round(producto["precio"] * payload.cantidad, 2),
            "estado": "creado",
            "creado_en": _now(),
        }
        ORDERS.append(pedido)

    ORDERS_CREATED.labels(service=SERVICE_NAME, status="ok").inc()
    logger.info(
        "pedido creado",
        extra={
            "event": "order_created",
            "order_id": pedido["id"],
            "product_id": pedido["producto_id"],
            "catalog_status": "ok",
        },
    )
    return pedido


@app.get("/pedidos", tags=["pedidos"])
async def listar_pedidos():
    return {"total": len(ORDERS), "items": ORDERS}


@app.get("/pedidos/{pedido_id}", tags=["pedidos"])
async def obtener_pedido(pedido_id: int):
    for pedido in ORDERS:
        if pedido["id"] == pedido_id:
            return pedido
    raise HTTPException(status_code=404, detail=f"Pedido {pedido_id} no encontrado")


@app.post("/pedidos/reset", tags=["administración"])
async def reset_pedidos():
    async with LOCK:
        ORDERS.clear()
        global ORDER_SEQ
        ORDER_SEQ = itertools.count(1)
    return {"status": "reset", "pedidos": 0}


@app.get("/metrics", include_in_schema=False)
async def metrics():
    return metrics_response()
