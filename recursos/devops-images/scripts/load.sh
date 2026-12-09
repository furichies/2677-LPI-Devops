#!/usr/bin/env bash
# Genera tráfico de prueba para ver paneles y alertas.
set -euo pipefail
N="${1:-30}"
API="${API:-http://localhost:8003}"
ORDERS="${ORDERS:-http://localhost:8002}"

echo "Generando ${N} iteraciones de tráfico..."
for i in $(seq 1 "${N}"); do
  curl -fsS "${API}/api/v1/productos" >/dev/null
  curl -fsS "${API}/api/v1/productos/1" >/dev/null
  curl -fsS -X POST "${ORDERS}/pedidos" \
    -H 'Content-Type: application/json' \
    -d "{\"producto_id\":$(( (i % 5) + 1 )),\"cantidad\":1}" >/dev/null
  if (( i % 7 == 0 )); then
    curl -s -o /dev/null "${API}/api/v1/fallar" || true
  fi
  sleep 0.2
done
echo "Listo. Revisa http://localhost:9090 y http://localhost:3000"
