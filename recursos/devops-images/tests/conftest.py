import os

# La configuración se lee al importar las apps.
os.environ.setdefault("SERVICE_NAME", "test")
os.environ.setdefault("APP_VERSION", "test")
os.environ.setdefault("CATALOG_URL", "http://catalog:8000")
os.environ.setdefault("ORDERS_URL", "http://orders:8000")
