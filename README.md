# IRON TOWER — Plantilla de Informe Mensual de Gestión Digital

Dashboard corporativo, en formato de "páginas" (una por sección), pensado para revisarse en el navegador y **exportarse a PDF** todos los meses con la función de impresión del navegador (Ctrl/Cmd + P → Guardar como PDF, o el botón **Exportar a PDF** de la plantilla).

No es una landing page: es una plantilla de reporting reutilizable para cualquier cliente, cambiando únicamente logo, textos, métricas, imágenes y colores.

## Estructura del proyecto

```
index.html               → Contenido y estructura del informe (único HTML, sin estilos ni JS embebidos)
css/style.css             → Toda la hoja de estilos (paleta, componentes, responsive, impresión)
js/script.js               → Toda la interactividad (menú mobile, scroll-spy, exportar PDF, exportar HTML, lightbox, Modo Edición)
js/inline-css.js            → Copia de css/style.css usada solo por "Exportar HTML para impresión" (ver más abajo)
js/inline-assets.js          → Copia en base64 de assets/ usada solo por "Exportar HTML para impresión"
js/vendor/html2canvas.min.js  → Librería usada solo por "Descargar selección como imágenes" (se carga bajo demanda)
assets/                    → Imágenes del informe (logo, portada, capturas, galerías)
scripts/                    → Scripts auxiliares (placeholders de ejemplo + regeneración de los archivos "inline-*")
```

## Cómo generar el informe de un nuevo mes

### Opción A — Modo Edición (recomendado, sin tocar código)

La plantilla incluye un **Modo Edición** que permite completar el informe de cada mes directamente desde el navegador, sin abrir el HTML:

1. Abrí `index.html` y hacé clic en **Editar contenido** (menú lateral, debajo de "Exportar a PDF").
2. Con el modo activo, todos los títulos, párrafos, métricas, números y listas del informe quedan editables: hacé clic sobre cualquier texto y escribí encima. Al pasar el mouse, los bloques editables se marcan con un borde punteado celeste.
3. Para cambiar una imagen (foto de portada, capturas, galería, logo, etc.), hacé clic sobre ella: se abre el explorador de archivos y la imagen se reemplaza al instante. El marco nunca cambia de tamaño — la foto se recorta para llenarlo (`object-fit: cover`).
   - **Doble clic** sobre una imagen abre el **Modo Encuadre**: el marco se resalta en naranja y aparece un panel flotante para 📷 cambiar la imagen, arrastrarla (mantené el clic y movela) para elegir qué parte queda visible, hacer zoom (botones, rueda del mouse) y ↺ restablecer el encuadre original. Escape, el botón de cerrar o un clic afuera del marco salen del modo.
4. Hacé clic en **Guardar cambios** para persistir todo (textos, imágenes y el encuadre de cada una) en el navegador (100% local — no se envía nada a ningún servidor). Al volver a abrir `index.html` (incluso otro día), el informe carga automáticamente con los últimos cambios guardados.
5. **Restablecer original** borra todos los cambios guardados y vuelve a la plantilla de ejemplo tal como está en el HTML.
6. Terminada la edición, hacé clic en **Finalizar edición** y exportá a PDF normalmente.

> El Modo Edición guarda los cambios en el navegador/equipo donde se editó (no es una base de datos compartida). Para enviar el informe a otra persona, exportá a PDF, o copiá la carpeta completa del proyecto con el HTML ya editado.

### Opción B — Editar el HTML directamente

1. **Reemplazar imágenes**: pisar los archivos dentro de `assets/` manteniendo el mismo nombre (o actualizar el atributo `src` en `index.html` si cambiás de nombre/extensión). Cada `<img>` tiene un `onerror` que muestra el placeholder `.svg` de ejemplo si la imagen real todavía no fue cargada — al reemplazar el archivo real (`.jpg`/`.png`) el placeholder deja de usarse automáticamente.
   - `assets/logo.png` → logo del cliente
   - `assets/portada/portada.jpg` → foto principal de portada (1920×1080 recomendado)
   - `assets/instagram/`, `assets/facebook/`, `assets/linkedin/`, `assets/google-business/` → capturas y publicaciones de cada red
   - `assets/analytics/` → capturas del dashboard de Google Analytics
   - `assets/web/` → capturas del sitio web (home, blog, artículo)
   - `assets/blog/` → imágenes destacadas de cada artículo publicado
2. **Editar textos y métricas**: todo el contenido (títulos, KPIs, tablas, checklist, conclusiones) se edita directamente en `index.html`. Cada sección está marcada con comentarios (`<!-- INSTAGRAM -->`, `<!-- ANALYTICS -->`, etc.) para ubicarla rápido.
3. **Actualizar el mes / cliente / responsable**: se edita en la sección `<!-- PORTADA -->` y en el pie de página (`<footer class="report-footer">`), y en la tarjeta de cliente dentro del menú lateral (`.sidebar__client`).

### Exportar a PDF (directo, misma computadora)

Abrir `index.html` en Chrome o Edge y usar el botón **Exportar a PDF** (o Ctrl/Cmd + P). El PDF es una réplica exacta de la interfaz — mismos fondos oscuros, tarjetas, degradados, sombras, tipografías y sangrado a página completa (sin márgenes blancos), en formato A4 apaisado. Solo se oculta el menú lateral y los botones de edición/navegación. El informe tiene 12 secciones; las que tienen más contenido del que entra en una sola hoja (por ejemplo Instagram) continúan de forma natural en una segunda hoja, sin cortar ninguna tarjeta ni imagen a la mitad.

