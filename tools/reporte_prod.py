#!/usr/bin/env python3
"""Lee la base de producción de XP y arma un reporte HTML de partidas.

No hay cuentas de usuario en la app: se usa como usuario la sesión anónima de
Bialet (BIALET_SESSION), consolidando las sesiones que recuperan una misma
partida con el token persistente. El reporte queda en `reporte-prod.html`
(ignorado por git).

Uso:
    python3 tools/reporte_prod.py
    python3 tools/reporte_prod.py --db /ruta/_db.sqlite3
    python3 tools/reporte_prod.py --out otro-reporte.html

Por defecto copia la base de producción por SSH a un temporal y trabaja sobre
esa copia, sin tocar la base viva. Si pasás --db, usa ese archivo en solo
lectura.
"""

import argparse
import html
import json
import shlex
import sqlite3
import subprocess
import sys
import tempfile
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUT = ROOT / "reporte-prod.html"
DEFAULT_SSH = "albo@iz.ar"
DEFAULT_DB = "/srv/izar/sites/xp-albo/data/_db.sqlite3"
LOCAL_TZ = timezone(timedelta(hours=-3))  # America/Argentina/Buenos_Aires

MODE_LABEL = {
    "facil": "Principiante",
    "casual": "Normal",
    "experto": "Experto",
}

# Logs que escribe el sistema al crear la partida, antes de cualquier acción
# del jugador. Todo lo demás es una acción humana (elegir, jugar, tirar...).
SETUP_LOG_PREFIXES = (
    "Comienza la expedición",
    "Emboscada al entrar",
    "Tres cartas en la mesa",
    "Emboscadas simultáneas en la mesa",
)

ACTIVITY_LABEL = {
    "creada": "Solo creada",
    "accion": "Con alguna acción",
    "progreso": "Turno 2+ o misión resuelta",
}


def parse_utc(raw):
    if not raw:
        return None
    try:
        dt = datetime.fromisoformat(str(raw).replace("Z", "+00:00"))
    except ValueError:
        return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt


def fmt_local(dt, with_time=True):
    if dt is None:
        return "—"
    loc = dt.astimezone(LOCAL_TZ)
    return loc.strftime("%d/%m/%Y %H:%M" if with_time else "%d/%m/%Y")


def load_source(db_path, ssh_host, ssh_db):
    """Devuelve (conexión, descripción de la fuente, fecha de captura)."""
    captured = datetime.now(timezone.utc)
    tmpdir = None
    if db_path:
        p = Path(db_path).expanduser().resolve()
        if not p.exists():
            raise SystemExit(f"No existe la base: {p}")
        conn = sqlite3.connect(f"file:{p}?mode=ro", uri=True)
        desc = f"archivo local {p.name}"
    else:
        cmd = ["ssh", ssh_host, f"sudo cat {shlex.quote(ssh_db)}"]
        res = subprocess.run(cmd, check=True, stdout=subprocess.PIPE)
        data = res.stdout
        if not data.startswith(b"SQLite format 3"):
            raise SystemExit("La copia remota no parece una base SQLite válida.")
        tmpdir = tempfile.TemporaryDirectory(prefix="xp-prod-")
        tmp = Path(tmpdir.name) / "prod.sqlite3"
        tmp.write_bytes(data)
        conn = sqlite3.connect(f"file:{tmp}?mode=ro", uri=True)
        desc = f"{ssh_host}:{ssh_db}"
    conn.row_factory = sqlite3.Row
    return conn, desc, captured, tmpdir


