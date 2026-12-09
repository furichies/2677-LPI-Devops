# Simulador LPI DevOps Tools Engineer 701-200

Aplicación web estática (también en GitHub Pages, `/simulador/`) para preparar el examen **LPI DevOps Tools Engineer (701-200)** con un banco
de preguntas en español alineado con el temario oficial 701-704. Se accede desde la portada de
recursos del curso ([`apps/`](../)).

## Características

- **240 preguntas** (60 por tema) de respuesta única, múltiple y de completar.
- **Simulacro completo de 60 preguntas** con el reparto oficial por secciones
  (701: 20 · 702: 13 · 703: 13 · 704: 14).
- **Cronómetro de 90 minutos** con envío automático al agotarse el tiempo.
- Modos **reducido (30)**, **práctica guiada (20, corrección inmediata; en preguntas múltiples se comprueba al marcar todas las opciones)**, **personalizado** y
  **repaso de fallos**.
- **Mapa de preguntas** con navegación directa, marcas y estado de respuesta.
- **Desglose por sección** al terminar y página de **estadísticas** con histórico y racha.
- Funciona **sin conexión** (Tailwind está incluido en `vendor/`) y guarda el progreso en
  `localStorage`, por lo que se puede cerrar y continuar después.
- Atajos de teclado: `←`/`→` navegar, `1`-`9` responder, `M` marcar.

## Cómo abrirla

No necesita instalación ni build.

```bash
cd apps/simulador
python3 -m http.server 8080
# Abre http://localhost:8080
```

También se puede abrir `index.html` directamente con el navegador (`file://`); el único requisito es
no bloquear `localStorage` para el dominio local.

Script de conveniencia:

```bash
./abrir.sh          # sirve en http://localhost:8080 y abre el navegador
```

## Estructura

```
simulador-701-200/
├── index.html            # pantalla principal, test, resultados y revisión
├── app.js                # lógica: modos, reparto ponderado, cronómetro, estadísticas
├── questions-701.js      # Tema 701 · Ingeniería de software (60)
├── questions-702.js      # Tema 702 · Contenedores de aplicaciones (60)
├── questions-703.js      # Tema 703 · Kubernetes (60)
├── questions-704.js      # Tema 704 · Seguridad y observabilidad (60)
├── estadisticas.html     # progreso, histórico y fallos pendientes
├── recursos.html         # temario, pesos y enlaces oficiales
├── vendor/tailwind.js    # Tailwind CSS (copia local para uso offline)
└── README.md
```

## Formato de una pregunta

```js
{
  id: 701001,
  question: "¿Qué contiene físicamente una rama de Git?",
  options: ["Una copia completa del historial", "Un puntero a un commit", "Un parche", "Un directorio"],
  correct: 1,                 // índice 0-based; array si type = "multiple"
  type: "single",             // "single" | "multiple" | "text"
  answer_text: null,          // en type "text": respuesta aceptada (string o array)
  explanation: "Una rama es una referencia de 41 bytes…",
  exam: "701",
  topic: "701.3",
  lang: "es"
}
```

Para añadir preguntas basta con editar el fichero del tema respetando `topic` (debe coincidir con una
sección de `SECTION_META` en `app.js`) e `id` único. El reparto automático y las estadísticas por
sección se actualizan solos.

## Pesos del examen

| Tema | Secciones | Preguntas del simulacro |
|---|---|---|
| 701 Ingeniería de software | 701.1 (6), 701.2 (3), 701.3 (6), 701.4 (3), 701.5 (2) | 20 |
| 702 Contenedores | 702.1 (5), 702.2 (3), 702.3 (5) | 13 |
| 703 Kubernetes | 703.1 (4), 703.2 (7), 703.3 (2) | 13 |
| 704 Seguridad y observabilidad | 704.1 (4), 704.2 (6), 704.3 (2), 704.4 (2) | 14 |
| **Total** | 15 secciones | **60** |

## Nota sobre las fuentes

Las preguntas son originales y didácticas, redactadas a partir de los objetivos oficiales y del
material del curso. Se han consultado bancos de práctica públicos (CertArea, ExamTopics, EduSum,
PassItExams, Udemy) únicamente como referencia de temática y estilo. No se reproducen preguntas
filtradas del examen real: los braindumps incumplen el acuerdo de confidencialidad de LPI y suelen
contener respuestas obsoletas o incorrectas.

## Licencia

Este material se distribuye bajo la [GNU General Public License v3.0](https://www.gnu.org/licenses/gpl-3.0.html).
Consulta el fichero [`LICENSE`](../../LICENSE) del repositorio.
