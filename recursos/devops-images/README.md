# DevOps Demo Images · LPI 701-200

Imágenes de contenedor y material de laboratorio para el curso **LPI DevOps Tools Engineer
(701-200)**. Cubren APIs REST con `curl`, microservicios, Docker Compose, Kubernetes, Prometheus,
Grafana y logs con Loki.

Repositorio de imágenes (público):

```text
quay.io/ricardo_instructor_formacion/devops
```

## Imágenes publicadas

| Tag | Servicio | Puerto | Para qué |
|---|---|---|---|
| `api-demo-1.0.1` | API REST | 8000 | `curl`, JSON, códigos HTTP, Swagger y métricas |
| `catalog-1.0.1` | Catálogo | 8000 | Microservicio de productos |
| `orders-1.0.1` | Pedidos | 8000 | Crea pedidos validando contra `catalog` |
| `web-1.0.1` | Frontend | 8080 | Interfaz que consume catálogo y pedidos |

Imágenes de laboratorio del **701.1** (se construyen con `Dockerfile.labs`):

| Tag | Servicio | Puerto | Para qué |
|---|---|---|---|
| `counter-1.0.0` | Contador | 8000 | Estado en memoria frente a Redis (`MODE=memory` o `MODE=redis`) |
| `users-1.0.0` | Registro | 8000 | Alta con hash, JWT y PostgreSQL (`COMPAT=legacy`, `dual` o `phone`) |
| `probes-1.0.0` | Sondas | 8000 | `/healthz` y `/readyz` con fallo provocado en `/admin` |
| `migrate-1.0.0` | Migraciones | — | Runner `status/up/step/seed` (expand → migrate → contract) |
| `edge-1.0.0` | Edge CDN | 8080 | Caché perimetral con `X-Cache-Status`, TTL y *cache busting* |
| `minio-1.0.0` | S3 + `mc` | 9000 / 9001 | Servidor compatible S3 y cliente `mc`, compilados desde fuente |
| `aula-ci-1.0.0` | Imagen de job CI | — | `node` + `git` + cliente Docker para los jobs de Gitea Actions |

Tamaño comprimido aproximado: **60,6 MiB por tag** (las capas base se comparten).

> MinIO retiró sus imágenes y binarios públicos. `minio-1.0.0` se compila desde el código
> fuente (etiquetas fijadas en `Dockerfile.labs`) y lleva el servidor y `mc` en la misma imagen.

Digests inmutables en [`images.lock`](images.lock).

## Arquitectura

```text
                    ┌─────────────────────┐
   curl / navegador │  web :8080          │
        ───────────►│  (frontend)         │
                    └───────┬─────────────┘
                            │ HTTP
              ┌─────────────┴─────────────┐
              ▼                           ▼
     ┌─────────────────┐         ┌─────────────────┐
     │ catalog :8000   │◄────────│ orders :8000    │
     │ productos       │         │ pedidos         │
     └────────┬────────┘         └────────┬────────┘
              │ /metrics                  │ /metrics
              └──────────────┬────────────┘
                             ▼
                    ┌─────────────────┐
                    │ Prometheus      │──► Grafana
                    │ :9090           │
                    └─────────────────┘
       stdout JSON ──► Promtail ──► Loki :3100 ──► Grafana
```

Los cuatro servicios exponen `/metrics` (Prometheus), `/healthz` (liveness) y `/readyz`
(readiness). Los logs van a **stdout en JSON**, sin ficheros locales, para que funcionen con
`docker logs`, `kubectl logs`, Loki o cualquier stack de logs.

## Inicio rápido

### Solo la API de demostración

```bash
docker run --rm -p 8003:8000 \
  quay.io/ricardo_instructor_formacion/devops:api-demo-1.0.1
```

En otra terminal:

```bash
curl -s http://localhost:8003/api/v1/productos | python3 -m json.tool
curl -s http://localhost:8003/api/v1/productos/1 | python3 -m json.tool
curl -s 'http://localhost:8003/api/v1/buscar?q=teclado' | python3 -m json.tool
curl -s -X POST http://localhost:8003/api/v1/productos \
  -H 'Content-Type: application/json' \
  -d '{"nombre":"Producto demo","categoria":"demo","precio":9.99,"stock":3}'
```

Documentación interactiva: <http://localhost:8003/docs> · métricas: <http://localhost:8003/metrics>.

### Microservicios con Compose

