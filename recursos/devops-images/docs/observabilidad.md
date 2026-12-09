# Observabilidad: métricas, logs y alertas

La demo separa deliberadamente las tres señales:

| Señal | Herramienta | Dónde se consulta |
|---|---|---|
| Métricas | Prometheus | `http://localhost:9090` |
| Logs | Loki + Promtail | Grafana → Explore → Loki |
| Paneles | Grafana | `http://localhost:3000` |
| Alertas | Prometheus + Alertmanager | `http://localhost:9093` |

## Puesta en marcha

```bash
docker compose -f compose.yaml -f compose.observability.yaml up -d
./scripts/load.sh 50
```

Servicios y puertos:

- Prometheus: `9090`
- Alertmanager: `9093`
- Grafana: `3000` (`admin` / `admin`)
- Loki: `3100`

## Qué expone cada servicio

Todos los servicios publican en `/metrics`:

- `http_requests_total{service, method, path, status}` → counter.
- `http_request_duration_seconds_bucket{service, method, path, le}` → histograma.
- `http_requests_in_progress{service}` → gauge.
- Métricas de negocio:
  - `demo_products`
  - `demo_products_created_total`
  - `demo_products_deleted_total`
  - `demo_simulated_failures_total`
  - `catalog_lookups_total{result}`
  - `catalog_searches_total`
  - `orders_created_total{status}`
  - `catalog_calls_total{result}`
  - `catalog_call_duration_seconds`
  - `web_orders_submitted_total{result}`

Ejemplos:

```bash
curl -s http://localhost:8001/metrics | grep catalog_
curl -s http://localhost:8002/metrics | grep orders_
curl -s http://localhost:8003/metrics | grep demo_
```

## PromQL esencial

```promql
# Peticiones por segundo y servicio
sum by (job) (rate(http_requests_total[5m]))

# Porcentaje de errores 5xx
100 * sum by (job) (rate(http_requests_total{status=~"5.."}[5m]))
  / sum by (job) (rate(http_requests_total[5m]))

# Latencia p95 por servicio
histogram_quantile(
  0.95,
  sum by (le, job) (rate(http_request_duration_seconds_bucket[5m]))
)

# Disponibilidad de los targets
up

# Pedidos creados por estado
sum by (status) (rate(orders_created_total[5m]))

# Consultas al catálogo por resultado
sum by (result) (rate(catalog_lookups_total[5m]))

# Llamadas al catálogo que fallan
sum(rate(catalog_calls_total{result="error"}[5m]))
```

### Conceptos que ilustra

- **Counter**: solo crece (`http_requests_total`); se convierte en tasa con `rate()`.
- **Gauge**: sube y baja (`http_requests_in_progress`, `demo_products`).
- **Histograma**: bandas acumuladas `_bucket` con etiqueta `le`; percentiles con
  `histogram_quantile`.
- **Rango**: `[5m]` son las muestras de los últimos 5 minutos; `rate()` exige un vector de rango.
- **Agregación**: `sum by (job)` agrupa las series; `sum by (le)` conserva el límite del histograma.
- **Cardinalidad**: nunca uses `user_id` o la IP como etiqueta.

## Alertas

`observability/prometheus/rules.yml` incluye:

- `ServiceDown`: `up == 0` durante 2 minutos.
- `HighErrorRate`: más del 5 % de 5xx durante 5 minutos.
- `HighLatencyP95`: p95 superior a 1 segundo durante 5 minutos.
- `CatalogErrors`: `orders` no puede llamar a `catalog`.

Prometheus evalúa las reglas y envía las alertas a Alertmanager. En esta demo Alertmanager no tiene
un receptor externo (correo, Slack, etc.); las alertas se ven en su interfaz. En un entorno real se
añade un receptor en `observability/alertmanager/alertmanager.yml`.

Prueba rápida:

```bash
docker compose stop catalog
# espera ~2 minutos y consulta:
curl -s http://localhost:9090/api/v1/alerts | python3 -m json.tool
docker compose start catalog
```

## Logs

Formato de cada línea (stdout):

```json
{
  "ts": "2026-12-01T15:30:29.140Z",
  "level": "INFO",
  "service": "catalog",
  "version": "1.0.1",
  "msg": "petición http",
  "event": "http_request",
  "http_method": "GET",
  "http_path": "/productos",
  "http_status": 200,
  "duration_ms": 1.7,
  "request_id": "1ac5f0ab53d7",
  "client_ip": "172.18.0.1"
}
```

Consultas útiles:

```bash
docker compose logs -f catalog
docker compose logs --no-log-prefix orders | tail -n 5 | python3 -m json.tool
kubectl -n devops-demo logs -l app.kubernetes.io/name=web --tail=30 -f
```

### LogQL en Grafana

Datasource **Loki**, explorador:

```logql
{service="catalog"}
{service=~"orders|web"} |= "ERROR"
{service="orders"} | json | http_status >= 500
{service="orders"} | json | event="order_created"
```

Promtail descubre los contenedores por el socket de Docker y añade las etiquetas `container`,
`service`, `project` y `stream`. Para Kubernetes se puede usar Promtail DaemonSet o Grafana Alloy;
en esta demo el objetivo es que el alumno vea el mismo JSON en `kubectl logs` y en Loki.

## Grafana

El dashboard **DevOps Demo · Microservicios** se aprovisiona automáticamente:

- peticiones/segundo por servicio;
- tasa de errores 5xx;
- latencia p95;
- estado `up` de los targets;
- pedidos por estado;
- consultas al catálogo;
- panel de logs de Loki.

Para modificarlo, edita `observability/grafana/dashboards/devops-demo.json` y reinicia Grafana, o
guarda una copia desde la UI.

## Métricas vs logs

- **Prometheus** responde a *¿cuánto, cuándo y con qué tendencia?* y dispara alertas.
- **Loki** responde a *¿qué pasó exactamente en esta petición?*.
- El `request_id` y el `trace_id` (si se añade más adelante) son el pegamento entre ambas señales.

Prometheus no ingiere líneas de log; para logs se usa Loki/ELK o `kubectl logs`. Esta distinción es
frecuente en el examen y en entrevistas.
