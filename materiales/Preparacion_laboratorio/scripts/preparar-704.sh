#!/usr/bin/env bash
# preparar-704.sh — deja lab-contenedores listo para las prácticas del Tema 704.
#
# Uso (en lab-contenedores, como devops con docker):
#   bash preparar-704.sh              # imágenes + limpieza + puertos
#   bash preparar-704.sh --solo-limpieza
#   bash preparar-704.sh --no-pull
#
# No deja ninguna pila de observabilidad arrancada: 704.2.2, 704.2.3,
# 704.3 y 704.4 usan el puerto 3000 y no pueden convivir.
set -euo pipefail

SOLO_LIMPIEZA=0
CON_PULL=1
for arg in "$@"; do
  case "$arg" in
    --solo-limpieza) SOLO_LIMPIEZA=1 ;;
    --no-pull)       CON_PULL=0 ;;
    -h|--help) sed -n '2,11p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "Opción desconocida: $arg" >&2; exit 2 ;;
  esac
done

command -v docker >/dev/null || { echo "ERROR: falta Docker" >&2; exit 1; }
if ! command -v nft >/dev/null; then
  echo "==> Instalando nftables (para la práctica 704.1.1)"
  sudo apt-get install -y nftables >/dev/null 2>&1 || echo "    AVISO: instala nftables a mano"
fi
docker info >/dev/null 2>&1 || { echo "ERROR: el daemon no responde" >&2; exit 1; }

echo "==> Limpiando pilas de prácticas (por proyecto de Compose)"
for p in prom-aula grafana-aula logs-aula trazas-aula; do
  ids=$(docker ps -aq --filter "label=com.docker.compose.project=$p" 2>/dev/null || true)
  if [ -n "$ids" ]; then
    echo "    - $p"
    docker rm -f $ids >/dev/null
  fi
  nets=$(docker network ls -q --filter "label=com.docker.compose.project=$p" 2>/dev/null || true)
  if [ -n "$nets" ]; then docker network rm $nets >/dev/null 2>&1 || true; fi
  vols=$(docker volume ls -q --filter "label=com.docker.compose.project=$p" 2>/dev/null || true)
  if [ -n "$vols" ]; then docker volume rm $vols >/dev/null 2>&1 || true; fi
done
echo "    pilas limpiadas"

if [ "$SOLO_LIMPIEZA" -eq 0 ] && [ "$CON_PULL" -eq 1 ]; then
  echo "==> Precargando imágenes del Tema 704"
  IMAGENES=(
    prom/prometheus:v2.55.1
    prom/node-exporter:v1.8.2
    prom/pushgateway:v1.9.0
    prom/alertmanager:v0.27.0
    grafana/grafana:11.2.0
    gcr.io/cadvisor/cadvisor:v0.55.1
    nginx:1.27-alpine
    nginx/nginx-prometheus-exporter:1.3.0
    grafana/loki:3.1.1
    grafana/promtail:3.1.1
    grafana/tempo:2.6.1
    busybox:1.36
  )
  for img in "${IMAGENES[@]}"; do
    echo "    - $img"
    docker pull -q "$img" >/dev/null
  done
fi

echo "==> Comprobando puertos de las pilas"
for puerto in 3000 3100 3200 8081 9090 9091 9093 9100 9113; do
  if ss -ltn 2>/dev/null | awk '{print $4}' | grep -qE "[:.]$puerto$"; then
    echo "    AVISO: puerto $puerto ocupado (para la pila anterior)"
  fi
done

echo
echo "==> Estado final"
docker ps --format '  {{.Names}} ({{.Image}})'
docker images --format '  {{.Repository}}:{{.Tag}} {{.Size}}' \
  | grep -E 'prometheus|node-exporter|pushgateway|alertmanager|grafana|loki|promtail|tempo|cadvisor|nginx' | head -20 || true
echo
docker system df
cat <<'AVISO'

Listo. Toma un snapshot "FASE-2".
- Las imágenes ocupan disco (~1,5-2 GB), no RAM.
- No dejes pilas arrancadas: 704.2.2/2.3/704.3/704.4 comparten el puerto 3000.
- Las imágenes de demo OTel (otel/aula-web y otel/aula-api) se construyen con
  demo-otel/build-push.sh y se publican en 192.168.56.20:5000.
AVISO
