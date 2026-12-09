#!/usr/bin/env bash
# Construye las cuatro imágenes de la demo.
set -euo pipefail
cd "$(dirname "$0")/.."

VERSION="${VERSION:-1.0.1}"
PREFIX="${IMAGE_PREFIX:-quay.io/ricardo_instructor_formacion/devops}"
TARGETS=(api-demo catalog orders web)

for target in "${TARGETS[@]}"; do
  echo "==> Construyendo ${PREFIX}:${target}-${VERSION}"
  docker build \
    --target "${target}" \
    --build-arg "VERSION=${VERSION}" \
    -t "${PREFIX}:${target}-${VERSION}" \
    .
done

echo
echo "Imágenes construidas:"
for target in "${TARGETS[@]}"; do
  docker image inspect "${PREFIX}:${target}-${VERSION}" --format '  {{.RepoTags}} · {{.Size}} bytes' 2>/dev/null || true
done
