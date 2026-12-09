#!/usr/bin/env bash
# provision-gitea.sh — Instala Gitea nativo (binario + systemd + SQLite) en lab-gitea
# Uso (dentro de la VM, como root):  bash provision-gitea.sh
# Idempotente: puede reejecutarse sin romper nada.
set -euo pipefail

GITEA_VERSION="${GITEA_VERSION:-1.24.6}"
GITEA_USER="git"

echo "==> [1/6] Dependencias base"
apt-get update -qq
apt-get install -y -qq git curl wget ca-certificates

echo "==> [2/6] Usuario de servicio ${GITEA_USER}"
id -u ${GITEA_USER} &>/dev/null || adduser --system --group --disabled-password --shell /bin/bash --home /etc/gitea ${GITEA_USER}
# Repara instalaciones creadas con shell nologin (SSH: "esta cuenta no está disponible")
usermod --shell /bin/bash ${GITEA_USER}

echo "==> [3/6] Binario Gitea ${GITEA_VERSION}"
wget -q -O /usr/local/bin/gitea \
  "https://dl.gitea.com/gitea/${GITEA_VERSION}/gitea-${GITEA_VERSION}-linux-amd64"
chmod +x /usr/local/bin/gitea
gitea --version

echo "==> [4/6] Directorios y app.ini"
mkdir -p /var/lib/gitea/{custom,data,log}
chown -R ${GITEA_USER}:${GITEA_USER} /var/lib/gitea
chmod -R 750 /var/lib/gitea
mkdir -p /etc/gitea
chown root:${GITEA_USER} /etc/gitea
chmod 770 /etc/gitea

if [[ ! -f /etc/gitea/app.ini ]]; then
cat > /etc/gitea/app.ini <<'EOF'
APP_NAME = LPI DevOps Aula
RUN_MODE = prod
RUN_USER = git

[server]
PROTOCOL  = http
DOMAIN    = lab-gitea
HTTP_ADDR = 0.0.0.0
HTTP_PORT = 3000
ROOT_URL  = http://lab-gitea:3000/
DISABLE_SSH = false
SSH_PORT    = 22
START_SSH_SERVER = false
OFFLINE_MODE = true

[database]
DB_TYPE = sqlite3
PATH    = /var/lib/gitea/data/gitea.db

[security]
INSTALL_LOCK   = false
PASSWORD_COMPLEXITY = lower,upper,digit

[service]
DISABLE_REGISTRATION = true
SHOW_REGISTRATION_BUTTON = false
EOF
fi
# El instalador web escribe app.ini como el usuario del servicio (git).
chown root:${GITEA_USER} /etc/gitea/app.ini
chmod 660 /etc/gitea/app.ini

echo "==> [5/6] Unidad systemd"
cat > /etc/systemd/system/gitea.service <<'EOF'
[Unit]
Description=Gitea (Git con una taza de te)
After=network.target

[Service]
User=git
Group=git
WorkingDirectory=/var/lib/gitea
RuntimeDirectory=gitea
ExecStart=/usr/local/bin/gitea web --config /etc/gitea/app.ini
Restart=always
Environment=USER=git HOME=/etc/gitea GITEA_WORK_DIR=/var/lib/gitea
NoNewPrivileges=true
ProtectSystem=full
ProtectHome=true
ReadWritePaths=/var/lib/gitea /etc/gitea

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable --now gitea

echo "==> [6/6] Estado"
systemctl --no-pager status gitea || true
cat <<'AVISO'

Listo. Termina la instalación en http://lab-gitea:3000
 - Crea la cuenta de administrador 'instructor' en el asistente web.
 - Después endurece: chmod 750 /etc/gitea && chmod 640 /etc/gitea/app.ini
 - Crea usuarios del alumnado y la organización 'aula' (ver doc 03 §4).
AVISO
