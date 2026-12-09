"""Configuración común de logging y trazas para las demos OTel del aula."""

import logging
import os

from opentelemetry import trace
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor
from opentelemetry.instrumentation.httpx import HTTPXClientInstrumentor
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor


def _otlp_traces_endpoint() -> str:
    base = os.getenv("OTEL_EXPORTER_OTLP_ENDPOINT", "http://tempo:4318").rstrip("/")
    if base.endswith("/v1/traces"):
        return base
    return f"{base}/v1/traces"


class TraceIdFilter(logging.Filter):
    """Añade trace_id=... a cada línea de log (útil para Loki)."""

    def filter(self, record: logging.LogRecord) -> bool:
        contexto = trace.get_current_span().get_span_context()
        record.trace_id = f"{contexto.trace_id:032x}" if contexto.is_valid else "-"
        return True


def setup_logging(service: str) -> None:
    nombre = os.getenv("OTEL_SERVICE_NAME", service)
    handler = logging.StreamHandler()
    handler.addFilter(TraceIdFilter())
    handler.setFormatter(
        logging.Formatter(
            f"level=%(levelname)s service={nombre} trace_id=%(trace_id)s msg=%(message)s"
        )
    )
    root = logging.getLogger()
    root.handlers[:] = [handler]
    root.setLevel(logging.INFO)


def setup_tracing(app, service: str) -> None:
    """TracerProvider OTLP/HTTP + instrumentación de FastAPI y httpx."""
    nombre = os.getenv("OTEL_SERVICE_NAME", service)
    provider = TracerProvider(
        resource=Resource.create(
            {
                "service.name": nombre,
                "service.version": os.getenv("APP_VERSION", "1.0.0"),
            }
        )
    )
    provider.add_span_processor(
        BatchSpanProcessor(OTLPSpanExporter(endpoint=_otlp_traces_endpoint()))
    )
    trace.set_tracer_provider(provider)

    FastAPIInstrumentor.instrument_app(app)
    HTTPXClientInstrumentor().instrument()