def load_data(conn):
    tables = {r[0] for r in conn.execute(
        "SELECT name FROM sqlite_master WHERE type='table'"
    )}
    if "games" not in tables:
        raise SystemExit("La base no tiene la tabla games.")

    games = [dict(r) for r in conn.execute("SELECT * FROM games ORDER BY id")]

    logs = defaultdict(list)
    for r in conn.execute(
        "SELECT gameId, text, createdAt FROM game_log ORDER BY gameId, id"
    ):
        logs[r["gameId"]].append({
            "text": r["text"],
            "createdAt": parse_utc(r["createdAt"]),
        })

    sessions = defaultdict(dict)
    if "BIALET_SESSION" in tables:
        for r in conn.execute("SELECT id, key, val, updatedAt FROM BIALET_SESSION"):
            sessions[r["id"]][r["key"]] = {
                "val": r["val"],
                "updatedAt": parse_utc(r["updatedAt"]),
            }

    games_by_id = {g["id"]: g for g in games}
    game_sessions = defaultdict(list)
    sessions_with_deleted_game = 0
    for sid, data in sessions.items():
        if "gameId" not in data:
            continue
        raw = data["gameId"]["val"]
        try:
            gid = int(raw)
        except (TypeError, ValueError):
            continue
        if gid in games_by_id:
            game_sessions[gid].append(sid)
        else:
            sessions_with_deleted_game += 1

    # Enriquecer cada partida y construir el registro de "usuario" anónimo.
    records = []
    for idx, g in enumerate(sorted(games, key=lambda x: (x.get("createdAt") or "", x["id"])), 1):
        glogs = logs.get(g["id"], [])
        action_logs = [
            l for l in glogs
            if not any(l["text"].startswith(p) for p in SETUP_LOG_PREFIXES)
        ]
        turno = int(g.get("turno") or 0)
        jugadas = int(g.get("jugadas") or 0)
        resueltas = int(g.get("resueltas") or 0)
        has_action = bool(action_logs) or turno > 1 or jugadas > 0 or resueltas > 0
        progressed = turno > 1 or resueltas > 0
        if progressed:
            activity = "progreso"
        elif has_action:
            activity = "accion"
        else:
            activity = "creada"

        status = (g.get("status") or "").strip()
        if status == "victoria":
            outcome = "victoria"
        elif status == "derrota":
            outcome = "derrota"
        else:
            outcome = "curso"

        created_utc = parse_utc(g.get("createdAt"))
        created_loc = created_utc.astimezone(LOCAL_TZ) if created_utc else None
        log_times = [l["createdAt"] for l in glogs if l["createdAt"]]
        duration = None
        if len(log_times) >= 2:
            duration = int((max(log_times) - min(log_times)).total_seconds())

        sids = sorted(game_sessions.get(g["id"], []))
        records.append({
            "id": g["id"],
            "alias": f"U-{idx:03d}",
            "mode": g.get("modo") or "normal",
            "mode_label": MODE_LABEL.get(g.get("modo") or "normal", g.get("modo") or "normal"),
            "turno": turno,
            "energia": int(g.get("energia") or 0),
            "escudo": int(g.get("escudo") or 0),
            "pistas": int(g.get("pistas") or 0),
            "jugadas": jugadas,
            "resueltas": resueltas,
            "status": status,
            "resultado": g.get("resultado"),
            "outcome": outcome,
            "activity": activity,
            "has_action": has_action,
            "progressed": progressed,
            "created_utc": created_utc,
            "created_local": created_loc,
            "created_raw": g.get("createdAt"),
            "duration": duration,
            "logs": glogs,
            "action_logs": action_logs,
            "sessions": sids,
            "n_sessions": len(sids),
        })

    # Detectar el pico anómalo: >=5 partidas con menos de 2 minutos entre una y
    # otra. No excluye nada del total; sólo lo señala en el reporte.
    burst_ids = set()
    runs = []
    current = []
    for r in records:
        if current:
            prev = current[-1]["created_utc"]
            cur = r["created_utc"]
            if prev and cur and (cur - prev).total_seconds() <= 120:
                current.append(r)
                continue
            if len(current) >= 5:
                runs.append(current)
            current = []
        current.append(r)
    if len(current) >= 5:
        runs.append(current)
    if runs:
        biggest = max(runs, key=lambda run: len(run))
        burst_ids = {r["id"] for r in biggest}
        burst = {
            "count": len(biggest),
            "first": biggest[0],
            "last": biggest[-1],
            "seconds": int((biggest[-1]["created_utc"] - biggest[0]["created_utc"]).total_seconds()),
            "with_action": sum(1 for r in biggest if r["has_action"]),
            "progressed": sum(1 for r in biggest if r["progressed"]),
        }
    else:
        burst = None

    sessions_with_existing = sum(len(v) for v in game_sessions.values())
    total_sessions = len(sessions)
    active_sessions = {
        sid for sids in game_sessions.values() for sid in sids
    }
    stats = {
        "total_games": len(records),
        "total_sessions": total_sessions,
        "sessions_with_game": sessions_with_existing,
        "sessions_with_game_unique": len(active_sessions),
        "visitors_no_game": total_sessions - len(active_sessions),
        "sessions_with_deleted_game": sessions_with_deleted_game,
        "games_with_session": sum(1 for r in records if r["n_sessions"] > 0),
        "multi_session_games": [r for r in records if r["n_sessions"] > 1],
        "burst": burst,
        "burst_ids": burst_ids,
        "non_burst": [r for r in records if r["id"] not in burst_ids],
    }
    return records, stats


def aggregate(records, stats):
    c = {}
    c["activity"] = Counter(r["activity"] for r in records)
    c["outcome_all"] = Counter(r["outcome"] for r in records)
    c["outcome_played"] = Counter(r["outcome"] for r in records if r["has_action"])
    c["outcome_progressed"] = Counter(r["outcome"] for r in records if r["progressed"])
    c["turns_all"] = Counter(r["turno"] for r in records)
    c["turns_played"] = Counter(r["turno"] for r in records if r["has_action"])
    c["turns_progressed"] = Counter(r["turno"] for r in records if r["progressed"])
    c["mode_all"] = Counter(r["mode_label"] for r in records)
    c["mode_activity"] = Counter(
        r["mode_label"] for r in records if r["has_action"]
    )
    c["mode_progress"] = Counter(
        r["mode_label"] for r in records if r["progressed"]
    )
    c["mode_outcome"] = Counter(
        (r["mode_label"], r["outcome"]) for r in records if r["outcome"] != "curso"
    )
    c["turns_outcome"] = Counter(
        (r["outcome"], r["turno"]) for r in records if r["outcome"] != "curso"
    )

    # Partidas por usuario rastreable: cada partida es un usuario anónimo y las
    # sesiones que recuperan la misma partida se consolidan en una sola fila.
    c["users_games"] = Counter({1: len(records)}) if records else Counter()

    by_day = defaultdict(lambda: {"games": 0, "action": 0, "progress": 0})
    for r in records:
        day = r["created_local"].strftime("%Y-%m-%d") if r["created_local"] else "?"
        by_day[day]["games"] += 1
        if r["has_action"]:
            by_day[day]["action"] += 1
        if r["progressed"]:
            by_day[day]["progress"] += 1
    c["by_day"] = dict(sorted(by_day.items()))

    c["finished"] = [r for r in records if r["outcome"] != "curso"]
    c["played"] = [r for r in records if r["has_action"]]
    c["progressed"] = [r for r in records if r["progressed"]]
    return c


