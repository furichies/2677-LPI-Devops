# 03 — Gitea nativo en `lab-gitea`

> **Documentación de apoyo didáctico elaborada por el instructor.**
> No es material oficial de Linux Professional Institute (CC BY-NC-ND 4.0 sobre el material fuente).

---

## Objetivos

- Instalar **Gitea** como binario nativo con `systemd` y base de datos **SQLite**.
- Exponer la web en `http://lab-gitea:3000` y el clonado git por HTTP y SSH.
- Crear usuarios, organización y el primer repositorio del aula.
- Dejarlo listo como remoto para los ejercicios de 701.3 (Gestión de código fuente) y
  701.4 (CI/CD con Gitea Actions).

## 1. Requisitos previos

- `lab-gitea` instalada según [02-escenario-laboratorio.md](02-escenario-laboratorio.md).
- Acceso a Internet (NAT) y resolución `lab-gitea` desde el resto de VMs.
- Puedes aprovisionarlo automáticamente con `scripts/provision-gitea.sh` (recomendado) o a mano
  siguiendo los pasos de este documento.

## 2. Instalación manual paso a paso

### 2.1 Dependencias y usuario de servicio

```bash
sudo apt update
sudo apt install -y git curl wget

# usuario sin login para el servicio
sudo adduser --system --group --disabled-password --shell /bin/bash --home /etc/gitea git
```

### 2.2 Descargar el binario de Gitea

```bash
GITEA_VERSION=1.24.6        # pin de versión del aula; comprobar https://dl.gitea.com/gitea/
sudo wget -O /usr/local/bin/gitea \
  "https://dl.gitea.com/gitea/${GITEA_VERSION}/gitea-${GITEA_VERSION}-linux-amd64"
sudo chmod +x /usr/local/bin/gitea
gitea --version
```

### 2.3 Estructura de directorios

```bash
sudo mkdir -p /var/lib/gitea/{custom,data,log}
sudo chown -R git:git /var/lib/gitea
sudo chmod -R 750 /var/lib/gitea
sudo mkdir -p /etc/gitea
sudo chown root:git /etc/gitea
sudo chmod 770 /etc/gitea     # se endurecerá a 750 tras la instalación web
```

### 2.4 Configuración inicial (`app.ini`)

```bash
sudo tee /etc/gitea/app.ini >/dev/null <<'EOF'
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
SECRET_KEY     = cambialo-en-la-instalacion
INTERNAL_TOKEN =
PASSWORD_COMPLEXITY = lower,upper,digit

[service]
DISABLE_REGISTRATION = true        # sólo se registran por invitación del admin
SHOW_REGISTRATION_BUTTON = false
EOF
# El fichero lo crea root, pero Gitea corre como 'git' y el instalador web
# necesita escribirlo. Sin esto: "open /etc/gitea/app.ini: permission denied".
sudo chown root:git /etc/gitea/app.ini
sudo chmod 660 /etc/gitea/app.ini
sudo systemctl daemon-reload
```

> `INSTALL_LOCK = false` permite completar la instalación por la web (punto 2.5). Si prefieres
> instalar 100 % por CLI, crea primero los secretos con `gitea generate secret ...` y marca `true`.

### 2.5 Unidad systemd

```bash
sudo tee /etc/systemd/system/gitea.service >/dev/null <<'EOF'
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
# Endurecimiento básico
NoNewPrivileges=true
ProtectSystem=full
ProtectHome=true
ReadWritePaths=/var/lib/gitea /etc/gitea

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl enable --now gitea
systemctl status gitea --no-pager
```

### 2.6 Asistente de instalación web

1. Desde Windows, abre `http://lab-gitea:3000`.
2. **Configuración de base de datos**: SQLite3 (ya rellenado).
3. **Configuración general**: dominio `lab-gitea`, URL base `http://lab-gitea:3000/`.
4. **Opciones de servidor y de terceros**: deja SSH activado, puerto `22`.
5. **Configuración de la cuenta de administrador**: usuario `instructor`, correo y contraseña de aula.
6. Pulsa **Instalar Gitea**. Tras finalizar:
   ```bash
   sudo chmod 750 /etc/gitea && sudo chmod 640 /etc/gitea/app.ini   # endurecer permisos
   ```

