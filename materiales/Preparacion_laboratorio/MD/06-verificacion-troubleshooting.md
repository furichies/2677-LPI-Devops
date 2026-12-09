# 06 — Verificación del escenario y solución de problemas

> **Documentación de apoyo didáctico elaborada por el instructor.**
> No es material oficial de Linux Professional Institute (CC BY-NC-ND 4.0 sobre el material fuente).

---

## Objetivos

- Validar el escenario completo en menos de 10 minutos con un checklist.
- Crear las snapshots finales `FASE-1`.
- Conocer los fallos típicos y su resolución rápida.

## 1. Checklist final del escenario

Ejecuta desde **Windows (PowerShell)**:

```powershell
ping 192.168.56.10 -n 1 ; ping 192.168.56.20 -n 1 ; ping 192.168.56.30 -n 1 ; ping 192.168.56.40 -n 1
ssh devops@192.168.56.10 hostname        # lab-gitea
ssh devops@192.168.56.20 hostname        # lab-contenedores
ssh devops@192.168.56.30 hostname        # lab-k8s
ssh devops@192.168.56.40 hostname        # lab-dev
start http://lab-gitea:3000              # web de Gitea
```

Desde **`lab-dev`** (la estación de trabajo):

| # | Prueba | Comando | OK si… |
|---|---|---|---|
| 1 | Git contra Gitea | `git ls-remote http://lab-gitea:3000/instructor/demo.git` | lista refs |
| 2 | Docker accesible | `ssh lab-contenedores "docker ps"` | tabla vacía sin error |
| 3 | Podman rootless | `ssh lab-contenedores "podman ps -a"` | sin error |
| 4 | Registro local | `curl -s http://lab-contenedores:5000/v2/_catalog` | JSON de repos |
| 5 | kubectl al clúster | `kubectl get nodes` | `lab-k8s Ready` |
| 6 | Helm | `ssh lab-k8s "helm list -A"` | release `ingress` |
| 7 | DNS interno | `getent hosts lab-gitea` | 192.168.56.10 |
| 8 | Internet | `curl -sI https://deb.debian.org \| head -1` | `HTTP/2 200` |

Si los 8 puntos pasan, el escenario está listo para el manual oficial. Toma las snapshots.

## 2. Snapshots finales

En VirtualBox → pestaña **Instantáneas** de cada VM → **Tomar**:

| VM | Snapshot | Descripción |
|---|---|---|
| lab-gitea | `FASE-1` | Gitea instalado y con usuarios del aula |
| lab-contenedores | `FASE-1` | Docker + Podman + registro local |
| lab-k8s | `FASE-1` | k3s + Helm + ingress |
| lab-dev | `FASE-1` | kubectl configurado + claves |

> Antes de cada práctica de una sección puedes restaurar `FASE-1` (instantánea → restaurar) para
> empezar de cero en 30 segundos.

## 3. Problemas frecuentes y solución

### 3.1 Red

| Síntoma | Causa probable | Solución |
|---|---|---|
| La VM no tiene Internet | NAT caído / interfaz mal nombrada | `ip -br a`; ajustar `/etc/network/interfaces`; `systemctl restart networking` |
| El host no llega a las VM | adaptador 2 no es host-only | Configuración VM → Red → Adaptador 2 = host-only |
| Las VM no se ven entre sí | IP fuera de rango o firewall | revisar IPs .56.10-.40/24; `sudo systemctl stop firewalld` si existiera |
| `hostname` no resuelve | falta `/etc/hosts` común | doc 02 §4.4 |
| La web de Gitea no abre en Windows | servicio caído o puerto | `systemctl status gitea`; `curl -I http://192.168.56.10:3000` desde la VM |

### 3.2 VirtualBox / Windows

| Síntoma | Causa | Solución |
|---|---|---|
| VT-x is disabled | BIOS sin virtualización | doc 01 §1.2 |
| VM lentísima | Hyper-V sobre el host | doc 01 §1.3 |
| `VERR_VMX_NO_VMX` | el host virtualiza sobre otro hipervisor | desactivar Hyper-V o ejecutar el aula en equipo físico |
| Disco del host lleno | snapshots acumuladas | consolidar/borrar snapshots antiguas |

### 3.3 Servicios del laboratorio

| Síntoma | Causa | Solución |
|---|---|---|
| `docker: permission denied` | usuario fuera del grupo | `sudo usermod -aG docker devops` + relogin |
| Podman pide contraseña al ejecutar | rangos subuid ausentes | `grep ^devops /etc/subuid`; doc 04 §3.2 |
| k3s `crictl`/pods en `ImagePullBackOff` | sin salida a Internet o registro lento | probar `crictl pull <imagen>`; reintentar |
| kubectl `connection refused` desde lab-dev | `~/.kube/config` apunta a 127.0.0.1 | doc 05 §5 (sed a 192.168.56.30) |
| Gitea no arranca tras reiniciar | permisos de `/etc/gitea` cambiados | `chown root:git /etc/gitea` 770, `app.ini` 640 con dueño `git` |
| Reloj desfasado → errores TLS/SSH | RTC de VM sin NTP | `sudo timedatectl set-ntp true`; instalar `systemd-timesyncd` |

## 4. Mantenimiento periódico del aula

```bash
# En todas las VM (mensual):
sudo apt update && sudo apt upgrade -y
sudo apt autoremove --purge -y

# Docker: limpieza de imágenes/contenedores huérfanos
docker system prune -af --volumes=false
```

Actualiza las imágenes base que usa el aula (`nginx`, `registry:2`, `hello-world`) antes de cada
convocatoria para evitar sorpresas, y vuelve a snapshot `FASE-1` (bórrala y créala de nuevo).
