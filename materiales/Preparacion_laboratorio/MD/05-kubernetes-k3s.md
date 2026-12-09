# 05 — Kubernetes de nodo único (k3s) + Helm en `lab-k8s`

> **Documentación de apoyo didáctico elaborada por el instructor.**
> No es material oficial de Linux Professional Institute (CC BY-NC-ND 4.0 sobre el material fuente).

---

## Objetivos

- Instalar un clúster **k3s** de nodo único estable para los ejercicios de 702.2, 703.x y 704.1.
- Preparar `kubectl` también en `lab-dev` (contexto remoto contra el clúster del aula).
- Instalar **Helm** (703.3) y el dashboard + metrics-server (703.2).
- Conocer el círculo de vida del clúster: parar, arrancar, resetear.

## 1. Por qué k3s en este laboratorio

- **Binario único** (~70 MB) y arranque como servicio systemd: perfecto para VM de 4 GB.
- Incluye de serie: containerd, CoreDNS, Flannel (CNI), Traefik (ingress), metrics-server, servicelb.
- Certificado **CNCF conformant**: el comportamiento es idéntico a Kubernetes upstream para todo
  lo que exige el temario 701-200.

## 2. Instalación paso a paso

### 2.1 Instalar k3s

```bash
# en lab-k8s
curl -sfL https://get.k3s.io | sh -s - server \
  --write-kubeconfig-mode 644 \
  --tls-san 192.168.56.30 \
  --tls-san lab-k8s \
  --disable traefik          # opcional: usaremos ingress NGINX en el aula para 703.2

# comprobación
sudo k3s kubectl get nodes -o wide
# NAME     STATUS   ROLES                  AGE   VERSION
# lab-k8s  Ready    control-plane,master   30s   v1.3x.x+k3s1
```

> Si vas a usar Traefik (que viene por defecto), quita `--disable traefik`. En el aula lo
> desactivamos para instalar `ingress-nginx` con Helm, como en producción.

### 2.2 kubectl cómodo para el usuario `devops`

```bash
mkdir -p ~/.kube
sudo cp /etc/rancher/k3s/k3s.yaml ~/.kube/config
sudo chown devops:devops ~/.kube/config
echo 'export KUBECONFIG=~/.kube/config' >> ~/.bashrc && source ~/.bashrc
kubectl get nodes && kubectl get pods -A
```

### 2.3 Componentes incluidos a revisar (703.1)

```bash
kubectl get ns                          # kube-system, kube-public, kube-node-lease, default
kubectl get pods -n kube-system        # coredns, local-path-provisioner, metrics-server, svclb…
kubectl get storageclass               # local-path ( aprovisionamiento dinámico listo)
```

## 3. Helm (703.3)

```bash
curl -fsSL https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash
helm version
helm repo add ingress-nginx https://kubernetes.github.io/ingress-nginx
helm repo update
helm install ingress ingress-nginx/ingress-nginx \
  --namespace ingress-nginx --create-namespace
kubectl get pods -n ingress-nginx
```

## 4. Dashboard y acceso (703.2)

> El proyecto **Kubernetes Dashboard está retirado** y su repositorio Helm
> (`https://kubernetes.github.io/dashboard/`) devuelve **404**. Se instala con los manifiestos
> oficiales v2.7.0, que siguen disponibles. Alternativa mantenida: **Headlamp**
> (`https://kubernetes-sigs.github.io/headlamp/`).

```bash
kubectl apply -f https://raw.githubusercontent.com/kubernetes/dashboard/v2.7.0/aio/deploy/recommended.yaml

kubectl -n kubernetes-dashboard create serviceaccount admin-user
kubectl -n kubernetes-dashboard create clusterrolebinding admin-user \
  --clusterrole=cluster-admin --serviceaccount=kubernetes-dashboard:admin-user
kubectl -n kubernetes-dashboard create token admin-user     # token de acceso (pégalo en el login)
kubectl -n kubernetes-dashboard port-forward --address 0.0.0.0 svc/kubernetes-dashboard 8443:443
```

Desde Windows: `https://192.168.56.30:8443` (acepta el certificado autofirmado; pega el token).

## 5. kubectl desde `lab-dev` (contexto del aula)

```bash
# en lab-dev
curl -LO "https://dl.k8s.io/release/$(curl -Ls https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
sudo install kubectl /usr/local/bin/kubectl

# copia la config del clúster, sustituyendo 127.0.0.1 por la IP del nodo
scp devops@lab-k8s:/home/devops/.kube/config ~/.kube/config 2>/dev/null || mkdir -p ~/.kube
sed -i 's/127.0.0.1/192.168.56.30/' ~/.kube/config
kubectl get nodes -o wide      # desde lab-dev ya ves el clúster
```

