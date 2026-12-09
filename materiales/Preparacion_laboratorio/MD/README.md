# Preparación del entorno de laboratorio — LPI DevOps Tools Engineer (701-200)

> **Documentación de apoyo didáctico elaborada por el instructor.**
> No es material oficial de Linux Professional Institute. Basada en los objetivos del examen
> 701-200 (material oficial bajo licencia CC BY-NC-ND 4.0).

---

## 1. Objetivos de este bloque

Al finalizar este bloque serás capaz de:

1. Instalar y configurar **VirtualBox 7.x sobre Windows** como hipervisor del laboratorio.
2. Crear y configurar **4 máquinas virtuales Debian 13** con red y nombres resueltos.
3. Desplegar sobre ellas los servicios que exigen los ejercicios del manual oficial:
   - **Gitea** (servidor Git propio) — necesario para 701.3 y 701.4.
   - **Docker Engine + Podman** — necesarios para 702.1 y 702.3.
   - **k3s** (Kubernetes de nodo único) + Helm — necesarios para 702.2 y 703.x.
   - Stack de observabilidad (Prometheus, Loki, Grafana, Tempo) — **se despliega en las prácticas
     de 704.x**, no en la preparación del aula.
4. Verificar el escenario con un checklist y crear **snapshots** de respaldo.
5. Trabajar con las VM desde Windows por **SSH** sin abrir la consola de VirtualBox.

## 2. Documentos del bloque

| Documento | Contenido |
|---|---|
| [01-instalar-virtualbox-windows.md](01-instalar-virtualbox-windows.md) | Instalación de VirtualBox en Windows paso a paso |
| [02-escenario-laboratorio.md](02-escenario-laboratorio.md) | Creación de las 4 VM, red, hosts, snapshots |
| [03-gitea.md](03-gitea.md) | Gitea nativo (binario + systemd) en `lab-gitea` |
| [04-docker-podman.md](04-docker-podman.md) | Docker Engine y Podman rootless en `lab-contenedores` |
| [05-kubernetes-k3s.md](05-kubernetes-k3s.md) | k3s de nodo único + Helm en `lab-k8s` |
| [06-verificacion-troubleshooting.md](06-verificacion-troubleshooting.md) | Checklist final y problemas frecuentes |
| [scripts/](../scripts/) | Scripts de aprovisionamiento automáticos (se ejecutan **dentro** de cada VM), `crear-entorno-vbox.ps1` (Windows) y `crear-entorno-vbox.sh` (host Debian 13) |

> **Formato alternativo:** cada documento de este bloque tiene su **PDF gemelo junto al MD**
> (mismo nombre, extensión `.pdf`), maquetado con la identidad LPI. Elige el que te resulte más
> cómodo: `.md` para consultar/editar, `.pdf` para imprimir o leer en tablet. También existe el
> bloque completo en un solo PDF: [`00-preparacion_entorno_completo.pdf`](../00-preparacion_entorno_completo.pdf).

## 3. Arquitectura del escenario

```
        HOST WINDOWS 10/11 (16 GB RAM recomendado, 12 GB mínimo)
        ┌─────────────────────────────────────────────────────────────┐
        │  VirtualBox 7.x                                             │
        │                                                             │
        │   Red NAT (salida a Internet) + Red host-only 192.168.56.0/24│
        │                                                             │
        │  ┌──────────────┐ ┌──────────────────┐ ┌───────────────┐    │
        │  │ lab-gitea    │ │ lab-contenedores │ │ lab-k8s       │    │
        │  │ .56.10       │ │ .56.20           │ │ .56.30        │    │
        │  │ 1 vCPU/1,5GB │ │ 2 vCPU/3 GB      │ │ 2 vCPU/4 GB   │    │
        │  │              │ │                  │ │               │    │
        │  │ Gitea (HTTP  │ │ Docker + Compose │ │ k3s (1 nodo)  │    │
        │  │  + SSH git)  │ │ act_runner       │ │ Helm          │    │
        │  │ SQLite       │ │ Podman rootless  │ │ dashboard     │    │
        │  └──────┬───────┘ └───────┬──────────┘ └──────┬────────┘    │
        │         │                 │                   │             │
        │  ┌──────┴─────────────────┴───────────────────┴────────┐    │
        │  │ lab-dev  .56.40  · 1 vCPU / 1,5 GB                  │    │
        │  │ Estación de trabajo: git, kubectl, curl, helm,      │    │
        │  │ (el runner vive en lab-contenedores)                │    │
        │  └─────────────────────────────────────────────────────┘    │
        └─────────────────────────────────────────────────────────────┘
```

**Parámetros de red (host-only):**

| Equipo | IP fija | Rol |
|---|---|---|
| Host Windows | 192.168.56.1 | Acceso a las web de Gitea/Grafana, SSH |
| lab-gitea | 192.168.56.10 | Servidor Git |
| lab-contenedores | 192.168.56.20 | Contenedores (Docker/Podman) |
| lab-k8s | 192.168.56.30 | Kubernetes (k3s) |
| lab-dev | 192.168.56.40 | Cliente de trabajo |

En todas las VM se escribe un `/etc/hosts` común para resolver los nombres por hostname.

## 4. Mapa: sección del examen → recursos necesarios

| Sección | Título | VM / servicio que usa |
|---|---|---|
| 701.1 | Desarrollo de software moderno | `lab-dev` (conceptos; sin servicio) |
| 701.2 | Componentes y plataformas estándar | `lab-dev`, `lab-contenedores` |
| 701.3 | Gestión de código fuente | `lab-gitea` + `lab-dev` |
| 701.4 | Integración y entrega continuas | `lab-gitea` + `lab-contenedores` (runner) + `lab-dev` |
| 701.5 | Composición, licencias y open source | `lab-dev` |
| 702.1 | Gestión de contenedores | `lab-contenedores` |
| 702.2 | Orquestación de contenedores | `lab-k8s` (k3s) |
| 702.3 | Creación de imágenes de contenedores | `lab-contenedores` (+ registro local) |
| 703.1 | Arquitectura y uso de Kubernetes | `lab-k8s` |
| 703.2 | Operaciones básicas de Kubernetes | `lab-k8s` |
| 703.3 | Gestión de paquetes de Kubernetes | `lab-k8s` (Helm) |
| 704.1 | Seguridad nativa de la nube | `lab-k8s` |
| 704.2 | Monitoreo con Prometheus | `lab-k8s` o `lab-contenedores` |
| 704.3 | Gestión y análisis de registros | `lab-k8s` o `lab-contenedores` (Loki/Grafana) |
| 704.4 | Seguimiento (tracing) | `lab-contenedores` (Tempo/Grafana) |

## 5. Puesta en marcha rápida

```powershell
# 1. Instala VirtualBox (ver doc 01) y descarga la ISO de Debian 13
# 2. Crea las 4 VM con la red indicada (ver doc 02)
# 3. Dentro de cada VM, como root:
bash < script de provision correspondiente   # ver scripts/
# 4. Verifica con el checklist (doc 06) y crea snapshots
```

## 6. Convenciones

- Usuario de trabajo en todas las VM: `devops` (contraseña de aula, member of `sudo`).
- Credenciales de servicios: las fija el instructor al inicio de clase.
- Cada VM se clona/snapshot **tras** instalar el SO (`BASE-SO`) y **tras** aprovisionar (`FASE-1`).
- Los scripts son idempotentes: se pueden reejecutar sin romper nada.
