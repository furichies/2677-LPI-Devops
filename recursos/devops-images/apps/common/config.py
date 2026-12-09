"""Configuración común leída del entorno (12-factor)."""
import os

SERVICE_NAME = os.getenv("SERVICE_NAME", "devops-service")
APP_VERSION = os.getenv("APP_VERSION", "dev")
PORT = int(os.getenv("PORT", "8000"))
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO").upper()

CATALOG_URL = os.getenv("CATALOG_URL", "http://catalog:8000").rstrip("/")
ORDERS_URL = os.getenv("ORDERS_URL", "http://orders:8000").rstrip("/")

HTTP_TIMEOUT = float(os.getenv("HTTP_TIMEOUT", "2.0"))
