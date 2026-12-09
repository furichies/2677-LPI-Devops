#!/usr/bin/env bash
# Construye y publica las tres imágenes de la demo de 701.5.
#
#   ./build-push.sh                          # quay.io/ricardo_instructor_formacion/devops, tag 1.0
#   ./build-push.sh --tag 1.1.0
#   ./build-push.sh --registry 192.168.56.20:5000
#   ./build-push.sh --no-push               # solo construye en local
#   ./build-push.sh --dry-run               # muestra los comandos
set -euo pipefail

cd "$(dirname -- "${BASH_SOURCE[0]}")"

REGISTRY="${REGISTRY:-quay.io/ricardo_instructor_formacion}"
REPO="${REPO:-devops}"
TAG="${TAG:-1.0}"
PUSH=1
DRY=0
PLATFORM="${PLATFORM:-}"
SERVICES=(middleware backend frontend)

uso() {
  sed -n '2,9p' "$0" | sed 's/^# \{0,1\}//'
  exit 0
}

while [ $# -gt 0 ]; do
  case "$1" in
    --registry) REGISTRY="${2:?falta el valor de --registry}"; shift 2 ;;
    --repo)     REPO="${2:?falta el valor de --repo}"; shift 2 ;;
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

run() {
  if [ "$DRY" -eq 1 ]; then
    echo "+ $*"
  else
    "$@"
  fi
}

for svc in "${SERVICES[@]}"; do
  image="${REGISTRY}/${REPO}:${svc}-${TAG}"
  args=(build --target "$svc" -t "$image" --build-arg "VERSION=${TAG}" .)
  [ -n "$PLATFORM" ] && args=(build --platform "$PLATFORM" --target "$svc" -t "$image" --build-arg "VERSION=${TAG}" .)
  echo "==> Construyendo ${svc} -> ${image}"
  run docker "${args[@]}"
  if [ "$PUSH" -eq 1 ]; then
    echo "==> Publicando ${image}"
    run docker push "$image"
  fi
done

echo
echo "Imágenes listas:"
for svc in "${SERVICES[@]}"; do
  echo "  ${REGISTRY}/${REPO}:${svc}-${TAG}"
done
echo
echo "Arranca la demo con:  docker compose up -d"
