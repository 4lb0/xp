import "/_app/template" for Layout

// Componentes de vista compartidos. Cada método devuelve un solo HtmlNode, así
// que se interpola con {{ Views.algo(...) }} sin escapado doble.
class Views {
  static cardArt(card) { <span class="card-art"><img class="card-illo" src="/img/cartas/{{ card.id }}.svg" width="300" height="190" alt="" decoding="async" /></span> }

  static cardFamily(card, familyLabel, withIcon) { <span class="card-family">{{ withIcon && Layout.icon(card.typeIcon) }} {{ familyLabel }} · <span class="card-id">{{ card.id }}</span></span> }

  static cardTitle(card) { <h3>{{ card.name }}</h3> }

  static cardBadge(card) { <span class="use-badge {{ card.useClass }}" title="{{ card.useHint }}">{{ Layout.icon(card.useIcon) }} {{ card.useLabel }}</span> }

  static cardChips(card) { <div class="effect-chips">
    {{ card.helpChips.map{|h| <span class="chip {{ h["cls"] }}" title="{{ h["title"] }}" aria-label="{{ h["title"] }}">{{ Layout.icon(h["icon"]) }} {{ h["text"] }}</span>} }}
  </div> }

  static cardText(card) { <section class="card-text">{{ card.body }}</section> }

  // Los tres contadores de la mesa. `extra` agrega una clase (por ejemplo la
  // variante del panel de final).
  static gauges(g, extra) { <section class="gauges-board {{ extra }}" aria-label="Contadores de la expedición">
    <article class="counter">
      {{ Layout.die(g.energia, "die-teal") }}
      <span class="counter-body">
        <span class="counter-label">Energía</span>
        <span class="counter-value">{{ g.energia }}</span>
      </span>
    </article>
    <article class="counter">
      {{ Layout.die(g.escudo, "die-gold") }}
      <span class="counter-body">
        <span class="counter-label">Escudo</span>
        <span class="counter-value">{{ g.escudo }}</span>
      </span>
    </article>
    <article class="counter">
      {{ Layout.die(g.pistas, "die-coral") }}
      <span class="counter-body">
        <span class="counter-label">Pistas</span>
        <span class="counter-value">{{ g.pistas }}</span>
      </span>
    </article>
  </section> }

  // Contadores compactos del rail móvil.
  static railState(g) { <div class="rail-state">
    <span class="rail-stat rail-energia" title="Energía {{ g.energia }}"><b>{{ g.energia }}</b><small>⚡</small></span>
    <span class="rail-stat rail-escudo" title="Escudo {{ g.escudo }}"><b>{{ g.escudo }}</b><small>🛡️</small></span>
    <span class="rail-stat rail-pistas" title="Pistas {{ g.pistas }}"><b>{{ g.pistas }}</b><small>🔍</small></span>
  </div> }

  // Opciones del selector de modo, compartidas por la portada y el arranque.
  static modeOptions(selected) { [
    <option value="experto" {{ selected == "experto" ? "selected" : "" }}>Experto — 5 y 5, sin apoyos</option>,
    <option value="casual" {{ selected == "casual" ? "selected" : "" }}>Normal — 6 y 6 + Kit en la mano</option>,
    <option value="facil" {{ selected == "facil" ? "selected" : "" }}>Principiante — 6 y 6 + Carga en la mano</option>
  ] }

  // Selector de un dado de 1 a 6.
  static dieSelect(name, label) { <label class="die-select">{{ label }}<select name="{{ name }}">
      {{ [1, 2, 3, 4, 5, 6].map{|n| <option value="{{ n }}">{{ n }}</option>} }}
    </select></label> }

  // Botón flotante y modal de feedback de la partida. El enlace funciona sin
  // JS (lleva a /feedback); con JS se abre el diálogo sin recargar ni tocar la
  // partida. El contexto de juego lo completa el servidor al recibir el POST.
  static feedbackWidget(session) { <div class="feedback-ui">
    <a class="feedback-fab" id="feedback-open" href="/feedback" aria-label="Enviar feedback" title="Enviar feedback" aria-haspopup="dialog" aria-controls="feedback-dialog">
      <svg class="ico" aria-hidden="true" focusable="false"><use href="#ico-feedback"/></svg>
      <span class="feedback-fab-label">Feedback</span>
    </a>
    <dialog id="feedback-dialog" class="feedback-dialog" aria-labelledby="feedback-title" aria-describedby="feedback-desc">
      <div class="feedback-dialog-inner">
        <div class="feedback-dialog-head">
          <div>
            <p class="eyebrow">Beta</p>
            <h2 id="feedback-title">Ayudanos a mejorar XP</h2>
          </div>
          <button type="button" class="dialog-close" data-feedback-close aria-label="Cerrar">×</button>
        </div>
        <p class="feedback-dialog-desc" id="feedback-desc">¿Algo te resultó confuso? ¿Tenés una idea? ¿Solo querés contarnos cómo te fue? Nos encantaría leerte.</p>
        <form id="feedback-form" class="feedback-dialog-form" method="post" action="/feedback" enctype="multipart/form-data" novalidate>
{{ session.csrf }}
          <label class="visually-hidden" for="feedback-mensaje">Tu mensaje</label>
          <textarea id="feedback-mensaje" name="mensaje" rows="4" maxlength="2000" required placeholder="Contanos lo que quieras..."></textarea>
          <label class="feedback-file-label" for="feedback-captura">
            <span>Adjuntar captura (opcional)</span>
            <input class="feedback-file" id="feedback-captura" type="file" name="captura" accept="image/png,image/jpeg,image/webp,image/gif" />
          </label>
          <p class="feedback-file-name" id="feedback-file-name" aria-live="polite"></p>
          <p class="feedback-status" id="feedback-status" role="status" aria-live="polite"></p>
          <button class="btn btn-primary" id="feedback-submit" type="submit">Enviar feedback</button>
        </form>
        <div class="feedback-success" id="feedback-success" hidden>
          <p role="status">¡Gracias! Tu feedback ayuda a que XP sea mejor.</p>
          <button type="button" class="btn btn-ghost" data-feedback-close>Cerrar</button>
        </div>
      </div>
    </dialog>
  </div> }
}
