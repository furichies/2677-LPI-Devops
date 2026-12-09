"""API de demostración: REST, Swagger, curl y métricas Prometheus."""
import asyncio
import html
import socket
from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException, Query, Request, Response
from fastapi.responses import HTMLResponse, JSONResponse
from prometheus_client import Counter, Gauge
from pydantic import BaseModel, Field

from common.config import APP_VERSION, PORT, SERVICE_NAME
from common.data import seed_products
from common.logging_utils import get_logger, setup_logging
from common.metrics import REGISTRY, metrics_response
from common.middleware import ObservabilityMiddleware

setup_logging()
logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("api-demo iniciada", extra={"event": "startup"})
    yield


app = FastAPI(
    title="DevOps API Demo",
    version=APP_VERSION,
    description="API REST mínima para practicar curl, JSON, códigos HTTP y Prometheus.",
    lifespan=lifespan,
)
app.add_middleware(ObservabilityMiddleware)

PRODUCTS = seed_products()
LOCK = asyncio.Lock()

DEMO_PRODUCTS = Gauge(
    "demo_products",
    "Número de productos disponibles en la API de demostración.",
    ["service"],
    registry=REGISTRY,
)
DEMO_CREATED = Counter(
    "demo_products_created_total",
    "Productos creados mediante POST.",
    ["service"],
    registry=REGISTRY,
)
DEMO_DELETED = Counter(
    "demo_products_deleted_total",
    "Productos eliminados mediante DELETE.",
    ["service"],
    registry=REGISTRY,
)
DEMO_FAILURES = Counter(
    "demo_simulated_failures_total",
    "Fallos simulados para practicar alertas.",
    ["service"],
    registry=REGISTRY,
)
DEMO_PRODUCTS.labels(service=SERVICE_NAME).set(len(PRODUCTS))


class ProductoIn(BaseModel):
    nombre: str = Field(min_length=1, max_length=80)
    categoria: str = Field(min_length=1, max_length=40)
    precio: float = Field(gt=0)
    stock: int = Field(default=0, ge=0, le=100000)


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


@app.get("/", response_class=HTMLResponse, include_in_schema=False)
async def index(request: Request):
    base = str(request.base_url).rstrip("/")
    ejemplos = [
        ("Listar productos", f"curl -s {base}/api/v1/productos"),
        ("Consultar uno", f"curl -s {base}/api/v1/productos/1"),
        ("Buscar", f"curl -s '{base}/api/v1/buscar?q=teclado'"),
        ("Crear", f"curl -s -X POST {base}/api/v1/productos -H 'Content-Type: application/json' -d '{{\"nombre\":\"Producto demo\",\"categoria\":\"demo\",\"precio\":9.99,\"stock\":3}}'"),
        ("Simular error", f"curl -s -o /dev/null -w '%{{http_code}}\\n' {base}/api/v1/fallar"),
        ("Métricas", f"curl -s {base}/metrics | head"),
    ]
    filas = "\n".join(
        f"<tr><td>{html.escape(t)}</td><td><code>{html.escape(c)}</code></td></tr>"
        for t, c in ejemplos
    )
    return HTMLResponse(
        f"""<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>DevOps API Demo</title>
<style>
body{{font-family:system-ui,Segoe UI,Roboto,sans-serif;background:#0f172a;color:#e2e8f0;margin:0;padding:2rem}}
main{{max-width:980px;margin:auto}}
h1{{color:#22d3ee;margin-bottom:.25rem}} h2{{color:#a78bfa;margin-top:2rem}}
a{{color:#67e8f9}} .card{{background:#1e293b;border:1px solid #334155;border-radius:14px;padding:1.2rem;margin:1rem 0}}
code{{background:#020617;color:#fde68a;padding:.15rem .4rem;border-radius:5px;word-break:break-all}}
table{{border-collapse:collapse;width:100%}} td{{border-bottom:1px solid #334155;padding:.6rem;vertical-align:top}}
.badge{{display:inline-block;background:#164e63;color:#a5f3fc;border-radius:99px;padding:.2rem .7rem;font-size:.8rem;margin-right:.4rem}}
</style></head><body><main>
<h1>DevOps API Demo</h1>
<p><span class="badge">servicio: {html.escape(SERVICE_NAME)}</span><span class="badge">versión: {html.escape(APP_VERSION)}</span><span class="badge">puerto: {PORT}</span></p>
<div class="card"><strong>Documentación interactiva:</strong> <a href="/docs">/docs</a> · <a href="/openapi.json">/openapi.json</a> · <a href="/metrics">/metrics</a></div>
<h2>Consultas con curl</h2>
<div class="card"><table>{filas}</table></div>
<h2>Endpoints</h2>
<div class="card"><ul>
<li><code>GET /api/v1/productos</code> — listado, filtro <code>?categoria=</code></li>
<li><code>GET /api/v1/productos/{{id}}</code> — detalle o 404</li>
<li><code>GET /api/v1/buscar?q=texto</code> — búsqueda por nombre o categoría</li>
<li><code>POST /api/v1/productos</code> — crear (JSON)</li>
<li><code>DELETE /api/v1/productos/{{id}}</code> — borrar</li>
<li><code>GET /api/v1/lento?segundos=1.5</code> — latencia artificial</li>
<li><code>GET /api/v1/fallar</code> — error 500 simulado</li>
<li><code>GET /healthz</code> · <code>GET /readyz</code> · <code>GET /info</code></li>
</ul></div>
</main></body></html>"""
    )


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