```bash
docker compose up -d --build
# o, usando solo las imágenes publicadas:
docker compose pull && docker compose up -d --no-build
```

| URL | Servicio |
|---|---|
| <http://localhost:8003> | API demo |
| <http://localhost:8001/productos> | Catálogo |
| <http://localhost:8002/pedidos> | Pedidos |
| <http://localhost:8080> | Web |

```bash
curl -s http://localhost:8001/productos | python3 -m json.tool
curl -s -X POST http://localhost:8002/pedidos \
  -H 'Content-Type: application/json' \
  -d '{"producto_id":1,"cantidad":2}' | python3 -m json.tool
```

### Observabilidad

```bash
docker compose -f compose.yaml -f compose.observability.yaml up -d
```

| URL | Herramienta | Credenciales |
|---|---|---|
| <http://localhost:9090> | Prometheus | — |
| <http://localhost:9093> | Alertmanager | — |
| <http://localhost:3000> | Grafana (dashboard provisionado) | `admin` / `admin` |
| <http://localhost:3100> | Loki | — |

Genera tráfico para ver los paneles:

```bash
./scripts/load.sh 50
```

### Kubernetes

```bash
kubectl apply -k k8s/base
kubectl -n devops-demo rollout status deploy/catalog
kubectl -n devops-demo get pods,svc
```

Acceso rápido:

```bash
kubectl -n devops-demo port-forward svc/web 8080:8080
kubectl -n devops-demo port-forward svc/api-demo 8003:8000
# o NodePort: http://<nodo>:30080 (web) y http://<nodo>:30081 (api-demo)
```

Prometheus en Kubernetes:

```bash
kubectl apply -k k8s/observability
kubectl -n devops-demo port-forward svc/prometheus 9090:9090
```

Más detalle en [`docs/kubernetes.md`](docs/kubernetes.md).

### Laboratorio 701.1 y 701.2 (imágenes del aula)

Receta mínima de las cuatro imágenes nuevas. Se construyen y publican con
`./scripts/build-labs.sh` y `./scripts/push-labs.sh` (`Dockerfile.labs`).

```bash
IMG=quay.io/ricardo_instructor_formacion/devops
docker network create aula

# 1) estado en memoria frente a estado externalizado
docker run -d --name c1 -p 8080:8000 $IMG:counter-1.0.0
docker run -d --name redis --network aula redis:7-alpine
docker run -d --name c2 --network aula -p 8082:8000 \
  -e MODE=redis -e REDIS_URL=redis://redis:6379/0 $IMG:counter-1.0.0

# 2) registro sin estado con JWT y PostgreSQL
docker run -d --name pg --network aula -e POSTGRES_PASSWORD=aula \
  -e POSTGRES_DB=aula postgres:16-alpine
docker run --rm --network aula -e PGPASSWORD=aula $IMG:migrate-1.0.0 up
docker run -d --name users --network aula -p 8090:8000 \
  -e COMPAT=legacy -e JWT_SECRET=aula-secret $IMG:users-1.0.0

# 3) migración por fases (expand → migrate → contract)
docker run --rm --network aula -e PGPASSWORD=aula $IMG:migrate-1.0.0 status
docker run --rm --network aula -e PGPASSWORD=aula $IMG:migrate-1.0.0 step 002_expand_phone.sql
docker run --rm --network aula -e PGPASSWORD=aula $IMG:migrate-1.0.0 step 003_backfill_phone.sql
docker run --rm --network aula -e PGPASSWORD=aula $IMG:migrate-1.0.0 step 004_contract_drop_telefono.sql

# 4) sondas en Kubernetes
kubectl apply -f k8s/labs/probes.yaml
kubectl get pods,ep -l app=probes -w
```

```bash
# 701.2 · origen + edge de CDN (el edge cachea al origen 10 s)
docker run -d --name origin --network aula -p 8000:8000 $IMG:counter-1.0.0
docker run -d --name edge   --network aula -p 8080:8080 $IMG:edge-1.0.0
curl -si localhost:8080/info | grep -E 'X-Cache-Status|count'   # MISS
curl -si localhost:8080/info | grep -E 'X-Cache-Status|count'   # HIT
docker pause origin && curl -si localhost:8080/info | grep X-Cache-Status
docker unpause origin
```

`users` simula con `COMPAT` las tres versiones del código (`legacy`, `dual`, `phone`)
para no publicar tres imágenes distintas. `migrate` es un runner de juguete:
guarda el histórico en `schema_migrations` y aplica cada script y su registro en
la misma transacción. No sustituye a Flyway o Liquibase, sirve para ver el
mecanismo.

