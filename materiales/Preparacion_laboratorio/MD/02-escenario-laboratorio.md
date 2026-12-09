# 02 — Escenario del laboratorio: creación de las máquinas virtuales

> **Documentación de apoyo didáctico elaborada por el instructor.**
> No es material oficial de Linux Professional Institute (CC BY-NC-ND 4.0 sobre el material fuente).

---

## Objetivos

- Crear las 4 VM Debian 13 del escenario con recursos y red correctos.
- Configurar red NAT + host-only y IPs fijas.
- Preparar usuario de trabajo, SSH y `/etc/hosts` común.
- Crear la snapshot base `BASE-SO` antes de aprovisionar servicios.

## 1. Descargar la ISO de Debian 13

1. Descarga la imagen **netinst** de Debian 13 («trixie») amd64 desde <https://www.debian.org/download>
   (o el mirror más cercano; archivo `debian-13.x.y-amd64-netinst.iso`).
2. Guárdala, por ejemplo, en `D:\ISO\`.
3. (Opcional) Verifica el sha256 con `certutil -hashfile debian-13.x.y-amd64-netinst.iso SHA256`.

Una sola ISO sirve para las 4 VM.

> **Atajo (host Debian 13):** `scripts/crear-entorno-vbox.sh` crea las 4 VM con VBoxManage e
> instalación desatendida, igual que el script de PowerShell en Windows. Después salta al
> apartado 4 para fijar IPs, SSH y `/etc/hosts`.
>
> El script usa la plantilla `scripts/preseed/debian_preseed_es.cfg` (locale `es_ES.UTF-8`,
> teclado `es` y servidor **sin escritorio**: tareas `standard` + `ssh-server`) y
> `--script-template` de VBoxManage. En Linux, VirtualBox necesita VT-x libre:
> si `lsmod | grep kvm` devuelve algo, descarga KVM (`sudo modprobe -r kvm_intel kvm`) antes de
> arrancar las VM.

## 2. Crear la primera VM (lab-gitea) por la interfaz gráfica

Repite este proceso 4 veces con los parámetros de la tabla del punto 5.

1. **Nueva** en VirtualBox:
   - Nombre: `lab-gitea`
   - Imagen ISO: selecciona la netinst descargada
   - Marca **Omitir instalación desatendida** (haremos la instalación manual para aprenderla)
   - Tipo: Linux / Debian (64-bit)
2. **Hardware**: memoria base `1536` MB, procesadores `1`.
3. **Disco duro virtual**: crear ahora, `20` GB.
4. **Resumen** → `Terminar`. Antes de arrancar, abre **Configuración**:
   - **Sistema → Placa base → Orden de arranque**: Disco duro primero (la ISO ya está asociada).
   - **Sistema → Procesador**: activar **PAE/NX** y **VT-x**.
   - **Pantalla**: memoria de vídeo `16 MB` (suficiente).
   - **Almacenamiento**: la ISO debe figurar en la unidad óptica.
   - **Red → Adaptador 1**: `NAT` (salida a Internet).
   - **Red → Adaptador 2**: activado, `Adaptador solo anfitrión (Host-only)`, red `VirtualBox Host-Only Ethernet Adapter`.
   - **USB 3.0** si instalaste el Extension Pack.
5. Arranca la VM e instala Debian (siguiente punto).

## 3. Instalación de Debian 13 (igual para las 4 VM)

1. Arranca la VM y elige **Install** (texto, más ligero que Graphical Install).
2. Idioma: **Español** · Ubicación: España · Teclado: el que uses en el host.
3. Nombre de máquina: `lab-gitea` (en las demás, su nombre). Dominio: `aula.lpi` (o vacío).
4. Contraseña de `root`: la fija el instructor (apúntala). En aula es habitual dejarla **vacía
   para desactivar el login root por contraseña**; si lo haces, el primer usuario se crea con sudo.
5. Usuario nuevo: `devops` + contraseña de aula.
6. Particionado: **Guiado — utilizar todo el disco** → `Todos los ficheros en una partición`.
   No hace falta LVM para el laboratorio (acepta LVM si prefieres la práctica).
7. **Seleccionar colección de programas**: desmarca todo (ni entorno de escritorio ni
   utilidades estándar si quieres ser minimalista; con `ssh server` + `utilidades estándar` es suficiente).
8. GRUB en el disco principal (`/dev/vda` o `/dev/sda`).
9. Reinicia. En **Dispositivos → Unidades ópticas → Quitar disco de la unidad virtual** para no
   volver a arrancar desde la ISO.

## 4. Configuración común de red, usuario y SSH (en cada VM)

Inicia sesión como `devops` (o `root` si la activaste) y ejecuta:

### 4.1 sudo (si no está instalado)

```bash
su -                    # solo si usaste contraseña de root
apt update && apt install -y sudo
usermod -aG sudo devops
exit                    # volver al usuario devops; cierra sesión y entra de nuevo para aplicar el grupo
```

### 4.2 IPs fijas sobre el adaptador host-only

Debian 13 usa `ifupdown` clásico en `/etc/network/interfaces`. Edita:

```bash
sudo tee /etc/network/interfaces >/dev/null <<'EOF'
# Adaptador 1 - NAT: DHCP (salida a Internet)
auto enp0s3
allow-hotplug enp0s3
iface enp0s3 inet dhcp

