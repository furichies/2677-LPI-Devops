// Banco de preguntas — Tema 702 «Gestión de contenedores de aplicaciones»
// Simulador LPI DevOps Tools Engineer 701-200 · 60 preguntas · diciembre 2026
// Distribución: 702.1 ×24 · 702.2 ×14 · 702.3 ×22

window.questions_702 = [
  {
    id: 702001,
    question: "En un host con Docker Engine, ¿qué secuencia describe correctamente cómo llega una orden de la CLI hasta el proceso del contenedor?",
    options: [
      "docker CLI → runc → containerd → dockerd → proceso aislado",
      "docker CLI → containerd → dockerd → kubelet → proceso aislado",
      "docker CLI → dockerd → containerd → runc → proceso aislado",
      "docker CLI → systemd → runc → dockerd → proceso aislado"
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "La CLI habla por la API REST con dockerd, que delega en containerd y este lanza runc, el runtime OCI de bajo nivel que crea el proceso aislado. Las otras opciones invierten el orden o introducen piezas que no forman parte de esa cadena (kubelet, systemd).",
    exam: "702",
    topic: "702.1",
    lang: "es"
  },
  {
    id: 702002,
    question: "Una auditoría comprueba que el usuario `desarrolla` pertenece al grupo `docker`. ¿Qué implicación de seguridad tiene?",
    options: [
      "Solo puede leer logs; no puede lanzar contenedores.",
      "Puede controlar el demonio a través de `/var/run/docker.sock` y, en la práctica, obtener privilegios de root en el host.",
      "Queda limitado a contenedores rootless de su propio almacén.",
      "Únicamente puede publicar puertos por encima del 1024."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "Quien puede escribir en el socket del demonio puede pedirle que arranque un contenedor privilegiado con el sistema de ficheros del host montado: es root de facto. Pertenecer al grupo `docker` no limita a logs ni a contenedores rootless.",
    exam: "702",
    topic: "702.1",
    lang: "es"
  },
  {
    id: 702003,
    question: "¿Qué diferencia de arquitectura define a Podman frente a Docker?",
    options: [
      "Mantiene un demonio central más ligero llamado `podmand`.",
      "Delega en `dockerd` mediante un shim de compatibilidad.",
      "Sustituye `runc` por una máquina virtual obligatoria en cada contenedor.",
      "Ejecuta cada comando con fork-exec sobre el runtime, sin demonio central, y es rootless de serie."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "Podman no tiene daemon: cada invocación lanza el runtime directamente, y el modo rootless es el habitual. No existe `podmand`, no usa dockerd y sigue compartiendo el kernel del host, no una VM.",
    exam: "702",
    topic: "702.1",
    lang: "es"
  },
  {
    id: 702004,
    question: "Respecto a los contenedores rootless (Podman como usuario normal o Docker rootless), ¿qué dos afirmaciones son ciertas? (Elige dos.)",
    options: [
      "Un escape del contenedor entrega al atacante el usuario sin privilegios que lo ejecuta, no el root del host.",
      "Las imágenes y los volúmenes se guardan en el directorio personal del usuario (`~/.local/share/containers` en Podman).",
      "Publicar el puerto 80 funciona siempre sin ajustes, porque el runtime conserva `CAP_NET_BIND_SERVICE`.",
      "Al compartir el kernel del host dejan de ser contenedores y pasan a ser máquinas virtuales."
    ],
    correct: [0, 1],
    type: "multiple",
    answer_text: null,
    explanation: "Rootless reduce el impacto de un escape al usuario que ejecuta el contenedor y traslada el almacén al `$HOME`. Los puertos por debajo de 1024 sí exigen ajustes, y rootless sigue siendo contenedor: comparte el kernel.",
    exam: "702",
    topic: "702.1",
    lang: "es"
  },
  {
    id: 702005,
    question: "En Podman rootless, `podman run -p 80:80 nginx` falla. ¿Cuál es la explicación correcta?",
    options: [
      "Podman rootless no puede publicar puertos en ningún caso.",
      "La imagen nginx no declara el puerto en su Dockerfile.",
      "Hay que ejecutar `podman system migrate` por cada contenedor creado.",
      "El puerto del host está por debajo de `net.ipv4.ip_unprivileged_port_start` (1024 por defecto), así que el usuario no puede enlazarlo sin ajustarlo o usar un puerto ≥1024."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "En rootless el usuario no puede enlazar puertos privilegiados salvo que se baje `net.ipv4.ip_unprivileged_port_start` o se conceda la capacidad al binario. Los puertos ≥1024 funcionan sin ajustes; el fallo no tiene que ver con EXPOSE.",
    exam: "702",
    topic: "702.1",
    lang: "es"
  },
  {
    id: 702006,
    question: "¿Cómo se compone una imagen OCI?",
    options: [
      "Una pila de capas de solo lectura, cada una un diff del sistema de ficheros; al ejecutarla se añade una capa escribible por contenedor.",
      "Un único fichero tar monolítico sin estructura interna.",
      "Una máquina virtual mínima con su propio kernel.",
      "Un volumen compartido que Docker monta en `/var/lib/docker`."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "La imagen es una superposición de capas inmutables y la capa escribible es propia de cada contenedor. No es un tar monolítico ni una VM, y los volúmenes son un mecanismo de datos independiente de la imagen.",
    exam: "702",
    topic: "702.1",
    lang: "es"
  },
  {
    id: 702007,
    question: "Descompón el nombre `192.168.56.20:5000/api-aula:0.1.0`. ¿Cuál es la lectura correcta?",
    options: [
      "Registro `192.168.56.20`, repositorio `5000/api-aula`, etiqueta `0.1.0`.",
      "Registro `docker.io`, repositorio `192.168.56.20:5000/api-aula`, etiqueta `0.1.0`.",
      "Registro `192.168.56.20:5000/api-aula`, repositorio `0.1.0`, sin etiqueta.",
      "Registro `192.168.56.20:5000`, repositorio `api-aula`, etiqueta `0.1.0`."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "El formato OCI es `registro/repositorio:etiqueta`; el puerto forma parte del registro. Solo la cuarta opción separa bien las tres piezas, que es lo que determina a qué registro va un `push`.",
    exam: "702",
    topic: "702.1",
    lang: "es"
  },
  {
    id: 702008,
    question: "¿Qué hace `docker run -d --name web nginx:alpine`?",
    options: [
      "Descarga la imagen y la deja sin arrancar.",
      "Crea el contenedor detenido, listo para `docker start`.",
      "Crea y arranca `web` en segundo plano y devuelve el ID del contenedor.",
      "Arranca `web` en primer plano atado a la terminal."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "`run` crea y arranca en un solo paso; `-d` lo hace en segundo plano y `--name` fija el nombre. Sin `-d` quedaría en primer plano, y `create` sería el comando que solo deja el contenedor preparado.",
    exam: "702",
    topic: "702.1",
    lang: "es"
  },
  {
    id: 702009,
    question: "Un `docker run` terminó con error y `docker ps` no muestra nada. ¿Qué comando lista también los contenedores detenidos?",
    options: [
      "docker ps --filter status=running",
      "docker images -a",
      "docker ps -a",
      "docker stats --all"
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "`docker ps` muestra solo los contenedores en ejecución; `-a` (o `--all`) incluye los detenidos y los que terminaron con error, imprescindibles para depurar. Las otras opciones filtran en sentido contrario o no listan contenedores.",
    exam: "702",
    topic: "702.1",
    lang: "es"
  },
  {
    id: 702010,
    question: "Necesitas abrir una shell interactiva dentro del contenedor `web`, que ya está en marcha. ¿Qué comando usas?",
    options: [
      "docker exec -it web sh",
      "docker run -it web sh",
      "docker attach web sh",
      "docker start -i web sh"
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "`exec` lanza un proceso nuevo dentro de un contenedor que ya corre, con `-i` y `-t` para la sesión interactiva. `run` crearía otro contenedor desde la imagen y `attach` se pega al PID 1 existente, sin abrir shell.",
    exam: "702",
    topic: "702.1",
    lang: "es"
  },
  {
    id: 702011,
    question: "El contenedor `api` falla al arrancar y quieres seguir su salida de stdout/stderr en tiempo real, incluidas las últimas 50 líneas. ¿Qué comando lo hace?",
    options: [
      "docker exec -f api logs",
      "journalctl -u api -f",
      "docker logs -f --tail 50 api",
      "docker inspect -f --tail 50 api"
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "`docker logs` lee la salida capturada por el motor; `-f` la sigue en vivo y `--tail 50` limita el histórico inicial. `journalctl -u` solo serviría si el contenedor estuviera gestionado por una unidad systemd propia.",
    exam: "702",
    topic: "702.1",
    lang: "es"
  },
  {
    id: 702012,
    question: "¿Qué comando muestra los montajes del contenedor `web` en JSON, como en el material del aula?",
    options: [
      "docker inspect web --mounts",
      "docker inspect web --format '{{json .Mounts}}'",
      "docker ps --format '{{.Mounts}}' web",
      "docker volume ls --json web"
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "`docker inspect` devuelve todos los metadatos en JSON y la plantilla `{{json .Mounts}}` extrae solo la sección de montajes. `docker ps` no acepta un nombre como argumento posicional y `volume ls` no describe montajes de un contenedor.",
    exam: "702",
    topic: "702.1",
    lang: "es"
  },
  {
    id: 702013,
    question: "¿Qué diferencia hay entre `docker stop web` y `docker kill web`?",
    options: [
      "`stop` elimina el contenedor; `kill` solo lo detiene.",
      "`kill` envía SIGTERM y `stop` envía SIGKILL.",
      "Son idénticos: ambos destruyen la capa escribible.",
      "`stop` envía SIGTERM y espera (10 s por defecto) antes de SIGKILL; `kill` envía SIGKILL de inmediato o la señal indicada con `-s`."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "`stop` es una parada ordenada con plazo de gracia y `kill` es inmediata (o con la señal que se pida). Ninguno de los dos elimina el contenedor: para eso está `docker rm`, que sí puede llevar `-f`.",
    exam: "702",
    topic: "702.1",
    lang: "es"
  },
  {
    id: 702014,
    question: "Quieres ver el consumo de CPU, memoria, red y E/S de los contenedores en ejecución. Escribe solo el comando, sin argumentos.",
    options: [],
    correct: -1,
    type: "text",
    answer_text: "docker stats",
    explanation: "`docker stats` muestra métricas de recursos en vivo por contenedor; con `--no-stream` imprime una sola instantánea, útil en scripts.",
    exam: "702",
    topic: "702.1",
    lang: "es"
  },
  {
    id: 702015,
    question: "Un contenedor con `nginx` arrancado sin `daemon off;` se detiene inmediatamente. ¿Por qué?",
    options: [
      "Porque nginx necesita un volumen para el PID.",
      "Porque las imágenes alpine no admiten nginx.",
      "Porque el proceso principal (PID 1) termina y el contenedor pasa a Exited: vive mientras viva su PID 1.",
      "Porque el puerto 80 está ocupado en el host."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "El contenedor no es una VM: su vida es la de su PID 1. Al demonizar, nginx deja un proceso huérfano y el PID 1 termina; por eso las imágenes arrancan en primer plano. El puerto ocupado daría otro error, no una salida limpia.",
    exam: "702",
    topic: "702.1",
    lang: "es"
  },
  {
    id: 702016,
    question: "¿Qué dos afirmaciones sobre las redes de Docker son correctas? (Elige dos.)",
    options: [
      "La red `overlay` solo funciona dentro de un único host, sin VXLAN.",
      "La red `host` elimina el aislamiento de red: comparte la pila del host y puede haber colisiones de puertos.",
      "La red `none` deja el contenedor sin conectividad de red.",
      "La red `bridge` por defecto incorpora DNS embebido y resuelve contenedores por nombre."
    ],
    correct: [1, 2],
    type: "multiple",
    answer_text: null,
    explanation: "`host` comparte la pila de red del host y `none` deja al contenedor aislado sin interfaz. `overlay` es precisamente la red distribuida multi-host sobre VXLAN, y el bridge por defecto es el caso donde NO hay DNS por nombre.",
    exam: "702",
    topic: "702.1",
    lang: "es"
  },
  {
    id: 702017,
    question: "Dos contenedores en el bridge por defecto no se resuelven por nombre. ¿Cuál es la causa y el arreglo?",
    options: [
      "Faltan herramientas de red en las imágenes: hay que instalar `dnsutils`.",
      "Hay que publicar puertos con `-p` para activar el DNS.",
      "El DNS embebido (127.0.0.11) solo existe en redes definidas por el usuario: hay que crear una con `docker network create` y arrancar con `--network`.",
      "Hay que usar `--link`, obligatorio desde Docker 20.10."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "El resolutor 127.0.0.11 se activa en redes creadas por el usuario, donde el nombre y los alias del contenedor son registros DNS. `--link` es legacy y publicar puertos no tiene relación con la resolución de nombres.",
    exam: "702",
    topic: "702.1",
    lang: "es"
  },
  {
    id: 702018,
    question: "El contenedor `api` ya está en marcha y debe unirse a la red `red-aula` sin recrearse. ¿Qué comando lo consigue?",
    options: [
      "docker network attach api red-aula",
      "docker connect api red-aula",
      "docker run --network red-aula api",
      "docker network connect red-aula api"
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "`docker network connect <red> <contenedor>` añade en caliente la interfaz y el registro DNS en esa red. `attach` no existe para redes y `run` crearía un contenedor nuevo en lugar de reutilizar `api`.",
    exam: "702",
    topic: "702.1",
    lang: "es"
  },
  {
    id: 702019,
    question: "¿Qué significa `-p 8080:80` en `docker run`?",
    options: [
      "El contenedor escucha en el 8080 y el host publica el 80.",
      "El puerto 8080 del host se publica hacia el 80 del contenedor.",
      "Se abren ambos puertos en el contenedor y en el host.",
      "Se expone el 8080 solo entre contenedores de la misma red."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "El orden es `host:contenedor`: el 8080 del host redirige al 80 del contenedor. Invertirlo es un error clásico de examen, y publicar solo entre contenedores sería `expose` o no publicar nada.",
    exam: "702",
    topic: "702.1",
    lang: "es"
  },
  {
    id: 702020,
    question: "Quieres editar el HTML servido por nginx desde tu editor del host y ver los cambios al recargar. ¿Qué mecanismo usas?",
    options: [
      "Un bind mount de la ruta del host al directorio que sirve nginx.",
      "Un volumen nombrado rellenado con `docker cp` tras cada cambio.",
      "Un tmpfs, que comparte RAM con el host.",
      "La capa escribible del contenedor, consolidada con `docker commit`."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "El bind mount proyecta una ruta real del host dentro del contenedor: editas el fichero y nginx sirve el cambio. Un volumen gestionado o la capa escribible no reflejan la edición del host, y tmpfs solo comparte memoria con el propio host si se monta desde él.",
    exam: "702",
    topic: "702.1",
    lang: "es"
  },
  {
    id: 702021,
    question: "Tras `docker rm -f web`, ¿qué ocurre con el volumen nombrado que tenía montado?",
    options: [
      "Se conserva; hay que borrarlo explícitamente con `docker volume rm`.",
      "Se elimina junto con el contenedor.",
      "Se conserva solo si el contenedor se detuvo antes con `docker stop`.",
      "Se convierte en una imagen intermedia."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "Los volúmenes con nombre tienen vida propia y sobreviven a la eliminación del contenedor; se borran con `docker volume rm` o `docker volume prune`. Esa independencia es justo lo que da persistencia a las bases de datos.",
    exam: "702",
    topic: "702.1",
    lang: "es"
  },
  {
    id: 702022,
    question: "¿Qué dos opciones de `docker run` limitan recursos del contenedor mediante cgroups? (Elige dos.)",
    options: [
      "-p 512:80",
      "--memory 512m",
      "--cpus 1.5",
      "--restart always"
    ],
    correct: [1, 2],
    type: "multiple",
    answer_text: null,
    explanation: "`--memory` y `--cpus` configuran los límites de memoria y CPU de los cgroups del contenedor. `-p` publica un puerto y `--restart` define la política de reinicio: ninguna de las dos acota recursos.",
    exam: "702",
    topic: "702.1",
    lang: "es"
  },
  {
    id: 702023,
    question: "Necesitas guardar un secreto temporal en el contenedor sin que toque el disco del host ni el del contenedor. ¿Qué mecanismo usas?",
    options: [
      "Un volumen nombrado.",
      "Un montaje tmpfs (`--tmpfs /run/secrets` o `--mount type=tmpfs`), que vive en RAM.",
      "Un bind mount a `/tmp` del host.",
      "La capa escribible, que ya es memoria."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "tmpfs se monta en memoria y desaparece con el contenedor, sin escribir en disco. Un volumen o un bind mount sí persisten en disco, y la capa escribible es un sistema de ficheros real, no memoria.",
    exam: "702",
    topic: "702.1",
    lang: "es"
  },
  {
    id: 702024,
    question: "¿Qué dos emparejamientos de mecanismo de almacenamiento y caso de uso son correctos? (Elige dos.)",
    options: [
      "tmpfs → persistir el estado de una base de datos tras reiniciar el host.",
      "Volumen nombrado → base de datos que debe sobrevivir a la recreación del contenedor.",
      "Capa escribible → compartir datos entre dos contenedores después de `docker rm`.",
      "Bind mount → inyectar un fichero de configuración editado en el host."
    ],
    correct: [1, 3],
    type: "multiple",
    answer_text: null,
    explanation: "El volumen da persistencia gestionada y el bind mount sirve para inyectar ficheros del host (configuración, código en desarrollo). tmpfs pierde todo al reiniciar y la capa escribible muere con el contenedor.",
    exam: "702",
    topic: "702.1",
    lang: "es"
  },
  {
    id: 702025,
    question: "¿Qué aporta un fichero Compose frente a encadenar varios `docker run` a mano?",
    options: [
      "Sustituye al demonio de Docker por un orquestador propio.",
      "Ejecuta los contenedores dentro de una máquina virtual.",
      "Declara el estado deseado de la aplicación completa (servicios, redes, volúmenes) en un YAML reproducible y versionable.",
      "Solo sirve para construir imágenes, no para ejecutarlas."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "Compose es el «modelo de aplicación»: describes el conjunto y lo materializas o desmontas con un comando, pudiendo versionarlo en Git. Sigue usando el mismo motor de contenedores y también ejecuta, no solo construye.",
    exam: "702",
    topic: "702.2",
    lang: "es"
  },
  {
    id: 702026,
    question: "¿Qué afirmación sobre el fichero Compose es correcta?",
    options: [
      "Debe llamarse obligatoriamente `docker-compose.yml` y declarar `version: \"3\"`; sin ese campo el fichero no es válido.",
      "Puede llamarse `compose.yaml` (nombre preferido actual) o `docker-compose.yml`, y el campo `version:` es hoy opcional.",
      "Solo admite el formato JSON desde la versión 3.",
      "Cada servicio debe declarar su propia red; no existen redes por defecto."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "La especificación Compose admite ambos nombres y el esquema actual ya no exige `version:`. Compose crea una red por proyecto si no se declara ninguna, así que la última opción también es falsa.",
    exam: "702",
    topic: "702.2",
    lang: "es"
  },
  {
    id: 702027,
    question: "¿Cuáles son los tres apartados de nivel superior habituales de un fichero Compose?",
    options: [
      "`containers`, `links`, `disks`",
      "`pods`, `ingress`, `storage`",
      "`images`, `ports`, `mounts`",
      "`services`, `networks`, `volumes`"
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "`services` describe los contenedores y `networks` y `volumes` declaran los recursos compartidos que aquellos usan. `containers` era terminología de la v1 y `pods` pertenece a Kubernetes, no a Compose.",
    exam: "702",
    topic: "702.2",
    lang: "es"
  },
  {
    id: 702028,
    question: "En un servicio Compose, ¿qué diferencia hay entre `ports` y `expose`?",
    options: [
      "`expose` publica en el host; `ports` solo entre contenedores.",
      "Son sinónimos: ambos publican en el host.",
      "`ports` publica en el host; `expose` solo abre o documenta el puerto entre contenedores de la red.",
      "`ports` solo funciona con la red `host`."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "`ports` mapea un puerto del host al del servicio; `expose` lo deja accesible únicamente dentro de la red del proyecto. Invertir los términos es el distractor habitual.",
    exam: "702",
    topic: "702.2",
    lang: "es"
  },
  {
    id: 702029,
    question: "El servicio `web` debe esperar a que el servicio `inicializa` termine correctamente antes de arrancar. ¿Qué sintaxis usas?",
    options: [
      "`depends_on: [inicializa]`",
      "`links: [inicializa]`",
      "`restart: on-failure`",
      "`depends_on: {inicializa: {condition: service_completed_successfully}}`"
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "La forma larga de `depends_on` con `condition` permite esperar a la finalización correcta (`service_completed_successfully`) o al healthcheck (`service_healthy`). La forma corta solo ordena el arranque y `links` es legacy.",
    exam: "702",
    topic: "702.2",
    lang: "es"
  },
  {
    id: 702030,
    question: "¿Qué valor de `restart` reinicia el servicio siempre salvo que se haya detenido explícitamente, sobreviviendo a reinicios del host?",
    options: [
      "`restart: always`",
      "`restart: unless-stopped`",
      "`restart: on-failure`",
      "`restart: \"no\"`"
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "`unless-stopped` reinicia el servicio salvo que el operador lo pare a propósito. `always` lo relanzaría también tras una parada manual, `on-failure` solo ante salida con error y `\"no\"` desactiva el reinicio.",
    exam: "702",
    topic: "702.2",
    lang: "es"
  },
  {
    id: 702031,
    question: "¿Qué hace `docker compose up -d`?",
    options: [
      "Crea y arranca los servicios definidos en segundo plano, creando las redes y volúmenes que falten.",
      "Solo arranca contenedores ya creados, sin crear nada nuevo.",
      "Construye las imágenes y las publica en el registro.",
      "Valida el YAML sin ejecutar nada."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "`up -d` materializa el estado deseado en segundo plano, creando contenedores, redes y volúmenes declarados. Construir es `build` y validar es `config`; `up` no publica nada en un registro.",
    exam: "702",
    topic: "702.2",
    lang: "es"
  },
  {
    id: 702032,
    question: "Aparece una imagen nueva de `redis:alpine` en el registro. ¿Cómo actualizas la pila sin perder datos?",
    options: [
      "`docker compose down -v && docker compose up -d`",
      "`docker compose rm -f redis && docker compose up -d`",
      "`docker compose pull && docker compose up -d`",
      "`docker compose restart redis`"
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "`pull` descarga la imagen nueva y `up -d` recrea solo los contenedores cuya imagen o configuración cambió, conservando los volúmenes con nombre. `down -v` borraría los datos y `restart` no cambia la imagen.",
    exam: "702",
    topic: "702.2",
    lang: "es"
  },
  {
    id: 702033,
    question: "¿Qué diferencia hay entre `docker compose down` y `docker compose down -v`?",
    options: [
      "`down -v` solo añade salida detallada.",
      "`down` conserva los volúmenes con nombre; `down -v` los elimina también (pérdida de datos).",
      "`down` elimina los volúmenes; `down -v` los conserva.",
      "`down -v` elimina además las imágenes del registro."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "`down` para y borra contenedores y redes, pero respeta los volúmenes; `-v` añade el borrado de volúmenes declarados. Ninguna de las dos variantes toca las imágenes del registro.",
    exam: "702",
    topic: "702.2",
    lang: "es"
  },
  {
    id: 702034,
    question: "Escribe solo el comando (con sus argumentos) que valida un fichero Compose y muestra la configuración resuelta.",
    options: [],
    correct: -1,
    type: "text",
    answer_text: ["docker compose config", "docker-compose config"],
    explanation: "`docker compose config` parsea el YAML, aplica valores por defecto y variables de entorno, y muestra el resultado final; es la comprobación previa a `up`.",
    exam: "702",
    topic: "702.2",
    lang: "es"
  },
  {
    id: 702035,
    question: "¿Cómo se llama la red que Compose crea por defecto para un proyecto llamado `tienda`?",
    options: [
      "`tienda_default`",
      "`bridge`",
      "`compose_tienda`",
      "`tienda_net`"
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "Compose crea una red propia por proyecto con el patrón `<proyecto>_default` y conecta a ella todos los servicios, lo que activa el DNS por nombre de servicio. `bridge` es la red por defecto del motor, no la del proyecto.",
    exam: "702",
    topic: "702.2",
    lang: "es"
  },
  {
    id: 702036,
    question: "El servicio `web` declara `ports: [\"8080:80\"]` y ejecutas `docker compose up -d --scale web=3`. ¿Qué ocurre?",
    options: [
      "Se crean tres réplicas y cada una recibe un puerto del host distinto de forma automática.",
      "Falla porque las tres réplicas intentarían publicar el mismo puerto del host; hay que quitar `ports` (usar `expose`) o poner un proxy delante.",
      "Compose ignora `--scale` si el servicio usa `image`.",
      "Se crean tres contenedores dentro de un único contenedor."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "Con un puerto fijo publicado, solo una réplica puede enlazarlo en el host; el escalado exige quitar `ports` y balancear con un proxy, o usar un rango. Compose no asigna puertos distintos automáticamente.",
    exam: "702",
    topic: "702.2",
    lang: "es"
  },
  {
    id: 702037,
    question: "¿Qué dos afirmaciones sobre volúmenes y redes en Compose son correctas? (Elige dos.)",
    options: [
      "`docker compose down` elimina siempre los volúmenes con nombre.",
      "Un volumen con nombre debe declararse en el apartado `volumes:` de nivel superior para poder compartirse entre servicios.",
      "Un bind mount se declara con una ruta del host (`./html:/usr/share/nginx/html`) y no necesita entrada en `volumes:`.",
      "Cada servicio de un proyecto Compose se conecta a una red distinta por defecto."
    ],
    correct: [1, 2],
    type: "multiple",
    answer_text: null,
    explanation: "Los volúmenes con nombre se declaran arriba y se referencian por nombre; los bind mounts llevan ruta del host y no se declaran. `down` no borra volúmenes (eso es `down -v`) y todos los servicios comparten la red `<proyecto>_default`.",
    exam: "702",
    topic: "702.2",
    lang: "es"
  },
  {
    id: 702038,
    question: "¿Qué dos afirmaciones sobre `depends_on` son correctas? (Elige dos.)",
    options: [
      "Sin `condition`, solo controla el orden de arranque, no que el servicio esté listo para atender.",
      "Garantiza que el servicio esté disponible en su puerto aunque no exista healthcheck.",
      "Con `condition: service_healthy` espera a que el healthcheck del otro servicio informe `healthy`.",
      "Sustituye a la red de Compose para el descubrimiento por nombre."
    ],
    correct: [0, 2],
    type: "multiple",
    answer_text: null,
    explanation: "`depends_on` sin condición solo ordena el arranque; para esperar disponibilidad real hace falta `service_healthy` o `service_completed_successfully`. No crea disponibilidad por sí mismo ni tiene relación con el DNS de servicio.",
    exam: "702",
    topic: "702.2",
    lang: "es"
  },
  {
    id: 702039,
    question: "¿Qué instrucción debe ser la primera de un Dockerfile (salvo comentarios o `ARG`) y por qué?",
    options: [
      "`RUN`: instala las dependencias antes que nada.",
      "`CMD`: fija el proceso principal.",
      "`FROM`: define la imagen base sobre la que se apilan las capas.",
      "`COPY`: mete el código en la imagen."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "Toda imagen parte de otra: `FROM` fija esa base y solo después tienen sentido RUN, COPY o CMD. `ARG` puede precederla para parametrizar la propia imagen base.",
    exam: "702",
    topic: "702.3",
    lang: "es"
  },
  {
    id: 702040,
    question: "¿Por qué se recomienda agrupar varios comandos en un solo `RUN` con `&&`?",
    options: [
      "Porque Docker solo permite un `RUN` por Dockerfile.",
      "Porque cada `RUN` crea una capa: agrupar con `&&` reduce el número de capas y el tamaño final.",
      "Porque con `&&` los comandos se ejecutan en paralelo.",
      "Porque así el contenedor arranca más rápido en runtime."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "Cada instrucción genera una capa inmutable; unir instalación y limpieza en la misma capa evita arrastrar residuos. `&&` encadena en secuencia, no en paralelo, y el rendimiento en runtime no depende de eso.",
    exam: "702",
    topic: "702.3",
    lang: "es"
  },
  {
    id: 702041,
    question: "¿Qué diferencia hay entre `COPY` y `ADD`, y cuál se prefiere?",
    options: [
      "`COPY` acepta URLs y descomprime tar; `ADD` solo copia ficheros locales.",
      "Son idénticos; `ADD` es un alias obsoleto de `COPY`.",
      "`COPY` copia del contexto; `ADD` además acepta URLs y descomprime tar: se prefiere `COPY` por su comportamiento explícito.",
      "`ADD` copia solo directorios; `COPY` copia solo ficheros sueltos."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "`ADD` tiene efectos implícitos (descarga y descompresión) que sorprenden y dificultan la auditoría; `COPY` solo copia. Ambos trabajan con el contexto de build, no con rutas arbitrarias del host.",
    exam: "702",
    topic: "702.3",
    lang: "es"
  },
  {
    id: 702042,
    question: "¿Qué hace `EXPOSE 3000` en un Dockerfile?",
    options: [
      "Documenta el puerto que escucha la aplicación; no lo publica: hace falta `-p 3000:3000` en `docker run`.",
      "Publica el puerto 3000 en el host al ejecutar la imagen.",
      "Abre el puerto en el cortafuegos del host.",
      "Obliga a que el proceso escuche en el 3000 o el build falla."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "`EXPOSE` es metadato informativo y lo usan `-P` o las redes de Compose; la publicación real la decide `-p` al ejecutar. No toca el cortafuegos ni valida que el proceso escuche.",
    exam: "702",
    topic: "702.3",
    lang: "es"
  },
  {
    id: 702043,
    question: "Escribe solo la instrucción del Dockerfile (con su argumento) que hace que el proceso se ejecute con el usuario `node`.",
    options: [],
    correct: -1,
    type: "text",
    answer_text: "USER node",
    explanation: "`USER` fija el usuario (y opcionalmente el grupo) de las instrucciones siguientes y del proceso del contenedor; ejecutar sin root reduce el impacto de un compromiso.",
    exam: "702",
    topic: "702.3",
    lang: "es"
  },
  {
    id: 702044,
    question: "¿Qué hace `WORKDIR /app`?",
    options: [
      "Copia el contenido del host a `/app`.",
      "Crea el directorio si no existe y lo fija como directorio de trabajo de las instrucciones siguientes y del proceso del contenedor.",
      "Declara un volumen en `/app`.",
      "Solo afecta a `RUN`, no al proceso de arranque."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "`WORKDIR` crea la ruta y la convierte en el directorio de trabajo persistente de la imagen, incluido el proceso final. Copiar es `COPY` y declarar un punto de montaje es `VOLUME`.",
    exam: "702",
    topic: "702.3",
    lang: "es"
  },
  {
    id: 702045,
    question: "¿Qué diferencia hay entre `ARG` y `ENV` en un Dockerfile?",
    options: [
      "`ENV` solo existe durante el build; `ARG` persiste en runtime.",
      "Son sinónimos: ambos quedan en el contenedor.",
      "`ARG` se usa para los argumentos de `CMD`.",
      "`ARG` define variables solo durante el build; `ENV` persiste en el contenedor en ejecución."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "`ARG` parametriza el build (y no está disponible al ejecutar), mientras que `ENV` queda grabada en la imagen y visible en el contenedor. Los argumentos de `CMD` son otra cosa.",
    exam: "702",
    topic: "702.3",
    lang: "es"
  },
  {
    id: 702046,
    question: "¿Qué dos afirmaciones sobre `ENTRYPOINT` y `CMD` son correctas? (Elige dos.)",
    options: [
      "La forma shell de `CMD` deja `/bin/sh` como PID 1 y el proceso puede no recibir SIGTERM.",
      "`docker run imagen otro-comando` sustituye al `CMD`, no al `ENTRYPOINT`.",
      "`ENTRYPOINT` y `CMD` no pueden coexistir en el mismo Dockerfile.",
      "`CMD` fija el ejecutable y `ENTRYPOINT` aporta los argumentos por defecto."
    ],
    correct: [0, 1],
    type: "multiple",
    answer_text: null,
    explanation: "La forma exec evita el shell intermedio para que el proceso sea PID 1, y lo que se pasa tras el nombre de la imagen reemplaza a `CMD`. Sí pueden coexistir, y los papeles están al revés en la última opción.",
    exam: "702",
    topic: "702.3",
    lang: "es"
  },
  {
    id: 702047,
    question: "¿Qué dos afirmaciones sobre `.dockerignore` son correctas? (Elige dos.)",
    options: [
      "Se evalúa en la raíz del contexto y excluye ficheros que no deben enviarse al motor de build.",
      "Evita que un `.env` con secretos acabe dentro de la imagen y en el registro.",
      "Solo afecta a `docker build`; `podman build` lo ignora.",
      "Reduce la imagen final borrando capas ya creadas."
    ],
    correct: [0, 1],
    type: "multiple",
    answer_text: null,
    explanation: "`.dockerignore` filtra el contexto antes de enviarlo, con lo que acelera el build y evita filtrar secretos o `.git`. Podman también lo respeta y no borra capas: simplemente no las recibe.",
    exam: "702",
    topic: "702.3",
    lang: "es"
  },
  {
    id: 702048,
    question: "¿Por qué `COPY package*.json ./` y `RUN npm ci` deben ir antes que `COPY . .`?",
    options: [
      "Por la caché de capas: si solo cambia el código, la capa de dependencias se reutiliza y `npm ci` no se reejecuta.",
      "Porque `npm ci` exige el código fuente antes de ejecutarse.",
      "Porque `COPY . .` invalidaría la imagen base elegida en `FROM`.",
      "Porque el contexto de build se trunca tras el primer `COPY`."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "La caché reutiliza capas cuya entrada no cambió: separar dependencias (estables) del código (cambiante) evita reinstalar en cada build. Las otras explicaciones son mecánicas falsas de Docker.",
    exam: "702",
    topic: "702.3",
    lang: "es"
  },
  {
    id: 702049,
    question: "¿Qué logra un build multi-stage que termina con `COPY --from=build /app .`?",
    options: [
      "Ejecutar dos contenedores en paralelo en runtime.",
      "Duplicar la imagen base para tener copia de seguridad.",
      "Compartir el volumen de la etapa de build con el host.",
      "Compilar en una etapa con toolchain y copiar solo el artefacto a una imagen final mínima: menos tamaño y menos CVEs."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "La etapa de compilación se descarta y solo su resultado viaja a la imagen final, que no lleva compiladores ni dependencias de build. No afecta al runtime ni comparte volúmenes con el host.",
    exam: "702",
    topic: "702.3",
    lang: "es"
  },
  {
    id: 702050,
    question: "Ejecutas `docker run miapp` sin etiqueta. ¿Qué problema introduces?",
    options: [
      "Ninguno: Docker elige automáticamente la versión estable más reciente.",
      "Se asume `latest`, que es móvil y apunta a la última subida: no sabes qué versión corre en producción.",
      "La imagen se descarga del registro local en lugar de Docker Hub.",
      "El contenedor pierde el descubrimiento DNS por nombre en su red."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "Sin etiqueta se aplica `latest`, que no es «la más estable» sino «la última publicada»: cambia sin avisar y hace irreproducible el despliegue. Versiona con SemVer y despliega siempre el nombre completo.",
    exam: "702",
    topic: "702.3",
    lang: "es"
  },
  {
    id: 702051,
    question: "¿Qué indica el `.` final en `docker build -t 192.168.56.20:5000/api-aula:0.1.0 .`?",
    options: [
      "El directorio donde se guarda la imagen resultante.",
      "El contexto de build: el directorio que se envía al motor y del que `COPY` puede leer.",
      "Que la imagen se publique en el registro actual.",
      "Que se use el Dockerfile del directorio actual y nada más."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "El argumento final es el contexto: todo lo que `COPY` puede incluir sale de ahí (filtrado por `.dockerignore`). Publicar requiere `push` y la imagen se almacena en el almacén del motor, no en el directorio actual.",
    exam: "702",
    topic: "702.3",
    lang: "es"
  },
  {
    id: 702052,
    question: "Construyes `docker build -t api-aula:1.0.0 .` y después ejecutas `docker push api-aula:1.0.0`. ¿Qué ocurre?",
    options: [
      "Se publica en el registro local `192.168.56.20:5000`.",
      "El push funciona siempre porque Docker detecta el registro por el nombre del directorio.",
      "El push apunta a Docker Hub (`docker.io/library/api-aula`) y falla o publica donde no toca: falta el prefijo del registro.",
      "Falla porque falta la etiqueta `latest`."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "Sin prefijo de registro, Docker asume `docker.io` y el espacio `library`; el destino lo determina el nombre, no el directorio. Para el registro del aula hay que etiquetar como `192.168.56.20:5000/api-aula:1.0.0`.",
    exam: "702",
    topic: "702.3",
    lang: "es"
  },
  {
    id: 702053,
    question: "¿Qué efecto tiene `HEALTHCHECK --interval=15s CMD wget -qO- http://localhost:3000/salud || exit 1`?",
    options: [
      "Reinicia el contenedor automáticamente si el comando falla.",
      "Publica el puerto 3000 en el host.",
      "Se ejecuta solo durante el build para validar la imagen.",
      "Docker ejecuta el comando periódicamente y marca el contenedor `(healthy)` o `(unhealthy)` en `docker ps`."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "`HEALTHCHECK` añade una sonda de estado que se ejecuta en el contenedor ya arrancado y alimenta el estado de salud. Por sí sola no reinicia nada: eso depende de la política de reinicio o del orquestador.",
    exam: "702",
    topic: "702.3",
    lang: "es"
  },
  {
    id: 702054,
    question: "Tras `docker login 192.168.56.20:5000`, ¿dónde guarda la CLI las credenciales por defecto?",
    options: [
      "En `~/.docker/config.json`, con el valor en base64 (no cifrado).",
      "En `/etc/docker/daemon.json`, cifradas con la clave del host.",
      "En el registro, que devuelve un token permanente al CLI.",
      "En el keyring del kernel, siempre."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "Docker guarda las credenciales en `~/.docker/config.json` codificadas en base64, lo que equivale a texto plano; para producción se usan credenciales auxiliares (credential helpers). `daemon.json` configura el demonio, no la autenticación.",
    exam: "702",
    topic: "702.3",
    lang: "es"
  },
  {
    id: 702055,
    question: "Un escaneo detecta muchas vulnerabilidades en tu imagen. ¿Qué dos medidas las reducen en el siguiente build? (Elige dos.)",
    options: [
      "Ejecutar el contenedor como root para poder aplicar parches en caliente.",
      "Partir de una base mínima y mantenerla actualizada (`alpine`, `slim`, parches).",
      "Eliminar el toolchain de compilación del resultado usando multi-stage.",
      "Etiquetar siempre como `latest` para recibir la versión corregida."
    ],
    correct: [1, 2],
    type: "multiple",
    answer_text: null,
    explanation: "Menos paquetes en la base y menos herramientas en la imagen final significan menos superficie y menos CVEs. Ejecutar como root amplía el impacto y `latest` no garantiza que la imagen esté corregida.",
    exam: "702",
    topic: "702.3",
    lang: "es"
  },
  {
    id: 702056,
    question: "En el informe de un escáner aparece `CVE-2024-1234 · HIGH · fixed in 1.2.3`. ¿Qué significa?",
    options: [
      "Un error de configuración del registro.",
      "Una licencia incompatible detectada en la imagen.",
      "Un fallo del kernel del host provocado por el contenedor.",
      "Una vulnerabilidad pública conocida, de severidad alta según CVSS, corregida en la versión 1.2.3 del paquete."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "CVE identifica la vulnerabilidad pública, HIGH es su severidad CVSS y el campo de corrección indica la versión que la resuelve. El escáner analiza capas y paquetes de la imagen, no licencias ni el kernel del host.",
    exam: "702",
    topic: "702.3",
    lang: "es"
  },
  {
    id: 702057,
    question: "¿Qué dos afirmaciones sobre BuildKit y buildx son correctas? (Elige dos.)",
    options: [
      "`buildx` exige el demonio de Podman para funcionar.",
      "BuildKit es el motor de build moderno: paraleliza etapas y cachea, y es el predeterminado actual.",
      "`buildx` permite builds multi-arquitectura con `--platform linux/amd64,linux/arm64`.",
      "BuildKit solo funciona si se desactiva la caché de capas."
    ],
    correct: [1, 2],
    type: "multiple",
    answer_text: null,
    explanation: "BuildKit es el motor por defecto de Docker y buildx es su CLI extendida, con builders gestionados y salida multi-arquitectura como manifiesto único. No depende de Podman y la caché es una de sus ventajas.",
    exam: "702",
    topic: "702.3",
    lang: "es"
  },
  {
    id: 702058,
    question: "¿Qué afirmación sobre `podman build` es correcta?",
    options: [
      "Requiere `dockerd` en marcha para poder construir.",
      "Solo acepta ficheros llamados `Containerfile`, nunca `Dockerfile`.",
      "Usa Buildah por debajo, no necesita demonio y acepta `Dockerfile` o `Containerfile` con la misma sintaxis.",
      "No puede producir imágenes OCI, solo imágenes propias de Podman."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "Podman se apoya en Buildah para construir sin daemon y comparte formato con Docker: `Dockerfile` y `Containerfile` son intercambiables. Produce imágenes OCI estándar.",
    exam: "702",
    topic: "702.3",
    lang: "es"
  },
  {
    id: 702059,
    question: "El equipo pide firmar las imágenes para garantizar procedencia e integridad. ¿Qué herramienta y comando encajan?",
    options: [
      "`docker sign 192.168.56.20:5000/api-aula:0.1.0`",
      "`cosign sign 192.168.56.20:5000/api-aula:0.1.0`, que se verifica después con `cosign verify`",
      "`gpg --sign` sobre el Dockerfile del proyecto",
      "`trivy sign 192.168.56.20:5000/api-aula:0.1.0`"
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "cosign (sigstore) firma la referencia de la imagen y `cosign verify` comprueba firma y procedencia; es el estándar junto a Docker Content Trust. Firmar el Dockerfile no garantiza nada sobre la imagen publicada y `docker sign` no existe.",
    exam: "702",
    topic: "702.3",
    lang: "es"
  },
  {
    id: 702060,
    question: "¿Qué dos pasos son necesarios para publicar `miapp:1.0.0` en el registro local `192.168.56.20:5000`? (Elige dos.)",
    options: [
      "Etiquetarla con el nombre completo: `docker tag miapp:1.0.0 192.168.56.20:5000/miapp:1.0.0`.",
      "Exportarla con `docker save` y copiar el tar al servidor del registro.",
      "Autenticarse si el registro lo exige (`docker login 192.168.56.20:5000`) y ejecutar `docker push` con el nombre completo.",
      "Reconstruirla con `docker commit` para cada etiqueta."
    ],
    correct: [0, 2],
    type: "multiple",
    answer_text: null,
    explanation: "El destino del push lo fija el nombre de la imagen, así que hay que etiquetarla con el prefijo del registro, autenticarse si procede y hacer `push`. `docker save` mueve ficheros tar, no publica en un registro, y `commit` crea imágenes desde contenedores.",
    exam: "702",
    topic: "702.3",
    lang: "es"
  }
];
