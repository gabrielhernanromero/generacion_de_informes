// Genera js/inline-assets.js: un mapa "ruta de archivo" -> "data URI base64"
// con todo el contenido de la carpeta assets/. Lo usa UNICAMENTE el boton
// "Exportar HTML para impresion" (js/script.js) para incrustar las imagenes
// que todavia apuntan a assets/ (las que el usuario ya reemplazo desde el
// Modo Edicion no lo necesitan: esas ya viajan como base64 en el HTML).
//
// Por que hace falta: el navegador no deja leer el contenido de una imagen
// local (ni con fetch, ni con canvas) cuando la pagina se abrio con
// doble clic (file://). Haciendolo aca, en Node, no hay esa restriccion.
//
// Uso: node scripts/generate-inline-assets.js
// Correr esto cada vez que se agreguen o reemplacen archivos en assets/.

const fs = require("fs");
const path = require("path");

const projectRoot = path.resolve(__dirname, "..");
const assetsDir = path.join(projectRoot, "assets");
const outPath = path.join(projectRoot, "js", "inline-assets.js");

const MIME_TYPES = {
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

function walk(dir, fileList) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath, fileList);
    } else {
      fileList.push(fullPath);
    }
  });
  return fileList;
}

const files = walk(assetsDir, []);
const manifest = {};
let totalBytes = 0;

files.forEach((filePath) => {
  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME_TYPES[ext];
  if (!mime) return; // se ignoran archivos que no sean imagenes conocidas

  const relativePath = "assets/" + path.relative(assetsDir, filePath).split(path.sep).join("/");
  const buffer = fs.readFileSync(filePath);
  totalBytes += buffer.length;
  manifest[relativePath] = "data:" + mime + ";base64," + buffer.toString("base64");
});

const header =
  "/* ==========================================================================\n" +
  "   Mapa \"ruta -> imagen en base64\" de todo assets/, generado automaticamente.\n" +
  "   Usado UNICAMENTE por el boton \"Exportar HTML para impresion\" para poder\n" +
  "   incrustar las imagenes del informe que todavia no fueron reemplazadas\n" +
  "   desde el Modo Edicion (esas ya son base64 directamente en el HTML).\n" +
  "   Se carga solo al exportar (no en cada carga de pagina) para no pesar\n" +
  "   la app en el uso normal.\n" +
  "   IMPORTANTE: si se agregan o reemplazan archivos en assets/, hay que\n" +
  "   regenerar este archivo corriendo: node scripts/generate-inline-assets.js\n" +
  "   ========================================================================== */\n";

const output = header + "window.__IRON_TOWER_INLINE_ASSETS__ = " + JSON.stringify(manifest) + ";\n";

fs.writeFileSync(outPath, output);
console.log(
  "js/inline-assets.js actualizado —",
  Object.keys(manifest).length,
  "imagenes,",
  Math.round(totalBytes / 1024),
  "KB de origen."
);
