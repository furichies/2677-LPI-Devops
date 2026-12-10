<#
.SYNOPSIS
    Crea el laboratorio LPI DevOps 701-200 en VirtualBox (Windows) de forma desatendida.

.DESCRIPTION
    Crea las 4 VM Debian 13 del aula (lab-gitea, lab-contenedores, lab-k8s, lab-dev) con
    VBoxManage, arrancando en cada una la instalación desatendida oficial de VirtualBox
    (preseed para Debian) con el usuario "devops".

    Tras la instalación (10-15 min por VM, en paralelo):
      1. Configura IP fija y /etc/hosts          -> 02-escenario-laboratorio.md §4
      2. Ejecuta el script de aprovisionamiento   -> scripts/provision-*.sh
      3. Toma la snapshot BASE-SO en VirtualBox

.PARAMETER IsoPath
    Ruta de la ISO de Debian 13 netinst (obligatorio salvo -SoloPlan).

.PARAMETER RaizVM
    Carpeta donde se crean las VM. Por defecto: la carpeta predeterminada de VirtualBox.

.PARAMETER PasswordAula
    Contraseña para el usuario devops y root (sin guías rígidas: la fija el instructor).

.PARAMETER SoloPlan
    Muestra lo que haría sin ejecutar nada.

.EXAMPLE
    .\crear-entorno-vbox.ps1 -IsoPath "D:\ISO\debian-13.2.0-amd64-netinst.iso" -PasswordAula "Aula2026!"

.NOTES
    Requiere VirtualBox 7.x en el PATH (o en su ubicación estándar) y VT-x activa.
    Documentación de apoyo didáctico elaborada por el instructor · no oficial LPI.
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)] [string]$IsoPath,
    [Parameter(Mandatory = $false)] [string]$RaizVM,
    [Parameter(Mandatory = $false)] [string]$PasswordAula = "Aula2026!",
    [Parameter(Mandatory = $false)] [switch]$SoloPlan
)

$ErrorActionPreference = 'Stop'

# ------------------------------------------------------------------ VMs del aula
$Vms = @(
    @{ Nombre='lab-gitea';        IP='192.168.56.10'; MB=1536; CPU=1; DiscoGB=20 },
    @{ Nombre='lab-contenedores'; IP='192.168.56.20'; MB=3072; CPU=2; DiscoGB=25 },
    @{ Nombre='lab-k8s';          IP='192.168.56.30'; MB=4096; CPU=2; DiscoGB=25 },
    @{ Nombre='lab-dev';          IP='192.168.56.40'; MB=1536; CPU=1; DiscoGB=20 }
)

# ------------------------------------------------------------------ localizar VBoxManage
$VBoxManage = (Get-Command VBoxManage.exe -ErrorAction SilentlyContinue).Source
if (-not $VBoxManage) { $VBoxManage = "C:\Program Files\Oracle\VirtualBox\VBoxManage.exe" }
if (-not (Test-Path $VBoxManage)) { throw "No encuentro VBoxManage.exe; ¿está instalado VirtualBox 7.x?" }

# VirtualBox cambió algunos nombres de opción entre 7.0 y 7.2: detectamos los disponibles.
function Get-VBoxHelp {
    param([string[]]$Arguments)
    $ErrorActionPreference = 'Continue'
    (& $VBoxManage @Arguments 2>&1) -join "`n"
}

$ModifyHelp = Get-VBoxHelp @('modifyvm', '--help')
$DragFlag = if ($ModifyHelp -match '--drag-and-drop') { '--drag-and-drop' } else { '--draganddrop' }
$HostOnlyFlag = if ($ModifyHelp -match '--host-only-adapterN') { '--host-only-adapter2' } else { '--hostonlyadapter2' }
$UnattHelp = Get-VBoxHelp @('unattended', 'install', '--help')
$PassFlag = if ($UnattHelp -match '--user-password') { '--user-password' } else { '--password' }

$Preseed = Join-Path $PSScriptRoot "preseed\debian_preseed_es.cfg"
if (-not (Test-Path $Preseed)) { throw "No encuentro la plantilla preseed en español: $Preseed" }
$TemplateArg = "--script-template=`"$Preseed`" "
# Cadena completa: si se pasan solo los parámetros de idioma, VBoxManage
# reemplaza esta cadena y se pierde preseed/file (instalación manual).
$KernelParams = "auto=true preseed/file=/cdrom/preseed.cfg priority=critical quiet splash noprompt noshell automatic-ubiquity debian-installer/locale=es_ES keyboard-configuration/layoutcode=es languagechooser/language-name=Spanish localechooser/supported-locales=es_ES.UTF-8 countrychooser/shortlist=ES --"

function Ejecuta {
    param([string]$ArgsLine)
    if ($SoloPlan) { Write-Host "  [plan]  VBoxManage $ArgsLine" -ForegroundColor Yellow }
    else           { Invoke-Expression "& `"$VBoxManage`" $ArgsLine" | Out-Null }
}

Write-Host "== Laboratorio LPI DevOps 701-200 en VirtualBox ==" -ForegroundColor Cyan
& $VBoxManage --version

# ------------------------------------------------------------------ ISO
if (-not $SoloPlan) {
    if (-not $IsoPath) { throw "Falta -IsoPath (ISO netinst de Debian 13). Ej.: D:\ISO\debian-13.2.0-amd64-netinst.iso" }
    if (-not (Test-Path $IsoPath)) { throw "No existe la ISO: $IsoPath" }
}

# ------------------------------------------------------------------ red host-only
Write-Host "`n-- Red host-only (192.168.56.1) --" -ForegroundColor Cyan

