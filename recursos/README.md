# Recursos y código de las prácticas

Código de las aplicaciones que se ejecutan en el laboratorio. No es material de examen: es el
soporte para las prácticas de 701-704.

| Carpeta | Lenguaje | Qué contiene |
|---|---|---|
| [`devops-images/`](devops-images/) | Python + nginx + Go | Demo de microservicios (`api_demo`, `catalog`, `orders`, `web`), apps de laboratorio (`counter`, `users`, `probes`, `migrate`, `edge`, `minio`, `aula-ci`), Compose, Kubernetes y observabilidad. |
| [`demo-compose-7015/`](demo-compose-7015/) | Python / Flask | Frontend, middleware y backend con autenticación por token y SQLite para 701.5. |
| [`demo-otel/`](demo-otel/) | Python / FastAPI | Dos microservicios instrumentados con OpenTelemetry para 704.4. |
| [`demo-cooperativa/`](demo-cooperativa/) | Go + Dockerfiles | Apps de diagnóstico `web`, `tcp`, `rootcheck`, `job`, `client` y `podtest` para pruebas de red/overlay. |

## Construir

### `devops-images`

```bash
cd devops-images
docker compose up -d --build
make smoke
```

El `README.md` de la carpeta explica tags, puertos, Compose y los manifiestos de `k8s/`.

### `demo-compose-7015`

```bash
cd demo-compose-7015
./build-push.sh --no-push       # construye frontend, backend y middleware
docker compose up -d
```

### `demo-otel`

```bash
cd demo-otel
./build-push.sh --no-push
REGISTRY=192.168.56.20:5000 docker compose -f docker-compose.demo.yml up -d
```

### `demo-cooperativa`

```bash
cd demo-cooperativa
./build-push.sh --no-push       # web, podtest y client
./build-push.sh --all           # añade tcp, rootcheck y job
```

## Imágenes publicadas

Las demos publican en Quay.io:

- [`ricardo_instructor_formacion/devops`](https://quay.io/repository/ricardo_instructor_formacion/devops) — microservicios y apps de laboratorio.
- [`ricardo_instructor_formacion/cooperativa-web`](https://quay.io/repository/ricardo_instructor_formacion/cooperativa-web) — apps Go de diagnóstico (`web-1.0`, `podtest-1.0`, `client-1.0`, …).

Los `images.lock` de cada proyecto fijan los digests cuando están disponibles.

## Licencias

El material didáctico de este repositorio se distribuye bajo la
[GNU General Public License v3.0](https://www.gnu.org/licenses/gpl-3.0.html)
([`LICENSE`](../LICENSE)).

Cada proyecto incluido conserva su licencia o su nota de origen. `devops-images` incluye `LICENSE`; el código
de `demo-cooperativa` procede del material de EX280 y no trae un fichero de licencia propio, así que
revísalo antes de redistribuirlo fuera del aula.
