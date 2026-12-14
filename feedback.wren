import "_app/template" for Layout
import "_app/game" for Game
import "_app/aviso" for Aviso

var session = Session.new()
var ok = Request.get("ok", "") == "1"
var error = ""
var mensaje = ""
var contacto = ""
var g = null
var gameId = session.get("gameId")
if (gameId != null && gameId != "") g = Game.find(gameId)

if (Request.isPost) {
  mensaje = Request.post("mensaje", "").trim
  contacto = Request.post("contacto", "").trim
  if (!session.csrfOk) {
    error = "La sesión venció. Recargá la página y volvé a intentar."
  } else if (mensaje == "") {
    error = "Escribí un mensaje antes de enviar."
  } else if (mensaje.count > 2000) {
    error = "El mensaje es muy largo: máximo 2000 caracteres."
  } else if (contacto.count > 120) {
    error = "El contacto es muy largo: máximo 120 caracteres."
  } else {
    var gid = g == null ? null : g.id
    var turno = g == null ? null : g.turno
    var modo = g == null ? "sin partida" : g.modo
    `INSERT INTO feedback (mensaje, contacto, gameId, turno, modo) VALUES (?, ?, ?, ?, ?)`.query([mensaje, contacto, gid, turno, modo])
    var id = `SELECT MAX(id) AS id FROM feedback`.first["id"].toNum
    var texto = "xp - feedback #" + id.toString + ": " + mensaje
    if (contacto != "") texto = texto + " · contacto: " + contacto
    if (g != null) texto = texto + " · partida #" + g.id.toString + " (turno " + g.turno.toString + ", modo " + g.modo + ")"
    var enviado = Aviso.enviar(texto)
    `UPDATE feedback SET enviado = ? WHERE id = ?`.query(enviado ? 1 : 0, id)
    return Response.redirect("/feedback?ok=1")
  }
}

return Layout.render(<main>
  <header class="board-head">
    <div>
      <p class="eyebrow">Expedición en beta</p>
      <h1>Enviar feedback</h1>
    </div>
    <div class="board-meta">
      <p class="pill">Beta abierta</p>
      {{ g != null && <a class="btn btn-ghost btn-small" href="/juego">Volver a la partida</a> }}
      {{ g == null && <a class="btn btn-ghost btn-small" href="/juego">Ir a la expedición</a> }}
    </div>
  </header>

  <section class="panel">
    {{ ok && <p class="aviso" role="status">¡Gracias! El feedback quedó guardado y le llegó al equipo.</p> }}
    {{ error != "" && <p class="aviso" role="alert">{{ error }}</p> }}
    <p class="lead">Contanos qué te gustó, qué no, qué se rompió o qué te gustaría ver. Se guarda en la base de la beta y nos llega por Telegram.</p>
    <form method="post" class="feedback-form">
{{ session.csrf }}
      <label for="mensaje"><strong>Tu mensaje</strong></label>
      <textarea id="mensaje" name="mensaje" rows="7" maxlength="2000" required placeholder="Ejemplo: jugamos de a tres y la pantalla de cambio de turno estuvo genial, pero...">{{ mensaje }}</textarea>
      <label for="contacto"><strong>Contacto (opcional)</strong></label>
      <input id="contacto" name="contacto" type="text" maxlength="120" value="{{ contacto }}" placeholder="Tu nombre, mail o @usuario" />
      <p class="hint">Si estás en una partida, adjuntamos el número de partida, el turno y el modo para ubicar mejor el problema. No compartimos nada con terceros.</p>
      <div>
        <button class="btn btn-primary">Enviar feedback</button>
      </div>
    </form>
  </section>
</main>, "Feedback · XP")
