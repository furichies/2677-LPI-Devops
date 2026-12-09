# Propuestas de nuevos artefactos gráficos

> Análisis de los artefactos actuales frente a los objetivos del curso y propuesta de aplicaciones
> web interactivas para los conceptos que se entienden mejor con una imagen que con un párrafo.
> Documento de trabajo del instructor; no es material oficial de LPI.

## 1. Criterio: cuándo merece la pena una app gráfica

No todo concepto necesita una aplicación. Merece la pena cuando el concepto tiene una de estas
formas mentales:

| Forma | Ejemplo | Por qué falla el texto |
|---|---|---|
| **Estado que se mueve entre zonas** | Git: working dir → staging → repo → remoto | hay que imaginar tres o cuatro copias y sus transiciones |
| **Múltiples actores con mensajes** | OAuth2/OIDC, TLS, DNS | el orden y quién habla con quién no se ve en una lista |
| **Selección por etiquetas** | Service → Endpoints → Pods | un selector y un conjunto cambiante de destinos |
| **Tiempo y orden** | rolling update, expand/contract | estados intermedios, no solo el estado final |
| **Jerarquía/confianza** | cadena X.509, CA raíz → intermedia → hoja | la relación padre-hijo es espacial |
| **Comparación de alternativas** | stateless vs sticky, RWO vs RWX | la diferencia se entiende al ver dos escenarios |

Quedan **fuera** de esta lista los conceptos que ya están bien resueltos por un artefacto o que son
principalmente memorización (roles de Scrum, licencias, capas de una imagen, arquitectura de k8s).

## 2. Inventario actual y huecos

| Artefacto | Sección | Qué cubre | Hueco principal |
|---|---|---|---|
| `que-es-devops.html` | 701.1 | ciclo DevOps y herramientas | estado/sesión, migraciones, 12-factor |
| `scrum.html` / `kanban.html` | 701.1 | marcos ágiles | — |
| `api-rest-explorer.html` | 701.1 | REST, JSON, códigos | — |
| `git-simulator.html` | 701.3 | grafo de commits, ramas, merge, tags | **las 3 zonas, staging, remoto y reset/checkout/revert** |
| `cicd-pipeline.html` | 701.4 | etapas, fallos, CD/DP, blue/green, canary | promoción de artefactos y entornos |
| `licencias.html` | 701.5 | copyleft/permisivo y compatibilidad | grafo de dependencias/SBOM |
| `contenedor-ciclo-vida.html` | 702.1 | run/stop/exec/logs, VM vs contenedor | namespaces/cgroups, redes y volúmenes |
| `orquestador.html` | 702.2 | Compose, servicios, redes, volúmenes | — |
| `capas-imagen.html` | 702.3 | Dockerfile → capas OCI | caché, multi-stage y tag vs digest |
| `k8s-arquitectura.html` | 703.1 | control plane, nodos, kubectl | bucle de reconciliación |
| `k8s-objetos.html` | 703.2 | Pod, Deployment, Service, Ingress | **rolling update, Endpoints, PVC** |
| `helm-flow.html` | 703.3 | chart → release → rollback | Kustomize (base/overlay) |
| `seguridad-4c.html` | 704.1 | capas Cloud/Cluster/Container/Code | **TLS/PKI, OAuth2/OIDC, CORS/CSRF** |
| `prometheus-dashboard.html` | 704.2 | métricas, PromQL, alertas | constructor guiado de PromQL y SLO |
| `logs-pipeline.html` | 704.3 | pipeline, Loki, filtros | constructor de LogQL |
| `tracing-waterfall.html` | 704.4 | waterfall de spans | propagación de contexto y sampling |
| `esquema-laboratorio.html` | LAB | 4 VM, IPs, software, conexión | — |

## 3. Propuestas priorizadas

Prioridad = impacto en el examen × dificultad de explicarlo sin imagen / esfuerzo.
Esfuerzo: **S** (1-2 h), **M** (3-5 h), **L** (6-8 h).

