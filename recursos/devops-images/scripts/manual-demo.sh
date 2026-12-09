#!/usr/bin/env bash
# Despliegue manual de los microservicios, sin Compose.
# Uso: ./scripts/manual-demo.sh up | status | logs | down
set -euo pipefail

PREFIX="${IMAGE_PREFIX:-quay.io/ricardo_instructor_formacion/devops}"
VERSION="${VERSION:-1.0.1}"
NET="devops-manual"
API="devops-manual-api"
CATALOG="devops-manual-catalog"
ORDERS="devops-manual-orders"
WEB="devops-manual-web"

case "${1:-up}" in
  up)
    docker network inspect "${NET}" >/dev/null 2>&1 || docker network create "${NET}"
    docker rm -f "${API}" "${CATALOG}" "${ORDERS}" "${WEB}" >/dev/null 2>&1 || true

    docker run -d --name "${API}" --network "${NET}" \
      --network-alias api-demo \
      -p 8013:8000 \
      -e SERVICE_NAME=api-demo -e APP_VERSION="${VERSION}" \
      "${PREFIX}:api-demo-${VERSION}"

    docker run -d --name "${CATALOG}" --network "${NET}" \
      --network-alias catalog \
      -p 8011:8000 \
      -e SERVICE_NAME=catalog -e APP_VERSION="${VERSION}" \
      "${PREFIX}:catalog-${VERSION}"

    docker run -d --name "${ORDERS}" --network "${NET}" \
      --network-alias orders \
      -p 8012:8000 \
      -e SERVICE_NAME=orders -e APP_VERSION="${VERSION}" \
      -e CATALOG_URL=http://catalog:8000 \
      "${PREFIX}:orders-${VERSION}"

    docker run -d --name "${WEB}" --network "${NET}" \
      --network-alias web \
      -p 8090:8080 \
      -e SERVICE_NAME=web -e APP_VERSION="${VERSION}" \
      -e CATALOG_URL=http://catalog:8000 \
      -e ORDERS_URL=http://orders:8000 \
      "${PREFIX}:web-${VERSION}"

    echo "Manual demo levantada:"
    echo "  API demo: http://localhost:8013"
    echo "  Catálogo: http://localhost:8011/productos"
    echo "  Pedidos:  http://localhost:8012/pedidos"
    echo "  Web:      http://localhost:8090/"
    ;;
  status)
    docker ps --filter "name=devops-manual-" --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
    ;;
  logs)
    docker logs -f --tail 50 "${WEB}"
    ;;
  down)
    docker rm -f "${API}" "${CATALOG}" "${ORDERS}" "${WEB}" >/dev/null 2>&1 || true
    docker network rm "${NET}" >/dev/null 2>&1 || true
    echo "Manual demo eliminada."
    ;;
  *)
    echo "Uso: $0 up|status|logs|down" >&2
    exit 1
    ;;
esac
