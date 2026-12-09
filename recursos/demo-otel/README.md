# demo-otel — microservicios de la práctica 704.4

Dos servicios mínimos instrumentados con **OpenTelemetry** para la práctica de
*tracing* (704.4):

| Servicio | Imagen | Puerto | Función |
|---|---|---|---|
| `aula-web` | `<registry>/otel/aula-web:latest` | 8081 | Recibe `GET /pedido` y llama al backend |
| `aula-api` | `<registry>/otel/aula-api:latest` | 8080 (interno) | Procesa el pedido y responde |

Ambos exportan trazas por **OTLP/HTTP** al endpoint que indique
`OTEL_EXPORTER_OTLP_ENDPOINT` (por defecto `http://tempo:4318`) e imprimen los
logs en formato `logfmt` con el `trace_id` de la petición, para poder
correlacionarlos en Loki.

## Construir y publicar

Se ejecuta preferentemente en `lab-contenedores` (192.168.56.20), que ya tiene
Docker y el registro local:

```bash
cd demo-otel
./build-push.sh
```

Opciones:

```bash
./build-push.sh --registry 192.168.56.20:5000 --tag 1.1.0
./build-push.sh --no-push        # solo construye
./build-push.sh --dry-run        # muestra los comandos
```

Publica `:<tag>` y `:latest`, porque el compose de la práctica usa `latest`.
El registro debe estar en `insecure-registries` del daemon de Docker.

## Probar la demo completa

```bash
./build-push.sh --no-push
REGISTRY=192.168.56.20:5000 docker compose -f docker-compose.demo.yml up -d
```

Servicios:

- Web: <http://localhost:8081/pedido>
- Grafana: <http://localhost:3000> (`admin` / `aula`), datasource Tempo ya provisionado
- Tempo: <http://localhost:3200>

```bash
curl -s http://localhost:8081/pedido | python3 -m json.tool
curl -s -o /dev/null -w '%{http_code}\n' 'http://localhost:8081/pedido?falla=1'   # 502
```

Cada petición genera una traza `web → api`. En Grafana: *Explore → Tempo →
Search* por servicio `web`, o pega el `trace_id` que aparece en los logs:

```bash
docker compose -f docker-compose.demo.yml logs web | grep trace_id
```

## Uso en la práctica 704.4

El PDF de 704.4 ya trae su propio `docker-compose.yml` con `tempo`, `grafana`,
`web` y `api`. Solo hay que asegurarse de que las dos imágenes están en el
registro local:

```bash
docker pull 192.168.56.20:5000/otel/aula-web:latest
docker pull 192.168.56.20:5000/otel/aula-api:latest
```

## Variables de entorno

| Variable | Por defecto | Uso |
|---|---|---|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | `http://tempo:4318` | Colector/backend OTLP |
| `OTEL_SERVICE_NAME` | `web` / `api` | Nombre del servicio en las trazas |
| `BACKEND_URL` | `http://api:8080` | URL del backend que usa `web` |
| `APP_VERSION` | `1.0.0` | Atributo `service.version` |

## Estructura

```
demo-otel/
├── app/
│   ├── tracing.py   # logging con trace_id + TracerProvider OTLP + instrumentación
│   ├── web.py       # GET /pedido  → llama a api
│   └── api.py       # GET /pedido  → ok / 500 con ?falla=1
├── Dockerfile       # misma imagen para web y api (ARG APP / ARG PORT)
├── requirements.txt
├── build-push.sh
├── docker-compose.demo.yml
├── tempo.local.yaml
└── grafana-datasources.yaml
```
