#!/usr/bin/env bash
# Prueba de humo end-to-end de la pila Compose.
set -euo pipefail
cd "$(dirname "$0")/.."

BASE="${BASE:-http://localhost:8003}"
CATALOG="${CATALOG:-http://localhost:8001}"
ORDERS="${ORDERS:-http://localhost:8002}"
WEB="${WEB:-http://localhost:8080}"
KEEP="${KEEP:-0}"

cleanup() {
  if [[ "${KEEP}" != "1" ]]; then
    docker compose down >/dev/null 2>&1 || true
  fi
}
trap cleanup EXIT

echo "==> Levantando la pila"
docker compose up -d --build

echo "==> Esperando a que los servicios estén sanos"
for url in "${BASE}/healthz" "${CATALOG}/healthz" "${ORDERS}/healthz" "${WEB}/healthz"; do
  for _ in $(seq 1 60); do
    if curl -fsS "${url}" >/dev/null 2>&1; then
      break
    fi
    sleep 2
  done
  curl -fsS "${url}" >/dev/null
  echo "  OK ${url}"
done

echo "==> API demo: listado, detalle, búsqueda y creación"
curl -fsS "${BASE}/api/v1/productos" | python3 -c 'import json,sys; d=json.load(sys.stdin); assert d["total"]>=8; print("  productos:", d["total"])'
curl -fsS "${BASE}/api/v1/productos/1" | python3 -c 'import json,sys; d=json.load(sys.stdin); assert d["id"]==1; print("  detalle:", d["nombre"])'
curl -fsS "${BASE}/api/v1/buscar?q=teclado" | python3 -c 'import json,sys; d=json.load(sys.stdin); assert d["total"]==1; print("  búsqueda: OK")'
curl -fsS -X POST "${BASE}/api/v1/productos" -H 'Content-Type: application/json' \
  -d '{"nombre":"Producto smoke","categoria":"test","precio":1.5,"stock":2}' \
  | python3 -c 'import json,sys; d=json.load(sys.stdin); assert d["nombre"]=="Producto smoke"; print("  creación: OK")'

echo "==> Microservicios: catálogo y pedido"
curl -fsS "${CATALOG}/productos" | python3 -c 'import json,sys; d=json.load(sys.stdin); assert d["total"]>=8; print("  catálogo:", d["total"])'
curl -fsS -X POST "${ORDERS}/pedidos" -H 'Content-Type: application/json' \
  -d '{"producto_id":1,"cantidad":2}' \
  | python3 -c 'import json,sys; d=json.load(sys.stdin); assert d["total"]==159.8; print("  pedido:", d["id"], d["total"], "EUR")'

echo "==> Web"
curl -fsS "${WEB}/" | grep -q 'Tienda DevOps'
echo "  HTML: OK"

echo "==> Métricas Prometheus"
for url in "${BASE}/metrics" "${CATALOG}/metrics" "${ORDERS}/metrics" "${WEB}/metrics"; do
  curl -fsS "${url}" | grep -q 'http_requests_total'
  echo "  OK ${url}"
done

echo "==> Logs JSON"
docker compose logs --no-log-prefix catalog | grep '^{' | tail -n 1 | python3 -c 'import json,sys; d=json.loads(sys.stdin.read()); assert d["service"]=="catalog"; print("  JSON válido:", d["level"], d["msg"])'

echo "==> Fallo controlado del catálogo"
docker compose stop catalog >/dev/null
sleep 1
code=$(curl -s -o /dev/null -w '%{http_code}' -X POST "${ORDERS}/pedidos" -H 'Content-Type: application/json' -d '{"producto_id":1,"cantidad":1}')
[[ "${code}" == "503" ]] && echo "  orders devuelve 503 con catalog caído: OK" || { echo "  ERROR: se esperaba 503 y llegó ${code}"; exit 1; }
docker compose start catalog >/dev/null

echo
echo "Smoke test completado correctamente."
