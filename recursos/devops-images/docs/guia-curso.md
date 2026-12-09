# Guía de laboratorio · LPI DevOps 701-200

Prácticas sobre las imágenes publicadas en:

```text
quay.io/ricardo_instructor_formacion/devops
```

Cada bloque indica la sección del temario que cubre, los comandos y el resultado esperado.

---

## Lab 1 · APIs REST y curl (701.1)

**Objetivo:** entender recursos, verbos HTTP, JSON, códigos de estado y documentación de una API.

```bash
docker run -d --name api-demo -p 8003:8000 \
  quay.io/ricardo_instructor_formacion/devops:api-demo-1.0.1

curl -s http://localhost:8003/api/v1/productos | python3 -m json.tool
curl -s http://localhost:8003/api/v1/productos/1 | python3 -m json.tool
curl -s 'http://localhost:8003/api/v1/buscar?q=teclado' | python3 -m json.tool
```

Crear un recurso:

```bash
curl -s -X POST http://localhost:8003/api/v1/productos \
  -H 'Content-Type: application/json' \
  -d '{"nombre":"Producto demo","categoria":"demo","precio":9.99,"stock":3}' \
  | python3 -m json.tool
```

Códigos HTTP:

```bash
for path in /healthz /api/v1/productos/1 /api/v1/productos/9999 /api/v1/fallar; do
  printf '%-28s -> ' "$path"
  curl -s -o /dev/null -w '%{http_code}\n' "http://localhost:8003${path}"
done
```

Resultado esperado: `200`, `200`, `404`, `500`. Abre <http://localhost:8003/docs> para ver Swagger.

**Preguntas de aula**

1. ¿Qué diferencia hay entre `GET /productos` y `GET /productos/1`?
2. ¿Por qué `POST` no es idempotente y `PUT` sí?
3. ¿Qué representa un `404` frente a un `500`?
4. ¿Por qué la API no guarda la sesión del cliente?

El endpoint `/api/v1/lento?segundos=2` permite practicar latencia; `/api/v1/fallar` genera un error
controlado para probar alertas.

---

## Lab 2 · Microservicios desplegados a mano (702.1)

**Objetivo:** crear una red, arrancar servicios, resolver nombres por DNS y leer logs.

Opción guiada:

```bash
./scripts/manual-demo.sh up
./scripts/manual-demo.sh status
```

Opción paso a paso:

```bash
docker network create devops-manual

docker run -d --name devops-manual-catalog --network devops-manual \
  --network-alias catalog \
  -p 8011:8000 \
  -e SERVICE_NAME=catalog \
  quay.io/ricardo_instructor_formacion/devops:catalog-1.0.1

docker run -d --name devops-manual-orders --network devops-manual \
  --network-alias orders \
  -p 8012:8000 \
  -e SERVICE_NAME=orders \
  -e CATALOG_URL=http://catalog:8000 \
  quay.io/ricardo_instructor_formacion/devops:orders-1.0.1

docker run -d --name devops-manual-web --network devops-manual \
  --network-alias web \
  -p 8090:8080 \
  -e SERVICE_NAME=web \
  -e CATALOG_URL=http://catalog:8000 \
  -e ORDERS_URL=http://orders:8000 \
  quay.io/ricardo_instructor_formacion/devops:web-1.0.1
```

Comprobaciones:

```bash
curl -s http://localhost:8011/productos | python3 -m json.tool
curl -s -X POST http://localhost:8012/pedidos \
  -H 'Content-Type: application/json' \
  -d '{"producto_id":1,"cantidad":2}' | python3 -m json.tool
curl -s http://localhost:8090/ | head
```

DNS interno:

```bash
docker exec devops-manual-web getent hosts catalog
docker exec devops-manual-web getent hosts orders
```

Logs:

```bash
docker logs -f devops-manual-orders
docker logs --tail 20 devops-manual-web
```

**Fallo controlado:** para `devops-manual-catalog` y repite el `POST /pedidos`. `orders` debe responder
`503` porque no puede validar el producto. Arranca de nuevo el catálogo y comprueba la recuperación.

Limpieza:

```bash
./scripts/manual-demo.sh down
```

**Preguntas:** ¿por qué `catalog` no se publica al host en Kubernetes? ¿Qué diferencia hay entre
`-p 8011:8000` y `expose`? ¿Qué pasa con los pedidos si se recrea `orders`?

---

## Lab 3 · Docker Compose (702.2)

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f --tail 20
```

Comprueba la red y el DNS de servicio:

```bash
docker network ls | grep devops-demo
docker compose exec web getent hosts catalog
```

Actualización de imágenes:

```bash
docker compose pull
docker compose up -d
```

Parada sin perder datos (no hay volúmenes de datos en esta demo):

```bash
docker compose down
```

**Comparación con el despliegue manual:** Compose declara el estado deseado, crea la red, aplica
healthchecks y respeta `depends_on`; el despliegue manual obliga a recordar el orden y las variables.

---

## Lab 4 · Construcción de imágenes (702.3)

```bash
VERSION=1.0.1 ./scripts/build.sh
docker image ls | grep ricardo_instructor_formacion
```

Analiza el `Dockerfile`:

- etapa `base` compartida: Python, `curl`, venv y usuario `10001`;
- etapas `api-demo`, `catalog`, `orders` y `web`;
- usuario no root y `HEALTHCHECK`;
- `.dockerignore` para no enviar tests, documentación ni manifiestos al contexto.

Prueba sin root y con sistema de ficheros de solo lectura:

```bash
docker run --rm -p 8003:8000 \
  --read-only --tmpfs /tmp --user 10001:10001 \
  quay.io/ricardo_instructor_formacion/devops:api-demo-1.0.1
