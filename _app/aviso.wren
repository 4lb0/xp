// Avisos a notify.iz.ar, que encola y manda por Telegram al CTO.
//
// XP no habla con Telegram ni guarda tokens: hace un POST con la API key de la
// app. Si notify falla, el feedback ya quedó guardado en SQLite y la acción
// sigue igual (se registra el aviso en el log y se devuelve false).
//
// Config en BIALET_CONFIG: NOTIFY_URL (https://notify.iz.ar) y NOTIFY_KEY (la
// API key de la app "xp" en notify).
class Aviso {
  static url { Config.get("NOTIFY_URL") || "https://notify.iz.ar" }
  static clave { Config.get("NOTIFY_KEY") || "" }

  // Nunca rompe el flujo que lo llama.
  static enviar(mensaje) {
    var key = clave
    if (key == "") {
      System.log("ADVERTENCIA: falta NOTIFY_KEY. No se envió el aviso: %( mensaje )")
      return false
    }
    // El mensaje va en el body JSON: en la query un `#` corta en el fragmento
    // y el aviso llegaba truncado a "xp - feedback".
    var cuerpo = Json.stringify({"message": mensaje, "to": "telegram"})
    var respuesta = Http.post(url, cuerpo, {
      "headers": {
        "Authorization": "Bearer %( key )",
        "Content-Type": "application/json"
      },
      "timeout": 5000
    })
    var ok = respuesta is Map && respuesta["ok"] == true
    if (!ok) {
      System.log("ADVERTENCIA: no se pudo avisar a notify: %( mensaje )")
    }
    return ok
  }
}
