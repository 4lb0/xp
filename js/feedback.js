/* XP · Equipo eXPedición — feedback en juego.
   Modal liviano que manda por fetch sin recargar ni tocar la partida. */
(() => {
  "use strict";

  const dialog = document.getElementById("feedback-dialog");
  const openButton = document.getElementById("feedback-open");
  if (!dialog || !openButton) return;

  const form = document.getElementById("feedback-form");
  const textarea = document.getElementById("feedback-mensaje");
  const statusEl = document.getElementById("feedback-status");
  const submitButton = document.getElementById("feedback-submit");
  const successEl = document.getElementById("feedback-success");
  const closeButtons = dialog.querySelectorAll("[data-feedback-close]");
  if (!form || !textarea) return;

  const SUBMIT_LABEL = submitButton ? submitButton.textContent : "Enviar feedback";
  const SEND_ERROR = "No se pudo enviar. Tu mensaje sigue acá; probá de nuevo.";
  let sending = false;

  function userError(message) {
    const error = new Error(message);
    error.userFacing = true;
    return error;
  }

  function setStatus(text, isError) {
    if (!statusEl) return;
    statusEl.textContent = text || "";
    statusEl.classList.toggle("is-error", Boolean(isError));
  }

  function openDialog() {
    if (successEl && !successEl.hidden) {
      successEl.hidden = true;
      form.hidden = false;
    }
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    window.setTimeout(() => textarea.focus(), 0);
  }

  function closeDialog() {
    if (typeof dialog.close === "function") {
      if (dialog.open) dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
  }

  function currentView() {
    const path = window.location.pathname || "/juego";
    return path + (window.location.hash || "");
  }

  function deviceInfo() {
    const bits = [];
    if (navigator.platform) bits.push(navigator.platform);
    bits.push(`viewport ${window.innerWidth}x${window.innerHeight}`);
    if (window.screen) bits.push(`pantalla ${window.screen.width}x${window.screen.height}`);
    if (navigator.language) bits.push(`idioma ${navigator.language}`);
    if (navigator.maxTouchPoints) bits.push("táctil");
    return bits.join(" · ");
  }

  openButton.addEventListener("click", (event) => {
    if (typeof dialog.showModal !== "function") return;
    event.preventDefault();
    openDialog();
  });

  closeButtons.forEach((button) => {
    button.addEventListener("click", closeDialog);
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeDialog();
  });

  dialog.addEventListener("close", () => {
    if (dialog.contains(document.activeElement)) openButton.focus();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending) return;
    const mensaje = textarea.value.trim();
    if (!mensaje) {
      setStatus("Escribí un mensaje antes de enviar.", true);
      textarea.focus();
      return;
    }

    sending = true;
    if (submitButton) submitButton.disabled = true;
    if (submitButton) submitButton.textContent = "Enviando…";
    setStatus("", false);

    try {
      const data = new FormData(form);
      data.set("pantalla", currentView());
      data.set("dispositivo", deviceInfo());

      const response = await fetch(form.getAttribute("action") || "/feedback", {
        method: "POST",
        body: data,
        credentials: "same-origin",
        headers: {
          "Accept": "application/json",
          "X-Requested-With": "feedback"
        }
      });

      let payload = null;
      try {
        payload = await response.json();
      } catch (error) {
        payload = null;
      }

      if (!response.ok || !payload || payload.ok !== true) {
        throw userError(payload && payload.error ? payload.error : SEND_ERROR);
      }

      form.reset();
      form.hidden = true;
      if (successEl) successEl.hidden = false;
      setStatus("", false);
      const successClose = successEl?.querySelector("button");
      if (successClose) successClose.focus();
    } catch (error) {
      const message = error && error.userFacing && error.message ? error.message : SEND_ERROR;
      setStatus(message, true);
    } finally {
      sending = false;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = SUBMIT_LABEL;
      }
    }
  });
})();