```

Construcción y publicación (requiere credenciales con push):

```bash
VERSION=1.0.1 ./scripts/push.sh
python3 ./scripts/verify-quay.py
```

**Preguntas:** ¿por qué se copia primero `requirements.txt`? ¿Qué aporta `--target`? ¿Por qué la
imagen final no lleva compiladores? ¿Qué diferencia hay entre `ENTRYPOINT` y `CMD`?

---

## Lab 5 · Kubernetes (703.2)

```bash
kubectl apply -k k8s/base
kubectl -n devops-demo get pods,svc
kubectl -n devops-demo rollout status deploy/catalog
kubectl -n devops-demo rollout status deploy/web
```

Acceso:

```bash
kubectl -n devops-demo port-forward svc/web 8080:8080
kubectl -n devops-demo port-forward svc/api-demo 8003:8000
```

En otra terminal:

```bash
curl -s http://localhost:8003/api/v1/productos | python3 -m json.tool
curl -s http://localhost:8080/ | head
```

Logs y depuración:

```bash
kubectl -n devops-demo logs -l app.kubernetes.io/name=orders --tail=30 -f
kubectl -n devops-demo describe pod -l app.kubernetes.io/name=web
kubectl -n devops-demo get endpoints
```

Escalado y rollout:

```bash
kubectl -n devops-demo scale deploy/web --replicas=3
kubectl -n devops-demo get pods -l app.kubernetes.io/name=web
# tras cambiar la imagen o un manifiesto:
kubectl -n devops-demo rollout status deploy/web
kubectl -n devops-demo rollout undo deploy/web
```

Comprueba las sondas: `orders` y `web` no están *ready* si `catalog` no responde. Es una decisión
didáctica para mostrar dependencias; en producción valora si quieres que la web siga sirviendo aunque
el catálogo falle.

---

## Lab 6 · Prometheus (704.2)

```bash
docker compose -f compose.yaml -f compose.observability.yaml up -d
./scripts/load.sh 40
```

Abre <http://localhost:9090> y prueba:

```promql
up
sum by (job) (rate(http_requests_total[5m]))
100 * sum by (job) (rate(http_requests_total{status=~"5.."}[5m]))
  / sum by (job) (rate(http_requests_total[5m]))
histogram_quantile(0.95, sum by (le, job) (rate(http_request_duration_seconds_bucket[5m])))
sum by (status) (rate(orders_created_total[5m]))
sum by (result) (rate(catalog_lookups_total[5m]))
```

Targets: <http://localhost:9090/targets>. Deben aparecer `api-demo`, `catalog`, `orders` y `web` en
estado `UP`.

Alertas: <http://localhost:9090/alerts> y <http://localhost:9093>. Para ver `ServiceDown`, para un
servicio y espera dos minutos:

```bash
docker compose stop catalog
# espera y consulta up{job="catalog"}
docker compose start catalog
```

**Preguntas:** ¿por qué Prometheus usa *pull*? ¿Qué diferencia hay entre counter y gauge? ¿Por qué
`rate()` necesita un rango `[5m]`? ¿Qué hace `sum by (le)`?

---

## Lab 7 · Logs y Loki (704.3)

```bash
docker compose logs -f catalog
docker compose logs --no-log-prefix catalog | tail -1 | python3 -m json.tool
```

El log es una línea JSON con `ts`, `level`, `service`, `version`, `msg`, `http_method`, `http_path`,
`http_status`, `duration_ms` y `request_id`.

En Grafana (<http://localhost:3000>, `admin`/`admin`), abre **Explore → Loki** y prueba:

```logql
{service="catalog"}
{service=~"orders|web"} |= "ERROR"
{service="orders"} | json | http_status >= 500
```

En Kubernetes:

```bash
kubectl -n devops-demo logs -l app.kubernetes.io/name=catalog --tail=20
kubectl -n devops-demo logs -l app.kubernetes.io/name=orders --tail=20 -f
```

**Aclaración importante:** Prometheus almacena **métricas**, no logs. Para logs se usan
`docker logs`, `kubectl logs` o Loki/Promtail. PromQL consulta series temporales; LogQL consulta
líneas de log.

---

## Lab 8 · Seguridad y cadena de suministro (704.1)

- Verifica el usuario de la imagen:

```bash
docker run --rm --entrypoint id quay.io/ricardo_instructor_formacion/devops:api-demo-1.0.1
```

- Ejecuta con sistema de ficheros de solo lectura y sin capacidades:

```bash
docker run --rm -p 8003:8000 --read-only --tmpfs /tmp \
  --cap-drop ALL --security-opt no-new-privileges \
  quay.io/ricardo_instructor_formacion/devops:api-demo-1.0.1
```

- Inspecciona labels OCI y SBOM si usas `syft`/`trivy`:

```bash
docker image inspect quay.io/ricardo_instructor_formacion/devops:api-demo-1.0.1 \
  --format '{{json .Config.Labels}}' | python3 -m json.tool
```

- En Kubernetes, revisa `securityContext`, `readOnlyRootFilesystem` y `capabilities.drop` en
  `k8s/base/*.yaml`.

**Preguntas:** ¿por qué no se ejecuta como root? ¿Qué riesgo tiene montar el socket de Docker? ¿Qué
aporta un SBOM? ¿Qué diferencia hay entre RBAC y una NetworkPolicy?

---

## Limpieza final

```bash
docker compose -f compose.yaml -f compose.observability.yaml down -v
kubectl delete -k k8s/base
./scripts/manual-demo.sh down
```
