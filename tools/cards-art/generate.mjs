// Genera las ilustraciones SVG de las 59 cartas en img/cartas/.
// Usa las escenas propias de tools/video/art.js y, para el resto, las
// escenas procedurales por familia con el emoji de la carta como emblema.
// Uso: node tools/cards-art/generate.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const sandbox = { window: {} };
vm.createContext(sandbox);
for (const file of ["tools/video/cards-data.js", "tools/video/art.js"]) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, file), "utf8"), sandbox, { filename: file });
}
const cards = sandbox.window.XP_CARDS;
const art = sandbox.window.XPArt;
const outDir = path.join(ROOT, "img/cartas");
fs.mkdirSync(outDir, { recursive: true });
let count = 0;
for (const [id, card] of Object.entries(cards)) {
  fs.writeFileSync(path.join(outDir, `${id}.svg`), art.standaloneSVG(id, card));
  count += 1;
}
console.log(`Listo: ${count} ilustraciones en img/cartas/`);
