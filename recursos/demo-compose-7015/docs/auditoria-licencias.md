# Auditoría de licencias de la demo 701.5

Este documento es el resultado de auditar las dependencias de las tres imágenes
de la demo. Sirve como ejemplo real de **SBOM y compatibilidad de licencias**
sobre un artefacto compuesto, no sobre un proyecto de juguete.

## Cómo se reproduce

```bash
# Dependencias Python de una imagen (la tabla de abajo)
docker run --rm -u 0 --entrypoint sh \
  quay.io/ricardo_instructor_formacion/devops:frontend-1.0 \
  -c "pip install -q pip-licenses && pip-licenses --format=markdown --with-urls"

# SBOM completa (sistema operativo + Python) con Syft o Trivy
syft quay.io/ricardo_instructor_formacion/devops:frontend-1.0 -o table
trivy image --scanners license quay.io/ricardo_instructor_formacion/devops:frontend-1.0
```

`pip-licenses` solo ve el estrato Python. Una SBOM completa incluye también los
paquetes Debian de la imagen base y sus licencias.

## Dependencias Python de `frontend:1.0`

| Componente | Versión | Licencia | Familia |
|---|---|---|---|
| Flask | 3.1.3 | BSD-3-Clause | Permisiva |
| Jinja2 | 3.1.6 | BSD-3-Clause | Permisiva |
| MarkupSafe | 3.0.4 | BSD-3-Clause | Permisiva |
| Werkzeug | 3.1.9 | BSD-3-Clause | Permisiva |
| blinker | 1.9.0 | MIT | Permisiva |
| certifi | 2026.11.20 | **MPL-2.0** | Copyleft débil |
| charset-normalizer | 3.5.3 | MIT | Permisiva |
| click | 8.5.1 | BSD-3-Clause | Permisiva |
| idna | 3.21 | BSD-3-Clause | Permisiva |
| itsdangerous | 2.2.0 | BSD-3-Clause | Permisiva |
| requests | 2.34.2 | **Apache-2.0** | Permisiva (con patentes) |
| urllib3 | 2.8.0 | MIT | Permisiva |

`middleware` y `backend` usan el mismo conjunto (el backend y el frontend añaden
`requests` y sus dependencias). El backend no incorpora ningún driver de base de
datos: usa `sqlite3` de la biblioteca estándar de Python (licencia PSF).

## Para qué sirve cada componente

El grafo tiene dos raíces: **Flask** (los tres servicios) y **requests** (solo
frontend y backend, que llaman a otros servicios).

```
Flask
├── Werkzeug        servidor y utilidades WSGI
├── Jinja2          motor de plantillas HTML
│   └── MarkupSafe  escapado seguro para HTML
├── itsdangerous    firma de datos (sesiones y tokens)
├── click           interfaz de línea de comandos
└── blinker         señales/eventos internos

requests
├── urllib3             cliente HTTP de bajo nivel
├── certifi             almacén de certificados de CA
├── idna                dominios internacionalizados (Punycode)
└── charset-normalizer  detección de codificación de texto
```

| Componente | Para qué sirve | Dónde se usa en la demo |
|---|---|---|
| **Flask** | Microframework web: rutas, peticiones, respuestas y sesiones | Los tres servicios |
| **Werkzeug** | Caja de herramientas WSGI: servidor de desarrollo, routing y objetos HTTP; Flask se apoya en él | Debajo de Flask en los tres |
| **Jinja2** | Renderiza HTML a partir de plantillas y variables | `frontend/templates/index.html` |
| **MarkupSafe** | Escapa texto para que no se interprete como HTML (evita XSS); lo usa Jinja2 | Plantilla del frontend |
| **itsdangerous** | Firma y verifica datos con HMAC; base de las cookies de sesión y de nuestro token | Sesión de Flask y `middleware` |
| **click** | Construye comandos de terminal; Flask lo usa para `flask run` | Arranque de los servicios |
| **blinker** | Sistema de señales/eventos de Flask (`request_started`, etc.) | Interno de Flask |
| **requests** | Cliente HTTP de alto nivel: hace `GET`/`POST` a otros servicios | Frontend (login, productos) y backend (introspección) |
| **urllib3** | Motor de `requests`: pooling de conexiones, reintentos y TLS | Debajo de `requests` |
| **certifi** | Lista de autoridades de certificación para validar TLS | Verificación HTTPS de `requests` |
| **idna** | Codifica nombres de dominio internacionales (`ñ`, acentos) a Punycode | Peticiones a dominios no ASCII |
| **charset-normalizer** | Detecta la codificación de una respuesta cuando el servidor no la declara | Decodificación en `requests` |

Ninguno de estos paquetes es «de relleno»: `pip` los instala porque otro los
necesita. Eso es exactamente la **dependencia transitiva** que hay que inventariar
en una SBOM.

## Lectura para el examen

1. **No hay GPL ni AGPL en la capa de aplicación.** El producto podría
   distribuirse como software cerrado sin liberar el código propio.
2. **MPL-2.0 (certifi) es copyleft débil a nivel de fichero**: se puede
   combinar con código propietario; solo las modificaciones a los ficheros MPL
   deben seguir siendo MPL. No «contamina» el producto completo.
3. **Apache-2.0 (requests)** es permisiva y añade una concesión explícita de
   patentes con cláusula de terminación. Es compatible con productos cerrados y
   con GPL-3.0, pero **no con GPL-2.0**.
4. **La imagen base sí arrastra GPL/LGPL**: `python:3.12-slim-bookworm` incluye
   paquetes Debian (glibc, bash, coreutils, etc.). Al distribuir la imagen se
   redistribuyen esos binarios, así que hay obligaciones de avisos y de ofrecer
   el código fuente correspondiente. Es el matiz que se escapa cuando solo se
   mira el `pip freeze`.
5. **Multi-licencia**: algunas dependencias ofrecen varias licencias
   (p. ej. `requests` figura como Apache-2.0; otros paquetes permiten elegir
   entre varias). En una auditoría se elige explícitamente una y se anota.

## Conclusión

El conjunto es **distribuible como producto propietario** en la capa de
aplicación (todo permisivo o copyleft débil), siempre que se conserven los
avisos de copyright, se cumpla la MPL en los ficheros de `certifi` y se
resuelvan las obligaciones de la base Debian al distribuir la imagen.
