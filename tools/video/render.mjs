// Render del video de portada de XP (tools/video) con Playwright + ffmpeg.
// La escena es HTML/SVG y se renderiza fotograma a fotograma como función pura
// de t (segundos), así el video sale determinista.
//
// Requisitos: Node 20+, ffmpeg y playwright-core con Chromium:
//   npm install playwright-core && npx playwright install chromium
//   (o exportar CHROME_PATH al binario de Chrome/Chromium)
//
// Uso:
//   node tools/video/render.mjs preview 2.8 8.2 26.6   -> PNGs en tools/video/preview/
//   node tools/video/render.mjs poster                 -> img/hero-juego-poster.jpg
//   node tools/video/render.mjs frames                 -> JPGs en tools/video/frames/
//   node tools/video/render.mjs encode                 -> img/hero-juego.mp4 y .webm
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require("playwright-core"));
} catch (error) {
  console.error("Falta playwright-core. Corré: npm install playwright-core && npx playwright install chromium");
  process.exit(1);
}

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const [mode = "preview", ...rest] = process.argv.slice(2);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

function serve() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const pathname = decodeURIComponent(new URL(req.url, "http://x").pathname);
      const file = path.join(ROOT, pathname);
      if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404);
        res.end();
        return;
      }
      res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream" });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => resolve(server));
  });
}

async function openPage(server) {
  const { port } = server.address();
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
    headless: true,
    args: ["--font-render-hinting=none", "--disable-lcd-text"],
  });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 1 });
  page.on("console", (m) => { if (m.type() === "error") console.error("PAGE ERROR:", m.text()); });
  page.on("pageerror", (e) => console.error("PAGE EXCEPTION:", e.message));
  await page.goto(`http://127.0.0.1:${port}/tools/video/index.html`, { waitUntil: "load" });
  await page.waitForFunction("window.sceneReady === true", null, { timeout: 30000 });
  return { browser, page };
}

function ffmpeg(args) {
  const r = spawnSync("ffmpeg", args, { stdio: ["ignore", "ignore", "inherit"] });
  if (r.status !== 0) process.exit(r.status || 1);
}

const server = await serve();

if (mode === "preview") {
  const { browser, page } = await openPage(server);
  const outDir = path.join(HERE, "preview");
  fs.mkdirSync(outDir, { recursive: true });
  for (const raw of rest) {
    const t = Number(raw);
    await page.evaluate((tt) => window.renderAt(tt), t);
    await page.waitForTimeout(30);
    const file = path.join(outDir, `t${t.toFixed(2).padStart(5, "0")}.png`);
    await page.screenshot({ path: file, type: "png" });
    console.log("preview", t, "->", file);
  }
  await browser.close();
  server.close();
  process.exit(0);
}

if (mode === "poster") {
  const { browser, page } = await openPage(server);
  const t = Number(rest[0] || "2.8");
  await page.evaluate((tt) => window.renderAt(tt), t);
  await page.waitForTimeout(50);
  const tmp = path.join(HERE, "poster-full.jpg");
  const out = path.join(ROOT, "img/hero-juego-poster.jpg");
  await page.screenshot({ path: tmp, type: "jpeg", quality: 92 });
  ffmpeg(["-y", "-loglevel", "error", "-i", tmp, "-vf", "scale=1280:960:flags=lanczos", "-q:v", "3", out]);
  fs.rmSync(tmp, { force: true });
  console.log("poster", t, "->", out);
  await browser.close();
  server.close();
  process.exit(0);
}

if (mode === "frames") {
  const duration = 29.0;
  const fps = 30;
  const total = Math.round(duration * fps);
  const outDir = path.join(HERE, "frames");
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  const { browser, page } = await openPage(server);
  await page.evaluate(() => window.renderAt(0));
  const cdp = await page.context().newCDPSession(page);
  const t0 = Date.now();
  for (let i = 0; i < total; i++) {
    const t = i / fps;
    await page.evaluate((tt) => window.renderAt(tt), t);
    const { data } = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 94, fromSurface: true, captureBeyondViewport: false });
    fs.writeFileSync(path.join(outDir, `f${String(i).padStart(5, "0")}.jpg`), Buffer.from(data, "base64"));
    if (i % 90 === 0) console.log(`frame ${i}/${total} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
  }
  await browser.close();
  server.close();
  console.log("frames listos:", total, "en", ((Date.now() - t0) / 1000).toFixed(1), "s");
  process.exit(0);
}

if (mode === "encode") {
  const outDir = path.join(HERE, "frames");
  const imgDir = path.join(ROOT, "img");
  const mp4 = path.join(imgDir, "hero-juego.mp4");
  const webm = path.join(imgDir, "hero-juego.webm");
  ffmpeg([
    "-y", "-loglevel", "error", "-framerate", "30", "-i", path.join(outDir, "f%05d.jpg"),
    "-vf", "scale=1280:960:flags=lanczos",
    "-c:v", "libx264", "-profile:v", "high", "-level", "4.0", "-pix_fmt", "yuv420p",
    "-crf", "26", "-preset", "slow", "-movflags", "+faststart", "-an", mp4,
  ]);
  ffmpeg([
    "-y", "-loglevel", "error", "-framerate", "30", "-i", path.join(outDir, "f%05d.jpg"),
    "-vf", "scale=1280:960:flags=lanczos",
    "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "40", "-row-mt", "1", "-cpu-used", "2",
    "-pix_fmt", "yuv420p", "-an", webm,
  ]);
  console.log("encode listo:", mp4, webm);
  server.close();
  process.exit(0);
}

console.error("modo desconocido:", mode);
server.close();
process.exit(1);