# ---------------------------------------------------------------------------
# Render HTML
# ---------------------------------------------------------------------------

CSS = """
@font-face { font-family: 'Archivo'; src: url('css/fonts/archivo-latin.woff2') format('woff2'); font-weight: 100 900; font-display: swap; }
@font-face { font-family: 'Source Sans 3'; src: url('css/fonts/source-sans-3-latin.woff2') format('woff2'); font-weight: 200 900; font-display: swap; }
:root {
  --abyss:#071A2E; --deep:#0B2239; --navy:#14547F; --cyan:#33BBCC;
  --gold:#F2B33D; --gold-soft:#F5DA8C; --coral:#E06550; --green:#12A05F;
  --turquoise:#0FA8A2; --paper:#F4F1EA; --paper-soft:#D9D5CC; --muted:#8FA6B3;
  --line:rgba(244,241,234,.16); --line-strong:rgba(244,241,234,.34);
  --font-display:"Archivo", system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-body:"Source Sans 3", system-ui, -apple-system, "Segoe UI", sans-serif;
}
* { box-sizing:border-box; }
body {
  margin:0; padding:0 0 4rem; color:var(--paper); font-family:var(--font-body);
  line-height:1.5; font-size:16px;
  background:
    radial-gradient(120% 80% at 50% -10%, rgba(51,187,204,.14), transparent 60%),
    linear-gradient(180deg,#0a2136,#061525 60%,#05111d);
}
.wrap { width:min(1240px, 100% - 2rem); margin:0 auto; }
header { padding:2.2rem 0 1.4rem; border-bottom:1px solid var(--line); }
.eyebrow { margin:0; color:var(--gold-soft); font-size:.72rem; font-weight:800;
  letter-spacing:.2em; text-transform:uppercase; font-family:var(--font-display); }
h1 { margin:.35rem 0 .5rem; font-size:clamp(1.8rem,4vw,2.7rem); line-height:1.05;
  font-family:var(--font-display); font-weight:900; }
h2 { margin:0; font-size:1.05rem; letter-spacing:.06em; text-transform:uppercase;
  font-family:var(--font-display); font-weight:800; }
h3 { margin:.7rem 0 .4rem; font-size:.95rem; font-family:var(--font-display); }
.lead { margin:0; max-width:78ch; color:var(--paper-soft); }
.meta { display:flex; flex-wrap:wrap; gap:.5rem; margin-top:1rem; }
.pill { border:1px solid var(--line-strong); border-radius:999px; padding:.3rem .75rem;
  color:var(--muted); font-size:.68rem; font-weight:700; letter-spacing:.08em;
  text-transform:uppercase; font-family:var(--font-display); }
.summary { display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr));
  gap:.8rem; margin:1.6rem 0 .4rem; }
.stat { border:1px solid var(--line); border-radius:6px; padding:.95rem 1rem;
  background:linear-gradient(180deg,rgba(11,34,57,.74),rgba(7,26,46,.55)); }
.stat b { display:block; font-size:2rem; line-height:1.05; font-weight:800;
  font-variant-numeric:tabular-nums; font-family:var(--font-display); }
.stat span { color:var(--muted); font-size:.68rem; font-weight:700;
  letter-spacing:.1em; text-transform:uppercase; font-family:var(--font-display); }
.stat small { display:block; color:var(--paper-soft); font-size:.8rem; margin-top:.35rem; }
.stat.gold b { color:var(--gold); }
.stat.cyan b { color:var(--cyan); }
.stat.coral b { color:var(--coral); }
.stat.green b { color:var(--green); }
.block { margin-top:2.4rem; }
.block-head { display:flex; align-items:baseline; justify-content:space-between;
  gap:1rem; flex-wrap:wrap; border-bottom:1px solid var(--line);
  padding-bottom:.45rem; margin-bottom:.9rem; }
.block-head p { margin:0; color:var(--muted); font-size:.82rem; max-width:78ch; }
.grid2 { display:grid; grid-template-columns:repeat(auto-fit,minmax(330px,1fr)); gap:1rem; }
.panel { border:1px solid var(--line); border-radius:6px; padding:1rem 1.1rem;
  background:rgba(11,34,57,.45); }
.panel p { margin:.35rem 0 0; color:var(--paper-soft); font-size:.86rem; }
.notes { display:grid; gap:.65rem; margin-top:.4rem; }
.note { margin:0; border-left:3px solid var(--gold); padding:.6rem .9rem;
  background:rgba(242,179,61,.06); border-radius:0 6px 6px 0; font-size:.88rem; }
.note strong { color:var(--gold-soft); font-family:var(--font-display); }
.note.cyan { border-color:var(--cyan); background:rgba(51,187,204,.06); }
.note.cyan strong { color:var(--cyan); }
.note.coral { border-color:var(--coral); background:rgba(224,101,80,.06); }
.note.coral strong { color:var(--coral); }
.dist { display:grid; gap:.5rem; }
.dist-row { display:grid; grid-template-columns:148px 1fr 86px; gap:.65rem;
  align-items:center; font-size:.84rem; }
.dist-label { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.dist-bar { position:relative; height:11px; border-radius:999px;
  background:rgba(244,241,234,.08); overflow:hidden; }
.dist-bar span { position:absolute; inset:0 auto 0 0; border-radius:999px;
  background:linear-gradient(90deg,var(--cyan),var(--turquoise)); opacity:.78; }
.dist-bar.gold span { background:linear-gradient(90deg,var(--gold),var(--gold-soft)); }
.dist-bar.coral span { background:linear-gradient(90deg,var(--coral),#f0beb4); }
.dist-bar.green span { background:linear-gradient(90deg,var(--green),#6ad3a4); }
.dist-row b { text-align:right; font-variant-numeric:tabular-nums;
  font-family:var(--font-display); white-space:nowrap; }
.funnel { display:grid; gap:.5rem; margin-top:.4rem; }
.funnel-row { display:grid; grid-template-columns:42px 1fr 54px; gap:.6rem;
  align-items:center; font-size:.84rem; }
.funnel-step { color:var(--muted); font-family:var(--font-display); font-weight:800;
  text-align:right; }
.funnel-bar { height:24px; border-radius:3px; background:rgba(244,241,234,.08);
  overflow:hidden; }
.funnel-bar span { display:block; height:100%; border-radius:3px;
  background:linear-gradient(90deg,rgba(51,187,204,.75),rgba(15,168,162,.45)); }
.funnel-row b { text-align:right; font-variant-numeric:tabular-nums;
  font-family:var(--font-display); }
.timeline { display:grid; gap:.45rem; }
.tl-row { display:grid; grid-template-columns:110px 1fr 120px; gap:.65rem;
  align-items:center; font-size:.82rem; }
.tl-bars { display:flex; align-items:center; gap:4px; height:20px; }
.tl-total { height:20px; border-radius:2px; background:rgba(51,187,204,.22);
  display:flex; align-items:center; }
.tl-total i { display:block; height:100%; border-radius:2px;
  background:linear-gradient(90deg,var(--cyan),var(--turquoise)); }
.tl-extra { font-size:.72rem; color:var(--muted); }
.table-wrap { overflow-x:auto; border:1px solid var(--line); border-radius:6px; }
table { width:100%; border-collapse:collapse; min-width:760px; }
th, td { padding:.55rem .7rem; text-align:left; border-bottom:1px solid var(--line);
  font-size:.83rem; vertical-align:middle; }
thead th { color:var(--muted); font-size:.65rem; letter-spacing:.1em;
  text-transform:uppercase; font-weight:800; background:rgba(7,26,46,.72);
  font-family:var(--font-display); position:sticky; top:0; }
tbody tr:last-child td { border-bottom:0; }
tbody tr:hover { background:rgba(51,187,204,.05); }
.num { text-align:right; font-variant-numeric:tabular-nums; white-space:nowrap; }
.sub { display:block; color:var(--muted); font-size:.72rem; font-weight:400; }
.badge { display:inline-block; border-radius:2px; padding:.12rem .45rem;
  font-size:.68rem; font-weight:800; letter-spacing:.05em; text-transform:uppercase;
  font-family:var(--font-display); border:1px solid var(--line-strong); }
.badge.victoria { color:var(--green); border-color:rgba(18,160,95,.6);
  background:rgba(18,160,95,.12); }
.badge.derrota { color:var(--coral); border-color:rgba(224,101,80,.6);
  background:rgba(224,101,80,.12); }
.badge.curso { color:var(--cyan); border-color:rgba(51,187,204,.5);
  background:rgba(51,187,204,.09); }
.badge.creada { color:var(--muted); }
.badge.accion { color:var(--gold-soft); border-color:rgba(242,179,61,.55);
  background:rgba(242,179,61,.09); }
.badge.progreso { color:var(--green); border-color:rgba(18,160,95,.6);
  background:rgba(18,160,95,.1); }
.filters { display:flex; flex-wrap:wrap; gap:.45rem; margin-bottom:.7rem; }
.filters button { font-family:var(--font-display); font-weight:700; font-size:.76rem;
  letter-spacing:.04em; color:var(--paper-soft); background:rgba(11,34,57,.7);
  border:1px solid var(--line-strong); border-radius:3px; padding:.38rem .75rem;
  cursor:pointer; }
.filters button:hover { border-color:var(--cyan); color:var(--cyan); }
.filters button.active { background:rgba(51,187,204,.16); color:var(--cyan);
  border-color:var(--cyan); }
.hidden { display:none; }
.small { font-size:.78rem; color:var(--muted); }
code { font-family:ui-monospace, SFMono-Regular, Menlo, monospace; font-size:.82em;
  background:rgba(7,26,46,.65); border:1px solid var(--line); border-radius:3px;
  padding:.08rem .32rem; color:var(--cyan); }
footer { margin-top:2.5rem; padding-top:1rem; border-top:1px solid var(--line);
  color:var(--muted); font-size:.76rem; }
footer p { margin:.2rem 0; }
@media (max-width:720px) {
  .block-head { flex-direction:column; align-items:flex-start; }
  .dist-row { grid-template-columns:120px 1fr 76px; }
  .tl-row { grid-template-columns:92px 1fr; }
  .tl-extra { display:none; }
  table { min-width:760px; }
}
@media print {
  body { background:#fff; color:#111; }
  .filters { display:none; }
  .hidden { display:table-row !important; }
  .panel, .stat, .table-wrap { background:#fff; border-color:#bbb; }
  .note { background:#f7f7f7; }
}
"""

