// Banco de preguntas — Tema 701 «Ingeniería de software» (examen LPI DevOps Tools Engineer 701-200)
// 60 preguntas · distribución 701.1×18 · 701.2×9 · 701.3×18 · 701.4×9 · 701.5×6 · 2026-12-01

window.questions_701 = [
  {
    id: 701001,
    question: "Una empresa quiere que sus servicios escalen de forma independiente y se desplieguen sin afectarse entre sí. ¿Qué característica arquitectónica es la más determinante para conseguirlo?",
    options: [
      "Compartir una única base de datos entre todos los módulos para simplificar la consistencia.",
      "Diseñar servicios con acoplamiento flojo y despliegues independientes.",
      "Compilar todos los servicios en un único binario para reducir el número de despliegues.",
      "Mantener la sesión del usuario en la memoria del contenedor que atendió la petición."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "El acoplamiento flojo permite desplegar y escalar cada servicio por separado. La base de datos compartida y el estado en memoria vuelven a acoplar los ciclos de vida, y el binario único es la definición misma de monolito.",
    exam: "701",
    topic: "701.1",
    lang: "es"
  },
  {
    id: 701002,
    question: "Según los doce factores (12-factor app), ¿dónde debe residir la configuración que cambia entre entornos, como la URL de la base de datos, las credenciales o el nivel de log?",
    options: [
      "En variables de entorno inyectadas en tiempo de ejecución.",
      "En constantes dentro del código, con condicionales según el entorno.",
      "En un fichero incluido dentro de la imagen, distinto para cada entorno.",
      "En la base de datos compartida por todas las réplicas de la aplicación."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "El factor III exige separar la configuración del código y obtenerla del entorno. Incluir ficheros distintos por entorno en la imagen rompe la regla de construir una sola imagen idéntica para todos los entornos.",
    exam: "701",
    topic: "701.1",
    lang: "es"
  },
  {
    id: 701003,
    question: "Un cliente debe modificar únicamente el precio de un producto ya existente. ¿Qué petición REST es la más adecuada?",
    options: [
      "`GET /api/productos/42` con la cabecera `Accept: application/json`",
      "`PUT /api/productos/42` enviando el recurso completo",
      "`PATCH /api/productos/42` enviando solo el campo `precio`",
      "`POST /api/productos/42` enviando el nuevo precio"
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "PATCH aplica una modificación parcial sobre el recurso. PUT reemplaza el recurso completo y podría borrar los campos omitidos, y POST sobre un recurso existente no tiene la semántica de actualización.",
    exam: "701",
    topic: "701.1",
    lang: "es"
  },
  {
    id: 701004,
    question: "¿Qué dos propiedades son propias de una aplicación nativa de la nube? (Elige dos.)",
    options: [
      "Imagen inmutable que se reemplaza en cada despliegue en lugar de parchearse.",
      "Configuración embebida en la imagen para garantizar la reproducibilidad.",
      "Configuración inyectada mediante variables de entorno.",
      "Estado de sesión guardado en la memoria de cada instancia.",
      "Registro de eventos en ficheros locales dentro del contenedor."
    ],
    correct: [0, 2],
    type: "multiple",
    answer_text: null,
    explanation: "Inmutabilidad y configuración por entorno son pilares del diseño cloud native. La sesión en memoria impide el escalado horizontal y los logs en ficheros locales se pierden al recrear el contenedor: deben escribirse en la salida estándar.",
    exam: "701",
    topic: "701.1",
    lang: "es"
  },
  {
    id: 701005,
    question: "¿Cómo debe registrar eventos una aplicación pensada para ejecutarse en contenedores?",
    options: [
      "Escribiendo en `/var/log/app.log` dentro del contenedor.",
      "Escribiendo en stdout y stderr para que la plataforma los recoja.",
      "Enviando los logs por correo al equipo de operaciones.",
      "Guardándolos en la base de datos de negocio."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "El patrón 12-factor trata los logs como flujos de eventos: la aplicación escribe en la salida estándar y el runtime o el agente los centraliza. Un fichero dentro de la capa de escritura desaparece al recrear el contenedor.",
    exam: "701",
    topic: "701.1",
    lang: "es"
  },
  {
    id: 701006,
    question: "¿Qué verbo HTTP NO es idempotente, de modo que repetir la misma petición puede crear recursos duplicados?",
    options: [
      "GET",
      "PUT",
      "DELETE",
      "POST"
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "POST sobre una colección crea un recurso nuevo en cada llamada. GET, PUT y DELETE pueden repetirse sin que el resultado final cambie, que es precisamente la definición de idempotencia.",
    exam: "701",
    topic: "701.1",
    lang: "es"
  },
  {
    id: 701007,
    question: "¿Por qué se considera problemático que varios microservicios compartan el mismo esquema de base de datos?",
    options: [
      "Porque impide utilizar SQL en los servicios.",
      "Porque las bases relacionales no admiten más de un usuario simultáneo.",
      "Porque acopla los servicios: un cambio de esquema obliga a coordinarlos y desplegarlos juntos.",
      "Porque obliga a externalizar la sesión en Redis."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "La base de datos por servicio preserva la autonomía de cada microservicio. Compartir esquema reintroduce el acoplamiento del monolito y exige migraciones y despliegues coordinados.",
    exam: "701",
    topic: "701.1",
    lang: "es"
  },
  {
    id: 701008,
    question: "Según el modelo build–release–run de las aplicaciones 12-factor, ¿qué dos prácticas son correctas? (Elige dos.)",
    options: [
      "Recompilar el código en cada entorno para adaptarlo a sus particularidades.",
      "Construir una vez un artefacto versionado e inmutable.",
      "Editar ficheros a mano en el servidor de producción para corregir la release.",
      "Combinar ese artefacto con la configuración de cada entorno en una release identificable."
    ],
    correct: [1, 3],
    type: "multiple",
    answer_text: null,
    explanation: "El build produce un artefacto inmutable; la release lo combina con la configuración del entorno y el run lo ejecuta. Recompilar o editar en producción rompe la trazabilidad entre lo probado y lo desplegado.",
    exam: "701",
    topic: "701.1",
    lang: "es"
  },
  {
    id: 701009,
    question: "El nuevo código necesita una columna que aún no existe en la base de datos. ¿Qué orden de despliegue es el seguro?",
    options: [
      "Desplegar primero el código y, si falla, crear la columna en caliente.",
      "Bajar la aplicación, borrar la tabla y recrearla con el esquema final.",
      "Crear la columna en producción a mano, sin script versionado.",
      "Añadir el esquema compatible (expand), migrar los datos y retirar lo antiguo (contract) después de desplegar."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "El patrón expand → migrate → contract mantiene la compatibilidad durante el despliegue y permite revertir. Los cambios manuales o destructivos impiden reproducir el entorno y arriesgan pérdida de datos.",
    exam: "701",
    topic: "701.1",
    lang: "es"
  },
  {
    id: 701010,
    question: "¿Qué distingue a los microservicios de una arquitectura SOA tradicional?",
    options: [
      "Que los microservicios no se comunican por red.",
      "Que la SOA obliga a usar un único lenguaje de programación.",
      "Que los microservicios son servicios pequeños, autónomos y desplegables de forma independiente.",
      "Que los microservicios comparten siempre una base de datos única."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "La SOA ya organiza el sistema en servicios con contrato; los microservicios llevan la idea a una granularidad fina con despliegue y ciclo de vida independientes. La comunicación sigue siendo por red y cada servicio tiende a su propio almacén.",
    exam: "701",
    topic: "701.1",
    lang: "es"
  },
  {
    id: 701011,
    question: "¿Qué significa que una API REST sea sin estado?",
    options: [
      "Que no puede utilizar bases de datos.",
      "Que el servidor debe recordar la última petición de cada usuario.",
      "Que las respuestas no pueden incluir JSON.",
      "Que cada petición incluye toda la información necesaria y el servidor no guarda contexto del cliente entre peticiones."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "Sin estado significa que el servidor no conserva contexto de sesión: la autenticación viaja en cada petición, por ejemplo como token. Así cualquier réplica puede atender cualquier petición.",
    exam: "701",
    topic: "701.1",
    lang: "es"
  },
  {
    id: 701012,
    question: "En REST, ¿qué verbo HTTP se emplea para crear un recurso nuevo dentro de una colección? Escribe solo el verbo, en mayúsculas.",
    options: [],
    correct: -1,
    type: "text",
    answer_text: "POST",
    explanation: "POST sobre la colección, por ejemplo `POST /api/productos`, crea un recurso y suele devolver 201 Created con la URI del recurso. PUT se reserva para reemplazar un recurso existente en una URI ya conocida.",
    exam: "701",
    topic: "701.1",
    lang: "es"
  },
  {
    id: 701013,
    question: "¿Qué implica el principio de servidores inmutables?",
    options: [
      "Parchear la máquina en caliente y reiniciar los servicios afectados.",
      "No aplicar nunca actualizaciones de seguridad para no alterar el servidor.",
      "Construir una imagen nueva con los cambios y reemplazar la instancia anterior.",
      "Mantener la misma instancia durante años para conservar su estado."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "La inmutabilidad elimina la deriva de configuración: la instancia no se modifica, se sustituye por otra construida y probada. Parchear en caliente produce servidores únicos e irreproducibles.",
    exam: "701",
    topic: "701.1",
    lang: "es"
  },
  {
    id: 701014,
    question: "Al migrar un monolito heredado hacia servicios, ¿qué riesgo es más característico?",
    options: [
      "El acoplamiento oculto: dependencias de librerías antiguas y de una base de datos compartida entre módulos.",
      "Que el monolito deje de compilar automáticamente al crear el primer repositorio.",
      "Que Git deje de funcionar con repositorios grandes.",
      "Que desaparezca la necesidad de pruebas automatizadas."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "El legado esconde dependencias entre módulos y con el esquema compartido, lo que obliga a migrar por partes y mantener ventanas de compatibilidad. Las pruebas automatizadas, lejos de desaparecer, se vuelven más necesarias.",
    exam: "701",
    topic: "701.1",
    lang: "es"
  },
  {
    id: 701015,
    question: "¿Cómo se relacionan Agile y DevOps?",
    options: [
      "Agile automatiza la infraestructura y DevOps organiza los sprints.",
      "Son sinónimos: ambos describen únicamente el uso de contenedores.",
      "Agile organiza el trabajo de desarrollo en iteraciones cortas; DevOps extiende la colaboración y la automatización a todo el ciclo de vida.",
      "DevOps sustituye a Agile porque elimina la necesidad de iteraciones."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "Agile aporta el ciclo iterativo y la entrega frecuente de valor; DevOps lo hace sostenible eliminando el muro entre desarrollo y operaciones mediante automatización y responsabilidad compartida.",
    exam: "701",
    topic: "701.1",
    lang: "es"
  },
  {
    id: 701016,
    question: "¿Qué dos problemas causa guardar la sesión de usuario en la memoria local de una instancia? (Elige dos.)",
    options: [
      "El estado se sincroniza automáticamente entre todas las réplicas.",
      "Las peticiones atendidas por otra réplica no encuentran la sesión.",
      "Se impide escalar horizontalmente sin afinidad o réplicas con estado.",
      "La sesión sobrevive al reinicio del contenedor."
    ],
    correct: [1, 2],
    type: "multiple",
    answer_text: null,
    explanation: "La memoria no se comparte entre réplicas ni sobrevive a la recreación del contenedor. La solución es externalizar el estado (Redis, base de datos) o usar tokens firmados sin estado.",
    exam: "701",
    topic: "701.1",
    lang: "es"
  },
  {
    id: 701017,
    question: "¿Qué describe el desarrollo guiado por pruebas (TDD)?",
    options: [
      "Escribir las pruebas después de desplegar en producción.",
      "Sustituir las pruebas unitarias por revisiones manuales del equipo.",
      "Generar las pruebas automáticamente a partir de los logs de producción.",
      "Escribir primero una prueba que falla, luego el código mínimo que la hace pasar y después refactorizar."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "El ciclo rojo–verde–refactor convierte las pruebas en la especificación del comportamiento y en la red de seguridad de la entrega continua. Escribirlas al final o sustituirlas por revisiones manuales elimina esa garantía.",
    exam: "701",
    topic: "701.1",
    lang: "es"
  },
  {
    id: 701018,
    question: "Un servicio escribe en su propio sistema de ficheros los documentos que suben los usuarios. ¿Qué ocurre al recrear el contenedor?",
    options: [
      "Se pierden los ficheros, salvo que se usen volúmenes o almacenamiento externo.",
      "Nada: la capa de escritura es persistente por diseño.",
      "Los ficheros se replican automáticamente en el resto de réplicas.",
      "El orquestador los mueve a la imagen base antes de destruirlo."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "La capa de escritura de un contenedor es efímera y local a la instancia. Los datos deben ir a un volumen o, mejor para contenido compartido entre réplicas, a almacenamiento de objetos.",
    exam: "701",
    topic: "701.1",
    lang: "es"
  },
  {
    id: 701019,
    question: "Un proveedor ejecuta tu aplicación web a partir del código y las variables de entorno, y gestiona el sistema operativo, el runtime y el escalado. ¿Qué modelo de servicio es?",
    options: [
      "IaaS",
      "PaaS",
      "SaaS",
      "FaaS"
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "En PaaS el proveedor gestiona la plataforma (sistema operativo y runtime) y tú aportas código y datos. En IaaS administrarías el sistema operativo, y en FaaS el modelo sería por funciones disparadas por eventos.",
    exam: "701",
    topic: "701.2",
    lang: "es"
  },
  {
    id: 701020,
    question: "¿Qué característica define a FaaS (Function as a Service)?",
    options: [
      "El código se ejecuta como funciones disparadas por eventos, con escalado gestionado y posible escala a cero.",
      "Se alquilan máquinas virtuales con acceso root al sistema operativo.",
      "El proveedor instala y administra tu base de datos relacional.",
      "El usuario gestiona el hipervisor y la red virtual."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "FaaS ejecuta unidades de código por evento y factura solo el tiempo de ejecución; el escalado y el runtime son responsabilidad del proveedor. Alquilar una VM es IaaS y una base gestionada es un servicio PaaS.",
    exam: "701",
    topic: "701.2",
    lang: "es"
  },
  {
    id: 701021,
    question: "¿Qué dos afirmaciones describen el almacenamiento de objetos? (Elige dos.)",
    options: [
      "Organiza los datos en una jerarquía real de directorios y enlaces simbólicos.",
      "Guarda objetos formados por datos y metadatos en contenedores lógicos llamados buckets.",
      "Se accede por API HTTP usando una clave única por objeto.",
      "Solo puede montarse como disco local del servidor de aplicaciones."
    ],
    correct: [1, 2],
    type: "multiple",
    answer_text: null,
    explanation: "El almacenamiento de objetos no usa jerarquía de directorios: cada objeto tiene clave y metadatos y se sirve por API, lo que permite escalar a petabytes. El acceso se controla con ACL o políticas IAM.",
    exam: "701",
    topic: "701.2",
    lang: "es"
  },
  {
    id: 701022,
    question: "Se necesita que cada tarea de renderizado la procese exactamente un trabajador. ¿Qué mecanismo es el adecuado?",
    options: [
      "Un tema pub/sub como Kafka, para que todos los suscriptores la reciban.",
      "Un bucket S3 con notificaciones a todos los nodos.",
      "Una CDN que distribuya la tarea geográficamente.",
      "Una cola como RabbitMQ o SQS, donde cada mensaje lo consume un único trabajador."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "La cola reparte trabajo entre consumidores competidores: un mensaje, un consumidor. Pub/sub difunde el evento a todos los suscriptores, útil para invalidar cachés o distribuir logs, pero no para repartir tareas.",
    exam: "701",
    topic: "701.2",
    lang: "es"
  },
  {
    id: 701023,
    question: "¿Qué tipo de base de datos elegirías para almacenar métricas con marca temporal y consultarlas por rangos de tiempo?",
    options: [
      "Una de series temporales como InfluxDB.",
      "Una relacional con joins complejos entre tablas.",
      "Una documental como MongoDB.",
      "Un almacén de objetos compatible S3."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "Las bases de series temporales están optimizadas para escrituras masivas indexadas por tiempo y para agregaciones por ventanas. Es el almacén habitual de las métricas que se estudian en el tema de observabilidad.",
    exam: "701",
    topic: "701.2",
    lang: "es"
  },
  {
    id: 701024,
    question: "¿Para qué encaja mejor una base clave-valor como Redis en una aplicación con varias réplicas?",
    options: [
      "Para guardar el catálogo de productos con integridad referencial.",
      "Para almacenar las imágenes y los vídeos que suben los usuarios.",
      "Para caché y sesiones compartidas con latencia muy baja y expiración TTL.",
      "Para ejecutar funciones sin servidor ante eventos."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "Redis ofrece acceso en memoria por clave, con TTL, ideal para caché y sesiones externalizadas. Un catálogo con integridad referencial pide una base relacional y los binarios van a almacenamiento de objetos.",
    exam: "701",
    topic: "701.2",
    lang: "es"
  },
  {
    id: 701025,
    question: "¿Qué dos ejemplos corresponden a SaaS? (Elige dos.)",
    options: [
      "Un servicio de correo corporativo que se usa únicamente a través del navegador.",
      "Una máquina virtual en la que tú instalas el sistema operativo.",
      "Una función que se ejecuta al subir un fichero a un bucket.",
      "Un servicio de repositorios Git alojado del que solo configuras el uso."
    ],
    correct: [0, 3],
    type: "multiple",
    answer_text: null,
    explanation: "En SaaS el proveedor gestiona todo el stack y tú solo usas y configuras la aplicación. La máquina virtual es IaaS y la función disparada por evento es FaaS.",
    exam: "701",
    topic: "701.2",
    lang: "es"
  },
  {
    id: 701026,
    question: "¿Qué problema resuelve principalmente una red de distribución de contenidos (CDN)?",
    options: [
      "La persistencia de las sesiones de usuario entre réplicas.",
      "Servir contenido estático desde cachés cercanas al usuario, reduciendo latencia y carga del origen.",
      "Ejecutar el código de backend en el borde sin contenedores.",
      "Sustituir la base de datos relacional por réplicas de solo lectura."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "La CDN acerca copias en caché del contenido estático al usuario y descarga el servidor de origen. No conviene cachear sin control contenido personalizado o dinámico, porque exigiría invalidación constante.",
    exam: "701",
    topic: "701.2",
    lang: "es"
  },
  {
    id: 701027,
    question: "¿Cuál es el principio básico de una gestión de identidades y accesos (IAM) en la nube?",
    options: [
      "Dar permisos de administrador a todas las cuentas para evitar bloqueos.",
      "Definir identidades y políticas con el mínimo privilegio necesario y autenticación fuerte.",
      "Usar una única clave de API compartida por todos los servicios.",
      "Desactivar la MFA para agilizar los despliegues automatizados."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "IAM asigna permisos explícitos a usuarios, roles y cuentas de servicio siguiendo el mínimo privilegio. Compartir credenciales o conceder administración general impide auditar y amplía el impacto de una filtración.",
    exam: "701",
    topic: "701.2",
    lang: "es"
  },
  {
    id: 701028,
    question: "¿Cuál es el flujo correcto de un cambio en Git hasta el repositorio remoto?",
    options: [
      "working tree → staging → repositorio local → remoto",
      "working tree → repositorio local → staging → remoto",
      "staging → working tree → remoto → repositorio local",
      "repositorio local → working tree → staging → remoto"
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "`git add` lleva los cambios al índice (staging), `git commit` los confirma en el repositorio local y `git push` los publica en el remoto. Sin commit, el push no tiene nada que enviar.",
    exam: "701",
    topic: "701.3",
    lang: "es"
  },
  {
    id: 701029,
    question: "¿Qué hace el comando `git switch -c feature/api`?",
    options: [
      "Crea la rama `feature/api` y cambia a ella.",
      "Cambia a `feature/api`, que debe existir previamente.",
      "Borra la rama `feature/api` y vuelve a `main`.",
      "Crea una etiqueta llamada `feature/api` en el commit actual."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "La opción `-c` (create) crea la rama a partir de HEAD y mueve el working tree a ella. Sin `-c`, `git switch` solo cambia entre ramas existentes; el equivalente antiguo es `git checkout -b`.",
    exam: "701",
    topic: "701.3",
    lang: "es"
  },
  {
    id: 701030,
    question: "¿Qué diferencia hay entre `git fetch` y `git pull`?",
    options: [
      "`fetch` descarga y fusiona; `pull` solo descarga.",
      "Son idénticos desde Git 2.23, solo cambia el nombre.",
      "`fetch` descarga objetos y referencias sin tocar el working tree; `pull` descarga e integra en la rama actual.",
      "`pull` solo funciona en repositorios con submódulos."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "`fetch` actualiza las referencias remotas para que revises los cambios antes de integrarlos; `pull` equivale a `fetch` seguido de `merge` o `rebase`. Por eso `pull` puede provocar conflictos y `fetch` no.",
    exam: "701",
    topic: "701.3",
    lang: "es"
  },
  {
    id: 701031,
    question: "¿Qué dos afirmaciones sobre `git rebase` son correctas? (Elige dos.)",
    options: [
      "Reaplica los commits de tu rama sobre otra base, produciendo una historia lineal.",
      "Crea siempre un commit de fusión con dos padres.",
      "Reescribe los hashes de los commits reaplicados.",
      "Es seguro utilizarlo en ramas compartidas que otros ya han descargado."
    ],
    correct: [0, 2],
    type: "multiple",
    answer_text: null,
    explanation: "El rebase reaplica los commits sobre la nueva base, de ahí que cambien sus hashes; por eso no debe usarse en ramas publicadas que otros estén usando. El commit de fusión con dos padres lo crea `git merge`.",
    exam: "701",
    topic: "701.3",
    lang: "es"
  },
  {
    id: 701032,
    question: "Tras un merge aparece un conflicto en un fichero. ¿Cuál es la secuencia correcta para resolverlo?",
    options: [
      "`git push --force` para imponer tu versión sobre la del compañero.",
      "Borrar el directorio `.git` y volver a clonar desde el remoto.",
      "Ejecutar `git merge --abort` y no fusionar nunca esa rama.",
      "Editar el fichero dejando el contenido final, `git add` y `git commit`."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "Resolver un conflicto consiste en editar los marcadores `<<<<<<<`, `=======` y `>>>>>>>`, dejar la versión final, añadirla al índice y confirmar. `--force` destruye el trabajo ajeno y clonar de nuevo pierde los cambios locales.",
    exam: "701",
    topic: "701.3",
    lang: "es"
  },
  {
    id: 701033,
    question: "Has creado la etiqueta `git tag -a v1.2.0 -m «release»`, pero no aparece en Gitea. ¿Por qué?",
    options: [
      "Las etiquetas anotadas no pueden publicarse en un remoto.",
      "Hay que convertirla antes en rama con `git branch`.",
      "Falta publicarla de forma explícita: `git push origin v1.2.0`.",
      "Las etiquetas solo se suben al ejecutar `git pull`."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "`git tag` crea la etiqueta solo en el repositorio local, y `git push` no envía etiquetas salvo con `--tags` o indicándolas. Hasta que no se publica, no existe en el remoto.",
    exam: "701",
    topic: "701.3",
    lang: "es"
  },
  {
    id: 701034,
    question: "¿Qué efecto tiene `git reset --soft HEAD~1`?",
    options: [
      "Elimina el último commit, pero deja sus cambios en el staging para volver a confirmarlos.",
      "Elimina el último commit y descarta también sus cambios del working tree.",
      "Crea un commit nuevo que invierte los cambios del último commit.",
      "Mueve la rama al commit anterior y borra el fichero `.gitignore`."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "`--soft` mueve HEAD sin tocar el índice ni el working tree, así que los cambios quedan preparados para un nuevo commit. `--hard` sí los descarta, y crear un commit inverso es `git revert`.",
    exam: "701",
    topic: "701.3",
    lang: "es"
  },
  {
    id: 701035,
    question: "¿Qué comando deshace un commit ya publicado sin reescribir el historial de la rama?",
    options: [
      "`git reset --hard HEAD~1`",
      "`git rebase -i HEAD~2`",
      "`git revert <commit>`",
      "`git commit --amend`"
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "`git revert` crea un commit nuevo que aplica el cambio inverso, por lo que es seguro en ramas compartidas. `reset`, `rebase` y `amend` reescriben la historia y obligarían a forzar el push.",
    exam: "701",
    topic: "701.3",
    lang: "es"
  },
  {
    id: 701036,
    question: "Necesitas llevar un único commit de `main` a la rama `release` sin traer el resto de cambios. ¿Qué comando usas?",
    options: [
      "`git cherry-pick <hash>`",
      "`git merge main`",
      "`git clone --single-branch`",
      "`git submodule update`"
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "`cherry-pick` aplica el cambio de un commit concreto sobre la rama actual creando un commit nuevo. Un merge traería todos los cambios de `main` y los otros dos comandos no seleccionan commits.",
    exam: "701",
    topic: "701.3",
    lang: "es"
  },
  {
    id: 701037,
    question: "¿Qué dos comandos publican contenido nuevo en el remoto `origin`? (Elige dos.)",
    options: [
      "`git push -u origin feature/api`",
      "`git fetch origin`",
      "`git push origin v1.0.0`",
      "`git remote -v`"
    ],
    correct: [0, 2],
    type: "multiple",
    answer_text: null,
    explanation: "`push` envía los commits de una rama o una etiqueta concreta al remoto, y `-u` además enlaza la rama local con la remota. `fetch` solo descarga y `remote -v` únicamente muestra las URL configuradas.",
    exam: "701",
    topic: "701.3",
    lang: "es"
  },
  {
    id: 701038,
    question: "¿Para qué sirve `git remote add origin URL`?",
    options: [
      "Para clonar el repositorio en un directorio nuevo.",
      "Para crear una rama local llamada `origin`.",
      "Para descargar todos los objetos del repositorio remoto.",
      "Para registrar `origin` como nombre del repositorio remoto y poder hacer push y pull contra esa URL."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "`remote add` solo guarda el alias y la URL; no descarga nada ni crea ramas. Después se usa `git fetch` o `git push -u origin main` para sincronizar.",
    exam: "701",
    topic: "701.3",
    lang: "es"
  },
  {
    id: 701039,
    question: "Has clonado un repositorio con submódulos y sus carpetas están vacías. ¿Qué comando las rellena?",
    options: [
      "`git submodule update --init --recursive`",
      "`git pull --tags`",
      "`git rebase --recurse`",
      "`git clone --bare`"
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "El clon no inicializa los submódulos por defecto; `--init` registra los definidos en `.gitmodules` y `--recursive` desciende a los anidados. `--bare` crea un repositorio sin working tree.",
    exam: "701",
    topic: "701.3",
    lang: "es"
  },
  {
    id: 701040,
    question: "¿Qué dos elementos forman parte del directorio `.git/`? (Elige dos.)",
    options: [
      "Los ficheros editables del working tree.",
      "Los objetos inmutables: blobs, trees y commits.",
      "Las referencias, como las ramas y HEAD.",
      "Una copia completa del repositorio remoto con sus hooks."
    ],
    correct: [1, 2],
    type: "multiple",
    answer_text: null,
    explanation: "`.git/` es la base de datos del repositorio: objetos direccionados por contenido y referencias que apuntan a ellos. El working tree está fuera del directorio y el remoto no se copia dentro.",
    exam: "701",
    topic: "701.3",
    lang: "es"
  },
  {
    id: 701041,
    question: "Has añadido `*.log` a `.gitignore`, pero un fichero ya versionado sigue apareciendo en `git status`. ¿Por qué?",
    options: [
      "`.gitignore` no admite patrones con asterisco.",
      "`.gitignore` solo afecta a ficheros sin seguimiento; hay que sacarlo del índice con `git rm --cached`.",
      "Hay que reiniciar el repositorio con `git init` para recargar las reglas.",
      "Los ficheros de log nunca se pueden ignorar en Git."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "`.gitignore` excluye ficheros que aún no están en el índice; si ya está versionado, Git continúa rastreándolo. `git rm --cached fichero` lo quita del índice conservándolo en disco.",
    exam: "701",
    topic: "701.3",
    lang: "es"
  },
  {
    id: 701042,
    question: "¿Qué comando descarga los objetos y referencias del remoto sin integrarlos en tu rama actual? Escribe solo el comando.",
    options: [],
    correct: -1,
    type: "text",
    answer_text: "git fetch",
    explanation: "`git fetch` actualiza las referencias remotas, por ejemplo `origin/main`, y deja que tú decidas cuándo integrar. `git pull` haría además merge o rebase sobre la rama actual.",
    exam: "701",
    topic: "701.3",
    lang: "es"
  },
  {
    id: 701043,
    question: "¿Qué diferencia a Git de un SCM centralizado como SVN o CVS?",
    options: [
      "En Git el historial completo vive únicamente en el servidor.",
      "En SVN se puede hacer commit sin conexión al servidor.",
      "En Git cada clon es un repositorio completo con todo el historial y se puede trabajar sin conexión.",
      "Git no admite ramas ni etiquetas."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "Git es distribuido: cada clon contiene todos los objetos y referencias, y el servidor es un par de sincronización más. SVN y CVS son centralizados y dependen del servidor para casi cualquier operación.",
    exam: "701",
    topic: "701.3",
    lang: "es"
  },
  {
    id: 701044,
    question: "¿Qué ocurre en un merge fast-forward?",
    options: [
      "Se crea un commit de fusión con dos padres.",
      "Se produce siempre un conflicto que hay que resolver a mano.",
      "Se reescriben los hashes de la rama integrada.",
      "Git avanza el puntero de la rama destino hasta el commit integrado, sin crear commit de merge."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "Si la rama destino no ha divergido, basta con mover su puntero hacia delante. El commit de fusión aparece cuando ambas ramas tienen commits propios, y con `--no-ff` se fuerza ese commit.",
    exam: "701",
    topic: "701.3",
    lang: "es"
  },
  {
    id: 701045,
    question: "¿Qué dos afirmaciones sobre los submódulos de Git son ciertas? (Elige dos.)",
    options: [
      "El superproyecto registra un commit concreto del submódulo, no un rango de versiones.",
      "Su configuración se describe en el fichero `.gitmodules`.",
      "Se actualizan automáticamente con cada `git pull` del superproyecto.",
      "Duplican todo el historial del submódulo dentro del árbol del superproyecto."
    ],
    correct: [0, 1],
    type: "multiple",
    answer_text: null,
    explanation: "Un submódulo es una referencia anclada a un commit, descrita en `.gitmodules`. Actualizarlo exige `git submodule update`, y el historial permanece en su propio repositorio.",
    exam: "701",
    topic: "701.3",
    lang: "es"
  },
  {
    id: 701046,
    question: "En un pipeline de integración continua, ¿qué orden refleja mejor las etapas habituales?",
    options: [
      "Desplegar en producción → compilar → ejecutar pruebas.",
      "Etiquetar la versión → borrar el repositorio → compilar.",
      "Compilar → pruebas unitarias → pruebas de integración → empaquetar el artefacto.",
      "Probar en producción → compilar en local → subir a Git."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "CI integra cada cambio pasando build y pruebas antes de publicar el artefacto, de modo que el fallo se detecta en minutos. Desplegar antes de probar invierte el propósito del pipeline.",
    exam: "701",
    topic: "701.4",
    lang: "es"
  },
  {
    id: 701047,
    question: "¿Qué función cumple un repositorio de artefactos como Nexus o Artifactory?",
    options: [
      "Sustituir a Git como control de versiones del código fuente.",
      "Almacenar y versionar artefactos y dependencias, pudiendo actuar como proxy-caché de repositorios públicos.",
      "Ejecutar las pruebas unitarias del pipeline.",
      "Servir únicamente imágenes de sistemas operativos."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "El registro guarda los artefactos del build y las dependencias descargadas; como proxy-caché evita descargas repetidas y aísla el build de caídas externas. El código fuente sigue viviendo en Git.",
    exam: "701",
    topic: "701.4",
    lang: "es"
  },
  {
    id: 701048,
    question: "Con versionado semántico, acabas de añadir funcionalidad nueva compatible con la anterior y no has corregido errores. ¿Qué componente incrementas en `2.4.1`?",
    options: [
      "MAJOR, pasando a `3.0.0`",
      "PATCH, pasando a `2.4.2`",
      "MINOR, pasando a `2.5.0`",
      "El sufijo de pre-release, pasando a `2.4.1-rc1`"
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "MINOR añade funcionalidad compatible; MAJOR se reserva para cambios incompatibles y PATCH para correcciones de errores. Los sufijos de pre-release marcan versiones no estables, no nuevas funcionalidades.",
    exam: "701",
    topic: "701.4",
    lang: "es"
  },
  {
    id: 701049,
    question: "¿Qué dos afirmaciones describen GitOps? (Elige dos.)",
    options: [
      "El repositorio Git contiene el estado deseado de la infraestructura y de las aplicaciones.",
      "Un controlador compara continuamente el clúster con ese estado y lo concilia.",
      "Los cambios en producción se aplican editando directamente los nodos.",
      "Requiere desactivar las revisiones por Pull Request para ganar velocidad."
    ],
    correct: [0, 1],
    type: "multiple",
    answer_text: null,
    explanation: "GitOps usa Git como única fuente de verdad y un bucle de reconciliación (Flux, Argo CD) que corrige las desviaciones. Cambiar producción consiste en abrir y fusionar un PR, no en tocar nodos a mano.",
    exam: "701",
    topic: "701.4",
    lang: "es"
  },
  {
    id: 701050,
    question: "¿Qué caracteriza un despliegue blue/green?",
    options: [
      "Mantener dos entornos completos y conmutar todo el tráfico al nuevo cuando está validado.",
      "Enviar un porcentaje pequeño de tráfico a la versión nueva y vigilar sus métricas.",
      "Desplegar el código apagado detrás de una bandera de funcionalidad.",
      "Recompilar la aplicación en producción para cada versión."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "Blue/green conmuta el tráfico de golpe entre dos versiones completas, lo que permite volver atrás cambiando de nuevo el balanceador. El porcentaje pequeño de tráfico es canary y el código apagado es un feature flag.",
    exam: "701",
    topic: "701.4",
    lang: "es"
  },
  {
    id: 701051,
    question: "Se quiere exponer la nueva versión al 5 % de los usuarios y comparar tasas de error antes de extenderla. ¿Qué estrategia es?",
    options: [
      "Blue/green con conmutación total del tráfico.",
      "Feature flag permanente en producción.",
      "Rollback automático ante errores.",
      "Canary release."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "El despliegue canario libera la versión nueva a una fracción del tráfico y decide con métricas si se amplía. Blue/green cambiaría el 100 % del tráfico de una sola vez.",
    exam: "701",
    topic: "701.4",
    lang: "es"
  },
  {
    id: 701052,
    question: "¿Qué ventaja principal aporta un feature flag?",
    options: [
      "Elimina la necesidad de pruebas automatizadas en el pipeline.",
      "Permite desplegar código sin habilitarlo, activándolo por configuración y revirtiendo al instante sin redesplegar.",
      "Sustituye a las ramas de Git en el flujo de trabajo.",
      "Garantiza que el código nuevo nunca contenga errores."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "La bandera separa despliegue de activación: el código llega a producción apagado y se enciende para un segmento o para todos. No sustituye pruebas ni ramas, y no elimina errores por sí misma.",
    exam: "701",
    topic: "701.4",
    lang: "es"
  },
  {
    id: 701053,
    question: "¿Qué fichero define, en la raíz del repositorio, un pipeline declarativo de Jenkins? Escribe solo el nombre del fichero.",
    options: [],
    correct: -1,
    type: "text",
    answer_text: "Jenkinsfile",
    explanation: "Jenkins lee el `Jenkinsfile` versionado junto al código, lo que convierte el pipeline en código revisable. GitLab CI usa `.gitlab-ci.yml` y Gitea o GitHub Actions, ficheros YAML en `.gitea/workflows/` o `.github/workflows/`.",
    exam: "701",
    topic: "701.4",
    lang: "es"
  },
  {
    id: 701054,
    question: "¿Qué diferencia hay entre entrega continua (Continuous Delivery) y despliegue continuo (Continuous Deployment)?",
    options: [
      "En Delivery no se ejecutan pruebas; en Deployment sí.",
      "En Delivery el pipeline deja cada versión lista y el pase a producción es una decisión humana; en Deployment ese último paso también es automático.",
      "En Deployment el artefacto se recompila específicamente para producción.",
      "Son sinónimos exactos y se usan indistintamente."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "Ambas automatizan build, pruebas y publicación del artefacto; la diferencia es quién autoriza el último paso, una persona o el propio pipeline. Recompilar por entorno rompería el principio de artefacto único.",
    exam: "701",
    topic: "701.4",
    lang: "es"
  },
  {
    id: 701055,
    question: "¿Qué dos utilidades aporta una SBOM (Software Bill of Materials)? (Elige dos.)",
    options: [
      "Inventariar los componentes y versiones que componen el producto.",
      "Servir de base para auditar licencias y detectar vulnerabilidades en la cadena de suministro.",
      "Sustituir al fichero de lock en la resolución de dependencias.",
      "Impedir que el software se distribuya sin copyleft."
    ],
    correct: [0, 1],
    type: "multiple",
    answer_text: null,
    explanation: "La SBOM es la lista de materiales del software: qué componentes y versiones llevas dentro, lo que permite auditar licencias y correlacionar CVEs. No resuelve dependencias ni cambia la licencia del producto.",
    exam: "701",
    topic: "701.5",
    lang: "es"
  },
  {
    id: 701056,
    question: "Vas a distribuir un producto propietario que enlaza una biblioteca GPL-3.0. ¿Cuál es la consecuencia legal principal?",
    options: [
      "Ninguna: la GPL solo obliga a quien modifica la biblioteca.",
      "Al distribuir el binario, el conjunto debe licenciarse bajo términos compatibles con la GPL y hay que ofrecer el código fuente.",
      "Basta incluir el texto de la GPL en un fichero sin cambiar la licencia del producto.",
      "La GPL prohíbe expresamente el uso comercial del software."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "La GPL es copyleft fuerte: distribuir una obra derivada obliga a hacerlo bajo la misma licencia y a facilitar el fuente. La GPL no prohíbe cobrar por el software, solo impide cerrar el código que se distribuye.",
    exam: "701",
    topic: "701.5",
    lang: "es"
  },
  {
    id: 701057,
    question: "Ofreces como servicio web, sin distribuir binarios, una versión modificada de un programa AGPL. ¿Qué exige la licencia?",
    options: [
      "Nada, porque no hay distribución de binarios.",
      "Cambiar la licencia del servicio a MIT para cumplir.",
      "Publicar el código fuente de las modificaciones a los usuarios del servicio por red.",
      "Registrar el servicio ante la Fundación del Software Libre."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "La AGPL extiende el copyleft al uso por red: si ofreces el software como servicio, debes poner a disposición el fuente de tus modificaciones. Es la diferencia clave frente a GPL y está pensada para el modelo SaaS.",
    exam: "701",
    topic: "701.5",
    lang: "es"
  },
  {
    id: 701058,
    question: "¿Qué dos licencias se consideran permisivas? (Elige dos.)",
    options: [
      "GPL-3.0",
      "MIT",
      "AGPL-3.0",
      "Apache-2.0"
    ],
    correct: [1, 3],
    type: "multiple",
    answer_text: null,
    explanation: "MIT y Apache-2.0 permiten usar, modificar y redistribuir con atribución; Apache añade además una concesión explícita de patentes. GPL y AGPL son copyleft fuerte e imponen heredar la licencia.",
    exam: "701",
    topic: "701.5",
    lang: "es"
  },
  {
    id: 701059,
    question: "¿Para qué sirve el fichero de bloqueo, como `package-lock.json` o `composer.lock`, y qué se hace con él en Git?",
    options: [
      "Lista solo las dependencias directas y no debe versionarse.",
      "Fija las versiones exactas resueltas para builds reproducibles y se commitea junto al manifiesto.",
      "Sustituye a `package.json` como manifiesto del proyecto.",
      "Contiene el código de las dependencias para no tener que descargarlas."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "El lock congela todo el árbol resuelto, incluidas las dependencias transitivas, para que CI instale exactamente lo mismo. Se versiona; `node_modules` no se commitea y el manifiesto sigue siendo necesario para declarar los rangos.",
    exam: "701",
    topic: "701.5",
    lang: "es"
  },
  {
    id: 701060,
    question: "¿Qué permite la LGPL frente a la GPL?",
    options: [
      "Usar la biblioteca sin ninguna obligación de licencia.",
      "Ofrecer el software como servicio sin publicar las modificaciones.",
      "Impedir cualquier uso comercial del producto que la enlaza.",
      "Enlazar la biblioteca desde un producto propietario si no se modifica la propia biblioteca; el copyleft se limita a ella."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "La LGPL es copyleft débil: las modificaciones a la biblioteca siguen siendo LGPL, pero el programa que la enlaza puede tener otra licencia si respeta las condiciones de enlace. No es una licencia permisiva sin obligaciones.",
    exam: "701",
    topic: "701.5",
    lang: "es"
  }
];
