#!/usr/bin/env bash
# Ejemplos de consulta con curl contra la API demo.
set -euo pipefail
BASE="${1:-http://localhost:8003}"

pretty() {
  if command -v python3 >/dev/null 2>&1; then python3 -m json.tool; else cat; fi
}

echo "== GET /api/v1/productos =="
curl -fsS "${BASE}/api/v1/productos" | pretty

echo
echo "== GET /api/v1/productos/1 =="
curl -fsS "${BASE}/api/v1/productos/1" | pretty

echo
echo "== GET /api/v1/buscar?q=teclado =="
curl -fsS "${BASE}/api/v1/buscar?q=teclado" | pretty

echo
echo "== POST /api/v1/productos =="
curl -fsS -X POST "${BASE}/api/v1/productos" \
  -H 'Content-Type: application/json' \
  -d '{"nombre":"Producto desde curl","categoria":"demo","precio":9.99,"stock":5}' | pretty

echo
echo "== Códigos HTTP =="
for path in /healthz /api/v1/productos/1 /api/v1/productos/9999 /api/v1/fallar; do
  code=$(curl -s -o /dev/null -w '%{http_code}' "${BASE}${path}")
  printf '  %-28s -> %s\n' "${path}" "${code}"
done

echo
echo "== Métricas (primeras líneas) =="
curl -fsS "${BASE}/metrics" | head -n 8