JS = """
(function () {
  var buttons = document.querySelectorAll('.filters button');
  var rows = document.querySelectorAll('tbody[data-filter-rows] tr');
  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      buttons.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var filter = btn.getAttribute('data-filter');
      var shown = 0;
      rows.forEach(function (row) {
        var ok = filter === 'all' || (row.getAttribute('data-tags') || '').split(' ').indexOf(filter) !== -1;
        row.classList.toggle('hidden', !ok);
        if (ok) shown += 1;
      });
      var counter = document.getElementById('filter-count');
      if (counter) counter.textContent = shown + ' partidas visibles';
    });
  });
})();
"""


def esc(value):
    return html.escape("" if value is None else str(value), quote=True)


def pct(part, total):
    if not total:
        return "0%"
    return f"{(part / total * 100):.1f}%".replace(".0%", "%")


def bar_rows(counter, total=None, order=None, classes=None, labels=None):
    items = list(counter.items())
    if order:
        items = [(k, counter.get(k, 0)) for k in order]
    else:
        items.sort(key=lambda kv: (-kv[1], str(kv[0])))
    if total is None:
        total = sum(v for _, v in items) or 1
    rows = []
    for key, value in items:
        label = labels.get(key, str(key)) if labels else str(key)
        cls = classes.get(key, "") if classes else ""
        width = 0 if not total else max(0, min(100, value / total * 100))
        rows.append(
            f'<div class="dist-row"><span class="dist-label" title="{esc(label)}">{esc(label)}</span>'
            f'<div class="dist-bar {cls}"><span style="width:{width:.1f}%"></span></div>'
            f'<b>{value} <span class="small">({pct(value, total)})</span></b></div>'
        )
    return "".join(rows)


