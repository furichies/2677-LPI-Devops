#!/usr/bin/env bash
# Abre el simulador en un servidor local y lanza el navegador.
set -euo pipefail
cd "$(dirname "$0")"
PORT="${1:-8080}"
URL="http://localhost:${PORT}/"

if command -v xdg-open >/dev/null 2>&1; then
  (sleep 1 && xdg-open "$URL" >/dev/null 2>&1 || true) &
fi

echo "Simulador LPI DevOps 701-200 en ${URL}"
echo "Pulsa Ctrl+C para detener el servidor."
python3 -m http.server "$PORT"
