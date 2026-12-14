/* XP · Equipo eXPedición — feedback en juego.
   Modal liviano que manda por fetch sin recargar ni tocar la partida. */
(() => {
  "use strict";

  const dialog = document.getElementById("feedback-dialog");
  const openButton = document.getElementById("feedback-open");
  if (!dialog || !openButton) return;

  const form = document.getElementById("feedback-form");
  const textarea = document.getElementById("feedback-mensaje");
  const fileInput = document.getElementById("feedback-captura");
  const fileName = document.getElementById("feedback-file-name");
  const statusEl = document.getElementById("feedback-status");
  const submitButton = document.getElementById("feedback-submit");
  const successEl = document.getElementById("feedback-success");
  const closeButtons = dialog.querySelectorAll("[data-feedback-close]");
  if (!form || !textarea) return;

  const MAX_CAPTURE_BYTES = 90 * 1024;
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

  function formatBytes(bytes) {
    if (!bytes && bytes !== 0) return "";
    const kb = bytes / 1024;
    if (kb < 1024) return `${Math.max(1, Math.round(kb))} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  }

  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const image = new Image();
      image.onload = () => {
        URL.revokeObjectURL(url);
        resolve(image);
      };
      image.onerror = () => {
        URL.revokeObjectURL(url);
        reject(userError("No pudimos leer la captura. Probá con otra imagen o enviá sin captura."));
      };
      image.src = url;
    });
  }

  function canvasToBlob(canvas, quality) {
    return new Promise((resolve) => {
      if (typeof canvas.toBlob !== "function") {
        resolve(null);
        return;
      }
      canvas.toBlob((blob) => resolve(blob), "image/jpeg", quality);
    });
  }

  // Achica y comprime la captura en el navegador para que entre en el límite
  // de subida por defecto del servidor (~120 KB de body multipart).
  async function prepareCapture(file) {
    if (!file) return null;
    if (!file.type || !file.type.startsWith("image/")) {
      throw userError("La captura tiene que ser una imagen.");
    }
    const image = await loadImage(file);
    const sourceWidth = image.naturalWidth || image.width;
    const sourceHeight = image.naturalHeight || image.height;
    if (!sourceWidth || !sourceHeight) {
      throw userError("No pudimos leer la captura. Probá con otra imagen o enviá sin captura.");
    }
    let maxSide = 1400;
    let quality = 0.82;
    let blob = null;
    for (let attempt = 0; attempt < 9; attempt += 1) {
      const scale = Math.min(1, maxSide / Math.max(sourceWidth, sourceHeight));
      const width = Math.max(1, Math.round(sourceWidth * scale));
      const height = Math.max(1, Math.round(sourceHeight * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) throw userError("No pudimos procesar la captura.");
      context.fillStyle = "#0b2239";
      context.fillRect(0, 0, width, height);
      context.drawImage(image, 0, 0, width, height);
      blob = await canvasToBlob(canvas, quality);
      if (blob && blob.size <= MAX_CAPTURE_BYTES) break;
      if (attempt < 3) {
        quality = Math.max(0.5, quality - 0.08);
      } else {
        maxSide = Math.max(480, Math.round(maxSide * 0.78));
        quality = 0.72;
      }
    }
    if (!blob) {
      throw userError("No pudimos procesar la captura. Probá con otra imagen o enviá sin captura.");
    }
    if (blob.size > MAX_CAPTURE_BYTES) {
      throw userError("La captura sigue siendo muy pesada. Probá con otra imagen o enviá sin captura.");
    }
    return { blob, name: "captura.jpg" };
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

  fileInput?.addEventListener("change", () => {
    const file = fileInput.files && fileInput.files[0];
    if (fileName) {
      fileName.textContent = file ? `${file.name} · ${formatBytes(file.size)}` : "";
    }
    setStatus("", false);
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
      const file = fileInput && fileInput.files && fileInput.files[0];
      let capture = null;
      if (file) {
        if (submitButton) submitButton.textContent = "Preparando captura…";
        capture = await prepareCapture(file);
      }
      if (submitButton) submitButton.textContent = "Enviando…";

      const data = new FormData(form);
      data.delete("captura");
      if (capture) data.append("captura", capture.blob, capture.name);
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
      if (fileName) fileName.textContent = "";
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
