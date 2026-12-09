---
tipo: tema
titulo: Kubernetes
codigo: 703
tema: LPI DevOps Tools Engineer — Tema 703 de 704
areas: 703.1 Arquitectura y uso de Kubernetes (peso 4, dos lecciones); 703.2 Operaciones básicas (peso 7, tres lecciones); 703.3 Gestión de paquetes (peso 2)
salida: Tema_703_Kubernetes.pdf
---

<p align="center">
  <img src="../../../presentacion/img/tema-703-kubernetes.png" alt="Tema 703 — Kubernetes" width="100%">
</p>

## Qué cubre este tema

El Tema 703 aborda el **orquestador de referencia**: Kubernetes. Se estudia de dentro hacia fuera —
componentes del clúster y `kubectl` (703.1), los objetos que declaran el estado deseado (703.2) y el
empaquetado con Helm (703.3). Es el tema con la **sección individual de mayor peso del examen**
(703.2, peso 7): el manejo declarativo de Pods, Deployments, Services, Ingress y PVCs decide la nota.

## Mapa de secciones

| Sección | Título | Peso | Laboratorio |
|---|---|---|---|
| 703.1.1 | Arquitectura de Kubernetes | 4 | `lab-k8s` — k3s |
| 703.1.2 | kubectl: consultar y gestionar recursos | 4 | kubectl desde `lab-dev` |
| 703.2.1 | Pods, Deployments y configuración | 7 | YAML + ConfigMap/Secret |
| 703.2.2 | Services e Ingress | 7 | ClusterIP/NodePort/Ingress |
| 703.2.3 | Almacenamiento y otros controladores | 7 | PVC + StatefulSet/Job |
| 703.3 | Gestión de paquetes con Helm | 2 | Helm 3 + Kustomize |

**Peso total del tema: 13/60 preguntas.** El peso de 703.1 (4) y 703.2 (7) se reparte entre sus
lecciones: no se suma dos veces. El clúster del aula es **k3s** (nodo único, CNCF conforme): mismo
API y comportamiento que cualquier Kubernetes «grande» para todo lo que pide el temario.

## Cómo se conectan las secciones

```
   703.1.1 Arquitectura: control plane, nodos, addons
      │  entiendo quién decide y quién ejecuta
      ▼
   703.1.2 kubectl: kubeconfig, get/describe/apply/exec
      │  sé hablar con la API
      ▼
   703.2.1 Pod → Deployment → ConfigMap/Secret
      │  declaro cargas de trabajo sin estado
      ▼
   703.2.2 Service → Ingress
      │  las expongo dentro y fuera
      ▼
   703.2.3 PV/PVC + StatefulSet/DaemonSet/Job/CronJob
      │  añado estado y tareas
      ▼
   703.3 Helm/Kustomize: empaquetar y versionar todo lo anterior
```

Los manifiestos escritos a mano en 703.2 son exactamente lo que los charts de 703.3 **generan con
plantillas** — y lo que las herramientas GitOps (Flux/Argo) sincronizan automáticamente.

## Ideas de examen imprescindibles

1. Componentes: API server, etcd, scheduler, controller-manager; kubelet y kube-proxy en los nodos.
2. `~/.kube/config`: clusters, contexts, users; cambiar de contexto y namespace con `kubectl config`.
3. Imperativo vs declarativo: `create/run` para pruebas, `apply` como estándar.
4. Pod: unidad mínima; Deployment: réplicas + rolling update + `rollout undo` + `scale`.
5. Service: ClusterIP/NodePort/LoadBalancer; DNS interno (`svc.namespace`); Ingress con host/path.
6. Almacenamiento: PV/PVC/StorageClass; StatefulSet, DaemonSet, Job/CronJob.
7. Helm: chart/release/values, `install/upgrade/rollback/uninstall`; Kustomize como alternativa.

## Laboratorio: estado de la VM y precarga

El clúster **k3s** vive en `lab-k8s` (`192.168.56.30`, doc 05 de `00-preparacionEntorno`), con
ingress-nginx y Helm instalados. `kubectl` funciona dentro de la VM y desde `lab-dev`.

**¿Qué dejar hecho?** Igual que en 702: **plataforma instalada y addons listos, pero sin cargas de
prácticas**. En concreto:

- **Sí**: k3s activo, ingress-nginx (clase `nginx`), Helm 3, `local-path` y metrics-server.
- **Sí**: imágenes base precargadas en containerd (`nginx:1.27-alpine`, `nginx:1.29-alpine`,
  `busybox:1.36`), y el repo de Helm `ingress-nginx` cacheado.
- **No**: namespaces `aula`/`datos`, Deployments, Services, Ingress, PVCs, Jobs, releases de Helm ni
  CronJobs de prácticas. Un PVC `Bound` o una release antigua cambian el estado de partida y
  esconden errores.

Coste: el clúster en reposo ronda **500 MB de RAM**; ingress-nginx añade ~100 MB. Las imágenes
precargadas ocupan **~0,5-1 GB** de disco del nodo. No dejes Pods de aplicación arrancados: el
clúster debe estar sano, no ocupado.

Precarga en el nodo (containerd de k3s):

```bash
sudo k3s ctr images pull docker.io/library/nginx:1.27-alpine
sudo k3s ctr images pull docker.io/library/nginx:1.29-alpine
sudo k3s ctr images pull docker.io/library/busybox:1.36
```

El script **`00-preparacionEntorno/scripts/preparar-703.sh`** comprueba addons, precarga imágenes,
limpia namespaces/releases/PVCs de prácticas y deja el clúster listo para el snapshot `FASE-2`.