### Exportar HTML para impresión (para abrir en otra computadora)

Además de imprimir directo desde la app, el botón **Exportar HTML para impresión** (menú lateral, debajo de "Exportar a PDF") descarga un archivo `.html` **100% autónomo**: todo el CSS y todas las imágenes (las de `assets/` y las que hayas subido desde el Modo Edición) quedan incrustados dentro de ese único archivo. Sirve para mandarle el informe a otra persona o abrirlo en otra computadora sin llevar la carpeta del proyecto entera.

Flujo de trabajo:

1. Editá el informe dentro de la app (Modo Edición).
2. Clic en **Exportar HTML para impresión** → se descarga `informe-iron-tower-AAAA-MM-DD.html`.
3. Abrí ese archivo en Chrome o Edge (doble clic alcanza).
4. `Archivo → Imprimir` (o Ctrl/Cmd + P) → **Guardar como PDF**.

No usa `html2canvas` ni ninguna librería que vuelva a renderizar el contenido: exporta el HTML real de la app y usa el motor de impresión nativo del navegador, igual que el botón "Exportar a PDF".

### Exportar páginas específicas (solo algunas secciones)

Si no necesitás las 12 páginas, el panel **"Exportar páginas específicas"** del menú lateral (debajo de "Exportar HTML para impresión") deja tildar/destildar cada sección y bajar solo esas, en **un único archivo**, de dos formas:

- **Exportar selección a PDF**: oculta temporalmente las secciones no tildadas y usa el mismo motor nativo de impresión que "Exportar a PDF" (`window.print()`). Es la única forma de conservar fielmente la paginación ya ajustada del CSS de impresión (por ejemplo, "Resumen General" se reparte en dos hojas — eso depende de reglas que solo tienen efecto durante una impresión real). Al cerrar el diálogo, todas las secciones vuelven a mostrarse normalmente — no borra ni modifica nada del informe.
- **Descargar selección como imágenes**: genera un único archivo `.png` con todas las secciones tildadas apiladas una debajo de la otra, en alta resolución (usa `js/vendor/html2canvas.min.js`, cargado solo al hacer clic en este botón). Útil para compartir el avance como una sola imagen larga; al ser una imagen (no un documento paginado), cada sección se captura completa en un solo bloque.

> **Mantenimiento**: `js/inline-css.js` y `js/inline-assets.js` son copias pre-generadas (el navegador no puede leer el contenido de un archivo `.css` ni de una imagen local cuando la página se abre con doble clic — `file://` — así que no se pueden generar "al vuelo"). Si editás `css/style.css` o agregás/reemplazás archivos en `assets/`, hay que regenerarlas corriendo:
> ```
> node scripts/generate-inline-css.js
> node scripts/generate-inline-assets.js
> ```
> Si no las regenerás, el botón "Editar contenido"/"Exportar a PDF" normal siguen funcionando igual — solo "Exportar HTML para impresión" quedaría con una copia desactualizada del CSS o de las imágenes originales (las que subís desde el Modo Edición siempre se exportan correctamente, se regeneren estos archivos o no).

## Paleta de marca (uso exclusivo)

| Uso | Color |
|---|---|
| Color principal (naranja) | `#f47107` |
| Color secundario (celeste) | `#5364ff` |
| Gris corporativo / fondo | `#202124` |
| Blanco | `#ffffff` |

Todas las variables de color viven en `css/style.css`, dentro de `:root` (sección "2. Variables de marca"). Para reutilizar la plantilla con otro cliente, alcanza con cambiar esas variables — el resto del CSS las referencia mediante `var(--color-...)`.

## Componentes reutilizables

Definidos en `css/style.css` y usados repetidamente en `index.html`:

- `.kpi-card` — tarjeta de métrica con ícono, valor y tendencia
- `.card`, `.project-card`, `.blog-card` — tarjetas de contenido
- `.screenshot-frame` — marco tipo "browser/app" para capturas de pantalla
- `.gallery-grid` / `.gallery-item` — galería de imágenes con lightbox
- `.reel-card` — tarjetas verticales para reels destacados
- `.post-row` — fila de publicación destacada con métricas
- `.data-table` — tabla de resultados
- `.timeline` / `.timeline-item` — línea de tiempo de oportunidades
- `.checklist` / `.checklist-item` — checklist de acciones (estados `is-done` / `is-pending`)
- `.btn`, `.badge` — botones y etiquetas

## Modo Edición — detalles técnicos

- Es 100% HTML + CSS + JavaScript vanilla: sin frameworks, sin backend, sin base de datos externa. Todo corre en el navegador del usuario.
- Al activar **Editar contenido**, el script detecta automáticamente todos los bloques de texto reales del informe (títulos, párrafos, métricas, listas, tablas) y les agrega `contenteditable="true"` — no hace falta marcar nada a mano en el HTML.
- Las imágenes se reemplazan como **Data URL en base64** (no se sube ningún archivo a ningún lado).
- Los cambios se guardan en **IndexedDB** (no `localStorage`): soporta muchísimos más datos, así que cargar fotos pesadas no tira el error de "almacenamiento lleno". "Restablecer original" borra la base local y recarga la página.

## Notas técnicas

- Tipografías: **Poppins** (títulos) e **Inter** (texto y KPIs), vía Google Fonts.
- Totalmente responsive: desktop, tablet y mobile.
- Los archivos `.svg` dentro de `assets/` son **placeholders de ejemplo** generados automáticamente (ver `scripts/generate-placeholders.sh`); no son fotografías reales y deben reemplazarse antes de enviar el informe al cliente.
