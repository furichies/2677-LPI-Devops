#!/usr/bin/env bash
# Publica en Quay las imágenes de laboratorio del 701.1 y muestra los digests.
set -euo pipefail
cd "$(dirname "$0")/.."

VERSION="${VERSION:-1.0.0}"
PREFIX="${IMAGE_PREFIX:-quay.io/ricardo_instructor_formacion/devops}"
TARGETS=(counter users probes migrate edge minio aula-ci)
BUILD="${BUILD:-1}"

if [[ "${BUILD}" == "1" ]]; then
  VERSION="${VERSION}" IMAGE_PREFIX="${PREFIX}" ./scripts/build-labs.sh
fi

for target in "${TARGETS[@]}"; do
  image="${PREFIX}:${target}-${VERSION}"
  echo "==> Publicando ${image}"
  docker push "${image}"
done

echo
echo "Digests publicados (para images.lock):"
for target in "${TARGETS[@]}"; do
  docker image inspect "${PREFIX}:${target}-${VERSION}" \
    --format '{{index .RepoDigests 0}}' 2>/dev/null || true
done
