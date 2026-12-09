# demo-cooperativa — imágenes Go de diagnóstico

Código fuente de las imágenes `quay.io/ricardo_instructor_formacion/cooperativa-web:*` que se usan
en las pruebas de red y overlay del aula. Procede del material de apoyo de EX280/DO280
(`material-curso/curso/imagenes`) y se mantiene aquí para que las imágenes sean reproducibles.

## Imágenes

| Tag | Carpeta | Qué hace |
|---|---|---|
| `web-1.0` / `web-1.1` | `cooperativa-web/` | Servidor HTTP de diagnóstico en **8080** (y 8443 TLS): `/`, `/whoami`, `/version`, `/env`, `/config`, `/healthz`, `/readyz`, `/fail`, `/recover`, `/slow`, `/load`, `/downstream`, `/logs`. |
| `tcp-1.0` | `cooperativa-tcp/` | TCP no-HTTP en **2023**: `banner`, `echo` o `stream`. |
| `rootcheck-1.0` | `cooperativa-rootcheck/` | Imprime el UID efectivo; falla si no es root (demuestra SCC `restricted`/`anyuid`). |
| `job-1.0` | `cooperativa-job/` | Usa la ServiceAccount montada para hacer `GET`/`PATCH` sobre el escalado de un Deployment. |
| `client-1.0` | `cooperativa-client/` | Caja de herramientas: `curl`, `nc`, `openssl`, `dig`, `jq`, `ping`. |
| `podtest-1.0` | `podtest/` | UBI9 minimal con `bash`, `ping`, `ss`, `ip`; pensada para pruebas de red. |

Todas son **non-root** salvo `rootcheck`, que existe precisamente para demostrar lo contrario.
`web` y `tcp` se construyen en varias etapas y la imagen final es `scratch`.

## Estructura

```text
demo-cooperativa/
├── cooperativa-web/       main.go + go.mod + Dockerfile
├── cooperativa-tcp/
├── cooperativa-rootcheck/
├── cooperativa-job/
├── cooperativa-client/    solo Dockerfile (Alpine + herramientas)
├── podtest/               solo Dockerfile (UBI9 minimal)
├── Makefile               original de EX280 (build/push a Quay y Docker Hub)
└── build-push.sh          variante para este repo, solo Quay por defecto
```

## Construir y publicar

```bash
# construye web, podtest y client
./build-push.sh --no-push

# construye y publica los tres en Quay
./build-push.sh

# cambia la versión o el registro
VERSION=1.1 ./build-push.sh
REGISTRY=192.168.56.20:5000 ./build-push.sh

# todas las apps (web, tcp, rootcheck, job, client, podtest)
./build-push.sh --all
```

El destino por defecto es:

```text
quay.io/ricardo_instructor_formacion/cooperativa-web:<app>-<version>
```

Antes de publicar: `docker login quay.io`. El `Makefile` original sigue disponible, pero empuja
también a Docker Hub; `build-push.sh` solo usa Quay.

## Prueba rápida de la web

```bash
docker run --rm -p 8080:8080 \
  quay.io/ricardo_instructor_formacion/cooperativa-web:web-1.0

curl -s http://localhost:8080/ | head
curl -s http://localhost:8080/whoami | python3 -m json.tool
```

## Prueba de overlay entre dos VM

Requisitos: Swarm creado y una red overlay `--attachable`.

```bash
# manager: lab-contenedores
docker network create -d overlay --attachable red-overlay

docker run -d --name cooperativa --network red-overlay \
  --hostname cooperativa \
  quay.io/ricardo_instructor_formacion/cooperativa-web:web-1.0

# worker: lab-dev
docker run -d --name podtest --network red-overlay \
  --hostname podtest \
  quay.io/ricardo_instructor_formacion/cooperativa-web:podtest-1.0 \
  -c 'sleep infinity'

# desde lab-dev
docker exec -it podtest bash
getent hosts cooperativa
curl -sS http://cooperativa:8080/whoami
```

Si `podtest` no tiene `curl`, usa la imagen `client-1.0`, que sí lo incluye:

```bash
docker run --rm --network red-overlay \
  quay.io/ricardo_instructor_formacion/cooperativa-web:client-1.0 \
  curl -sS http://cooperativa:8080/whoami
```

## Notas

- `podtest` instala `iputils` e `iproute`; para `curl` usa `client-1.0` o añade `curl` a su
  Dockerfile y reconstruye.
- El servidor web escucha en **8080**; no uses el 80.
- Para TLS: `--tls`, con `/etc/tls/tls.crt` y `/etc/tls/tls.key`; mTLS con
  `--require-client-cert --client-ca /etc/tls/ca.crt`.
- El código original no incluye un fichero `LICENSE`; antes de redistribuirlo fuera del aula,
  confirma la licencia con el material de EX280.
