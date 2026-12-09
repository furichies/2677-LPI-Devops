#!/usr/bin/env bash
# Construye las imágenes de laboratorio del 701.1 (counter, users, probes, migrate).
set -euo pipefail
cd "$(dirname "$0")/.."

VERSION="${VERSION:-1.0.0}"
PREFIX="${IMAGE_PREFIX:-quay.io/ricardo_instructor_formacion/devops}"
TARGETS=(counter users probes migrate edge minio aula-ci)

for target in "${TARGETS[@]}"; do
  echo "==> Construyendo ${PREFIX}:${target}-${VERSION}"
  docker build \
    -f Dockerfile.labs \
    --target "${target}" \
    --build-arg "VERSION=${VERSION}" \
    -t "${PREFIX}:${target}-${VERSION}" \
    .
done

echo
echo "Imágenes construidas:"
for target in "${TARGETS[@]}"; do
  docker image inspect "${PREFIX}:${target}-${VERSION}" \
    --format '  {{.RepoTags}} · {{.Size}} bytes' 2>/dev/null || true
done
