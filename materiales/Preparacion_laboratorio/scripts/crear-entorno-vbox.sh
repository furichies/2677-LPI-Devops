#!/usr/bin/env bash
# Crea el laboratorio LPI DevOps 701-200 en VirtualBox desde un host Debian 13.
#
# Equivalente a crear-entorno-vbox.ps1 (Windows): crea las 4 VM Debian 13 con
# VBoxManage, lanza la instalación desatendida (usuario devops) y las arranca
# en modo headless. Después hay que fijar IPs, copiar la clave SSH y ejecutar
# los provision-*.sh dentro de cada VM.
#
# Uso:
#   ./crear-entorno-vbox.sh -i ~/ISO/debian-13.2.0-amd64-netinst.iso
#   ./crear-entorno-vbox.sh -i ... -p 'MiClave!' -r /srv/vms
#   ./crear-entorno-vbox.sh --plan          # solo muestra lo que haría
#   ./crear-entorno-vbox.sh --recreate      # borra las VM del aula y las recrea
#
# Requisitos: VirtualBox 7.x, usuario en el grupo vboxusers y VT-x/AMD-V activo.
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
PRESEED="$SCRIPT_DIR/preseed/debian_preseed_es.cfg"
# Parámetros de arranque del instalador: imprescindibles los de preseed
# (auto=true preseed/file=...); si se pasan solo los de idioma, VBoxManage
# reemplaza la cadena completa y la instalación deja de ser desatendida.
KERNEL_PARAMS="auto=true preseed/file=/cdrom/preseed.cfg priority=critical quiet splash noprompt noshell automatic-ubiquity debian-installer/locale=es_ES keyboard-configuration/layoutcode=es languagechooser/language-name=Spanish localechooser/supported-locales=es_ES.UTF-8 countrychooser/shortlist=ES --"

ISO=""
RAIZ_VM="${HOME}/VirtualBox VMs"
PASSWORD="${PASSWORD_AULA:-Aula2026!}"
PLAN=0
RECREATE=0

VMS=(
  "lab-gitea|192.168.56.10|1536|1|20"
  "lab-contenedores|192.168.56.20|3072|2|25"
  "lab-k8s|192.168.56.30|4096|2|25"
  "lab-dev|192.168.56.40|1536|1|20"
)

uso() {
  sed -n '2,18p' "$0" | sed 's/^# \{0,1\}//'
  exit 0
}

die() { echo "ERROR: $*" >&2; exit 1; }
aviso() { echo "AVISO: $*" >&2; }

while [ $# -gt 0 ]; do
  case "$1" in
    -i|--iso)      ISO="${2:?falta la ruta de la ISO}"; shift 2 ;;
    -r|--raiz)     RAIZ_VM="${2:?falta la carpeta de VM}"; shift 2 ;;
    -p|--password) PASSWORD="${2:?falta la contraseña}"; shift 2 ;;
    -n|--plan|--dry-run) PLAN=1; shift ;;
    --recreate)    RECREATE=1; shift ;;
    -h|--help)     uso ;;
    *) die "opción desconocida: $1 (usa --help)" ;;
  esac
done

VBOXMANAGE="$(command -v VBoxManage || true)"
[ -n "$VBOXMANAGE" ] || die "no encuentro VBoxManage; instala VirtualBox 7.x"
[ -f "$PRESEED" ] || die "no encuentro la plantilla preseed en español: $PRESEED"

if [ "$PLAN" -eq 0 ]; then
  [ -n "$ISO" ] || die "falta -i/--iso con la ISO netinst de Debian 13"
  [ -f "$ISO" ] || die "no existe la ISO: $ISO"
else
  ISO="${ISO:-<ISO-debian-13-netinst.iso>}"
fi

if ! id -nG | grep -qw vboxusers; then
  aviso "tu usuario no está en el grupo vboxusers; puede fallar el acceso a /dev/vboxdrv"
fi
if ! grep -qE '(vmx|svm)' /proc/cpuinfo; then
  aviso "no detecto VT-x/AMD-V en /proc/cpuinfo; VirtualBox necesitará virtualización por hardware"