## Estructura del proyecto

```text
devops-images/
├── Dockerfile                 # multi-stage: api-demo, catalog, orders, web y test
├── requirements.txt
├── apps/
│   ├── common/                # configuración, logging JSON, métricas y middleware
│   ├── api_demo/
│   ├── catalog/
│   ├── orders/
│   └── web/
├── compose.yaml               # demo principal
├── compose.observability.yaml # Prometheus + Alertmanager + Grafana + Loki + Promtail
├── k8s/
│   ├── base/                  # namespace, configmap, deployments y services
│   ├── observability/         # Prometheus
│   └── optional/              # Ingress y HPA
├── observability/
│   ├── prometheus/            # scrape config y reglas de alerta
│   ├── alertmanager/
│   ├── grafana/               # datasources, provider y dashboard
│   ├── loki/
│   └── promtail/
├── scripts/
│   ├── build.sh
│   ├── push.sh
│   ├── smoke-test.sh
│   ├── manual-demo.sh
│   ├── curl-demo.sh
│   ├── load.sh
│   ├── verify-quay.py
│   └── quay-set-expiration.py
├── docs/
├── tests/
└── images.lock
```

## Comandos útiles

```bash
make build             # construye las cuatro imágenes
make test              # pytest dentro de Docker
make up                # levanta la demo
make smoke             # prueba de humo extremo a extremo
make curl              # ejemplos de consulta
make logs              # logs en vivo
make down              # para la demo
make k8s-validate      # valida los manifiestos Kustomize
make quay-tags         # lista los tags publicados
```

## Variables de entorno

| Variable | Defecto | Uso |
|---|---|---|
| `SERVICE_NAME` | nombre del servicio | Aparece en logs y métricas |
| `APP_VERSION` | `dev` | Versión mostrada en `/info` |
| `PORT` | `8000` / `8080` | Puerto de escucha |
| `LOG_LEVEL` | `INFO` | Nivel de logging |
| `CATALOG_URL` | `http://catalog:8000` | URL interna del catálogo |
| `ORDERS_URL` | `http://orders:8000` | URL interna de pedidos |
| `HTTP_TIMEOUT` | `2.0` | Timeout de llamadas entre servicios |

## Seguridad

- Todos los procesos corren como usuario **UID 10001**, no root.
- `readOnlyRootFilesystem: true` y `tmpfs`/`emptyDir` para `/tmp`.
- `allowPrivilegeEscalation: false` y `capabilities.drop: [ALL]`.
- Sin secretos embebidos: la configuración llega por variables de entorno.
- Imágenes públicas: no hace falta `imagePullSecret`.
- **Versión 1.0.1**: 0 vulnerabilidades altas, 0 corregibles y 1 media no corregible
  (`coreutils` de Debian). Detalle en [`docs/seguridad.md`](docs/seguridad.md).

## Quay: caducidad de tags

Los **tags activos** de `1.0.1` están publicados **sin caducidad**; se ha verificado con la API de
Quay (`expiration` vacío). La API antigua del repositorio sigue mostrando `tag_expiration_s:
1209600` como valor heredado, pero los tags activos no expiran.

Cada vez que publiques una versión nueva, comprueba el resultado:

```bash
python3 ./scripts/verify-quay.py
```

Si algún tag nuevo apareciera con caducidad, en <https://quay.io/repository/ricardo_instructor_formacion/devops?tab=settings>
pon **Tag Expiration → Never** y vuelve a publicar. El script `scripts/quay-set-expiration.py` no
puede cambiarlo con el robot de push porque Quay exige una sesión de usuario y token CSRF.

## Documentación del curso

- [`docs/guia-curso.md`](docs/guia-curso.md) — prácticas por objetivos 701.1, 702.1, 702.2, 702.3, 703.2, 704.2 y 704.3.
- [`docs/seguridad.md`](docs/seguridad.md) — análisis de vulnerabilidades y cambios de la versión 1.0.1.
- [`docs/observabilidad.md`](docs/observabilidad.md) — PromQL, LogQL, alertas y dashboard.
- [`docs/kubernetes.md`](docs/kubernetes.md) — despliegue, sondas, logs, escalado y rollout.
- [`docs/quay.md`](docs/quay.md) — publicación, versionado y credenciales.

## Licencia

MIT. Consulta [`LICENSE`](LICENSE).
