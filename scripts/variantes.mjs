// Cria versões reduzidas (480 e 800 px) das imagens grandes, só para o telemóvel.
// O computador continua a carregar o ficheiro original (ver o transform "srcsetMobile" em eleventy.config.js).
// Uso: node scripts/variantes.mjs   (corre depois de juntar imagens novas)
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const RAIZ = "src/assets/img";
const PASTAS = ["fotos", "produtos", "campanhas", "marcas"];
const LARGURAS = [480, 800, 1200];
const manifesto = {};

function* ficheiros(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* ficheiros(p);
    else if (/\.(webp|jpe?g|png)$/i.test(e.name) && !/-m(480|800|1200)\.webp$/.test(e.name)) yield p;
  }
}

for (const pasta of PASTAS) {
  const dir = path.join(RAIZ, pasta);
  if (!fs.existsSync(dir)) continue;
  for (const f of ficheiros(dir)) {
    const meta = await sharp(f).metadata();
    const w = meta.width;
    const variantes = [];
    for (const lw of LARGURAS) {
      if (w <= lw * 1.25) continue;
      const destino = f.replace(/\.(webp|jpe?g|png)$/i, `-m${lw}.webp`);
      const fresco = fs.existsSync(destino) && fs.statSync(destino).mtimeMs >= fs.statSync(f).mtimeMs;
      if (!fresco) await sharp(f).resize({ width: lw }).webp({ quality: 78 }).toFile(destino);
      variantes.push(lw);
    }
    if (variantes.length) manifesto["/" + path.relative("src", f).split(path.sep).join("/")] = { w, v: variantes };
  }
}
fs.writeFileSync("src/_data/imagensMobile.json", JSON.stringify(manifesto));
console.log(Object.keys(manifesto).length, "imagens com versões para telemóvel");
