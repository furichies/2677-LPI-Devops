#!/usr/bin/env bash
# Construye y publica las imágenes de la demo OTel de 704.4.
#
#   ./build-push.sh                         # 192.168.56.20:5000, tag 1.0.0 + latest
#   ./build-push.sh --registry 10.0.0.5:5000 --tag 1.1.0
#   ./build-push.sh --no-push               # solo construye en local
#   ./build-push.sh --dry-run               # muestra los comandos
#
# Se ejecuta preferentemente en lab-contenedores, que ya tiene Docker y el
# registro local :5000. El registro debe estar configurado como inseguro
# (/etc/docker/daemon.json → insecure-registries).
set -euo pipefail

cd "$(dirname -- "${BASH_SOURCE[0]}")"

REGISTRY="${REGISTRY:-192.168.56.20:5000}"
TAG="${TAG:-1.0.0}"
PUSH=1
DRY=0
PLATFORM="${PLATFORM:-}"

uso() {
  sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'
  exit 0
}

while [ $# -gt 0 ]; do
  case "$1" in
    --registry) REGISTRY="${2:?falta el valor de --registry}"; shift 2 ;;
    --tag)      TAG="${2:?falta el valor de --tag}"; shift 2 ;;
    --no-push)  PUSH=0; shift ;;
    --dry-run)  DRY=1; shift ;;
    --platform) PLATFORM="${2:?falta el valor de --platform}"; shift 2 ;;
    -h|--help)  uso ;;
    *) echo "Opción desconocida: $1 (usa --help)" >&2; exit 2 ;;
  esac
done

REGISTRY="${REGISTRY#http://}"
REGISTRY="${REGISTRY#https://}"
REGISTRY="${REGISTRY%/}"

ejecuta() {
  if [ "$DRY" -eq 1 ]; then
    printf '  [dry-run] %s\n' "$*"
  else
    printf '  $ %s\n' "$*"
    "$@"
  fi
}

if ! command -v docker >/dev/null 2>&1; then
  echo "ERROR: no encuentro docker en el PATH." >&2
  exit 1
fi

echo "== Demo OTel · registro $REGISTRY · tag $TAG =="

construye() {
  local app="$1" puerto="$2" nombre="$3"
  local imagen="$REGISTRY/otel/$nombre"
  local args=(docker build
    --build-arg "APP=$app" --build-arg "PORT=$puerto"
    -t "$imagen:$TAG" -t "$imagen:latest")
  [ -n "$PLATFORM" ] && args+=(--platform "$PLATFORM")
  args+=(.)
  echo "-- $nombre (app=$app, puerto=$puerto)"
  ejecuta "${args[@]}"
}

construye web 8081 aula-web
construye api 8080 aula-api

if [ "$PUSH" -eq 1 ]; then
  if [ "$DRY" -eq 0 ]; then
    if ! curl -fsS --max-time 4 "http://$REGISTRY/v2/" >/dev/null 2>&1; then
      echo "AVISO: el registro http://$REGISTRY/v2/ no responde." >&2
      echo "       Revisa que el contenedor registry esté arriba y que el puerto sea el correcto." >&2
    fi
  fi
  for nombre in aula-web aula-api; do
    for etiqueta in "$TAG" latest; do
      ejecuta docker push "$REGISTRY/otel/$nombre:$etiqueta"
    done
  done
fi

cat <<EOF

Listo. Imágenes:
  $REGISTRY/otel/aula-web:$TAG   (y :latest)
  $REGISTRY/otel/aula-api:$TAG   (y :latest)

Para probarlas en local:
  REGISTRY=$REGISTRY docker compose -f docker-compose.demo.yml up -d
  curl -s http://localhost:8081/pedido

Para la práctica 704.4 basta con que estén publicadas en el registro del aula.
EOF
