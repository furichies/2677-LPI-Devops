# 04 — Docker Engine y Podman en `lab-contenedores`

> **Documentación de apoyo didáctico elaborada por el instructor.**
> No es material oficial de Linux Professional Institute (CC BY-NC-ND 4.0 sobre el material fuente).

---

## Objetivos

- Instalar **Docker Engine** (repositorio oficial) con el plugin **Compose**.
- Instalar **Podman** en modo *rootless* y `podman-compose`.
- Configurar un **registro local inseguro** para practicar push/pull (702.3).
- Comprobar la interoperabilidad OCI: imagen construida con Docker usable por Podman y viceversa.

## 1. Requisitos previos

- `lab-contenedores` con Debian 13 y red listas (doc 02).
- Aprovisionamiento automático: `scripts/provision-docker-podman.sh`. Manual: sigue estos pasos.

## 2. Docker Engine paso a paso

### 2.1 Repositorio oficial de Docker

```bash
sudo apt update && sudo apt install -y ca-certificates curl gnupg
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/debian/gpg | \
  sudo gpg --batch --yes --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

# El fichero debe tener UNA sola línea: "suite component" no se puede partir.
. /etc/os-release
printf 'deb [arch=amd64 signed-by=%s] %s %s stable\n' \
  /etc/apt/keyrings/docker.gpg \
  https://download.docker.com/linux/debian \
  "$VERSION_CODENAME" |
  sudo tee /etc/apt/sources.list.d/docker.list >/dev/null

cat /etc/apt/sources.list.d/docker.list   # comprueba que es una sola línea
sudo apt update
```

### 2.2 Instalación y habilitación

```bash
sudo apt install -y docker-ce docker-ce-cli containerd.io \
  docker-buildx-plugin docker-compose-plugin

sudo usermod -aG docker devops      # docker sin sudo (vuelve a entrar en la sesión)
systemctl is-active docker
docker version && docker compose version
```

> **No mezcles** estos paquetes con los de Debian (`docker.io`, `docker-cli`,
> `docker-buildx`): comparten ficheros como `/usr/libexec/docker/cli-plugins/docker-buildx`
> y `dpkg` falla con «trying to overwrite». Si ya estaban instalados, quita primero
> `docker-buildx` (y `docker.io`/`docker-cli` si estorban) y reinstala los de Docker CE.

### 2.3 Prueba de humo

```bash
docker run --rm hello-world
docker run -d --name web -p 8080:80 nginx
curl -I http://localhost:8080
docker rm -f web
```

## 3. Podman rootless paso a paso

### 3.1 Instalación

```bash
sudo apt install -y podman slirp4netns uidmap fuse-overlayfs
podman --version
```

### 3.2 Subuid y subgid (rootless)

Debian crea rangos por defecto para `devops`; verifícalos:

```bash
grep ^devops /etc/subuid /etc/subgid
# devops:100000:65536  (o similar) -> correcto
```

### 3.3 Registros y prueba

```bash
podman run --rm hello-world        # usa registry docker.io
podman ps -a
```

Si el aula no tiene salida a docker.io, configura espejo en
`~/.config/containers/registries.conf`:

```toml
unqualified-search-registries = ["docker.io"]

[[registry]]
prefix = "docker.io/library"
location = "192.168.56.20:5000"   # registro local del punto 4
insecure = true
```

### 3.4 Podman-compose (alternativa didáctica a Compose)

```bash
sudo apt install -y podman-compose   # o pipx install podman-compose
podman-compose --version
```

## 4. Registro local inseguro (para 702.3)

```bash
docker run -d --name registro --restart always -p 5000:5000 \
  -e REGISTRY_HTTP_ADDR=0.0.0.0:5000 registry:2

# Docker debe aceptar el registro inseguro en el daemon:
sudo tee /etc/docker/daemon.json >/dev/null <<'EOF'
{
  "insecure-registries": ["192.168.56.20:5000", "lab-contenedores:5000"],
  "log-driver": "json-file",
  "log-opts": { "max-size": "10m", "max-file": "3" }
}
EOF
sudo systemctl restart docker

# Podman rootless (por usuario):
mkdir -p ~/.config/containers
tee ~/.config/containers/registries.conf >/dev/null <<'EOF'
unqualified-search-registries = ["docker.io"]

[[registry]]
location = "192.168.56.20:5000"
insecure = true
EOF
```