## 3. Configuración del clonado por SSH

El usuario del sistema `git` recibe las conexiones git por SSH. **No se autentica con contraseña**:
el usuario `git` no tiene password, así que SSH debe usar una clave pública. Gitea gestiona
`/etc/gitea/.ssh/authorized_keys` automáticamente; **no lo edites a mano**.

En `lab-dev` (o el host Windows) crea tu clave si aún no la tienes y copia la pública:

```bash
ssh-keygen -t ed25519 -N '' -f ~/.ssh/id_ed25519   # si no existe
cat ~/.ssh/id_ed25519.pub
```

En Gitea, entra como `instructor` → avatar → **Ajustes → Claves SSH / GPG** → **Añadir clave** y
pega la clave pública. Cada alumno hace lo mismo con su usuario. Comprueba que autentica sin
contraseña:

```bash
ssh -T git@lab-gitea
# Hi there, instructor! You've successfully authenticated...
```

> Si `ssh -T` responde «Actualmente esta cuenta no está disponible», el usuario `git` tiene shell
> `/usr/sbin/nologin`: cámbiala con `sudo chsh -s /bin/bash git`. El acceso sigue restringido por
> las claves y el comando forzado que Gitea escribe en `authorized_keys`.

> El repositorio `instructor/demo` debe existir antes de clonar (apartado 4.3); si no, el clon
> falla con "repository not found" aunque la autenticación sea correcta.

Con el repositorio creado:

```bash
git clone http://lab-gitea:3000/instructor/demo.git   # usuario y contraseña de Gitea
git clone git@lab-gitea:instructor/demo.git           # con la clave añadida en Gitea
```

## 4. Primer uso del aula

1. Entra como `instructor` en `http://lab-gitea:3000`.
2. **Administración del sitio → Identidad y acceso → Cuentas de usuario**: crea los usuarios del alumnado (p. ej.
   `alumno1`, `alumno2`, …) con contraseña y *Debe cambiar la contraseña en el primer inicio*.
3. Crea el repositorio **`demo`** en tu cuenta `instructor` (o en una organización `aula`, y
   entonces usa `aula/demo` en las URLs). Inicialízalo con README.
4. Si usas una organización, añade a los alumnos al equipo **Developers**.
5. Cada alumno, tras entrar, añade su clave pública SSH (punto 3) y clona `demo`.

## 5. Copia de seguridad y mantenimiento

```bash
# Copia de seguridad completa en caliente (incluye repos, BD y adjuntos).
# Sin --file, gitea dump escribe en el directorio actual; si es /home/devops,
# el usuario git no puede escribir. Forzamos el destino en /tmp.
sudo -u git gitea dump -c /etc/gitea/app.ini --tempdir /tmp \
  --file "/tmp/gitea-dump-$(date +%F).zip"
# genera /tmp/gitea-dump-<fecha>.zip  -> guárdalo fuera de la VM
```

Actualización de versión: sustituir el binario (punto 2.2) por la nueva versión y
`sudo systemctl restart gitea`. La migración de la BD es automática.

## 6. Verificación

| Prueba | Comando / acción | Resultado esperado |
|---|---|---|
| Servicio | `systemctl is-active gitea` | `active` |
| Web desde Windows | `http://lab-gitea:3000` | Página de login de Gitea |
| Web desde otra VM | `curl -I http://lab-gitea:3000` | `HTTP/1.1 200 OK` |
| Clonado HTTP | `git clone http://lab-gitea:3000/instructor/demo.git` | Se descarga el repo |
| Clonado SSH | `git clone git@lab-gitea:instructor/demo.git` | Se descarga el repo |
| Persistencia | `sudo reboot` y repetir las 2 anteriores | Todo sigue funcionando |

---

**Siguiente paso:** tomar la snapshot **`FASE-1`** de `lab-gitea` y continuar con
[04-docker-podman.md](04-docker-podman.md).
