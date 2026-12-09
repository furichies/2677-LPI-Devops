# Publicación en Quay

Repositorio público:

```text
quay.io/ricardo_instructor_formacion/devops
```

## Tags

```text
api-demo-1.0.1
catalog-1.0.1
orders-1.0.1
web-1.0.1
```

Digests en [`images.lock`](../images.lock).

## Construir y publicar

```bash
docker login quay.io
VERSION=1.0.1 ./scripts/push.sh
python3 ./scripts/verify-quay.py
```

`push.sh` construye las cuatro imágenes con el `Dockerfile` multi-stage y las publica. El login usa
las credenciales de `~/.docker/config.json`; no se guardan tokens en el repositorio.

Para publicar una versión nueva:

```bash
VERSION=1.0.1 ./scripts/build.sh
VERSION=1.0.1 ./scripts/push.sh
# actualiza los tags de k8s/base/*.yaml y images.lock
```

## Comprobar una imagen

```bash
docker pull quay.io/ricardo_instructor_formacion/devops:api-demo-1.0.1
docker image inspect quay.io/ricardo_instructor_formacion/devops:api-demo-1.0.1 \
  --format '{{json .Config.Labels}}' | python3 -m json.tool
docker run --rm --entrypoint id \
  quay.io/ricardo_instructor_formacion/devops:api-demo-1.0.1
```

El usuario debe ser `uid=10001(app) gid=10001(app)`.

## Caducidad de tags

Los tags activos de `1.0.1` están **sin caducidad**; se ha comprobado con la API de Quay. El campo
`tag_expiration_s` del repositorio sigue mostrando el valor heredado `1209600`, pero no se aplica a
los tags activos.

Comprobación:

```bash
python3 ./scripts/verify-quay.py
```

Si en el futuro aparece un tag con `expiration`, abre
<https://quay.io/repository/ricardo_instructor_formacion/devops?tab=settings>, pon
**Tag Expiration → Never** y vuelve a publicar. La API no permite ese cambio con el robot de push:
requiere sesión de usuario y token CSRF.

## Permisos

El robot de Quay necesita, como mínimo:

- `pull` para que los alumnos y Kubernetes descarguen las imágenes;
- `push` para publicar nuevas versiones.

Si se usa un robot distinto, actualiza las credenciales con:

```bash
docker login quay.io
```

No escribas el token en `README.md`, scripts ni manifiestos.

## Alternativa: registro local del aula

Para un aula sin acceso a Quay, replica las imágenes en el registro local
`192.168.56.20:5000` desde `lab-contenedores`:

```bash
for tag in api-demo catalog orders web; do
  docker pull quay.io/ricardo_instructor_formacion/devops:${tag}-1.0.1
  docker tag quay.io/ricardo_instructor_formacion/devops:${tag}-1.0.1 \
             192.168.56.20:5000/devops:${tag}-1.0.1
  docker push 192.168.56.20:5000/devops:${tag}-1.0.1
done
```

Después cambia `IMAGE_PREFIX` en Compose o los `image:` de Kubernetes por
`192.168.56.20:5000/devops`.
