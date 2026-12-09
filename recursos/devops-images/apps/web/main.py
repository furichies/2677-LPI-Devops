"""Frontend web de la demo de microservicios."""
import asyncio
import socket
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import quote

import httpx
from fastapi import FastAPI, Form, Request
from fastapi.responses import HTMLResponse, RedirectResponse
from fastapi.templating import Jinja2Templates
from prometheus_client import Counter

from common.config import APP_VERSION, CATALOG_URL, HTTP_TIMEOUT, ORDERS_URL, SERVICE_NAME
from common.logging_utils import get_logger, setup_logging
from common.metrics import REGISTRY, metrics_response
from common.middleware import ObservabilityMiddleware

setup_logging()
logger = get_logger(__name__)

WEB_ORDERS = Counter(
    "web_orders_submitted_total",
    "Pedidos enviados desde el frontend.",
    ["service", "result"],
    registry=REGISTRY,
)


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.http = httpx.AsyncClient(timeout=httpx.Timeout(HTTP_TIMEOUT, connect=1.0))
    logger.info("web iniciada", extra={"event": "startup"})
    yield
    await app.state.http.aclose()


app = FastAPI(
    title="DevOps Demo Web",
    version=APP_VERSION,
    description="Frontend de la demo de microservicios.",
    lifespan=lifespan,
)
app.add_middleware(ObservabilityMiddleware)

templates = Jinja2Templates(directory=str(Path(__file__).parent / "templates"))


async def _get_json(request: Request, url: str):
    response = await request.app.state.http.get(url)
    if response.status_code != 200:
        raise RuntimeError(f"{url} devolvió HTTP {response.status_code}")
    return response.json()


@app.get("/", response_class=HTMLResponse, include_in_schema=False)
async def index(request: Request, ok: str | None = None, error: str | None = None):
    productos: list[dict] = []
    catalog_error = None
    try:
        data = await _get_json(request, f"{CATALOG_URL}/productos")
        productos = data.get("items", [])
    except (httpx.RequestError, RuntimeError) as exc:
        catalog_error = f"No se pudo consultar el catálogo: {exc}"
        logger.warning(
            "catálogo no disponible desde web",
            extra={"event": "catalog_error"},
        )

    return templates.TemplateResponse(
        request,
        "index.html",
        {
            "productos": productos,
            "catalog_error": catalog_error,
            "message": ok,
            "error": error,
            "service": SERVICE_NAME,
            "version": APP_VERSION,
            "hostname": socket.gethostname(),
            "catalog_url": CATALOG_URL,
            "orders_url": ORDERS_URL,
        },
    )


@app.post("/pedidos", response_class=HTMLResponse, include_in_schema=False)
async def crear_pedido(
    request: Request,
    producto_id: int = Form(...),
    cantidad: int = Form(...),
):
    try:
        response = await request.app.state.http.post(
            f"{ORDERS_URL}/pedidos",
            json={"producto_id": producto_id, "cantidad": cantidad},
        )
    except httpx.RequestError as exc:
        WEB_ORDERS.labels(service=SERVICE_NAME, result="error").inc()
        logger.error("pedidos no disponible", extra={"event": "orders_error"})
        return RedirectResponse(url=f"/?error={quote(f'Pedidos no disponible: {exc}')}", status_code=303)

    if response.status_code == 201:
        pedido = response.json()
        WEB_ORDERS.labels(service=SERVICE_NAME, result="ok").inc()
        logger.info(
            "pedido enviado desde web",
            extra={"event": "order_submitted", "order_id": pedido.get("id")},
        )
        return RedirectResponse(
            url=f"/?ok={quote(f'Pedido {pedido.get("id")} creado: {pedido.get("producto")} x {pedido.get("cantidad")} = {pedido.get("total")} EUR')}",
            status_code=303,
        )

    try:
        detail = response.json().get("detail", response.text)
    except ValueError:
        detail = response.text
    WEB_ORDERS.labels(service=SERVICE_NAME, result="rejected").inc()
    logger.warning(
        "pedido rechazado",
        extra={"event": "order_rejected", "product_id": producto_id},
    )
    return RedirectResponse(url=f"/?error={quote(str(detail))}", status_code=303)


@app.get("/healthz", tags=["salud"])
async def healthz():
    return {"status": "ok", "service": SERVICE_NAME, "version": APP_VERSION}


@app.get("/readyz", tags=["salud"])
async def readyz(request: Request):
    checks = {}

    async def check(name: str, url: str):
        try:
            response = await request.app.state.http.get(url, timeout=1.0)
            checks[name] = "ok" if response.status_code == 200 else f"http_{response.status_code}"
        except httpx.RequestError:
            checks[name] = "error"

    await asyncio.gather(
        check("catalog", f"{CATALOG_URL}/healthz"),
        check("orders", f"{ORDERS_URL}/healthz"),
    )
    if any(value != "ok" for value in checks.values()):
        from fastapi import HTTPException

        raise HTTPException(status_code=503, detail={"status": "not_ready", "checks": checks})
    return {"status": "ready", "service": SERVICE_NAME, "checks": checks}


@app.get("/info", tags=["salud"])
async def info():
    return {
        "service": SERVICE_NAME,
        "version": APP_VERSION,
        "hostname": socket.gethostname(),
        "catalog_url": CATALOG_URL,
        "orders_url": ORDERS_URL,
        "timestamp": _now(),
    }


@app.get("/metrics", include_in_schema=False)
async def metrics():
    return metrics_response()