def build_html(records, stats, agg, source_desc, captured_utc):
    total = len(records)
    n_action = sum(1 for r in records if r["has_action"])
    n_progress = sum(1 for r in records if r["progressed"])
    n_created = stats.get("total_games", total) - n_action
    finished = agg["finished"]
    wins = [r for r in records if r["outcome"] == "victoria"]
    losses = [r for r in records if r["outcome"] == "derrota"]
    burst = stats["burst"]
    non_burst = stats["non_burst"]
    nb_action = sum(1 for r in non_burst if r["has_action"])
    nb_progress = sum(1 for r in non_burst if r["progressed"])

    min_dt = min((r["created_utc"] for r in records if r["created_utc"]), default=None)
    max_dt = max((r["created_utc"] for r in records if r["created_utc"]), default=None)

    # --- tarjetas resumen ---
    cards = [
        ("cyan", sum(1 for r in records if r["n_sessions"] > 0), "Usuarios anónimos con partida",
         f"{stats['sessions_with_game']} sesiones de navegador · {len(stats['multi_session_games'])} partidas recuperadas en varias sesiones"),
        ("gold", n_action, "Jugaron al menos una acción",
         f"{pct(n_action, total)} de las {total} partidas · {n_created} sólo se crearon"),
        ("green", n_progress, "Avanzaron turno o resolvieron una misión",
         f"{pct(n_progress, total)} de las partidas"),
        ("green", len(wins), "Victorias",
         f"Turno {wins[0]['turno']} · modo {wins[0]['mode_label']}" if wins else "Sin victorias"),
        ("coral", len(losses), "Derrotas",
         f"Turno {losses[0]['turno']} · modo {losses[0]['mode_label']}" if losses else "Sin derrotas"),
        ("", agg["outcome_all"].get("curso", 0), "Partidas en curso / sin terminar",
         f"{agg['outcome_played'].get('curso', 0)} de las {n_action} con actividad siguen activas"),
    ]
    cards_html = "".join(
        f'<div class="stat {cls}"><b>{value}</b><span>{esc(title)}</span>'
        f'<small>{esc(sub)}</small></div>'
        for cls, value, title, sub in cards
    )

    # --- notas ---
    finished_bits = []
    for r in sorted(finished, key=lambda x: x["created_local"]):
        finished_bits.append(
            f"{r['alias']} (partida #{r['id']}): "
            f"{'victoria' if r['outcome'] == 'victoria' else 'derrota'} en turno {r['turno']} "
            f"({r['mode_label']})"
        )
    notes_html = f"""
      <p class="note cyan"><strong>Qué se considera “usuario”.</strong>
      XP no tiene cuentas ni login. La única identidad disponible es la sesión anónima de Bialet
      (<code>BIALET_SESSION.id</code>); las sesiones que recuperan la misma partida se agrupan como un
      solo usuario/partida. Hay {stats['total_sessions']} sesiones registradas:
      {stats['sessions_with_game_unique']} llegaron a una partida ({stats['sessions_with_game']} filas de sesión por
      recuperaciones) y {stats['visitors_no_game']} no iniciaron ninguna.
      Como cada sesión guarda sólo el último <code>gameId</code>, no se pueden reconstruir partidas
      anteriores de un mismo navegador: cada usuario rastreable tiene exactamente 1 partida registrada.</p>
      <p class="note"><strong>Qué cuenta como victoria o derrota.</strong>
      Sólo <code>status = 'victoria'</code> o <code>'derrota'</code> cierra la expedición. El campo
      <code>resultado</code> es el de la última prueba resuelta y no el resultado final: por ejemplo,
      la partida #165 figura <code>activa</code> con <code>resultado = 'ganada'</code> porque superó
      una misión, no porque haya ganado la partida. Terminadas: {esc('; '.join(finished_bits) or 'ninguna')}.</p>
      """
    if burst:
        b = burst
        notes_html += f"""
      <p class="note coral"><strong>Pico compatible con pruebas automatizadas.</strong>
      Del {fmt_local(b['first']['created_utc'])} al {fmt_local(b['last']['created_utc'])}
      (hora Argentina) se crearon {b['count']} partidas en {b['seconds']} segundos
      (ids #{b['first']['id']}–#{b['last']['id']}). De esas, {b['with_action']} tuvieron
      una acción inicial y {b['progressed']} avanzaron de turno o resolvieron una misión.
      Descontando ese pico quedan {len(non_burst)} partidas: {nb_action} con actividad y
      {nb_progress} con progreso real.</p>
        """
    else:
        notes_html += ""

    # --- distribución usuarios / actividad ---
    user_dist = "".join(
        f'<div class="dist-row"><span class="dist-label">{k} partida{"s" if k != 1 else ""}</span>'
        f'<div class="dist-bar gold"><span style="width:{value / total * 100 if total else 0:.1f}%"></span></div>'
        f'<b>{value} <span class="small">({pct(value, total)})</span></b></div>'
        for k, value in sorted(agg["users_games"].items())
    )

    funnel_steps = [
        ("Sesiones", stats["total_sessions"], "registros en BIALET_SESSION"),
        ("Con partida", total, f"{pct(total, stats['total_sessions'])} del total"),
        ("Alguna acción", n_action, f"{pct(n_action, total)} de las partidas"),
        ("Progreso", n_progress, f"{pct(n_progress, total)} de las partidas"),
        ("Terminadas", len(finished), f"{len(wins)} victoria · {len(losses)} derrota"),
    ]
    funnel_html = []
    max_funnel = max(v for _, v, _ in funnel_steps) or 1
    for i, (name, value, sub) in enumerate(funnel_steps, 1):
        funnel_html.append(
            f'<div class="funnel-row"><span class="funnel-step">{i}</span>'
            f'<div><div class="funnel-bar"><span style="width:{value / max_funnel * 100:.1f}%"></span></div>'
            f'<span class="small">{esc(name)} · {esc(sub)}</span></div>'
            f'<b>{value}</b></div>'
        )
    funnel_html = "".join(funnel_html)

    # --- resultados ---
    outcome_labels = {"curso": "En curso / sin terminar", "victoria": "Victoria", "derrota": "Derrota"}
    outcome_classes = {"curso": "", "victoria": "green", "derrota": "coral"}
    outcome_all_html = bar_rows(
        agg["outcome_all"], total, order=["curso", "victoria", "derrota"],
        classes=outcome_classes, labels=outcome_labels,
    )
    played_total = sum(agg["outcome_played"].values()) or 1
    outcome_played_html = bar_rows(
        agg["outcome_played"], played_total, order=["curso", "victoria", "derrota"],
        classes=outcome_classes, labels=outcome_labels,
    )
    progress_total = sum(agg["outcome_progressed"].values()) or 1
    outcome_progress_html = bar_rows(
        agg["outcome_progressed"], progress_total, order=["curso", "victoria", "derrota"],
        classes=outcome_classes, labels=outcome_labels,
    )
    turns_all_html = bar_rows(
        agg["turns_all"], total,
        labels={k: f"Turno {k}" for k in agg["turns_all"]},
        classes={k: "gold" for k in agg["turns_all"]},
    )
    turns_prog_html = bar_rows(
        agg["turns_progressed"], n_progress or 1,
        labels={k: f"Turno {k}" for k in agg["turns_progressed"]},
        classes={k: "gold" for k in agg["turns_progressed"]},
    )

    # --- tabla terminadas ---
    if finished:
        fin_rows = []
        for r in sorted(finished, key=lambda x: x["created_local"]):
            badge_cls = "victoria" if r["outcome"] == "victoria" else "derrota"
            fin_rows.append(
                f'<tr><td>{esc(r["alias"])}</td><td>#{r["id"]}</td>'
                f'<td>{esc(r["mode_label"])}</td>'
                f'<td><span class="badge {badge_cls}">{esc(outcome_labels[r["outcome"]])}</span></td>'
                f'<td class="num">Turno {r["turno"]}</td>'
                f'<td class="num">{r["pistas"]} pistas</td>'
                f'<td>{esc(fmt_local(r["created_utc"]))}</td></tr>'
            )
        finished_table = f"""
        <div class="table-wrap">
          <table>
            <thead><tr><th>Usuario</th><th>Partida</th><th>Modo</th><th>Resultado final</th>
            <th class="num">Turno</th><th class="num">Pistas</th><th>Inicio (hora local)</th></tr></thead>
            <tbody>{''.join(fin_rows)}</tbody>
          </table>
        </div>"""
    else:
        finished_table = '<p class="small">No hay partidas terminadas.</p>'

    # --- por modo ---
    mode_order = ["Normal", "Experto", "Principiante"]
    mode_rows = []
    for m in mode_order:
        n = agg["mode_all"].get(m, 0)
        if not n:
            continue
        a = sum(1 for r in records if r["mode_label"] == m and r["has_action"])
        p = sum(1 for r in records if r["mode_label"] == m and r["progressed"])
        w = sum(1 for r in records if r["mode_label"] == m and r["outcome"] == "victoria")
        l = sum(1 for r in records if r["mode_label"] == m and r["outcome"] == "derrota")
        mode_rows.append(
            f'<tr><td><strong>{esc(m)}</strong></td><td class="num">{n}</td>'
            f'<td class="num">{a} <span class="sub">{pct(a, n)}</span></td>'
            f'<td class="num">{p} <span class="sub">{pct(p, n)}</span></td>'
            f'<td class="num">{w}</td><td class="num">{l}</td></tr>'
        )
    mode_table = f"""
    <div class="table-wrap">
      <table style="min-width:520px">
        <thead><tr><th>Modo</th><th class="num">Partidas</th><th class="num">Con acción</th>
        <th class="num">Con progreso</th><th class="num">Victorias</th><th class="num">Derrotas</th></tr></thead>
        <tbody>{''.join(mode_rows)}</tbody>
      </table>
    </div>"""

    # --- línea de tiempo ---
    days = agg["by_day"]
    max_day = max((d["games"] for d in days.values()), default=1)
    tl_rows = []
    for day, d in days.items():
        try:
            label = datetime.strptime(day, "%Y-%m-%d").strftime("%d/%m/%Y")
        except ValueError:
            label = day
        width = d["games"] / max_day * 100
        tl_rows.append(
            f'<div class="tl-row"><span>{label}</span>'
            f'<div class="tl-bars"><div class="tl-total" style="width:{width:.1f}%">'
            f'<i style="width:100%"></i></div></div>'
            f'<span class="tl-extra">{d["games"]} partidas · {d["action"]} con acción · {d["progress"]} con progreso</span></div>'
        )
    timeline_html = "".join(tl_rows)

    # --- tabla detalle ---
    detail_rows = []
    for r in sorted(records, key=lambda x: x["id"], reverse=True):
        badge_cls = r["outcome"]
        outcome_txt = outcome_labels[r["outcome"]]
        result_sub = ""
        if r["resultado"]:
            result_sub = f'<span class="sub">última prueba: {esc(r["resultado"])}</span>'
        act_badge = {
            "creada": "creada",
            "accion": "accion",
            "progreso": "progreso",
        }[r["activity"]]
        sess_txt = ""
        if r["sessions"]:
            short = r["sessions"][0][:10]
            extra = f' <span class="sub">+{len(r["sessions"]) - 1} sesiones</span>' if len(r["sessions"]) > 1 else ""
            sess_txt = f'<code>{esc(short)}</code>{extra}'
        else:
            sess_txt = '<span class="small">sin sesión mapeada</span>'
        tags = []
        if r["has_action"]:
            tags.append("action")
        if r["progressed"]:
            tags.append("progress")
        if r["outcome"] != "curso":
            tags.append("finished")
            tags.append(r["outcome"])
        if r["id"] in stats["burst_ids"]:
            tags.append("burst")
        detail_rows.append(
            f'<tr data-tags="{" ".join(tags)}">'
            f'<td><strong>{esc(r["alias"])}</strong></td>'
            f'<td>#{r["id"]}'
            f'{" <span class=\'small\'>· pico</span>" if r["id"] in stats["burst_ids"] else ""}</td>'
            f'<td>{sess_txt}</td>'
            f'<td>{esc(fmt_local(r["created_utc"]))}</td>'
            f'<td>{esc(r["mode_label"])}</td>'
            f'<td><span class="badge {badge_cls}">{esc(outcome_txt)}</span>{result_sub}</td>'
            f'<td class="num">{r["turno"]}</td>'
            f'<td><span class="badge {act_badge}">{esc(ACTIVITY_LABEL[r["activity"]])}</span></td>'
            f'<td class="num">{r["pistas"]}</td>'
            f'<td class="num">{r["resueltas"]}</td>'
            f'<td class="num">{len(r["action_logs"])}</td>'
            f'</tr>'
        )
    detail_table = f"""
    <div class="filters" role="group" aria-label="Filtrar partidas">
      <button type="button" class="active" data-filter="all">Todas ({total})</button>
      <button type="button" data-filter="action">Con actividad ({n_action})</button>
      <button type="button" data-filter="progress">Con progreso ({n_progress})</button>
      <button type="button" data-filter="finished">Terminadas ({len(finished)})</button>
      <button type="button" data-filter="victoria">Victorias ({len(wins)})</button>
      <button type="button" data-filter="derrota">Derrotas ({len(losses)})</button>
      <button type="button" data-filter="burst">Pico de pruebas ({len(stats['burst_ids'])})</button>
      <span id="filter-count" class="small" style="align-self:center;margin-left:auto">{total} partidas visibles</span>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr>
          <th>Usuario</th><th>Partida</th><th>Sesión (prefijo)</th><th>Inicio local</th>
          <th>Modo</th><th>Resultado final</th><th class="num">Turno</th>
          <th>Actividad</th><th class="num">Pistas</th><th class="num">Misiones resueltas</th>
          <th class="num">Acciones</th>
        </tr></thead>
        <tbody data-filter-rows>{''.join(detail_rows)}</tbody>
      </table>
    </div>"""

    range_txt = f"{fmt_local(min_dt)} — {fmt_local(max_dt)}"
    captured_txt = fmt_local(captured_utc)
    generated_txt = fmt_local(datetime.now(timezone.utc))

    return f"""<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Partidas en producción · XP</title>
<style>{CSS}</style>
</head>
<body>
<div class="wrap">
  <header>
    <p class="eyebrow">Reporte de producción · Base SQLite</p>
    <h1>XP · Partidas en producción</h1>
    <p class="lead">
      Estadísticas de usuarios anónimos, partidas jugadas, resultados y turno alcanzado,
      calculadas sobre una copia de la base de producción (sin modificar la base viva).
    </p>
    <div class="meta">
      <span class="pill">Fuente: {esc(source_desc)}</span>
      <span class="pill">Últimas partidas: {esc(range_txt)} (hora Argentina)</span>
      <span class="pill">Captura: {esc(captured_txt)}</span>
      <span class="pill">{total} partidas · {stats['total_sessions']} sesiones</span>
    </div>
  </header>

  <section class="summary" aria-label="Resumen">
    {cards_html}
  </section>

  <section class="block">
    <div class="block-head">
      <h2>Lectura clave y metodología</h2>
      <p>Lo que los datos permiten afirmar y sus límites.</p>
    </div>
    <div class="notes">{notes_html}</div>
  </section>

  <section class="block">
    <div class="block-head">
      <h2>Usuarios y partidas</h2>
      <p>Bialet no guarda cuentas: “usuario” es una sesión anónima consolidada por partida.</p>
    </div>
    <div class="grid2">
      <div class="panel">
        <h3>Partidas por usuario rastreable</h3>
        <div class="dist">{user_dist}</div>
        <p>Los {total} usuarios registrados tienen 1 partida cada uno. Como la sesión guarda un solo
        <code>gameId</code>, no se pueden ver partidas anteriores de un mismo navegador.</p>
      </div>
      <div class="panel">
        <h3>Embudo de participación</h3>
        <div class="funnel">{funnel_html}</div>
        <p>{n_created} de {total} partidas se crearon sin ninguna acción posterior. Las sesiones con
        actividad son {n_action}, las que progresaron son {n_progress} y las terminadas son {len(finished)}.</p>
      </div>
    </div>
  </section>

  <section class="block">
    <div class="block-head">
      <h2>Resultados y turnos</h2>
      <p>Sólo victoria/derrota de la expedición cuentan como resultado final; el resto queda en curso.</p>
    </div>
    <div class="grid2">
      <div class="panel">
        <h3>Todas las partidas ({total})</h3>
        <div class="dist">{outcome_all_html}</div>
        <h3>Con al menos una acción ({n_action})</h3>
        <div class="dist">{outcome_played_html}</div>
        <h3>Con progreso real ({n_progress})</h3>
        <div class="dist">{outcome_progress_html}</div>
      </div>
      <div class="panel">
        <h3>Partidas por turno alcanzado</h3>
        <div class="dist">{turns_all_html}</div>
        <h3>Sólo con progreso ({n_progress})</h3>
        <div class="dist">{turns_prog_html}</div>
        <h3>Partidas terminadas</h3>
        {finished_table}
      </div>
    </div>
    <div class="grid2" style="margin-top:1rem">
      <div class="panel">
        <h3>Actividad por modo</h3>
        {mode_table}
      </div>
      <div class="panel">
        <h3>Partidas por día (hora Argentina)</h3>
        <div class="timeline">{timeline_html}</div>
        <p>El pico del 23/11 corresponde a {burst['count'] if burst else 0} partidas creadas en
        {burst['seconds'] if burst else 0} segundos con {burst['progressed'] if burst else 0} avances de turno
        ({burst['with_action'] if burst else 0} con acción inicial), compatible con pruebas automatizadas.</p>
      </div>
    </div>
  </section>

  <section class="block">
    <div class="block-head">
      <h2>Detalle usuario por usuario</h2>
      <p>Una fila por usuario/partida. “Turno” es el último turno alcanzado; en activas indica dónde quedó.</p>
    </div>
    {detail_table}
  </section>

  <footer>
    <p>Generado el {esc(generated_txt)} (hora Argentina) por <code>tools/reporte_prod.py</code>.</p>
    <p>Para rearmarlo: <code>python3 tools/reporte_prod.py</code> (copia la base de prod por SSH;
    o usá <code>--db ruta/_db.sqlite3</code> para una copia local). El HTML está ignorado por git.</p>
  </footer>
</div>
<script>{JS}</script>
</body>
</html>
"""


