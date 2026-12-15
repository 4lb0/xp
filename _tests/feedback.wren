// Feedback de la beta: se guarda en SQLite y se avisa a notify por Telegram.
import "/_app/aviso" for Aviso

Test.clearHttpStubs()
Config.set("NOTIFY_URL", "https://notify.example.test")
Config.set("NOTIFY_KEY", "clave-de-prueba")
Test.stubHttp("https://notify.example.test*", {
  "status": 200,
  "headers": {"Content-Type": "application/json"},
  "body": "{\"ok\":true}",
})

// --- Portada y juego: sin CTA viejo, widget recién al tercer turno ---

Test.get("/")
  .status(200)
  .notContains("Feedback beta")
  .contains('<a href="/feedback">Feedback</a>')

Test.get("/juego")
  .status(200)
  .notContains('id="feedback-open"')
  .notContains('id="feedback-dialog"')

// --- Página de feedback ---

Test.get("/feedback")
  .status(200)
  .textContains("Enviar feedback")
  .contains("Tu mensaje")
  .contains("Contacto (opcional)")

// --- Enviar feedback: guarda y avisa una sola vez ---

var mensaje = "Prueba de feedback beta: la mesa se ve muy bien"
`DELETE FROM feedback WHERE mensaje = ?`.query(mensaje)
var antes = Test.httpCalls.count
Test.post("/feedback", {"mensaje": mensaje, "contacto": "test@example.com"}).withCsrf()
  .status(302)
  .header("Location", "/feedback?ok=1")
Test.assert(Test.httpCalls.count - antes == 1, "el feedback hace una sola llamada a notify")

var row = `SELECT * FROM feedback WHERE mensaje = ?`.first(mensaje)
Test.assert(row != null, "el feedback queda guardado en la base")
Test.assert(row["contacto"] == "test@example.com", "se guarda el contacto")
Test.assert(row["enviado"].toNum == 1, "se marca como enviado cuando notify responde ok")

Test.get("/feedback?ok=1")
  .status(200)
  .textContains("¡Gracias! El feedback quedó guardado")

// El aviso va en JSON para que el `#` del número no trunque el mensaje.
var mensajeConNumeral = "xp - feedback #99: hola con numeral"
Test.assert(Aviso.enviar(mensajeConNumeral), "avisa un mensaje con numeral")
var llamadaAviso = Test.httpCalls[Test.httpCalls.count - 1]
Test.assert(llamadaAviso["url"] == "https://notify.example.test", "no manda el mensaje en la query")
Test.assert(llamadaAviso["body"].contains(mensajeConNumeral), "el body conserva el mensaje completo")
Test.assert(llamadaAviso["body"].contains("\"to\":\"telegram\""), "el body indica el canal telegram")
Test.assert(llamadaAviso["headers"]["content-type"].contains("application/json"), "el aviso va como JSON")

// --- Feedback desde el modal en juego: JSON y contexto automático ---

Test.post("/juego", {"accion": "nueva", "modo": "casual"}).withCsrf().status(302)
var gid = `SELECT MAX(id) AS id FROM games`.first["id"].toNum

// Turnos 1 y 2: el botón de feedback todavía no está.
Test.get("/juego").status(200).notContains('id="feedback-open"')
`UPDATE games SET turno = 2 WHERE id = ?`.query(gid)
Test.get("/juego").status(200).notContains('id="feedback-open"')

// Al cerrar el turno 2 aparece en el 3, con la animación de entrada pedida
// por el redirect y sin repetirla en una recarga normal.
`UPDATE games SET fase = 'resuelto', resultado = 'ganada', energia = 10, escudo = 10, pistas = 0, ahorro = 0 WHERE id = ?`.query(gid)
Test.post("/juego", {"accion": "terminar"}).withCsrf()
  .status(302)
  .header("Location", "/juego?anim=feedback")
