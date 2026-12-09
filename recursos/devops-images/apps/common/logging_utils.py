"""Logging estructurado en JSON a stdout."""
import json
import logging
import sys
from datetime import datetime, timezone

from common.config import APP_VERSION, LOG_LEVEL, SERVICE_NAME


class JsonFormatter(logging.Formatter):
    """Convierte cada registro en una línea JSON apta para Loki, ELK o jq."""

    EXTRA_FIELDS = (
        "event",
        "http_method",
        "http_path",
        "http_status",
        "duration_ms",
        "request_id",
        "client_ip",
        "catalog_status",
        "order_id",
        "product_id",
    )

    def format(self, record: logging.LogRecord) -> str:
        payload = {
            "ts": datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z"),
            "level": record.levelname,
            "service": getattr(record, "service", SERVICE_NAME),
            "version": APP_VERSION,
            "msg": record.getMessage(),
        }
        for field in self.EXTRA_FIELDS:
            if hasattr(record, field):
                payload[field] = getattr(record, field)
        if record.exc_info:
            payload["exception"] = self.formatException(record.exc_info)
        return json.dumps(payload, ensure_ascii=False, default=str)


def setup_logging() -> None:
    handler = logging.StreamHandler(sys.stdout)
    handler.setFormatter(JsonFormatter())

    root = logging.getLogger()
    root.handlers.clear()
    root.addHandler(handler)
    root.setLevel(LOG_LEVEL)

    # El middleware registra cada petición; evitamos el log de acceso duplicado.
    logging.getLogger("uvicorn.access").disabled = True
    for name in ("uvicorn", "uvicorn.error"):
        logger = logging.getLogger(name)
        logger.handlers.clear()
        logger.propagate = True


def get_logger(name: str) -> logging.Logger:
    return logging.getLogger(name)
