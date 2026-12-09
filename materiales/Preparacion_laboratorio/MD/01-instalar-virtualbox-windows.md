# 01 — Instalación de VirtualBox en Windows (paso a paso)

> **Documentación de apoyo didáctico elaborada por el instructor.**
> No es material oficial de Linux Professional Institute (CC BY-NC-ND 4.0 sobre el material fuente).

---

## Objetivos

- Preparar Windows como anfitrión (host) del laboratorio de VirtualBox.
- Instalar VirtualBox 7.x y su Extension Pack.
- Verificar que la virtualización por hardware está activa.
- Instalar el cliente SSH de Windows para administrar las VM sin consola gráfica.

## 1. Requisitos y comprobaciones previas

| Requisito | Mínimo | Recomendado |
|---|---|---|
| Windows | 10 64-bit | 11 64-bit |
| RAM | 12 GB | 16 GB (el laboratorio consume ~10 GB) |
| Disco libre | 80 GB | 120 GB (SSD) |
| Virtualización HW | VT-x / AMD-V | obligatoria |

### 1.1 Comprobar cuánta RAM tienes

```powershell
# PowerShell
systeminfo | Select-String "Memoria física"
```

### 1.2 Comprobar la virtualización por hardware

Abre el **Administrador de tareas → Rendimiento → CPU** y mira la línea **Virtualización**.

- Si dice **Habilitado**: continúa en el punto 2.
- Si dice **Deshabilitado**: hay que activarlo en BIOS/UEFI:
  1. Reinicia el equipo y entra en BIOS/UEFI (`F2`, `Supr`, `F10` o `F12` según el fabricante).
  2. Busca **Intel VT-x / Intel Virtualization Technology** o **SVM Mode** (AMD).
  3. Márcala como **Enabled**, guarda con `F10` y reinicia.

### 1.3 Conflicto con Hyper-V (importante)

VirtualBox 7 funciona sobre Hyper-V (Windows Hypervisor Platform), pero **con notable pérdida de
rendimiento**. Si el equipo no necesita Hyper-V/WSL2, desactívalo para el laboratorio:

```powershell
# PowerShell como Administrador — estado actual
bcdedit /enum | Select-String "hypervisorlaunchtype"

# Si aparece "Auto" y hay problemas de rendimiento:
bcdedit /set hypervisorlaunchtype off
shutdown /r /t 0
```

> Para volver a usar Hyper-V/WSL2 después: `bcdedit /set hypervisorlaunchtype auto` y reiniciar.
>
> También conviene revisar **Seguridad de Windows → Aislamiento del núcleo → Integridad de
> memoria**: si está activa puede ralentizar la virtualización; se puede desactivar para el aula.

## 2. Descargar VirtualBox

1. Abre <https://www.virtualbox.org/wiki/Downloads>.
2. Descarga **VirtualBox 7.x platform packages → Windows hosts** (archivo `VirtualBox-7.x.x-xxxxx-Win.exe`).
3. En la misma página, descarga el **VirtualBox Extension Pack** (misma versión exacta; soporta USB 3.0, PXE, cifrado de disco).

> Descarga siempre del sitio oficial `virtualbox.org`. No uses mirrors de terceros.

## 3. Instalar VirtualBox paso a paso

1. Ejecuta el instalador como **Administrador** (clic derecho → *Ejecutar como administrador*).
2. **Welcome** → `Next`.
3. **Custom Setup**: deja los componentes por defecto
   (`USB Support`, `Networking` —crea `VirtualBox Host-Only Ethernet Adapter`—, `Python Support` opcional). `Next`.
4. Aparecerá **Network Interfaces Warning**: "se restablecerá la conexión de red unos segundos" → `Yes`.
5. **Custom Setup (opciones)**: marca las casillas de accesos directos y la asociación de `.vdi/.vmdk/.vhd` → `Next`.
6. **Ready to Install** → `Install`.
7. Si Windows pide permiso para instalar **controladores de dispositivo** (Oracle Corporation,
   "Universal Serial Bus", "Network Adapter"), marca *Always trust software from Oracle* → `Install`.
8. `Finish` (con *Start Oracle VM VirtualBox after installation* marcado).

## 4. Instalar el Extension Pack

1. Doble clic sobre el archivo descargado (`Oracle_VM_VirtualBox_Extension_Pack-7.x.vbox-extpack`).
2. VirtualBox lo abrirá y preguntará **Install** → desplázate y acepta la licencia (EULA).
3. Pide elevación de privilegios → `Yes`.
4. Verifica en **Archivo → Herramientas → Extensiones de paquete** (o `Herramientas → Preferencias → Extensiones`) que aparece instalado con la versión correcta.

## 5. Verificar la instalación

```powershell
# PowerShell — versión instalada
& "C:\Program Files\Oracle\VirtualBox\VBoxManage.exe" --version
# Salida esperada: 7.x.x con "r" de revisión, p. ej. 7.1.8rXXXXX
```

Comprueba también que quedó creado el adaptador host-only:

```powershell
& "C:\Program Files\Oracle\VirtualBox\VBoxManage.exe" list hostonlyifs | Select-String "IPAddress"
# Debe existir 192.168.56.1 (es la puerta de entrada del host a la red del laboratorio)
```

## 6. Instalar el cliente SSH en Windows

Windows 10/11 incluye **OpenSSH Client** de fábrica. Verifícalo:

```powershell
ssh -V
# OpenSSH_for_Windows_x.x
```

Si no estuviera: **Configuración → Aplicaciones → Características opcionales → Agregar una
característica → Cliente OpenSSH → Instalar**.

Genera tu par de claves SSH (se usará en todos los ejercicios):

```powershell
ssh-keygen -t ed25519 -C "aula-lpi-devops"
# Acepta la ruta por defecto C:\Users\<tu_usuario>\.ssh\id_ed25519 y deja la passphrase vacía en clase
type $env:USERPROFILE\.ssh\id_ed25519.pub   # esta clave pública se copiará a las VM
```

## 7. Configuración global recomendada en VirtualBox

Menú **Archivo → Herramientas → Preferencias**:

| Sección | Valor recomendado |
|---|---|
| General → Carpeta predeterminada | `D:\VM\VirtualBox` (disco con espacio; evita `C:` si es pequeño) |
| Actualización | Desactivar *Search for updates* en el aula |
| Idioma | Español (opcional) |

## 8. Problemas frecuentes de la instalación

| Síntoma | Causa | Solución |
|---|---|---|
| "VT-x is disabled in the BIOS" | Virtualización desactivada | Punto 1.2 |
| Las VM van lentísimas | Hyper-V activo | Punto 1.3 |
| "Failed to open/create the internal network" | Adaptador host-only roto | Reinstalar módulo de red: `VBoxManage.exe hostonlyif create`, o desinstalar/reinstalar VirtualBox |
| El Extension Pack pide otra versión | Versiones no coincidentes | Instalar exactamente la misma versión que VirtualBox |
| Error `E_FAIL (0x80004005)` al arrancar | Controlador obsoleto tras actualización de Windows | Desinstalar/reinstalar VirtualBox (las VM no se pierden) |

---

**Siguiente paso:** [02-escenario-laboratorio.md](02-escenario-laboratorio.md) — creación de las VM.
