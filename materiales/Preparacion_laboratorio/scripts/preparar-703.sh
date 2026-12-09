#!/usr/bin/env bash
# preparar-703.sh — deja lab-k8s listo para las prácticas del Tema 703.
#
# Uso (en lab-k8s, como devops con kubectl y helm):
#   bash preparar-703.sh              # addons + imágenes + limpieza
#   bash preparar-703.sh --solo-limpieza
#   bash preparar-703.sh --no-pull
#
# Deja k3s e ingress-nginx funcionando y las imágenes base en caché, pero SIN
# namespaces, releases, PVCs ni cargas de prácticas.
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

command -v kubectl >/dev/null || { echo "ERROR: falta kubectl" >&2; exit 1; }
kubectl get nodes >/dev/null || { echo "ERROR: el clúster no responde" >&2; exit 1; }

echo "==> Nodo y addons"
kubectl get nodes -o wide
kubectl get ingressclass
kubectl -n ingress-nginx get deploy

echo "==> Limpiando cargas de prácticas"
for ns in aula datos demo; do
  kubectl delete namespace "$ns" --ignore-not-found --wait=true >/dev/null
done
# Releases de Helm de prácticas (se conserva la del ingress del sistema)
if command -v helm >/dev/null; then
  helm list -A --no-headers 2>/dev/null | awk '$1 != "ingress" {print $1, $2}' | \
    while read -r rel ns; do
      echo "    uninstall $rel ($ns)"
      helm uninstall "$rel" -n "$ns" >/dev/null 2>&1 || true
    done
fi
# PVs liberados (no los Bound del sistema)
kubectl get pv --no-headers 2>/dev/null | awk '$5=="Released"{print $1}' | while read -r pv; do
  if [ -n "$pv" ]; then kubectl delete pv "$pv" --ignore-not-found >/dev/null; fi
done
echo "    namespaces, releases y PVs liberados limpiados"

if [ "$SOLO_LIMPIEZA" -eq 0 ] && [ "$CON_PULL" -eq 1 ]; then
  echo "==> Precargando imágenes en containerd de k3s"
  for img in nginx:1.27-alpine nginx:1.29-alpine busybox:1.36; do
    echo "    - $img"
    sudo k3s ctr images pull "docker.io/library/$img" >/dev/null
  done
fi

echo "==> Caché de Helm"
if command -v helm >/dev/null; then
  helm repo add ingress-nginx https://kubernetes.github.io/ingress-nginx >/dev/null 2>&1 || true
  helm repo update >/dev/null 2>&1 || echo "    AVISO: sin red, se usa el índice cacheado"
  helm repo list
fi

echo
echo "==> Estado final"
kubectl get pods -A
kubectl get pv,pvc -A
helm list -A
cat <<'AVISO'

Listo. Toma un snapshot "FASE-2" de lab-k8s.
- Deja k3s, ingress-nginx, Helm y local-path funcionando.
- No dejes namespaces (aula/datos), releases, PVCs ni Pods de aplicación.
- Las imágenes base en containerd no consumen RAM; evitan descargas en clase.
AVISO