Sin `unqualified-search-registries`, Podman 5+ rechaza nombres cortos como `nginx:alpine`
(«short-name … did not resolve»). Con esa línea puedes usar el nombre corto; si el registro
local no tiene la imagen, usa el nombre completo `docker.io/library/nginx:alpine` o publícala
primero en `192.168.56.20:5000`.

Prueba completa:

```bash
docker tag hello-world 192.168.56.20:5000/hello:aula
docker push 192.168.56.20:5000/hello:aula
podman pull 192.168.56.20:5000/hello:aula      # OCI: la misma imagen, otra herramienta
```

## 5. Precarga y limpieza para el Tema 702

Antes de empezar las prácticas hay que decidir qué deja la VM hecho. La respuesta corta:
**motor instalado e imágenes base precargadas, pero sin contenedores, redes ni volúmenes de
prácticas**. Las imágenes ocupan disco (no RAM); los contenedores solo consumen memoria mientras
corren, pero dejan nombres y puertos ocupados y contaminan el estado inicial.

```bash
# En lab-contenedores, como devops:
bash scripts/preparar-702.sh

# Solo limpiar restos, sin volver a descargar:
bash scripts/preparar-702.sh --solo-limpieza

# Sin trivy (aula sin internet o si ya está instalado):
bash scripts/preparar-702.sh --no-trivy
```

El script:

1. elimina contenedores (salvo `registro`), redes y volúmenes de prácticas;
2. precarga `alpine:3`, `nginx:alpine`, `redis:alpine`, `node:22-alpine` y `registry:2`;
3. instala `trivy` (si hay red) y descarga su base de datos;
4. muestra el estado final y el espacio usado.

Imágenes necesarias y coste aproximado:

| Imagen | Para qué | Disco |
|---|---|---|
| `alpine:3` | inicializadores y pruebas | ~8 MB |
| `nginx:alpine` | web de 702.1 y 702.2 | ~50 MB |
| `redis:alpine` | datos de 702.2 | ~40 MB |
| `node:22-alpine` | build de 702.3 | ~130 MB |
| `registry:2` | registro local | ~25 MB |
| trivy (binario) + BD | escaneo de 702.3.2 | ~150 MB + BD |

**No precargues** imágenes de prácticas anteriores (`api-aula`, `hello`) ni dejes contenedores
arrancados: el alumno debe construir y arrancar lo suyo. El registro puede quedar arrancado; si
prefieres apagarlo, `docker stop registro` (las prácticas lo vuelven a arrancar).

Con esto, toma el snapshot **`FASE-2`** y úsalo como estado de partida de las cinco lecciones.

## 6. Docker vs Podman — resumen para el aula

| Aspecto | Docker | Podman |
|---|---|---|
| Arquitectura | daemon (`dockerd`) centralizado | sin daemon, fork/exec |
| Seguridad | root por defecto (grupo `docker` ≈ root) | rootless por diseño |
| systemd | — | `podman generate systemd` / Quadlet |
| Compose | `docker compose` | `podman-compose` |
| Imágenes | OCI (docker.io, ghcr, …) | OCI (compatibles e intercambiables) |
| sockets | `/var/run/docker.sock` | `/run/user/1000/podman/podman.sock` |

## 7. Verificación

| Prueba | Comando | Esperado |
|---|---|---|
| Docker activo | `systemctl is-active docker` | `active` |
| Docker sin sudo | `docker run --rm hello-world` | mensaje de hello-world |
| Podman rootless | `podman run --rm hello-world` | mensaje de hello-world |
| Compose | `docker compose version` | versión v2.x |
| Registro | `curl http://192.168.56.20:5000/v2/_catalog` | `{"repositories":[...]}` |
| Interop OCI | pull/push entre docker y podman | la imagen circula entre ambos |

---

**Siguiente paso:** snapshot **`FASE-1`** y continuar con [05-kubernetes-k3s.md](05-kubernetes-k3s.md).
