# syntax=docker/dockerfile:1.7
#
# Imágenes de la demo de composición de 701.5: tres servicios Flask mínimos.
# Se construyen por etapas con el mismo fichero:
#
#   docker build --target frontend  -t .../frontend:1.0  .
#   docker build --target backend   -t .../backend:1.0   .
#   docker build --target middleware -t .../middleware:1.0 .
#
ARG PYTHON_VERSION=3.12
FROM python:${PYTHON_VERSION}-slim-bookworm AS base

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    DEBIAN_FRONTEND=noninteractive

WORKDIR /app

RUN groupadd --gid 10001 app \
    && useradd --uid 10001 --gid 10001 --no-create-home --shell /usr/sbin/nologin app


FROM base AS middleware
ARG VERSION=1.0
LABEL org.opencontainers.image.title="demo-7015-middleware" \
      org.opencontainers.image.description="701.5 · autenticación y emisión/validación de tokens" \
      org.opencontainers.image.version="${VERSION}" \
      org.opencontainers.image.licenses="MIT" \
      org.opencontainers.image.vendor="Ricardo Instructor Formacion"
COPY app/middleware/requirements.txt /tmp/requirements.txt
RUN pip install -r /tmp/requirements.txt
COPY --chown=10001:10001 app/middleware /app
ENV SERVICE_NAME=middleware \
    PORT=8000
USER 10001:10001
EXPOSE 8000
HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/healthz', timeout=2)"
STOPSIGNAL SIGTERM
CMD ["python", "app.py"]


FROM base AS backend
ARG VERSION=1.0
LABEL org.opencontainers.image.title="demo-7015-backend" \
      org.opencontainers.image.description="701.5 · datos en SQLite y validación de token vía middleware" \
      org.opencontainers.image.version="${VERSION}" \
      org.opencontainers.image.licenses="MIT" \
      org.opencontainers.image.vendor="Ricardo Instructor Formacion"
COPY app/backend/requirements.txt /tmp/requirements.txt
RUN pip install -r /tmp/requirements.txt
COPY --chown=10001:10001 app/backend /app
ENV SERVICE_NAME=backend \
    PORT=8000 \
    DB_PATH=/tmp/app.db
USER 10001:10001
EXPOSE 8000
HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/healthz', timeout=2)"
STOPSIGNAL SIGTERM
CMD ["python", "app.py"]


FROM base AS frontend
ARG VERSION=1.0
LABEL org.opencontainers.image.title="demo-7015-frontend" \
      org.opencontainers.image.description="701.5 · interfaz web que autentica en middleware y consulta el backend" \
      org.opencontainers.image.version="${VERSION}" \
      org.opencontainers.image.licenses="MIT" \
      org.opencontainers.image.vendor="Ricardo Instructor Formacion"
COPY app/frontend/requirements.txt /tmp/requirements.txt
RUN pip install -r /tmp/requirements.txt
COPY --chown=10001:10001 app/frontend /app
ENV SERVICE_NAME=frontend \
    PORT=8080
USER 10001:10001
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8080/healthz', timeout=2)"
STOPSIGNAL SIGTERM
CMD ["python", "app.py"]
