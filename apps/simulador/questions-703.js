// Banco de preguntas — Tema 703 (Kubernetes) · LPI DevOps Tools Engineer 701-200
// 60 preguntas: 703.1 x18, 703.2 x32, 703.3 x10 · Fecha: 2026-12-01

window.questions_703 = [
  {
    id: 703001,
    question: "¿Qué componente del plano de control constituye la única puerta de entrada a la API de Kubernetes: autentica las peticiones, las valida y las persiste?",
    options: [
      "kube-scheduler, que además valida los objetos contra el esquema de la API",
      "kube-apiserver",
      "kube-controller-manager, que expone el endpoint HTTPS del clúster",
      "etcd, que atiende directamente las peticiones de kubectl"
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "kube-apiserver centraliza autenticación, autorización, validación y persistencia; etcd solo recibe escrituras suyas. El scheduler asigna Pods y el controller-manager ejecuta los bucles de reconciliación, pero ninguno atiende la API.",
    exam: "703",
    topic: "703.1",
    lang: "es"
  },
  {
    id: 703002,
    question: "¿Qué componente almacena el estado deseado y el estado real del clúster como base de datos clave-valor distribuida?",
    options: [
      "kube-proxy",
      "El runtime CRI de cada nodo",
      "kube-scheduler",
      "etcd"
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "etcd es el almacén clave-valor del plano de control y la fuente de verdad del clúster. kube-proxy solo programa reglas de red y el runtime CRI se limita a crear contenedores.",
    exam: "703",
    topic: "703.1",
    lang: "es"
  },
  {
    id: 703003,
    question: "Un Pod acaba de crearse y sigue en estado Pending porque aún no tiene nodo asignado. ¿Qué componente elige el nodo adecuado según recursos y restricciones?",
    options: [
      "El kubelet del nodo maestro",
      "kube-proxy",
      "El controlador de ReplicaSet",
      "kube-scheduler"
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "kube-scheduler observa los Pods sin nodo y los asigna al nodo que cumple recursos, taints y afinidades. El kubelet solo actúa sobre los Pods ya asignados a su nodo.",
    exam: "703",
    topic: "703.1",
    lang: "es"
  },
  {
    id: 703004,
    question: "¿Qué componente ejecuta los controladores que reconcilian continuamente el estado real con el deseado, por ejemplo manteniendo el número de réplicas de un Deployment?",
    options: [
      "kube-apiserver",
      "etcd",
      "kube-controller-manager",
      "containerd"
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "kube-controller-manager agrupa los controladores del bucle de reconciliación (Deployment, ReplicaSet, nodos, endpoints…). containerd es el runtime que crea contenedores, no quien reconcilia objetos.",
    exam: "703",
    topic: "703.1",
    lang: "es"
  },
  {
    id: 703005,
    question: "¿Qué agente se ejecuta en cada nodo de trabajo, recibe de la API los Pods asignados a ese nodo, arranca sus contenedores y ejecuta las sondas?",
    options: [
      "kube-proxy",
      "kube-scheduler",
      "cloud-controller-manager",
      "kubelet"
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "El kubelet es el agente del nodo: habla con el apiserver, pide al runtime CRI que cree los contenedores y ejecuta liveness/readiness. kube-proxy se ocupa solo de las reglas de red de los Services.",
    exam: "703",
    topic: "703.1",
    lang: "es"
  },
  {
    id: 703006,
    question: "¿Qué componente del nodo programa las reglas de iptables o IPVS que hacen que la IP virtual de un Service llegue a los Pods correctos?",
    options: [
      "El kubelet",
      "coredns",
      "El runtime CRI",
      "kube-proxy"
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "kube-proxy traduce los Services a reglas de red del nodo. coredns solo resuelve nombres y el runtime CRI solo ejecuta contenedores.",
    exam: "703",
    topic: "703.1",
    lang: "es"
  },
  {
    id: 703007,
    question: "¿En qué rango de puertos publica un Service de tipo NodePort su puerto en cada nodo?",
    options: [
      "1-1023",
      "1024-29999",
      "30000-32767",
      "49152-65535"
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "El rango por defecto de NodePort es 30000-32767 (configurable con --service-node-port-range en el apiserver). Los puertos por debajo de 1024 son privilegiados y 49152-65535 es el rango efímero del sistema.",
    exam: "703",
    topic: "703.1",
    lang: "es"
  },
  {
    id: 703008,
    question: "¿En qué puerto escucha por defecto el kube-apiserver, el que aparece en el campo server del kubeconfig?",
    options: [
      "6443",
      "2379",
      "10250",
      "8080"
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "El apiserver usa 6443 para HTTPS. 2379 es etcd, 10250 la API del kubelet y 8080 era el antiguo puerto HTTP sin cifrar, ya retirado.",
    exam: "703",
    topic: "703.1",
    lang: "es"
  },
  {
    id: 703009,
    question: "En un kubeconfig, ¿qué tres elementos combina un contexto?",
    options: [
      "Un clúster, un usuario y un namespace por defecto",
      "Un clúster, un certificado de CA y una StorageClass",
      "Un usuario, un token y un Ingress",
      "Un servidor, un puerto y una imagen de contenedor"
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "Un contexto referencia una entrada de clusters, otra de users y, opcionalmente, un namespace por defecto. Con kubeconfig solo hay tres bloques: clusters, users y contexts.",
    exam: "703",
    topic: "703.1",
    lang: "es"
  },
  {
    id: 703010,
    question: "¿Qué comando muestra únicamente el nombre del contexto activo de kubectl?",
    options: [
      "kubectl config view",
      "kubectl config current-context",
      "kubectl config get-contexts",
      "kubectl cluster-info"
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "current-context imprime solo el nombre activo. get-contexts lista todos marcando el activo con un asterisco, view vuelca la configuración fusionada y cluster-info muestra los endpoints de la API.",
    exam: "703",
    topic: "703.1",
    lang: "es"
  },
  {
    id: 703011,
    question: "La variable KUBECONFIG contiene varias rutas separadas por dos puntos. ¿Cómo las interpreta kubectl?",
    options: [
      "Usa solo la primera ruta y descarta el resto",
      "Exige que todos los ficheros sean idénticos o falla con error",
      "Genera un error, porque KUBECONFIG solo admite una única ruta",
      "Fusiona los ficheros en una configuración efectiva; si una entrada se repite, prevalece la del primer fichero"
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "kubectl construye una configuración efectiva fusionando la lista de KUBECONFIG; ante claves duplicadas gana la primera aparición. Es la base para alternar clústeres sin sobrescribir ~/.kube/config.",
    exam: "703",
    topic: "703.1",
    lang: "es"
  },
  {
    id: 703012,
    question: "Para conectar kubectl con un clúster ya existente necesitas los datos de conexión. ¿Qué dos elementos son imprescindibles en la entrada del clúster del kubeconfig? (Elige dos.)",
    options: [
      "La URL del kube-apiserver, por ejemplo https://192.168.56.30:6443",
      "La dirección de etcd para leer el estado del clúster",
      "La CA con la que verificar el certificado del servidor",
      "El nombre del controlador Ingress instalado en el clúster"
    ],
    correct: [0, 2],
    type: "multiple",
    answer_text: null,
    explanation: "El bloque cluster necesita el server y la forma de validar su certificado (certificate-authority o certificate-authority-data). etcd nunca se expone al cliente y el controlador Ingress es irrelevante para autenticarse.",
    exam: "703",
    topic: "703.1",
    lang: "es"
  },
  {
    id: 703013,
    question: "¿Qué dos afirmaciones describen correctamente el uso imperativo frente al declarativo de kubectl? (Elige dos.)",
    options: [
      "kubectl apply -f toma el estado deseado de un YAML que puede versionarse en Git",
      "kubectl run deja un rastro reproducible del despliegue en el repositorio",
      "kubectl delete -f elimina los recursos descritos en ese mismo fichero",
      "kubectl apply escribe directamente en etcd sin pasar por la API"
    ],
    correct: [0, 2],
    type: "multiple",
    answer_text: null,
    explanation: "apply y delete -f trabajan sobre manifiestos versionables y reproducibles. kubectl run es una orden puntual sin rastro en Git, y ningún cliente legítimo escribe en etcd saltándose el apiserver.",
    exam: "703",
    topic: "703.1",
    lang: "es"
  },
  {
    id: 703014,
    question: "¿Qué dos piezas definen el patrón operador en Kubernetes?",
    options: [
      "Un DaemonSet y un Service de tipo LoadBalancer",
      "Un CRD que añade un tipo nuevo a la API y un controlador que reconcilia esos objetos",
      "Un Ingress y un certificado TLS gestionado por cert-manager",
      "Un ConfigMap y un Secret montados en el mismo Pod"
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "El CRD amplía la API con un kind propio (por ejemplo PostgreSQL) y el controlador del operador aplica el conocimiento operativo: réplicas, copias de seguridad, actualizaciones. Es código de operación ejecutándose dentro del clúster.",
    exam: "703",
    topic: "703.1",
    lang: "es"
  },
  {
    id: 703015,
    question: "¿Qué añade la opción -o wide a un comando como kubectl get pods?",
    options: [
      "Muestra el manifiesto YAML completo de cada Pod",
      "Incluye los eventos del Pod, igual que describe",
      "Filtra y muestra solo los Pods en estado Running",
      "Añade columnas adicionales, como la IP del Pod y el nodo donde se ejecuta"
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "-o wide amplía la tabla con IP y nodo, muy útil para comprobar el scheduling. Los eventos requieren describe, el YAML completo se obtiene con -o yaml y el filtrado se hace con selectores o --field-selector.",
    exam: "703",
    topic: "703.1",
    lang: "es"
  },
  {
    id: 703016,
    question: "Un Pod no arranca y necesitas ver los eventos del scheduler o los fallos de descarga de la imagen. ¿Cuál es la primera orden más útil?",
    options: [
      "kubectl logs <pod> --previous",
      "kubectl describe pod <nombre>",
      "kubectl get pod <nombre> -o yaml",
      "kubectl exec -it <nombre> -- sh"
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "describe incluye la sección Events, donde aparecen ImagePullBackOff, FailedScheduling o fallos de sondas. logs exige un contenedor ya iniciado, -o yaml no muestra eventos y exec necesita el contenedor en ejecución.",
    exam: "703",
    topic: "703.1",
    lang: "es"
  },
  {
    id: 703017,
    question: "Escribe solo el comando que cambia el contexto activo de kubectl al contexto llamado aula (sin explicaciones).",
    options: [],
    correct: -1,
    type: "text",
    answer_text: "kubectl config use-context aula",
    explanation: "use-context modifica el campo current-context del kubeconfig. Con kubectl config get-contexts se comprueba cuál queda marcado con el asterisco.",
    exam: "703",
    topic: "703.1",
    lang: "es"
  },
  {
    id: 703018,
    question: "¿Qué dos afirmaciones sobre la comunicación y los puertos del clúster son correctas? (Elige dos.)",
    options: [
      "Los componentes del plano de control acceden a etcd por los puertos 2379 y 2380",
      "kubectl lee los objetos conectándose directamente a etcd",
      "El kubelet expone su API en el puerto 10250, usada para logs, exec y métricas",
      "Un Service NodePort puede publicarse en cualquier puerto libre por debajo de 1024"
    ],
    correct: [0, 2],
    type: "multiple",
    answer_text: null,
    explanation: "etcd escucha en 2379 (cliente) y 2380 (pares) y el kubelet en 10250. kubectl solo habla con el apiserver y NodePort está restringido al rango 30000-32767 por defecto.",
    exam: "703",
    topic: "703.1",
    lang: "es"
  },
  {
    id: 703019,
    question: "¿Qué comparten los contenedores de un mismo Pod y qué consecuencia tiene?",
    options: [
      "Red y volúmenes: tienen la misma IP, se comunican por localhost y sus puertos no pueden coincidir",
      "Solo el nodo, pero cada contenedor conserva su propia IP y pila de red",
      "La imagen base, que debe ser idéntica en todos los contenedores",
      "El nombre: todos los contenedores de un Pod se llaman igual"
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "El Pod comparte el espacio de red (una IP, un rango de puertos) y los volúmenes declarados. Por eso dos contenedores del mismo Pod no pueden escuchar en el mismo puerto y se hablan por localhost.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703020,
    question: "Borras un Pod creado por un Deployment. ¿Qué ocurre a continuación?",
    options: [
      "El Pod queda en Terminating hasta que alguien lo recree a mano",
      "El ReplicaSet del Deployment detecta que faltan réplicas y crea un Pod nuevo",
      "El Deployment se elimina porque ha perdido un Pod",
      "El Pod se repara in situ y conserva su IP"
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "El bucle de reconciliación compara réplicas deseadas y reales: el ReplicaSet crea un Pod nuevo, con otra IP y otro nombre. Los Pods no se reparan, se reemplazan.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703021,
    question: "¿Qué cuatro claves de nivel superior estructuran un manifiesto de Kubernetes?",
    options: [
      "name, image, ports y replicas",
      "apiVersion, namespace, labels y containers",
      "apiVersion, kind, metadata y spec",
      "kind, selector, template y status"
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "apiVersion fija grupo y versión de la API, kind el tipo de recurso, metadata el nombre/namespace/etiquetas y spec el estado deseado. status lo escribe el controlador, no el usuario.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703022,
    question: "Al aplicar este manifiesto la API lo rechaza:\n\napiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: web\nspec:\n  replicas: 2\n  selector:\n    matchLabels:\n      app: web\n  template:\n    metadata:\n      labels:\n        app: web-front\n    spec:\n      containers:\n      - name: nginx\n        image: nginx:1.27-alpine\n\n¿Cuál es la causa más probable?",
    options: [
      "El Deployment no admite la imagen nginx:1.27-alpine",
      "Falta la clave apiVersion en el manifiesto",
      "Las etiquetas de la plantilla (app: web-front) no coinciden con el selector (app: web)",
      "El campo replicas debe declararse dentro de template"
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "spec.selector.matchLabels debe coincidir con spec.template.metadata.labels; si no, la validación devuelve 'selector does not match template labels'. apiVersion está presente y replicas va en spec, no en template.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703023,
    question: "¿Qué papel desempeña el ReplicaSet en un Deployment?",
    options: [
      "Mantiene el número deseado de réplicas y cada cambio de plantilla genera un ReplicaSet nuevo que representa una revisión",
      "Almacena el estado del Deployment en etcd en lugar del apiserver",
      "Publica el Deployment fuera del clúster mediante un NodePort",
      "Ejecuta las sondas de salud de los contenedores del Deployment"
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "El Deployment delega el conteo en un ReplicaSet por revisión; al cambiar la plantilla crea otro RS y hace rolling update entre ambos. Las sondas las ejecuta el kubelet y la exposición es cosa de los Services.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703024,
    question: "Durante un rolling update, ¿qué controlan exactamente maxSurge y maxUnavailable?",
    options: [
      "maxSurge: Pods que pueden existir por encima de las réplicas deseadas; maxUnavailable: Pods que pueden faltar",
      "maxSurge: segundos de espera entre Pods; maxUnavailable: reintentos permitidos",
      "maxSurge: réplicas que conserva el ReplicaSet antiguo; maxUnavailable: réplicas del nuevo",
      "maxSurge: porcentaje de CPU extra; maxUnavailable: memoria reservada"
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "Ambos admiten número o porcentaje y son la garantía de disponibilidad: maxSurge permite crear Pods extra y maxUnavailable cuántos pueden estar caídos a la vez. Con 25 %/25 % el despliegue mantiene al menos el 75 % de las réplicas disponibles.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703025,
    question: "Tras un kubectl set image, el Deployment ha quedado con una imagen defectuosa. ¿Qué comando vuelve a la revisión anterior?",
    options: [
      "kubectl rollback deployment/web",
      "kubectl rollout undo deployment/web",
      "kubectl revert deployment/web",
      "kubectl delete deployment/web --previous"
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "rollout undo restaura la plantilla de la revisión previa (o la indicada con --to-revision). kubectl no tiene subcomandos rollback ni revert, y delete eliminaría el Deployment completo.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703026,
    question: "¿Qué dos afirmaciones sobre los comandos de rollout de un Deployment son correctas? (Elige dos.)",
    options: [
      "kubectl rollout status sigue el progreso de la actualización hasta completarse o fallar",
      "kubectl rollout history lista las revisiones, y kubectl rollout undo --to-revision=N vuelve a una concreta",
      "kubectl rollout undo elimina el ReplicaSet antiguo y deja el Deployment sin historial",
      "kubectl rollout restart elimina el Deployment y lo recrea desde cero"
    ],
    correct: [0, 1],
    type: "multiple",
    answer_text: null,
    explanation: "status e history son las herramientas de seguimiento y auditoría, y undo --to-revision permite elegir el punto de retorno. rollout restart provoca un reinicio gradual parcheando la plantilla, no borra el Deployment.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703027,
    question: "¿Qué tipo de Service se crea si el manifiesto no indica spec.type?",
    options: [
      "NodePort",
      "LoadBalancer",
      "ClusterIP",
      "ExternalName"
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "ClusterIP es el tipo por defecto: una IP virtual interna accesible desde dentro del clúster. NodePort y LoadBalancer deben declararse explícitamente.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703028,
    question: "¿Qué dos afirmaciones sobre los tipos de Service son correctas? (Elige dos.)",
    options: [
      "ClusterIP expone el Service en una IP interna del clúster, alcanzable solo desde dentro",
      "NodePort abre un puerto del rango 30000-32767 en cada nodo para llegar al Service",
      "LoadBalancer funciona sin ninguna integración con el proveedor de nube o el entorno",
      "ClusterIP exige instalar un controlador Ingress para poder crear el Service"
    ],
    correct: [0, 1],
    type: "multiple",
    answer_text: null,
    explanation: "ClusterIP es interno y NodePort publica un puerto fijo en todos los nodos. LoadBalancer necesita alguien que proporcione la IP externa (cloud-controller-manager o ServiceLB en k3s) y ClusterIP se crea sin controlador Ingress.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703029,
    question: "¿Qué objeto permite ver las IPs de los Pods que realmente están recibiendo el tráfico de un Service?",
    options: [
      "kubectl get endpoints",
      "kubectl get ingress",
      "kubectl get nodes",
      "kubectl get pv"
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "Endpoints (o EndpointSlice) se rellena con los Pods listos que coinciden con el selector. Si aparece <none>, el selector no casa con ninguna etiqueta o los Pods no pasan readiness.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703030,
    question: "Desde otro Pod del mismo clúster, ¿qué nombre DNS resuelve un Service llamado api en el namespace prod?",
    options: [
      "api.prod",
      "api.svc.prod.local",
      "prod.api.cluster.local",
      "api.prod.svc.cluster.local"
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "coredns publica el FQDN servicio.namespace.svc.cluster.local; desde el mismo namespace basta api, y desde otro vale api.prod. El orden de los componentes importa.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703031,
    question: "¿Qué diferencia hay entre una label y una annotation?",
    options: [
      "Las labels son para las personas y las annotations las consume el scheduler",
      "Las annotations son obligatorias y las labels opcionales",
      "Las labels se usan en selectores; las annotations guardan metadatos no identificativos y no se pueden seleccionar",
      "Son intercambiables: kubectl las trata igual en los selectores"
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "Los selectores de Services, Deployments y NetworkPolicies solo operan sobre labels. Las annotations sirven para datos auxiliares (checksum, propietario, configuración del Ingress) que no identifican el objeto.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703032,
    question: "Tienes un Ingress con la regla host: aula.local, pero curl http://<IP-del-nodo>/ devuelve 404. ¿Cuál es la explicación más probable?",
    options: [
      "El Service debe ser de tipo LoadBalancer para que el Ingress funcione",
      "Falta un ConfigMap con el nombre del host",
      "La petición no envía la cabecera Host: aula.local, así que el controlador aplica el backend por defecto",
      "El Ingress solo admite rutas con pathType Exact"
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "El enrutado por host exige la cabecera Host: hay que probar con curl -H 'Host: aula.local' http://IP/. Sin coincidencia, ingress-nginx responde con su default backend (404).",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703033,
    question: "Observa este Ingress:\n\napiVersion: networking.k8s.io/v1\nkind: Ingress\nmetadata:\n  name: aula-web\nspec:\n  ingressClassName: nginx\n  rules:\n  - host: aula.local\n    http:\n      paths:\n      - path: /\n        pathType: Prefix\n        backend:\n          service:\n            name: aula-web\n            port:\n              number: 80\n\n¿Qué indica el campo ingressClassName: nginx?",
    options: [
      "Que el Ingress se publica en un Service NodePort llamado nginx",
      "Qué controlador de Ingress debe procesar este objeto",
      "El namespace donde vive el Service de destino",
      "El protocolo TLS que usará el host aula.local"
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "ingressClassName asocia el objeto a una clase servida por un controlador concreto; si ninguno la atiende, el Ingress se acepta pero no hace nada. El namespace se toma de metadata.namespace y TLS va en spec.tls.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703034,
    question: "En un clúster con la StorageClass local-path, aplicas un PVC y un Pod que lo monta. ¿Quién crea el PersistentVolume?",
    options: [
      "El usuario, que debe crear antes un PV con la misma capacidad",
      "El kubelet del nodo, al montar el volumen en el Pod",
      "El aprovisionador dinámico de la StorageClass, a partir de la petición del PVC",
      "El controlador Ingress, que también gestiona el almacenamiento"
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "Con aprovisionamiento dinámico el PVC dispara la creación del PV por parte del provisioner de la StorageClass (local-path-provisioner en k3s). Crear el PV a mano es el modelo estático, innecesario aquí.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703035,
    question: "¿Qué dos afirmaciones sobre PV, PVC y StorageClass son correctas? (Elige dos.)",
    options: [
      "El PVC es la petición de almacenamiento de un usuario y el PV es el volumen que la satisface",
      "Borrar el Pod que monta un PVC destruye también el PVC y los datos",
      "Una StorageClass permite aprovisionar PV dinámicamente sin crearlos a mano",
      "El campo accessModes del PVC indica el sistema de ficheros (ext4, xfs) del volumen"
    ],
    correct: [0, 2],
    type: "multiple",
    answer_text: null,
    explanation: "El PVC abstrae la petición y el PV es el recurso real; la StorageClass automatiza su creación. El ciclo de vida del PVC es independiente del Pod, y accessModes describe el modo de montaje (RWO, ROX, RWX), no el sistema de ficheros.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703036,
    question: "¿Qué significa el accessMode ReadWriteOnce (RWO) declarado en un PVC?",
    options: [
      "El volumen se puede montar en lectura y escritura en un único nodo",
      "Solo un Pod en todo el clúster puede montarlo, aunque esté en otro nodo",
      "El volumen admite lectura y escritura simultánea desde muchos nodos",
      "El volumen pasa a ser de solo lectura una vez montado"
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "RWO limita el montaje en lectura/escritura a un nodo, pero varios Pods de ese nodo pueden usarlo. La lectura simultánea desde varios nodos es ROX y la escritura desde varios nodos es RWX.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703037,
    question: "Necesitas un agente de recolección de logs en cada nodo, incluidos los nodos que se añadan en el futuro. ¿Qué controlador usas?",
    options: [
      "Un Deployment con tantas réplicas como nodos, ajustadas a mano",
      "Un StatefulSet con un Pod por nodo",
      "Un CronJob que se ejecute cada minuto en cada nodo",
      "Un DaemonSet"
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "DaemonSet garantiza un Pod por nodo y lo crea automáticamente en los nodos nuevos. Un Deployment con réplicas fijas se descuadra al escalar el clúster y un CronJob no mantiene el agente residente.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703038,
    question: "Vas a desplegar una base de datos con varias réplicas que necesitan nombre DNS estable y su propio volumen por réplica. ¿Qué controlador es el adecuado?",
    options: [
      "StatefulSet",
      "Deployment",
      "DaemonSet",
      "Job"
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "StatefulSet da identidad estable (pod-0, pod-1), DNS por Pod y volumeClaimTemplates para el almacenamiento individual, además de arranque y parada ordenados. Un Deployment genera nombres aleatorios y comparte o no gestiona el volumen por réplica.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703039,
    question: "¿Qué dos afirmaciones sobre Job y CronJob son correctas? (Elige dos.)",
    options: [
      "Un Job ejecuta una tarea hasta completarse y termina en estado Complete",
      "Un CronJob crea Jobs según una expresión de programación tipo cron",
      "Un Job mantiene la tarea en ejecución indefinidamente, como un Deployment",
      "Un CronJob garantiza que el Pod esté siempre corriendo en todos los nodos"
    ],
    correct: [0, 1],
    type: "multiple",
    answer_text: null,
    explanation: "Job es para trabajo finito con éxito contabilizado (completions) y CronJob lo programa con spec.schedule. Mantener procesos residentes es tarea de Deployment o DaemonSet.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703040,
    question: "¿Qué valores de restartPolicy son válidos en la plantilla de un Pod de tipo Job?",
    options: [
      "Always",
      "RestartAlways",
      "OnSuccess",
      "Never u OnFailure"
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "Un Job exige Never o OnFailure: con Always el contenedor se reiniciaría eternamente y el Job nunca completaría. Always es el valor por defecto de los Pods normales y RestartAlways/OnSuccess no existen.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703041,
    question: "¿Qué dos afirmaciones sobre ConfigMap y Secret son correctas? (Elige dos.)",
    options: [
      "Ambos se pueden inyectar como variables de entorno o montar como ficheros",
      "Los datos de un Secret se guardan cifrados por defecto en etcd",
      "El contenido de un Secret se codifica en base64, que no es cifrado, así que conviene protegerlo con RBAC",
      "Un ConfigMap solo puede contener datos binarios"
    ],
    correct: [0, 2],
    type: "multiple",
    answer_text: null,
    explanation: "ConfigMap y Secret comparten los mecanismos de inyección (envFrom, volume). base64 es solo codificación: el cifrado en reposo es opcional (EncryptionConfiguration), por lo que el control de acceso vía RBAC es imprescindible.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703042,
    question: "¿Qué diferencia hay entre requests y limits de recursos en un contenedor?",
    options: [
      "requests es el máximo que puede consumir; limits es lo que se le garantiza",
      "requests es lo que el scheduler reserva para colocar el Pod; limits es el techo que no puede superar (en CPU se limita, en memoria puede acabar en OOMKill)",
      "requests solo aplica a CPU y limits solo a memoria",
      "Ambos son alias del mismo campo y se declaran una sola vez"
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "El scheduler usa requests para encontrar nodo; el runtime aplica limits. Superar el límite de CPU provoca throttling y superar el de memoria, OOMKill. Se declaran por contenedor y por recurso.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703043,
    question: "Si ni el manifiesto ni el contexto activo fijan un namespace, ¿dónde se crea el objeto?",
    options: [
      "En kube-system",
      "En kube-public",
      "En el namespace default",
      "No se puede crear: el namespace es obligatorio en metadata"
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "default es el namespace de respaldo cuando no hay ninguno declarado. kube-system aloja los componentes del sistema y kube-public solo información pública del clúster.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703044,
    question: "¿Qué hace kubectl drain nodo1 que no hace kubectl cordon nodo1?",
    options: [
      "Marcar el nodo como no programable y además expulsar los Pods que se pueden mover",
      "Eliminar el nodo del clúster y borrar todos sus Pods",
      "Solo marcar el nodo como no programable; drain no expulsa Pods",
      "Reiniciar el kubelet del nodo para aplicar cambios"
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "cordon solo pone spec.unschedulable; drain hace cordon y luego evicta los Pods (respetando PodDisruptionBudget y requiriendo --ignore-daemonsets para los DaemonSet). Ninguno borra el nodo del clúster.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703045,
    question: "Un nodo tiene el taint dedicado=bd:NoSchedule y quieres que un Pod concreto pueda programarse en él. ¿Qué necesitas añadir al Pod?",
    options: [
      "Un nodeSelector con dedicado: bd",
      "Una toleration que acepte ese taint",
      "Una regla de anti-affinity contra esos nodos",
      "Un PVC con una StorageClass dedicada"
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "Los taints repelen y solo se neutralizan con tolerations coincidentes (clave, valor y efecto). nodeSelector filtra por labels del nodo, un mecanismo distinto que no anula el taint.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703046,
    question: "¿Qué comando muestra el consumo de CPU y memoria de los Pods de un namespace y de qué depende?",
    options: [
      "kubectl top pods -n aula; requiere metrics-server en funcionamiento",
      "kubectl get pods --usage; requiere kube-proxy",
      "kubectl describe node --metrics; requiere el controlador Ingress",
      "kubectl stats pods; requiere exponer etcd"
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "top consulta la API de métricas de recursos que sirve metrics-server; sin él responde 'Metrics API not available'. Es también la fuente que alimenta al HPA.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703047,
    question: "¿Qué dos afirmaciones sobre NetworkPolicy son correctas? (Elige dos.)",
    options: [
      "Selecciona Pods por etiquetas y define qué tráfico de entrada o salida se permite",
      "Necesita un plugin de red (CNI) que implemente las políticas; si no lo hay, el objeto se acepta pero no se aplica",
      "Sustituye a los Services: con una NetworkPolicy ya no hace falta ClusterIP",
      "Solo puede restringir tráfico entre namespaces distintos, nunca dentro del mismo"
    ],
    correct: [0, 1],
    type: "multiple",
    answer_text: null,
    explanation: "La política es declarativa (podSelector + ingress/egress) pero su cumplimiento depende del CNI. No sustituye a los Services y puede filtrar también dentro del mismo namespace e incluso por puerto.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703048,
    question: "Quieres dar permiso de lectura de Pods en un único namespace a un usuario. ¿Qué combinas?",
    options: [
      "Un ClusterRole unido con un ClusterRoleBinding",
      "Una ServiceAccount sin ningún binding asociado",
      "Un ConfigMap con la lista de usuarios permitidos",
      "Un Role con las reglas en ese namespace y un RoleBinding que lo asigne al usuario en ese namespace"
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "Role y RoleBinding son recursos con ámbito de namespace, que es justo lo pedido. Un ClusterRole con ClusterRoleBinding daría el permiso en todo el clúster.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703049,
    question: "¿Qué dos afirmaciones sobre las sondas (probes) son correctas? (Elige dos.)",
    options: [
      "liveness decide si el contenedor está sano; si falla, el kubelet lo reinicia",
      "readiness decide si el Pod puede recibir tráfico; si falla, se retira de los endpoints del Service",
      "startup sustituye a readiness durante toda la vida del contenedor",
      "Una sonda solo puede ser un comando ejecutado dentro del contenedor, nunca una petición HTTP"
    ],
    correct: [0, 1],
    type: "multiple",
    answer_text: null,
    explanation: "liveness reinicia, readiness saca del balanceo y startup protege el arranque lento desactivando temporalmente las otras dos. Existen sondas exec, httpGet, tcpSocket y gRPC.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703050,
    question: "Escribe solo el comando que muestra los logs del contenedor del Pod llamado api en el namespace prod (sin explicaciones).",
    options: [],
    correct: -1,
    type: "text",
    answer_text: ["kubectl logs api -n prod", "kubectl logs -n prod api", "kubectl logs api --namespace prod"],
    explanation: "kubectl logs <pod> -n <namespace> descarga la salida estándar del contenedor. Con varios contenedores hay que añadir -c <nombre> y con --previous se lee el contenedor anterior tras un reinicio.",
    exam: "703",
    topic: "703.2",
    lang: "es"
  },
  {
    id: 703051,
    question: "¿Qué diferencia hay entre un chart y una release de Helm?",
    options: [
      "El chart es el paquete de plantillas versionado; la release es cada instalación concreta de ese chart en el clúster",
      "El chart es la instancia instalada; la release es el fichero .tgz del repositorio",
      "Son sinónimos: Helm usa ambos términos indistintamente",
      "El chart es el namespace y la release el conjunto de Pods desplegados"
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "El chart (Chart.yaml + values.yaml + templates/) es el paquete reutilizable; cada helm install crea una release con nombre propio e historial de revisiones. Un mismo chart puede generar varias releases en distintos namespaces.",
    exam: "703",
    topic: "703.3",
    lang: "es"
  },
  {
    id: 703052,
    question: "¿Qué contiene el fichero Chart.yaml de un chart de Helm?",
    options: [
      "Los valores por defecto que se inyectan en las plantillas",
      "Los manifiestos YAML ya renderizados que se envían a la API",
      "Los metadatos del paquete: nombre, versión del chart y versión de la aplicación",
      "El historial de revisiones de las releases instaladas"
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "Chart.yaml describe el paquete (name, version, appVersion, dependencias). Los valores por defecto están en values.yaml y el historial lo guarda Helm en el clúster, no en el chart.",
    exam: "703",
    topic: "703.3",
    lang: "es"
  },
  {
    id: 703053,
    question: "En una plantilla de Helm, ¿qué expresión inserta el valor replicaCount definido en values.yaml?",
    options: [
      "${replicaCount}",
      "{{ values.replicaCount }}",
      "$(replicaCount)",
      "{{ .Values.replicaCount }}"
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "Las plantillas son Go templates y acceden a los valores con la ruta .Values.<clave>. ${...} y $(...) son sintaxis de shell y values.replicaCount no es una ruta válida del contexto de Helm.",
    exam: "703",
    topic: "703.3",
    lang: "es"
  },
  {
    id: 703054,
    question: "Ejecutas helm upgrade web ./chart -f prod.yaml --set replicaCount=5 y prod.yaml fija replicaCount: 3. ¿Qué valor se aplica?",
    options: [
      "3, porque -f tiene prioridad sobre --set",
      "5, porque --set se aplica después de los ficheros -f",
      "El del values.yaml del chart, que siempre prevalece",
      "Falla: no se pueden combinar -f y --set en el mismo comando"
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "El orden de precedencia es values.yaml del chart, luego los -f en el orden dado y por último --set: gana el último aplicado. Combinar ambos es habitual y válido.",
    exam: "703",
    topic: "703.3",
    lang: "es"
  },
  {
    id: 703055,
    question: "¿Qué dos afirmaciones sobre los repositorios de charts de Helm son correctas? (Elige dos.)",
    options: [
      "helm repo add nombre URL registra un repositorio y helm repo update refresca su índice",
      "helm search repo busca charts entre los repositorios añadidos",
      "helm repo add descarga e instala de inmediato todos los charts del repositorio",
      "Los charts solo pueden instalarse desde un repositorio remoto, nunca desde un directorio local"
    ],
    correct: [0, 1],
    type: "multiple",
    answer_text: null,
    explanation: "repo add solo añade la URL y su índice, por eso hay que refrescarlo con repo update; search repo consulta esos índices. helm install acepta rutas locales (./chart), ficheros .tgz y URLs, no solo repositorios.",
    exam: "703",
    topic: "703.3",
    lang: "es"
  },
  {
    id: 703056,
    question: "¿Qué hace helm install aula-nginx ingress-nginx/ingress-nginx -n aula --create-namespace?",
    options: [
      "Instala el chart del repositorio como release llamada aula-nginx en el namespace aula, creándolo si no existe",
      "Crea un chart nuevo llamado aula-nginx dentro del namespace ingress-nginx",
      "Descarga el chart pero no lo instala hasta ejecutar un helm upgrade",
      "Instala el chart en el namespace que declare el chart, ignorando -n"
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "El primer argumento es el nombre de la release, el segundo la referencia chart del repositorio (repo/chart). -n fija el namespace y --create-namespace lo crea si falta.",
    exam: "703",
    topic: "703.3",
    lang: "es"
  },
  {
    id: 703057,
    question: "¿Qué dos afirmaciones sobre las revisiones y el rollback de Helm son correctas? (Elige dos.)",
    options: [
      "Cada helm upgrade crea una revisión nueva numerada en el historial de la release",
      "helm rollback web 2 devuelve la release al estado de la revisión 2 y crea una revisión nueva",
      "helm rollback borra del historial las revisiones posteriores a la elegida",
      "helm history solo funciona si el chart se instaló desde un repositorio remoto"
    ],
    correct: [0, 1],
    type: "multiple",
    answer_text: null,
    explanation: "Helm numera cada cambio (upgrade o rollback) y conserva el historial, de ahí que el rollback genere una revisión adicional con el estado antiguo. history funciona con cualquier release, venga el chart de un repo, un .tgz o un directorio local.",
    exam: "703",
    topic: "703.3",
    lang: "es"
  },
  {
    id: 703058,
    question: "¿En qué se diferencia Kustomize de Helm?",
    options: [
      "Kustomize usa plantillas Go y Helm parchea YAML con overlays",
      "Kustomize parte de manifiestos reales y los personaliza por capas (base + overlays) con kustomization.yaml, sin plantillas; se aplica con kubectl apply -k",
      "Kustomize es el gestor de paquetes oficial y Helm solo un plugin de kubectl",
      "Kustomize exige un repositorio de charts y Helm no"
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "Kustomize no sustituye texto: mantiene los YAML originales intactos y aplica parches declarativos por entorno. Helm, en cambio, renderiza plantillas Go parametrizadas con values.",
    exam: "703",
    topic: "703.3",
    lang: "es"
  },
  {
    id: 703059,
    question: "¿Qué problema resuelve el GitOps con Flux CD o Argo CD?",
    options: [
      "Sustituye a Git como sistema de control de versiones dentro del clúster",
      "Compila las imágenes de los contenedores antes de desplegarlas",
      "Un controlador del clúster sincroniza continuamente el estado deseado guardado en Git con el clúster (modelo pull), detectando desviaciones",
      "Elimina la necesidad de manifiestos YAML o de charts"
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "Git es la fuente de verdad y el agente reconcilia el clúster con él, con historial y rollback desde el repositorio. Sigue necesitando YAML o charts y no construye imágenes: eso es la CI.",
    exam: "703",
    topic: "703.3",
    lang: "es"
  },
  {
    id: 703060,
    question: "Escribe solo el comando que desinstala la release llamada web del namespace aula (sin explicaciones).",
    options: [],
    correct: -1,
    type: "text",
    answer_text: ["helm uninstall web -n aula", "helm uninstall web --namespace aula"],
    explanation: "helm uninstall elimina la release y sus recursos asociados. En Helm 2 se usaba helm delete, nombre que hoy queda como alias del mismo comando.",
    exam: "703",
    topic: "703.3",
    lang: "es"
  }
];
