// Regenera js/inline-css.js a partir de css/style.css.
// Correr esto cada vez que se edite css/style.css, para que el boton
// "Exportar HTML para impresion" siga incluyendo el CSS actualizado.
//
// Uso: node scripts/generate-inline-css.js

const fs = require("fs");
const path = require("path");

const projectRoot = path.resolve(__dirname, "..");
const cssPath = path.join(projectRoot, "css", "style.css");
const outPath = path.join(projectRoot, "js", "inline-css.js");

const css = fs.readFileSync(cssPath, "utf8");

const header =
  "/* ==========================================================================\n" +
  '   Copia embebida de css/style.css, usada UNICAMENTE por el boton\n' +
  '   "Exportar HTML para impresion" (js/script.js) para generar un archivo\n' +
  "   .html autonomo con el CSS incrustado. Los navegadores no permiten leer\n" +
  "   el contenido de una hoja de estilos enlazada cuando la pagina se abre\n" +
  "   directamente desde disco (file://), asi que no hay forma de leerlo en\n" +
  "   tiempo real: se mantiene esta copia en paralelo.\n" +
  "   IMPORTANTE: si se edita css/style.css, hay que regenerar este archivo\n" +
  "   corriendo: node scripts/generate-inline-css.js\n" +
  "   ========================================================================== */\n";

const output = header + "window.__IRON_TOWER_INLINE_CSS__ = " + JSON.stringify(css) + ";\n";

fs.writeFileSync(outPath, output);
console.log("js/inline-css.js actualizado (" + Math.round(output.length / 1024) + " KB).");
