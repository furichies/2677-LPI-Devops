# demo-compose-7015 — composición de software en tres servicios

Laboratorio para el objetivo **701.5** (*Composición de software, licencias y
código abierto*): una aplicación mínima construida con **frontend, middleware y
backend**, cada uno en su contenedor, que se explica sola al ejecutar
`docker compose up`.

No es una demo de seguridad: es un prototipo didáctico. Las credenciales están
en texto plano y el token se firma con una clave fija a propósito, para que el
alumno vea el flujo sin distraerse con configuración.

## Qué se muestra

```
        ┌──────────────┐  1. POST /login                ┌──────────────┐
        │  frontend    │ ──────────────────────────────▶│  middleware  │
        │  Flask :8080 │◀──────────  token  ────────────│  Flask :8000 │
        └──────┬───────┘                                └──────▲───────┘
               │ 2. GET /products (Authorization: Bearer)      │ 3. POST /introspect
               ▼                                               │
        ┌──────────────┐ ──────────────────────────────────────┘
        │   backend    │──▶ SQLite (/tmp/app.db, tmpfs, sin volumen)
        │  Flask :8000 │
        └──────────────┘
```

Tres llamadas, tres responsabilidades:

1. El **frontend** no conoce credenciales: las envía al **middleware** y recibe
   un token firmado.
2. El **frontend** pide los datos al **backend** con `Authorization: Bearer`.
3. El **backend** no conoce la clave del token: lo valida preguntando al
   **middleware** (`/introspect`). Es una llamada servicio a servicio real.

La página incluye un **panel de trazas** que muestra cada llamada HTTP, el
servicio que la atendió, el código de estado y los milisegundos. Ahí se ve la
composición en vivo.

## Servicios e imágenes

| Servicio | Imagen | Puerto host | Función |
|---|---|---|---|
| frontend | `quay.io/ricardo_instructor_formacion/devops:frontend-1.0` | 8088 → 8080 | Interfaz, sesión y panel de trazas |
| middleware | `quay.io/ricardo_instructor_formacion/devops:middleware-1.0` | 8001 → 8000 | Login, emisión y validación de tokens |
| backend | `quay.io/ricardo_instructor_formacion/devops:backend-1.0` | 8002 → 8000 | Productos en SQLite, exige token |

Los puertos 8001 y 8002 son opcionales: están publicados para poder probar
`/login` y `/products` con `curl` desde el aula.

## Arranque (solo ejecutar el compose)

```bash
docker compose up -d
# esperar a que los tres estén "healthy"
docker compose ps
```

Abrir <http://localhost:8088> y entrar con **student / student**.

> Puerto 8088 a propósito: el 8080 lo usa la demo de 701.1 (`devops-images`).
> Si está ocupado, cambia `"8088:8080"` en `compose.yaml`.

## Guion de la práctica

| Paso | Acción | Qué se aprende |
|---|---|---|
| 1 | Login con `student` / `student` | El frontend delega la autenticación en el middleware |
| 2 | «Consultar BD» | Frontend → backend → middleware → SQLite; mira el panel de trazas |
| 3 | «Añadir fila» | El backend escribe; el frontend solo pide |
| 4 | `docker compose stop middleware` y volver a consultar | Falla la validación del token: dependencia en runtime |
| 5 | `docker compose start middleware` y consultar | Se recupera sin tocar el frontend |
| 6 | `docker compose restart backend` y consultar | Vuelve a 5 filas: SQLite en `tmpfs`, sin volumen |
| 7 | `docker compose logs -f` | Se ven las llamadas y la introspección en los tres servicios |

Para el paso 4, el resultado esperado en la página es:

```
Consulta fallida: el backend no alcanza el middleware
backend     GET /products     503 · ~30 ms
middleware  POST /introspect  ERR · ~28 ms
```

Ese `503` es el momento didáctico: el backend no se cae, **degrada** porque su
dependencia no está. Y no hay un bus central que lo oculte.

## Explorar por API

```bash
TOKEN=$(curl -s -X POST http://localhost:8001/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"student","password":"student"}' | python3 -c 'import sys,json;print(json.load(sys.stdin)["token"])')

curl -s http://localhost:8002/products -H "Authorization: Bearer $TOKEN" | python3 -m json.tool

# token inválido o ausente
curl -i -s http://localhost:8002/products | head -1
```

## Construir y publicar

```bash
./build-push.sh                 # construye y publica en Quay (tag 1.0)
./build-push.sh --no-push       # solo construye en local
./build-push.sh --tag 1.1.0
```

El destino por defecto es `quay.io/ricardo_instructor_formacion/devops` con los
tags `frontend-1.0`, `backend-1.0` y `middleware-1.0`.

> **¿Por qué un repositorio con prefijos y no tres repositorios?** Porque la
> credencial disponible es un robot de Quay y los robots no pueden crear
> repositorios. Si prefieres `frontend`, `backend` y `middleware` como repos
> independientes, créalos desde la web de Quay y avísame: el cambio en
> `compose.yaml` y `build-push.sh` son dos líneas por servicio.

### Aula sin internet

`lab-contenedores` ya tiene un registro local en `192.168.56.20:5000`:

```bash
./build-push.sh --registry 192.168.56.20:5000
REGISTRY=192.168.56.20:5000 docker compose up -d
```

## Licencias y SBOM

`docs/auditoria-licencias.md` contiene la auditoría real de las dependencias
(BSD-3, MIT, MPL-2.0 para `certifi`, Apache-2.0 para `requests`) y la lectura de
compatibilidad: la capa de aplicación es distribuible como producto cerrado,
pero la imagen base Debian arrastra GPL/LGPL.

```bash
docker run --rm -u 0 --entrypoint sh \
  quay.io/ricardo_instructor_formacion/devops:frontend-1.0 \
  -c "pip install -q pip-licenses && pip-licenses --format=markdown --with-urls"
```

## Estructura

```
demo-compose-7015/
├── app/
│   ├── frontend/     # Flask + plantilla HTML autocontenida
│   ├── backend/      # Flask + SQLite en /tmp
│   └── middleware/   # Flask + tokens firmados (itsdangerous)
├── docs/
│   └── auditoria-licencias.md
├── Dockerfile        # tres etapas: frontend, backend, middleware
├── compose.yaml
└── build-push.sh
```

## Problemas frecuentes

| Síntoma | Causa / solución |
|---|---|
| `port is already allocated` en 8088 | Cambia el mapeo a `"8098:8080"` |
| La página carga pero la consulta da 401 | Token caducado (`TOKEN_TTL`) o middleware reiniciado: vuelve a entrar |
| `no such image` al arrancar | Sin red o Quay privado: usa el registro local del aula |
| Los datos “desaparecen” al reiniciar el backend | Es intencionado: `tmpfs`, sin volumen |
| El login funciona pero el backend no ve el token | Revisa `MIDDLEWARE_URL` y que el middleware esté `healthy` |

## Limpieza

```bash
docker compose down
```
