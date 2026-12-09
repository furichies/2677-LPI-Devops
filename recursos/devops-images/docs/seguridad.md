# Seguridad de las imágenes

Este documento registra el análisis de vulnerabilidades de Quay y las medidas aplicadas en la
versión **1.0.1**.

## Antes (1.0.0)

Informe de Quay para `web-1.0.0`:

| Severidad | Total | Corregibles |
|---|---:|---:|
| High | 12 | 12 |
| Medium | 21 | 20 |
| Low | 126 | 9 |
| Unknown | 361 | 12 |
| **Total** | **520** | **53** |

La mayor parte de los problemas corregibles estaban en dependencias Python:

- `starlette` 0.41.3 (14 avisos, incluidas varias altas).
- `python-multipart` 0.0.20 (14 avisos, incluidas altas).
- `pip` 25.0.1 (12 avisos medios).
- `jinja2` 3.1.5 (2 avisos).
- Paquetes Debian: `libpam`, `zlib1g`, `libzstd1`.

## Cambios de la versión 1.0.1

- `fastapi` 0.115.6 → **0.165.0**.
- `starlette` 0.41.3 → **1.10.0**.
- `python-multipart` 0.0.20 → **0.0.34**.
- `jinja2` 3.1.5 → **3.1.6**.
- `pip` 25.0.1 → **26.3** (sistema y venv).
- `uvicorn`, `httpx` y `prometheus-client` actualizados a sus versiones actuales.
- `apt-get upgrade` durante el build para aplicar parches de Debian.
- Se elimina `curl` del runtime: las pruebas se hacen desde el host y las sondas usan Python.
- Se mantiene el usuario no root, `readOnlyRootFilesystem` y la caída de capacidades.

## Después (1.0.1)

Informe de Quay para `web-1.0.1`
(`sha256:9809aaf49bf7d3f19231f7646322d073e92e373a77fb0c72db960dedf06d65d1`):

| Severidad | Total | Corregibles |
|---|---:|---:|
| High | 0 | 0 |
| Medium | 1 | 0 |
| Low | 94 | 0 |
| Unknown | 285 | 0 |
| **Total** | **380** | **0** |

La única vulnerabilidad media restante es:

```text
coreutils 9.1-1 · CVE-2016-2781 · Medium · no corregible en Debian 12
```

Es una limitación conocida de `coreutils` en Debian bookworm; no hay versión corregida en el
repositorio. Para eliminarla habría que cambiar a una base sin `coreutils` (por ejemplo, una imagen
distroless), lo que complica las herramientas del aula sin aportar una mejora material para este
caso de uso.

## Comprobación

```bash
# Informe de Quay (requiere autenticación de lectura)
python3 - <<'PY'
# usa el digest de images.lock y consulta:
# /api/v1/repository/ricardo_instructor_formacion/devops/manifest/<digest>/security?vulnerabilities=true
PY

# Escaneo local alternativo
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock \
  aquasec/trivy:0.58.2 image --scanners vuln --severity HIGH,CRITICAL \
  --ignore-unfixed --no-progress \
  quay.io/ricardo_instructor_formacion/devops:web-1.0.1
```

El enlace de Quay con filtro de corregibles debe aparecer vacío para los tags `1.0.1`:

<https://quay.io/repository/ricardo_instructor_formacion/devops/manifest/sha256:9809aaf49bf7d3f19231f7646322d073e92e373a77fb0c72db960dedf06d65d1?tab=vulnerabilities&fixable=true>

## Etiquetas antiguas

Los tags `1.0.0` y `1.0.1` apuntan ahora al **mismo manifiesto corregido**; se han reapuntado para
que ninguna referencia antigua descargue la versión vulnerable. Usa preferentemente `1.0.1` en el
material nuevo.
