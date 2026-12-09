// Banco de preguntas — Tema 704: Seguridad, gobernanza y observabilidad
// Simulador LPI DevOps Tools Engineer 701-200
// 60 preguntas (704.1 x18 · 704.2 x26 · 704.3 x9 · 704.4 x7)
// Fecha: 2026-12-01

window.questions_704 = [
  // ───────────────────────── 704.1 · Seguridad nativa de la nube (18) ─────────────────────────
  {
    id: 704001,
    question: "En un modelo de defensa en profundidad organizado por capas (infraestructura, red, aplicación y datos), ¿qué control corresponde a la capa de datos?",
    options: [
      "Reglas de cortafuegos con política por defecto deny en el host.",
      "Validación de entrada y un WAF delante de la API.",
      "Cifrado en tránsito y en reposo, más copias de seguridad verificadas.",
      "Parcheo del hipervisor y auditoría de sudo."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "La capa de datos protege la información con cifrado en tránsito (TLS) y en reposo y con copias verificadas. El cortafuegos pertenece a la red, la validación y el WAF a la aplicación, y el parcheo y sudo a la infraestructura.",
    exam: "704",
    topic: "704.1",
    lang: "es"
  },
  {
    id: 704002,
    question: "El formulario de acceso de un portal recibe miles de intentos con contraseñas distintas cada minuto. ¿Qué control frena ese ataque sin bloquear a los usuarios legítimos?",
    options: [
      "Cifrar la tabla de usuarios en reposo.",
      "Ocultar la cabecera Server de las respuestas HTTP.",
      "Aumentar la longitud mínima de las contraseñas exigida en el registro.",
      "Aplicar límites de tasa por IP y bloqueo temporal tras varios fallos."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "El rate limiting con bloqueo temporal encarece la prueba masiva de credenciales sin afectar al usuario normal. El cifrado en reposo protege los datos si ya hay fuga, y ocultar la versión o exigir contraseñas más largas no detiene los intentos automatizados.",
    exam: "704",
    topic: "704.1",
    lang: "es"
  },
  {
    id: 704003,
    question: "Se publica una CVE crítica en una biblioteca de terceros. ¿Qué elemento permite determinar en minutos si las imágenes ya desplegadas incorporan la versión afectada?",
    options: [
      "El registro de cambios (changelog) del repositorio.",
      "La etiqueta latest de la imagen en el registro.",
      "El diagrama de arquitectura de microservicios.",
      "El SBOM en SPDX o CycloneDX generado en cada build."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "El SBOM es el inventario machine-readable de todos los componentes y sus versiones: cruzarlo con la CVE responde en minutos. El changelog y el diagrama no listan dependencias transitivas con versión, y latest no identifica el contenido real.",
    exam: "704",
    topic: "704.1",
    lang: "es"
  },
  {
    id: 704004,
    question: "¿Qué garantiza un certificado X.509 válido firmado por una CA de confianza?",
    options: [
      "Que la clave privada del titular está custodiada por la CA.",
      "Que la sesión usará obligatoriamente cifrado simétrico con la clave del certificado.",
      "Que el titular puede emitir certificados para cualquier otro dominio.",
      "Que la CA liga una identidad (dominio o servicio) a una clave pública concreta."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "El certificado es una identidad ligada a una clave pública y firmada por una CA: eso construye la confianza jerárquica de la PKI. La clave privada nunca la custodia la CA, el cifrado de sesión lo negocia TLS y solo una CA puede emitir certificados de su jerarquía.",
    exam: "704",
    topic: "704.1",
    lang: "es"
  },
  {
    id: 704005,
    question: "Una aplicación recibe un access_token para llamar a una API y un id_token con la identidad del usuario. ¿Qué descripción de los estándares es correcta?",
    options: [
      "OAuth2 aporta el id_token de identidad y OpenID Connect delega la autorización.",
      "Ambos son mecanismos de RBAC que transportan el rol firmado en el token.",
      "OAuth2 delega la autorización mediante tokens; OpenID Connect añade identidad sobre OAuth2 con el id_token.",
      "El id_token sustituye al segundo factor de autenticación."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "OAuth2 es delegación de autorización con access tokens de alcance limitado; OIDC es la capa de identidad encima, con un id_token que dice quién es el usuario y habilita el SSO. La MFA es un factor independiente y RBAC es un modelo de permisos, no un protocolo de tokens.",
    exam: "704",
    topic: "704.1",
    lang: "es"
  },
  {
    id: 704006,
    question: "¿Qué decisión de acceso solo puede expresarse con ABAC y no con RBAC?",
    options: [
      "Conceder el verbo get sobre pods al rol auditor.",
      "Asignar el rol de administrador del clúster a un grupo de usuarios.",
      "Dar permiso de list sobre servicios al equipo de plataforma.",
      "Permitir ver nóminas solo del centro de trabajo del empleado y solo en horario laboral."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "ABAC decide por atributos del sujeto, del recurso y del entorno (centro de trabajo, hora), lo que permite reglas contextuales. Las otras opciones son permisos estáticos por rol, justo el ámbito de RBAC.",
    exam: "704",
    topic: "704.1",
    lang: "es"
  },
  {
    id: 704007,
    question: "Un Secret de Kubernetes se crea con kubectl create secret generic. ¿Qué afirmación es correcta?",
    options: [
      "El valor se guarda cifrado con la clave del kubelet.",
      "El Secret se inyecta automáticamente en todos los pods del namespace.",
      "El valor viaja y se almacena en base64, que es codificación y no cifrado.",
      "El Secret no puede montarse como variable de entorno, solo como volumen."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "Base64 solo codifica: quien lee el objeto puede decodificarlo. Para cifrado en reposo hace falta EncryptionConfiguration en el API server. El Secret debe referenciarse explícitamente (env o volumen) y admite ambas formas de inyección.",
    exam: "704",
    topic: "704.1",
    lang: "es"
  },
  {
    id: 704008,
    question: "En una malla de microservicios, ¿qué añade mTLS respecto a TLS convencional?",
    options: [
      "Que el servidor presenta certificado y el cliente también, autenticándose ambos extremos.",
      "Que se deja de necesitar una CA para emitir los certificados.",
      "Que el tráfico se cifra una sola vez en el balanceador de entrada.",
      "Que las contraseñas de los servicios viajan dentro del token OAuth2."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "En mTLS ambos extremos presentan y validan certificado, lo que da autenticación mutua entre servicios. Sigue haciendo falta una CA (o una malla que la gestione) y el cifrado es extremo a extremo, no solo en el balanceador.",
    exam: "704",
    topic: "704.1",
    lang: "es"
  },
  {
    id: 704009,
    question: "¿Qué dos afirmaciones sobre la autenticación multifactor son correctas? (Elige dos.)",
    options: [
      "Combina factores de categorías distintas, como contraseña y código TOTP.",
      "Un segundo factor independiente sigue protegiendo si la contraseña se filtra.",
      "El id_token de OpenID Connect exime de usar MFA.",
      "MFA cifra el canal TLS entre cliente y servidor."
    ],
    correct: [0, 1],
    type: "multiple",
    answer_text: null,
    explanation: "MFA suma factores de naturaleza distinta (algo que sabes, tienes o eres), de modo que el robo de la contraseña no basta. El id_token acredita identidad, no un segundo factor, y el cifrado del canal es competencia de TLS.",
    exam: "704",
    topic: "704.1",
    lang: "es"
  },
  {
    id: 704010,
    question: "En criptografía asimétrica, ¿qué operación se realiza con la clave privada del titular?",
    options: [
      "Cifrar los mensajes que solo el titular podrá leer.",
      "Publicarla en un directorio para que los clientes cifren con ella.",
      "Generar la clave simétrica de cada sesión TLS.",
      "Firmar el hash de un documento para que cualquiera lo verifique con su clave pública."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "La privada firma (cifra el hash) y la pública verifica: eso aporta autenticidad e integridad. Para confidencialidad se cifra con la pública del destinatario, que solo él descifra con su privada; publicar la privada destruiría el modelo.",
    exam: "704",
    topic: "704.1",
    lang: "es"
  },
  {
    id: 704011,
    question: "¿Qué pareja amenaza-mitigación es correcta?",
    options: [
      "Inyección SQL → consultas parametrizadas y validación de entrada.",
      "XSS → consultas parametrizadas contra la base de datos.",
      "Fuerza bruta → cifrado de la base de datos de usuarios.",
      "DoS → ocultar las versiones del servidor web."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "Las consultas parametrizadas separan código y datos y neutralizan la inyección SQL. XSS se mitiga escapando la salida y con CSP; el cifrado en reposo no frena la fuerza bruta y ocultar versiones no evita la denegación de servicio.",
    exam: "704",
    topic: "704.1",
    lang: "es"
  },
  {
    id: 704012,
    question: "Se quiere que el clúster rechace imágenes no firmadas por el pipeline. ¿Qué combinación lo consigue?",
    options: [
      "Etiquetar las imágenes como latest y activar el escaneo periódico.",
      "Publicar el SBOM junto a la imagen y revisarlo manualmente antes de cada despliegue.",
      "Firmar las imágenes con cosign en el pipeline y verificar la firma en un admission controller.",
      "Usar un registro privado con autenticación básica."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "La firma con cosign y su verificación automática en admisión garantizan que solo se despliega lo firmado por el pipeline. El SBOM informa pero no bloquea, y un registro privado autentica el acceso, no la procedencia de la imagen.",
    exam: "704",
    topic: "704.1",
    lang: "es"
  },
  {
    id: 704013,
    question: "¿Qué dos prácticas aplican el principio de menor privilegio? (Elige dos.)",
    options: [
      "Ejecutar los contenedores como root para evitar errores de permisos.",
      "Un Role con verbos get, list y watch para la ServiceAccount de auditoría.",
      "Una cuenta de servicio dedicada por aplicación, con solo los permisos que usa.",
      "Montar el socket de Docker en todos los pods para facilitar el diagnóstico."
    ],
    correct: [1, 2],
    type: "multiple",
    answer_text: null,
    explanation: "Limitar verbos y separar cuentas por aplicación reduce la superficie de cada identidad. Ejecutar como root y exponer el socket de Docker conceden privilegios equivalentes al del host y son lo contrario del mínimo privilegio.",
    exam: "704",
    topic: "704.1",
    lang: "es"
  },
  {
    id: 704014,
    question: "¿Qué dos elementos permiten verificar la composición y la integridad de una imagen antes de desplegarla? (Elige dos.)",
    options: [
      "El SBOM en formato CycloneDX o SPDX.",
      "La firma de la imagen y su verificación con cosign.",
      "La etiqueta latest, que siempre apunta a la versión auditada.",
      "El fichero README del repositorio de la aplicación."
    ],
    correct: [0, 1],
    type: "multiple",
    answer_text: null,
    explanation: "El SBOM describe qué contiene la imagen y la firma acredita quién la construyó y que no se alteró. latest es mutable y no garantiza nada, y el README no es un artefacto verificable de la cadena de suministro.",
    exam: "704",
    topic: "704.1",
    lang: "es"
  },
  {
    id: 704015,
    question: "Escribe solo la opción (incluidos los guiones) de kubectl auth can-i que permite suplantar un usuario o una ServiceAccount al comprobar permisos.",
    options: [],
    correct: -1,
    type: "text",
    answer_text: "--as",
    explanation: "kubectl auth can-i permite añadir --as=usuario o --as=system:serviceaccount:namespace:cuenta para evaluar los permisos como si fuera ese sujeto, sin necesidad de disponer de sus credenciales.",
    exam: "704",
    topic: "704.1",
    lang: "es"
  },
  {
    id: 704016,
    question: "Una clave API se confirma por error en un repositorio público y se elimina en el commit siguiente. ¿Qué actuación es la correcta?",
    options: [
      "Nada: al borrarla del último commit deja de ser accesible.",
      "Cambiar el nombre del repositorio para que nadie encuentre el commit.",
      "Rotar la clave de inmediato y purgar el historial; se considera comprometida.",
      "Añadir la clave a .gitignore y seguir usando el mismo valor."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "Un secreto publicado se considera comprometido aunque se borre después: el historial y las copias pueden conservarlo, así que hay que rotarlo y purgar el historial. Renombrar u ocultar no revoca el valor filtrado.",
    exam: "704",
    topic: "704.1",
    lang: "es"
  },
  {
    id: 704017,
    question: "¿Qué dos afirmaciones sobre OAuth2 y OpenID Connect son correctas? (Elige dos.)",
    options: [
      "OAuth2 permite delegar autorización y emitir access_tokens con alcance limitado.",
      "OIDC sustituye a TLS en la protección del canal.",
      "OpenID Connect añade una capa de identidad con id_token y habilita el SSO.",
      "OAuth2 exige siempre un segundo factor de autenticación."
    ],
    correct: [0, 2],
    type: "multiple",
    answer_text: null,
    explanation: "OAuth2 responde a qué puede hacer un cliente con un recurso (access token con scope) y OIDC a quién es el usuario (id_token), lo que permite SSO. Ninguno cifra el canal ni impone MFA por sí mismo.",
    exam: "704",
    topic: "704.1",
    lang: "es"
  },
  {
    id: 704018,
    question: "¿Qué directiva de /etc/ssh/sshd_config desactiva el acceso con contraseña y deja solo autenticación por clave pública?",
    options: [
      "PermitRootLogin no",
      "PubkeyAuthentication no",
      "PasswordAuthentication no",
      "ChallengeResponseAuthentication yes"
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "PasswordAuthentication no rechaza las contraseñas y obliga a usar clave. PermitRootLogin solo afecta a root, PubkeyAuthentication no desactivaría justo lo que queremos permitir y ChallengeResponseAuthentication habilita preguntas y respuestas interactivas.",
    exam: "704",
    topic: "704.1",
    lang: "es"
  },

  // ───────────────────────────── 704.2 · Monitoreo con Prometheus (26) ─────────────────────────────
  {
    id: 704019,
    question: "¿Cómo obtiene Prometheus las métricas de un servicio instrumentado?",
    options: [
      "El servicio abre una conexión y empuja cada muestra al servidor.",
      "El servidor lee periódicamente el endpoint /metrics del objetivo según scrape_interval.",
      "Un agente instalado en cada host reenvía las métricas por syslog.",
      "El servidor consulta la API de Kubernetes y deduce las métricas."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "El modelo pull hace que Prometheus descubra los objetivos y raspe su /metrics en cada intervalo. No hay agente obligatorio en cada extremo; el push solo se usa con el Pushgateway para casos concretos.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704020,
    question: "¿En qué caso es necesario el Pushgateway?",
    options: [
      "Para servicios de larga vida que ya exponen /metrics.",
      "Para agrupar y enrutar alertas hacia correo o chat.",
      "Para conservar las métricas durante meses en almacenamiento de objetos.",
      "Para jobs por lotes que terminan antes de que Prometheus los llegue a raspar."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "Un job batch puede morir entre dos scrapes, así que empuja su resultado al Pushgateway y el servidor lo recoge de allí. Enrutar alertas es Alertmanager y la retención larga es Thanos.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704021,
    question: "¿Qué función cumple Alertmanager en la pila de Prometheus?",
    options: [
      "Evaluar las expresiones PromQL de las reglas cada intervalo.",
      "Almacenar las series temporales y compactar los bloques.",
      "Traducir métricas de terceros al formato de Prometheus.",
      "Recibir las alertas del servidor, agruparlas, silenciarlas y enrutarlas a los receptores."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "Las reglas las evalúa el servidor Prometheus; Alertmanager se encarga de la agrupación, los silencios, las inhibiciones y el enrutado a correo, chat o PagerDuty. La TSDB es del servidor y los traductores son los exporters.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704022,
    question: "Una métrica de memoria disponible y otra de peticiones acumuladas son, respectivamente:",
    options: [
      "counter y gauge.",
      "histogram y summary.",
      "gauge y counter.",
      "gauge y histogram."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "La memoria libre sube y baja (gauge); el total de peticiones solo crece y se reinicia con el proceso (counter). Los histogramas y summary se reservan para distribuciones como la latencia.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704023,
    question: "¿Qué diferencia clave hay entre histogram y summary?",
    options: [
      "El histogram calcula los cuantiles en el cliente y no se puede agregar entre instancias.",
      "El histogram expone bandas acumuladas _bucket y permite agregar y calcular cuantiles en el servidor.",
      "El summary solo admite valores negativos.",
      "El histogram no sirve para medir latencias."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "El histogram publica contadores por banda con etiqueta le, sumables entre instancias y convertibles en percentiles con histogram_quantile. El summary calcula los cuantiles en el cliente y no es agregable, justo lo contrario de lo que dice la primera opción.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704024,
    question: "¿Qué expone node_exporter y en qué puerto por defecto?",
    options: [
      "Objetos de Kubernetes en el 8080.",
      "Sondas HTTP, DNS y TCP en el 9115.",
      "Alertas ya agrupadas en el 9093.",
      "Métricas de hardware y sistema operativo del host en el 9100."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "node_exporter publica CPU, memoria, disco y red del host en el 9100. El 8080 corresponde a kube-state-metrics y cAdvisor, el 9115 a blackbox_exporter y el 9093 a Alertmanager.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704025,
    question: "Se quiere comprobar desde fuera si un servicio HTTP responde y qué certificado presenta. ¿Qué exporter es el adecuado?",
    options: [
      "node_exporter",
      "blackbox_exporter",
      "kube-state-metrics",
      "cAdvisor"
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "blackbox_exporter realiza sondas activas (HTTP, HTTPS, DNS, TCP, ICMP) y expone el resultado, incluida la validación y caducidad del certificado. node_exporter mide el host, kube-state-metrics los objetos de la API y cAdvisor los contenedores.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704026,
    question: "¿Qué ventaja aporta file_sd_configs frente a static_configs?",
    options: [
      "Permite añadir o quitar objetivos editando ficheros que el servidor recarga sin reiniciar.",
      "Cifra el tráfico entre Prometheus y los objetivos.",
      "Sustituye a Alertmanager en el enrutado de alertas.",
      "Convierte automáticamente los gauges en counters."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "El descubrimiento por ficheros (JSON o YAML) hace que Prometheus relea los objetivos sin tocar prometheus.yml ni reiniciar. No cifra el canal ni cambia el tipo de las métricas.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704027,
    question: "¿Qué devuelve la consulta rate(http_requests_total[5m])?",
    options: [
      "El número total de peticiones en los últimos 5 minutos.",
      "La tasa media de peticiones por segundo calculada sobre los últimos 5 minutos.",
      "La media de peticiones por instancia en 5 minutos.",
      "El incremento absoluto de peticiones desde el arranque."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "rate() toma un vector de rango sobre un counter y devuelve la tasa por segundo. Para el incremento del periodo se usa increase() y para el acumulado basta el valor crudo del counter.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704028,
    question: "¿Qué consulta devuelve las peticiones por segundo de http_requests_total agrupadas por instancia?",
    options: [
      "sum by (instance) (rate(http_requests_total[5m]))",
      "rate(http_requests_total[5m]) by instance",
      "avg(http_requests_total[5m])",
      "http_requests_total[5m] / 300"
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "Primero rate() convierte el counter en tasa y después sum by (instance) agrega las series de cada instancia. La segunda opción usa una sintaxis de agrupación que no existe en PromQL y las otras dos operan mal sobre counters o vectores de rango.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704029,
    question: "¿Qué calcula histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))?",
    options: [
      "La media de la latencia en 5 minutos.",
      "El número de peticiones que han tardado más de 5 minutos.",
      "La suma de las latencias de todas las peticiones.",
      "El percentil 95 de la latencia a partir de las bandas acumuladas del histograma."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "rate() calcula la tasa por banda, sum by (le) la agrega conservando el límite superior de cada banda y histogram_quantile interpola el percentil 95 sobre esos buckets acumulados.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704030,
    question: "¿Por qué falla la expresión rate(http_requests_total) en PromQL?",
    options: [
      "Porque rate() solo acepta gauges.",
      "Porque rate() exige un vector de rango, por ejemplo http_requests_total[5m].",
      "Porque falta la función sum() alrededor.",
      "Porque el nombre de la métrica debe ir entre comillas."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "rate() necesita varias muestras para calcular una pendiente, de ahí el selector de rango [5m]. Los nombres de métrica no se entrecomillan y sum() no es obligatorio.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704031,
    question: "¿Qué representa 100 - avg by (instance) (rate(node_cpu_seconds_total{mode=\"idle\"}[5m])) * 100?",
    options: [
      "El porcentaje de CPU no idle (uso) por instancia.",
      "Los segundos totales de CPU acumulados desde el arranque.",
      "La memoria disponible por instancia en porcentaje.",
      "El número de núcleos de cada instancia."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "Se calcula la fracción de tiempo idle por instancia y se resta de 100 para obtener el uso. El contador es de segundos de CPU por modo, no de memoria ni de núcleos.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704032,
    question: "En una regla de alerta, ¿qué significa la expresión up == 0?",
    options: [
      "Que el objetivo lleva caído más de un intervalo de scrape.",
      "Que la instancia ha reiniciado su contador de peticiones.",
      "Que Prometheus no consigue raspar ese objetivo: la serie up vale 0.",
      "Que el objetivo ha superado su cuota de métricas."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "up vale 1 cuando el scrape funciona y 0 cuando falla. El tiempo que debe sostenerse la condición se declara con la cláusula for de la regla, no dentro de la expresión.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704033,
    question: "¿Qué dos afirmaciones sobre rate() e irate() son correctas? (Elige dos.)",
    options: [
      "rate() promedia la tasa sobre todo el rango y suaviza los picos.",
      "irate() usa las dos últimas muestras del rango y reacciona más rápido a los cambios.",
      "irate() necesita un rango mínimo de una hora para ser válido.",
      "rate() solo puede aplicarse a gauges."
    ],
    correct: [0, 1],
    type: "multiple",
    answer_text: null,
    explanation: "rate() promedia el rango completo y es más estable para gráficos y alertas; irate() mira las dos últimas muestras y detecta cambios bruscos, a costa de más ruido. Ambas exigen counters y un vector de rango.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704034,
    question: "¿Qué consulta devuelve las cinco instancias con más memoria disponible?",
    options: [
      "topk(5, node_memory_MemAvailable_bytes)",
      "sum(5, node_memory_MemAvailable_bytes)",
      "rate(node_memory_MemAvailable_bytes[5m])",
      "count by (instance) (node_memory_MemAvailable_bytes)"
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "topk(5, serie) ordena y devuelve las cinco series con mayor valor. sum() no acepta un número como primer argumento, rate() no se aplica a un gauge y count solo cuenta series.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704035,
    question: "¿Qué diferencia hay entre los selectores node_load1 y node_load1[5m]?",
    options: [
      "El primero devuelve una muestra instantánea; el segundo, un vector de rango con las muestras de 5 minutos.",
      "El primero es válido solo en alertas y el segundo solo en paneles.",
      "El segundo devuelve la media de los últimos 5 minutos.",
      "Son equivalentes: [5m] solo cambia la resolución del gráfico."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "Un selector instantáneo devuelve el último valor de cada serie; el de rango devuelve todas las muestras del intervalo y solo sirve como entrada de funciones como rate(), increase() o avg_over_time().",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704036,
    question: "¿Qué dos expresiones PromQL son válidas? (Elige dos.)",
    options: [
      "rate(http_requests_total[5m])",
      "sum by (instance) (rate(http_requests_total[5m]))",
      "rate(http_requests_total)",
      "sum(http_requests_total[5m])"
    ],
    correct: [0, 1],
    type: "multiple",
    answer_text: null,
    explanation: "rate() necesita un vector de rango y sum() no puede agregar directamente un vector de rango: hay que aplicar rate() o increase() antes de agregar.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704037,
    question: "¿Qué dos parejas exporter-puerto son correctas? (Elige dos.)",
    options: [
      "node_exporter → 9100",
      "cAdvisor → 9093",
      "kube-state-metrics → 3100",
      "blackbox_exporter → 9115"
    ],
    correct: [0, 3],
    type: "multiple",
    answer_text: null,
    explanation: "node_exporter escucha en 9100 y blackbox_exporter en 9115. cAdvisor y kube-state-metrics publican en 8080; el 9093 es Alertmanager y el 3100 es Loki.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704038,
    question: "¿Qué dos afirmaciones sobre el modelo pull de Prometheus son correctas? (Elige dos.)",
    options: [
      "El servidor descubre los objetivos y lee su endpoint /metrics.",
      "El objetivo no necesita enviar nada: basta con exponer las métricas.",
      "Cada host debe llevar un agente que reenvíe las muestras al servidor.",
      "Es el modelo ideal para jobs batch que duran milisegundos."
    ],
    correct: [0, 1],
    type: "multiple",
    answer_text: null,
    explanation: "En pull el servidor inicia la recolección y el objetivo solo expone /metrics, lo que simplifica el despliegue y el control de qué se monitoriza. Los jobs efímeros son la excepción que justifica el Pushgateway.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704039,
    question: "¿Qué dos capacidades añade Thanos a Prometheus? (Elige dos.)",
    options: [
      "Sustituir a Alertmanager en el envío de notificaciones.",
      "Retención de largo plazo subiendo bloques a almacenamiento de objetos.",
      "Consulta global y federada sobre varios servidores Prometheus.",
      "Convertir automáticamente las métricas en trazas."
    ],
    correct: [1, 2],
    type: "multiple",
    answer_text: null,
    explanation: "El sidecar de Thanos sube los bloques a object storage para retener meses y su componente Query unifica la consulta entre varios Prometheus. Las alertas siguen en Alertmanager y las trazas son otra señal.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704040,
    question: "Escribe solo el nombre del exporter que expone métricas de hardware y sistema operativo del host (sin el puerto).",
    options: [],
    correct: -1,
    type: "text",
    answer_text: "node_exporter",
    explanation: "node_exporter es el exporter estándar de CPU, memoria, disco, red y carga del sistema; publica en el puerto 9100 y Prometheus lo raspa como cualquier otro objetivo.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704041,
    question: "¿Qué es un SLI?",
    options: [
      "El objetivo interno de disponibilidad acordado por el equipo.",
      "El contrato con penalizaciones firmado con el cliente.",
      "La medida real del nivel de servicio, como la latencia p95 observada.",
      "El panel de Grafana que muestra las métricas de negocio."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "El SLI es la medición (porcentaje de éxito, latencia p95); el SLO es el objetivo interno fijado sobre ese indicador y el SLA el compromiso contractual con consecuencias.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704042,
    question: "¿Por qué es peligroso usar user_id o la IP del cliente como etiqueta?",
    options: [
      "Porque Prometheus no admite etiquetas de texto.",
      "Porque las etiquetas con guiones bajos están reservadas.",
      "Porque rate() deja de funcionar con más de dos etiquetas.",
      "Porque cada combinación de etiquetas crea una serie y la cardinalidad alta agota memoria y disco."
    ],
    correct: 3,
    type: "single",
    answer_text: null,
    explanation: "Cada valor distinto de una etiqueta genera una serie nueva; con miles de usuarios o IP la TSDB multiplica series y consume memoria y disco hasta degradarse. Las etiquetas de baja cardinalidad son las recomendadas.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704043,
    question: "¿Qué hace una client library de Prometheus en una aplicación?",
    options: [
      "Expone el endpoint /metrics con las métricas registradas por la aplicación.",
      "Raspa los exporters del host cada 15 segundos.",
      "Envía las alertas a Alertmanager.",
      "Convierte los logs en series temporales."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "La librería de cliente (Go, Java, Python, Node) registra contadores, gauges e histogramas y los publica en /metrics para que Prometheus los lea. Raspar es tarea del servidor y las alertas las evalúa él mismo.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },
  {
    id: 704044,
    question: "¿Qué devuelve la consulta up?",
    options: [
      "Una serie por objetivo con 1 si el último scrape funcionó y 0 si falló.",
      "El tiempo en segundos desde que arrancó Prometheus.",
      "El número de targets configurados en total.",
      "La latencia del último scrape en milisegundos."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "up es la métrica de salud del scrape: 1 por objetivo accesible y 0 si no responde. Es la base de las alertas de disponibilidad, habitualmente con up == 0 durante un tiempo con for.",
    exam: "704",
    topic: "704.2",
    lang: "es"
  },

  // ─────────────────────── 704.3 · Gestión y análisis de registros (9) ───────────────────────
  {
    id: 704045,
    question: "¿Por qué se centralizan los registros en un entorno de contenedores?",
    options: [
      "Porque los contenedores son efímeros y sus logs desaparecen con ellos.",
      "Porque journald no puede leer la salida estándar de un contenedor.",
      "Porque los logs locales siempre superan el tamaño del disco.",
      "Porque sin centralización no se pueden cifrar."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "Al recrear o borrar un contenedor se pierde su sistema de ficheros y con él los logs locales; centralizarlos permite buscar, alertar y retener. journald sí puede recoger stdout y el cifrado es independiente de la centralización.",
    exam: "704",
    topic: "704.3",
    lang: "es"
  },
  {
    id: 704046,
    question: "¿Qué ventaja principal aporta el registro estructurado en JSON?",
    options: [
      "Ocupa siempre menos que el texto libre.",
      "Los campos como level, msg o user_id se pueden consultar y filtrar como datos.",
      "Evita tener que definir niveles de registro.",
      "Sustituye a la necesidad de centralizar los logs."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "Con JSON cada campo es consultable y parseable sin expresiones regulares frágiles, lo que facilita filtros y agregaciones. No reduce necesariamente el tamaño ni elimina los niveles ni la centralización.",
    exam: "704",
    topic: "704.3",
    lang: "es"
  },
  {
    id: 704047,
    question: "¿Qué configuración hace persistente el journal de systemd entre reinicios?",
    options: [
      "Storage=persistent en /etc/systemd/journald.conf, que escribe en /var/log/journal.",
      "Storage=volatile en /etc/systemd/journald.conf.",
      "ForwardToSyslog=yes en /etc/rsyslog.conf.",
      "journalctl --persist en cada arranque."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "Por defecto el journal es volátil en /run; con Storage=persistent pasa a /var/log/journal y sobrevive a los reinicios. ForwardToSyslog solo reenvía los mensajes a rsyslog y --persist no es una opción de journalctl.",
    exam: "704",
    topic: "704.3",
    lang: "es"
  },
  {
    id: 704048,
    question: "En un sistema con rsyslog, ¿dónde se escriben por defecto los mensajes de autenticación en una distribución RHEL?",
    options: [
      "/var/log/messages",
      "/var/log/secure",
      "/var/log/kern.log",
      "/var/log/daemon.log"
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "La facility auth (y authpriv) se dirige a /var/log/secure en RHEL; en Debian el equivalente es /var/log/auth.log. messages recoge lo general, kern.log el kernel y daemon.log los demonios.",
    exam: "704",
    topic: "704.3",
    lang: "es"
  },
  {
    id: 704049,
    question: "¿Qué indexa Loki de cada flujo de registros?",
    options: [
      "El texto completo de cada línea, como Elasticsearch.",
      "Solo las etiquetas del flujo; el texto se guarda comprimido y se filtra en consulta.",
      "Únicamente las líneas que contienen errores.",
      "Los campos JSON, que convierte en etiquetas automáticamente."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "Loki indexa solo etiquetas (job, container, pod), de ahí su bajo coste; el contenido se almacena comprimido en bloques y se filtra con LogQL en el momento de la consulta. Elasticsearch sí indexa el texto completo.",
    exam: "704",
    topic: "704.3",
    lang: "es"
  },
  {
    id: 704050,
    question: "¿Qué devuelve la consulta LogQL {container=\"nginx\"} |= \"404\"?",
    options: [
      "Las métricas de nginx del contenedor.",
      "Los contenedores cuyo nombre incluye 404.",
      "Las líneas de log del contenedor nginx que contienen la cadena 404.",
      "El conteo de peticiones 404 por segundo."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "Las llaves seleccionan el flujo por etiquetas y el operador |= filtra las líneas que contienen el texto indicado. Para contar por segundo habría que envolver la consulta en una función de rango como count_over_time.",
    exam: "704",
    topic: "704.3",
    lang: "es"
  },
  {
    id: 704051,
    question: "¿Cuál es el orden correcto de las fases del pipeline de registro?",
    options: [
      "Indexar → recolectar → transformar → consultar.",
      "Recolectar → transformar → indexar → consultar y alertar.",
      "Transformar → indexar → recolectar → consultar.",
      "Recolectar → indexar → transformar → consultar."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "El agente recolecta (Promtail, Filebeat), transforma y enriquece (parsers, Logstash), el indexador almacena (Loki, Elasticsearch) y la UI consulta y alerta (Grafana, Kibana). Transformar después de indexar no tendría sentido.",
    exam: "704",
    topic: "704.3",
    lang: "es"
  },
  {
    id: 704052,
    question: "¿Qué dos componentes actúan como agentes de recolección de registros? (Elige dos.)",
    options: [
      "Promtail",
      "Loki",
      "Kibana",
      "Fluent Bit"
    ],
    correct: [0, 3],
    type: "multiple",
    answer_text: null,
    explanation: "Promtail y Fluent Bit (o Filebeat) leen los logs y los envían al backend. Loki es el almacén e indexador y Kibana la interfaz de consulta sobre Elasticsearch.",
    exam: "704",
    topic: "704.3",
    lang: "es"
  },
  {
    id: 704053,
    question: "¿Qué dos afirmaciones sobre Loki frente a Elasticsearch son correctas? (Elige dos.)",
    options: [
      "Indexa solo etiquetas, lo que reduce mucho el coste de almacenamiento.",
      "Se consulta con LogQL, coherente con PromQL y Grafana.",
      "Indexa el texto completo y por eso permite búsquedas más ricas.",
      "Necesita Logstash como único agente válido."
    ],
    correct: [0, 1],
    type: "multiple",
    answer_text: null,
    explanation: "Loki indexa solo etiquetas y consulta el texto en el momento, lo que abarata el almacenamiento, y usa LogQL dentro del ecosistema Grafana. El índice invertido de texto completo es la característica de Elasticsearch.",
    exam: "704",
    topic: "704.3",
    lang: "es"
  },

  // ─────────────────────────── 704.4 · Seguimiento (tracing) (7) ───────────────────────────
  {
    id: 704054,
    question: "¿Qué relación hay entre una traza y sus spans?",
    options: [
      "Una traza es el árbol completo de spans de una petición, unidos por trace_id y parent_span_id.",
      "Un span contiene varias trazas independientes.",
      "Los spans son las métricas agregadas de la traza.",
      "La traza solo existe si los servicios comparten el mismo host."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "El trace_id identifica la petición completa y cada span guarda su parent_span_id, formando el árbol de llamadas. Los spans no contienen trazas ni métricas agregadas y la traza cruza hosts por diseño.",
    exam: "704",
    topic: "704.4",
    lang: "es"
  },
  {
    id: 704055,
    question: "¿Qué campos transporta la cabecera traceparent de W3C Trace Context?",
    options: [
      "Versión, trace-id, parent-span-id y flags.",
      "Usuario, contraseña y realm.",
      "trace-id y el cuerpo completo de la petición.",
      "Solo el identificador del servicio y la marca de tiempo."
    ],
    correct: 0,
    type: "single",
    answer_text: null,
    explanation: "traceparent tiene el formato 00-<trace-id>-<parent-span-id>-<flags>: versión, identificador de traza, span del llamante y flags de muestreo. No transporta credenciales ni el cuerpo de la petición.",
    exam: "704",
    topic: "704.4",
    lang: "es"
  },
  {
    id: 704056,
    question: "¿Para qué sirve escribir el trace_id en cada línea de log?",
    options: [
      "Para cifrar los logs con la clave de la traza.",
      "Para que Loki indexe el texto completo.",
      "Para saltar de una traza a sus logs exactos y de un error a su traza.",
      "Para que el SDK calcule los percentiles de latencia."
    ],
    correct: 2,
    type: "single",
    answer_text: null,
    explanation: "El trace_id es el pegamento entre logs y trazas: desde el waterfall se ven las líneas de esa petición y desde un error se llega a su recorrido completo. No cifra nada ni altera la indexación de Loki.",
    exam: "704",
    topic: "704.4",
    lang: "es"
  },
  {
    id: 704057,
    question: "En OpenTelemetry Collector, ¿qué hace el processor batch?",
    options: [
      "Recibe los datos OTLP de las aplicaciones.",
      "Agrupa spans y métricas antes de exportarlos, reduciendo conexiones y carga.",
      "Almacena las trazas en disco como backend final.",
      "Convierte las trazas en logs de syslog."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "El pipeline del collector es receivers → processors → exporters: batch acumula la telemetría y la envía en bloque para ahorrar red y llamadas. Recibir es del receiver y almacenar o mostrar corresponde al backend.",
    exam: "704",
    topic: "704.4",
    lang: "es"
  },
  {
    id: 704058,
    question: "¿Qué protocolo usa el SDK de OpenTelemetry para exportar telemetría al collector o al backend?",
    options: [
      "SNMP",
      "OTLP, sobre gRPC (4317) o HTTP (4318).",
      "Syslog sobre UDP 514.",
      "El formato propietario de Jaeger exclusivamente."
    ],
    correct: 1,
    type: "single",
    answer_text: null,
    explanation: "OTLP es el protocolo neutro de OpenTelemetry, con transporte gRPC en 4317 y HTTP en 4318. Jaeger y Tempo lo aceptan, pero no es un formato propietario ni tiene relación con SNMP o syslog.",
    exam: "704",
    topic: "704.4",
    lang: "es"
  },
  {
    id: 704059,
    question: "¿Qué dos afirmaciones sobre OpenTelemetry son correctas? (Elige dos.)",
    options: [
      "OpenTelemetry es un backend de almacenamiento de trazas.",
      "La API sirve para instrumentar el código y el SDK procesa y exporta lo capturado.",
      "El Collector permite cambiar de backend y aplicar muestreo sin tocar las aplicaciones.",
      "OTel solo admite trazas, no métricas ni logs."
    ],
    correct: [1, 2],
    type: "multiple",
    answer_text: null,
    explanation: "OTel es un estándar de instrumentación: API para el código, SDK para procesar y exportar, y Collector como punto único donde aplicar muestreo o cambiar de backend. El almacenamiento lo aportan Jaeger, Tempo u otros, y OTel cubre las tres señales.",
    exam: "704",
    topic: "704.4",
    lang: "es"
  },
  {
    id: 704060,
    question: "Escribe solo el nombre del backend de trazas clásico todo-en-uno, proyecto de CNCF, que se usa habitualmente en pruebas y demos.",
    options: [],
    correct: -1,
    type: "text",
    answer_text: "jaeger",
    explanation: "Jaeger all-in-one empaqueta agente, collector, query y almacenamiento en un solo contenedor, ideal para laboratorio. Grafana Tempo es la alternativa barata que guarda bloques en almacenamiento de objetos.",
    exam: "704",
    topic: "704.4",
    lang: "es"
  }
];
