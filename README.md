# XP: En busca del Megalodón — prototipo web

Versión jugable en el navegador del **LCG** de aventura y misterio **XP (Equipo eXPedición)**, Edición 1. Mazos fijos, sin sobres aleatorios. Pensado para jugar en solitario. Sirve para probar el mazo, los contadores y las pruebas de dados antes de imprimir cartas.

- Para un solo jugador: un dispositivo, una mesa, el equipo XP contra el juego.
- La expedición busca la prueba de que el Megalodón existe: para el mundo es un mito, como el monstruo del lago Ness.
- Partidas de 10 a 20 minutos.
- 40 cartas de Misión (una o dos opciones cada una) + 44 cartas de Equipo (10 Herramientas + 34 Maniobras, 2 de ellas de apoyo), todas editables como archivos Markdown.
- Ilustraciones SVG para las 59 cartas únicas: escenas propias para las cartas del video y escenas procedurales por familia para el resto, con el emoji como emblema. Las cartas de Equipo suman ícono de tipo, cuándo se usan y fichas de efecto para poder jugarlas sin leer.
- Tirada digital desde la app **o** carga manual de lo que salió en los dados de la mesa.
- Hecho con [Bialet](https://bialet.dev): Wren, SQLite y HTML server-rendered, sin frameworks ni build step.

## Proxies para imprimir

`pdf/xp-proxies-bw.pdf` contiene las **84 cartas** (40 de Misión + 44 de Equipo,
incluidas las copias) en blanco y negro, a **60 × 86 mm** —unos milímetros menos
que una carta TCG estándar—, con **9 cartas por hoja A4** y líneas de corte.
Las cartas de Equipo muestran el tipo, cuándo se usan y las fichas de efecto con
iconos para poder jugarlas sin leer. Al final agrega **3 cartas de referencia**
con dibujos: Energía, Pistas y Escudo.
Imprimilo al **100% / tamaño real**, sin “ajustar a la página”.

Para regenerarlo:

```bash
python3 -m pip install reportlab
python3 tools/make_proxies.py
```

Los iconos usan **Noto Emoji** (OFL) en `tools/fonts/`.

`pdf/xp-cheatsheet-bw.pdf` es la ayuda de **una página** para la mesa: el turno
en 4 pasos, la prueba de dados, los contadores y el final, en blanco y negro
para imprimir al 100% en A4. Sale de `pdf/cheatsheet.html` con Chrome:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless --disable-gpu --no-pdf-header-footer \
  --print-to-pdf=pdf/xp-cheatsheet-bw.pdf \
  "file://$PWD/pdf/cheatsheet.html"
```

## Marca

El manual completo está en [`BRANDING.md`](BRANDING.md). El sistema de diseño de
la interfaz —tokens, componentes, estados y reglas de accesibilidad— está en
[`DESIGN.md`](DESIGN.md). Los archivos listos para usar viven en `img/`:

| Archivo | Uso |
|---|---|
| `assets/logo-xp-original.jpg` | Original de la insignia. Fuente para regenerar todo |
| `img/logo-xp.png` | Insignia completa, 1000 × 1000, fondo blanco |
| `img/logo-xp-mark.png` | Monograma XP, 512 × 512, transparente |
| `favicon.ico` + `img/favicon-16.png`, `img/favicon-32.png`, `img/favicon-48.png` | Favicon de la pestaña: monograma simplificado (placa negra + XP, sin órbita ni estrellas) para que se lea a 16 px |
| `img/apple-touch-icon.png`, `img/icon-192.png`, `img/icon-512.png` | Íconos de app |
| `img/og-xp.jpg` | Tarjeta social de 1200 × 630 |
| `assets/card-backs/dorso-equipo.svg` | Dorso TCG del Mazo de Equipo (azul) |
| `assets/card-backs/dorso-mision.svg` | Dorso TCG del Mazo de Misiones (borgoña) |
| `img/dorso-equipo.png`, `img/dorso-mision.png` | Vistas previas de los dorsos |
| `img/dorso-equipo-thumb.png`, `img/dorso-mision-thumb.png` | Miniaturas de los dorsos, 168 × 235 (2× del uso de 84 × 118) |
| `img/hero-juego.mp4`, `img/hero-juego.webm` | Video demostrativo de la portada, 29 s, 1280 × 960 |
| `img/hero-juego-poster.jpg` | Poster del video, 1280 × 960 |
| `img/cartas/m01.svg` … `e19.svg` | Ilustraciones de las 59 cartas únicas (300 × 190) |
| `img/mesa-madera.jpg`, `img/mesa-mat.svg` | Fondo de madera y lona con rosa de los vientos para `/juego` |

La cabecera usa el monograma y la portada la insignia completa. Los favicons se
cachean fuerte en los navegadores: si cambia la insignia, conviene renombrar los
archivos además de subir `Layout.assetVersion`.

> **Ojo con `/favicon.ico`:** Bialet responde esa ruta con su propio ícono e
> ignora el archivo del proyecto, así que la app declara los PNG de 16, 32 y 48
> px. El `.ico` queda en el repo para hostings estáticos. Ver `feedback.md`.

La tipografía también se autoaloja: `css/fonts/` trae **Archivo** (wght 100–900,
wdth 62–125) y **Source Sans 3** (wght 200–900) en WOFF2, en latin y latin-ext.
No hay pedidos a Google en tiempo de ejecución. Si se reemplazan los archivos,
subí `Layout.assetVersion`.

## Caché de CSS

Cloudflare cachea `/css/style.css` durante 4 horas. Al cambiar el CSS, subí
`Layout.assetVersion` en `_app/template.wren` para que el HTML pida una URL
nueva (`/css/style.css?v=…`).

## Animaciones y sonido

Las acciones siguen recargando la página. Al volver a `/juego`, el servidor
compara las zonas con el estado anterior y deja en el HTML solo los movimientos
nuevos; un módulo de JavaScript liviano (`js/game.js`) los usa para:

- resaltar las cartas que acaban de entrar en mano, mesa o herramientas;
- en los robos, ocultar la carta destino, hacer volar el **dorso** desde el
  mazo hasta su lugar y recién ahí revelar la carta con un pequeño pop;
- en los descartes, hacer volar la carta desde la mesa/mano hasta el descarte;
- mostrar un aviso breve con cuántas cartas se robaron o descartaron.

La carta fantasma está posicionada en coordenadas del documento, no de la
ventana: si seguís el movimiento con el scroll, la animación viaja con la página.
Los robos duran unos 680 ms y los descartes 540 ms.

En una tirada, los dados grandes hacen un shake leve y cambian de cara durante
unos 300 ms antes de quedar en el resultado. Al ganar, el panel final entra con
un glow dorado y unos fuegos artificiales suaves (latón, turquesa y coral) detrás
del contenido; al perder, con un glow coral y un pequeño sacudón. Los sonidos
también son distintos: rattle de dados, arpegio ascendente al ganar y descenso
grave al perder.

Los dos botones de la cabecera, **Animaciones** y **Sonido**, se guardan en
`localStorage` (`xp-motion` y `xp-sound`). Si el sistema pide
`prefers-reduced-motion`, las animaciones arrancan apagadas. El sonido es
sintetizado con Web Audio: no hay archivos de audio.

## Video de portada

La portada muestra una demostración animada de 29 segundos **en solitario**
—un solo jugador, con su mano de 3 cartas, jugando dos turnos consecutivos—
en lugar del tablero estático. Es un video real:
`img/hero-juego.mp4` (H.264) e `img/hero-juego.webm` (VP9), 1280 × 960 (4:3),
con poster `img/hero-juego-poster.jpg`. Se carga diferido con `js/showcase.js`:
primero se ve el poster y el video se pide recién cuando está por entrar en
pantalla; arranca silenciado, en loop, sin controles y se pausa al salir de
pantalla. El botón de la esquina (o doble clic sobre el video) lo pone en
pantalla completa sin barra de controles. Si `prefers-reduced-motion` está
activo o `data-motion="off"`, queda sólo el poster.

Brief de la secuencia (29 s, 4:3):

- **0–4,5 s:** vista cenital completa de la mesa, zoom lento y título
  «XP: En busca del Megalodón» («Aventura en solitario»).
- **4,5–14,5 s · Turno 1:** el jugador juega *Turbo de Emergencia* (+2 a la
  prueba), elige «La fosa que no está en los mapas» (2 dados, 8+), saca
  3 + 4 + 2 = 9 → +1 Pista. Cierra pagando 1 Energía, revela una Misión nueva
  y roba 1 carta del Mazo de Equipo.
- **14,5–24,5 s · Turno 2 (mismo jugador):** juega *Kit de emergencia*
  (+1 Energía y +1 Escudo: 6 → 7), elige «El ojo en la roca» (1 dado, 6+),
  saca 6 → +2 Pistas. Cierra pagando 1 Energía, revela Misión y roba.
- **24,5–29 s:** vista cenital con Energía 5, Escudo 7 y Pistas 3; objetivo de
  6 Pistas y cierre «¿Encontrarán al Megalodón?».

El brief completo y el mapa de tiempos viven en `tools/video/BRIEF.md`.

La escena vive en `tools/video/` y se renderiza fotograma a fotograma como
función pura del tiempo, así que el resultado es determinista:

- `parse_cards.py` lee las cartas reales de `cartas/` y genera `cards-data.js`.
- `make_textures.py` genera la madera de la mesa y el grano.
- `index.html`, `scene.css`, `art.js` y `scene.js` arman la mesa, las cartas
  (con sus textos y efectos reales), las ilustraciones SVG, las manos y la
  línea de tiempo de 0 a 29 s.
- `render.mjs` captura los fotogramas con Playwright/Chromium y encodea con
  ffmpeg. Requiere `npm install playwright-core`, `npx playwright install chromium`
  y `ffmpeg`:

```bash
python3 tools/video/parse_cards.py
node tools/video/render.mjs poster
node tools/video/render.mjs frames
node tools/video/render.mjs encode
```

## La mesa ilustrada

`/juego` usa el mismo lenguaje visual que el video de portada: fondo de madera,
lona turquesa con rosa de los vientos, dados físicos, contadores en placas y
cartas ilustradas con la familia arriba, el arte, el título en mayúsculas y las
opciones o el efecto debajo. Las Misiones no muestran la narrativa en la mesa:
queda en `/cartas` y en el archivo Markdown. Las ilustraciones son SVG
estáticos en `img/cartas/`:

- 13 cartas (las del video) tienen escena propia en `tools/video/art.js`.
- El resto usa una escena procedural por familia con su emoji como emblema.
- Para regenerarlas después de editar las cartas:

```bash
python3 tools/video/parse_cards.py
node tools/cards-art/generate.mjs
```

## La mesa

`/juego` no es una página con secciones: es una mesa. Todo vive sobre una
superficie con luz desde arriba y zonas de lugar fijo. De arriba abajo: las
cartas de Misión (son del juego), tu Herramienta y la Maniobra
del turno, tu estado y tu mano. La Maniobra del turno queda a la vista hasta
que la Misión se resuelve, así el efecto no se pierde de vista; recién ahí va
al descarte.

- Las cartas tienen **proporción de impresión (63 × 88)** y no cambian de tamaño
  según el texto. Debajo de 900px pierden la proporción para que el texto se
  lea, pero siguen siendo objetos, no paneles.
- El Encuentro siempre muestra **tres lugares**. Si una Misión se resuelve, su
  lugar queda a la vista como marco punteado; la grilla no se reacomoda.
- Los **dos mazos y los dos descartes están a la vista**, como pilas con su
  dorso y su contador. Cualquiera de las cuatro abre el detalle de mazos y
  descartes.
- La emboscada inicial se elige **sobre la misma carta** de la mesa, no en un
  panel aparte.
- Mientras se resuelve una prueba, la carta elegida sigue en la mesa, marcada, y
  la bandeja de la tirada aparece encima.
- La bitácora queda plegada al pie de la mesa, con la última entrada a la vista.

El robo y el descarte animados salen y entran por la pila real del mazo que
corresponde, no por un botón de la cabecera.

## Arrancar

```bash
cd xp
bialet dev
```

Abre `http://127.0.0.1:7001`. `dev` activa live reload y muestra los errores en el navegador.

Sin live reload:

```bash
bialet .
```

Para empezar de cero, borrá `_db.sqlite3` y volvé a levantar el servidor.

## Tests

El motor (`_app/cards.wren` y `_app/game.wren`) tiene una suite en `_tests/`:

```bash
bialet -T       # todos los tests
bialet -T -q    # salida mínima para CI
```

Los tests corren sobre una base SQLite temporal: no tocan `_db.sqlite3`. Cubren
la lectura y decoración de cartas, las pruebas de dados, los efectos (Ahorro,
Cebo, Blindaje, Brazo Robótico), el robo y reciclado de mazos, la resolución de
una Misión y el flujo HTTP completo de `/juego` (crear, elegir, tirar,
resolver y cerrar turno).

## Simulación de balance

`tools/simular.py` juega miles de partidas con las cartas de `cartas/` —la misma
fuente que usa la app— y cuatro arquetipos de jugador (Azar, Cauto, Buscador,
Equilibrado) en los tres modos. Genera `reporte.html` con victorias, turnos,
maniobras jugadas y Misiones elegidas.

```bash
python3 tools/simular.py --games 5000 --seed 20261124
```

Es una aproximación: bots con reglas fijas, sin charla de mesa ni información
imperfecta. Sirve para detectar cartas muertas y medir el reloj de Energía, no
para predecir una mesa real.

## Rutas

| Ruta | Qué hace |
|---|---|
| `/` | Portada, pitch del juego y preparación de la mesa. |
| `/juego` | La partida: contadores, cartas activas, mano, herramientas, dados y bitácora. |
| `/reglas` | Manual de bolsillo completo. |
| `/como-jugar` | Guía visual para entender el juego en pocos minutos. |
| `/reglas-magic` | Guía de reglas para gente que viene de Magic: The Gathering, con su vocabulario. |
| `/reglas-pokemon` | Guía de reglas para gente que viene de Pokémon TCG, con su vocabulario. |
| `/cartas` | Las 84 cartas del mazo, leídas desde Markdown. |
| `/feedback` | Página de feedback de la beta y endpoint JSON del modal en juego: guarda en SQLite y avisa por Telegram. |

El estado de la partida se guarda en SQLite y se ata a la sesión del navegador. Se puede recargar o cerrar la pestaña sin perder nada.

## Cómo se juega en la app

1. Elegís el modo y arranca la expedición: Experto arranca con 5 de Energía y 5 de Escudo y sin apoyos; Normal, con 6/6 y el Kit +1/+1 en la mano; Principiante, con 6/6 y la Carga +2/+2 en la mano.
2. **Turno 0:** se revelan **siempre 3 cartas de Misión** y la mano arranca con 3 cartas de Equipo: el apoyo del modo (si hay) y se roba hasta llegar a 3. La mesa es una: las decisiones son tuyas.
3. En cada turno podés jugar **hasta 1 carta**: Herramienta (queda), Maniobra (se prepara y va al descarte al resolver) o carta de apoyo (suma Energía y Escudo). La carta se juega **antes** de elegir la Misión y la mano **no** se descarta.
4. Se elige una Misión de la mesa y una de sus opciones; la carta de Misión va al descarte. La prueba de dados se puede resolver de dos formas:
   - **Tirar en la app**: el servidor genera los D6.
   - **Ya tiré en la mesa**: elegís en pantalla lo que salió en cada dado físico.
   La misma mesa de dados sirve para la prueba, para las re-tiradas y para las Maniobras que piden un dado.
5. **Orden de la tirada:** tirás, aplicás las sumas (Turbo +2, Estabilizadores +1 en 2 dados) y, si la prueba falla, aplicás las re-tiradas (Suerte vuelve a tirar todo, Focos relanza un dado y elegís cuál). Cada tirada nueva vuelve a pasar por las sumas, hasta que no queden re-tiradas.
6. Todas las Maniobras se juegan **antes de elegir la Misión** (Turbo, Giro, Focos, Suerte, Cebo, Ahorro, Blindaje): se comprometen a ciegas. Si la Misión elegida no es de Par o Impar, el Giro y los Focos se pierden.
7. Al resolver, la app aplica los efectos de la opción y controla victoria/derrota en el momento. La prueba da exactamente lo que dice la carta: no hay tirada extra.
8. **Cierre:** revelás una Misión nueva del Mazo de Juego pagando **1 Energía** (obligatorio; Ahorro de Oxígeno lo saltea), robás **1 carta** de Equipo y descartás hasta quedar con 3 en la mano.

Los contadores son los tres dados del juego: **Energía** y **Escudo** arrancan en 6 (5 en Experto), pueden superar 6 hasta un tope de 12 y no bajan de 0. **Pistas** arranca en 0 y con 6 se gana en el momento, en cualquier parte de la partida. La derrota llega en cualquier momento que la Energía o el Escudo lleguen a 0; si el mismo efecto llega a 6 Pistas, primero gana la victoria. No se puede pagar lo que no se tiene.

**El reloj:** cada turno cuesta 1 Energía, obligatorio. Las Baterías de Respaldo (+2, seis en el mazo), el Generador Auxiliar y Ahorro de Oxígeno son la forma de sostenerlo. Si el pago del cierre deja la Energía en 0, la expedición termina: no hay turno de gracia. Si el equipo se queda quieto, pierde; si solo recarga, la Misión no avanza.

## Las cartas son Markdown

Cada carta es un archivo en `cartas/` con un bloque ```` ```xp ```` de mecánicas, un emoji como arte provisorio y narrativa en Markdown debajo:

````markdown
```xp
id: m01
nombre: Señales en la oscuridad
familia: exploracion
emoji: 📡
[A]
texto: Encender el sonar
prueba: par
exito: pistas+1
fallo: escudo-1
```

El pulso llega cada nueve segundos...
````

La guía completa de formato, pruebas, efectos y reglas de estilo está en [`cartas/LEEME.md`](cartas/LEEME.md).

El motor (`_app/cards.wren`) lee el bloque desde el HTML que devuelve `Markdown.file`, arma las opciones, calcula la etiqueta de la prueba y los efectos, y renderiza la narrativa como HTML seguro. **No hay caché**: cada partida nueva lee los archivos tal como están en disco.

Se pueden agregar cartas hasta `m60` y `e30` sin tocar código. La app saltea los archivos que no existen.

## Para quien diseña

El mazo completo vive en `cartas/`, un archivo por carta, con un bloque de mecánicas y la narrativa en Markdown. Se pueden editar a mano y la app los lee en cada partida nueva. La guía de formato está en [`cartas/LEEME.md`](cartas/LEEME.md) y el visor completo en la ruta `/cartas` de la app.

## Estructura

```
xp/
├── index.wren              Portada
├── juego.wren              Tablero y todas las acciones (POST/redirect/GET)
├── reglas.wren             Manual
├── reglas-magic.wren       Guía para gente que viene de Magic
├── reglas-pokemon.wren     Guía para gente que viene de Pokémon TCG
├── como-jugar.wren         Guía visual
├── cartas.wren             Visor del mazo completo
├── _migration.wren         Tablas SQLite (se aplican al arrancar)
├── _app/
│   ├── template.wren       Layout, navegación y componente de dado
│   ├── cards.wren          Parser de cartas Markdown + motor de pruebas/etiquetas
│   └── game.wren           Estado de partida, mazos, dados y efectos
├── cartas/
│   ├── LEEME.md            Cómo editar cartas
│   ├── misiones/01..40.md  40 cartas de Misión
│   └── equipo/01..19.md    19 cartas de Equipo (44 copias)
├── css/style.css           Identidad visual del prototipo
├── img/cartas/             Ilustraciones SVG de las 59 cartas
├── tools/cards-art/generate.mjs  Genera img/cartas/ desde las cartas reales
├── BRANDING.md             Manual de marca de la franquicia XP
└── _db.sqlite3             Base de datos (se crea sola)
```

## Modelo de datos

| Tabla | Qué guarda |
|---|---|
| `games` | Una fila por partida: contadores, turno, fase, prueba pendiente, banderas de maniobras. |
| `game_cards` | Cada copia física del mazo con su zona: `misterio`, `equipo`, `mesa`, `mano`, `herramientas`, `descarteJuego`, `descarteEquipo`. |
| `game_log` | Bitácora narrativa de la partida. |
| `feedback` | Mensajes de la beta: texto, contacto opcional, contexto de la partida/turno/estado, pantalla, dispositivo y si el aviso salió. |

El mazo se mezcla con `ORDER BY RANDOM()` de SQLite. Las tiradas digitales también salen de SQLite (`ABS(RANDOM()) % 6 + 1`), así que no hace falta ningún generador extra.

## Feedback de la beta

En `/juego` hay un botón flotante discreto que abre un modal liviano sin
recargar ni tocar la partida. El botón aparece al llegar al tercer turno, con
una animación de entrada la primera vez; también se puede enviar desde la página
`/feedback`, enlazada desde el pie de la portada. El modal manda el mensaje
junto con el contexto automático (partida, turno, estado, pantalla/vista,
timestamp, navegador/dispositivo).

`/feedback` guarda cada mensaje en la tabla `feedback` de SQLite y después
avisa a `notify.iz.ar` (`_app/aviso.wren`), que lo manda por Telegram al CTO
(Albo). Si falta `NOTIFY_KEY` o notify falla, el feedback queda guardado igual
con `enviado = 0` y la acción no se rompe. La configuración vive en
`BIALET_CONFIG`: `NOTIFY_URL` (por defecto `https://notify.iz.ar`) y
`NOTIFY_KEY` (la API key de la app `xp` en notify; no va en el repo).

## Decisiones de este prototipo

- **Un solo jugador.** La mesa es una: siempre 3 cartas de Misión, mano de 3 y 6 Pistas. La mano se mantiene entre turnos: robás 1 carta por turno y al cerrar descartás hasta quedar con 3.
- **Tres modos.** Experto arranca con 5 de Energía y 5 de Escudo, sin apoyos; Normal arranca con 6/6 y el Kit (+1/+1) en la mano; Principiante arranca con 6/6 y la Carga (+2/+2) en la mano.
- **Cartas de apoyo.** Kit de emergencia (+1 Energía y +1 Escudo) y Carga de emergencia (+2 Energía y +2 Escudo) son Maniobras: se usan una vez y van al descarte. En Normal el Kit arranca en la mano; en Principiante, la Carga. Cuentan para las 3 cartas y gastan la carta del turno. En Experto quedan en el mazo. En la app se destacan en rosa con la etiqueta **Apoyo**.
- **Una sola Herramienta activa por equipo.** Si juegan otra, la anterior va al descarte.
- **Una Misión por turno, una carta jugada por turno.** La app lo hace cumplir; si intentás saltearlo, te avisa.
- **Dados físicos primero.** La app no obliga a tirar: el ingreso manual es de primera clase, no un modo oculto.
- **La mesa se repone al terminar el turno**, no al resolver, para que el resultado quede visible mientras se discute.
- **Nada de JavaScript.** Todo es HTML, CSS y formularios. El único movimiento es el `prefers-reduced-motion`.
- **Una o dos opciones por carta, sin A/B/C.** Se muestran como acciones; las letras quedan solo como separadores internos del Markdown. Las emboscadas muestran una sola.
- **Maniobras a ciegas.** Se juegan antes de elegir la Misión. Ver el dado y después decidir convertía cada prueba en una decisión sin riesgo.
- **Consumo fijo y obligatorio.** −1 Energía por turno: si el cierre deja la Energía en 0, se pierde en ese momento. El juego se juega contra el reloj.
- **Dilemas sin Pistas.** Las 10 cartas de Dilema no otorgan ni quitan Pistas: solo mueven Energía y Escudo. Las Pistas vienen de Exploración y Peligro.
- **Emboscadas.** Diez de las 40 cartas cuestan 1 Energía, 1 Escudo o 1 Pista al entrar a la mesa. Tienen una sola opción. Golpean al equipo justo cuando repone la mesa.
- **Emboscada inicial.** Si en el reparto inicial entran varias emboscadas a la vez, no se aplican todas: el equipo elige cuál sufrir y las demás no cobran. El costo de entrada se paga una sola vez; una emboscada que ya está en la mesa no vuelve a cobrar.
- **La Energía es solo el reloj.** La Energía baja 1 por turno y se recupera con Batería (+2, ×6), Generador Auxiliar y apoyos. Energía y Escudo pueden pasar de 6, con tope 12. Soldadura cura 1 de Escudo (×4): parece una gran cura, pero es de las cartas trampa.
- **Mazos fijos (LCG).** No hay sobres aleatorios: todas las cartas del juego están en los dos mazos. Si un mazo se agota, se mezcla su descarte y se sigue robando.

## Sobre la marca

`BRANDING.md` fija la identidad de la franquicia: paleta, logo, tipografías, sistema de cartas, iconografía, voz y tono, prompt maestro para las 80 ilustraciones y checklist de calidad. El CSS del prototipo traduce esa paleta a la pantalla.

## Próximos pasos

- Ilustraciones definitivas: reemplazar los SVG de `img/cartas/` por las piezas finales con el prompt maestro de `BRANDING.md` (mismo nombre de archivo, sin tocar código).
- Modo “solo dados”: tirar D6 sin partida, para probar cartas impresas.
- Balance del mazo: el motor ya registra cada tirada, así que se puede medir la tasa de éxito por prueba.
- Exportar una partida a Markdown para seguir la narrativa después de jugar.
