#!/usr/bin/env bash
# preparar-702.sh — deja lab-contenedores listo para las prácticas del Tema 702.
#
# Uso (en lab-contenedores, como usuario con docker):
#   bash preparar-702.sh              # precarga imágenes y limpia restos
#   bash preparar-702.sh --no-trivy   # no instala/actualiza trivy
#   bash preparar-702.sh --solo-limpieza
#
# Deja el motor instalado y las imágenes base en caché, pero SIN contenedores,
# redes ni volúmenes de prácticas. El registro local puede seguir arrancado.
set -euo pipefail

CON_TRIVY=1
SOLO_LIMPIEZA=0
for arg in "$@"; do
  case "$arg" in
    --no-trivy) CON_TRIVY=0 ;;
    --solo-limpieza) SOLO_LIMPIEZA=1 ;;
    -h|--help) sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "Opción desconocida: $arg" >&2; exit 2 ;;
  esac
done

command -v docker >/dev/null || { echo "ERROR: Docker no está instalado" >&2; exit 1; }
docker info >/dev/null 2>&1 || { echo "ERROR: el daemon de Docker no responde" >&2; exit 1; }

echo "==> Limpiando restos de prácticas (se conserva el registro)"
KEEP_ID=""
if docker inspect registro >/dev/null 2>&1; then
  KEEP_ID=$(docker inspect -f '{{.Id}}' registro)
fi
mapfile -t IDS < <(docker ps -aq)
for id in "${IDS[@]:-}"; do
  if [ -z "$id" ]; then continue; fi
  if [ -n "$KEEP_ID" ] && [ "$id" = "$KEEP_ID" ]; then continue; fi
  docker rm -f "$id" >/dev/null
done
docker network prune -f >/dev/null
docker volume prune -f >/dev/null
docker image prune -f >/dev/null
echo "    contenedores, redes y volúmenes limpiados"

if [ "$SOLO_LIMPIEZA" -eq 1 ]; then
  echo "==> Solo limpieza: fin"
  exit 0
fi

echo "==> Precargando imágenes del Tema 702"
IMAGENES=(
  alpine:3
  nginx:alpine
  redis:alpine
  node:22-alpine
  registry:2
)
for img in "${IMAGENES[@]}"; do
  echo "    - $img"
  docker pull -q "$img" >/dev/null
done

echo "==> Preparando el builder de buildx (imagen de BuildKit)"
docker buildx create --name aula --driver docker-container >/dev/null 2>&1 || true
docker buildx inspect aula --bootstrap >/dev/null 2>&1 || true

if [ "$CON_TRIVY" -eq 1 ]; then
  echo "==> Trivy"
  if ! command -v trivy >/dev/null; then
    if curl -fsSL --max-time 20 https://raw.githubusercontent.com/aquasecurity/trivy/main/contrib/install.sh \
        | sudo sh -s -- -b /usr/local/bin >/dev/null 2>&1; then
      echo "    trivy instalado"
    else
      echo "    AVISO: sin red o sin permisos; instala trivy a mano (ver doc 04)"
    fi
  fi
  if command -v trivy >/dev/null; then
    trivy --version | head -1
    trivy image --download-db-only >/dev/null 2>&1 \
      && echo "    base de datos de trivy descargada" \
      || echo "    AVISO: no se pudo descargar la base de datos de trivy"
  fi
fi

echo
echo "==> Estado final"
docker ps --format '  contenedor: {{.Names}} ({{.Image}})'
docker images --format '  imagen: {{.Repository}}:{{.Tag}} {{.Size}}' \
  | grep -E 'alpine:3|nginx:alpine|redis:alpine|node:22-alpine|registry:2' || true
echo
docker system df
cat <<'AVISO'

Listo. Toma un snapshot "FASE-2" de la VM.
- Las imágenes ocupan disco, no RAM: déjalas precargadas.
- No dejes contenedores de prácticas arrancados: contaminan nombres, puertos y volúmenes.
- El registro puede quedar arrancado (es un servicio del aula) o apagarse con:
    docker stop registro
AVISO
