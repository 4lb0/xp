/* XP · Escena animada para el video de portada.
   Todo se calcula como función pura de t (segundos) para poder renderizar
   fotograma a fotograma. Los datos salen de las cartas reales (cards-data.js). */
(function () {
  "use strict";

  const W = 1600, H = 1200, FPS = 30, DURATION = 29.0;
  const C = window.XP_CARDS, ART = window.XPArt;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  // ---------- matemática / easing ----------
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const inv = (t, a, b) => clamp((t - a) / (b - a));
  const smooth = (t, a, b) => { const u = inv(t, a, b); return u * u * (3 - 2 * u); };
  const easeInOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const easeOutCubic = (u) => 1 - Math.pow(1 - u, 3);
  const easeInCubic = (u) => u * u * u;
  const easeOutBack = (u) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
  const win = (t, a, b, edge = 0.18) => smooth(t, a, a + edge) * (1 - smooth(t, b - edge, b));
  function track(keys, t, ease) {
    ease = ease || easeInOut;
    if (t <= keys[0].t) return keys[0];
    if (t >= keys[keys.length - 1].t) return keys[keys.length - 1];
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i], b = keys[i + 1];
      if (t >= a.t && t <= b.t) {
        const u = ease(inv(t, a.t, b.t));
        const o = { t };
        for (const k in a) { if (k !== "t") o[k] = lerp(a[k], b[k] !== undefined ? b[k] : a[k], u); }
        return o;
      }
    }
    return keys[keys.length - 1];
  }
  const bez = (p0, p1, p2, u) => {
    const v = 1 - u;
    return { x: v * v * p0.x + 2 * v * u * p1.x + u * u * p2.x, y: v * v * p0.y + 2 * v * u * p1.y + u * u * p2.y };
  };

  // ---------- iconos ----------
  const ICONS = {
    bolt: '<path d="M13.5 2 L5.5 13.5 H11 L10 22 L18.5 10 H12.5 Z" fill="currentColor"/>',
    shield: '<path d="M12 2.5 L20.5 6 V11.5 C20.5 16.8 16.8 20.8 12 22.2 C7.2 20.8 3.5 16.8 3.5 11.5 V6 Z" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/>',
    mag: '<circle cx="10.5" cy="10.5" r="6.1" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.2 15.2 L21 21" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>',
    dice: '<rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="8.4" cy="8.4" r="1.5" fill="currentColor"/><circle cx="15.6" cy="8.4" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="8.4" cy="15.6" r="1.5" fill="currentColor"/><circle cx="15.6" cy="15.6" r="1.5" fill="currentColor"/>',
    pointer: '<path d="M9 3.5v9.2L6.6 10.6a1.6 1.6 0 0 0-2.3 2.2l4 4.6c1 1.2 2.4 1.9 4 1.9h2.6c2.6 0 4.6-2 4.6-4.6V10a1.6 1.6 0 0 0-3.2 0V8.6a1.6 1.6 0 0 0-3.2 0V8a1.6 1.6 0 0 0-3.2 0V3.5a1.5 1.5 0 0 0-3 0z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    check: '<path d="M4.5 12.5 L9.5 17.5 L19.5 6.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  const ico = (name) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ""}</svg>`;

  // ---------- datos de cartas ----------
  const FAMILY_LABEL = { exploracion: "Exploración", peligro: "Peligro", dilema: "Dilema", herramienta: "Herramienta", maniobra: "Maniobra", apoyo: "Maniobra de apoyo" };
  const EFFECT_META = {
    pistas: { icon: "mag", cls: "pista", one: "Pista", many: "Pistas" },
    energia: { icon: "bolt", cls: "energia", one: "Energía", many: "Energía" },
    escudo: { icon: "shield", cls: "escudo", one: "Escudo", many: "Escudo" },
  };
  function parseEffects(str) {
    return String(str || "").split(",").map((s) => s.trim()).filter(Boolean).map((piece) => {
      const m = piece.match(/^([a-z]+)([+-])(\d+)$/);
      if (!m) return null;
      const meta = EFFECT_META[m[1]];
      if (!meta) return null;
      const n = Number(m[3]);
      const sign = m[2] === "+" ? "+" : "−";
      const name = n > 1 ? meta.many : meta.one;
      return { icon: meta.icon, cls: meta.cls, text: `${sign}${n} ${name}`, loss: m[2] === "-" };
    }).filter(Boolean);
  }
  const chipHtml = (c) => `<span class="fx-chip ${c.cls}${c.loss ? " loss" : ""}">${ico(c.icon)}${c.text}</span>`;
  const bigChipHtml = (c) => `<span class="big-chip ${c.cls}">${ico(c.icon)}${c.text}</span>`;
  function testInfo(prueba) {
    const p = String(prueba || "par").trim();
    if (p === "par") return { label: "PAR · 2, 4 o 6", cls: "t-gold" };
    if (p === "impar") return { label: "IMPAR · 1, 3 o 5", cls: "t-cyan" };
    if (p === "dobles") return { label: "2 DADOS · DOBLES", cls: "" };
    if (p.startsWith("sin 1")) return { label: "2 DADOS · SIN 1 NI 6", cls: "" };
    const m = p.match(/(\d+)\s*dados?,\s*(\d+)\+/i);
    if (m) return { label: `${m[1]} ${Number(m[1]) === 1 ? "DADO" : "DADOS"} · ${m[2]}+`, cls: "" };
    return { label: p.toUpperCase(), cls: "" };
  }
  const EQUIP_VIS = {
    e09: { use: "Antes de elegir", cls: "", chips: [{ icon: "dice", cls: "dado", text: "+2" }] },
    e17: { use: "Ahora", cls: "", chips: [{ icon: "bolt", cls: "energia", text: "+1" }, { icon: "shield", cls: "escudo", text: "+1" }] },
    e11: { use: "Ahora", cls: "", chips: [{ icon: "shield", cls: "escudo", text: "+1" }] },
    e12: { use: "Ahora", cls: "", chips: [{ icon: "bolt", cls: "energia", text: "+2" }] },
    e07: { use: "Siempre", cls: "always", chips: [{ icon: "dice", cls: "dado", text: "+1" }, { icon: "dice", cls: "dado", text: "2 dados" }] },
    e02: { use: "Antes de elegir", cls: "", chips: [{ icon: "dice", cls: "dado", text: "1 dado" }] },
    e13: { use: "Ahora", cls: "", chips: [{ icon: "bolt", cls: "energia", text: "−1" }, { icon: "mag", cls: "pista", text: "+1" }] },
    e04: { use: "Antes de elegir", cls: "", chips: [{ icon: "shield", cls: "escudo", text: "−1 daño" }] },
  };

  function buildCard(id) {
    const c = C[id];
    const isMission = c.kind === "mision";
    const fam = isMission ? c.familia : (c.subtipo === "apoyo" ? "apoyo" : c.tipo);
    const el = document.createElement("div");
    el.className = "card " + (isMission ? "mission" : "equipo");
    el.dataset.id = id;
    el.dataset.family = fam;
    const back = isMission ? "../../img/dorso-mision.png" : "../../img/dorso-equipo.png";
    let famText, body;
    if (isMission) {
      famText = FAMILY_LABEL[c.familia] || c.familia;
      body = '<div class="card-body">' + c.options.map((o) => {
        const t = testInfo(o.prueba);
        const ok = parseEffects(o.exito);
        const bad = parseEffects(o.fallo);
        return `<div class="option" data-opt="${o.label}">
          <div class="option-head"><span class="opt-key">${o.label}</span><span class="opt-text">${o.texto}</span></div>
          <div class="option-meta"><span class="test-badge ${t.cls}">${t.label}</span></div>
          <div class="option-fx">
            <span class="fx-group"><span class="fx-label ok">Éxito</span>${ok.map(chipHtml).join("")}</span>
            <span class="fx-group"><span class="fx-label bad">Fallo</span>${bad.map(chipHtml).join("")}</span>
          </div>
        </div>`;
      }).join("") + "</div>";
    } else {
      famText = c.subtipo === "apoyo" ? "Apoyo" : (c.tipo === "herramienta" ? "Herramienta" : "Maniobra");
      const v = EQUIP_VIS[id] || { use: "Ahora", cls: "", chips: [] };
      const text = c.body.replace(/\s+/g, " ").trim();
      body = `<div class="card-effect-text">${text}</div>
        <div class="card-equip-foot">
          <div class="equip-chips">${v.chips.map(bigChipHtml).join("")}</div>
          <span class="use-badge ${v.cls}">${ico("pointer")} ${v.use}</span>
        </div>`;
    }
    el.innerHTML = `<img class="card-back" src="${back}" alt="" draggable="false" />
      <div class="card-stripe"></div>
      <div class="card-top"><span class="card-fam">${famText} · ${c.id.toUpperCase()}</span></div>
      <div class="card-art">${ART.artFor(id)}</div>
      <h3 class="card-title">${c.nombre}</h3>
      ${body}`;
    el._opts = $$(".option", el);
    return el;
  }

  function placeCard(el, s) {
    if (!s.visible) { if (el.style.display !== "none") el.style.display = "none"; return; }
    if (el.style.display === "none") el.style.display = "flex";
    const baseScale = s.scale !== undefined ? s.scale : 1;
    const flip = s.flip !== undefined && s.flip !== null ? s.flip : null;
    const sx = flip !== null ? baseScale * Math.max(0.025, Math.abs(Math.cos(Math.PI * flip))) : baseScale;
    el.style.transform = `translate(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px) translate(-50%, -50%) rotate(${(s.rot || 0).toFixed(3)}deg) scale(${sx.toFixed(4)}, ${baseScale.toFixed(4)})`;
    el.style.opacity = (s.opacity !== undefined ? s.opacity : 1).toFixed(3);
    el.style.zIndex = String(s.z || 10);
    el.style.setProperty("--lift", (s.lift || 0).toFixed(3));
    el.style.setProperty("--glow", (s.glow || 0).toFixed(3));
    const isBack = !!s.back;
    if (el._back !== isBack) { el._back = isBack; el.classList.toggle("is-back", isBack); }
    if (el._opts) {
      if (s.focus) {
        for (const o of el._opts) {
          const isHi = o.dataset.opt === s.focus;
          o.classList.toggle("is-hi", isHi);
          o.classList.toggle("is-dim", !isHi);
        }
        el._focusState = true;
      } else if (el._focusState) {
        for (const o of el._opts) o.classList.remove("is-hi", "is-dim");
        el._focusState = false;
      }
    }
  }

  // ---------- construir mundo ----------
  const world = $("#world");
  const props = $("#world-props");
  const cardsLayer = document.createElement("div");
  cardsLayer.id = "cards-layer";
  cardsLayer.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;";
  world.appendChild(cardsLayer);

  const el = {};
  function pile(cls, x, y, backImg, label) {
    const d = document.createElement("div");
    d.className = "pile " + cls;
    d.style.left = x + "px"; d.style.top = y + "px";
    d.innerHTML = `<div class="pile-card"></div><div class="pile-card"></div><div class="pile-card"></div>
      <img class="pile-face" src="${backImg}" alt="" draggable="false" />
      <span class="pile-label">${label}</span>`;
    props.appendChild(d);
    return d;
  }
  el.pileMision = pile("", 146, 390, "../../img/dorso-mision.png", "MAZO DE JUEGO");
  el.pileDescMision = pile("discard", 1454, 390, "../../img/dorso-mision.png", "DESCARTE");
  el.pileEquipo = pile("", 146, 1040, "../../img/dorso-equipo.png", "MAZO DE EQUIPO");
  el.pileDescEquipo = pile("discard", 1454, 1040, "../../img/dorso-equipo.png", "DESCARTE");

  function makeDie(extra) {
    const d = document.createElement("div");
    d.className = "die3d " + (extra || "ivory");
    d.innerHTML = '<span class="die-num"></span>' + Array.from({ length: 9 }, (_, i) => `<span class="p p${i + 1}"></span>`).join("");
    d.dataset.value = "1";
    return d;
  }
  function setFace(die, val) {
    const v = String(val);
    if (die.dataset.value !== v) { die.dataset.value = v; $(".die-num", die).textContent = (val === 0 || val > 6) ? (val === 0 ? "–" : String(val)) : ""; }
  }
  function counter(key, label, color, x, y) {
    const d = document.createElement("div");
    d.className = "counter";
    d.dataset.color = color;
    d.style.left = x + "px"; d.style.top = y + "px";
    d.innerHTML = `<div class="ctr-die"></div>
      <div class="ctr-info"><span class="ctr-label">${label}</span>
        <span class="ctr-value-wrap"><span class="ctr-value">0</span></span></div>
      <span class="ctr-delta"></span>`;
    props.appendChild(d);
    const die = makeDie("ivory " + color);
    $(".ctr-die", d).appendChild(die);
    return { root: d, die, value: $(".ctr-value", d), delta: $(".ctr-delta", d) };
  }
  el.ctr = {
    energia: counter("energia", "Energía", "teal", 602, 132),
    escudo: counter("escudo", "Escudo", "gold", 800, 132),
    pistas: counter("pistas", "Pistas", "coral", 998, 132),
  };

  // bandeja
  const tray = document.createElement("div");
  tray.className = "tray";
  tray.innerHTML = `<div class="tray-label" id="tray-label">Prueba de dados</div>
    <div class="tray-dice" id="tray-dice"></div>
    <div class="tray-math" id="math-t1">
      <span class="m-val" data-part="d0">3</span><span class="m-op" data-part="op1">+</span>
      <span class="m-val" data-part="d1">4</span><span class="m-op" data-part="op2">+</span>
      <span class="m-turbo" data-part="turbo">${ico("dice")} TURBO +2</span><span class="m-op" data-part="eq">=</span>
      <span class="m-total" data-part="total">9</span><span class="m-target" data-part="target">≥ 8</span>
    </div>
    <div class="tray-math" id="math-t2">
      <span class="m-val" data-part="d0">6</span>
      <span class="m-target" data-part="target">≥ 6</span>
    </div>
    <div class="tray-result" id="tray-result">
      <span class="r-ok" data-part="ok">¡Éxito!</span><span class="r-chip">${ico("mag")} <span data-part="chip-text">+1 Pista</span></span>
    </div>`;
  props.appendChild(tray);
  el.mathT1 = $("#math-t1", tray);
  el.mathT2 = $("#math-t2", tray);
  el.result = $("#tray-result", tray);
  el.trayLabel = $("#tray-label", tray);
  el.trayDice = $("#tray-dice", tray);
  el.rollDie = [];
  el.rollSlot = [];
  for (let i = 0; i < 2; i++) {
    const slot = document.createElement("div");
    slot.className = "tray-die-slot";
    const die = makeDie("ivory");
    slot.appendChild(die);
    el.trayDice.appendChild(slot);
    el.rollSlot.push(slot);
    el.rollDie.push(die);
  }
  const mathParts = (root) => {
    const map = {};
    for (const p of $$("[data-part]", root)) {
      const k = p.dataset.part;
      if (!map[k]) map[k] = [];
      map[k].push(p);
    }
    return map;
  };
  el.partsT1 = mathParts(el.mathT1);
  el.partsT2 = mathParts(el.mathT2);
  el.partsResult = mathParts(el.result);

  const flyLayer = document.createElement("div");
  flyLayer.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;z-index:60;";
  world.appendChild(flyLayer);

  const CARD_IDS = ["m01", "m02", "m06", "m03", "m04", "e12", "e09", "e17", "e13", "e04"];
  const cardEl = {};
  for (const id of CARD_IDS) {
    cardEl[id] = buildCard(id);
    cardsLayer.appendChild(cardEl[id]);
  }

  function makeHand(player, pose) {
    const d = document.createElement("div");
    d.className = "hand-sprite";
    d.innerHTML = ART.handSVG(player, pose);
    world.appendChild(d);
    return d;
  }
  el.hand1 = makeHand("a", "reach");
  const HAND_ANCHOR = { x: 166, y: 142 };

  const tokens = [];
  for (let i = 0; i < 6; i++) {
    const tk = document.createElement("div");
    tk.className = "cl-token";
    tk.innerHTML = ico("mag");
    $("#cl-tokens").appendChild(tk);
    tokens.push(tk);
  }

  // ---------- cámara ----------
  const CAM = [
    { t: 0.0, x: 800, y: 596, z: 0.94, r: 0 },
    { t: 4.5, x: 800, y: 586, z: 1.04, r: 0 },
    { t: 5.05, x: 806, y: 1006, z: 2.04, r: 0 },
    { t: 5.3, x: 800, y: 996, z: 2.16, r: 0 },
    { t: 6.08, x: 381, y: 791, z: 4.15, r: 0 },
    { t: 6.95, x: 381, y: 791, z: 4.2, r: 0 },
    { t: 7.4, x: 800, y: 392, z: 2.95, r: 0 },
    { t: 7.8, x: 800, y: 432, z: 4.4, r: 0 },
    { t: 8.7, x: 800, y: 433, z: 4.46, r: 0 },
    { t: 9.1, x: 800, y: 790, z: 2.4, r: 0 },
    { t: 10.95, x: 800, y: 792, z: 2.5, r: 0 },
    { t: 11.4, x: 800, y: 176, z: 2.52, r: 0 },
    { t: 12.85, x: 800, y: 174, z: 2.62, r: 0 },
    { t: 13.25, x: 790, y: 395, z: 1.5, r: 0 },
    { t: 13.75, x: 790, y: 395, z: 1.52, r: 0 },
    { t: 14.45, x: 800, y: 590, z: 1.03, r: 0 },
    { t: 14.5, x: 800, y: 590, z: 1.03, r: 0 },
    { t: 15.05, x: 806, y: 1006, z: 2.04, r: 0 },
    { t: 15.3, x: 800, y: 996, z: 2.16, r: 0 },
    { t: 16.08, x: 1145, y: 791, z: 4.15, r: 0 },
    { t: 16.85, x: 1145, y: 791, z: 4.2, r: 0 },
    { t: 17.25, x: 800, y: 176, z: 2.52, r: 0 },
    { t: 18.05, x: 800, y: 174, z: 2.62, r: 0 },
    { t: 18.5, x: 1076, y: 392, z: 2.95, r: 0 },
    { t: 18.9, x: 1076, y: 432, z: 4.4, r: 0 },
    { t: 19.72, x: 1076, y: 433, z: 4.46, r: 0 },
    { t: 20.1, x: 800, y: 790, z: 2.4, r: 0 },
    { t: 21.55, x: 800, y: 792, z: 2.52, r: 0 },
    { t: 21.95, x: 800, y: 176, z: 2.52, r: 0 },
    { t: 23.1, x: 800, y: 174, z: 2.62, r: 0 },
    { t: 23.45, x: 790, y: 395, z: 1.5, r: 0 },
    { t: 23.95, x: 790, y: 395, z: 1.52, r: 0 },
    { t: 24.6, x: 800, y: 592, z: 1.035, r: 0 },
    { t: 24.95, x: 800, y: 594, z: 1.03, r: 0 },
    { t: 29.0, x: 800, y: 570, z: 1.09, r: 0 },
  ];

  // ---------- timeline ----------
  const T = {
    fadeIn: [0, 0.55], titleIn: [0.55, 1.2], titleOut: [3.85, 4.35], fadeOut: [27.55, 28.88],
    h1Enter: [4.45, 5.02], lift1: [4.72, 5.18], carry1: [5.18, 6.08], ret1: [5.98, 6.48],
    focusPlay1: [6.08, 6.95], focusOpt1: [7.62, 8.72],
    roll1: [9.2, 10.15], mathTurbo1: 10.32, mathTotal1: 10.48, success1: 10.62,
    diceOut1: [10.95, 11.2], pistas1: [11.6, 12.1], energia1: [12.2, 12.7],
    m2Exit: [13.3, 13.75], m3In: [13.35, 13.8], m3Flip: [13.75, 14.05],
    card1Exit: [13.2, 13.65], draw1: [13.9, 14.45],
    h2Enter: [14.45, 15.0], lift2: [14.72, 15.18], carry2: [15.18, 16.08], ret2: [15.98, 16.48],
    focusPlay2: [16.08, 16.85], focusOpt2: [18.72, 19.76],
    roll2: [20.15, 21.05], mathTotal2: 21.08, success2: 21.2,
    diceOut2: [21.62, 21.86], kitExit: [16.86, 17.18],
    energia2: [17.22, 17.68], escudo1: [17.28, 17.74],
    pistas2: [22.0, 22.5], energia3: [22.58, 23.02],
    m6Exit: [23.48, 23.93], m4In: [23.52, 23.97], m4Flip: [23.9, 24.2],
    draw2: [24.05, 24.6],
    coop: [24.2, 25.25], closingIn: [24.95, 25.5], tokenT: [25.25, 25.5, 25.75],
    finalIn: [26.0, 26.65],
  };

  // ---------- mano en solitario (3 cartas, se mantiene entre turnos) ----------
  // A: inicial [e12, e09, e17] → B: tras jugar Turbo [e12, e17] →
  // C: tras robar en el cierre 1 [e12, e17, e13] → D: tras jugar Kit [e12, e13] →
  // E: tras robar en el cierre 2 [e12, e13, e04].
  const LAYOUTS = {
    A: { e12: [704, 1048, -10], e09: [800, 1034, -1], e17: [896, 1048, 9] },
    B: { e12: [752, 1042, -6], e17: [848, 1042, 6] },
    C: { e12: [704, 1048, -10], e17: [800, 1034, -1], e13: [896, 1048, 9] },
    D: { e12: [752, 1042, -6], e13: [848, 1042, 6] },
    E: { e12: [704, 1048, -10], e13: [800, 1034, -1], e04: [896, 1048, 9] },
  };
  const HAND_SCALE = 0.72;
  const HAND_SPRITE_SCALE = 0.62;
  const mixP = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  function handPoseAt(id, t) {
    const step = (t0, t1) => easeInOut(inv(t, t0, t1));
    let from = LAYOUTS.A, to = LAYOUTS.A, u = 0;
    if (t < T.lift1[0]) { from = to = LAYOUTS.A; }
    else if (t < 5.5) { from = LAYOUTS.A; to = LAYOUTS.B; u = step(4.95, 5.5); }
    else if (t < T.draw1[0]) { from = to = LAYOUTS.B; }
    else if (t < 14.42) { from = LAYOUTS.B; to = LAYOUTS.C; u = step(13.95, 14.42); }
    else if (t < T.lift2[0]) { from = to = LAYOUTS.C; }
    else if (t < 15.55) { from = LAYOUTS.C; to = LAYOUTS.D; u = step(15.0, 15.55); }
    else if (t < T.draw2[0]) { from = to = LAYOUTS.D; }
    else if (t < 24.57) { from = LAYOUTS.D; to = LAYOUTS.E; u = step(24.1, 24.57); }
    else { from = to = LAYOUTS.E; }
    const a = from[id], b = to[id];
    if (a && b) return mixP(a, b, u);
    if (b) return b.slice();
    if (a) return a.slice();
    return null;
  }
  const MISSION_SLOTS = { m01: { x: 524, y: 390, rot: -1.1 }, m02: { x: 800, y: 390, rot: 0.7 }, m06: { x: 1076, y: 390, rot: 1.0 } };

  // ---------- render de cartas ----------
  function renderCards(t) {
    placeCard(cardEl.m01, { visible: true, x: 524, y: 390, rot: -1.1, scale: 1, lift: 0, glow: 0, z: 12 });

    // m02 · La fosa que no está en los mapas
    {
      const s = MISSION_SLOTS.m02;
      const glow = win(t, 7.15, 8.72, 0.22);
      if (t < T.m2Exit[0]) {
        const focus = (t >= T.focusOpt1[0] && t <= T.focusOpt1[1]) ? "A" : null;
        placeCard(cardEl.m02, { visible: true, x: s.x, y: s.y, rot: s.rot, scale: 1, lift: 0, glow, z: 12, focus });
      } else if (t < T.m2Exit[1]) {
        const u = easeInCubic(inv(t, T.m2Exit[0], T.m2Exit[1]));
        placeCard(cardEl.m02, { visible: true, x: lerp(s.x, 1310, u), y: s.y + 26 * Math.sin(Math.PI * u), rot: lerp(s.rot, 14, u), scale: lerp(1, 0.9, u), lift: 0.5 * (1 - u), flip: u, back: u > 0.5, opacity: 1 - smooth(u, 0.72, 1), z: 14 });
      } else placeCard(cardEl.m02, { visible: false });
    }
    // m03 · El bosque de tubos (revelada en el cierre del Turno 1)
    {
      if (t < T.m3In[0]) placeCard(cardEl.m03, { visible: false });
      else if (t < T.m3In[1]) {
        const u = easeOutCubic(inv(t, T.m3In[0], T.m3In[1]));
        placeCard(cardEl.m03, { visible: true, x: lerp(205, 800, u), y: 390 - 24 * Math.sin(Math.PI * u), rot: lerp(-14, -0.6, u), scale: lerp(0.88, 1, u), lift: 0.55 * (1 - 0.5 * u), back: true, z: 16 });
      } else if (t < T.m3Flip[0]) {
        placeCard(cardEl.m03, { visible: true, x: 800, y: 388, rot: -0.6, scale: 1, lift: 0.28, back: true, z: 16 });
      } else if (t < T.m3Flip[1]) {
        const u = inv(t, T.m3Flip[0], T.m3Flip[1]);
        placeCard(cardEl.m03, { visible: true, x: 800, y: 388 - 4 * Math.sin(Math.PI * u), rot: -0.6, scale: 1 + 0.045 * Math.sin(Math.PI * u), lift: 0.38 * Math.sin(Math.PI * u), flip: u, back: u < 0.5, z: 16 });
      } else {
        placeCard(cardEl.m03, { visible: true, x: 800, y: 390, rot: -0.6, scale: 1, lift: 0, glow: 0.35 * (1 - smooth(t, 14.05, 14.6)), z: 12 });
      }
    }
    // m06 · El ojo en la roca
    {
      const s = MISSION_SLOTS.m06;
      const glow = win(t, 18.25, 19.76, 0.22);
      if (t < T.m6Exit[0]) {
        const focus = (t >= T.focusOpt2[0] && t <= T.focusOpt2[1]) ? "B" : null;
        placeCard(cardEl.m06, { visible: true, x: s.x, y: s.y, rot: s.rot, scale: 1, lift: 0, glow, z: 12, focus });
      } else if (t < T.m6Exit[1]) {
        const u = easeInCubic(inv(t, T.m6Exit[0], T.m6Exit[1]));
        placeCard(cardEl.m06, { visible: true, x: lerp(s.x, 1380, u), y: s.y + 28 * Math.sin(Math.PI * u), rot: lerp(s.rot, 14, u), scale: lerp(1, 0.9, u), lift: 0.5 * (1 - u), flip: u, back: u > 0.5, opacity: 1 - smooth(u, 0.72, 1), z: 14 });
      } else placeCard(cardEl.m06, { visible: false });
    }
    // m04 · El pecio del Santa Elena (revelada en el cierre del Turno 2)
    {
      if (t < T.m4In[0]) placeCard(cardEl.m04, { visible: false });
      else if (t < T.m4In[1]) {
        const u = easeOutCubic(inv(t, T.m4In[0], T.m4In[1]));
        placeCard(cardEl.m04, { visible: true, x: lerp(205, 1076, u), y: 390 - 24 * Math.sin(Math.PI * u), rot: lerp(-14, 0.9, u), scale: lerp(0.88, 1, u), lift: 0.55 * (1 - 0.5 * u), back: true, z: 16 });
      } else if (t < T.m4Flip[0]) {
        placeCard(cardEl.m04, { visible: true, x: 1076, y: 388, rot: 0.9, scale: 1, lift: 0.28, back: true, z: 16 });
      } else if (t < T.m4Flip[1]) {
        const u = inv(t, T.m4Flip[0], T.m4Flip[1]);
        placeCard(cardEl.m04, { visible: true, x: 1076, y: 388 - 4 * Math.sin(Math.PI * u), rot: 0.9, scale: 1 + 0.045 * Math.sin(Math.PI * u), lift: 0.38 * Math.sin(Math.PI * u), flip: u, back: u < 0.5, z: 16 });
      } else {
        placeCard(cardEl.m04, { visible: true, x: 1076, y: 390, rot: 0.9, scale: 1, lift: 0, glow: 0.35 * (1 - smooth(t, 24.2, 24.8)), z: 12 });
      }
    }

    // ---- Mano en solitario ----
    {
      // e12 · Batería de Respaldo: queda en la mano todo el video (roba y descarta hasta 3)
      {
        const p = handPoseAt("e12", t);
        placeCard(cardEl.e12, { visible: true, x: p[0], y: p[1], rot: p[2], scale: HAND_SCALE, lift: 0, z: 18 });
      }
      // e09 · Turbo de Emergencia (Turno 1)
      {
        const home = LAYOUTS.A.e09;
        if (t < T.carry1[0]) {
          const e = easeInOut(inv(t, T.lift1[0], T.lift1[1]));
          placeCard(cardEl.e09, {
            visible: true,
            x: lerp(home[0], 817, e), y: lerp(home[1], 1000, e), rot: lerp(home[2], -3, e),
            scale: lerp(HAND_SCALE, 0.8, e), lift: lerp(0, 0.55, e),
            glow: smooth(t, T.lift1[0], T.lift1[0] + 0.2) * (1 - smooth(t, T.carry1[0], T.carry1[0] + 0.25) * 0.4), z: lerp(18, 32, e)
          });
        } else if (t < T.carry1[1]) {
          const u = easeInOut(inv(t, T.carry1[0], T.carry1[1]));
          const pos = bez({ x: 817, y: 1000 }, { x: 870, y: 880 }, { x: 418, y: 791 }, u);
          placeCard(cardEl.e09, {
            visible: true, x: pos.x, y: pos.y - 14 * Math.sin(Math.PI * u), rot: lerp(-3, -2.2, u),
            scale: lerp(0.8, 1, u), lift: lerp(0.55, 0.12, u), glow: 0.6 + 0.4 * u, z: 32
          });
        } else if (t < T.card1Exit[0]) {
          const land = 1 - smooth(t, T.carry1[1], T.carry1[1] + 0.18);
          placeCard(cardEl.e09, {
            visible: true, x: 418, y: 791, rot: -2.2, scale: 1 + 0.02 * Math.sin(Math.PI * inv(t, T.carry1[1], T.carry1[1] + 0.2)) * land,
            lift: 0.12 * land, glow: win(t, 6.02, 6.95, 0.18) * 0.95, z: 20
          });
        } else if (t < T.card1Exit[1]) {
          const u = easeInCubic(inv(t, T.card1Exit[0], T.card1Exit[1]));
          const pos = bez({ x: 418, y: 791 }, { x: 900, y: 760 }, { x: 1430, y: 1030 }, u);
          placeCard(cardEl.e09, {
            visible: true, x: pos.x, y: pos.y, rot: lerp(-2.2, 30, u), scale: lerp(1, 0.62, u),
            lift: 0.3 * (1 - u), flip: u, back: u > 0.55, opacity: 1 - smooth(u, 0.82, 1), z: 30
          });
        } else placeCard(cardEl.e09, { visible: false });
      }
      // e17 · Kit de emergencia (Turno 2, mismo jugador)
      {
        if (t < T.lift2[0]) {
          const p = handPoseAt("e17", t) || LAYOUTS.C.e17;
          placeCard(cardEl.e17, { visible: true, x: p[0], y: p[1], rot: p[2], scale: HAND_SCALE, lift: 0, z: 18 });
        } else if (t < T.carry2[0]) {
          const e = easeInOut(inv(t, T.lift2[0], T.lift2[1]));
          const home = LAYOUTS.C.e17;
          placeCard(cardEl.e17, {
            visible: true,
            x: lerp(home[0], 817, e), y: lerp(home[1], 1000, e), rot: lerp(home[2], -3, e),
            scale: lerp(HAND_SCALE, 0.8, e), lift: lerp(0, 0.55, e),
            glow: smooth(t, T.lift2[0], T.lift2[0] + 0.2) * (1 - smooth(t, T.carry2[0], T.carry2[0] + 0.25) * 0.4), z: lerp(18, 32, e)
          });
        } else if (t < T.carry2[1]) {
          const u = easeInOut(inv(t, T.carry2[0], T.carry2[1]));
          const pos = bez({ x: 817, y: 1000 }, { x: 1080, y: 900 }, { x: 1182, y: 791 }, u);
          placeCard(cardEl.e17, {
            visible: true, x: pos.x, y: pos.y - 14 * Math.sin(Math.PI * u), rot: lerp(-3, 2.2, u),
            scale: lerp(0.8, 1, u), lift: lerp(0.55, 0.12, u), glow: 0.6 + 0.4 * u, z: 32
          });
        } else if (t < T.kitExit[0]) {
          const land = 1 - smooth(t, T.carry2[1], T.carry2[1] + 0.18);
          placeCard(cardEl.e17, {
            visible: true, x: 1182, y: 791, rot: 2.2, scale: 1 + 0.02 * Math.sin(Math.PI * inv(t, T.carry2[1], T.carry2[1] + 0.2)) * land,
            lift: 0.12 * land, glow: win(t, 16.02, 16.85, 0.18) * 0.95, z: 20
          });
        } else if (t < T.kitExit[1]) {
          const u = easeInCubic(inv(t, T.kitExit[0], T.kitExit[1]));
          const pos = bez({ x: 1182, y: 791 }, { x: 1320, y: 900 }, { x: 1440, y: 1030 }, u);
          placeCard(cardEl.e17, {
            visible: true, x: pos.x, y: pos.y, rot: lerp(2.2, 24, u), scale: lerp(1, 0.66, u),
            lift: 0.25 * (1 - u), flip: u, back: u > 0.55, opacity: 1 - smooth(u, 0.8, 1), z: 30
          });
        } else placeCard(cardEl.e17, { visible: false });
      }
      // e13 · Análisis Rápido (robada al cerrar el Turno 1)
      {
        if (t < T.draw1[0]) placeCard(cardEl.e13, { visible: false });
        else if (t < T.draw1[1]) {
          const u = inv(t, T.draw1[0], T.draw1[1]);
          const e = easeInOut(u);
          const pos = bez({ x: 150, y: 1020 }, { x: 480, y: 900 }, { x: 896, y: 1048 }, e);
          const flip = clamp((u - 0.55) / 0.32);
          const isBack = u < 0.71;
          placeCard(cardEl.e13, {
            visible: true, x: pos.x, y: pos.y, rot: lerp(-26, 9, e), scale: lerp(0.6, HAND_SCALE, e),
            lift: 0.85 * Math.sin(Math.PI * Math.min(1, u * 1.05)), back: isBack, flip: (u > 0.55 && u < 0.87) ? flip : null,
            glow: 0.5 * (1 - smooth(t, 14.3, 14.7)), z: 30
          });
        } else {
          const p = handPoseAt("e13", t) || LAYOUTS.E.e13;
          placeCard(cardEl.e13, { visible: true, x: p[0], y: p[1], rot: p[2], scale: HAND_SCALE, lift: 0, z: 18 });
        }
      }
      // e04 · Blindaje de Titanio (robada al cerrar el Turno 2)
      {
        if (t < T.draw2[0]) placeCard(cardEl.e04, { visible: false });
        else if (t < T.draw2[1]) {
          const u = inv(t, T.draw2[0], T.draw2[1]);
          const e = easeInOut(u);
          const pos = bez({ x: 150, y: 1020 }, { x: 500, y: 900 }, { x: 896, y: 1048 }, e);
          const flip = clamp((u - 0.62) / 0.3);
          const isBack = u < 0.77;
          placeCard(cardEl.e04, {
            visible: true, x: pos.x, y: pos.y, rot: lerp(-30, 9, e), scale: lerp(0.6, HAND_SCALE, e),
            lift: 0.9 * Math.sin(Math.PI * Math.min(1, u * 1.03)), back: isBack, flip: (u > 0.62 && u < 0.92) ? flip : null,
            glow: 0.45 * (1 - smooth(t, 24.55, 24.95)), z: 30
          });
        } else {
          placeCard(cardEl.e04, { visible: true, x: LAYOUTS.E.e04[0], y: LAYOUTS.E.e04[1], rot: LAYOUTS.E.e04[2], scale: HAND_SCALE, lift: 0, z: 18 });
        }
      }
    }
  }

  // ---------- render de la mano ----------
  const HAND_KEYS = [
    // Turno 1: levanta Turbo de la mano y lo apoya en la mesa
    { t: 4.42, x: 1010, y: 1560, rot: -16, op: 0 },
    { t: 4.68, x: 952, y: 1310, rot: -14, op: 1 },
    { t: 5.02, x: 905, y: 1110, rot: -11, op: 1 },
    { t: 5.2, x: 886, y: 1088, rot: -9, op: 1 },
    { t: 5.64, x: 832, y: 1016, rot: -10, op: 1 },
    { t: 6.08, x: 504, y: 921, rot: -13, op: 1 },
    { t: 6.24, x: 508, y: 932, rot: -13, op: 1 },
    { t: 6.56, x: 640, y: 1310, rot: -15, op: 1 },
    { t: 6.6, x: 654, y: 1480, rot: -16, op: 0 },
    // Cierre del Turno 1: roba del mazo de Equipo
    { t: 13.5, x: 50, y: 1560, rot: -18, op: 0 },
    { t: 13.66, x: 94, y: 1400, rot: -16, op: 1 },
    { t: 13.98, x: 190, y: 1002, rot: -10, op: 1 },
    { t: 14.16, x: 206, y: 990, rot: -8, op: 1 },
    { t: 14.5, x: 322, y: 1520, rot: 8, op: 1 },
    { t: 14.54, x: 334, y: 1560, rot: 8, op: 0 },
    // Turno 2: el mismo jugador levanta el Kit y lo apoya en la mesa
    { t: 14.56, x: 760, y: 1580, rot: -13, op: 0 },
    { t: 14.8, x: 886, y: 1260, rot: -12, op: 1 },
    { t: 15.02, x: 905, y: 1110, rot: -11, op: 1 },
    { t: 15.2, x: 886, y: 1088, rot: -9, op: 1 },
    { t: 15.64, x: 1122, y: 1026, rot: -11, op: 1 },
    { t: 16.08, x: 1268, y: 921, rot: -13, op: 1 },
    { t: 16.24, x: 1272, y: 932, rot: -13, op: 1 },
    { t: 16.56, x: 1390, y: 1310, rot: -15, op: 1 },
    { t: 16.6, x: 1404, y: 1480, rot: -16, op: 0 },
    // Cierre del Turno 2: roba del mazo de Equipo
    { t: 23.88, x: 1040, y: 1560, rot: -14, op: 0 },
    { t: 24.04, x: 1000, y: 1310, rot: -12, op: 1 },
    { t: 24.22, x: 948, y: 1008, rot: -10, op: 1 },
    { t: 24.4, x: 938, y: 998, rot: -9, op: 1 },
    { t: 24.8, x: 1020, y: 1520, rot: -12, op: 1 },
    { t: 24.84, x: 1032, y: 1560, rot: -12, op: 0 },
  ];
  function placeHand(node, k) {
    node.style.opacity = (k.op || 0).toFixed(3);
    if ((k.op || 0) <= 0.002) { node.style.display = "none"; return; }
    if (node.style.display === "none") node.style.display = "block";
    node.style.transform = `translate(${k.x.toFixed(2)}px, ${k.y.toFixed(2)}px) rotate(${k.rot.toFixed(2)}deg) scale(${HAND_SPRITE_SCALE}) translate(${-HAND_ANCHOR.x}px, ${-HAND_ANCHOR.y}px)`;
  }
  function renderHands(t) {
    const active = (t > 4.42 && t < 6.6) || (t > 13.5 && t < 14.54) || (t > 14.56 && t < 16.6) || (t > 23.88 && t < 24.84);
    placeHand(el.hand1, active ? track(HAND_KEYS, t, easeInOut) : { op: 0 });
  }

  // ---------- contadores ----------
  const CHANGES = {
    energia: [
      { t0: T.energia1[0], t1: T.energia1[1], from: 6, to: 5, delta: "−1" },
      { t0: T.energia2[0], t1: T.energia2[1], from: 5, to: 6, delta: "+1" },
      { t0: T.energia3[0], t1: T.energia3[1], from: 6, to: 5, delta: "−1" },
    ],
    escudo: [
      { t0: T.escudo1[0], t1: T.escudo1[1], from: 6, to: 7, delta: "+1" },
    ],
    pistas: [
      { t0: T.pistas1[0], t1: T.pistas1[1], from: 0, to: 1, delta: "+1" },
      { t0: T.pistas2[0], t1: T.pistas2[1], from: 1, to: 3, delta: "+2", twoStep: true },
    ],
  };
  const INITIAL = { energia: 6, escudo: 6, pistas: 0 };
  function renderCounters(t) {
    for (const key of ["energia", "escudo", "pistas"]) {
      const ctr = el.ctr[key];
      let value = INITIAL[key], spin = -1, active = null;
      for (const ch of CHANGES[key]) {
        if (t < ch.t0) { value = ch.from; break; }
        if (t < ch.t1) { active = ch; spin = inv(t, ch.t0, ch.t1); break; }
        value = ch.to;
      }
      let face = value, rot = 0, scale = 1, yOff = 0;
      let pulse = 0, deltaOp = 0, deltaText = "";
      if (active) {
        const u = spin;
        const cyc = [1, 2, 3, 4, 5, 6];
        const cycVal = cyc[Math.floor(t * 26 + (key === "energia" ? 1 : key === "escudo" ? 3 : 5)) % 6];
        if (u < 0.62) {
          face = cycVal;
          if (!active.twoStep) value = active.from;
        } else if (u < 0.82 && active.twoStep) {
          face = 2; value = 2;
        } else {
          face = active.to; value = active.to;
        }
        if (active.to > 6) face = active.to;
        rot = Math.sin(u * Math.PI * 3) * 8 * (1 - u) * (key === "escudo" ? -1 : 1);
        scale = 1 + 0.07 * Math.sin(Math.PI * u);
        yOff = -3 * Math.sin(Math.PI * u);
        pulse = u < 0.7 ? (u / 0.7) * 0.7 : 1 - ((u - 0.7) / 0.3) * 0.35;
        deltaOp = smooth(t, active.t0, active.t0 + 0.16);
        deltaText = active.delta;
      } else {
        let last = null;
        for (const ch of CHANGES[key]) if (t >= ch.t1) last = ch;
        if (last) {
          const since = t - last.t1;
          if (since < 0.65) {
            pulse = Math.max(0, 1 - since / 0.65);
            deltaOp = 1 - smooth(since, 0.3, 0.65);
            deltaText = last.delta;
            scale = 1 + 0.09 * Math.sin(Math.PI * clamp(since / 0.32));
            yOff = -4 * Math.sin(Math.PI * clamp(since / 0.32));
          }
        }
      }
      setFace(ctr.die, face);
      ctr.die.style.transform = `translateY(${yOff.toFixed(2)}px) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      ctr.value.textContent = String(value);
      ctr.root.style.setProperty("--pulse", pulse.toFixed(3));
      if (ctr._deltaText !== deltaText) { ctr._deltaText = deltaText; ctr.delta.textContent = deltaText; }
      ctr.delta.style.setProperty("--delta-op", deltaOp.toFixed(3));
    }
  }

  // ---------- dados de tirada y bandeja ----------
  const DICE = {
    t1: [{ x: 716, y: 740, from: [646, 800], fin: -6, val: 3 }, { x: 884, y: 740, from: [958, 806], fin: 8, val: 4 }],
    t2: [{ x: 800, y: 740, from: [770, 804], fin: -7, val: 6 }],
  };
  function showPart(node, op, ty, sc) {
    node.style.opacity = op.toFixed(3);
    if (op <= 0.001) { node.style.display = "none"; return; }
    node.style.display = "";
    if (ty !== undefined) node.style.transform = `translateY(${ty.toFixed(2)}px) scale(${(sc === undefined ? 1 : sc).toFixed(3)})`;
  }
  function setMath(parts, t, kind) {
    const show = (key, op, ty, sc) => { for (const n of (parts[key] || [])) showPart(n, op, ty, sc); };
    if (kind === 1) {
      const t0 = T.roll1[1];
      const a = smooth(t, t0, t0 + 0.14);
      show("d0", a, (1 - easeOutCubic(a)) * 14, 0.8 + 0.2 * a);
      const b = smooth(t, t0 + 0.05, t0 + 0.2);
      show("op1", b);
      show("d1", b, (1 - easeOutCubic(b)) * 14, 0.8 + 0.2 * b);
      const c = smooth(t, T.mathTurbo1 - 0.06, T.mathTurbo1 + 0.16);
      show("op2", c);
      show("turbo", c, (1 - easeOutCubic(c)) * 10, 0.7 + 0.3 * easeOutBack(c));
      const d = smooth(t, T.mathTotal1 - 0.05, T.mathTotal1 + 0.14);
      show("eq", d);
      show("total", d, (1 - easeOutCubic(d)) * 10, 0.6 + 0.4 * easeOutBack(d));
      const tg = smooth(t, t0, t0 + 0.2);
      show("target", tg * 0.95);
    } else {
      const t0 = T.roll2[1];
      const a = smooth(t, t0, t0 + 0.14);
      show("d0", a, (1 - easeOutCubic(a)) * 14, 0.8 + 0.2 * a);
      const tg = smooth(t, t0 + 0.05, t0 + 0.22);
      show("target", tg);
    }
  }
  function rollDie(die, cfg, t, t0, t1, seed, sign) {
    if (t < t1) {
      const u = inv(t, t0, t1);
      const e = easeOutCubic(u);
      const px = lerp(cfg.from[0], cfg.x, e) + Math.sin(u * 16 + seed * 2) * 8 * (1 - u);
      const py = lerp(cfg.from[1], cfg.y, e) - Math.abs(Math.sin(u * Math.PI * 3.2 + seed)) * 18 * (1 - u);
      const rot = (1 - u) * (sign * 600) + Math.sin(u * 20 + seed) * 18 * (1 - u);
      const sc = 1 + 0.16 * Math.sin(u * Math.PI * 4 + seed) * (1 - u) + 0.05 * Math.sin(Math.PI * u);
      die.style.transform = `translate(${(px - cfg.x).toFixed(2)}px, ${(py - cfg.y).toFixed(2)}px) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      die.style.filter = `drop-shadow(0 ${(10 + 10 * (1 - u)).toFixed(1)}px ${(10 + 6 * (1 - u)).toFixed(1)}px rgba(0,0,0,.5))`;
      const vals = [1, 2, 3, 4, 5, 6];
      setFace(die, u > 0.86 ? cfg.val : vals[Math.floor(t * 23 + seed * 2) % 6]);
    } else {
      const since = t - t1;
      const bounce = since < 0.3 ? 1 + 0.09 * Math.sin(Math.PI * (since / 0.3)) : 1;
      die.style.transform = `translate(0px, 0px) rotate(${cfg.fin}deg) scale(${bounce.toFixed(3)})`;
      die.style.filter = "none";
      setFace(die, cfg.val);
    }
  }
  function renderTray(t) {
    const inT1 = t > 8.75 && t < 11.45;
    const inT2 = t > 19.85 && t < 22.0;
    const labelHtml = inT2 ? 'Prueba de dados <b>· 1 dado</b>' : (inT1 ? 'Prueba de dados <b>· 2 dados</b>' : 'Prueba de dados');
    if (el._label !== labelHtml) { el.trayLabel.innerHTML = labelHtml; el._label = labelHtml; }

    const t1Vis = t > T.roll1[0] && t < T.diceOut1[1];
    const t2Vis = t > T.roll2[0] && t < T.diceOut2[1];
    if (t1Vis) {
      const fadeOut = 1 - smooth(t, T.diceOut1[0], T.diceOut1[1]);
      const fadeIn = smooth(t, T.roll1[0], T.roll1[0] + 0.1);
      for (let i = 0; i < 2; i++) {
        const slot = el.rollSlot[i];
        slot.style.display = "grid";
        slot.style.opacity = (t < T.roll1[1] ? fadeIn : fadeOut).toFixed(3);
        rollDie(el.rollDie[i], DICE.t1[i], t, T.roll1[0], T.roll1[1], i + 1, i === 0 ? 1 : -1);
      }
    } else if (t2Vis) {
      el.rollSlot[0].style.display = "grid";
      el.rollSlot[1].style.display = "none";
      const fadeOut = 1 - smooth(t, T.diceOut2[0], T.diceOut2[1]);
      const fadeIn = smooth(t, T.roll2[0], T.roll2[0] + 0.1);
      el.rollSlot[0].style.opacity = (t < T.roll2[1] ? fadeIn : fadeOut).toFixed(3);
      rollDie(el.rollDie[0], DICE.t2[0], t, T.roll2[0], T.roll2[1], 3, -1);
    } else {
      el.rollSlot[0].style.display = "none";
      el.rollSlot[1].style.display = "none";
    }

    el.mathT1.style.display = inT1 ? "flex" : "none";
    el.mathT2.style.display = inT2 ? "flex" : "none";
    if (inT1) setMath(el.partsT1, t, 1);
    if (inT2) setMath(el.partsT2, t, 2);

    let rOp = 0, rSc = 1, chipText = "", showChip = false;
    if (inT1) {
      chipText = "+1 Pista"; showChip = true;
      if (t >= T.success1 - 0.08) {
        const since = t - (T.success1 - 0.08);
        rOp = smooth(t, T.success1 - 0.08, T.success1 + 0.06) * (1 - smooth(t, 11.0, 11.2));
        rSc = 0.72 + 0.28 * easeOutBack(clamp(since / 0.28));
      }
    } else if (inT2) {
      chipText = "+2 Pistas"; showChip = true;
      if (t >= T.success2 - 0.08) {
        const since = t - (T.success2 - 0.08);
        rOp = smooth(t, T.success2 - 0.08, T.success2 + 0.06) * (1 - smooth(t, 21.62, 21.84));
        rSc = 0.72 + 0.28 * easeOutBack(clamp(since / 0.28));
      }
    }
    el.result.style.display = (inT1 || inT2) ? "flex" : "none";
    el.result.style.opacity = rOp.toFixed(3);
    el.result.style.transform = `scale(${rSc.toFixed(3)})`;
    for (const n of (el.partsResult["chip-text"] || [])) if (n.textContent !== chipText) n.textContent = chipText;
    for (const n of (el.partsResult["chip"] || [])) n.style.display = showChip && rOp > 0.002 ? "" : "none";
    for (const n of (el.partsResult["ok"] || [])) n.style.display = rOp > 0.002 ? "" : "none";
  }

  // ---------- chips voladores ----------
  const FLY = [
    { cls: "pista", icon: "mag", text: "+1 Pista", t0: 11.56, t1: 12.06, x1: 1008, y1: 430, x2: 1004, y2: 168, arc: 64 },
    { cls: "energia", icon: "bolt", text: "−1 Energía", t0: 12.18, t1: 12.64, x1: 650, y1: 430, x2: 612, y2: 168, arc: 50 },
    { cls: "energia", icon: "bolt", text: "+1 Energía", t0: 17.2, t1: 17.64, x1: 676, y1: 430, x2: 606, y2: 168, arc: 50 },
    { cls: "escudo", icon: "shield", text: "+1 Escudo", t0: 17.26, t1: 17.7, x1: 910, y1: 430, x2: 990, y2: 168, arc: 50 },
    { cls: "pista", icon: "mag", text: "+2 Pistas", t0: 21.96, t1: 22.46, x1: 1008, y1: 430, x2: 1004, y2: 168, arc: 64 },
    { cls: "energia", icon: "bolt", text: "−1 Energía", t0: 22.56, t1: 22.98, x1: 650, y1: 430, x2: 612, y2: 168, arc: 50 },
  ];
  const flyEls = FLY.map((f) => {
    const d = document.createElement("div");
    d.className = "fly-chip " + f.cls;
    d.innerHTML = ico(f.icon) + "<span>" + f.text + "</span>";
    flyLayer.appendChild(d);
    return d;
  });
  function renderFly(t) {
    FLY.forEach((f, i) => {
      const d = flyEls[i];
      if (t < f.t0 || t > f.t1 + 0.05) { d.style.opacity = "0"; return; }
      const u = inv(t, f.t0, f.t1);
      const e = easeInOut(u);
      const x = lerp(f.x1, f.x2, e);
      const y = lerp(f.y1, f.y2, e) - Math.sin(Math.PI * e) * f.arc;
      const sc = 0.55 + 0.45 * easeOutBack(clamp(u / 0.3));
      const op = smooth(u, 0, 0.08) * (1 - smooth(u, 0.88, 1));
      d.style.opacity = op.toFixed(3);
      d.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) translate(-50%, -50%) scale(${sc.toFixed(3)}) rotate(${(Math.sin(Math.PI * e) * (i % 2 ? -3 : 3)).toFixed(2)}deg)`;
    });
  }

  // ---------- overlays ----------
  const ov = {
    title: $("#ov-title"), chapter: $("#ov-chapter"), chTurn: $("#ch-turn"), chPlayer: $("#ch-player"), chStep: $("#ch-step"),
    coop: $("#ov-coop"), closing: $("#ov-closing"), final: $("#cl-final"), fade: $("#fade"),
  };
  function renderOverlays(t) {
    const fade = Math.max(1 - smooth(t, T.fadeIn[0], T.fadeIn[1]), smooth(t, T.fadeOut[0], T.fadeOut[1]));
    ov.fade.style.opacity = fade.toFixed(3);

    const tIn = smooth(t, T.titleIn[0], T.titleIn[1]);
    const tOut = smooth(t, T.titleOut[0], T.titleOut[1]);
    const titleOp = tIn * (1 - tOut);
    ov.title.style.opacity = titleOp.toFixed(3);
    const titleSc = 0.96 + 0.04 * easeOutCubic(tIn) + 0.02 * tOut;
    ov.title.style.transform = `translateY(-50%) scale(${titleSc.toFixed(4)})`;

    const ch1 = smooth(t, 4.52, 4.9) * (1 - smooth(t, 13.7, 14.02));
    const ch2 = smooth(t, 14.52, 14.9) * (1 - smooth(t, 23.95, 24.3));
    const chOp = Math.max(ch1, ch2);
    ov.chapter.style.opacity = chOp.toFixed(3);
    if (chOp > 0.002) {
      let turn, player, step, boundary;
      if (t < 14.5) {
        turn = "Turno 1"; player = "En solitario";
        if (t < 6.95) { step = "Jugá 1 carta"; boundary = 4.52; }
        else if (t < 11.05) { step = "Elegí una misión y tirá"; boundary = 6.95; }
        else { step = "Cerrá el turno"; boundary = 11.05; }
      } else {
        turn = "Turno 2"; player = "En solitario";
        if (t < 16.85) { step = "Jugá 1 carta"; boundary = 14.52; }
        else if (t < 21.55) { step = "Elegí una misión y tirá"; boundary = 16.85; }
        else { step = "Cerrá el turno"; boundary = 21.55; }
      }
      if (ov.chTurn.textContent !== turn) ov.chTurn.textContent = turn;
      if (ov.chPlayer.textContent !== player) ov.chPlayer.textContent = player;
      if (ov.chStep.textContent !== step) ov.chStep.textContent = step;
      const k = smooth(t, boundary, boundary + 0.26);
      ov.chStep.style.opacity = (0.15 + 0.85 * k).toFixed(3);
      ov.chStep.style.transform = `translateY(${((1 - easeOutCubic(k)) * 14).toFixed(2)}px)`;
    }

    const coopOp = smooth(t, T.coop[0], T.coop[0] + 0.3) * (1 - smooth(t, T.coop[1] - 0.35, T.coop[1]));
    ov.coop.style.opacity = coopOp.toFixed(3);
    ov.coop.style.transform = `translateY(${((1 - easeOutCubic(smooth(t, T.coop[0], T.coop[0] + 0.4))) * 24).toFixed(2)}px)`;

    const clOp = smooth(t, T.closingIn[0], T.closingIn[1]);
    ov.closing.style.opacity = clOp.toFixed(3);
    for (let i = 0; i < 6; i++) {
      const tk = tokens[i];
      const fillAt = T.tokenT[i];
      if (fillAt !== undefined) {
        const since = t - fillAt;
        if (since >= 0) {
          tk.classList.add("filled");
          tk.style.transform = `scale(${(1 + 0.3 * (1 - easeOutBack(clamp(since / 0.34)))).toFixed(3)})`;
          tk.style.opacity = "1";
        } else {
          tk.classList.remove("filled");
          tk.style.transform = "scale(1)";
          tk.style.opacity = "1";
        }
      } else {
        tk.classList.remove("filled");
        tk.style.opacity = (0.58 + 0.28 * Math.sin(t * 3.2 + i * 0.9)).toFixed(3);
        tk.style.transform = "scale(1)";
      }
    }
    const fin = smooth(t, T.finalIn[0], T.finalIn[1]);
    ov.final.style.opacity = fin.toFixed(3);
    ov.final.style.transform = `translateY(${((1 - easeOutCubic(fin)) * 28).toFixed(2)}px) scale(${(0.94 + 0.06 * easeOutCubic(fin)).toFixed(4)})`;

    const bump = (times) => {
      let s = 1;
      for (const tt of times) { const since = t - tt; if (since >= 0 && since < 0.35) s = Math.max(s, 1 + 0.05 * Math.sin(Math.PI * since / 0.35)); }
      return s;
    };
    el.pileDescMision.querySelector(".pile-face").style.transform = `scale(${bump([T.m2Exit[1], T.m6Exit[1]]).toFixed(3)})`;
    el.pileDescEquipo.querySelector(".pile-face").style.transform = `scale(${bump([T.card1Exit[1], T.kitExit[1]]).toFixed(3)})`;
  }

  function renderCamera(t) {
    const c = track(CAM, t, easeInOut);
    world.style.transform = `translate(${W / 2}px, ${H / 2}px) rotate(${c.r.toFixed(3)}deg) scale(${c.z.toFixed(4)}) translate(${(-c.x).toFixed(2)}px, ${(-c.y).toFixed(2)}px)`;
  }

  function renderAt(t) {
    t = clamp(t, 0, DURATION);
    window.__t = t;
    renderCamera(t);
    renderCards(t);
    renderHands(t);
    renderCounters(t);
    renderTray(t);
    renderFly(t);
    renderOverlays(t);
  }

  document.body.insertAdjacentHTML("afterbegin", ART.defs);
  window.renderAt = renderAt;
  window.SCENE_INFO = { width: W, height: H, fps: FPS, duration: DURATION };
  renderAt(0);
  if (document.fonts && document.fonts.ready) {
    Promise.all([
      document.fonts.load('900 40px "Archivo"'),
      document.fonts.load('800 40px "Archivo"'),
      document.fonts.load('700 40px "Archivo"'),
      document.fonts.load('600 30px "Source Sans 3"'),
      document.fonts.load('800 30px "Source Sans 3"'),
    ]).then(() => document.fonts.ready).then(() => {
      const imgs = $$("img").map((im) => im.complete ? Promise.resolve() : new Promise((res) => { im.onload = res; im.onerror = res; }));
      return Promise.all(imgs);
    }).then(() => { renderAt(window.__t || 0); window.sceneReady = true; });
  } else {
    window.sceneReady = true;
  }
})();