function Get-HostOnlyName {
    param([string]$Ip = '192.168.56.1')
    $bloques = ((& $VBoxManage list hostonlyifs) -join "`n") -split "(`r?`n){2,}"
    foreach ($b in $bloques) {
        if ($b -match "IPAddress:\s*$([regex]::Escape($Ip))" -and $b -match 'Name:\s*(.+)') {
            return $Matches[1].Trim()
        }
    }
    return $null
}

$HostOnlyName = Get-HostOnlyName
if ($HostOnlyName) {
    Write-Host "Ya existe ($HostOnlyName)."
} elseif ($SoloPlan) {
    $HostOnlyName = 'VirtualBox Host-Only Ethernet Adapter'
    Ejecuta "hostonlyif create"
    Ejecuta "hostonlyif ipconfig `"$HostOnlyName`" --ip 192.168.56.1 --netmask 255.255.255.0"
} else {
    Write-Host "Creando adaptador host-only…"
    $salida = (& $VBoxManage hostonlyif create) -join "`n"
    if ($salida -match "Interface '(.+)' was successfully created") {
        $HostOnlyName = $Matches[1].Trim()
    }
    if (-not $HostOnlyName) { $HostOnlyName = Get-HostOnlyName }
    if (-not $HostOnlyName) { throw "No pude determinar el adaptador host-only creado" }
    Ejecuta "hostonlyif ipconfig `"$HostOnlyName`" --ip 192.168.56.1 --netmask 255.255.255.0"
}

# ------------------------------------------------------------------ carpeta de VMs
if ($RaizVM) { Ejecuta "setproperty machinefolder `"$RaizVM`"" }

# ------------------------------------------------------------------ crear y arrancar VMs
$ListaVMs = (& $VBoxManage list vms) -join "`n"
foreach ($vm in $Vms) {
    $n = $vm.Nombre
    Write-Host "`n-- VM $n ($($vm.IP), $($vm.MB) MB, $($vm.CPU) vCPU) --" -ForegroundColor Cyan

    if ($ListaVMs -match [regex]::Escape("`"$n`"")) {
        Write-Host "AVISO: ya existe una VM '$n'. No la toco; bórrala primero si quieres recrearla." -ForegroundColor DarkYellow
        continue
    }

    $VmDir = if ($RaizVM) { Join-Path $RaizVM $n } else { Join-Path $env:USERPROFILE "VirtualBox VMs\$n" }

    # crear + registrar
    Ejecuta "createvm --name $n --register"

    # hardware
    Ejecuta ("modifyvm $n --ostype Debian_64 --memory $($vm.MB) --cpus $($vm.CPU) " +
             "--vram 16 --boot1 disk --boot2 dvd --boot3 none --boot4 none " +
             "--nictype1 virtio --nic1 nat --nictype2 virtio --nic2 hostonly $HostOnlyFlag `"$HostOnlyName`" " +
             "--usb-xhci on --clipboard-mode bidirectional $DragFlag bidirectional " +
             "--description `"LPI DevOps 701-200 - aula`"")

    # controladora SATA + disco de $DiscoGB GB
    Ejecuta "storagectl $n --name SATA --add sata --controller IntelAHCI --bootable on"
    $disco = Join-Path $VmDir "$n-disk1.vdi"
    Ejecuta "createmedium disk --filename `"$disco`" --size $($vm.DiscoGB * 1024) --variant standard"
    Ejecuta "storageattach $n --storagectl SATA --port 0 --device 0 --type hdd --medium `"$disco`""

    # unidad óptica con la ISO
    Ejecuta "storagectl $n --name IDE --add ide"
    Ejecuta "storageattach $n --storagectl IDE --port 1 --device 0 --type dvddrive --medium `"$IsoPath`""

    # instalación desatendida de Debian (preseed en español del aula)
    Ejecuta ("unattended install $n --iso=`"$IsoPath`" " +
             "--user=devops $PassFlag=$PasswordAula --full-user-name=`"devops`" " +
             "--hostname=$n.aula.lpi --time-zone=Europe/Madrid --locale=es_ES --country=ES " +
             "$TemplateArg" +
             "--extra-install-kernel-parameters=`"$KernelParams`" " +
             "--install-additions")

    # arrancar (la instalación sigue sola ~10-15 min)
    if (-not $SoloPlan) {
        & $VBoxManage startvm $n --type headless | Out-Null
        Write-Host "Instalación desatendida en marcha (headless)."
    }
}

# ------------------------------------------------------------------ post-instalación
@"

=====================================================================
 POST-INSTALACIÓN (cuando las 4 VM hayan arrancado ya desde disco):
=====================================================================
 1. En cada VM, configura la IP fija y el /etc/hosts
    -> 02-escenario-laboratorio.md, apartado 4
       (lab-gitea .56.10 / lab-contenedores .56.20 / lab-k8s .56.30 / lab-dev .56.40)

 2. Copia tu clave pública de Windows a cada VM:
    type `$env:USERPROFILE\.ssh\id_ed25519.pub | ssh devops@192.168.56.10 "mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys"

 3. Aprovisiona servicios (dentro de cada VM, como root):
    - lab-gitea:        bash provision-gitea.sh
    - lab-contenedores: bash provision-docker-podman.sh
    - lab-k8s:          bash provision-k8s.sh

 4. Verifica el aula con 06-verificacion-troubleshooting.md y toma snapshots:
    VBoxManage snapshot lab-gitea take FASE-1   (y lo mismo en las otras)

 Pasa el siguiente paso cuando TODAS hayan terminado de instalar (10-15 min/VM).
=====================================================================
"@ | Write-Host -ForegroundColor Green