> Si aparece `x509: certificate is valid for 10.0.2.15, ... not 192.168.56.30`, el certificado del
> API no incluye la IP host-only. Añade en `lab-k8s`:
>
> ```yaml
> # /etc/rancher/k3s/config.yaml
> tls-san:
>   - 192.168.56.30
>   - lab-k8s
> ```
>
> y reinicia: `sudo systemctl restart k3s`.

## 6. Precarga y limpieza para el Tema 703

El clúster debe quedar **instalado y con los addons listos**, pero **sin cargas de prácticas**. Igual
que en 702: las imágenes y los addons ocupan disco y poca RAM; los Pods de aplicación sobran.

```bash
# En lab-k8s, como devops:
bash scripts/preparar-703.sh

# Solo limpiar restos:
bash scripts/preparar-703.sh --solo-limpieza

# Sin volver a descargar imágenes:
bash scripts/preparar-703.sh --no-pull
```

El script:

1. comprueba nodo, `ingressclass` y el Deployment de ingress-nginx;
2. elimina los namespaces `aula`, `datos` y `demo` (con sus Pods, Services, PVCs y Secrets);
3. desinstala releases de Helm de prácticas (conserva la del ingress);
4. borra PVs en estado `Released`;
5. precarga en containerd `nginx:1.27-alpine`, `nginx:1.29-alpine` y `busybox:1.36`;
6. refresca el índice del repo `ingress-nginx`.

| Elemento | ¿Dejarlo? | Coste |
|---|---|---|
| k3s + CoreDNS + CNI + metrics-server | **Sí** | ~500 MB RAM en reposo |
| ingress-nginx (clase `nginx`) | **Sí** | ~100 MB RAM |
| Helm 3 + repo cacheado | **Sí** | disco mínimo |
| `local-path` | **Sí** | sin coste en reposo |
| Imágenes base en containerd | **Sí** | ~0,5-1 GB de disco |
| Namespaces/Deployments/PVCs/releases | **No** | contaminan el estado y esconden errores |

Con esto, snapshot **`FASE-2`**. En un host de 12 GB, `lab-k8s` puede quedarse en 3 GB si no se
levantan a la vez `lab-gitea` y `lab-contenedores`.

## 7. Ciclo de vida del clúster

```bash
sudo systemctl stop k3s        # parar
sudo systemctl start k3s       # arrancar
sudo k3s-uninstall.sh          # reset total (para repetir instalación limpia)
sudo k3s-killall.sh            # parar y limpiar contenedores sin desinstalar
```

Logs y diagnóstico:

```bash
sudo journalctl -u k3s -f
sudo k3s kubectl get events -A --sort-by=.metadata.creationTimestamp | tail -20
```

## 8. Observabilidad del aula (704.x) — cuándo se instala

**No se instala en la preparación del aula.** Cada práctica de 704.x levanta su propio stack con
Docker Compose en `lab-contenedores`; los scripts de aprovisionamiento no instalan Prometheus ni
Grafana a propósito:

- **704.2** — Prometheus + node_exporter + Grafana en `~/proyectos/prom-aula`.
- **704.3** — Loki + Promtail + Grafana + nginx + logger en `~/proyectos/logs-aula`.
- **704.4** — Grafana Tempo + Grafana + demo OTel en `~/proyectos/trazas-aula`.

Las tres prácticas publican Grafana en el puerto **3000**: hay que parar el stack anterior
(`docker compose down`) antes de levantar el siguiente.

> **Alternativa opcional** (no usada en las prácticas): desplegar Prometheus y Grafana en el
> clúster con Helm (`prometheus-community/kube-prometheus-stack`), si se quiere practicar el
> despliegue de observabilidad sobre Kubernetes.

## 9. Verificación

| Prueba | Comando | Esperado |
|---|---|---|
| Nodo Ready | `kubectl get nodes` | `lab-k8s Ready` |
| Pods de sistema | `kubectl get pods -n kube-system` | coreDNS, metrics-server Running |
| Helm | `helm list -A` | releases `ingress` (y `dashboard`) |
| API remota | desde lab-dev: `kubectl get nodes` | nodo visible |
| Persistence | `sudo reboot` → `kubectl get nodes` | Ready tras arrancar |
| Carga de prueba | `kubectl run net --image=nginx && kubectl get pod net` | Running |

---

**Siguiente paso:** snapshot **`FASE-1`** y [06-verificacion-troubleshooting.md](06-verificacion-troubleshooting.md).
