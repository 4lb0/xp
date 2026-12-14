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
if (g == null) {
  var cookieToken = Cookie.get("xpGame")
  if (cookieToken != null && cookieToken != "") g = Game.findByToken(cookieToken)
}

// El modal en juego manda el mismo formulario por fetch y espera JSON; la
// página /feedback sigue siendo un POST clásico con redirect.
var isAjax = Request.header("x-requested-with", "") == "feedback"

if (Request.isPost) {
  mensaje = Request.post("mensaje", "").trim
  contacto = Request.post("contacto", "").trim
  var pantalla = Request.post("pantalla", "").trim
  var dispositivoCliente = Request.post("dispositivo", "").trim
  var captura = Request.file("captura")

  if (!session.csrfOk) {
    error = "La sesión venció. Recargá la página y volvé a intentar."
  } else if (mensaje == "") {
    error = "Escribí un mensaje antes de enviar."
  } else if (mensaje.count > 2000) {
    error = "El mensaje es muy largo: máximo 2000 caracteres."
  } else if (contacto.count > 120) {
    error = "El contacto es muy largo: máximo 120 caracteres."
  } else if (pantalla.count > 300) {
    error = "La pantalla es demasiado larga."
  } else if (dispositivoCliente.count > 600) {
    error = "El detalle del dispositivo es demasiado largo."
  } else if (captura != null && captura.size > 0 && !captura.type.startsWith("image/")) {
    error = "La captura tiene que ser una imagen."
  }

  if (error == "" && captura != null && captura.size > 0) {
    captura.save
  }

  if (error == "") {
    var gid = g == null ? null : g.id
    var turno = g == null ? null : g.turno
    var modo = g == null ? "sin partida" : g.modo
    var vista = pantalla == "" ? Request.uri : pantalla
    var ua = Request.header("user-agent", "")
    var dispositivo = ua
    if (dispositivoCliente != "") {
      dispositivo = dispositivo == "" ? dispositivoCliente : dispositivo + " · " + dispositivoCliente
    }
    if (dispositivo.count > 1200) dispositivo = dispositivo[0...1200]

    var estado = "sin partida"
    if (g != null) {
      estado = Json.stringify({
        "status": g.status,
        "fase": g.fase,
        "modo": g.modo,
        "turno": g.turno,
        "energia": g.energia,
        "escudo": g.escudo,
        "pistas": g.pistas,
        "jugadas": g.jugadas,
        "resueltas": g.resueltas,
        "resultado": g.resultado,
        "pruebaCarta": g.pruebaCarta,
        "pruebaOpcion": g.pruebaOpcion,
        "mesa": Game.count(g.id, "mesa"),
        "mano": Game.count(g.id, "mano"),
        "herramientas": Game.count(g.id, "herramientas")
      })
      if (estado.count > 2000) estado = estado[0...2000]
    }

    var capturaId = (captura != null && captura.size > 0) ? captura.id : null
    `INSERT INTO feedback (mensaje, contacto, gameId, turno, modo, pantalla, estado, dispositivo, capturaId) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`.query([mensaje, contacto, gid, turno, modo, vista, estado, dispositivo, capturaId])
    var id = `SELECT MAX(id) AS id FROM feedback`.first["id"].toNum
    var texto = "xp - feedback #" + id.toString + ": " + mensaje
    if (contacto != "") texto = texto + " · contacto: " + contacto
    if (g != null) texto = texto + " · partida #" + g.id.toString + " (turno " + g.turno.toString + ", modo " + g.modo + ")"
    if (vista != "") texto = texto + " · pantalla: " + vista
    if (estado != "" && estado != "sin partida") texto = texto + " · estado: " + estado
    if (dispositivo != "") texto = texto + " · dispositivo: " + dispositivo
    if (capturaId != null) texto = texto + " · captura: archivo #" + capturaId.toString
    var enviado = Aviso.enviar(texto)
    `UPDATE feedback SET enviado = ? WHERE id = ?`.query(enviado ? 1 : 0, id)
    if (isAjax) {
      return Response.json({"ok": true, "id": id, "mensaje": "¡Gracias! Tu feedback ayuda a que XP sea mejor."})
    }
    return Response.redirect("/feedback?ok=1")
  }

  if (isAjax) {
    Response.status(422)
    return Response.json({"ok": false, "error": error})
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
      <textarea id="mensaje" name="mensaje" rows="7" maxlength="2000" required placeholder="Ejemplo: jugué en modo Experto y la mesa se ve muy bien, pero...">{{ mensaje }}</textarea>
      <label for="contacto"><strong>Contacto (opcional)</strong></label>
      <input id="contacto" name="contacto" type="text" maxlength="120" value="{{ contacto }}" placeholder="Tu nombre, mail o @usuario" />
      <p class="hint">Si estás en una partida, adjuntamos el número de partida, el turno y el modo para ubicar mejor el problema. No compartimos nada con terceros.</p>
      <div>
        <button class="btn btn-primary">Enviar feedback</button>
      </div>
    </form>
  </section>
</main>, "Feedback · XP")
