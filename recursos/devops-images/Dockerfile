# syntax=docker/dockerfile:1.7

ARG PYTHON_VERSION=3.12
FROM python:${PYTHON_VERSION}-slim-bookworm AS base

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    PYTHONPATH=/app \
    PATH="/opt/venv/bin:$PATH" \
    DEBIAN_FRONTEND=noninteractive

RUN apt-get update \
    && apt-get upgrade -y \
    && apt-get install -y --no-install-recommends ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY requirements.txt /app/requirements.txt
RUN python -m venv /opt/venv \
    && /usr/local/bin/python -m pip install --upgrade "pip==26.3" \
    && /opt/venv/bin/pip install --upgrade "pip==26.3" \
    && /opt/venv/bin/pip install -r /app/requirements.txt

RUN groupadd --gid 10001 app \
    && useradd --uid 10001 --gid 10001 --no-create-home --shell /usr/sbin/nologin app

COPY --chown=10001:10001 apps/common /app/common

FROM base AS test
COPY requirements-dev.txt /app/requirements-dev.txt
RUN /opt/venv/bin/pip install -r /app/requirements-dev.txt
COPY --chown=10001:10001 apps/api_demo /app/api_demo
COPY --chown=10001:10001 apps/catalog /app/catalog
COPY --chown=10001:10001 apps/orders /app/orders
COPY --chown=10001:10001 apps/web /app/web
COPY --chown=10001:10001 tests /app/tests
COPY --chown=10001:10001 pytest.ini /app/pytest.ini
USER 10001:10001
WORKDIR /app
CMD ["pytest", "-q"]


FROM base AS api-demo
ARG VERSION=1.0.1
LABEL org.opencontainers.image.title="devops-api-demo" \
      org.opencontainers.image.description="API REST de demostración para curl, JSON y Prometheus" \
      org.opencontainers.image.version="${VERSION}" \
      org.opencontainers.image.licenses="MIT" \
      org.opencontainers.image.vendor="Ricardo Instructor Formacion"
COPY --chown=10001:10001 apps/api_demo /app/api_demo
ENV SERVICE_NAME=api-demo \
    APP_VERSION=${VERSION} \
    PORT=8000
USER 10001:10001
EXPOSE 8000
HEALTHCHECK --interval=15s --timeout=3s --start-period=8s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/healthz', timeout=2)"
STOPSIGNAL SIGTERM
CMD ["uvicorn", "api_demo.main:app", "--host", "0.0.0.0", "--port", "8000", "--no-access-log", "--proxy-headers"]

FROM base AS catalog
ARG VERSION=1.0.1
LABEL org.opencontainers.image.title="devops-catalog" \
      org.opencontainers.image.description="Microservicio de catálogo de productos" \
      org.opencontainers.image.version="${VERSION}" \
      org.opencontainers.image.licenses="MIT" \
      org.opencontainers.image.vendor="Ricardo Instructor Formacion"
COPY --chown=10001:10001 apps/catalog /app/catalog
ENV SERVICE_NAME=catalog \
    APP_VERSION=${VERSION} \
    PORT=8000
USER 10001:10001
EXPOSE 8000
HEALTHCHECK --interval=15s --timeout=3s --start-period=8s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/healthz', timeout=2)"
STOPSIGNAL SIGTERM
CMD ["uvicorn", "catalog.main:app", "--host", "0.0.0.0", "--port", "8000", "--no-access-log", "--proxy-headers"]

FROM base AS orders
ARG VERSION=1.0.1
LABEL org.opencontainers.image.title="devops-orders" \
      org.opencontainers.image.description="Microservicio de pedidos que consume el catálogo" \
      org.opencontainers.image.version="${VERSION}" \
      org.opencontainers.image.licenses="MIT" \
      org.opencontainers.image.vendor="Ricardo Instructor Formacion"
COPY --chown=10001:10001 apps/orders /app/orders
ENV SERVICE_NAME=orders \
    APP_VERSION=${VERSION} \
    PORT=8000
USER 10001:10001
EXPOSE 8000
HEALTHCHECK --interval=15s --timeout=3s --start-period=8s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/healthz', timeout=2)"
STOPSIGNAL SIGTERM
CMD ["uvicorn", "orders.main:app", "--host", "0.0.0.0", "--port", "8000", "--no-access-log", "--proxy-headers"]

FROM base AS web
ARG VERSION=1.0.1
LABEL org.opencontainers.image.title="devops-web" \
      org.opencontainers.image.description="Frontend de la demo de microservicios" \
      org.opencontainers.image.version="${VERSION}" \
      org.opencontainers.image.licenses="MIT" \
      org.opencontainers.image.vendor="Ricardo Instructor Formacion"
COPY --chown=10001:10001 apps/web /app/web
ENV SERVICE_NAME=web \
    APP_VERSION=${VERSION} \
    PORT=8080
USER 10001:10001
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=3s --start-period=8s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8080/healthz', timeout=2)"
STOPSIGNAL SIGTERM
CMD ["uvicorn", "web.main:app", "--host", "0.0.0.0", "--port", "8080", "--no-access-log", "--proxy-headers"]