# Adaptador 2 - Host-only: IP fija del laboratorio
auto enp0s8
allow-hotplug enp0s8
iface enp0s8 inet static
    address 192.168.56.10/24      # <-- cambiar por la IP de cada VM (ver tabla)
    # sin gateway: la salida a Internet es por el NAT
EOF
sudo systemctl restart networking
ip -br a          # comprueba que enp0s8 tiene su IP fija
```

> **Nota:** el nombre de la interfaz (`enp0s3`/`enp0s8`) puede variar. Compruébalo con `ip -br a`
> y ajusta. El adaptador NAT suele ser el primero.

### 4.3 Tabla de IPs

| VM | address (enp0s8) |
|---|---|
| lab-gitea | 192.168.56.10 |
| lab-contenedores | 192.168.56.20 |
| lab-k8s | 192.168.56.30 |
| lab-dev | 192.168.56.40 |

### 4.4 /etc/hosts común (en las 4 VM)

```bash
sudo tee -a /etc/hosts >/dev/null <<'EOF'
192.168.56.10  lab-gitea
192.168.56.20  lab-contenedores
192.168.56.30  lab-k8s
192.168.56.40  lab-dev
EOF
ping -c1 lab-gitea   # desde cada VM debe responder
```

### 4.5 Servidor SSH y clave pública del host Windows

```bash
sudo apt install -y openssh-server
sudo systemctl enable --now ssh
```

Desde Windows (PowerShell), sube tu clave pública:

```powershell
# PowerShell (una línea por VM; repite con .20/.30/.40)
type $env:USERPROFILE\.ssh\id_ed25519.pub | ssh devops@192.168.56.10 "mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys"
ssh devops@192.168.56.10 hostname     # debe responder lab-gitea sin pedir contraseña
```

### 4.6 Pruebas finales de red en cada VM

```bash
ping -c1 8.8.8.8            # NAT: salida a Internet
ping -c1 192.168.56.1       # host-only: el host Windows responde
getent hosts lab-k8s        # /etc/hosts funciona
```

## 5. Resumen de parámetros de las 4 VM

| VM | vCPU | RAM | Disco | IP host-only | Servicios que aloja |
|---|---|---|---|---|---|
| `lab-gitea` | 1 | 1536 MB | 20 GB | .56.10 | Gitea nativo (8080/22) |
| `lab-contenedores` | 2 | 3072 MB | 25 GB | .56.20 | Docker Engine, Podman, registro local, runner de Gitea Actions |
| `lab-k8s` | 2 | 4096 MB | 25 GB | .56.30 | k3s, Helm, observabilidad (704.x) |
| `lab-dev` | 1 | 1536 MB | 20 GB | .56.40 | git, kubectl, helm (sin Docker) |

> El **runner de Gitea Actions** (701.4) se instala en `lab-contenedores` porque ejecuta los
> trabajos en contenedores y necesita Docker; `lab-dev` no lo tiene.

> Si tu host tiene 12 GB, puedes rebajar a: 1/2/3/1,5 GB y cerrar las VM que no uses.

> **Esquema visual:** abre [`apps/artefactos/esquema-laboratorio.html`](../../../apps/artefactos/esquema-laboratorio.html)
> para ver las 4 VM, sus IPs, el software y la conexión desde el Windows del alumno.

## 6. Clonar en lugar de instalar 4 veces (opcional, más rápido)

1. Apaga `lab-gitea` recién instalada y configura la red como en el punto 2.
2. Botón derecho sobre la VM → **Clonar** → nombre `lab-contenedores` → *Clon completo*.
3. Repite para `lab-k8s` y `lab-dev`.
4. Arranca cada clon y **cambia el hostname y la IP** (son idénticos al original):

```bash
# dentro de cada clon (ejemplo para lab-contenedores)
sudo hostnamectl set-hostname lab-contenedores
sudo sed -i 's/192.168.56.10/192.168.56.20/' /etc/network/interfaces
sudo systemctl restart networking
# limpiar el identificador de máquina (imprescindible tras clonar)
sudo rm -f /etc/machine-id /var/lib/dbus/machine-id
sudo systemd-machine-id-setup
```

## 7. Snapshots

Tras terminar el punto 4 en cada VM:

1. Con la VM encendida o apagada → **Menú Máquina → Herramientas → Instantáneas → Tomar**.
2. Nombre: `BASE-SO` · Descripción: «Debian 13 + red + hosts + SSH, antes de servicios».

Al final del aprovisionamiento (docs 03–05) se tomará la snapshot `FASE-1`.

---

**Siguiente paso:** [03-gitea.md](03-gitea.md) · [04-docker-podman.md](04-docker-podman.md) · [05-kubernetes-k3s.md](05-kubernetes-k3s.md)
