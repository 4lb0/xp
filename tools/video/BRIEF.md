# Brief · Video de portada de XP

**Pieza:** video demostrativo de 29 s, 1280 × 960 (4:3), 30 fps, sin audio.
Reemplaza el tablero estático de la columna derecha de la portada (`xp.ar`).

## Objetivo

Que alguien entienda cómo se juega a XP en menos de medio minuto, sin leer las
reglas. **El juego es en solitario:** un solo jugador, una mano de 3 cartas que
se mantiene entre turnos, tres contadores (Energía, Escudo, Pistas) y 6 Pistas
para ganar. El video muestra dos turnos consecutivos de ese mismo jugador.

## Dirección visual

- Cámara cenital sobre una mesa de madera con lona turquesa, rosa de los vientos
  y luz cálida.
- Cartas reales de `cartas/` con ilustraciones SVG propias, nombres y efectos
  legibles en los close-ups.
- Dados físicos, contadores en placas, mano entrando a escena y fichas que
  vuelan al contador que cambia.
- Identidad XP: paleta, tipografía Archivo / Source Sans 3 y tono de aventura.

## Secuencia (29 s)

| Tiempo | Plano | Qué pasa |
|---|---|---|
| 0,0–4,5 s | Vista cenital completa | Zoom lento; título «XP: En busca del Megalodón» y sello «Aventura en solitario». |
| 4,5–6,95 s | Mano → carta jugada | El jugador levanta **Turbo de Emergencia** y la apoya: «Antes de tirar: sumá 2 al total de la prueba». |
| 6,95–8,7 s | Close-up de Misión | **La fosa que no está en los mapas**, opción A «Descender por la grieta» (2 dados, 8+, éxito +1 Pista / fallo −1 Escudo). |
| 8,7–11,0 s | Bandeja de dados | Salen 3 y 4: 3 + 4 + Turbo +2 = 9 ≥ 8 → ¡Éxito! +1 Pista. |
| 11,0–12,85 s | Contadores | Pistas 0 → 1 y cierre del turno: Energía 6 → 5. |
| 12,85–14,5 s | Fila de Misiones y vista general | La Misión resuelta va al descarte, se revela **El bosque de tubos** y el jugador roba **Análisis Rápido** (vuelve a tener 3 cartas). |
| 14,5–16,85 s | Mano → carta jugada | **Turno 2, mismo jugador:** juega **Kit de emergencia** (+1 Energía y +1 Escudo). |
| 16,85–18,5 s | Contadores | Energía 5 → 6 y Escudo 6 → 7. |
| 18,5–20,1 s | Close-up de Misión | **El ojo en la roca**, opción B «Mirar dentro del ojo» (1 dado, 6+, éxito +2 Pistas / fallo −1 Escudo). |
| 20,1–21,95 s | Bandeja de dados | Sale 6 ≥ 6 → ¡Éxito! +2 Pistas. |
| 21,95–23,45 s | Contadores | Pistas 1 → 3 y cierre: Energía 6 → 5. |
| 23,45–24,95 s | Fila de Misiones y vista general | Se revela **El pecio del Santa Elena**, roba **Blindaje de Titanio** y aparece «Una mesa. Una expedición. Un objetivo. Las decisiones son tuyas.» |
| 24,95–29,0 s | Vista cenital | Contadores finales 5 / 7 / 3, objetivo de **6 Pistas** (3 llenas, 3 por conseguir) y «¿Encontrarán al Megalodón?». Fundido al abismo para el loop. |

## Implementación

- Escena reproducible en `tools/video/` (`index.html`, `scene.js`, `scene.css`,
  `art.js`, `cards-data.js`). Se renderiza fotograma a fotograma con Playwright
  y se encodea con ffmpeg a `img/hero-juego.mp4` y `img/hero-juego.webm`.
- Poster: `img/hero-juego-poster.jpg`.
- Carga diferida, muted, loop, sin controles y con botón de pantalla completa en
  `js/showcase.js`. Las URLs llevan `?v=Layout.assetVersion`.
- Regenerar:

```bash
python3 tools/video/parse_cards.py
node tools/video/render.mjs poster
node tools/video/render.mjs frames
node tools/video/render.mjs encode
```
