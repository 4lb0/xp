// Feedback de la beta: se guarda en SQLite y se avisa a notify por Telegram.
import "/_app/aviso" for Aviso

Test.clearHttpStubs()
Config.set("NOTIFY_URL", "https://notify.example.test")
Config.set("NOTIFY_KEY", "clave-de-prueba")
Test.stubHttp("https://notify.example.test?*", {
  "status": 200,
  "headers": {"Content-Type": "application/json"},
  "body": "{\"ok\":true}",
})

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
