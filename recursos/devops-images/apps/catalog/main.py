"""Microservicio de catálogo: productos, búsqueda y métricas."""
import socket
from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException, Query
from prometheus_client import Counter

from common.config import APP_VERSION, SERVICE_NAME
from common.data import seed_products
from common.logging_utils import get_logger, setup_logging
from common.metrics import REGISTRY, metrics_response
from common.middleware import ObservabilityMiddleware

setup_logging()
logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("catálogo iniciado", extra={"event": "startup"})
    yield


app = FastAPI(
    title="DevOps Catalog Service",
    version=APP_VERSION,
    description="Microservicio de catálogo de productos de la demo.",
    lifespan=lifespan,
)
app.add_middleware(ObservabilityMiddleware)

PRODUCTS = seed_products()

LOOKUPS = Counter(
    "catalog_lookups_total",
    "Consultas de producto por ID.",
    ["service", "result"],
    registry=REGISTRY,
)
SEARCHES = Counter(
    "catalog_searches_total",
    "Búsquedas de productos.",
    ["service"],
    registry=REGISTRY,
)


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


@app.get("/", tags=["info"])
async def index():
    return {
        "service": SERVICE_NAME,
        "version": APP_VERSION,
        "endpoints": ["/productos", "/productos/{id}", "/buscar?q=", "/healthz", "/metrics"],
        "docs": "/docs",
    }


@app.get("/healthz", tags=["salud"])
async def healthz():
    return {"status": "ok", "service": SERVICE_NAME, "version": APP_VERSION}


@app.get("/readyz", tags=["salud"])
async def readyz():
    return {"status": "ready", "service": SERVICE_NAME, "productos": len(PRODUCTS)}


@app.get("/info", tags=["salud"])
async def info():
    return {
        "service": SERVICE_NAME,
        "version": APP_VERSION,
        "hostname": socket.gethostname(),
        "productos": len(PRODUCTS),
        "timestamp": _now(),
    }


@app.get("/productos", tags=["productos"])
async def listar(categoria: str | None = Query(default=None, max_length=40)):
    items = PRODUCTS
    if categoria:
        items = [p for p in items if p["categoria"].lower() == categoria.lower()]
    return {"total": len(items), "items": items}


@app.get("/buscar", tags=["productos"])
async def buscar(q: str = Query(min_length=1, max_length=60)):
    SEARCHES.labels(service=SERVICE_NAME).inc()
    needle = q.lower()
    items = [
        p
        for p in PRODUCTS
        if needle in p["nombre"].lower() or needle in p["categoria"].lower()
    ]
    return {"consulta": q, "total": len(items), "items": items}


@app.get("/productos/{producto_id}", tags=["productos"])
async def detalle(producto_id: int):
    for producto in PRODUCTS:
        if producto["id"] == producto_id:
            LOOKUPS.labels(service=SERVICE_NAME, result="found").inc()
            return producto
    LOOKUPS.labels(service=SERVICE_NAME, result="not_found").inc()
    raise HTTPException(status_code=404, detail=f"Producto {producto_id} no encontrado")


@app.get("/metrics", include_in_schema=False)
async def metrics():
    return metrics_response()
