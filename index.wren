import "_app/template" for Layout
import "_app/views" for Views

var session = Session.new()
var modoGuardado = session.get("modo")
var modoInicial = (modoGuardado == "experto" || modoGuardado == "casual" || modoGuardado == "facil") ? modoGuardado : "casual"
var jugadoresGuardados = session.get("jugadores")
var jugadoresInicial = (jugadoresGuardados == "1" || jugadoresGuardados == "2" || jugadoresGuardados == "3" || jugadoresGuardados == "4" || jugadoresGuardados == "5" || jugadoresGuardados == "6") ? jugadoresGuardados : "2"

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
          Podés jugar solo o en cooperativo con amigos, de 1 a 6 jugadores. El submarino baja hacia una fosa que nadie
          cartografió. Para el mundo, el Megalodón es un mito, como el monstruo del lago Ness.
          Ustedes van a comprobar si existe. Es un <strong>LCG</strong>: mazos fijos, sin sobres aleatorios.
        </p>
        <p class="lead">
          <strong>La misión:</strong> reunir 6 Pistas que confirmen al Megalodón antes de quedarse
          sin Energía o sin Escudo. La mesa es una sola: las decisiones se comparten y el turno rota.
        </p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="/juego">Iniciar expedición</a>
          <a class="btn btn-ghost" href="/como-jugar">Cómo jugar</a>
          <a class="btn btn-ghost" href="/feedback">Feedback beta</a>
        </div>
      </div>
      <aside class="console" aria-label="Estado inicial de la expedición">
        <h2>Tablero de la mesa</h2>
        <div class="gauges">
          <div class="gauge">
            {{ Layout.die(6, "die-teal") }}
            <span class="gauge-name">Energía</span>
          </div>
          <div class="gauge">
            {{ Layout.die(6, "die-gold") }}
            <span class="gauge-name">Escudo</span>
          </div>
          <div class="gauge">
            {{ Layout.die(0, "die-coral") }}
            <span class="gauge-name">Pistas</span>
          </div>
        </div>
        <p class="hint" style="margin: 1rem 0 0">
          Tres dados D6 quedan a la vista de todos. Energía y Escudo pueden superar 6, con tope 12 y piso 0. Si la Energía o el Escudo llegan a 0 en cualquier momento, la expedición termina. Si las Pistas llegan a 6, gana en el momento; si el mismo efecto llega a 6 Pistas, primero gana.
        </p>
      </aside>
    </div>
  </section>

  <section>
    <div class="section-head">
      <h2>Cómo se juega</h2>
      <p>Turno 0 y tres pasos por turno. Sin tablero.</p>
    </div>
    <ol class="steps">
      <li>
        <span class="num">1</span>
        <span><strong>Turno 0: prepará la mesa</strong>Todos 6 de Energía, 6 de Escudo y 0 Pistas. Revelá 3 Misiones. Armá la mano: Experto roba 3; Normal arranca con el Kit (+1/+1); Asistido con la Carga (+2/+2). Siempre 3 cartas.</span>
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
        <span><strong>Cerrá el turno</strong>Revelá una Misión nueva pagando 1 Energía (obligatorio), robá 1 carta y descartá hasta tener 3. El turno pasa al siguiente jugador.</span>
      </li>
    </ol>
  </section>

  <section>
    <div class="split">
      <div>
        <div class="section-head">
          <h2>Prepará la mesa</h2>
        </div>
        <p class="muted">Podés jugar solo o en cooperativo con amigos: la mesa es una y el turno rota entre los jugadores. Siempre hay 3 cartas de Misión y la mano se mantiene en 3.</p>
        <form method="post" action="/juego" class="panel">
          {{ session.csrf }}
          <input type="hidden" name="accion" value="nueva" />
          <label for="jugadores"><strong>Jugadores en la mesa</strong></label>
          <p style="margin: 0.4rem 0 0.9rem">
            <select id="jugadores" name="jugadores" style="font: inherit; padding: 0.5rem 0.7rem; border-radius: 8px; background: var(--navy); color: inherit; border: 1px solid rgba(51,187,204,.35)">
              {{ Views.playerOptions(jugadoresInicial) }}
            </select>
          </p>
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
    <p class="muted">10 a 20 minutos. Solo o de 2 a 6 jugadores. Desde los 5 años, con las cartas a la vista.</p>
    <a class="btn btn-primary" href="/juego">Probar la expedición</a>
  </section>
</main>, "XP · En busca del Megalodón")