@app.get("/api/v1/productos", tags=["productos"])
async def listar_productos(categoria: str | None = Query(default=None, max_length=40)):
    items = PRODUCTS
    if categoria:
        items = [p for p in items if p["categoria"].lower() == categoria.lower()]
    return {"total": len(items), "items": items}


@app.get("/api/v1/buscar", tags=["productos"])
async def buscar_productos(q: str = Query(min_length=1, max_length=60)):
    needle = q.lower()
    items = [
        p
        for p in PRODUCTS
        if needle in p["nombre"].lower() or needle in p["categoria"].lower()
    ]
    return {"consulta": q, "total": len(items), "items": items}


@app.get("/api/v1/productos/{producto_id}", tags=["productos"])
async def obtener_producto(producto_id: int):
    for producto in PRODUCTS:
        if producto["id"] == producto_id:
            return producto
    raise HTTPException(status_code=404, detail=f"Producto {producto_id} no encontrado")


@app.post("/api/v1/productos", status_code=201, tags=["productos"])
async def crear_producto(payload: ProductoIn):
    async with LOCK:
        nuevo = {
            "id": max((p["id"] for p in PRODUCTS), default=0) + 1,
            **payload.model_dump(),
        }
        PRODUCTS.append(nuevo)
        DEMO_PRODUCTS.labels(service=SERVICE_NAME).set(len(PRODUCTS))
        DEMO_CREATED.labels(service=SERVICE_NAME).inc()
    logger.info(
        "producto creado",
        extra={"event": "product_created", "product_id": nuevo["id"]},
    )
    return JSONResponse(status_code=201, content=nuevo)


@app.delete("/api/v1/productos/{producto_id}", status_code=204, tags=["productos"])
async def borrar_producto(producto_id: int):
    async with LOCK:
        for producto in PRODUCTS:
            if producto["id"] == producto_id:
                PRODUCTS.remove(producto)
                DEMO_PRODUCTS.labels(service=SERVICE_NAME).set(len(PRODUCTS))
                DEMO_DELETED.labels(service=SERVICE_NAME).inc()
                logger.info(
                    "producto eliminado",
                    extra={"event": "product_deleted", "product_id": producto_id},
                )
                return Response(status_code=204)
    raise HTTPException(status_code=404, detail=f"Producto {producto_id} no encontrado")


@app.post("/api/v1/reset", tags=["administración"])
async def reset_productos():
    async with LOCK:
        PRODUCTS[:] = seed_products()
        DEMO_PRODUCTS.labels(service=SERVICE_NAME).set(len(PRODUCTS))
    return {"status": "reset", "total": len(PRODUCTS)}


@app.get("/api/v1/echo", tags=["demo"])
async def echo(msg: str = Query(default="hola", max_length=200)):
    return {"msg": msg, "timestamp": _now(), "service": SERVICE_NAME}


@app.get("/api/v1/lento", tags=["demo"])
async def lento(segundos: float = Query(default=1.0, ge=0, le=10)):
    await asyncio.sleep(segundos)
    return {"esperado": segundos, "timestamp": _now()}


@app.get("/api/v1/fallar", tags=["demo"])
async def fallar():
    DEMO_FAILURES.labels(service=SERVICE_NAME).inc()
    logger.error("fallo simulado solicitado", extra={"event": "simulated_failure"})
    raise HTTPException(status_code=500, detail="Fallo simulado para probar alertas y logs")


@app.get("/metrics", include_in_schema=False)
async def metrics():
    return metrics_response()
