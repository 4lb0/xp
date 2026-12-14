#!/usr/bin/env python3
"""Lee las cartas reales de cartas/ y genera cards-data.js para el video."""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = pathlib.Path(__file__).resolve().parent / "cards-data.js"


def parse_block(text):
    m = re.search(r"```xp\n(.*?)```", text, re.S)
    if not m:
        return {}, "", ""
    block = m.group(1)
    rest = text[m.end():].strip()
    meta = {}
    options = []
    cur = None
    for line in block.splitlines():
        t = line.strip()
        if not t:
            continue
        if t.startswith("["):
            cur = {"label": t.strip("[]")}
            options.append(cur)
        elif ":" in t:
            k, v = t.split(":", 1)
            k, v = k.strip(), v.strip()
            if cur is not None:
                cur[k] = v
            else:
                meta[k] = v
    return meta, options, rest


cards = {}
for kind, sub in (("misiones", "m"), ("equipo", "e")):
    for path in sorted((ROOT / "cartas" / kind).glob("*.md")):
        meta, options, body = parse_block(path.read_text(encoding="utf-8"))
        cid = meta.get("id", sub + path.stem)
        cards[cid] = {
            "id": cid,
            "kind": "mision" if sub == "m" else "equipo",
            "nombre": meta.get("nombre", ""),
            "familia": meta.get("familia", ""),
            "tipo": meta.get("tipo", ""),
            "subtipo": meta.get("subtipo", ""),
            "emoji": meta.get("emoji", ""),
            "copias": meta.get("copias", "1"),
            "efecto": meta.get("efecto", ""),
            "valor": meta.get("valor", ""),
            "entrada": meta.get("entrada", ""),
            "body": body,
            "options": options,
        }

OUT.write_text("window.XP_CARDS = " + json.dumps(cards, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
print(f"OK: {len(cards)} cartas -> {OUT}")
