---
tipo: tema
titulo: Seguridad y observabilidad
codigo: 704
tema: LPI DevOps Tools Engineer — Tema 704 de 704
areas: 704.1 Seguridad nativa de la nube (peso 4, dos lecciones); 704.2 Prometheus (peso 6, tres lecciones); 704.3 Registros (peso 2); 704.4 Trazas (peso 2)
salida: Tema_704_Seguridad_y_observabilidad.pdf
---

<p align="center">
  <img src="../../../presentacion/img/tema-704-seguridad-observabilidad.png" alt="Tema 704 — Seguridad y observabilidad" width="100%">
</p>

## Qué cubre este tema

El Tema 704 responde a las dos preguntas finales de cualquier sistema DevOps: **¿es seguro?** (704.1)
y **¿qué está pasando dentro?** (704.2-704.4). La observabilidad se organiza en las *tres señales*:
**métricas** (Prometheus), **registros** (Loki/ELK) y **trazas** (OpenTelemetry/Jaeger/Tempo), cada
una con su sección y su práctica.

## Mapa de secciones

| Sección | Título | Peso | Laboratorio |
|---|---|---|---|
| 704.1.1 | Infraestructura y seguridad de aplicaciones | 4 | `lab-contenedores` + RBAC en `lab-k8s` |
| 704.1.2 | Criptografía, identidad y autenticación | 4 | `openssl` + Python en `lab-dev` |
| 704.2.1 | Objetivos de operación y métricas | 6 | medición con Python + OS |
| 704.2.2 | Prometheus: arquitectura y PromQL | 6 | Prometheus + Alertmanager (Compose) |
| 704.2.3 | Grafana y monitorización de contenedores | 6 | Grafana + cAdvisor + nginx |
| 704.3 | Gestión y análisis de registros | 2 | Loki + Promtail + Grafana |
| 704.4 | Rastreo distribuido (tracing) | 2 | Tempo + OpenTelemetry + Grafana |

**Peso total del tema: 14/60 preguntas.** El peso de 704.1 (4) y 704.2 (6) se reparte entre sus
lecciones: no se suma dos veces. 704.2 es la sección dominante; PromQL y la arquitectura de
Prometheus se preguntan con frecuencia.

## Cómo se conectan las secciones

```
   704.1 Seguridad: capas, amenazas, criptografía, OAuth2/OIDC, MFA, secretos
      │  sistema endurecido e identidades bajo control
      ▼
   Tres señales sobre ese sistema:
   ┌────────────────┬──────────────────┬────────────────────┐
   │ 704.2 Métricas │ 704.3 Registros  │ 704.4 Trazas       │
   │ Prometheus     │ Loki / ELK       │ OpenTelemetry      │
   │ ¿cuánto/cuándo │ ¿qué ha pasado   │ ¿por dónde pasó y  │
   │ supera límites?│ línea a línea?   │ dónde se ralentiza?│
   └───────┬────────┴────────┬─────────┴─────────┬──────────┘
           └───────── correlación en Grafana ─────────────┘
```

La correlación es la idea maestra: la **métrica** dispara la alarma, el **log** cuenta qué ocurrió y
la **traza** localiza dónde y por qué.

## Ideas de examen imprescindibles

1. Amenazas y mitigaciones: DoS, fuerza bruta, XSS, SQLi, buffer overflow; parcheo, filtrado, WAF, límites.
2. Cadena de suministro: dependencias, SBOM, SCA, firmas, digest.
3. Criptografía asimétrica, X.509, CA, TLS/mTLS; OAuth2/OIDC/SAML; 2FA/MFA, OTP/TOTP; hash + sal.
4. SLI/SLO/SLA, percentiles, USE/RED, métricas técnicas y de negocio.
5. PromQL: counter/gauge/histogram; `rate()`, rangos, `sum by`, `histogram_quantile`.
6. Arquitectura Prometheus: pull, exporters, Pushgateway, Alertmanager; file_sd.
7. Logs: syslog/journald, pipeline, ELK/EFK/Loki/Graylog, LogQL.
8. Trazas: trace/span, `traceparent`, OpenTelemetry (API/SDK/Collector/OTLP), Jaeger/Tempo.

## Laboratorio: estado de la VM y precarga

Las prácticas de observabilidad se ejecutan con **Compose en `lab-contenedores`**; 704.1 usa además
`lab-dev` (openssl/Python) y `lab-k8s` (RBAC). **No pueden convivir dos stacks**: 704.2.2, 704.2.3,
704.3 y 704.4 publican Grafana en el puerto 3000, así que cada práctica para la anterior.

**Qué dejar hecho:**

- **Sí**: Docker/Compose, y las imágenes de las pilas precargadas (Prometheus, exporters,
  Alertmanager, Grafana, cAdvisor, Loki, Promtail, Tempo y las demos OTel).
- **No**: contenedores, redes o volúmenes de las pilas (`prom-aula`, `grafana-aula`, `logs-aula`,
  `trazas-aula`); ni el puerto 3000 ocupado.
- **lab-k8s**: solo el clúster; borra el ServiceAccount/Role/RoleBinding de la práctica de RBAC.
- **lab-dev**: sin ficheros de claves o certificados de prácticas.

Coste orientativo: **~1,5-2 GB de disco** de imágenes y **~1-1,5 GB de RAM** con una pila levantada
(no todas a la vez). En reposo, 0 MB.

Imágenes de referencia:

```text
prom/prometheus:v2.55.1            prom/node-exporter:v1.8.2
prom/pushgateway:v1.9.0            prom/alertmanager:v0.27.0
grafana/grafana:11.2.0             gcr.io/cadvisor/cadvisor:v0.55.1
nginx:1.27-alpine                  nginx/nginx-prometheus-exporter:1.3.0
grafana/loki:3.1.1                 grafana/promtail:3.1.1
grafana/tempo:2.6.1                busybox:1.36
192.168.56.20:5000/otel/aula-web:latest
192.168.56.20:5000/otel/aula-api:latest
```

El script **`00-preparacionEntorno/scripts/preparar-704.sh`** precarga esas imágenes, comprueba que
los puertos 3000/9090/3100/3200 están libres y elimina stacks de prácticas por nombre de proyecto.
Después, snapshot `FASE-2`.
