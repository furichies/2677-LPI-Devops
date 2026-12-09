#!/usr/bin/env bash
# provision-docker-podman.sh — Docker Engine + Compose + Podman rootless + registro local
# Uso (dentro de lab-contenedores, como root):  bash provision-docker-podman.sh
set -euo pipefail

echo "==> [1/5] Repositorio oficial de Docker"
apt-get update -qq
apt-get install -y -qq ca-certificates curl gnupg
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/debian/gpg | gpg --batch --yes --dearmor -o /etc/apt/keyrings/docker.gpg
chmod a+r /etc/apt/keyrings/docker.gpg
. /etc/os-release
printf 'deb [arch=amd64 signed-by=%s] %s %s stable\n' \
  /etc/apt/keyrings/docker.gpg \
  https://download.docker.com/linux/debian \
  "${VERSION_CODENAME}" > /etc/apt/sources.list.d/docker.list
apt-get update -qq

echo "==> [2/5] Docker Engine + Compose"
apt-get install -y -qq docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
systemctl enable --now docker

echo "==> [3/5] Podman rootless"
apt-get install -y -qq podman slirp4netns uidmap fuse-overlayfs podman-compose

echo "==> [4/5] Registro local :5000 y daemon.json"
cat > /etc/docker/daemon.json <<'EOF'
{
  "insecure-registries": ["192.168.56.20:5000", "lab-contenedores:5000"],
  "log-driver": "json-file",
  "log-opts": { "max-size": "10m", "max-file": "3" }
}
EOF
docker rm -f registro 2>/dev/null || true
docker run -d --name registro --restart always -p 5000:5000 \
  -e REGISTRY_HTTP_ADDR=0.0.0.0:5000 registry:2
systemctl restart docker

echo "==> [5/5] Usuario devops en los grupos adecuados"
usermod -aG docker devops 2>/dev/null || true

echo
echo "Comprobaciones:"
systemctl is-active docker
docker version --format 'Docker {{.Server.Version}}'
podman --version
podman-compose --version || true
sleep 2
curl -s http://127.0.0.1:5000/v2/_catalog && echo
cat <<'AVISO'

Listo. Recuerda:
 - El usuario 'devops' debe cerrar y abrir sesión para usar docker sin sudo.
 - Podman rootless usa ~/.config/containers/registries.conf para el registro local (doc 04 §4).
 - Para el Tema 702: bash preparar-702.sh (precarga imágenes y limpia restos).
 - Verificación completa en doc 06 §1.
AVISO
