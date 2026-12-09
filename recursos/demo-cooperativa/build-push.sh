#!/usr/bin/env bash
# Construye y publica las imágenes de demo-cooperativa en Quay.
#
#   ./build-push.sh --no-push          # construye web, podtest y client
#   ./build-push.sh                    # construye y publica
#   VERSION=1.1 ./build-push.sh
#   REGISTRY=192.168.56.20:5000 ./build-push.sh
#   ./build-push.sh --all              # añade tcp, rootcheck y job
set -euo pipefail

cd "$(dirname -- "${BASH_SOURCE[0]}")"

REGISTRY="${REGISTRY:-quay.io/ricardo_instructor_formacion}"
REPO="${REPO:-cooperativa-web}"
VERSION="${VERSION:-1.0}"
PUSH=1
ALL=0
PLATFORM="${PLATFORM:-}"
APPS=(web podtest client)

uso() {
  sed -n '2,9p' "$0" | sed 's/^# \{0,1\}//'
  exit 0
}

while [ $# -gt 0 ]; do
  case "$1" in
    --registry) REGISTRY="${2:?falta el valor de --registry}"; shift 2 ;;
    --repo)     REPO="${2:?falta el valor de --repo}"; shift 2 ;;
    --version)  VERSION="${2:?falta el valor de --version}"; shift 2 ;;
    --no-push)  PUSH=0; shift ;;
    --all)      ALL=1; shift ;;
    --platform) PLATFORM="${2:?falta el valor de --platform}"; shift 2 ;;
    -h|--help)  uso ;;
    *) echo "Opción desconocida: $1 (usa --help)" >&2; exit 2 ;;
  esac
done

if [ "$ALL" -eq 1 ]; then
  APPS=(web tcp rootcheck job client podtest)
fi

REGISTRY="${REGISTRY#http://}"
REGISTRY="${REGISTRY#https://}"
REGISTRY="${REGISTRY%/}"

run() {
  if [ "${DRY:-0}" -eq 1 ]; then
    echo "+ $*"
  else
    "$@"
  fi
}

for app in "${APPS[@]}"; do
  ctx="cooperativa-$app"
  [ "$app" = "podtest" ] && ctx="podtest"
  image="${REGISTRY}/${REPO}:${app}-${VERSION}"

  args=(build -t "$image" --build-arg "VERSION=${VERSION}")
  [ -n "$PLATFORM" ] && args=(build --platform "$PLATFORM" -t "$image" --build-arg "VERSION=${VERSION}")
  args+=("$ctx")

  echo "==> ${app} -> ${image}"
  run docker "${args[@]}"
  if [ "$PUSH" -eq 1 ]; then
    echo "==> push ${image}"
    run docker push "$image"
  fi
done

echo
echo "Imágenes:"
for app in "${APPS[@]}"; do
  echo "  ${REGISTRY}/${REPO}:${app}-${VERSION}"
done
