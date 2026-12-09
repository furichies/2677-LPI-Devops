# Preparación del laboratorio

Material para montar el aula de cuatro máquinas virtuales Debian 13 en VirtualBox: `lab-gitea`,
`lab-contenedores`, `lab-k8s` y `lab-dev`.

## Documento completo

- [Preparación del entorno — documento completo (PDF)](00-preparacion_entorno_completo.pdf)

## Documentos por bloques

| Documento | Contenido | PDF | Markdown |
|---|---|---|---|
| 01 | Instalar VirtualBox en Windows | [PDF](01-instalar-virtualbox-windows.pdf) | [MD](MD/01-instalar-virtualbox-windows.md) |
| 02 | Escenario y máquinas virtuales | [PDF](02-escenario-laboratorio.pdf) | [MD](MD/02-escenario-laboratorio.md) |
| 03 | Gitea en `lab-gitea` | [PDF](03-gitea.pdf) | [MD](MD/03-gitea.md) |
| 04 | Docker y Podman en `lab-contenedores` | [PDF](04-docker-podman.pdf) | [MD](MD/04-docker-podman.md) |
| 05 | k3s y Helm en `lab-k8s` | [PDF](05-kubernetes-k3s.pdf) | [MD](MD/05-kubernetes-k3s.md) |
| 06 | Verificación y resolución de problemas | [PDF](06-verificacion-troubleshooting.pdf) | [MD](MD/06-verificacion-troubleshooting.md) |

## Scripts

En [`scripts/`](scripts/): creación de las VM (`crear-entorno-vbox.sh` / `.ps1`) y aprovisionamiento
de cada servicio (`provision-gitea.sh`, `provision-docker-podman.sh`, `provision-k8s.sh`), además de
`preparar-702.sh`, `preparar-703.sh` y `preparar-704.sh` para dejar cada tema listo.

## Orden recomendado

1. Leer el documento completo o los bloques 01 y 02.
2. Crear las máquinas virtuales y fijar las IP (`192.168.56.10/20/30/40`).
3. Ejecutar los `provision-*.sh` en cada VM.
4. Verificar el escenario con el bloque 06.
5. Antes de cada tema, ejecutar el `preparar-70x.sh` correspondiente.

## Licencia

Este material se distribuye bajo la [GNU General Public License v3.0](https://www.gnu.org/licenses/gpl-3.0.html).
Consulta el fichero [`LICENSE`](../../LICENSE) del repositorio.

[Volver al índice de materiales](../README.md)
