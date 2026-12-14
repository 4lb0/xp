#!/usr/bin/env python3
"""Texturas procedurales para el video (madera de la mesa y grano de imprenta)."""
import pathlib
import numpy as np
from PIL import Image, ImageFilter

HERE = pathlib.Path(__file__).resolve().parent
rng = np.random.default_rng(7)


def smooth_noise(w, h, scale, octaves=4, seed=0):
    r = np.random.default_rng(seed)
    out = np.zeros((h, w), dtype=np.float32)
    amp = 1.0
    total = 0.0
    for o in range(octaves):
        gw = max(2, int(w / (scale / (2 ** o))))
        gh = max(2, int(h / (scale / (2 ** o))))
        grid = r.random((gh, gw), dtype=np.float32)
        img = Image.fromarray((grid * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        out += amp * (np.asarray(img, dtype=np.float32) / 255.0)
        total += amp
        amp *= 0.5
    return out / total


def wood():
    w, h = 1900, 1500
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    # 3 tablones horizontales
    plank_h = h / 3.0
    plank = np.floor(y / plank_h).astype(np.int32)
    seams = np.abs((y % plank_h) - 0) < 3
    seams |= np.abs((y % plank_h) - plank_h) < 3
    warp = smooth_noise(w, h, 380, 3, 11) * 90 + smooth_noise(w, h, 90, 3, 12) * 22
    # veta: ondas alargadas en x
    grain = np.sin((y * 0.10 + warp * 0.11) * 2.6) * 0.5 + np.sin((y * 0.36 + warp * 0.22)) * 0.22
    grain += np.sin((y * 0.9 + warp * 0.4)) * 0.08
    fine = smooth_noise(w, h, 6, 2, 13) - 0.5
    # color base madera cálida
    tone = 0.50 + 0.20 * grain + 0.10 * fine
    tone += (plank - 1) * 0.035
    # vetas oscuras ocasionales
    dark = smooth_noise(w, h, 160, 3, 14)
    tone -= np.clip((dark - 0.62) * 2.2, 0, 0.4) * 0.35
    base = np.array([104, 64, 37], dtype=np.float32)
    light = np.array([196, 132, 78], dtype=np.float32)
    t = np.clip(tone, 0, 1)[..., None]
    rgb = base * (1 - t) + light * t
    # luz cálida desde arriba a la izquierda + viñeta
    cx, cy = w * 0.34, h * 0.20
    dist = np.sqrt((x - cx) ** 2 + (y - cy) ** 2) / max(w, h)
    lightpool = np.clip(1.15 - dist * 1.55, 0.32, 1.0)
    rgb *= lightpool[..., None] ** 1.15
    rgb[..., 0] *= 1.05
    rgb[..., 2] *= 0.88
    # juntas de tablones
    rgb[seams] *= 0.38
    # sombra junto a juntas
    seam_soft = Image.fromarray((seams * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))
    ss = np.asarray(seam_soft, dtype=np.float32) / 255.0
    rgb *= (1 - ss[..., None] * 0.35)
    img = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))
    img.save(HERE / "wood.jpg", quality=90)
    print("wood.jpg", img.size)


def grain():
    w = h = 180
    r = np.random.default_rng(3)
    n = r.normal(128, 42, (h, w)).clip(0, 255).astype(np.uint8)
    Image.fromarray(n, "L").save(HERE / "grain.png")
    print("grain.png", (w, h))


if __name__ == "__main__":
    wood()
    grain()