fi
if lsmod 2>/dev/null | grep -qE '^kvm(_intel|_amd)?[[:space:]]'; then
  if [ "$PLAN" -eq 0 ]; then
    die "KVM está cargado y VirtualBox no puede arrancar VM (VMX root mode).
     Descárgalo y vuelve a ejecutar:
       sudo modprobe -r kvm_intel kvm     # Intel
       sudo modprobe -r kvm_amd kvm       # AMD"
  else
    aviso "KVM está cargado: VirtualBox no podrá arrancar las VM hasta descargarlo."
  fi
fi

# VirtualBox renombró opciones entre 7.0 y 7.2: detectamos las disponibles.
AYUDA_MODIFY="$("$VBOXMANAGE" modifyvm --help 2>&1 || true)"
if printf '%s' "$AYUDA_MODIFY" | grep -q -- '--drag-and-drop'; then
  DRAG_OPTS=(--drag-and-drop bidirectional)
else
  DRAG_OPTS=(--draganddrop bidirectional)
fi
AYUDA_UNATT="$("$VBOXMANAGE" unattended install --help 2>&1 || true)"
if printf '%s' "$AYUDA_UNATT" | grep -q -- '--user-password'; then
  PASS_FLAG="--user-password"
else
  PASS_FLAG="--password"
fi
if printf '%s' "$AYUDA_MODIFY" | grep -q -- '--host-only-adapterN'; then
  HOSTONLY_FLAG="--host-only-adapter2"
else
  HOSTONLY_FLAG="--hostonlyadapter2"
fi

echo "== Laboratorio LPI DevOps 701-200 en VirtualBox =="
"$VBOXMANAGE" --version
[ "$PLAN" -eq 1 ] && echo "MODO PLAN: no se ejecuta nada, solo se muestran los comandos."

run() {
  if [ "$PLAN" -eq 1 ]; then
    printf '  [plan] VBoxManage'
    printf ' %q' "$@"
    printf '\n'
  else
    "$VBOXMANAGE" "$@"
  fi
}

# Si algo falla a mitad de una VM, no dejar una máquina parcial registrada.
VM_ACTUAL=""
limpieza() {
  local rc=$?
  if [ -n "$VM_ACTUAL" ]; then
    echo "ERROR: fallo al preparar $VM_ACTUAL; elimino la VM parcial." >&2
    if "$VBOXMANAGE" unregistervm "$VM_ACTUAL" --delete >/dev/null 2>&1; then
      rm -rf "$RAIZ_VM/$VM_ACTUAL" 2>/dev/null || true
    fi
  fi
  exit "$rc"
}
trap limpieza ERR INT TERM

# ------------------------------------------------------------------ red host-only
echo
echo "-- Red host-only (192.168.56.1/24) --"
HOSTONLY_IF=""
if "$VBOXMANAGE" list hostonlyifs | grep -qE '^IPAddress:[[:space:]]*192\.168\.56\.1$'; then
  HOSTONLY_IF="$("$VBOXMANAGE" list hostonlyifs | awk '
    /^Name:/ { nombre = $2 }
    /^IPAddress:[[:space:]]*192\.168\.56\.1$/ { print nombre; exit }')"
  echo "Ya existe una interfaz host-only con 192.168.56.1 (${HOSTONLY_IF:-?})."
elif [ "$PLAN" -eq 1 ]; then
  HOSTONLY_IF="vboxnet0"
  echo "  [plan] VBoxManage hostonlyif create"
  echo "  [plan] VBoxManage hostonlyif ipconfig vboxnet0 --ip 192.168.56.1 --netmask 255.255.255.0"
else
  salida="$("$VBOXMANAGE" hostonlyif create)"
  iface="$(printf '%s\n' "$salida" | sed -n "s/.*Interface '\([^']*\)' was successfully created.*/\1/p")"
  [ -n "$iface" ] || die "no pude identificar la interfaz host-only creada"
  "$VBOXMANAGE" hostonlyif ipconfig "$iface" --ip 192.168.56.1 --netmask 255.255.255.0
  HOSTONLY_IF="$iface"
  echo "Creada $HOSTONLY_IF (192.168.56.1)."
fi
[ -n "$HOSTONLY_IF" ] || die "no pude determinar la interfaz host-only"
if [ "$PLAN" -eq 0 ] && command -v ip >/dev/null 2>&1; then
  if ip link show "$HOSTONLY_IF" 2>/dev/null | grep -q 'state DOWN'; then
    aviso "la interfaz $HOSTONLY_IF está DOWN; si el host no ve las VM: sudo ip link set $HOSTONLY_IF up"
  fi
