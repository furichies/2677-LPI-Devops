---
tipo: tema
titulo: Gestión de contenedores de aplicaciones
codigo: 702
tema: LPI DevOps Tools Engineer — Tema 702 de 704
areas: 702.1 Gestión de contenedores (peso 5, dos lecciones); 702.2 Orquestación de contenedores (peso 3); 702.3 Creación de imágenes de contenedores (peso 5, dos lecciones)
salida: Tema_702_Gestion_de_contenedores.pdf
---

<p align="center">
  <img src="../../../presentacion/img/tema-702-contenedores.png" alt="Tema 702 — Gestión de contenedores" width="100%">
</p>

## Qué cubre este tema

El Tema 702 convierte en práctica las ideas cloud native del 701: empaquetar aplicaciones en
**imágenes OCI**, ejecutarlas como **contenedores** (Docker y Podman), combinarlas en pilas con
**Compose** y crearlas tú mismo con **Dockerfile/Containerfile**. Es el tema «artesanal» de los
contenedores: una sola máquina, control total — el fundamento directo del orquestador del Tema 703.

## Mapa de secciones

| Sección | Título | Peso | Laboratorio |
|---|---|---|---|
| 702.1.1 | Contenedores: arquitectura y operación | 5 | `lab-contenedores` — Docker + Podman |
| 702.1.2 | Contenedores: redes, DNS, almacenamiento y rootless | 5 | `lab-contenedores` |
| 702.2 | Orquestación de contenedores con Compose | 3 | Compose / podman-compose |
| 702.3.1 | Construcción de imágenes: Dockerfile y Containerfile | 5 | Dockerfile + BuildKit |
| 702.3.2 | Imágenes: registros, escaneo y build avanzado | 5 | Registro local + trivy + buildx |

**Peso total del tema: 13/60 preguntas.** El peso 5 de 702.1 y de 702.3 se reparte entre sus dos
lecciones: no se suma dos veces. Las secciones fuertes son operar contenedores y construir imágenes;
la práctica concreta de comandos decide el resultado.

## Cómo se conectan las secciones

```
   702.1.1 Arquitectura y operación (run, ps, exec, logs, inspect)
      │  sé lanzar y observar un contenedor
      ▼
   702.1.2 Redes, DNS, volúmenes y rootless
      │  sé conectarlos y persistir datos
      ▼
   702.2 Compose: la pila multi-contenedor en un YAML
      │  el mismo modelo, declarativo y reproducible
      ▼
   702.3.1 Dockerfile/Containerfile: construyo mi imagen
      │  la receta reproducible
      ▼
   702.3.2 Registro, digest, escaneo y buildx
         la publico, la verifico y la endurezco
```

El **registro local del aula** (`192.168.56.20:5000`) es la bisagra: lo que construyes en 702.3 es lo
que despliega Compose en 702.2 y Kubernetes en el Tema 703.

## Ideas de examen imprescindibles

1. Arquitectura: Docker (daemon central) vs Podman (sin daemon, rootless); OCI como denominador común.
2. Ciclo de vida completo: `run`, `ps`, `exec`, `logs`, `stop/rm`, `inspect`; PID 1.
3. Redes: bridge/host/none/overlay; DNS solo en redes definidas por el usuario; publicar con `-p`.
4. Almacenamiento: capa escribible efímera + volúmenes vs bind mounts; qué sobrevive a `rm`.
5. Compose: servicios, redes, volúmenes, `depends_on` + `healthcheck`, `pull` + `up -d`.
6. Dockerfile: FROM/COPY/RUN/USER/EXPOSE/ENTRYPOINT vs CMD; `.dockerignore`; multi-stage.
7. Nombres OCI: `registro/repositorio:tag@sha256`; etiqueta móvil frente a digest inmutable.
8. Escaneo: SBOM, CVE/CVSS, límites; endurecer con `USER` no root, `--cap-drop`, `--read-only`.

## Laboratorio: estado de la VM y precarga

Todas las prácticas ocurren en **`lab-contenedores`** (doc 04 de `00-preparacionEntorno`), donde
Docker y Podman conviven a propósito para comprobar la **interoperabilidad OCI**.

**¿Hay que dejar la VM «sin Docker»?** No: hay que dejar el **motor instalado y las imágenes base
precargadas**, pero **sin contenedores, redes, volúmenes ni imágenes de prácticas anteriores**. El
motivo es práctico:

- Las imágenes y capas ocupan **disco** (no RAM); son necesarias para que las prácticas funcionen sin
  depender de internet y para no perder 10-15 minutos por sesión descargando.
- Los contenedores solo consumen **RAM y CPU mientras corren**. Dejarlos arrancados sí carga el host
  y, además, contamina el estado de partida (nombres ocupados, puertos, volúmenes con datos viejos).
  Como referencia: nginx ronda los 5 MB, Redis los 10 MB y un build de Node puede llegar a ~300 MB
  de pico; nada preocupante, pero no hay razón para dejarlo encendido.
- El registro local (`registry:2`) puede quedar arrancado: es un servicio del aula y pesa poco; si
  prefieres apagarlo, `docker stop registro` y las prácticas lo arrancan.

Precarga recomendada (≈ 1 GB de disco incluyendo la base de datos de trivy; ninguna RAM en reposo):

| Imagen | Para qué | Tamaño aproximado |
|---|---|---|
| `alpine:3` | inicializadores y pruebas | 8 MB |
| `nginx:alpine` | web de 702.1 y 702.2 | 50 MB |
| `redis:alpine` | backend de datos de 702.2 | 40 MB |
| `node:22-alpine` | build de 702.3 | 130 MB |
| `registry:2` | registro del aula | 25 MB |
| `aquasec/trivy` (o binario) | escaneo de 702.3.2 | 150 MB |
| `moby/buildkit` (buildx) | build multi-etapa de 702.3.2 | 100 MB |

El script **`00-preparacionEntorno/scripts/preparar-702.sh`** deja ese estado de forma idempotente:
instala trivy si falta, precarga las imágenes, descarga la base de datos de trivy y limpia
contenedores/redes/volúmenes de prácticas. Se ejecuta una vez y se toma un snapshot `FASE-2`.

> **Host con poca RAM:** con 12 GB, `lab-contenedores` puede quedarse en 2 GB; las prácticas no
> necesitan más. Lo que hay que evitar es tener las cuatro VM arrancadas a la vez.
