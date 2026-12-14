/* XP · Ilustraciones vectoriales para las cartas del video (estilo BRANDING §7)
   y manos cenitales. Sin dependencias. */
(function () {
  "use strict";

  // ---------- utilidades ----------
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function particles(seed, n, color, maxR, yMin, yMax) {
    const r = rng(seed);
    let out = "";
    for (let i = 0; i < n; i++) {
      const x = (r() * 310 - 5).toFixed(1);
      const y = (yMin + r() * ((yMax || 190) - yMin)).toFixed(1);
      const rad = (0.4 + r() * (maxR || 1.4)).toFixed(2);
      const op = (0.12 + r() * 0.55).toFixed(2);
      out += `<circle cx="${x}" cy="${y}" r="${rad}" fill="${color}" opacity="${op}"/>`;
    }
    return out;
  }

  function shaft(x, wTop, wBottom, rot, opacity) {
    return `<g transform="rotate(${rot} 150 0)" opacity="${opacity}"><path d="M ${x - wTop / 2} 0 L ${x + wTop / 2} 0 L ${x + wBottom / 2} 200 L ${x - wBottom / 2} 200 Z" fill="url(#g-shaft)"/></g>`;
  }

  function sub(x, y, s, rot, opts) {
    opts = opts || {};
    const lights = opts.lights === false ? "" : `
      <circle cx="56" cy="-9" r="13" fill="url(#g-glow-warm)" opacity=".9"/>
      <circle cx="56" cy="9" r="13" fill="url(#g-glow-warm)" opacity=".9"/>`;
    return `<g transform="translate(${x} ${y}) rotate(${rot || 0}) scale(${s || 1})${opts.flip ? " scale(-1 1)" : ""}">
      <ellipse cx="0" cy="30" rx="64" ry="9" fill="#020b14" opacity=".45" filter="url(#f-blur4)"/>
      <!-- timón y hélice -->
      <path d="M -50 0 L -76 -18 L -66 -2 L -74 16 L -50 9 Z" fill="url(#g-brass-dark)" stroke="#f2b33d" stroke-opacity=".24" stroke-width="1"/>
      <ellipse cx="-74" cy="0" rx="4.5" ry="14" fill="#0e2436" stroke="#f2b33d" stroke-opacity=".55" stroke-width="1.1"/>
      <!-- casco -->
      <path d="M -57 -6 C -53 -21 -34 -25 -12 -25 L 26 -25 C 45 -25 58 -15 63 0 C 58 15 45 25 26 25 L -12 25 C -34 25 -53 21 -57 6 Z" fill="url(#g-sub-hull)" stroke="#05121e" stroke-width="1.6"/>
      <path d="M -45 -16 C -28 -22 10 -23 35 -19" fill="none" stroke="#ffe6b0" stroke-opacity=".6" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M -48 12 C -22 22 22 23 50 11" fill="none" stroke="#04111c" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/>
      <path d="M -20 -24 C -15 0 -15 8 -20 24 M 26 -23 C 30 -8 30 8 26 23" fill="none" stroke="#04111c" stroke-opacity=".4" stroke-width="1"/>
      <!-- torreta -->
      <rect x="-22" y="-42" width="38" height="19" rx="6.5" fill="url(#g-sub-hull)" stroke="#05121e" stroke-width="1.4"/>
      <rect x="-13" y="-46" width="19" height="6" rx="3" fill="#17384d"/>
      <line x1="13" y1="-40" x2="24" y2="-53" stroke="#d7b06a" stroke-width="2" stroke-linecap="round"/>
      <circle cx="24" cy="-53" r="2.4" fill="#ffe19c"/>
      <!-- ojo de buey -->
      <circle cx="-2" cy="-2" r="6" fill="#2c2418" stroke="#f2b33d" stroke-width="1.7"/>
      <circle cx="-2" cy="-2" r="3.9" fill="#ffd77a"/>
      <circle cx="-3.2" cy="-3.2" r="1.3" fill="#fff7dd"/>
      <circle cx="17" cy="-2" r="6" fill="#2c2418" stroke="#f2b33d" stroke-width="1.7"/>
      <circle cx="17" cy="-2" r="3.9" fill="#ffd77a"/>
      <circle cx="15.8" cy="-3.2" r="1.3" fill="#fff7dd"/>
      <circle cx="36" cy="-2" r="5.4" fill="#2c2418" stroke="#f2b33d" stroke-width="1.6"/>
      <circle cx="36" cy="-2" r="3.4" fill="#ffd77a"/>
      <!-- remaches -->
      <g fill="#ffe2a0" opacity=".55">
        <circle cx="-42" cy="-10" r="1.1"/><circle cx="-30" cy="-15" r="1.1"/><circle cx="48" cy="-11" r="1.1"/>
        <circle cx="-42" cy="11" r="1.1"/><circle cx="-28" cy="16" r="1.1"/><circle cx="46" cy="12" r="1.1"/>
      </g>
      <!-- focos -->
      <circle cx="56" cy="-9" r="4.2" fill="#fff6d8" stroke="#8a5a1c" stroke-width="1"/>
      <circle cx="56" cy="9" r="4.2" fill="#fff6d8" stroke="#8a5a1c" stroke-width="1"/>
      ${lights}
      <!-- brazo robótico -->
      <path d="M 18 24 L 14 35 L 25 41 M 14 35 L 5 39" stroke="#d7b06a" stroke-width="2.1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="25" cy="41" r="2.7" fill="#f2b33d" stroke="#5c3d10" stroke-width=".8"/>
    </g>`;
  }

  // ---------- escenas ----------
  const scenes = {};

  // m02 · La fosa que no está en los mapas
  scenes.m02 = () => `
    <rect width="300" height="190" fill="url(#g-deep)"/>
    <ellipse cx="150" cy="185" rx="120" ry="80" fill="url(#g-glow-cyan)" opacity=".55"/>
    ${shaft(150, 18, 120, -6, 0.32)}
    ${shaft(96, 10, 70, -14, 0.2)}
    ${shaft(214, 10, 80, 10, 0.18)}
    <!-- paredes de la fosa -->
    <path d="M 0 0 L 0 190 L 108 190 L 96 132 L 78 96 L 86 62 L 46 42 L 0 24 Z" fill="url(#g-rock)"/>
    <path d="M 300 0 L 300 190 L 196 190 L 208 126 L 226 92 L 214 56 L 256 34 L 300 16 Z" fill="url(#g-rock)"/>
    <path d="M 0 24 L 46 42 L 86 62 L 78 96 L 96 132 L 108 190" fill="none" stroke="#6fc4c7" stroke-opacity=".33" stroke-width="1.6"/>
    <path d="M 300 16 L 256 34 L 214 56 L 226 92 L 208 126 L 196 190" fill="none" stroke="#6fc4c7" stroke-opacity=".19" stroke-width="1.5"/>
    <path d="M 20 70 L 52 86 L 66 120 M 286 56 L 250 78 L 238 112" fill="none" stroke="#04121e" stroke-opacity=".55" stroke-width="2"/>
    <!-- sombra enorme en el fondo -->
    <path d="M 108 168 C 130 128 176 130 198 166 C 180 182 124 182 108 168 Z" fill="#03101b" opacity=".72"/>
    <path d="M 122 150 C 140 134 164 134 182 150" fill="none" stroke="#0fa8a2" stroke-opacity=".19" stroke-width="1.4" stroke-dasharray="2 4"/>
    <!-- luz que sube desde el abismo -->
    <ellipse cx="152" cy="150" rx="34" ry="12" fill="url(#g-glow-cyan)" opacity=".55"/>
    ${sub(138, 76, 0.78, -10)}
    ${particles(21, 26, "#9bd7e1", 1.6, 10, 185)}
    <g fill="none" stroke="#9bd7e1" stroke-opacity=".3" stroke-width="1">
      <circle cx="166" cy="96" r="4"/><circle cx="172" cy="108" r="2.5"/><circle cx="164" cy="118" r="3.2"/>
    </g>`;

  // m06 · El ojo en la roca
  scenes.m06 = () => `
    <rect width="300" height="190" fill="url(#g-water)"/>
    ${shaft(70, 16, 90, -18, 0.3)}
    ${shaft(160, 10, 80, -8, 0.16)}
    <!-- roca -->
    <path d="M 0 0 L 300 0 L 300 190 L 0 190 Z" fill="url(#g-rock)" opacity=".9"/>
    <path d="M 26 0 L 74 42 L 58 96 L 96 148 L 84 190 L 0 190 L 0 0 Z" fill="#0c2536" opacity=".9"/>
    <path d="M 300 0 L 244 36 L 268 92 L 236 146 L 252 190 L 300 190 Z" fill="#0b2132" opacity=".92"/>
    <!-- ojo -->
    <g transform="rotate(-8 196 82)">
      <ellipse cx="196" cy="82" rx="72" ry="49" fill="url(#g-rock-pale)" opacity=".96"/>
      <ellipse cx="196" cy="82" rx="60" ry="40" fill="none" stroke="#0f3345" stroke-opacity=".55" stroke-width="2.2"/>
      <ellipse cx="196" cy="82" rx="50" ry="32" fill="#0d2e40"/>
      <ellipse cx="196" cy="82" rx="38" ry="24" fill="url(#g-abyss-hole)"/>
      <ellipse cx="196" cy="82" rx="25" ry="16" fill="#02090f"/>
      <ellipse cx="186" cy="74" rx="7" ry="4" fill="#9bd7e1" opacity=".35"/>
      <path d="M 128 72 C 158 38 232 36 264 74" fill="none" stroke="#d6f0e8" stroke-opacity=".24" stroke-width="2"/>
      <path d="M 132 96 C 162 126 232 128 262 94" fill="none" stroke="#04121d" stroke-opacity=".5" stroke-width="3"/>
    </g>
    <path d="M 60 60 L 104 70 M 236 142 L 282 132 M 40 140 L 82 128" stroke="#04121d" stroke-opacity=".45" stroke-width="2" fill="none"/>
    <!-- haz de luz del submarino -->
    <path d="M 108 132 L 150 70 L 122 64 Z" fill="#ffe6b0" opacity=".16" filter="url(#f-blur2)"/>
    <path d="M 104 142 L 156 132 L 154 168 Z" fill="#ffe6b0" opacity=".12" filter="url(#f-blur2)"/>
    ${sub(72, 140, 0.62, 8)}
    ${particles(31, 24, "#bde8e6", 1.5, 8, 184)}`;

  // m01 · Señales en la oscuridad
  scenes.m01 = () => `
    <rect width="300" height="190" fill="url(#g-deep)"/>
    <ellipse cx="180" cy="170" rx="140" ry="80" fill="url(#g-glow-cyan)" opacity=".35"/>
    ${shaft(120, 12, 80, -10, 0.2)}
    <!-- sombra lejana -->
    <g opacity=".26" filter="url(#f-blur2)">
      <path d="M 178 54 C 214 22 264 22 292 42 C 270 40 254 48 248 66 C 236 56 222 58 212 70 C 204 60 190 58 178 54 Z" fill="#04121e"/>
      <path d="M 250 46 L 262 18 L 254 48 Z" fill="#04121e"/>
    </g>
    <!-- ondas de sonar -->
    <g fill="none" stroke="#33bbcc">
      <circle cx="104" cy="98" r="28" stroke-width="2.2" opacity=".85"/>
      <circle cx="104" cy="98" r="52" stroke-width="1.8" opacity=".55" stroke-dasharray="7 5"/>
      <circle cx="104" cy="98" r="78" stroke-width="1.5" opacity=".36"/>
      <circle cx="104" cy="98" r="106" stroke-width="1.2" opacity=".22" stroke-dasharray="3 6"/>
      <circle cx="104" cy="98" r="134" stroke-width="1" opacity=".13"/>
    </g>
    <circle cx="184" cy="146" r="20" fill="none" stroke="#0fa8a2" stroke-width="1.6" opacity=".5" stroke-dasharray="4 4"/>
    <circle cx="184" cy="146" r="34" fill="none" stroke="#0fa8a2" stroke-width="1.2" opacity=".28"/>
    ${sub(104, 98, 0.72, -4)}
    <!-- tortuga / fauna mínima -->
    <path d="M 246 150 q 8 -6 16 0 q -8 6 -16 0 Z M 262 150 l 5 -3 v 6 Z" fill="#0fa8a2" opacity=".45"/>
    ${particles(41, 28, "#9bd7e1", 1.5, 6, 186)}`;

  // m03 · El bosque de tubos
  scenes.m03 = () => `
    <rect width="300" height="190" fill="url(#g-water)"/>
    ${shaft(110, 16, 100, -12, 0.28)}
    ${shaft(210, 10, 70, 8, 0.16)}
    <!-- humo -->
    <g filter="url(#f-blur4)" opacity=".55">
      <ellipse cx="60" cy="26" rx="22" ry="14" fill="#04121c"/>
      <ellipse cx="62" cy="8" rx="30" ry="12" fill="#051520"/>
      <ellipse cx="126" cy="14" rx="28" ry="15" fill="#04121c"/>
      <ellipse cx="200" cy="30" rx="24" ry="13" fill="#04121c"/>
      <ellipse cx="252" cy="44" rx="18" ry="10" fill="#04121c"/>
    </g>
    <!-- respiraderos -->
    <g>
      <path d="M 40 190 L 46 96 L 60 70 L 74 96 L 80 190 Z" fill="url(#g-rock)" stroke="#6fc4c7" stroke-opacity=".22"/>
      <ellipse cx="60" cy="72" rx="14" ry="5" fill="#f2b33d"/>
      <ellipse cx="60" cy="70" rx="9" ry="3" fill="#ffe6a6"/>
      <path d="M 104 190 L 112 84 L 126 52 L 140 84 L 148 190 Z" fill="url(#g-rock)" stroke="#6fc4c7" stroke-opacity=".22"/>
      <ellipse cx="126" cy="54" rx="15" ry="5" fill="#f2b33d"/>
      <ellipse cx="126" cy="52" rx="9" ry="3" fill="#ffe6a6"/>
      <path d="M 180 190 L 186 110 L 198 86 L 210 110 L 216 190 Z" fill="url(#g-rock)" stroke="#6fc4c7" stroke-opacity=".22"/>
      <ellipse cx="198" cy="88" rx="12" ry="4.5" fill="#e06550"/>
      <ellipse cx="198" cy="86" rx="7" ry="2.5" fill="#ffd0a6"/>
      <path d="M 236 190 L 242 122 L 252 102 L 262 122 L 268 190 Z" fill="url(#g-rock)" stroke="#6fc4c7" stroke-opacity=".22"/>
      <ellipse cx="252" cy="104" rx="10" ry="4" fill="#f2b33d"/>
    </g>
    ${sub(160, 120, 0.6, -6)}
    <!-- cangrejos y rocas -->
    <path d="M 0 190 L 0 166 L 42 158 L 88 172 L 140 162 L 198 174 L 254 160 L 300 170 L 300 190 Z" fill="#0a2232"/>
    <g fill="#f0beb4" opacity=".7">
      <circle cx="52" cy="168" r="2.4"/><circle cx="46" cy="166" r="1.5"/><circle cx="58" cy="166" r="1.5"/>
      <circle cx="226" cy="172" r="2.2"/><circle cx="232" cy="170" r="1.4"/>
    </g>
    ${particles(53, 22, "#f5da8c", 1.4, 10, 180)}`;

  // e09 · Turbo de Emergencia
  scenes.e09 = () => `
    <rect width="300" height="190" fill="url(#g-deep)"/>
    <ellipse cx="150" cy="100" rx="150" ry="90" fill="url(#g-glow-warm)" opacity=".25"/>
    <!-- líneas de velocidad -->
    <g stroke="#9bd7e1" stroke-opacity=".22" stroke-width="1.4" stroke-linecap="round">
      <line x1="10" y1="32" x2="86" y2="48"/><line x1="4" y1="70" x2="58" y2="80"/>
      <line x1="14" y1="150" x2="76" y2="132"/><line x1="220" y1="160" x2="296" y2="176"/>
      <line x1="238" y1="18" x2="296" y2="6"/>
    </g>
    <!-- cola del submarino -->
    <g transform="translate(70 84) rotate(22)">
      <path d="M -66 -8 C -52 -25 -20 -29 10 -27 L 16 27 C -16 29 -50 24 -66 8 Z" fill="url(#g-sub-hull)" stroke="#05121e" stroke-width="1.6"/>
      <path d="M -56 -17 C -34 -24 -8 -25 10 -23" fill="none" stroke="#ffe6b0" stroke-opacity=".55" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M -48 0 L -74 -18 L -66 -2 L -74 16 L -48 8 Z" fill="url(#g-brass-dark)"/>
      <ellipse cx="-30" cy="-8" rx="8" ry="8" fill="#2c2418" stroke="#f2b33d" stroke-width="2"/>
      <circle cx="-30" cy="-8" r="5" fill="#ffd77a"/>
    </g>
    <!-- tobera -->
    <g transform="translate(140 100) rotate(18)">
      <rect x="-26" y="-24" width="34" height="48" rx="8" fill="url(#g-brass)" stroke="#4b3212" stroke-width="1.6"/>
      <rect x="6" y="-31" width="20" height="62" rx="7" fill="url(#g-brass)" stroke="#4b3212" stroke-width="1.4"/>
      <rect x="20" y="-27" width="10" height="54" rx="4" fill="#3a2a14"/>
      <ellipse cx="30" cy="0" rx="8" ry="25" fill="#ffcf6b"/>
      <ellipse cx="31" cy="0" rx="5.5" ry="18" fill="#fff6d6"/>
      <g stroke="#6b4a1c" stroke-width="1.2" opacity=".7">
        <line x1="10" y1="-12" x2="24" y2="-12"/><line x1="10" y1="10" x2="24" y2="10"/>
      </g>
    </g>
    <!-- chorro de propulsión -->
    <path d="M 172 108 L 296 70 L 300 152 L 176 140 Z" fill="url(#g-jet)" opacity=".9"/>
    <path d="M 172 112 L 300 108 L 300 128 L 172 126 Z" fill="#fff4d0" opacity=".55" filter="url(#f-blur2)"/>
    <g fill="#ffe3a0">
      <circle cx="196" cy="104" r="5" opacity=".8"/><circle cx="214" cy="132" r="7" opacity=".65"/>
      <circle cx="236" cy="92" r="4" opacity=".7"/><circle cx="252" cy="140" r="6" opacity=".6"/>
      <circle cx="272" cy="112" r="4" opacity=".7"/><circle cx="284" cy="84" r="3" opacity=".55"/>
      <circle cx="210" cy="80" r="3" opacity=".6"/>
    </g>
    ${particles(61, 20, "#9bd7e1", 1.3, 10, 180)}`;

  // e17 · Kit de emergencia
  scenes.e17 = () => `
    <rect width="300" height="190" fill="url(#g-deep)"/>
    <ellipse cx="150" cy="100" rx="130" ry="90" fill="url(#g-glow-warm)" opacity=".38"/>
    <!-- tapa abierta -->
    <g transform="translate(150 94)">
      <rect x="-82" y="-70" width="164" height="54" rx="10" fill="#102d45" stroke="#f2b33d" stroke-width="2"/>
      <rect x="-72" y="-62" width="144" height="38" rx="6" fill="url(#g-lid-glow)"/>
      <circle cx="-58" cy="-44" r="4" fill="#f2b33d"/><circle cx="58" cy="-44" r="4" fill="#f2b33d"/>
    </g>
    <!-- caja -->
    <g transform="translate(150 122)">
      <rect x="-96" y="-26" width="192" height="64" rx="12" fill="#0c263c" stroke="#f2b33d" stroke-width="2.4"/>
      <rect x="-88" y="-18" width="176" height="48" rx="8" fill="#061724"/>
      <!-- celda de energía -->
      <g transform="translate(-48 4)">
        <rect x="-22" y="-30" width="44" height="52" rx="10" fill="url(#g-brass)" stroke="#4b3212" stroke-width="1.4"/>
        <rect x="-15" y="-24" width="30" height="40" rx="7" fill="#0b3a44"/>
        <rect x="-11" y="-20" width="22" height="32" rx="5" fill="#33bbcc"/>
        <rect x="-7" y="-16" width="10" height="16" rx="3" fill="#d9fdff" opacity=".8"/>
        <path d="M 3 -12 L -6 2 H 0 L -3 12 L 7 -2 H 1 Z" fill="#04202a"/>
        <ellipse cx="0" cy="0" rx="34" ry="34" fill="url(#g-glow-cyan)" opacity=".5"/>
      </g>
      <!-- placa de escudo -->
      <g transform="translate(46 2)">
        <path d="M 0 -30 L 30 -20 V 2 C 30 18 18 28 0 34 C -18 28 -30 18 -30 2 V -20 Z" fill="url(#g-gold-plate)" stroke="#5a3c10" stroke-width="1.8"/>
        <path d="M 0 -20 L 21 -13 V 1 C 21 12 12 20 0 24 C -12 20 -21 12 -21 1 V -13 Z" fill="none" stroke="#5a3c10" stroke-opacity=".55" stroke-width="1.8"/>
        <g fill="#8a6218"><circle cx="-16" cy="-8" r="2"/><circle cx="16" cy="-8" r="2"/><circle cx="-11" cy="13" r="1.8"/><circle cx="11" cy="13" r="1.8"/></g>
        <path d="M -9 2 L -2 9 L 10 -5" fill="none" stroke="#3a2a06" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
        <ellipse cx="0" cy="0" rx="42" ry="40" fill="url(#g-glow-warm)" opacity=".45"/>
      </g>
      <rect x="-96" y="4" width="14" height="22" rx="4" fill="#f2b33d"/><rect x="82" y="4" width="14" height="22" rx="4" fill="#f2b33d"/>
      <!-- cables -->
      <path d="M -96 26 C -120 50 -70 70 -28 44 M 96 26 C 122 52 70 66 34 42" fill="none" stroke="#1a3b50" stroke-width="4" stroke-linecap="round"/>
      <path d="M -96 26 C -120 50 -70 70 -28 44" fill="none" stroke="#33bbcc" stroke-opacity=".4" stroke-width="1.2" stroke-dasharray="3 4"/>
    </g>
    <g fill="#fff1c4">
      <path d="M 60 42 l 3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 z" opacity=".85"/>
      <path d="M 244 62 l 2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2 z" opacity=".7"/>
    </g>
    ${particles(71, 18, "#f5da8c", 1.4, 10, 180)}`;

  // e11 · Soldadura Submarina
  scenes.e11 = () => `
    <rect width="300" height="190" fill="url(#g-deep)"/>
    <ellipse cx="188" cy="98" rx="120" ry="90" fill="url(#g-glow-warm)" opacity=".32"/>
    <!-- casco -->
    <g transform="translate(150 128) rotate(-6)">
      <path d="M -130 -20 C -60 -40 60 -40 130 -18 L 130 46 C 60 30 -60 30 -130 46 Z" fill="url(#g-steel)" stroke="#05121e" stroke-width="2"/>
      <path d="M -120 -7 C -50 -27 60 -27 124 -9" fill="none" stroke="#eaf6f8" stroke-opacity=".5" stroke-width="2"/>
      <path d="M -28 -34 V 36" stroke="#05121e" stroke-opacity=".65" stroke-width="4"/>
      <path d="M -20 -34 V 36" stroke="#f2b33d" stroke-opacity=".4" stroke-width="1.4"/>
      <g fill="#f5da8c" opacity=".7">
        <circle cx="-108" cy="6" r="2.2"/><circle cx="-88" cy="-8" r="2.2"/><circle cx="90" cy="-8" r="2.2"/>
        <circle cx="108" cy="8" r="2.2"/><circle cx="-70" cy="18" r="2.2"/><circle cx="70" cy="18" r="2.2"/>
      </g>
    </g>
    <!-- antorcha -->
    <g transform="translate(142 52) rotate(138)">
      <rect x="-8" y="-66" width="16" height="62" rx="5" fill="url(#g-brass)" stroke="#4b3212" stroke-width="1.4"/>
      <rect x="-11" y="-8" width="22" height="18" rx="5" fill="#1a3b50" stroke="#f2b33d" stroke-width="1.2"/>
      <path d="M -5 12 L 0 30 L 5 12 Z" fill="#ffe6a6"/>
    </g>
    <!-- chispa -->
    <g transform="translate(164 100)">
      <circle r="34" fill="url(#g-glow-warm)" opacity=".95"/>
      <circle r="14" fill="#fffbe8"/>
      <g stroke="#ffe29a" stroke-width="2" stroke-linecap="round">
        <line x1="0" y1="-34" x2="0" y2="-22"/><line x1="28" y1="-20" x2="20" y2="-13"/>
        <line x1="34" y1="8" x2="23" y2="5"/><line x1="20" y1="30" x2="13" y2="21"/>
        <line x1="-28" y1="24" x2="-19" y2="16"/><line x1="-36" y1="-8" x2="-24" y2="-5"/>
        <line x1="-16" y1="-30" x2="-11" y2="-20"/><line x1="8" y1="34" x2="6" y2="23"/>
      </g>
      <g fill="#ffd166">
        <circle cx="-46" cy="42" r="3"/><circle cx="52" cy="-36" r="2.6"/><circle cx="58" cy="42" r="3.2"/>
        <circle cx="-52" cy="-42" r="2.4"/><circle cx="20" cy="58" r="2.4"/><circle cx="-20" cy="60" r="2"/>
      </g>
    </g>
    ${particles(83, 18, "#9bd7e1", 1.3, 10, 180)}`;

  // e12 · Batería de Respaldo
  scenes.e12 = () => `
    <rect width="300" height="190" fill="url(#g-deep)"/>
    <ellipse cx="150" cy="104" rx="120" ry="86" fill="url(#g-glow-warm)" opacity=".34"/>
    <g transform="translate(150 102)">
      <rect x="-74" y="44" width="148" height="26" rx="8" fill="#0c263c" stroke="#f2b33d" stroke-width="1.8"/>
      <g transform="translate(-38 0) rotate(-6)">
        <rect x="-28" y="-58" width="56" height="106" rx="10" fill="url(#g-brass)" stroke="#4b3212" stroke-width="1.8"/>
        <rect x="-20" y="-48" width="40" height="86" rx="6" fill="#0b2c42"/>
        <rect x="-14" y="-30" width="28" height="54" rx="4" fill="#0fa8a2"/>
        <rect x="-10" y="-24" width="10" height="40" rx="4" fill="#c8fbfb" opacity=".65"/>
        <path d="M 3 -18 L -8 0 H -1 L -4 14 L 8 -4 H 1 Z" fill="#04202a"/>
        <rect x="-9" y="-68" width="18" height="10" rx="3" fill="#f2b33d" stroke="#4b3212"/>
        <ellipse cx="0" cy="0" rx="40" ry="48" fill="url(#g-glow-cyan)" opacity=".35"/>
      </g>
      <g transform="translate(42 6) rotate(7)">
        <rect x="-28" y="-58" width="56" height="106" rx="10" fill="url(#g-brass)" stroke="#4b3212" stroke-width="1.8"/>
        <rect x="-20" y="-48" width="40" height="86" rx="6" fill="#0b2c42"/>
        <rect x="-14" y="-6" width="28" height="30" rx="4" fill="#f2b33d"/>
        <rect x="-10" y="0" width="10" height="18" rx="4" fill="#fff1c2" opacity=".65"/>
        <path d="M 3 -30 L -8 -14 H -1 L -4 0 L 8 -18 H 1 Z" fill="#33bbcc"/>
        <rect x="-9" y="-68" width="18" height="10" rx="3" fill="#f2b33d" stroke="#4b3212"/>
        <ellipse cx="0" cy="0" rx="40" ry="48" fill="url(#g-glow-warm)" opacity=".3"/>
      </g>
      <path d="M -100 60 C -130 84 -70 92 -40 62 M 100 60 C 130 86 72 94 46 62" fill="none" stroke="#1a3b50" stroke-width="4.5" stroke-linecap="round"/>
    </g>
    ${particles(97, 16, "#f5da8c", 1.2, 10, 180)}`;

  // e07 · Estabilizadores
  scenes.e07 = () => `
    <rect width="300" height="190" fill="url(#g-water)"/>
    <ellipse cx="150" cy="98" rx="132" ry="86" fill="url(#g-glow-cyan)" opacity=".28"/>
    <g transform="translate(150 98)">
      <circle r="64" fill="none" stroke="#9bd7e1" stroke-opacity=".24" stroke-width="1.6" stroke-dasharray="5 5"/>
      <circle r="48" fill="#0a2438" stroke="#f2b33d" stroke-width="2.4"/>
      <circle r="40" fill="none" stroke="#9bd7e1" stroke-opacity=".4" stroke-width="1.2"/>
      <!-- aletas estabilizadoras -->
      <g fill="url(#g-brass)" stroke="#4b3212" stroke-width="1.4">
        <path d="M -46 -8 L -112 -34 L -104 -12 L -44 8 Z"/>
        <path d="M 46 -8 L 112 -34 L 104 -12 L 44 8 Z"/>
        <path d="M -10 44 L -30 108 L -6 104 L 8 46 Z"/>
      </g>
      <!-- aguja -->
      <g transform="rotate(-24)">
        <path d="M 0 -34 L 8 0 L 0 34 L -8 0 Z" fill="#f4f1ea"/>
        <path d="M 0 -34 L 8 0 L 0 0 Z" fill="#e06550"/>
        <circle r="5" fill="#f2b33d" stroke="#4b3212" stroke-width="1.4"/>
      </g>
      <g fill="#9bd7e1" opacity=".8">
        <circle cx="0" cy="-56" r="2"/><circle cx="52" cy="24" r="2"/><circle cx="-52" cy="24" r="2"/>
      </g>
    </g>
    ${particles(101, 18, "#9bd7e1", 1.3, 10, 180)}`;

  // e02 · Focos Abisales
  scenes.e02 = () => `
    <rect width="300" height="190" fill="url(#g-deep)"/>
    <!-- haces -->
    <path d="M 92 86 L 290 30 L 296 76 Z" fill="url(#g-beam-warm)" opacity=".7"/>
    <path d="M 92 108 L 296 112 L 292 160 Z" fill="url(#g-beam-warm)" opacity=".62"/>
    <g fill="#ffe9b0">
      <circle cx="190" cy="58" r="2.4" opacity=".8"/><circle cx="228" cy="76" r="1.8" opacity=".7"/>
      <circle cx="210" cy="128" r="2.6" opacity=".75"/><circle cx="252" cy="112" r="1.7" opacity=".6"/>
      <circle cx="166" cy="100" r="1.6" opacity=".5"/>
    </g>
    <!-- frente del submarino -->
    <g transform="translate(22 98)">
      <path d="M -30 -30 C 10 -40 58 -34 82 -18 L 82 18 C 58 34 10 40 -30 30 Z" fill="url(#g-sub-hull)" stroke="#05121e" stroke-width="1.8"/>
      <path d="M -20 -20 C 10 -30 46 -27 70 -16" fill="none" stroke="#ffe6b0" stroke-opacity=".55" stroke-width="2"/>
      <rect x="-4" y="-48" width="34" height="16" rx="6" fill="url(#g-sub-hull)" stroke="#05121e" stroke-width="1.4"/>
      <circle cx="38" cy="-2" r="7" fill="#2c2418" stroke="#f2b33d" stroke-width="2"/>
      <circle cx="38" cy="-2" r="4.6" fill="#ffd77a"/>
      <!-- focos -->
      <rect x="64" y="-22" width="14" height="20" rx="6" fill="url(#g-brass)" stroke="#4b3212" stroke-width="1.4"/>
      <rect x="64" y="8" width="14" height="20" rx="6" fill="url(#g-brass)" stroke="#4b3212" stroke-width="1.4"/>
      <circle cx="79" cy="-12" r="8" fill="#fffbe8"/>
      <circle cx="79" cy="18" r="8" fill="#fffbe8"/>
      <circle cx="79" cy="-12" r="18" fill="url(#g-glow-warm)" opacity=".9"/>
      <circle cx="79" cy="18" r="18" fill="url(#g-glow-warm)" opacity=".9"/>
    </g>
    ${particles(107, 22, "#9bd7e1", 1.4, 10, 180)}`;

  // e13 · Análisis Rápido
  scenes.e13 = () => `
    <rect width="300" height="190" fill="url(#g-deep)"/>
    <ellipse cx="140" cy="104" rx="116" ry="88" fill="url(#g-glow-cyan)" opacity=".38"/>
    <!-- muestra -->
    <g transform="translate(122 118)">
      <path d="M -52 34 L -20 -18 L 24 -28 L 58 2 L 40 40 L -14 46 Z" fill="url(#g-rock)" stroke="#6fc4c7" stroke-opacity=".4" stroke-width="1.4"/>
      <path d="M -16 4 L 6 -8 L 22 4 L 8 20 L -10 18 Z" fill="#e06550" opacity=".85"/>
    </g>
    <!-- lupa -->
    <g transform="translate(158 84) rotate(-18)">
      <line x1="52" y1="0" x2="104" y2="0" stroke="url(#g-brass)" stroke-width="16" stroke-linecap="round"/>
      <circle r="56" fill="#9bd7e1" opacity=".12"/>
      <circle r="56" fill="none" stroke="url(#g-brass)" stroke-width="11"/>
      <circle r="48" fill="none" stroke="#fff6d8" stroke-opacity=".45" stroke-width="2"/>
      <path d="M -30 -24 A 38 38 0 0 1 8 -38" fill="none" stroke="#ffffff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round"/>
      <g fill="none" stroke="#33bbcc" stroke-width="2">
        <circle r="14" opacity=".9"/><circle r="26" opacity=".55"/><circle r="38" opacity=".3"/>
      </g>
      <circle r="5" fill="#ffe6a6"/>
    </g>
    ${particles(113, 16, "#9bd7e1", 1.2, 10, 180)}`;

  // e04 · Blindaje de Titanio
  scenes.e04 = () => `
    <rect width="300" height="190" fill="url(#g-water)"/>
    <ellipse cx="150" cy="98" rx="124" ry="86" fill="url(#g-glow-cyan)" opacity=".3"/>
    <g transform="translate(150 96)">
      <path d="M 0 -72 L 72 -48 V 6 C 72 46 42 70 0 86 C -42 70 -72 46 -72 6 V -48 Z" fill="url(#g-steel)" stroke="#05121e" stroke-width="2.4"/>
      <path d="M 0 -60 L 60 -40 V 4 C 60 36 34 56 0 70 C -34 56 -60 36 -60 4 V -40 Z" fill="none" stroke="#9bd7e1" stroke-opacity=".45" stroke-width="2"/>
      <path d="M 0 -60 V 70 M -60 4 H 60" stroke="#05121e" stroke-opacity=".24" stroke-width="2"/>
      <g fill="#f2b33d" stroke="#4b3212" stroke-width="1">
        <circle cx="-48" cy="-26" r="3.4"/><circle cx="48" cy="-26" r="3.4"/>
        <circle cx="-48" cy="34" r="3.4"/><circle cx="48" cy="34" r="3.4"/>
        <circle cx="0" cy="-60" r="3.4"/><circle cx="0" cy="68" r="3.4"/>
      </g>
      <path d="M 0 -26 L 26 -16 V 6 C 26 24 14 34 0 42 C -14 34 -26 24 -26 6 V -16 Z" fill="#0a263a" stroke="#33bbcc" stroke-width="2.4"/>
      <path d="M -10 6 L -2 15 L 12 -3" fill="none" stroke="#9bd7e1" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M -52 -46 L -20 -56" stroke="#ffffff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>
    </g>
    ${particles(127, 16, "#9bd7e1", 1.2, 10, 180)}`;

  // m04 · El pecio del Santa Elena
  scenes.m04 = () => `
    <rect width="300" height="190" fill="url(#g-deep)"/>
    ${shaft(150, 16, 100, -8, 0.26)}
    <ellipse cx="150" cy="184" rx="150" ry="62" fill="url(#g-glow-cyan)" opacity=".35"/>
    <!-- pecio inclinado -->
    <g transform="translate(156 118) rotate(-14)">
      <path d="M -118 8 C -84 34 70 40 120 10 L 104 40 C 64 58 -66 58 -104 38 Z" fill="url(#g-brass-dark)" stroke="#f2b33d" stroke-opacity=".24" stroke-width="1.6"/>
      <path d="M -112 8 C -70 26 66 30 114 8" fill="none" stroke="#6fc4c7" stroke-opacity=".4" stroke-width="2"/>
      <line x1="-40" y1="30" x2="-40" y2="-62" stroke="#b98a4a" stroke-width="3"/>
      <line x1="38" y1="32" x2="38" y2="-48" stroke="#b98a4a" stroke-width="3"/>
      <path d="M -40 -44 C -8 -26 18 -26 38 -34 L 38 -22 C 16 -14 -10 -16 -40 -30 Z" fill="#d7c3a0" opacity=".55"/>
      <g fill="#0fa8a2" opacity=".7">
        <circle cx="-82" cy="22" r="5"/><circle cx="-70" cy="26" r="3.4"/><circle cx="88" cy="24" r="4.4"/>
        <circle cx="72" cy="30" r="3"/>
      </g>
      <g stroke="#f2b33d" stroke-opacity=".45" stroke-width="1.2">
        <line x1="-88" y1="18" x2="-60" y2="24"/><line x1="54" y1="28" x2="90" y2="20"/>
      </g>
    </g>
    ${sub(78, 58, 0.58, 8)}
    <path d="M 114 66 L 176 96 L 156 116 Z" fill="#ffe6b0" opacity=".14" filter="url(#f-blur2)"/>
    ${particles(131, 24, "#9bd7e1", 1.4, 8, 182)}`;


  // ---------- escenas genéricas para todo el mazo ----------
  // Las cartas que no tienen escena propia reciben una ilustración procedural
  // coherente con su familia: agua profunda, haces de luz, rocas, partículas y
  // el emoji de la carta como emblema central iluminado.
  const GEN_PAL = {
    exploracion: { top: "#145a78", mid: "#0c3855", bot: "#051a2e", glow: "#33bbcc", accent: "#f2b33d", ray: "#c7f5f2" },
    peligro: { top: "#3a2b48", mid: "#1e2038", bot: "#0a0d1b", glow: "#e06550", accent: "#f0beb4", ray: "#ffd2c2" },
    dilema: { top: "#10504a", mid: "#0a343b", bot: "#061a24", glow: "#12a05f", accent: "#f2b33d", ray: "#c8f5dc" },
    herramienta: { top: "#1b4059", mid: "#0c283f", bot: "#061624", glow: "#f2b33d", accent: "#33bbcc", ray: "#ffe6b0" },
    maniobra: { top: "#114962", mid: "#0b2d49", bot: "#05162a", glow: "#33bbcc", accent: "#9bd7e1", ray: "#c7f5f2" },
    apoyo: { top: "#303d63", mid: "#1a2244", bot: "#0a1024", glow: "#c02f70", accent: "#f0cdd7", ray: "#ffd6e6" },
  };
  function strHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function genericScene(id, card) {
    card = card || {};
    const fam = card.kind === "mision" ? (card.familia || "exploracion") : (card.subtipo === "apoyo" ? "apoyo" : (card.tipo || "maniobra"));
    const pal = GEN_PAL[fam] || GEN_PAL.exploracion;
    const r = rng(strHash(id || "x") + 9);
    const emoji = card.emoji || "🌊";
    const angle = (r() * 12 - 6).toFixed(1);
    const cx = 150 + (r() * 16 - 8);
    const cy = 96 + (r() * 8 - 4);
    const scale = 1 + (r() * 0.12 - 0.04);
    const ray1 = 44 + r() * 120, ray2 = 120 + r() * 70, ray3 = 200 + r() * 60;
    const rayOp = 0.16 + r() * 0.14;
    // rocas de fondo
    let rocks = "";
    if (fam === "peligro") {
      const lh = 70 + r() * 40, rh = 80 + r() * 40;
      rocks = `<path d="M 0 190 L 0 ${190 - lh} L 26 ${190 - lh - 26} L 44 ${190 - lh + 8} L 70 190 Z" fill="#0a1220" opacity=".85"/>
        <path d="M 300 190 L 300 ${190 - rh} L 272 ${190 - rh - 30} L 250 ${190 - rh + 6} L 228 190 Z" fill="#0a1220" opacity=".85"/>
        <path d="M 26 ${190 - lh - 26} L 44 ${190 - lh + 8} M 272 ${190 - rh - 30} L 250 ${190 - rh + 6}" stroke="${pal.accent}" stroke-opacity=".35" stroke-width="1.6" fill="none"/>`;
    } else if (fam === "exploracion" || fam === "dilema") {
      const bh = 24 + r() * 18;
      rocks = `<path d="M 0 190 L 0 ${190 - bh - 14} L 50 ${190 - bh} L 104 ${190 - bh + 8} L 150 ${190 - bh - 4} L 204 ${190 - bh + 6} L 256 ${190 - bh - 2} L 300 ${190 - bh - 16} L 300 190 Z" fill="${pal.bot}" opacity=".9"/>
        <path d="M 50 ${190 - bh} L 104 ${190 - bh + 8} L 150 ${190 - bh - 4} L 204 ${190 - bh + 6} L 256 ${190 - bh - 2}" fill="none" stroke="${pal.glow}" stroke-opacity=".28" stroke-width="1.5"/>`;
    } else if (fam === "herramienta" || fam === "maniobra") {
      rocks = `<g fill="none" stroke="${pal.accent}" stroke-opacity=".16" stroke-width="1.4">
        <circle cx="150" cy="96" r="64"/><circle cx="150" cy="96" r="88" stroke-dasharray="4 7"/>
        <path d="M 150 14 V 34 M 150 158 V 178 M 68 96 H 88 M 212 96 H 232"/>
      </g>`;
    } else {
      rocks = `<g fill="none" stroke="${pal.accent}" stroke-opacity=".22" stroke-width="1.6" stroke-dasharray="2 7"><circle cx="150" cy="96" r="72"/><circle cx="150" cy="96" r="88" stroke-dasharray="1 11"/></g>`;
    }
    // ondas de sonar para exploración
    const rings = fam === "exploracion"
      ? `<g fill="none" stroke="${pal.glow}" stroke-opacity=".3" stroke-width="1.3"><circle cx="${cx}" cy="${cy}" r="46"/><circle cx="${cx}" cy="${cy}" r="66" stroke-dasharray="5 6"/><circle cx="${cx}" cy="${cy}" r="86" opacity=".5"/></g>`
      : "";
    // partículas y burbujas
    const motes = particles(strHash(id || "p") + 5, 22, pal.ray, 1.5, 6, 184);
    const bubbles = `<g fill="none" stroke="${pal.ray}" stroke-opacity=".3" stroke-width="1.1">
      <circle cx="${(226 + r() * 36).toFixed(0)}" cy="${(44 + r() * 40).toFixed(0)}" r="4"/>
      <circle cx="${(244 + r() * 26).toFixed(0)}" cy="${(92 + r() * 30).toFixed(0)}" r="2.4"/>
      <circle cx="${(34 + r() * 30).toFixed(0)}" cy="${(120 + r() * 34).toFixed(0)}" r="3"/></g>`;
    return `
      <defs>
        <linearGradient id="ga-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${pal.top}"/><stop offset=".48" stop-color="${pal.mid}"/><stop offset="1" stop-color="${pal.bot}"/>
        </linearGradient>
        <radialGradient id="ga-glow" cx=".5" cy=".5" r=".5">
          <stop offset="0" stop-color="${pal.glow}" stop-opacity=".75"/><stop offset=".5" stop-color="${pal.glow}" stop-opacity=".24"/><stop offset="1" stop-color="${pal.glow}" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="ga-ray" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${pal.ray}" stop-opacity=".65"/><stop offset=".7" stop-color="${pal.ray}" stop-opacity=".12"/><stop offset="1" stop-color="${pal.ray}" stop-opacity="0"/>
        </linearGradient>
        <radialGradient id="ga-vig" cx=".5" cy=".45" r=".72">
          <stop offset=".55" stop-color="#02090f" stop-opacity="0"/><stop offset="1" stop-color="#02090f" stop-opacity=".62"/>
        </radialGradient>
        <linearGradient id="ga-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${pal.bot}" stop-opacity="0"/><stop offset="1" stop-color="#02080f" stop-opacity=".75"/>
        </linearGradient>
        <filter id="ga-shadow" x="-40%" y="-40%" width="180%" height="200%">
          <feDropShadow dx="0" dy="7" stdDeviation="6" flood-color="#020a14" flood-opacity=".8"/>
        </filter>
      </defs>
      <rect width="300" height="190" fill="url(#ga-bg)"/>
      <ellipse cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" rx="150" ry="112" fill="url(#ga-glow)" opacity=".55"/>
      <g opacity="${rayOp.toFixed(2)}">
        <polygon points="${(ray1 - 9).toFixed(0)},0 ${(ray1 + 9).toFixed(0)},0 ${(ray1 + 62).toFixed(0)},190 ${(ray1 - 24).toFixed(0)},190" fill="url(#ga-ray)" transform="rotate(-9 150 0)"/>
        <polygon points="${(ray2 - 7).toFixed(0)},0 ${(ray2 + 7).toFixed(0)},0 ${(ray2 + 44).toFixed(0)},190 ${(ray2 - 18).toFixed(0)},190" fill="url(#ga-ray)" transform="rotate(-4 150 0)"/>
        <polygon points="${(ray3 - 5).toFixed(0)},0 ${(ray3 + 5).toFixed(0)},0 ${(ray3 + 30).toFixed(0)},190 ${(ray3 - 14).toFixed(0)},190" fill="url(#ga-ray)" transform="rotate(8 150 0)"/>
      </g>
      ${rocks}
      ${rings}
      <circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="44" fill="${pal.bot}" opacity=".5"/>
      <circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="44" fill="none" stroke="${pal.accent}" stroke-opacity=".35" stroke-width="1.6"/>
      <circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="50" fill="none" stroke="${pal.accent}" stroke-opacity=".16" stroke-width="1.2" stroke-dasharray="3 6"/>
      <g filter="url(#ga-shadow)" transform="translate(${cx.toFixed(1)} ${(cy + 2).toFixed(1)}) rotate(${angle}) scale(${scale.toFixed(2)})">
        <text x="0" y="0" text-anchor="middle" dominant-baseline="central" font-size="80" font-family="'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif">${emoji}</text>
      </g>
      ${motes}
      ${bubbles}
      <rect x="0" y="130" width="300" height="60" fill="url(#ga-floor)"/>
      <rect width="300" height="190" fill="url(#ga-vig)"/>`;
  }

  // ---------- defs globales ----------
  const defs = `
  <svg width="0" height="0" style="position:absolute;width:0;height:0" aria-hidden="true">
    <defs>
      <linearGradient id="g-deep" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0f3d5c"/><stop offset=".48" stop-color="#0a243d"/><stop offset="1" stop-color="#04101c"/>
      </linearGradient>
      <linearGradient id="g-water" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#135070"/><stop offset=".45" stop-color="#0b3350"/><stop offset="1" stop-color="#061b2e"/>
      </linearGradient>
      <radialGradient id="g-glow-warm" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#fff7dc" stop-opacity=".95"/><stop offset=".35" stop-color="#f2b33d" stop-opacity=".62"/><stop offset="1" stop-color="#f2b33d" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="g-glow-cyan" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#d4fbff" stop-opacity=".9"/><stop offset=".35" stop-color="#33bbcc" stop-opacity=".55"/><stop offset="1" stop-color="#0fa8a2" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="g-shaft" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#c7f5f2" stop-opacity=".55"/><stop offset=".6" stop-color="#9bd7e1" stop-opacity=".12"/><stop offset="1" stop-color="#9bd7e1" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="g-sub-hull" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffe0a0"/><stop offset=".26" stop-color="#d9a55c"/><stop offset=".58" stop-color="#7b6550"/><stop offset=".82" stop-color="#27465a"/><stop offset="1" stop-color="#132c3e"/>
      </linearGradient>
      <linearGradient id="g-brass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffe9b0"/><stop offset=".4" stop-color="#f2b33d"/><stop offset="1" stop-color="#8a5a1c"/>
      </linearGradient>
      <linearGradient id="g-brass-dark" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#b9873e"/><stop offset=".5" stop-color="#7d5624"/><stop offset="1" stop-color="#3d2a12"/>
      </linearGradient>
      <linearGradient id="g-steel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#eef7f9"/><stop offset=".35" stop-color="#9ab6c2"/><stop offset=".72" stop-color="#4f6f80"/><stop offset="1" stop-color="#1f3a4c"/>
      </linearGradient>
      <linearGradient id="g-gold-plate" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffe7a8"/><stop offset=".45" stop-color="#f2b33d"/><stop offset="1" stop-color="#a06d1e"/>
      </linearGradient>
      <linearGradient id="g-rock" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#35626e"/><stop offset=".5" stop-color="#173447"/><stop offset="1" stop-color="#081a29"/>
      </linearGradient>
      <linearGradient id="g-rock-pale" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#d3ece2"/><stop offset=".5" stop-color="#7fb0ab"/><stop offset="1" stop-color="#2a5560"/>
      </linearGradient>
      <radialGradient id="g-abyss-hole" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#010508"/><stop offset=".7" stop-color="#05131f"/><stop offset="1" stop-color="#0a2434"/>
      </radialGradient>
      <linearGradient id="g-jet" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#fff3cf"/><stop offset=".35" stop-color="#f2b33d" stop-opacity=".85"/><stop offset="1" stop-color="#e06550" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="g-beam-warm" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#fff3cf" stop-opacity=".9"/><stop offset=".5" stop-color="#f5da8c" stop-opacity=".3"/><stop offset="1" stop-color="#f5da8c" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="g-lid-glow" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#f2b33d" stop-opacity=".55"/><stop offset="1" stop-color="#f2b33d" stop-opacity=".05"/>
      </linearGradient>
      <filter id="f-blur2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2"/></filter>
      <filter id="f-blur4" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="4"/></filter>
      <filter id="f-blur8" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="8"/></filter>
    </defs>
  </svg>`;

  // ---------- manos cenitales ----------
  // Dos jugadores (A: piel clara + manga mostaza; B: piel oscura + manga petróleo)
  // y dos poses (reach: alcanzar; pinch: sostener el borde de una carta).
  const handPalettes = {
    a: { light: "#e8bb97", mid: "#c9926e", dark: "#a36f50", deep: "#7c5138", nail: "#e9cdb9", sleeve: "#a9782a", sleeveLight: "#c4943f", sleeveDark: "#6b4914", cuff: "#90641f", stitch: "#f5da8c" },
    b: { light: "#ab7a5d", mid: "#8a5e46", dark: "#684631", deep: "#4c3022", nail: "#c69a80", sleeve: "#1a6068", sleeveLight: "#287a82", sleeveDark: "#0c3d44", cuff: "#134c54", stitch: "#33bbcc" }
  };

  function handSVG(player, pose) {
    const p = handPalettes[player];
    const uid = "hand-" + player + "-" + pose;
    const pinch = pose === "pinch";
    const rot = (deg, cx, cy) => `rotate(${deg} ${cx} ${cy})`;

    // Falanges: cápsulas. En pinch, índice y pulgar se juntan.
    const fingers = pinch ? `
      <g transform="${rot(-21, 130, 310)}">
        <rect x="114" y="176" width="32" height="150" rx="16" fill="url(#${uid}-skin)" stroke="url(#${uid}-edge)" stroke-width="1.5"/>
        <path d="M 121 200 C 124 250 122 290 124 320" stroke="${p.light}" stroke-opacity=".24" stroke-width="4" fill="none" stroke-linecap="round"/>
      </g>
      <g transform="${rot(-4, 166, 310)}">
        <rect x="150" y="128" width="33" height="190" rx="16.5" fill="url(#${uid}-skin)" stroke="url(#${uid}-edge)" stroke-width="1.5"/>
        <path d="M 158 160 C 160 220 158 270 160 305" stroke="${p.light}" stroke-opacity=".22" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      </g>
      <g transform="${rot(3, 202, 310)}">
        <rect x="187" y="136" width="31" height="184" rx="15.5" fill="url(#${uid}-skin)" stroke="url(#${uid}-edge)" stroke-width="1.5"/>
        <path d="M 194 170 C 196 225 194 270 196 302" stroke="${p.light}" stroke-opacity=".19" stroke-width="4" fill="none" stroke-linecap="round"/>
      </g>
      <g transform="${rot(9, 235, 310)}">
        <rect x="222" y="174" width="28" height="146" rx="14" fill="url(#${uid}-skin)" stroke="url(#${uid}-edge)" stroke-width="1.5"/>
        <path d="M 228 200 C 230 240 228 275 230 300" stroke="${p.light}" stroke-opacity=".18" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      </g>
      <g transform="${rot(15, 114, 380)}">
        <rect x="98" y="212" width="32" height="150" rx="16" fill="url(#${uid}-skin)" stroke="url(#${uid}-edge)" stroke-width="1.5"/>
        <path d="M 104 240 C 106 285 105 320 107 345" stroke="${p.light}" stroke-opacity=".3" stroke-width="4" fill="none" stroke-linecap="round"/>
        <rect x="105" y="222" width="18" height="21" rx="9" fill="${p.nail}" opacity=".24"/>
      </g>` : `
      <g transform="${rot(-6, 128, 310)}">
        <rect x="112" y="132" width="32" height="184" rx="16" fill="url(#${uid}-skin)" stroke="url(#${uid}-edge)" stroke-width="1.5"/>
        <path d="M 119 160 C 122 225 120 275 122 310" stroke="${p.light}" stroke-opacity=".24" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <rect x="119" y="149" width="18" height="22" rx="9" fill="${p.nail}" opacity=".24"/>
      </g>
      <g transform="${rot(-1, 166, 310)}">
        <rect x="149" y="108" width="33" height="208" rx="16.5" fill="url(#${uid}-skin)" stroke="url(#${uid}-edge)" stroke-width="1.5"/>
        <path d="M 157 140 C 159 205 157 270 159 312" stroke="${p.light}" stroke-opacity=".22" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <rect x="156" y="125" width="19" height="23" rx="9.5" fill="${p.nail}" opacity=".24"/>
      </g>
      <g transform="${rot(4, 201, 310)}">
        <rect x="186" y="120" width="31" height="196" rx="15.5" fill="url(#${uid}-skin)" stroke="url(#${uid}-edge)" stroke-width="1.5"/>
        <path d="M 193 150 C 195 212 193 270 195 310" stroke="${p.light}" stroke-opacity=".29" stroke-width="4" fill="none" stroke-linecap="round"/>
        <rect x="192" y="137" width="18" height="22" rx="9" fill="${p.nail}" opacity=".24"/>
      </g>
      <g transform="${rot(10, 233, 310)}">
        <rect x="219" y="162" width="28" height="154" rx="14" fill="url(#${uid}-skin)" stroke="url(#${uid}-edge)" stroke-width="1.5"/>
        <path d="M 225 190 C 227 235 225 275 227 305" stroke="${p.light}" stroke-opacity=".18" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        <rect x="224" y="177" width="17" height="20" rx="8.5" fill="${p.nail}" opacity=".24"/>
      </g>
      <g transform="${rot(-36, 116, 372)}">
        <rect x="96" y="252" width="33" height="132" rx="16.5" fill="url(#${uid}-skin)" stroke="url(#${uid}-edge)" stroke-width="1.5"/>
        <path d="M 103 280 C 105 320 104 345 106 365" stroke="${p.light}" stroke-opacity=".3" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <rect x="103" y="264" width="18" height="21" rx="9" fill="${p.nail}" opacity=".24"/>
      </g>`;

    // Pliegues de nudillos / articulaciones
    const creases = pinch ? `
      <g stroke="${p.deep}" stroke-opacity=".22" stroke-width="1.6" stroke-linecap="round" fill="none">
        <path d="M 152 200 q 14 4 28 0 M 154 230 q 12 3 24 0"/>
        <path d="M 190 205 q 13 4 26 0 M 192 234 q 11 3 22 0"/>
        <path d="M 224 222 q 11 3 22 0"/>
        <path d="M 103 268 q 12 4 24 0"/>
      </g>` : `
      <g stroke="${p.deep}" stroke-opacity=".2" stroke-width="1.6" stroke-linecap="round" fill="none">
        <path d="M 115 196 q 13 4 26 0 M 117 230 q 11 3 22 0"/>
        <path d="M 152 176 q 14 4 28 0 M 154 212 q 12 3 24 0"/>
        <path d="M 190 186 q 13 4 26 0 M 192 220 q 11 3 22 0"/>
        <path d="M 223 218 q 11 3 22 0"/>
        <path d="M 101 308 q 12 4 24 0"/>
      </g>`;

    // Textura de manga
    const sleeve = `
      <path d="M 118 396 C 108 452 92 510 78 560 L 264 560 C 250 508 236 450 224 396 Z" fill="url(#${uid}-sleeve)" stroke="#1a1208" stroke-opacity=".24" stroke-width="2"/>
      <g stroke="${p.sleeveDark}" stroke-opacity=".4" stroke-width="2" fill="none">
        <path d="M 128 438 C 122 480 110 524 100 560"/>
        <path d="M 150 438 C 148 482 142 526 136 560"/>
        <path d="M 172 438 C 173 482 172 526 170 560"/>
        <path d="M 194 438 C 199 482 204 526 208 560"/>
        <path d="M 214 438 C 224 482 236 524 244 560"/>
      </g>
      <g stroke="${p.sleeveLight}" stroke-opacity=".19" stroke-width="2.4" fill="none" stroke-linecap="round">
        <path d="M 126 452 C 118 492 108 524 98 548"/>
        <path d="M 168 452 C 166 492 162 526 158 552"/>
        <path d="M 208 452 C 214 490 222 522 230 548"/>
      </g>
      <path d="M 114 392 C 142 406 198 406 228 392 L 234 436 C 200 452 142 452 108 436 Z" fill="url(#${uid}-cuff)" stroke="#1a1208" stroke-opacity=".4" stroke-width="1.8"/>
      <g stroke="${p.sleeveDark}" stroke-opacity=".5" stroke-width="1.6" fill="none">
        <path d="M 124 402 L 119 438"/><path d="M 136 406 L 133 443"/><path d="M 149 408 L 147 446"/>
        <path d="M 163 409 L 163 448"/><path d="M 177 409 L 178 448"/><path d="M 191 408 L 194 446"/>
        <path d="M 204 405 L 209 442"/><path d="M 216 400 L 222 436"/>
      </g>
      <path d="M 110 434 C 144 449 200 449 232 434" fill="none" stroke="${p.stitch}" stroke-opacity=".4" stroke-width="1.4" stroke-dasharray="4 4"/>`;

    return `<svg class="hand-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 560" overflow="visible">
      <defs>
        <linearGradient id="${uid}-skin" gradientUnits="userSpaceOnUse" x1="70" y1="110" x2="270" y2="480">
          <stop offset="0" stop-color="${p.light}"/><stop offset=".38" stop-color="${p.mid}"/><stop offset=".78" stop-color="${p.dark}"/><stop offset="1" stop-color="${p.deep}"/>
        </linearGradient>
        <linearGradient id="${uid}-edge" gradientUnits="userSpaceOnUse" x1="70" y1="110" x2="270" y2="480">
          <stop offset="0" stop-color="${p.light}" stop-opacity=".0"/><stop offset=".5" stop-color="${p.deep}" stop-opacity=".35"/><stop offset="1" stop-color="${p.deep}" stop-opacity=".65"/>
        </linearGradient>
        <linearGradient id="${uid}-sleeve" gradientUnits="userSpaceOnUse" x1="70" y1="400" x2="280" y2="560">
          <stop offset="0" stop-color="${p.sleeveLight}"/><stop offset=".42" stop-color="${p.sleeve}"/><stop offset="1" stop-color="${p.sleeveDark}"/>
        </linearGradient>
        <linearGradient id="${uid}-cuff" gradientUnits="userSpaceOnUse" x1="100" y1="390" x2="240" y2="450">
          <stop offset="0" stop-color="${p.sleeveLight}"/><stop offset=".5" stop-color="${p.sleeve}"/><stop offset="1" stop-color="${p.sleeveDark}"/>
        </linearGradient>
        <radialGradient id="${uid}-palm" cx=".42" cy=".38" r=".65">
          <stop offset="0" stop-color="#ffffff" stop-opacity=".13"/><stop offset=".6" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="${p.deep}" stop-opacity=".42"/>
        </radialGradient>
      </defs>
      <!-- muñeca -->
      <path d="M 124 386 L 218 386 L 216 424 L 126 424 Z" fill="url(#${uid}-skin)" stroke="url(#${uid}-edge)" stroke-width="1.5"/>
      <!-- dedos -->
      ${fingers}
      <!-- palma -->
      <path d="M 122 392 C 106 360 100 326 104 294 C 108 268 128 258 162 258 C 198 258 232 262 242 286 C 252 312 250 352 238 386 C 230 402 208 410 172 410 C 146 410 128 404 122 392 Z" fill="url(#${uid}-skin)" stroke="url(#${uid}-edge)" stroke-width="1.5"/>
      <path d="M 122 392 C 106 360 100 326 104 294 C 108 268 128 258 162 258 C 198 258 232 262 242 286 C 252 312 250 352 238 386 C 230 402 208 410 172 410 C 146 410 128 404 122 392 Z" fill="url(#${uid}-palm)"/>
      <!-- nudillos -->
      <g fill="${p.light}" opacity=".17" filter="url(#f-blur2)">
        <ellipse cx="129" cy="296" rx="11" ry="7"/><ellipse cx="165" cy="290" rx="12" ry="7.5"/>
        <ellipse cx="201" cy="294" rx="11" ry="7"/><ellipse cx="232" cy="308" rx="9" ry="6"/>
      </g>
      <!-- tendones y sombras -->
      <g stroke="${p.deep}" stroke-opacity=".16" stroke-width="3" fill="none" stroke-linecap="round">
        <path d="M 132 318 C 136 344 140 364 148 390"/>
        <path d="M 166 312 C 168 342 170 368 172 394"/>
        <path d="M 200 318 C 198 344 194 366 190 390"/>
        <path d="M 230 330 C 226 350 220 368 212 388"/>
      </g>
      <path d="M 240 300 C 248 330 246 360 234 388" fill="none" stroke="${p.deep}" stroke-opacity=".4" stroke-width="5" stroke-linecap="round"/>
      <path d="M 112 306 C 108 330 110 356 120 382" fill="none" stroke="${p.light}" stroke-opacity=".24" stroke-width="4" stroke-linecap="round"/>
      ${creases}
      <!-- manga -->
      ${sleeve}
    </svg>`;
  }

  const defsInner = defs.replace(/^[\s\S]*?<defs>/, "").replace(/<\/defs>[\s\S]*$/, "");
  function artBodyFor(id, card) {
    const fn = scenes[id];
    return fn ? fn() : genericScene(id, card);
  }
  window.XPArt = {
    defs,
    artFor(id, card) {
      if (!scenes[id] && !card) return "";
      return `<svg class="card-illustration" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${defsInner}</defs>${artBodyFor(id, card)}</svg>`;
    },
    standaloneSVG(id, card) {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 190" preserveAspectRatio="xMidYMid slice"><defs>${defsInner}</defs>${artBodyFor(id, card)}</svg>\n`;
    },
    handSVG
  };
})();
