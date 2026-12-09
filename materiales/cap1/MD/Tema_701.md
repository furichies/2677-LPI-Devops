---
tipo: tema
titulo: Ingeniería de software
codigo: 701
tema: LPI DevOps Tools Engineer — Tema 701 de 704
areas: 701.1 Desarrollo de software moderno (peso 6); 701.2 Componentes y plataformas estándar (peso 3); 701.3 Gestión de código fuente (peso 6); 701.4 Integración continua y entrega continua (peso 3); 701.5 Composición de software, licencias y código abierto (peso 2)
salida: Tema_701_Ingenieria_de_software.pdf
---

<p align="center">
  <img src="../../../presentacion/img/tema-701-ingenieria-software.png" alt="Tema 701 — Ingeniería de software" width="100%">
</p>

## Qué cubre este tema

El Tema 701 reúne las competencias **culturales y de ingeniería** que hacen posible DevOps: cómo se
diseña el software (701.1), sobre qué componentes estándar se construye (701.2), cómo se gestiona su
historia (701.3), cómo se automatiza su entrega (701.4) y cómo se compone legalmente de piezas de
terceros (701.5). Es el tema más conceptual del examen y da el vocabulario a todo lo demás:
*los contenedores del 702, los despliegues del 703 y la observabilidad del 704 existen para
materializar estas ideas.*

## Mapa de secciones

| Sección | Título | Peso | Recurso del laboratorio |
|---|---|---|---|
| 701.1 | Desarrollo de software moderno | 6 | `lab-dev` — API y conceptos |
| 701.2 | Componentes y plataformas estándar | 3 | `lab-contenedores` — MinIO, Redis, MariaDB |
| 701.3 | Gestión de código fuente | 6 | `lab-gitea` + `lab-dev` |
| 701.4 | Integración continua y entrega continua | 3 | Gitea + act_runner + registro local |
| 701.5 | Composición, licencias y código abierto | 2 | `lab-dev` — npm, SBOM |

El 701.3 se reparte en tres documentos, siguiendo las tres lecciones del manual oficial:

| Sub-sección | Contenido | Recurso |
|---|---|---|
| 701.3.1 | Conceptos, estructura, ficheros, `.gitignore`, primer remoto | `lab-dev` + `lab-gitea` |
| 701.3.2 | Ramas, etiquetas, fusiones/conflictos y `stash` | `lab-dev` + `lab-gitea` |
| 701.3.3 | Remotos, `push`/`pull`, reset/revert, rebase y submódulos | `lab-dev` + `lab-gitea` |

**Peso total del tema: 20/60 preguntas** — el mayor de los cuatro. Las secciones 701.1 y 701.3 son
las de mayor peso individual y las que más vocabulario transfieren a los temas posteriores.

## Cómo se conectan las secciones

```
   701.1 Diseño (SOA, REST, cloud native, ágil)
      │  el software se compone de servicios desplegables por separado
      ▼
   701.2 Componentes estándar (BD, colas, objetos, IaaS/PaaS/FaaS)
      │  los servicios necesitan datos, mensajería y plataformas
      ▼
   701.3 Git  ──►  701.4 CI/CD  ──►  despliegue (Temas 702-703)
      │ historia única      │ automatización del camino
      ▼                     ▼
   701.5 Composición legal (dependencias, licencias, SBOM)
```

El hilo conductor: **todo pasa por Git y se automatiza**. Lo que aquí es teoría, en 702-704 se vuelve
infraestructura (imágenes OCI, despliegues, observabilidad).

## Ideas de examen imprescindibles

1. Monolito vs SOA vs microservicios: despliegue, escalado y acoplamiento.
2. REST + JSON: recursos, verbos, sin estado; sesiones externalizadas.
3. Propiedades cloud native: inmutabilidad, configuración por entorno, health checks.
4. Git: zonas (working/staging/remoto), ramas, tags, merge/rebase, remotos y submódulos.
5. CI/CD: pipeline, artefacto único promocionado, SemVer, GitOps, feature flags, blue/green/canary.
6. Licencias: copyleft (GPL/AGPL/LGPL) vs permisivas (MIT/BSD/Apache), compatibilidad y SBOM.

## Cómo practicar en el laboratorio

Todas las prácticas de este tema funcionan con el escenario `00-preparacionEntorno`:

- 701.1-701.2 en `lab-dev`/`lab-contenedores` (API, componentes estándar).
- 701.3 y 701.4 usan **Gitea** como servidor Git y su **runner de Actions** para el pipeline.
- Los artefactos del build se publican en el **registro local** del aula, que luego consumen las
  prácticas de 702 y 703: la cadena completa del curso es una sola historia.
