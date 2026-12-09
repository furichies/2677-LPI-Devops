# Guía de estilo — Artefactos didácticos GLM-dev

Todo artefacto es **un único fichero HTML autónomo** (CSS y JS embebidos, sin librerías externas,
funciona sin conexión). Idioma: castellano. Objetivo: **muy visual e interactivo**, teoría mínima
(máximo una franja superior con 1-2 frases aclaratorias).

## Identidad visual (LPI)

```css
:root {
  --gold:  #FFC10E;  /* acento principal LPI */
  --dark:  #1d2023;  /* fondo */
  --panel: #26292d;  /* tarjetas */
  --panel2:#2f3338;  /* elementos elevados */
  --blue:  #0089CA;  /* secundario */
  --red:   #BB2026;  /* error/stop */
  --ok:    #3fbf7f;  /* éxito */
  --text:  #eceae4;
  --muted: #9aa0a6;
  --line:  #3a3e43;
}
```

- Tipografía: `system-ui, 'Segoe UI', Roboto, sans-serif`; títulos con peso 700; monospace para código.
- Fondo oscuro con **textura de rejilla sutil** o degradado radial discreto (no gradients chillones).
- Tarjetas `border-radius: 14px; border: 1px solid var(--line);` sombras suaves.
- El dorado LPI protagoniza títulos, botones activos y acentos; el azul para elementos
  informativos; rojo para fallos/paradas.
- Cabecera mínima: pequeño logotipo textual «LPI · DevOps 701-200» + título del artefacto + chip con
  el código de sección (p. ej. `702.1`).
- Pie mínimo: «Artefacto didáctico de aula — apoyo al instructor · no oficial LPI».

## Interacción (mínimos de calidad)

- Controles claros (botones, selects, sliders) con estados hover/active.
- Animaciones CSS (transition/transform) para cambios de estado; `prefers-reduced-motion` respetado.
- Un botón de **reinicio/reset** siempre visible.
- Responsive básico (funciona en proyector 1280px y en portátil 1920px).
- Sin `alert()`; mensajes inline o toasts propios.
- Sin dependencias externas: nada de CDN, fuentes remotas ni imágenes externas.

## Estructura recomendada

```html
<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>… — LPI DevOps 701-200</title>
<style>…</style></head>
<body>
<header>chip sección · título · subtítulo breve (1 línea)</header>
<main>… zona interactiva …</main>
<footer>Artefacto didáctico de aula · no oficial LPI</footer>
<script>…</script>
</body></html>
```
