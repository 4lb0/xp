/* XP · Equipo eXPedición — video demostrativo de la portada.
   Carga diferida: el poster se muestra primero y el video se pide recién
   cuando está por entrar en pantalla. Respeta prefers-reduced-motion y el
   interruptor de animaciones (data-motion) del tablero. */
(() => {
  "use strict";

  const video = document.querySelector(".showcase-video");
  if (!video) return;

  const sources = Array.from(video.querySelectorAll("source[data-src]"));
  const root = document.documentElement;
  const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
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
})();
