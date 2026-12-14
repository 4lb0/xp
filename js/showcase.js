/* XP · Equipo eXPedición — video demostrativo de la portada.
   Carga diferida: el poster se muestra primero y el video se pide recién
   cuando está por entrar en pantalla. Respeta prefers-reduced-motion y el
   interruptor de animaciones (data-motion) del tablero. También permite
   verlo en pantalla completa sin controles extra. */
(() => {
  "use strict";

  const video = document.querySelector(".showcase-video");
  if (!video) return;

  const sources = Array.from(video.querySelectorAll("source[data-src]"));
  const root = document.documentElement;
  const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const frame = video.closest(".showcase-frame");
  const fsButton = document.querySelector(".showcase-fs");
  let loaded = false;
  let visible = false;

  const motionAllowed = () => root.dataset.motion !== "off" && !reduceQuery.matches;

  function load() {
    if (loaded) return;
    loaded = true;
    sources.forEach((source) => {
      source.src = source.dataset.src;
      source.removeAttribute("data-src");
    });
    video.muted = true;
    video.load();
  }

  function sync() {
    if (!motionAllowed()) {
      video.pause();
      return;
    }
    if (!visible) {
      video.pause();
      return;
    }
    load();
    const attempt = video.play();
    if (attempt && typeof attempt.catch === "function") attempt.catch(() => {});
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      sync();
    }, { rootMargin: "200px 0px", threshold: 0.01 });
    observer.observe(video);
  } else {
    visible = true;
    sync();
  }

  if (typeof reduceQuery.addEventListener === "function") {
    reduceQuery.addEventListener("change", sync);
  }
  // El interruptor de animaciones del tablero también apaga el video.
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["data-motion"] });

  // ----- Pantalla completa -----
  const fullscreenElement = () => document.fullscreenElement || document.webkitFullscreenElement || null;

  function updateFullscreenUi() {
    const active = !!fullscreenElement();
    if (frame) frame.classList.toggle("is-fullscreen", active);
    if (!fsButton) return;
    const label = active ? "Salir de pantalla completa" : "Ver en pantalla completa";
    fsButton.setAttribute("aria-label", label);
    fsButton.title = active ? "Salir de pantalla completa" : "Pantalla completa";
  }

  function enterFullscreen() {
    if (!frame) {
      if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      return;
    }
    if (typeof frame.requestFullscreen === "function") {
      const attempt = frame.requestFullscreen();
      if (attempt && typeof attempt.catch === "function") {
        attempt.catch(() => { if (video.webkitEnterFullscreen) video.webkitEnterFullscreen(); });
      }
      return;
    }
    if (typeof frame.webkitRequestFullscreen === "function") {
      frame.webkitRequestFullscreen();
      return;
    }
    if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
  }

  function exitFullscreen() {
    if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
    else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
  }

  function toggleFullscreen() {
    if (fullscreenElement()) exitFullscreen();
    else enterFullscreen();
  }

  if (fsButton) {
    fsButton.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleFullscreen();
    });
  }
  video.addEventListener("dblclick", toggleFullscreen);
  document.addEventListener("fullscreenchange", updateFullscreenUi);
  document.addEventListener("webkitfullscreenchange", updateFullscreenUi);
  // Si el video entra en pantalla completa nativa (iOS), al salir no queda
  // ninguna clase colgada.
  video.addEventListener("webkitendfullscreen", updateFullscreenUi);
  updateFullscreenUi();
})();
