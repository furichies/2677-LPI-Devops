#!/usr/bin/env bash
# Publica las cuatro imágenes en Quay y verifica los tags.
set -euo pipefail
cd "$(dirname "$0")/.."

VERSION="${VERSION:-1.0.1}"
PREFIX="${IMAGE_PREFIX:-quay.io/ricardo_instructor_formacion/devops}"
TARGETS=(api-demo catalog orders web)
BUILD="${BUILD:-1}"

if [[ "${BUILD}" == "1" ]]; then
  VERSION="${VERSION}" IMAGE_PREFIX="${PREFIX}" ./scripts/build.sh
fi

for target in "${TARGETS[@]}"; do
  image="${PREFIX}:${target}-${VERSION}"
  echo "==> Publicando ${image}"
  docker push "${image}"
done

echo
echo "Tags publicados:"
python3 ./scripts/verify-quay.py || {
  echo "AVISO: algún tag activo tiene caducidad. Revisa:"
  echo "  https://quay.io/repository/ricardo_instructor_formacion/devops?tab=settings"
  echo "  Si hace falta, pon Tag Expiration -> Never y vuelve a publicar."
}
