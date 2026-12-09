# Despliegue en Kubernetes

Manifiestos Kustomize para las cuatro imágenes:

```text
quay.io/ricardo_instructor_formacion/devops:api-demo-1.0.1
quay.io/ricardo_instructor_formacion/devops:catalog-1.0.1
quay.io/ricardo_instructor_formacion/devops:orders-1.0.1
quay.io/ricardo_instructor_formacion/devops:web-1.0.1
```

## Aplicar

```bash
kubectl apply -k k8s/base
kubectl -n devops-demo get pods,svc
kubectl -n devops-demo rollout status deploy/catalog
kubectl -n devops-demo rollout status deploy/orders
kubectl -n devops-demo rollout status deploy/web
```

El `kustomization.yaml` fija el namespace `devops-demo`. El ConfigMap `devops-demo-config` inyecta
`CATALOG_URL` y `ORDERS_URL`.

## Acceso

NodePort (si el clúster lo permite):

```text
http://<IP-del-nodo>:30080   → web
http://<IP-del-nodo>:30081   → api-demo
```

Port-forward (recomendado en k3s, CRC o clústeres locales):

```bash
kubectl -n devops-demo port-forward svc/web 8080:8080
kubectl -n devops-demo port-forward svc/api-demo 8003:8000
kubectl -n devops-demo port-forward svc/catalog 8001:8000
kubectl -n devops-demo port-forward svc/orders 8002:8000
```

Pruebas:

```bash
curl -s http://localhost:8003/api/v1/productos | python3 -m json.tool
curl -s -X POST http://localhost:8002/pedidos \
  -H 'Content-Type: application/json' \
  -d '{"producto_id":1,"cantidad":2}' | python3 -m json.tool
curl -s http://localhost:8080/ | head
```

## Objetos y decisiones de diseño

| Recurso | Réplicas | Notas |
|---|---|---|
| `Deployment/api-demo` | 1 | Datos en memoria; ideal para una demo |
| `Deployment/catalog` | 2 | Sin estado; se puede escalar |
| `Deployment/orders` | 1 | Pedidos en memoria; con 2 réplicas cada una tendría su propio estado |
| `Deployment/web` | 2 | Sin estado; `readiness` comprueba catálogo y pedidos |

- **Sondas:** `liveness` apunta a `/healthz`; `readiness` a `/readyz`. En `orders` y `web`, `readyz`
  depende de `catalog` (y `orders` también de `orders` en web). Si el catálogo cae, esos pods dejan
  de recibir tráfico; es una decisión didáctica para mostrar dependencias.
- **Recursos:** requests de 50m/64 MiB y límites de 250-300m/192 MiB. Ajusta según el clúster.
- **RollingUpdate:** `maxUnavailable: 0` y `maxSurge: 1` para no perder disponibilidad.
- **Seguridad:** `runAsNonRoot`, UID/GID 10001, `readOnlyRootFilesystem`, `allowPrivilegeEscalation:
  false`, `capabilities.drop: [ALL]` y `emptyDir` en `/tmp`.
- **Prometheus:** anotaciones `prometheus.io/scrape`, `prometheus.io/port` y `prometheus.io/path` en
  las plantillas de pod.

## Logs

```bash
kubectl -n devops-demo logs -l app.kubernetes.io/name=orders --tail=30 -f
kubectl -n devops-demo logs -l app.kubernetes.io/name=web --tail=30
kubectl -n devops-demo logs deploy/catalog
```

Cada línea es JSON. Para filtrar:

```bash
kubectl -n devops-demo logs -l app.kubernetes.io/name=orders --tail=100 \
  | grep '^{' | python3 -c 'import sys,json; [print(json.loads(l)["level"], json.loads(l)["msg"]) for l in sys.stdin]'
```

Si el pod no arranca:

```bash
kubectl -n devops-demo describe pod -l app.kubernetes.io/name=web
kubectl -n devops-demo get events --sort-by=.lastTimestamp
```

## Escalado y actualizaciones

```bash
kubectl -n devops-demo scale deploy/web --replicas=3
kubectl -n devops-demo get pods -l app.kubernetes.io/name=web

kubectl -n devops-demo set image deploy/web \
  web=quay.io/ricardo_instructor_formacion/devops:web-1.0.1
kubectl -n devops-demo rollout status deploy/web
kubectl -n devops-demo rollout history deploy/web
kubectl -n devops-demo rollout undo deploy/web
```

`orders` usa almacenamiento en memoria. Si se escala a más de una réplica, cada pod tendrá su propio
listado de pedidos; para un caso real se usaría una base de datos o Redis. Esta limitación es
deliberada para explicar el estado en microservicios (701.1).

## Prometheus en Kubernetes

```bash
kubectl apply -k k8s/observability
kubectl -n devops-demo port-forward svc/prometheus 9090:9090
```

El ConfigMap `devops-prometheus-config` contiene el scrape de los cuatro servicios y las reglas de
alerta. El Service es NodePort `30090`.

En un clúster con Prometheus Operator se puede usar un `ServiceMonitor`; aquí se ha optado por
configuración estática para que funcione en k3s/CRC sin CRDs adicionales.

## Ingress y HPA opcionales

```bash
kubectl apply -k k8s/optional
```

- `Ingress`: host `devops.demo.local`, clase `nginx`. En k3s con Traefik cambia
  `ingressClassName: nginx` por `traefik` o elimina el campo.
- `HPA`: escala `web` entre 2 y 5 réplicas al 70 % de CPU. Requiere `metrics-server`.

## Limpieza

```bash
kubectl delete -k k8s/optional
kubectl delete -k k8s/observability
kubectl delete -k k8s/base
```

## Validación sin clúster

```bash
kubectl kustomize k8s/base >/dev/null
kubectl kustomize k8s/observability >/dev/null
kubectl kustomize k8s/optional >/dev/null
```

Si usas los digests de `images.lock`, sustituye el tag por la referencia `@sha256:...` en los
manifiestos para una reproducibilidad total.
