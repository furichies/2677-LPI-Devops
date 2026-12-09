**Web del curso:** <https://furichies.github.io/2677-LPI-Devops/>

# 2677 · LPI DevOps Tools Engineer (701-200)

<p align="center">
  <img src="presentacion/img/curso-devops-701-200.png" alt="Portada del curso LPI DevOps Tools Engineer 701-200" width="100%">
</p>

Repositorio de estudio para la certificación **LPI DevOps Tools Engineer (examen 701-200)**: los
cuatro temas del examen con sus PDF y fuentes Markdown, un simulador de 240 preguntas, 34 artefactos
interactivos y el material de preparación del laboratorio.

## Accesos rápidos

| Recurso | Enlace |
|---|---|
| **Portada de recursos** (simulador y artefactos) | [`apps/`](apps/) |
| **Simulador de exámenes** (240 preguntas) | [`apps/simulador/`](apps/simulador/) |
| **Artefactos de apoyo didáctico** (34 apps) | [`apps/artefactos/`](apps/artefactos/) |
| **Materiales por capítulo** (PDF + MD) | [`materiales/`](materiales/) |
| **Preparación del laboratorio** | [`materiales/Preparacion_laboratorio/`](materiales/Preparacion_laboratorio/) |
| **Presentación del curso** | [`presentacion/`](presentacion/) |
| **Recursos y código de las prácticas** | [`recursos/`](recursos/) |

En GitHub Pages: <https://furichies.github.io/2677-LPI-Devops/apps/>

También funciona en local:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## Capítulos

| Cap. | Tema | PDF y MD | README |
|---|---|---|---|
| 1 | Ingeniería de software (701) | [Materiales](materiales/cap1/) | [README](materiales/cap1/README.md) |
| 2 | Gestión de contenedores (702) | [Materiales](materiales/cap2/) | [README](materiales/cap2/README.md) |
| 3 | Kubernetes (703) | [Materiales](materiales/cap3/) | [README](materiales/cap3/README.md) |
| 4 | Seguridad y observabilidad (704) | [Materiales](materiales/cap4/) | [README](materiales/cap4/README.md) |

Cada capítulo tiene en su raíz los **PDF** de sus secciones y del tema completo, y en `MD/` los
ficheros Markdown de origen. No se incluyen los scripts Python que regeneran los PDF.

## Estructura

```text
2677-LPI-Devops/
├── index.html                  # redirección a apps/
├── apps/                       # portada de recursos para GitHub Pages
│   ├── index.html              # dos entradas: simulador y artefactos
│   ├── simulador/              # simulador 701-200 (240 preguntas)
│   └── artefactos/             # 34 aplicaciones HTML autocontenidas
├── materiales/
│   ├── cap1/                   # Tema 701: PDF en raíz + MD/
│   ├── cap2/                   # Tema 702
│   ├── cap3/                   # Tema 703
│   ├── cap4/                   # Tema 704
│   └── Preparacion_laboratorio/ # PDF completo, PDF 01-06, MD/ y scripts/
├── presentacion/               # portada, PDF y resumen del curso
└── recursos/                   # código y compose de las prácticas
    ├── devops-images/          # microservicios, Compose, k8s y observabilidad
    ├── demo-compose-7015/      # frontend + middleware + backend (701.5)
    ├── demo-otel/              # microservicios con OpenTelemetry (704.4)
    └── demo-cooperativa/       # apps Go de diagnóstico (web, podtest, client…)
```

## Preparación del laboratorio

En [`materiales/Preparacion_laboratorio/`](materiales/Preparacion_laboratorio/):

- **Documento completo**: `00-preparacion_entorno_completo.pdf`.
- **PDF por bloques**: `01-instalar-virtualbox-windows.pdf` a
  `06-verificacion-troubleshooting.pdf`, con sus fuentes en `MD/`.
- **Scripts**: creación de las VM y aprovisionamiento de Gitea, Docker/Podman y k3s.

## Imágenes publicadas

Las aplicaciones de las prácticas se publican en Quay.io:

| Repositorio | Contenido | URL |
|---|---|---|
| `ricardo_instructor_formacion/devops` | Microservicios y apps de laboratorio | <https://quay.io/repository/ricardo_instructor_formacion/devops> |
| `ricardo_instructor_formacion/cooperativa-web` | Apps Go de diagnóstico | <https://quay.io/repository/ricardo_instructor_formacion/cooperativa-web> |

## Simulador

- 240 preguntas (60 por tema), simulacro de 60 con el reparto oficial (701: 20 · 702: 13 · 703: 13 · 704: 14).
- Cronómetro de 90 minutos y modos reducido, práctica guiada, personalizado y repaso de fallos.
- Funciona sin conexión: Tailwind está incluido en `apps/simulador/vendor/`.
- El progreso se guarda en `localStorage`.

## Licencia

Este repositorio se distribuye bajo la [GNU General Public License v3.0](https://www.gnu.org/licenses/gpl-3.0.html).
Consulta el fichero [`LICENSE`](LICENSE).

El código de terceros incluido en `recursos/` conserva su propia licencia; revísala antes de
redistribuirlo fuera del aula.

## Aviso

Material de **apoyo didáctico** elaborado por el instructor. **No es material oficial** de Linux
Professional Institute. Los objetivos y contenidos de referencia proceden de learning.lpi.org
(CC BY-NC-ND 4.0); los textos y artefactos están redactados con palabras propias. Las imágenes de
portada son originales, sin logotipos ni marcas registradas.