Test.get("/juego?anim=feedback")
  .status(200)
  .contains('id="feedback-open"')
  .contains("is-entering")
  .contains("#ico-feedback")
  .contains("feedback-fab-label")
  .textContains("Feedback")
  .contains('id="feedback-dialog"')
  .textContains("Ayudanos a mejorar XP")
  .notContains('type="file"')
  .notContains('name="captura"')
  .textContains("Enviar feedback")
  .contains("¡Gracias! Tu feedback ayuda a que XP sea mejor.")
Test.get("/juego")
  .status(200)
  .contains('id="feedback-open"')
  .notContains("is-entering")

var mensajeAjax = "Prueba de feedback en juego: contexto automático"
`DELETE FROM feedback WHERE mensaje = ?`.query(mensajeAjax)
var antesAjax = Test.httpCalls.count
Test.post("/feedback", {
  "mensaje": mensajeAjax,
  "pantalla": "/juego#prueba",
  "dispositivo": "viewport 390x844 · táctil"
}).setHeader("X-Requested-With", "feedback").withCsrf()
  .status(200)
  .jsonEquals("ok", true)
  .jsonContains("id")
Test.assert(Test.httpCalls.count - antesAjax == 1, "el feedback en juego avisa una sola vez")
var rowAjax = `SELECT * FROM feedback WHERE mensaje = ?`.first(mensajeAjax)
Test.assert(rowAjax != null, "el feedback en juego queda guardado")
Test.assert(rowAjax["gameId"].toNum == gid, "se adjunta el id de la partida")
Test.assert(rowAjax["turno"].toNum == 3, "se adjunta el turno")
Test.assert(rowAjax["pantalla"] == "/juego#prueba", "se adjunta la pantalla actual")
Test.assert(rowAjax["estado"].contains("casual") && rowAjax["estado"].contains("fase"), "se adjunta el estado de la partida")
Test.assert(rowAjax["dispositivo"].contains("viewport 390x844"), "se adjunta el dispositivo")
Test.assert(rowAjax["createdAt"] != null, "se adjunta el timestamp")
Test.assert(rowAjax["enviado"].toNum == 1, "el aviso del modal se marca enviado")

// Un error del modal responde JSON y no guarda nada, para no perder el texto.
var antesErrorAjax = Test.httpCalls.count
Test.post("/feedback", {"mensaje": "   "}).setHeader("X-Requested-With", "feedback").withCsrf()
  .status(422)
  .jsonEquals("ok", false)
  .jsonContains("error")
Test.assert(Test.httpCalls.count == antesErrorAjax, "un envío inválido del modal no llama a notify")

`DELETE FROM feedback WHERE id = ?`.query(rowAjax["id"])
`DELETE FROM game_cards WHERE gameId = ?`.query(gid)
`DELETE FROM games WHERE id = ?`.query(gid)

// --- Validaciones ---

var antesVacio = Test.httpCalls.count
Test.post("/feedback", {"mensaje": "   "}).withCsrf()
  .status(200)
  .textContains("Escribí un mensaje antes de enviar")
Test.assert(Test.httpCalls.count == antesVacio, "un mensaje vacío no llama a notify")

// --- Si falta la clave, el feedback igual queda guardado ---

Config.set("NOTIFY_KEY", "")
var mensaje2 = "Prueba sin clave de notify"
`DELETE FROM feedback WHERE mensaje = ?`.query(mensaje2)
var antesSinClave = Test.httpCalls.count
Test.post("/feedback", {"mensaje": mensaje2}).withCsrf().status(302)
var row2 = `SELECT * FROM feedback WHERE mensaje = ?`.first(mensaje2)
Test.assert(row2 != null, "sin NOTIFY_KEY el feedback se guarda igual")
Test.assert(row2["enviado"].toNum == 0, "sin NOTIFY_KEY queda pendiente de envío")
Test.assert(Test.httpCalls.count == antesSinClave, "sin NOTIFY_KEY no llama a notify")
Test.assert(!Aviso.enviar("prueba sin clave"), "Aviso.enviar devuelve false sin clave")

`DELETE FROM feedback WHERE mensaje = ?`.query(mensaje)
`DELETE FROM feedback WHERE mensaje = ?`.query(mensaje2)