| # | Propuesta | Sección | Concepto | Interacción clave | Esf. | Prioridad |
|---|---|---|---|---|---|---|
| 1 | **Git: las cuatro zonas** | 701.3.1 / 701.3.3 | working dir, staging, repo local, remoto | add/commit/push/pull/restore/reset con estado del fichero | M | **P1** |
| 2 | **Service → Endpoints → Pods** | 703.2.2 | selector, endpoints, tráfico | cambiar labels/selector y ver qué Pods reciben tráfico | M | **P1** |
| 3 | **Rolling update en el tiempo** | 703.2.1 | maxSurge/maxUnavailable, readiness, rollback | sliders y paso a paso con Pods viejos/nuevos | M | **P1** |
| 4 | **OAuth2 / OIDC en movimiento** | 704.1.2 | actores, code, tokens, scopes, id_token | recorrer el flujo y elegir flujo/claim | L | **P1** |
| 5 | **Redes de contenedores y DNS** | 702.1.2 | bridge/host/none/overlay, `-p`, DNS | conectar/desconectar contenedores y resolver nombres | M | **P1** |
| 6 | **Estado y sesión: stateless vs sticky** | 701.1 | réplicas, sesión en memoria vs compartida | balancear peticiones y perder la sesión | S | P2 |
| 7 | **Migración expand/contract** | 701.1 | esquema v1/v2 y app v1/v2 | avanzar/retroceder en el tiempo sin downtime | M | P2 |
| 8 | **PVC/PV/StorageClass** | 703.2.3 | binding, RWO/RWX, Retain/Delete | crear claim, montar Pod, borrar y ver qué queda | M | P2 |
| 9 | **TLS y cadena X.509** | 704.1.2 | CA raíz/intermedia/hoja, SAN, handshake, mTLS | validar/romper la cadena y ver el error | M | P2 |
| 10 | **Constructor de PromQL** | 704.2.2 | métrica, labels, rango, rate, agregación | montar la consulta y ver el gráfico/resultado | M | P2 |
| 11 | **CORS y CSRF en el navegador** | 704.1.1 | origen, preflight, credenciales, token | cambiar cabeceras y ver la petición permitida/bloqueada | S | P3 |
| 12 | **Tag vs digest** | 702.3.2 | push, etiqueta móvil, digest inmutable | subir dos veces el mismo tag y desplegar por digest | S | P3 |
| 13 | **Kustomize base + overlay** | 703.3 | parches por entorno | activar overlay y ver el YAML resultante | S | P3 |
| 14 | **Constructor de LogQL** | 704.3 | stream, filtros, parser, métrica | componer la consulta y ver líneas/serie | S | P3 |
| 15 | **12-factor / cloud-native** | 701.1 | config, stateless, logs, disposabilidad | checklist que transforma un monolito | S | P3 |
| 16 | **Modelos de servicio y datos** | 701.2 | IaaS/PaaS/SaaS, relacional/NoSQL, colas, CDN | árbol de decisión y flujo de un mensaje | M | P3 |

## 4. Las tres propuestas que haría primero

> **Implementadas (2026-12-08):** todas las propuestas de la tabla. Ver §9.

### 4.1 Git: las cuatro zonas (P1)

**Problema:** `git status` muestra estados, pero el alumno no ve que hay **cuatro copias** del
fichero y que cada comando mueve una cosa distinta. El `git-simulator` actual explica el grafo de
commits, no el viaje del fichero.

```
┌───────────────┐  git add    ┌───────────────┐  git commit  ┌───────────────┐  git push   ┌───────────────┐
│ WORKING DIR   │ ──────────▶ │    STAGING    │ ───────────▶ │  REPO LOCAL   │ ──────────▶ │    REMOTO     │
│ modificado    │ ◀────────── │  preparado    │ ◀─────────── │  confirmado   │ ◀────────── │  origin/main  │
└───────────────┘ restore     └───────────────┘ reset        └───────────────┘ fetch/pull  └───────────────┘
```

**Interacción mínima:**
- Un fichero (`nota.txt`) que se puede editar; el estado se pinta: `??` no seguido, `M` modificado,
  `A` preparado, limpio tras commit, `ahead 1` tras commit local, `pushed` tras push.
- Botones: `git add`, `git restore --staged`, `git commit`, `git push`, `git fetch`, `git pull`,
  `git reset --soft/--mixed/--hard` (con aviso rojo), `git checkout --`.
- Panel inferior con la salida real de `git status -sb` y el grafo de commits sincronizado.
- **Reto:** “deja el fichero en el remoto sin perder el commit local” o “deshaz el último commit sin
  borrar el trabajo”.

**Por qué funciona:** convierte un texto (`Changes to be committed…`) en un objeto que se mueve entre
cuatro cajas; el alumno ve *qué copia* toca cada comando.

### 4.2 Service → Endpoints → Pods (P1)

**Problema:** el selector de un Service y la lista de Endpoints son dos objetos separados; en texto
no se ve que el Service **no** habla con Pods, sino con Endpoints que cambian.

```
┌─────────────────────────────┐        ┌─────────────────────────────┐
│ Pods                        │        │ Service web-svc             │
│ web-1  app=web  Ready       │◀──────▶│ selector: app=web           │
│ web-2  app=web  Ready       │        │ port 80 → targetPort 80     │
│ web-3  app=web  NotReady    │        └──────────────┬──────────────┘
│ db-1   app=db   Ready       │                       │
└─────────────────────────────┘                       ▼
                                         Endpoints: 10.42.0.5:80, 10.42.0.6:80
                                         (web-3 no aparece: no está Ready)
```

