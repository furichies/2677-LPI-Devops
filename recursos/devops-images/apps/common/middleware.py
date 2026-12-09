"""Middleware de observabilidad: métricas, request-id y log JSON por petición."""
import logging
import time
import uuid

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request

from common.config import SERVICE_NAME
from common.metrics import IN_PROGRESS, REQUEST_COUNT, REQUEST_LATENCY

logger = logging.getLogger(__name__)


def _route_path(request: Request) -> str:
    route = request.scope.get("route")
    path = getattr(route, "path", None)
    return path if path else "unmatched"


class ObservabilityMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        if request.url.path == "/metrics":
            return await call_next(request)

        request_id = request.headers.get("x-request-id") or uuid.uuid4().hex[:12]
        method = request.method
        started = time.perf_counter()
        status = 500
        response = None
        IN_PROGRESS.labels(service=SERVICE_NAME).inc()

        try:
            response = await call_next(request)
            status = response.status_code
            response.headers["X-Request-ID"] = request_id
            return response
        finally:
            duration = time.perf_counter() - started
            path = _route_path(request)
            if path != "unmatched":
                REQUEST_COUNT.labels(
                    service=SERVICE_NAME, method=method, path=path, status=str(status)
                ).inc()
                REQUEST_LATENCY.labels(service=SERVICE_NAME, method=method, path=path).observe(duration)
            IN_PROGRESS.labels(service=SERVICE_NAME).dec()

            level = logging.ERROR if status >= 500 else logging.WARNING if status >= 400 else logging.INFO
            logger.log(
                level,
                "petición http",
                extra={
                    "event": "http_request",
                    "http_method": method,
                    "http_path": request.url.path,
                    "http_status": status,
                    "duration_ms": round(duration * 1000, 2),
                    "request_id": request_id,
                    "client_ip": request.client.host if request.client else "-",
                },
            )
