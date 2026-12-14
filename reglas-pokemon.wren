import "_app/template" for Layout

return Layout.render(<main class="quick guide-page">
  <header class="board-head">
    <div>
      <p class="eyebrow">Manual en vocabulario de Pokémon TCG</p>
      <h1>XP para gente de Pokémon</h1>
    </div>
    <div class="board-meta">
      <p class="pill">Cómo jugar la expedición paso a paso</p>
      <a class="btn btn-ghost btn-small" href="/reglas">Reglas completas</a>
    </div>
  </header>

  <nav class="toc" aria-label="Secciones de la guía para jugadores de Pokémon">
    <a class="pill" href="#preparacion">Preparación</a>
    <a class="pill" href="#turno">El turno</a>
    <a class="pill" href="#disparos">Habilidades y efectos</a>
    <a class="pill" href="#pruebas">Dados</a>
    <a class="pill" href="#emboscadas">Emboscadas</a>
    <a class="pill" href="#cartas">Cartas y mazos</a>
    <a class="pill" href="#final">Final</a>
  </nav>

  <section class="quick-goal panel guide-goal">
    <div>
      <p class="eyebrow">La partida</p>
      <h2>Tomá las 6 Pistas (tus Premios) antes de que la Energía o el Escudo lleguen a 0.</h2>
      <p>XP es una expedición en solitario: tenés una mano de 3 cartas, 3 Misiones boca arriba en la mesa y dos contadores de PV, <strong>Energía</strong> y <strong>Escudo</strong>, que arrancan en 6 y 6 (5 y 5 en Experto). Las <strong>Pistas</strong> son tus cartas de Premio: al llegar a 6, ganás en ese mismo momento.</p>
      <p>Cada turno tiene su comienzo, tu fase de acción, la fase de ataque a una Misión y el cierre. El objetivo es tomar las 6 Pistas antes de que la Energía o el Escudo lleguen a 0.</p>
    </div>
    <div class="quick-gauges" aria-label="Los tres contadores">
      <div class="quick-gauge">
        <svg aria-hidden="true"><use href="#ico-bolt"/></svg>
        <strong>6</strong>
        <span>Energía</span>
      </div>
      <div class="quick-gauge">
        <svg aria-hidden="true"><use href="#ico-shield"/></svg>
        <strong>6</strong>
        <span>Escudo</span>
      </div>
      <div class="quick-gauge">
        <svg aria-hidden="true"><use href="#ico-trophy"/></svg>
        <strong>0 → 6</strong>
        <span>Pistas</span>
      </div>
    </div>
    <div class="guide-turn-key" aria-label="Resumen del turno">
      <div class="guide-turn-key-item"><b>1</b><span><strong>Al comienzo del turno</strong> se disparan tus Herramientas</span></div>
      <div class="guide-turn-key-item"><b>2</b><span><strong>Fase de acción:</strong> jugá 1 carta de la mano</span></div>
      <div class="guide-turn-key-item"><b>3</b><span><strong>Fase de ataque:</strong> resolvé 1 Misión con una tirada</span></div>
      <div class="guide-turn-key-item"><b>4</b><span><strong>Cierre:</strong> pagá 1 Energía, reponé, robá 1 y descartá a 3</span></div>
    </div>
  </section>

  <section class="quick-section" id="preparacion">
    <div class="quick-section-head">
      <h2>Preparación: turno 0</h2>
      <p>Todo listo antes de la primera Misión.</p>
    </div>
    <div class="guide-prep-grid">
      <article class="guide-prep-card" style="--phase: var(--turquoise)">
        <div class="guide-prep-head">
          <span class="guide-prep-ico">{{ Layout.icon("🎲") }}</span>
          <h3>Pongan los contadores</h3>
        </div>
        <div class="guide-counter-row">
          <div class="guide-mini-counter">{{ Layout.die(6, "die-teal") }}<strong>6</strong><span>Energía</span></div>
          <div class="guide-mini-counter">{{ Layout.die(6, "die-gold") }}<strong>6</strong><span>Escudo</span></div>
          <div class="guide-mini-counter">{{ Layout.die(0, "die-coral") }}<strong>0 → 6</strong><span>Pistas</span></div>
        </div>
        <p>Normal y Principiante arrancan con <strong>6 de Energía</strong> y <strong>6 de Escudo</strong>; Experto, con <strong>5 y 5</strong>. Siempre <strong>0 Pistas</strong>. Energía y Escudo son tus dos contadores de PV: pueden superar 6 hasta un tope de 12 y nunca bajan de 0. Las Pistas van de 0 a 6.</p>
      </article>

      <article class="guide-prep-card" style="--phase: var(--coral)">
        <div class="guide-prep-head">
          <span class="guide-prep-ico">{{ Layout.icon("🃏") }}</span>
          <h3>Revelen 3 cartas de Misión</h3>
        </div>
        <div class="guide-card-row" aria-hidden="true">
          <svg class="quick-card coral"><use href="#ico-card"/></svg>
          <svg class="quick-card green"><use href="#ico-card"/></svg>
          <svg class="quick-card cyan"><use href="#ico-card"/></svg>
        </div>
        <p>Siempre 3, como los Pokémon en juego del rival. Quedan boca arriba en la mesa como las Misiones activas. Si alguna es una <strong>Emboscada</strong>, resolvé su habilidad al entrar en juego (ver más abajo).</p>
      </article>

      <article class="guide-prep-card" style="--phase: var(--gold)">
        <div class="guide-prep-head">
          <span class="guide-prep-ico">{{ Layout.icon("🖐️") }}</span>
          <h3>Armen la mano</h3>
        </div>
        <div class="guide-card-row" aria-hidden="true">
          <svg class="quick-card gold"><use href="#ico-card"/></svg>
          <svg class="quick-card cyan"><use href="#ico-card"/></svg>
          <svg class="quick-card gold"><use href="#ico-card"/></svg>
        </div>
        <div class="guide-mode-list">
          <div class="guide-mode-row"><strong>Experto</strong><span>robá 3</span></div>
          <div class="guide-mode-row"><strong>Normal</strong><span>Kit de emergencia + robá hasta 3</span></div>
          <div class="guide-mode-row"><strong>Principiante</strong><span>Carga de emergencia + robá hasta 3</span></div>
        </div>
        <p>Tu mano inicial es de 3 cartas de Equipo. La carta de apoyo cuenta para las 3.</p>
      </article>
    </div>
    <div class="guide-callout">
      {{ Layout.icon("🂠") }}
      <p><strong>Mazos fijos:</strong> 40 Misiones y 44 copias de Equipo. Si un mazo se queda sin cartas, barajás su pila de descartes y seguís robando de ese mazo.</p>
    </div>
  </section>

  <section class="quick-section" id="turno">
    <div class="quick-section-head">
      <h2>El turno, paso a paso</h2>
      <p>El turno es tuyo: las decisiones de la expedición son tuyas.</p>
    </div>
    <div class="guide-phase-grid">
      <article class="guide-phase-card is-inicio">
        <div class="guide-phase-head">
          <span class="guide-phase-num">1</span>
          <span class="guide-phase-ico"><svg aria-hidden="true"><use href="#ico-refresh"/></svg></span>
          <div>
            <p class="guide-phase-kicker">Fase de inicio</p>
            <h3>Al comienzo del turno</h3>
          </div>
        </div>
        <p>Se disparan las habilidades de tus Herramientas que dicen “al comienzo del turno” o “al empezar”: el <strong>Generador Auxiliar</strong> (si la Energía está en 4 o menos, ganás 1 de Energía) y el <strong>Generador de Escudo</strong> (si el Escudo está en 4 o menos, ganás 1 de Escudo). Los contadores no pasan de 12. El robo de cartas ocurre en el cierre, no en esta fase.</p>
      </article>

      <article class="guide-phase-card is-principal">
        <div class="guide-phase-head">
          <span class="guide-phase-num">2</span>
          <span class="guide-phase-ico"><svg aria-hidden="true"><use href="#ico-play"/></svg></span>
          <div>
            <p class="guide-phase-kicker">Fase de acción</p>
            <h3>Maniobra</h3>
          </div>
        </div>
        <p>En tu turno jugá <strong>hasta 1 carta</strong> de la mano, o pasá. Jugarla no consume Energía: solo pagás lo que indique el texto. Una <strong>Herramienta</strong> se queda en el campo, como una Herramienta Pokémon; solo podés tener una activa, así que si jugás otra, la anterior va al descarte. Una <strong>Maniobra</strong> es como un Partidario u Objeto: se juega antes de elegir la Misión. Las de “Ahora” se resuelven en el acto y van al descarte; las de “Antes de tirar” quedan preparadas boca arriba hasta que se resuelve la Misión y después van al descarte. Una carta de <strong>apoyo</strong> es como una Poción: suma Energía y Escudo, gasta tu carta del turno y va al descarte. La mano se mantiene entre turnos: conservás las cartas que no jugaste.</p>
      </article>

      <article class="guide-phase-card is-mision">
        <div class="guide-phase-head">
          <span class="guide-phase-num">3</span>
          <span class="guide-phase-ico"><svg aria-hidden="true"><use href="#ico-dice"/></svg></span>
          <div>
            <p class="guide-phase-kicker">Fase de ataque</p>
            <h3>Elegí y resolved</h3>
          </div>
        </div>
        <p>Elegí una de las 3 Misiones, como elegís a qué Pokémon del rival atacar, y una de sus opciones. Leé la situación y resolvé la tirada de dados: éxito o fallo. Aplicá el efecto y mandá la carta de Misión al descarte de Misiones. Revisá los contadores en ese momento: si las Pistas llegan a 6, ganás; si la Energía o el Escudo llegan a 0, perdés. Una Misión por turno.</p>
      </article>

      <article class="guide-phase-card is-cierre">
        <div class="guide-phase-head">
          <span class="guide-phase-num">4</span>
          <span class="guide-phase-ico"><svg aria-hidden="true"><use href="#ico-deck"/></svg></span>
          <div>
            <p class="guide-phase-kicker">Fin de turno</p>
            <h3>Cierre</h3>
          </div>
        </div>
        <p>Pagá <strong>1 Energía</strong> por el desgaste del submarino (obligatorio; <strong>Ahorro de Oxígeno</strong> lo saltea; si te deja en 0, perdés en ese momento). Revelá 1 carta nueva del Mazo de Misiones; si es una Emboscada, dispara al entrar en juego. Robá <strong>1 carta</strong> del Mazo de Equipo y descartá hasta tener 3 en la mano. El turno avanza y, al comienzo del siguiente, se disparan tus Herramientas.</p>
      </article>
    </div>

    <div class="quick-example guide-example">
      <p class="eyebrow">Un turno en clave Pokémon</p>
      <div class="guide-turn-log">
        <div class="guide-log-row">
          <span class="guide-log-tag">Al comienzo</span>
          <p>Tenés 5 de Energía y 5 de Escudo, así que tus Herramientas no disparan (solo lo hacen en 4 o menos).</p>
        </div>
        <div class="guide-log-row">
          <span class="guide-log-tag">Fase de acción</span>
          <p>Jugás <strong>Turbo de Emergencia</strong> y queda preparado boca arriba; gastaste tu carta del turno.</p>
        </div>
        <div class="guide-log-row">
          <span class="guide-log-tag">Fase de ataque</span>
          <p>Elegís <strong>El ojo en la roca</strong> (1 dado, 4+) y tirás un 2. Turbo suma +2 al total: llega a 4 y es éxito, +1 Pista. La Misión y Turbo van al descarte.</p>
        </div>
        <div class="guide-log-row">
          <span class="guide-log-tag">Cierre</span>
          <p>Pagás 1 Energía (5 → 4), revelás la Misión nueva, robás 1 carta de Equipo y quedás con 3 en mano (habías jugado una).</p>
        </div>
        <div class="guide-log-row">
          <span class="guide-log-tag">Turno siguiente</span>
          <p>Al comienzo del turno, con la Energía en 4, tu Generador Auxiliar dispara y sube a 5.</p>
        </div>
      </div>
    </div>
  </section>

  <section class="quick-section" id="disparos">
    <div class="quick-section-head">
      <h2>Habilidades disparadas, pasivas y de reemplazo</h2>
      <p>Cómo se leen las cartas de Equipo y las Misiones cuando quedan en juego.</p>
    </div>
    <div class="guide-trigger-grid">
      <article class="guide-trigger-card is-turquoise">
        <span class="guide-timing">{{ Layout.icon("🔁") }} Al comienzo del turno</span>
        <h3>Generador Auxiliar</h3>
        <p>Si la <strong>Energía</strong> está en 4 o menos, ganás 1 de Energía. Tope 12.</p>
      </article>
      <article class="guide-trigger-card is-gold">
        <span class="guide-timing">{{ Layout.icon("🔁") }} Al comienzo del turno</span>
        <h3>Generador de Escudo</h3>
        <p>Si el <strong>Escudo</strong> está en 4 o menos, ganás 1 de Escudo. Tope 12.</p>
      </article>
      <article class="guide-trigger-card is-coral">
        <span class="guide-timing">{{ Layout.icon("🃏") }} Al entrar en juego</span>
        <h3>Emboscadas de Misión</h3>
        <p>Cobran su <strong>coste de entrada</strong> una sola vez, cuando la carta entra en juego.</p>
      </article>
      <article class="guide-trigger-card is-cyan">
        <span class="guide-timing">{{ Layout.icon("✨") }} Cuando ganás Pistas</span>
        <h3>Brazo Robótico</h3>
        <p>Si algún dado de la prueba muestra 6, ganás 1 Pista extra. El Arpón Rastreador tiene su propia tirada y no lo activa.</p>
      </article>
      <article class="guide-trigger-card is-turquoise">
        <span class="guide-timing">{{ Layout.icon("♾️") }} Siempre (pasiva)</span>
        <h3>Estabilizadores</h3>
        <p>+1 al total de todas las tiradas de 2 dados.</p>
      </article>
      <article class="guide-trigger-card is-gold">
        <span class="guide-timing">{{ Layout.icon("👀") }} Una vez por Misión</span>
        <h3>Sonar de Alta Frecuencia</h3>
        <p>Mirá la carta de arriba del Mazo de Misiones con todo su contenido, antes de elegir.</p>
      </article>
    </div>

    <div class="guide-callout is-coral">
      {{ Layout.icon("🛡️") }}
      <p><strong>Antes de que disparen:</strong> si el pago del cierre anterior dejó un total en 0, la partida terminó antes de que tus Herramientas puedan disparar.</p>
    </div>

    <div class="panel guide-effect-panel">
      <h3>Efectos de reemplazo</h3>
      <p>Se juegan como Maniobra en la fase de acción y se aplican durante la Misión.</p>
      <dl class="guide-effect-list">
        <div class="guide-effect-item"><dt>Blindaje de Titanio</dt><dd>Reduce 1 el daño al Escudo de esa Misión.</dd></div>
        <div class="guide-effect-item"><dt>Lanzar Cebo</dt><dd>Cancela una pérdida de Escudo en esa Misión.</dd></div>
        <div class="guide-effect-item"><dt>Ahorro de Oxígeno</dt><dd>En esa Misión no perdés Energía: ni por el consumo del cierre ni por cartas.</dd></div>
        <div class="guide-effect-item"><dt>Turbo de Emergencia</dt><dd>Suma +2 al total de la tirada.</dd></div>
        <div class="guide-effect-item"><dt>Giro Brusco</dt><dd>Invierte el dado de una prueba de Par o Impar (Par ↔ Impar) antes de las sumas.</dd></div>
        <div class="guide-effect-item"><dt>Focos Abisales</dt><dd>Si una prueba de Par o Impar falla, relanza un dado una vez.</dd></div>
        <div class="guide-effect-item"><dt>Suerte del Principiante</dt><dd>Si la tirada falla, vuelve a tirar todos los dados una vez.</dd></div>
      </dl>
    </div>
    <div class="guide-callout is-gold">
      {{ Layout.icon("👆") }}
      <p><strong>Timing:</strong> las Maniobras de prueba se juegan en la fase de acción, antes de elegir la Misión: se comprometen a ciegas. Si la opción que eligen no es de Par o Impar, Giro Brusco y Focos Abisales se pierden. Se eligen antes de ver el dado.</p>
    </div>
  </section>

  <section class="quick-section" id="pruebas">
    <div class="quick-section-head">
      <h2>La tirada de la Misión</h2>
      <p>Todas las Misiones se resuelven con uno o dos dados de seis caras.</p>
    </div>
    <div class="guide-dice-grid">
      <div class="guide-dice-card">
        <div class="guide-dice-faces">{{ Layout.die(4) }}</div>
        <strong>PAR</strong>
        <span>Sale 2, 4 o 6.</span>
        <span class="guide-dice-example">Un dado muestra un número par.</span>
      </div>
      <div class="guide-dice-card">
        <div class="guide-dice-faces">{{ Layout.die(3) }}</div>
        <strong>IMPAR</strong>
        <span>Sale 1, 3 o 5.</span>
        <span class="guide-dice-example">Un dado muestra un número impar.</span>
      </div>
      <div class="guide-dice-card">
        <div class="guide-dice-faces">{{ Layout.die(5) }}</div>
        <strong>1 DADO, 4+</strong>
        <span>El dado alcanza el número o más.</span>
        <span class="guide-dice-example">Sale 4, 5 o 6.</span>
      </div>
      <div class="guide-dice-card">
        <div class="guide-dice-faces">{{ Layout.die(5) }}<span class="guide-dice-plus">+</span>{{ Layout.die(3) }}</div>
        <strong>2 DADOS, 8+</strong>
        <span>La suma de los dos dados alcanza el número.</span>
        <span class="guide-dice-example">5 + 3, 6 + 4.</span>
      </div>
      <div class="guide-dice-card">
        <div class="guide-dice-faces">{{ Layout.die(4) }}{{ Layout.die(4) }}</div>
        <strong>DOBLES</strong>
        <span>Los dos dados muestran lo mismo.</span>
        <span class="guide-dice-example">3 y 3.</span>
      </div>
      <div class="guide-dice-card">
        <div class="guide-dice-faces">{{ Layout.die(2) }}{{ Layout.die(5) }}</div>
        <strong>SIN 1 NI 6</strong>
        <span>Ninguno de los dos dados muestra 1 ni 6.</span>
        <span class="guide-dice-example">2 y 5 sirven; 1 y 3 no.</span>
      </div>
    </div>

    <h3 class="guide-subhead">Orden de resolución de una tirada</h3>
    <ol class="guide-steps">
      <li><span class="guide-step-num">1</span><p><strong>Tirá.</strong> En la app o con los dados de la mesa. Si tirás en la mesa, cargá lo que salió: la app aplica las mismas reglas.</p></li>
      <li><span class="guide-step-num">2</span><p><strong>Aplicá las sumas.</strong> Turbo de Emergencia (+2 al total) y Estabilizadores (+1 en tiradas de 2 dados) se suman al resultado.</p></li>
      <li><span class="guide-step-num">3</span><p><strong>Aplicá las re-tiradas.</strong> Si la tirada falla, Suerte del Principiante vuelve a tirar todos los dados y Focos Abisales relanza un dado. Si el efecto es de un solo dado, te quedás con uno y relanzás el otro.</p></li>
      <li><span class="guide-step-num">4</span><p><strong>Volvé a aplicar las sumas.</strong> Cada tirada nueva pasa otra vez por los efectos de sumar. Se repite hasta que no queden efectos de volver a tirar.</p></li>
      <li><span class="guide-step-num">5</span><p><strong>Resolvé una sola vez.</strong> Recién ahí se aplica el éxito o el fallo de la Misión. El resultado se resuelve en el acto y se pasa al cierre.</p></li>
    </ol>

    <div class="guide-callout">
      {{ Layout.icon("🎲") }}
      <p><strong>Arpón Rastreador:</strong> tiene su propia tirada: gasta 2 de Energía, tira 1 dado y con par gana 1 Pista. Esa tirada no recibe Turbo, Estabilizadores ni Brazo Robótico.</p>
    </div>
  </section>

  <section class="panel guide-ambush" id="emboscadas">
    <div class="guide-section-title">
      <span class="guide-section-icon">{{ Layout.icon("🃏") }}</span>
      <h2>Emboscadas: habilidad al entrar en juego</h2>
    </div>
    <div class="guide-ambush-flow" aria-hidden="true">
      <span class="guide-flow-node">Entra una Misión</span>
      <span class="guide-flow-arrow">→</span>
      <span class="guide-flow-node is-cost">{{ Layout.icon("⚡") }} −1 · {{ Layout.icon("🛡️") }} −1 · {{ Layout.icon("🔍") }} −1</span>
      <span class="guide-flow-arrow">→</span>
      <span class="guide-flow-node">Se resuelve en el acto</span>
    </div>
    <p><strong>Emboscada</strong> es una carta de Misión con coste de entrada. Cuando entra en juego, cobra <strong>1 Energía</strong>, <strong>1 Escudo</strong> o <strong>1 Pista</strong>, y tiene una sola opción. Se resuelve como una habilidad al entrar en juego: se aplica en el acto.</p>
    <p>Si entran varias a la vez (por ejemplo, en el reparto inicial de 3 Misiones), elegís cuál sufrir: solo esa cobra y las demás no se aplican. Si todas cuestan lo mismo, no hay elección: se aplica una al azar. Una emboscada que ya está en la mesa no vuelve a cobrar.</p>
    <div class="guide-callout is-gold">
      {{ Layout.icon("🃏") }}
      <p>También dispara si una carta nueva entra por <strong>Señuelo Luminoso</strong>. Revisá victoria y derrota apenas se aplica el coste de entrada.</p>
    </div>
  </section>

  <section class="quick-section" id="cartas">
    <div class="quick-section-head">
      <h2>Cartas, mazos y apoyos</h2>
      <p>Dos mazos fijos: 40 Misiones y 44 copias de Equipo. Los mazos vienen armados: todas las cartas están en la caja.</p>
    </div>
    <h3 class="guide-subhead">Cómo leer una carta de Equipo</h3>
    <div class="quick-key">
      <article class="fake-card gold">
        <span class="fake-emoji">{{ Layout.icon("🔋") }}</span>
        <small>{{ Layout.icon("🔧") }} Herramienta · queda</small>
        <strong>Generador Auxiliar</strong>
        <span class="use-badge use-always">{{ Layout.icon("♾️") }} Siempre</span>
        <span class="chip chip-energia">{{ Layout.icon("⚡") }} +1</span>
        <small>al comienzo del turno, si está en 4 o menos</small>
      </article>
      <article class="fake-card purple">
        <span class="fake-emoji">{{ Layout.icon("⚡") }}</span>
        <small>{{ Layout.icon("🃏") }} Maniobra · una vez</small>
        <strong>Batería de Respaldo</strong>
        <span class="use-badge use-now">{{ Layout.icon("👆") }} Ahora</span>
        <span class="chip chip-energia">{{ Layout.icon("⚡") }} +2</span>
        <small>se resuelve y va al descarte</small>
      </article>
      <article class="fake-card purple">
        <span class="fake-emoji">{{ Layout.icon("🚀") }}</span>
        <small>{{ Layout.icon("🃏") }} Maniobra · una vez</small>
        <strong>Turbo de Emergencia</strong>
        <span class="use-badge use-before">{{ Layout.icon("🎲") }} Antes de tirar</span>
        <span class="chip chip-dado">{{ Layout.icon("🎲") }} +2</span>
        <small>se prepara antes de elegir la Misión</small>
      </article>
    </div>
    <div class="quick-rules guide-key-rules">
      <span><strong>{{ Layout.icon("🔧") }} Herramienta:</strong> queda en el campo, como una Herramienta Pokémon. Solo una activa.</span>
      <span><strong>{{ Layout.icon("🃏") }} Maniobra:</strong> como Partidario u Objeto: se juega, se resuelve y va al descarte.</span>
      <span><strong>{{ Layout.icon("👆") }} Ahora:</strong> efecto inmediato al jugarlo: Soldadura, Batería, Análisis Rápido, Señuelo Luminoso o Arpón.</span>
      <span><strong>{{ Layout.icon("🎲") }} Antes de tirar:</strong> se prepara antes de elegir la Misión; modifica o vuelve a tirar la prueba.</span>
      <span><strong>{{ Layout.icon("♾️") }} Siempre:</strong> habilidad pasiva o disparada mientras la Herramienta está en el campo.</span>
    </div>

    <div class="panel support-panel guide-support">
      <h2>Cartas de apoyo</h2>
      <p>Dos Maniobras especiales, como Pociones que recuperan dos contadores a la vez: <strong>Kit de emergencia</strong> y <strong>Carga de emergencia</strong>.</p>
      <div class="guide-support-grid">
        <article class="guide-support-card">
          <small>Normal · arranca en la mano</small>
          <strong>Kit de emergencia</strong>
          <div class="effect-chips">
            <span class="chip chip-energia">{{ Layout.icon("⚡") }} +1</span>
            <span class="chip chip-escudo">{{ Layout.icon("🛡️") }} +1</span>
          </div>
        </article>
        <article class="guide-support-card">
          <small>Principiante · arranca en la mano</small>
          <strong>Carga de emergencia</strong>
          <div class="effect-chips">
            <span class="chip chip-energia">{{ Layout.icon("⚡") }} +2</span>
            <span class="chip chip-escudo">{{ Layout.icon("🛡️") }} +2</span>
          </div>
        </article>
      </div>
      <p>En <strong>Normal</strong> el Kit arranca en la mano. En <strong>Principiante</strong>, la Carga. Se juegan como cualquier carta: gastan tu carta del turno, se resuelven en el acto y van al descarte. En <strong>Experto</strong> quedan en el mazo.</p>
      <div class="guide-callout">
        {{ Layout.icon("🖐️") }}
        <p>Las 3 Misiones en la mesa, la mano de 3 y las 6 Pistas para ganar son siempre iguales.</p>
      </div>
    </div>
  </section>

  <section class="quick-section" id="final">
    <div class="quick-section-head">
      <h2>Final de la partida</h2>
      <p>Se revisa después de cada efecto o pago, en este orden: primero la victoria, después la derrota.</p>
    </div>
    <div class="quick-end">
      <article class="quick-end-card win">
        <svg aria-hidden="true"><use href="#ico-trophy"/></svg>
        <div>
          <p class="eyebrow">Ganás</p>
          <h2>6 Pistas</h2>
          <p>Tomás tu sexta carta de Premio: victoria inmediata. En ese momento, en cualquier parte de la partida. Si el mismo efecto también deja la Energía o el Escudo en 0, primero ganás.</p>
        </div>
      </article>
      <article class="quick-end-card lose">
        <svg aria-hidden="true"><use href="#ico-broken"/></svg>
        <div>
          <p class="eyebrow">Perdés</p>
          <h2>0 de Energía o 0 de Escudo</h2>
          <p>Derrota inmediata. En cualquier momento, incluso al pagar el cierre. No hay turno de gracia: los disparos del turno siguiente no alcanzan a resolver.</p>
        </div>
      </article>
    </div>
    <div class="guide-final-notes">
      <div class="guide-note"><strong>Un mazo se queda sin cartas</strong>Barajás su pila de descartes y seguís robando. La partida continúa.</div>
      <div class="guide-note"><strong>Un contador supera 12 o bajaría de 0</strong>Ningún contador baja de 0 ni pasa de 12, y no se puede pagar lo que no se tiene.</div>
    </div>
    <div class="quick-actions">
      <a class="btn btn-primary" href="/juego">Iniciar expedición</a>
      <a class="btn btn-ghost" href="/reglas">Reglas completas</a>
      <a class="btn btn-ghost" href="/como-jugar">Guía visual</a>
    </div>
  </section>
</main>, "Cómo jugar · Reglas para gente de Pokémon · XP")