**Interacción:** cambiar labels, marcar/desmarcar Ready, cambiar el selector, pulsar `curl` y ver
qué Pod recibe la petición; añadir un Ingress con host/path y comprobar el enrutado. El caso “sin
Endpoints” debe ser un estado visible, no un párrafo.

### 4.3 Rolling update en el tiempo (P1)

**Problema:** `maxSurge` y `maxUnavailable` se explican con una tabla, pero son una **línea de
tiempo** con Pods viejos y nuevos conviviendo.

```
réplicas 4 · maxSurge 1 · maxUnavailable 1

v1  v1  v1  v1            v1  v1  v1  v2         v1  v1  v2  v2   ...   v2  v2  v2  v2
[inicio]                  [surge]                [avance]                [fin]
```

**Interacción:** sliders de réplicas/surge/unavailable; botón “siguiente paso”; marcar un Pod como
`NotReady`; imagen rota para ver el rollout atascado; `rollout undo`. Mostrar el ReplicaSet viejo y
el nuevo con sus conteos.

## 5. Segunda tanda (P2), en una frase cada una

- **Estado y sesión:** balancear peticiones entre réplicas con sesión en memoria (se pierde al
  cambiar de Pod) frente a sesión compartida; botón “escala” y “reinicia”.
- **Expand/contract:** línea de tiempo con esquema v1/v2 y app v1/v2; avanzar/retroceder sin romper
  lecturas; el clásico “primero añade, luego migra, luego elimina”.
- **PVC/PV/StorageClass:** claim → binding → Pod → borrado; alternar `Retain`/`Delete`, RWO/RWX y
  `WaitForFirstConsumer`; ver qué queda tras borrar.
- **TLS/X.509:** cadena raíz → intermedia → hoja; quitar el SAN o caducar el certificado y ver el
  error del cliente; botón mTLS.
- **Constructor PromQL:** elegir métrica → labels → `[5m]` → `rate` → `sum by` → `histogram_quantile`;
  el gráfico y la tabla se actualizan; incluye el error de “rate sobre gauge”.

## 6. Tercera tanda (P3), extensiones o piezas pequeñas

- **CORS/CSRF:** dos orígenes, preflight, `Allow-Origin` y cookie; ver la petición bloqueada.
- **Tag vs digest:** subir `api:1.0` dos veces y comparar digests; desplegar `latest` vs `@sha256`.
- **Kustomize:** base + overlay; activar el parche y ver el diff del YAML.
- **LogQL:** selector de stream + filtros + parser + `count_over_time`; resultado en líneas/serie.
- **12-factor:** checklist que convierte un monolito en app cloud-native (config, logs, stateless).
- **Modelos de servicio y datos:** árbol IaaS/PaaS/SaaS y comparador relacional/documental/cola/CDN.

## 7. Hoja de ruta recomendada

| Semana | Entregable | Motivo |
|---|---|---|
| 1 | Git: las cuatro zonas | es el ejemplo pedido, alto impacto y esfuerzo medio |
| 1 | Service → Endpoints → Pods | 703.2 es la sección de mayor peso (7) y el selector es puramente visual |
| 2 | Rolling update | mismo peso, y el tiempo/orden no se entiende en una tabla |
| 2 | OAuth2/OIDC | 704.1.2 es el bloque más “de actores” del temario |
| 3 | Redes de contenedores | cierra el hueco de 702.1.2 (redes/DNS) |
| 3 | PVC/PV | cierra el otro hueco de 703.2 |

## 8. Convenciones de implementación

- Un único HTML autónomo por artefacto, CSS y JS embebidos, sin CDN (ver `ESTILO.md`).
- Botón de reinicio, estados hover/active, `prefers-reduced-motion`, responsive y hoja de impresión.
- Enlaces profundos (`#estado`) para abrir una situación concreta en clase.
- Panel de “salida real” (consola/YAML/`git status`) junto a la animación: la app no sustituye el
  comando, lo hace comprensible.
- Cada app termina con 2-3 retos (“deja el fichero en el remoto”, “rompe el selector”, “provoca un
  rollout atascado”) para no quedarse en la contemplación.


## 9. Estado de implementación (2026-12-08)

Todas las propuestas están implementadas como HTML autónomo en `artefactos/`:

- **P1:** `git-cuatro-zonas.html`, `k8s-service-endpoints.html`, `k8s-rolling-update.html`,
  `oauth2-oidc-flujo.html`, `docker-redes.html`.
- **P2:** `estado-sesion.html`, `migracion-expand-contract.html`, `k8s-pvc-pv.html`,
  `tls-x509.html`, `promql-builder.html`.
- **P3:** `cors-csrf.html`, `tag-digest.html`, `kustomize-overlay.html`, `logql-builder.html`,
  `12-factor.html`, `modelos-servicio-datos.html`.

Todas están enlazadas desde `index.html`, el `README.md` y su sección correspondiente.
