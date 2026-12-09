#!/usr/bin/env bash
# provision-k8s.sh — k3s nodo único + Helm + ingress-nginx (para lab-k8s)
# Uso (dentro de lab-k8s, como root):  bash provision-k8s.sh
set -euo pipefail

K3S_CHANNEL="${K3S_CHANNEL:-stable}"

echo "==> [1/4] k3s server (${K3S_CHANNEL})"
curl -sfL https://get.k3s.io | sh -s - server \
  --write-kubeconfig-mode 644 \
  --tls-san 192.168.56.30 \
  --tls-san lab-k8s \
  --disable traefik
sleep 5
k3s kubectl wait --for=condition=Ready node --all --timeout=180s || true

echo "==> [2/4] kubectl para el usuario devops"
USER_HOME=$(getent passwd devops | cut -d: -f6)
install -m 0755 /usr/local/bin/kubectl /usr/local/bin/kubectl 2>/dev/null || true
sudo -u devops bash -lc "mkdir -p ~/.kube && cp /etc/rancher/k3s/k3s.yaml ~/.kube/config && \
  echo 'export KUBECONFIG=~/.kube/config' >> ~/.bashrc"
chmod 600 "${USER_HOME}/.kube/config" 2>/dev/null || true
chown -R devops:devops "${USER_HOME}/.kube"

echo "==> [3/4] Helm 3"
curl -fsSL https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash || true
helm version --short || true

echo "==> [4/4] ingress-nginx vía Helm"
sudo -u devops bash -lc '
  export KUBECONFIG=~/.kube/config
  helm repo add ingress-nginx https://kubernetes.github.io/ingress-nginx 2>/dev/null || true
  helm repo update
  helm upgrade --install ingress ingress-nginx/ingress-nginx \
    --namespace ingress-nginx --create-namespace --wait || true
  kubectl get nodes -o wide
  kubectl get pods -A
'

cat <<'AVISO'

Clúster k3s listo.
 - Dashboard opcional: doc 05 §4.
 - Para exponer el clúster desde lab-dev: doc 05 §5 (copia de kubeconfig con IP del nodo).
 - Para el Tema 703: bash preparar-703.sh (precarga imágenes y limpia restos).
 - Desinstalación total: sudo k3s-uninstall.sh
AVISO