fi

# ------------------------------------------------------------------ carpeta de VM
if [ "$PLAN" -eq 0 ]; then
  mkdir -p "$RAIZ_VM"
fi

# ------------------------------------------------------------------ crear y arrancar
for fila in "${VMS[@]}"; do
  IFS='|' read -r n ip mb cpu disco <<<"$fila"
  echo
  echo "-- VM $n ($ip, ${mb} MB, ${cpu} vCPU, ${disco} GB) --"

  if "$VBOXMANAGE" list vms | grep -q "\"$n\""; then
    if [ "$RECREATE" -eq 1 ]; then
      if [ "$PLAN" -eq 1 ]; then
        echo "  [plan] VBoxManage controlvm $n poweroff ; unregistervm $n --delete"
      else
        "$VBOXMANAGE" controlvm "$n" poweroff >/dev/null 2>&1 || true
        "$VBOXMANAGE" unregistervm "$n" --delete >/dev/null
        rm -rf "$RAIZ_VM/$n" 2>/dev/null || true
        echo "VM $n anterior eliminada."
      fi
    else
      aviso "ya existe una VM '$n'; no la toco. Usa --recreate para rehacerla."
      continue
    fi
  fi

  [ "$PLAN" -eq 0 ] && VM_ACTUAL="$n"
  run createvm --name "$n" --basefolder "$RAIZ_VM" --register

  run modifyvm "$n" --ostype Debian_64 --memory "$mb" --cpus "$cpu" \
    --vram 16 --boot1 disk --boot2 dvd --boot3 none --boot4 none \
    --nictype1 virtio --nic1 nat --nictype2 virtio --nic2 hostonly \
    "$HOSTONLY_FLAG" "$HOSTONLY_IF" \
    --usb-xhci on --clipboard-mode bidirectional "${DRAG_OPTS[@]}" \
    --description "LPI DevOps 701-200 - aula"

  run storagectl "$n" --name SATA --add sata --controller IntelAHCI --bootable on
  disco_vdi="$RAIZ_VM/$n/$n-disk1.vdi"
  run createmedium disk --filename "$disco_vdi" --size $((disco * 1024)) --variant standard
  run storageattach "$n" --storagectl SATA --port 0 --device 0 --type hdd --medium "$disco_vdi"

  run storagectl "$n" --name IDE --add ide
  run storageattach "$n" --storagectl IDE --port 1 --device 0 --type dvddrive --medium "$ISO"

  run unattended install "$n" --iso="$ISO" --user=devops "$PASS_FLAG=$PASSWORD" \
    --full-user-name=devops --hostname="$n.aula.lpi" --time-zone=Europe/Madrid \
    --locale=es_ES --country=ES --script-template "$PRESEED" \
    --extra-install-kernel-parameters "$KERNEL_PARAMS" \
    --install-additions

  if [ "$PLAN" -eq 0 ]; then
    "$VBOXMANAGE" startvm "$n" --type headless >/dev/null
    echo "Instalación desatendida en marcha (headless)."
    VM_ACTUAL=""
  fi
done

cat <<'EOF'

=====================================================================
 POST-INSTALACIÓN (cuando las 4 VM hayan arrancado ya desde disco):
=====================================================================
 1. En cada VM, fija la IP y el /etc/hosts
    -> 02-escenario-laboratorio.md, apartado 4
       lab-gitea .56.10 / lab-contenedores .56.20 / lab-k8s .56.30 / lab-dev .56.40

 2. Copia tu clave pública desde Debian:
    ssh-keygen -t ed25519 -N '' -f ~/.ssh/id_ed25519   # si aún no la tienes
    ssh-copy-id devops@192.168.56.10                   # y .20 / .30 / .40

 3. Aprovisiona servicios (dentro de cada VM, como root):
    - lab-gitea:        sudo bash provision-gitea.sh
    - lab-contenedores: sudo bash provision-docker-podman.sh
    - lab-k8s:          sudo bash provision-k8s.sh

 4. Verifica el aula con 06-verificacion-troubleshooting.md y toma snapshots:
    VBoxManage snapshot lab-gitea take FASE-1         # y las otras tres

 Espera a que TODAS terminen de instalar (10-15 min/VM).
=====================================================================
EOF