def main():
    ap = argparse.ArgumentParser(
        description="Genera un reporte HTML con estadísticas de partidas de producción."
    )
    ap.add_argument("--db", help="SQLite local en lugar de copiar la base de producción por SSH")
    ap.add_argument("--out", default=str(DEFAULT_OUT), help=f"HTML de salida (default: {DEFAULT_OUT.name})")
    ap.add_argument("--ssh", default=DEFAULT_SSH, help=f"host SSH de producción (default: {DEFAULT_SSH})")
    ap.add_argument("--prod-db", default=DEFAULT_DB, help="ruta de la base en producción")
    args = ap.parse_args()

    conn = None
    tmpdir = None
    try:
        conn, source_desc, captured, tmpdir = load_source(args.db, args.ssh, args.prod_db)
        records, stats = load_data(conn)
    finally:
        if conn is not None:
            conn.close()
        if tmpdir is not None:
            tmpdir.cleanup()

    agg = aggregate(records, stats)
    out = build_html(records, stats, agg, source_desc, captured)
    out_path = Path(args.out).expanduser().resolve()
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(out, encoding="utf-8")

    total = len(records)
    action = sum(1 for r in records if r["has_action"])
    progress = sum(1 for r in records if r["progressed"])
    wins = sum(1 for r in records if r["outcome"] == "victoria")
    losses = sum(1 for r in records if r["outcome"] == "derrota")
    print(f"Fuente: {source_desc}")
    print(f"Reporte: {out_path}")
    print(
        f"{total} partidas · {action} con acción · {progress} con progreso · "
        f"{wins} victoria(s) · {losses} derrota(s)"
    )


if __name__ == "__main__":
    main()
