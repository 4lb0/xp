// Cooperativo: elegir jugadores, rotar el turno y pasar el dispositivo.
import "/_app/game" for Game
import "/_app/cards" for Card

class Coop {
  static normalize(id) {
    `UPDATE games SET energia = 6, escudo = 6, pistas = 0, pistasTurno = 0,
       fase = 'listo', status = 'activa', turno = 1, jugador = 1,
       pruebaCarta = NULL, pruebaOpcion = NULL, dado1 = 0, dado2 = 0,
       tirado = 0, bonus = 0, cebo = 0, ahorro = 0, giro = 0, suerte = 0,
       blindajeM = 0, blindajeUsado = 0, focosM = 0, jugadas = 0,
       resueltas = 0, resultado = NULL, ultimo = NULL
       WHERE id = ?`.query(id)
  }

  static safeOnTop(id) {
    var deck = `SELECT id, cardId FROM game_cards WHERE gameId = ? AND zone = 'misterio'`.fetch(id)
    for (r in deck) {
      var c = Card.get(r["cardId"])
      if (c != null && c.entry == "") {
        `UPDATE game_cards SET ord = -9223372036854775808 WHERE id = ?`.query(r["id"])
        return c.id
      }
    }
    return null
  }

  static putM01(id) {
    var row = `SELECT id, zone FROM game_cards WHERE gameId = ? AND cardId = 'm01'`.first(id)
    if (row["zone"] != "mesa") {
      var victima = `SELECT id FROM game_cards WHERE gameId = ? AND zone = 'mesa' ORDER BY id`.first(id)
      if (victima != null) Game.move(victima["id"], "misterio")
      `UPDATE game_cards SET zone = 'mesa' WHERE id = ?`.query(row["id"])
    }
    return `SELECT id FROM game_cards WHERE gameId = ? AND cardId = 'm01'`.first(id)["id"]
  }
}

// --- Crear una partida de 3 jugadores ---

Test.post("/juego", {"accion": "nueva", "jugadores": "3", "modo": "experto"}).withCsrf().status(302)
var gid = `SELECT MAX(id) AS id FROM games`.first["id"].toNum
var g = Game.find(gid)
Test.assert(g.players == 3, "el formulario crea una partida de 3 jugadores")
Test.assert(g.jugador == 1, "arranca el jugador 1")
Coop.normalize(gid)
Coop.safeOnTop(gid)
var mision = Coop.putM01(gid)

Test.get("/juego")
  .status(200)
  .textContains("Jugador 1 de 3")
  .textContains("Encuentro")

// --- Resolver el turno del jugador 1 y pasar el dispositivo ---

Test.post("/juego", {"accion": "elegir", "rowId": mision.toString, "opt": "A"}).withCsrf().status(302)
Test.post("/juego", {"accion": "mesa", "d1": "2", "d2": "0"}).withCsrf().status(302)
Test.assert(Game.find(gid).fase == "resuelto", "la Misión se resuelve antes de cerrar el turno")

Test.post("/juego", {"accion": "terminar"}).withCsrf().status(302)
g = Game.find(gid)
Test.assert(g.turno == 2, "el turno avanza")
Test.assert(g.jugador == 2, "el turno pasa al jugador 2")
Test.assert(g.fase == "pase", "en cooperativo aparece el cambio de turno")

Test.get("/juego")
  .status(200)
  .textContains("Le toca al jugador 2 de 3")
  .textContains("Soy el jugador 2, continuar")
  .textContains("Pasen el dispositivo al jugador 2")

// Durante el pase no se puede jugar una carta con las acciones de la mesa.
var mano = Game.cardsIn(gid, "mano")
var antes = Game.count(gid, "mano")
Test.post("/juego", {"accion": "jugar", "rowId": mano[0]["rowId"].toString}).withCsrf().status(302)
Test.assert(Game.count(gid, "mano") == antes, "durante el pase la mesa no acepta jugadas")

// El jugador 2 confirma y, como la mano tiene 4, elige qué descartar.
Test.post("/juego", {"accion": "pase"}).withCsrf().status(302)
g = Game.find(gid)
Test.assert(g.fase == "descarte", "después del pase, con 4 cartas hay que descartar")
var sobra = Game.cardsIn(gid, "mano")[0]
Test.post("/juego", {"accion": "descartar_mano", "rowId": sobra["rowId"].toString}).withCsrf().status(302)
g = Game.find(gid)
Test.assert(g.fase == "listo", "al descartar arranca el turno del jugador 2")
Test.assert(g.jugador == 2, "el jugador activo sigue siendo el 2")

// --- Rotación completa: 2 → 3 → 1 ---

`UPDATE games SET fase = 'resuelto', resultado = 'ganada' WHERE id = ?`.query(gid)
Test.post("/juego", {"accion": "terminar"}).withCsrf().status(302)
g = Game.find(gid)
Test.assert(g.jugador == 3 && g.fase == "pase", "del jugador 2 se pasa al 3")
Test.post("/juego", {"accion": "pase"}).withCsrf().status(302)
if (Game.find(gid).fase == "descarte") {
  var carta = Game.cardsIn(gid, "mano")[0]
  Test.post("/juego", {"accion": "descartar_mano", "rowId": carta["rowId"].toString}).withCsrf().status(302)
}
`UPDATE games SET fase = 'resuelto', resultado = 'ganada' WHERE id = ?`.query(gid)
Test.post("/juego", {"accion": "terminar"}).withCsrf().status(302)
g = Game.find(gid)
Test.assert(g.jugador == 1, "después del último jugador vuelve el primero")
Test.assert(g.fase == "pase", "también hay pase al volver al jugador 1")

// --- Solo no muestra pantalla de pase ---

Test.post("/juego", {"accion": "nueva", "jugadores": "1", "modo": "experto"}).withCsrf().status(302)
var solo = `SELECT MAX(id) AS id FROM games`.first["id"].toNum
Coop.normalize(solo)
Coop.safeOnTop(solo)
Test.assert(Game.find(solo).players == 1, "se puede seguir jugando solo")
`UPDATE games SET fase = 'resuelto', resultado = 'ganada' WHERE id = ?`.query(solo)
Test.post("/juego", {"accion": "terminar"}).withCsrf().status(302)
g = Game.find(solo)
Test.assert(g.jugador == 1, "en solo siempre juega el jugador 1")
Test.assert(g.fase != "pase", "en solo no hay pantalla de cambio de turno")
Test.get("/juego").status(200).textContains("Solo")
