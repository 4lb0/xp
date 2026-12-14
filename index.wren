import "_app/template" for Layout
import "_app/views" for Views

var session = Session.new()
var modoGuardado = session.get("modo")
var modoInicial = (modoGuardado == "experto" || modoGuardado == "casual" || modoGuardado == "facil") ? modoGuardado : "casual"

return Layout.render(<main>
  <section class="hero">
    <div class="hero-grid">
      <div>
        <div class="hero-brand">
          <img src="/img/logo-xp.png" width="124" height="124" alt="Insignia XP, Equipo eXPedición" />
          <p class="eyebrow">LCG de aventura y misterio</p>
        </div>
        <h1>XP <span>En busca del Megalodón</span></h1>
        <p class="lead">
          Una expedición para jugar en solitario. El submarino baja hacia una fosa que nadie
          cartografió. Para el mundo, el Megalodón es un mito, como el monstruo del lago Ness.
          Vos vas a comprobar si existe.
        </p>
        <p class="lead">
          <strong>La misión:</strong> reunir 6 Pistas que confirmen al Megalodón antes de quedarse
          sin Energía o sin Escudo. La mesa es una sola: las decisiones son tuyas.
        </p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="/juego">Iniciar expedición</a>
          <a class="btn btn-ghost" href="/como-jugar">Cómo jugar</a>
        </div>
      </div>
      <figure class="hero-showcase">
        <div class="showcase-head">
          <span class="eyebrow">La expedición en juego</span>
          <span class="showcase-len">29 s</span>
        </div>
        <div class="showcase-frame">
          <video class="showcase-video" width="1280" height="960"
            muted loop playsinline autoplay preload="none" loading="lazy"
            poster="/img/hero-juego-poster.jpg?v={{ Layout.assetVersion }}" disablepictureinpicture
            aria-label="Demostración animada de XP en solitario: dos turnos consecutivos con cartas reales, tiradas de dados y los contadores de Energía, Escudo y Pistas.">
            <source data-src="/img/hero-juego.webm?v={{ Layout.assetVersion }}" type="video/webm" />
            <source data-src="/img/hero-juego.mp4?v={{ Layout.assetVersion }}" type="video/mp4" />
          </video>
          <button type="button" class="showcase-fs" aria-label="Ver en pantalla completa" title="Pantalla completa">
            <svg class="ico ico-fs-on" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <svg class="ico ico-fs-off" aria-hidden="true" viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
        </div>
        <figcaption>
          <strong>Dos turnos en solitario.</strong> Cartas, dados y los tres contadores de la expedición: así se juega a XP.
        </figcaption>
      </figure>
    </div>
  </section>

  <section>
    <div class="section-head">
      <h2>Cómo se juega</h2>
      <p>Turno 0 y tres pasos por turno. Se juega hasta que ganes 6 pistas o te quedes sin energía o escudo.</p>
    </div>
    <ol class="steps">
      <li>
        <span class="num">1</span>
        <span><strong>Turno 0: prepará la mesa</strong>Normal y Principiante: 6 de Energía y 6 de Escudo. Experto: 5 y 5. Siempre 0 Pistas. Revelá 3 Misiones. Armá la mano: Experto roba 3; Normal arranca con el Kit (+1/+1); Principiante con la Carga (+2/+2). Siempre 3 cartas.</span>
      </li>
      <li>
        <span class="num">2</span>
        <span><strong>Jugá hasta 1 carta</strong>Antes de elegir la Misión. Herramienta: queda en la mesa. Maniobra: se prepara y va al descarte al resolver. La mano no se descarta.</span>
      </li>
      <li>
        <span class="num">3</span>
        <span><strong>Resolvé una Misión</strong>Elegí una de las 3, una de sus opciones, y tirá. Aplicá éxito o fallo; la Misión va al descarte.</span>
      </li>
      <li>
        <span class="num">4</span>
        <span><strong>Cerrá el turno</strong>Revelá una Misión nueva pagando 1 Energía (obligatorio), robá 1 carta y descartá hasta tener 3.</span>
      </li>
    </ol>
  </section>

  <section>
    <div class="split">
      <div>
        <div class="section-head">
          <h2>Prepará la mesa</h2>
        </div>
        <p class="muted">Jugá en solitario: siempre hay 3 cartas de Misión y la mano se mantiene en 3.</p>
        <form method="post" action="/juego" class="panel">
          {{ session.csrf }}
          <input type="hidden" name="accion" value="nueva" />
          <label for="modo"><strong>Modo</strong></label>
          <p style="margin: 0.4rem 0 0.9rem">
            <select id="modo" name="modo" style="font: inherit; padding: 0.5rem 0.7rem; border-radius: 8px; background: var(--navy); color: inherit; border: 1px solid rgba(51,187,204,.35)">
              {{ Views.modeOptions(modoInicial) }}
            </select>
          </p>
          <button class="btn btn-primary">Empezar</button>
        </form>
      </div>
      <div>
        <div class="section-head">
          <h2>Lo que hay en la caja</h2>
        </div>
        <table class="table-stack">
          <caption>Componentes del prototipo</caption>
          <thead>
            <tr><th>Componente</th><th>Cantidad</th></tr>
          </thead>
          <tbody>
            <tr><td>Cartas de Misión</td><td>40</td></tr>
            <tr><td>Cartas de Equipo</td><td>44 (10 Herramientas + 34 Maniobras, 2 de apoyo)</td></tr>
            <tr><td>Dados de estado</td><td>3 D6</td></tr>
            <tr><td>Dados de prueba</td><td>2 a 4 D6</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>

  <section class="panel" style="text-align:center">
    <h2>Se explica en una ronda y se juega en una mesa chica</h2>
    <p class="muted">10 a 20 minutos. Para un solo jugador. Desde los 5 años, con las cartas a la vista.</p>
    <a class="btn btn-primary" href="/juego">Probar la expedición</a>
  </section>
</main>, "XP · En busca del Megalodón | LCG de aventura en solitario")
