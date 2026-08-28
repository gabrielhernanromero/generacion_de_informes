/* ==========================================================================
   IRON TOWER — Informe Mensual de Gestion Digital
   Script unico del proyecto. No usar JavaScript embebido en el HTML.
   Responsabilidades:
     1. Menu lateral en mobile (abrir / cerrar)
     2. Resaltar el link activo del menu segun la seccion visible (scroll-spy)
     3. Exportar a PDF usando la funcion nativa de impresion del navegador
     3b. Exportar un archivo .html autonomo (CSS e imagenes incrustados)
     3c. Exportar solo algunas paginas (PDF filtrado o imagenes PNG sueltas)
     4. Lightbox simple para la galeria de imagenes
   ========================================================================== */
(function () {
  "use strict";

  /* 1. Menu lateral en mobile ------------------------------------------------ */
  var sidebar = document.getElementById("sidebar");
  var openBtn = document.getElementById("sidebarOpen");
  var closeBtn = document.getElementById("sidebarClose");

  function openSidebar() {
    if (sidebar) sidebar.classList.add("is-open");
  }

  function closeSidebar() {
    if (sidebar) sidebar.classList.remove("is-open");
  }

  if (openBtn) openBtn.addEventListener("click", openSidebar);
  if (closeBtn) closeBtn.addEventListener("click", closeSidebar);

  var navLinks = document.querySelectorAll("[data-nav]");
  navLinks.forEach(function (link) {
    link.addEventListener("click", closeSidebar);
  });

  /* 2. Scroll-spy: resalta la seccion visible en el menu lateral -------------- */
  var pages = document.querySelectorAll(".report-page[id]");

  if (pages.length && navLinks.length && "IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;

          var id = entry.target.getAttribute("id");
          navLinks.forEach(function (link) {
            var isActive = link.getAttribute("href") === "#" + id;
            link.classList.toggle("is-active", isActive);
          });
        });
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
    );

    pages.forEach(function (page) {
      observer.observe(page);
    });
  }

  /* 3. Exportar a PDF ---------------------------------------------------------- */
  var exportButtons = [
    document.getElementById("exportPdfBtn"),
    document.getElementById("exportPdfBtnSidebar"),
  ];

  exportButtons.forEach(function (btn) {
    if (btn) btn.addEventListener("click", function () { window.print(); });
  });

  /* 3b. Exportar HTML autonomo para impresion ------------------------------------- */
  // Genera un archivo .html independiente (mismo CSS, mismas imagenes ya
  // incrustadas como base64) para abrir en otra computadora e imprimir con
  // el motor nativo del navegador (Ctrl/Cmd + P) sin depender de esta app.
  var exportHtmlBtn = document.getElementById("exportHtmlBtn");
  var exportHtmlBtnLabel = document.getElementById("exportHtmlBtnLabel");

  // El informe se abre con doble clic (file://), y ahi los navegadores no
  // dejan leer con fetch()/XHR el contenido de una hoja <link> externa (ni
  // siquiera del mismo directorio) ni el de una imagen (tampoco via canvas:
  // "tainted canvas"). Por eso el CSS y las imagenes de assets/ se toman de
  // copias ya generadas de antemano en js/inline-css.js y js/inline-assets.js
  // (ver scripts/generate-inline-*.js) — cargar y ejecutar un <script> SI
  // esta permitido por el navegador, a diferencia de leer su contenido.
  function inlineStylesheetsCss() {
    return window.__IRON_TOWER_INLINE_CSS__ || "";
  }

  var inlineAssetsPromise = null;

  function loadInlineAssetsManifest() {
    if (window.__IRON_TOWER_INLINE_ASSETS__) return Promise.resolve(window.__IRON_TOWER_INLINE_ASSETS__);
    if (inlineAssetsPromise) return inlineAssetsPromise;

    inlineAssetsPromise = new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      script.src = "js/inline-assets.js";
      script.onload = function () { resolve(window.__IRON_TOWER_INLINE_ASSETS__ || {}); };
      script.onerror = function () { reject(new Error("No se pudo cargar js/inline-assets.js")); };
      document.head.appendChild(script);
    });
    return inlineAssetsPromise;
  }

  function embedImages(cloneContainer) {
    return loadInlineAssetsManifest().then(function (manifest) {
      cloneContainer.querySelectorAll("img").forEach(function (img) {
        var src = img.getAttribute("src");
        if (!src || src.indexOf("data:") === 0) return; // ya incrustada (subida desde el Modo Edicion)
        if (manifest[src]) img.setAttribute("src", manifest[src]);
        // Si no esta en el manifiesto (imagen agregada a mano fuera de
        // assets/, por ejemplo), se deja la ruta relativa original.
      });
    });
  }

  function exportStandaloneHtml() {
    var originalLabel = exportHtmlBtnLabel ? exportHtmlBtnLabel.textContent : "";
    if (exportHtmlBtnLabel) exportHtmlBtnLabel.textContent = "Generando…";
    if (exportHtmlBtn) exportHtmlBtn.disabled = true;

    var reportEl = document.querySelector(".report");
    if (!reportEl) return;

    var clone = reportEl.cloneNode(true);

    // El archivo exportado es una foto fija del informe: se limpian los
    // rastros del Modo Edicion (contenteditable, atributos internos).
    clone.querySelectorAll("[contenteditable]").forEach(function (el) {
      el.removeAttribute("contenteditable");
    });
    clone.querySelectorAll("[data-edit-id]").forEach(function (el) {
      el.removeAttribute("data-edit-id");
    });
    clone.querySelectorAll("[data-img-id]").forEach(function (el) {
      el.removeAttribute("data-img-id");
    });

    embedImages(clone)
      .then(function () {
        var css = inlineStylesheetsCss();

        var html = "<!DOCTYPE html>\n" +
          "<html lang=\"es\">\n" +
          "<head>\n" +
          "<meta charset=\"UTF-8\">\n" +
          "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n" +
          "<title>" + document.title + "</title>\n" +
          "<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n" +
          "<link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin>\n" +
          "<link href=\"https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Poppins:wght@500;600;700&display=swap\" rel=\"stylesheet\">\n" +
          "<style>\n" + css + "\n</style>\n" +
          "</head>\n" +
          "<body>\n<div class=\"app-shell\">\n" + clone.outerHTML + "\n</div>\n</body>\n</html>";

        var blob = new Blob([html], { type: "text/html" });
        var url = URL.createObjectURL(blob);
        var link = document.createElement("a");
        var stamp = new Date().toISOString().slice(0, 10);
        link.href = url;
        link.download = "informe-iron-tower-" + stamp + ".html";
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
      })
      .catch(function () {
        window.alert("No se pudo generar el archivo HTML. Probá de nuevo.");
      })
      .then(function () {
        if (exportHtmlBtn) exportHtmlBtn.disabled = false;
        if (exportHtmlBtnLabel) exportHtmlBtnLabel.textContent = originalLabel;
      });
  }

  if (exportHtmlBtn) exportHtmlBtn.addEventListener("click", exportStandaloneHtml);

  /* 3c. Exportar paginas especificas ------------------------------------------------- */
  // Deja elegir que secciones incluir (checkboxes) y bajar solo esas.
  // "Exportar selección a PDF" reusa el mismo mecanismo que "Exportar a
  // PDF" (oculta las secciones no tildadas y usa window.print(), el motor
  // nativo de impresion del navegador) porque es la UNICA forma de
  // conservar la paginacion cuidadosamente ajustada del CSS de impresion
  // (por ejemplo, Resumen General se divide en "portada del resumen" +
  // "paneles" en dos hojas — eso depende de reglas page-break-after que
  // solo tienen efecto durante una impresion real, no se pueden recrear
  // capturando cada seccion como una imagen suelta).
  // "Descargar selección como imágenes" sí arma su archivo con
  // html2canvas (clona cada seccion elegida fuera de pantalla, con las
  // imagenes ya incrustadas en base64 para evitar el "tainted canvas" que
  // tira file:// con imagenes cargadas por su ruta relativa), porque ahi
  // no hay paginacion que preservar: es una sola imagen larga.
  var pageExportCheckboxes = document.querySelectorAll("[data-export-page]");
  var toggleAllPagesBtn = document.getElementById("toggleAllPagesBtn");
  var exportSelectedPdfBtn = document.getElementById("exportSelectedPdfBtn");
  var exportSelectedImagesBtn = document.getElementById("exportSelectedImagesBtn");
  var exportSelectedImagesLabel = document.getElementById("exportSelectedImagesLabel");

  function getSelectedPageIds() {
    var ids = [];
    pageExportCheckboxes.forEach(function (checkbox) {
      if (checkbox.checked) ids.push(checkbox.getAttribute("data-export-page"));
    });
    return ids;
  }

  if (toggleAllPagesBtn) {
    toggleAllPagesBtn.addEventListener("click", function () {
      var shouldCheck = toggleAllPagesBtn.textContent.trim().indexOf("Marcar") === 0;
      pageExportCheckboxes.forEach(function (checkbox) { checkbox.checked = shouldCheck; });
      toggleAllPagesBtn.textContent = shouldCheck ? "Desmarcar todas" : "Marcar todas";
    });
  }

  var html2canvasPromise = null;

  function loadHtml2Canvas() {
    if (window.html2canvas) return Promise.resolve(window.html2canvas);
    if (html2canvasPromise) return html2canvasPromise;
    html2canvasPromise = new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      script.src = "js/vendor/html2canvas.min.js";
      script.onload = function () { resolve(window.html2canvas); };
      script.onerror = function () { reject(new Error("No se pudo cargar html2canvas")); };
      document.head.appendChild(script);
    });
    return html2canvasPromise;
  }

  function captureSectionCanvas(sectionEl) {
    var clone = sectionEl.cloneNode(true);
    clone.querySelectorAll("[contenteditable]").forEach(function (el) { el.removeAttribute("contenteditable"); });
    clone.querySelectorAll("[data-reframe-active]").forEach(function (el) { el.removeAttribute("data-reframe-active"); });
    clone.style.maxWidth = "none";

    var wrapper = document.createElement("div");
    wrapper.style.position = "fixed";
    wrapper.style.top = "0";
    wrapper.style.left = "-99999px";
    wrapper.style.width = sectionEl.getBoundingClientRect().width + "px";
    wrapper.appendChild(clone);
    document.body.appendChild(wrapper);

    return embedImages(clone)
      .then(function () {
        return window.html2canvas(clone, {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
          logging: false,
        });
      })
      .then(function (canvas) {
        document.body.removeChild(wrapper);
        return canvas;
      })
      .catch(function (err) {
        document.body.removeChild(wrapper);
        throw err;
      });
  }

  // Captura, en orden, cada seccion tildada. onProgress(hechas, total) se
  // llama antes de cada captura para poder mostrar el avance en el boton.
  function captureSelectedSections(selectedIds, onProgress) {
    var canvases = [];
    var index = 0;

    function next() {
      if (index >= selectedIds.length) return Promise.resolve(canvases);
      var id = selectedIds[index];
      var sectionEl = document.getElementById(id);
      index += 1;
      if (!sectionEl) return next();
      if (onProgress) onProgress(index, selectedIds.length);
      return captureSectionCanvas(sectionEl).then(function (canvas) {
        canvases.push(canvas);
        return next();
      });
    }

    return next();
  }

  function downloadDataUrl(dataUrl, filename) {
    var link = document.createElement("a");
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  if (exportSelectedPdfBtn) {
    exportSelectedPdfBtn.addEventListener("click", function () {
      var selectedIds = getSelectedPageIds();
      if (!selectedIds.length) {
        window.alert("Elegí al menos una página para exportar.");
        return;
      }

      var hiddenPages = [];
      pages.forEach(function (page) {
        if (selectedIds.indexOf(page.id) === -1) {
          page.classList.add("is-export-hidden");
          hiddenPages.push(page);
        }
      });

      function restoreHiddenPages() {
        hiddenPages.forEach(function (page) { page.classList.remove("is-export-hidden"); });
        window.removeEventListener("afterprint", restoreHiddenPages);
      }

      window.addEventListener("afterprint", restoreHiddenPages);

      // Si window.print() se llama en el mismo tick en que se ocultan las
      // secciones, algunos navegadores generan la vista previa de impresion
      // a partir de un layout todavia no actualizado. El doble
      // requestAnimationFrame asegura que el navegador ya pinto el estado
      // oculto antes de imprimir.
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          window.print();
        });
      });
    });
  }

  if (exportSelectedImagesBtn) {
    exportSelectedImagesBtn.addEventListener("click", function () {
      var selectedIds = getSelectedPageIds();
      if (!selectedIds.length) {
        window.alert("Elegí al menos una página para descargar.");
        return;
      }

      var originalLabel = exportSelectedImagesLabel ? exportSelectedImagesLabel.textContent : "";
      exportSelectedImagesBtn.disabled = true;

      loadHtml2Canvas()
        .then(function () {
          return captureSelectedSections(selectedIds, function (done, total) {
            if (exportSelectedImagesLabel) exportSelectedImagesLabel.textContent = "Generando " + done + "/" + total + "…";
          });
        })
        .then(function (canvases) {
          // Todas las secciones elegidas se apilan en un unico PNG (una
          // debajo de la otra), para que la descarga sea un solo archivo.
          var width = 0;
          var height = 0;
          canvases.forEach(function (canvas) {
            width = Math.max(width, canvas.width);
            height += canvas.height;
          });

          var combined = document.createElement("canvas");
          combined.width = width;
          combined.height = height;
          var ctx = combined.getContext("2d");
          ctx.fillStyle = "#10182c";
          ctx.fillRect(0, 0, width, height);

          var y = 0;
          canvases.forEach(function (canvas) {
            ctx.drawImage(canvas, Math.round((width - canvas.width) / 2), y);
            y += canvas.height;
          });

          var stamp = new Date().toISOString().slice(0, 10);
          downloadDataUrl(combined.toDataURL("image/png"), "informe-iron-tower-seleccion-" + stamp + ".png");
        })
        .catch(function () {
          window.alert("No se pudieron generar las imágenes. Probá de nuevo.");
        })
        .then(function () {
          exportSelectedImagesBtn.disabled = false;
          if (exportSelectedImagesLabel) exportSelectedImagesLabel.textContent = originalLabel;
        });
    });
  }

  /* 4. Lightbox de galeria ------------------------------------------------------ */
  var lightbox = document.getElementById("lightbox");
  var lightboxImage = document.getElementById("lightboxImage");
  var lightboxClose = document.getElementById("lightboxClose");
  var triggers = document.querySelectorAll("[data-lightbox]");

  function openLightbox(src, alt) {
    if (!lightbox || !lightboxImage) return;
    lightboxImage.src = src;
    lightboxImage.alt = alt || "";
    lightbox.hidden = false;
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    lightboxImage.src = "";
  }

  triggers.forEach(function (trigger) {
    trigger.addEventListener("click", function (event) {
      event.preventDefault();
      if (document.body.classList.contains("is-editing")) return;
      var img = trigger.querySelector("img");
      openLightbox(trigger.getAttribute("href"), img ? img.alt : "");
    });
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeLightbox();
  });
})();

/* ==========================================================================
   ALMACENAMIENTO (IndexedDB)
   Los cambios del Modo Edicion (texto e imagenes en base64) se guardan en
   IndexedDB en vez de localStorage: soporta muchisimos mas datos (las fotos
   en base64 llenan localStorage rapido, tipicamente limitado a 5-10 MB).
   Si el navegador ya tenia datos guardados con el sistema anterior
   (localStorage), se migran automaticamente la primera vez sin perder nada.
   ========================================================================== */
var IronTowerStorage = (function () {
  "use strict";

  var DB_NAME = "irontower-informe-db";
  var STORE_NAME = "cambios";
  var RECORD_KEY = "estado";
  var LEGACY_LOCALSTORAGE_KEY = "irontower-informe:cambios";
  var dbPromise = null;

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      if (!window.indexedDB) { reject(new Error("IndexedDB no disponible")); return; }
      var request = window.indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = function () {
        var db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
      };
      request.onsuccess = function () { resolve(request.result); };
      request.onerror = function () { reject(request.error); };
    });
    return dbPromise;
  }

  function idbGet() {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE_NAME, "readonly");
        var req = tx.objectStore(STORE_NAME).get(RECORD_KEY);
        req.onsuccess = function () { resolve(req.result || null); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function idbSet(value) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).put(value, RECORD_KEY);
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { reject(tx.error); };
        tx.onabort = function () { reject(tx.error); };
      });
    });
  }

  function idbClear() {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).delete(RECORD_KEY);
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  }

  // Migra datos del sistema anterior (localStorage) la primera vez que se
  // carga esta version. Solo borra la copia vieja despues de confirmar que
  // la escritura en IndexedDB se completo correctamente, para no perder
  // nada si algo falla a mitad de camino.
  function migrateLegacyDataIfNeeded() {
    var legacyRaw;
    try { legacyRaw = localStorage.getItem(LEGACY_LOCALSTORAGE_KEY); } catch (e) { legacyRaw = null; }
    if (!legacyRaw) return Promise.resolve();

    var legacyData;
    try { legacyData = JSON.parse(legacyRaw); } catch (e) { return Promise.resolve(); }

    return idbGet().then(function (existing) {
      if (existing) return; // Ya se migro antes; no pisar datos mas nuevos en IndexedDB.
      return idbSet(legacyData).then(function () {
        try { localStorage.removeItem(LEGACY_LOCALSTORAGE_KEY); } catch (e) { /* no critico */ }
      });
    });
  }

  return {
    ready: migrateLegacyDataIfNeeded(),
    load: idbGet,
    save: idbSet,
    clear: idbClear,
  };
})();

/* ==========================================================================
   MODO EDICION
   Permite editar textos, metricas e imagenes del informe directamente desde
   la interfaz (sin tocar el HTML) y guardar los cambios en IndexedDB.
     1. Deteccion automatica de todo el contenido editable (texto e imagenes)
     2. Restauracion de cambios guardados al abrir el informe
     3. Alternar Modo Edicion (contenteditable)
     4. Reemplazo de imagenes con un clic
     5. Guardar cambios (IndexedDB)
     6. Restablecer plantilla original
   ========================================================================== */
(function () {
  "use strict";

  var reportRoot = document.querySelector(".report");
  if (!reportRoot) return;

  var body = document.body;

  /* 1. Deteccion automatica de contenido editable ----------------------------- */
  // Se consideran "editables" los elementos que solo contienen texto (y, como
  // mucho, iconos SVG). Los contenedores de layout (cards, grillas, etc.) se
  // recorren hacia abajo hasta encontrar esos bloques de texto reales, asi que
  // no hace falta marcar nada a mano en el HTML.
  var SKIP_TAGS = { SVG: true, IMG: true, BUTTON: true, INPUT: true, SCRIPT: true, STYLE: true, TEXTAREA: true };

  var editableEls = [];
  var imageEls = [];

  function hasDirectText(el) {
    for (var i = 0; i < el.childNodes.length; i++) {
      var node = el.childNodes[i];
      if (node.nodeType === 3 && node.textContent.trim().length > 0) return true;
    }
    return false;
  }

  function meaningfulChildren(el) {
    var out = [];
    for (var i = 0; i < el.children.length; i++) {
      if (!SKIP_TAGS[el.children[i].tagName]) out.push(el.children[i]);
    }
    return out;
  }

  function collectEditable(root) {
    for (var i = 0; i < root.children.length; i++) {
      var el = root.children[i];
      if (SKIP_TAGS[el.tagName] || el.hasAttribute("data-lightbox")) continue;

      var meaningful = meaningfulChildren(el);

      if (meaningful.length === 0) {
        if (el.textContent.trim().length > 0) editableEls.push(el);
        continue;
      }

      if (hasDirectText(el)) {
        editableEls.push(el);
        continue;
      }

      collectEditable(el);
    }
  }

  collectEditable(reportRoot);
  reportRoot.querySelectorAll("img").forEach(function (img) { imageEls.push(img); });

  editableEls.forEach(function (el, index) {
    el.setAttribute("data-edit-id", "t" + index);
    // Evita que se pueda borrar un icono SVG mientras se edita el texto que lo acompaña
    el.querySelectorAll("svg").forEach(function (svg) { svg.setAttribute("contenteditable", "false"); });
  });
  imageEls.forEach(function (img, index) { img.setAttribute("data-img-id", "i" + index); });

  /* 2. Restaurar cambios guardados al abrir el informe -------------------------- */
  function applyState(data) {
    if (!data) return;
    if (data.text) {
      Object.keys(data.text).forEach(function (id) {
        var el = reportRoot.querySelector('[data-edit-id="' + id + '"]');
        if (el) el.innerHTML = data.text[id];
      });
    }
    if (data.images) {
      Object.keys(data.images).forEach(function (id) {
        var img = reportRoot.querySelector('[data-img-id="' + id + '"]');
        if (img) img.src = data.images[id];
      });
    }
    if (data.framing) {
      Object.keys(data.framing).forEach(function (id) {
        var img = reportRoot.querySelector('[data-img-id="' + id + '"]');
        if (!img) return;
        var f = data.framing[id];
        var apply = function () { applyFraming(img, f.zoom, f.panX, f.panY); };
        // El calculo del encuadre necesita las dimensiones reales de la foto
        // (naturalWidth/naturalHeight): si todavia no termino de decodificar,
        // se espera a que cargue antes de aplicarlo.
        if (img.complete && img.naturalWidth) apply();
        else img.addEventListener("load", apply, { once: true });
      });
    }
  }

  function loadSavedChanges() {
    return IronTowerStorage.ready
      .then(function () { return IronTowerStorage.load(); })
      .then(applyState)
      .catch(function () { /* sin datos guardados o IndexedDB no disponible */ });
  }

  loadSavedChanges();

  /* 3. Alternar Modo Edicion ---------------------------------------------------- */
  var editToggleBtn = document.getElementById("editModeToggle");
  var editToggleLabel = document.getElementById("editModeToggleLabel");
  var saveBtn = document.getElementById("saveChangesBtn");
  var resetBtn = document.getElementById("resetChangesBtn");
  var fileInput = document.getElementById("imageUploadInput");
  var activeImageTarget = null;

  function setEditing(isEditing) {
    body.classList.toggle("is-editing", isEditing);
    editableEls.forEach(function (el) {
      if (isEditing) el.setAttribute("contenteditable", "true");
      else el.removeAttribute("contenteditable");
    });
    if (editToggleLabel) editToggleLabel.textContent = isEditing ? "Finalizar edición" : "Editar contenido";
    if (editToggleBtn) editToggleBtn.classList.toggle("is-active", isEditing);
    if (!isEditing) exitReframeMode();
  }

  if (editToggleBtn) {
    editToggleBtn.addEventListener("click", function () {
      setEditing(!body.classList.contains("is-editing"));
    });
  }

  // Enter confirma y cierra la edicion en bloques de una sola linea (todo
  // menos los parrafos <p>, donde el salto de linea es contenido valido).
  editableEls.forEach(function (el) {
    el.addEventListener("keydown", function (event) {
      if (event.key === "Enter" && el.tagName !== "P") {
        event.preventDefault();
        el.blur();
      }
    });
  });

  /* 4. Reemplazo de imagenes con un clic ------------------------------------------ */
  // Algunas fotos (portada, hero de resumen, reels destacados) tienen un
  // degrade, boton de play u otro elemento decorativo encima para que el
  // texto/icono se lea bien; si el clic cae ahi, se redirige a la imagen
  // real asociada en vez de no hacer nada.
  var IMAGE_OVERLAY_SELECTOR = ".cover-hero__overlay, .reel-card__play, .resumen-hero__media";

  function resolveImageTarget(el) {
    if (el.tagName === "IMG") return el;
    if (!el.closest) return null;

    var overlay = el.closest(IMAGE_OVERLAY_SELECTOR);
    if (!overlay) return null;

    // El overlay puede ser el propio contenedor de la foto (resumen-hero__media)
    // o un elemento decorativo hermano de la imagen (cover-hero__overlay,
    // reel-card__play): en ambos casos, la imagen real esta en el mismo bloque.
    var scope = overlay.classList.contains("resumen-hero__media") ? overlay : overlay.parentElement;
    return scope ? scope.querySelector("img") : null;
  }

  // Se usa la fase de "captura" para interceptar el clic antes que el lightbox
  // de la galeria, y asi abrir el selector de archivos en su lugar. El clic
  // se demora un instante: si llega un doble clic justo despues, se cancela
  // y en vez de reemplazar la foto se entra en Modo Encuadre (ver 4b).
  var singleClickTimer = null;

  document.addEventListener("click", function (event) {
    if (!body.classList.contains("is-editing")) return;
    var imgTarget = resolveImageTarget(event.target);
    if (!imgTarget || !reportRoot.contains(imgTarget)) return;

    event.preventDefault();
    event.stopPropagation();

    // La imagen que ya esta en Modo Encuadre no debe abrir el selector de
    // archivos al hacer clic/arrastrar: ese clic es parte de la interaccion
    // de mover/soltar, no un pedido de reemplazo.
    if (imgTarget === activeReframeImg) return;

    clearTimeout(singleClickTimer);
    singleClickTimer = setTimeout(function () {
      activeImageTarget = imgTarget;
      if (fileInput) fileInput.click();
    }, 220);
  }, true);

  if (fileInput) {
    fileInput.addEventListener("change", function () {
      var file = fileInput.files && fileInput.files[0];
      var target = activeImageTarget;
      if (!file || !target) return;

      var reader = new FileReader();
      reader.onload = function (event) {
        target.src = event.target.result;
        // Una foto nueva no hereda el encuadre (zoom/posicion) de la anterior.
        clearFraming(target);
        if (activeImageTarget === target) activeImageTarget = null;
      };
      reader.readAsDataURL(file);
      fileInput.value = "";
    });
  }

  /* 4b. Editar encuadre: mover y hacer zoom de la foto dentro del marco ------------
     El marco (el contenedor de la imagen) nunca cambia de tamaño ni de
     posicion: solo se resalta con un borde naranja. La foto de adentro se
     mueve y se escala con "transform" (translate % + scale), que no afecta
     el layout de la pagina en absoluto. Doble clic entra al modo; un clic
     afuera del marco, Escape o el boton "Cerrar" lo cierran. */
  var reframeToolbar = document.getElementById("reframeToolbar");
  var reframeChangeBtn = document.getElementById("reframeChangeBtn");
  var reframeZoomInBtn = document.getElementById("reframeZoomInBtn");
  var reframeZoomOutBtn = document.getElementById("reframeZoomOutBtn");
  var reframeResetBtn = document.getElementById("reframeResetBtn");
  var reframeCloseBtn = document.getElementById("reframeCloseBtn");

  var REFRAME_MIN_ZOOM = 1;
  var REFRAME_MAX_ZOOM = 4;
  var activeReframeImg = null;
  var activeReframeFrame = null;
  var isPanningImage = false;
  var panStartState = null; // { mouseX, mouseY, panX, panY, zoom }

  // Solo se puede encuadrar una imagen que se recorta con object-fit:cover
  // (las que usan "contain", como los logos, no aplican: no hay nada para
  // recortar y agrandarlas solo las deformaria fuera del marco).
  function isReframable(img) {
    return !!img && !!img.parentElement && getComputedStyle(img).objectFit === "cover";
  }

  function getFraming(img) {
    return {
      zoom: parseFloat(img.getAttribute("data-frame-zoom")) || 1,
      panX: parseFloat(img.getAttribute("data-frame-pan-x")) || 0,
      panY: parseFloat(img.getAttribute("data-frame-pan-y")) || 0,
    };
  }

  function clearFraming(img) {
    img.removeAttribute("data-frame-zoom");
    img.removeAttribute("data-frame-pan-x");
    img.removeAttribute("data-frame-pan-y");
    img.style.transform = "";
  }

  // Cuanto se puede mover la imagen (en % del marco) sin dejar un hueco vacio,
  // segun la proporcion real de la foto cargada y el zoom actual.
  function computeMaxPanPercent(img, frame, zoom) {
    var frameW = frame.clientWidth;
    var frameH = frame.clientHeight;
    var imgW = img.naturalWidth;
    var imgH = img.naturalHeight;
    if (!frameW || !frameH || !imgW || !imgH) return { x: 0, y: 0 };

    var frameRatio = frameW / frameH;
    var imgRatio = imgW / imgH;
    var ratioW = 1;
    var ratioH = 1;

    if (imgRatio > frameRatio) {
      ratioW = imgRatio / frameRatio; // la imagen sobra a lo ancho a zoom 1
    } else {
      ratioH = frameRatio / imgRatio; // la imagen sobra a lo alto a zoom 1
    }

    return {
      x: Math.max(0, (ratioW * zoom - 1) / 2 * 100),
      y: Math.max(0, (ratioH * zoom - 1) / 2 * 100),
    };
  }

  function applyFraming(img, zoom, panX, panY) {
    var frame = img.parentElement;
    zoom = Math.min(REFRAME_MAX_ZOOM, Math.max(REFRAME_MIN_ZOOM, zoom));

    var maxPan = computeMaxPanPercent(img, frame, zoom);
    panX = Math.min(maxPan.x, Math.max(-maxPan.x, panX));
    panY = Math.min(maxPan.y, Math.max(-maxPan.y, panY));

    img.setAttribute("data-frame-zoom", zoom.toFixed(4));
    img.setAttribute("data-frame-pan-x", panX.toFixed(4));
    img.setAttribute("data-frame-pan-y", panY.toFixed(4));
    img.style.transform = "translate(" + panX.toFixed(4) + "%, " + panY.toFixed(4) + "%) scale(" + zoom.toFixed(4) + ")";
  }

  function positionReframeToolbar() {
    if (!reframeToolbar || !activeReframeFrame) return;
    var rect = activeReframeFrame.getBoundingClientRect();
    var toolbarRect = reframeToolbar.getBoundingClientRect();

    var top = rect.top - toolbarRect.height - 10;
    if (top < 8) top = Math.min(rect.bottom + 10, window.innerHeight - toolbarRect.height - 8);

    var left = rect.left + rect.width / 2 - toolbarRect.width / 2;
    left = Math.min(Math.max(8, left), window.innerWidth - toolbarRect.width - 8);

    reframeToolbar.style.top = top + "px";
    reframeToolbar.style.left = left + "px";
  }

  function enterReframeMode(img) {
    if (!isReframable(img) || activeReframeImg === img) return;
    exitReframeMode();

    activeReframeImg = img;
    activeReframeFrame = img.parentElement;
    activeReframeFrame.setAttribute("data-reframe-active", "true");
    img.draggable = false;

    if (reframeToolbar) {
      reframeToolbar.hidden = false;
      positionReframeToolbar();
    }
  }

  function exitReframeMode() {
    if (activeReframeFrame) {
      activeReframeFrame.removeAttribute("data-reframe-active");
      activeReframeFrame.classList.remove("is-panning");
    }
    activeReframeImg = null;
    activeReframeFrame = null;
    isPanningImage = false;
    panStartState = null;
    if (reframeToolbar) reframeToolbar.hidden = true;
  }

  function adjustReframeZoom(delta) {
    if (!activeReframeImg) return;
    var current = getFraming(activeReframeImg);
    applyFraming(activeReframeImg, current.zoom + delta, current.panX, current.panY);
  }

  // Doble clic sobre una foto: entra en Modo Encuadre (usa la misma
  // resolucion de imagen que el reemplazo por clic, incluidos los overlays
  // de portada/reels/hero de resumen).
  document.addEventListener("dblclick", function (event) {
    if (!body.classList.contains("is-editing")) return;
    var imgTarget = resolveImageTarget(event.target);
    if (!imgTarget || !reportRoot.contains(imgTarget) || !isReframable(imgTarget)) return;

    clearTimeout(singleClickTimer);
    event.preventDefault();
    event.stopPropagation();
    enterReframeMode(imgTarget);
  }, true);

  // Arrastrar para mover la foto dentro del marco (solo la imagen activa)
  document.addEventListener("mousedown", function (event) {
    if (!activeReframeImg) return;
    if (resolveImageTarget(event.target) !== activeReframeImg) return;

    event.preventDefault();
    isPanningImage = true;
    activeReframeFrame.classList.add("is-panning");
    var current = getFraming(activeReframeImg);
    panStartState = {
      mouseX: event.clientX,
      mouseY: event.clientY,
      panX: current.panX,
      panY: current.panY,
      zoom: current.zoom,
    };
  });

  document.addEventListener("mousemove", function (event) {
    if (!isPanningImage || !activeReframeImg || !panStartState) return;
    var frameRect = activeReframeFrame.getBoundingClientRect();
    var dxPercent = ((event.clientX - panStartState.mouseX) / frameRect.width) * 100;
    var dyPercent = ((event.clientY - panStartState.mouseY) / frameRect.height) * 100;
    applyFraming(activeReframeImg, panStartState.zoom, panStartState.panX + dxPercent, panStartState.panY + dyPercent);
  });

  document.addEventListener("mouseup", function () {
    if (!isPanningImage) return;
    isPanningImage = false;
    panStartState = null;
    if (activeReframeFrame) activeReframeFrame.classList.remove("is-panning");
  });

  // Rueda del mouse sobre el marco activo: zoom
  document.addEventListener("wheel", function (event) {
    if (!activeReframeImg || !activeReframeFrame || !activeReframeFrame.contains(event.target)) return;
    event.preventDefault();
    adjustReframeZoom(event.deltaY < 0 ? 0.1 : -0.1);
  }, { passive: false });

  if (reframeZoomInBtn) reframeZoomInBtn.addEventListener("click", function () { adjustReframeZoom(0.25); });
  if (reframeZoomOutBtn) reframeZoomOutBtn.addEventListener("click", function () { adjustReframeZoom(-0.25); });

  if (reframeResetBtn) {
    reframeResetBtn.addEventListener("click", function () {
      if (activeReframeImg) applyFraming(activeReframeImg, 1, 0, 0);
    });
  }

  if (reframeChangeBtn) {
    reframeChangeBtn.addEventListener("click", function () {
      if (!activeReframeImg || !fileInput) return;
      activeImageTarget = activeReframeImg;
      fileInput.click();
    });
  }

  if (reframeCloseBtn) reframeCloseBtn.addEventListener("click", exitReframeMode);

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && activeReframeImg) exitReframeMode();
  });

  // Cierra el Modo Encuadre si se hace clic afuera del marco activo y del panel
  document.addEventListener("click", function (event) {
    if (!activeReframeFrame) return;
    if (activeReframeFrame.contains(event.target)) return;
    if (reframeToolbar && reframeToolbar.contains(event.target)) return;
    exitReframeMode();
  }, true);

  window.addEventListener("scroll", function () { if (activeReframeImg) positionReframeToolbar(); }, true);
  window.addEventListener("resize", function () { if (activeReframeImg) positionReframeToolbar(); });

  /* 5. Guardar cambios (IndexedDB) ---------------------------------------------- */
  function collectState() {
    var data = { text: {}, images: {}, framing: {} };

    editableEls.forEach(function (el) {
      data.text[el.getAttribute("data-edit-id")] = el.innerHTML;
    });
    imageEls.forEach(function (img) {
      var imgId = img.getAttribute("data-img-id");
      if (img.src.indexOf("data:") === 0) {
        data.images[imgId] = img.src;
      }
      if (img.hasAttribute("data-frame-zoom") || img.hasAttribute("data-frame-pan-x") || img.hasAttribute("data-frame-pan-y")) {
        data.framing[imgId] = getFraming(img);
      }
    });

    return data;
  }

  function saveChanges() {
    var data = collectState();

    return IronTowerStorage.save(data)
      .then(function () { showToast("Cambios guardados correctamente."); })
      .catch(function () {
        showToast("No se pudo guardar: el almacenamiento del navegador está lleno. Probá liberar espacio en disco o usar imágenes más livianas.", true);
      });
  }

  if (saveBtn) saveBtn.addEventListener("click", saveChanges);

  /* 6. Restablecer plantilla original ------------------------------------------------ */
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      var confirmed = window.confirm("¿Restablecer el informe a su versión original? Se perderán todos los cambios guardados.");
      if (!confirmed) return;
      IronTowerStorage.clear()
        .catch(function () { /* almacenamiento no disponible */ })
        .then(function () { window.location.reload(); });
    });
  }

  /* Aviso flotante de confirmacion ------------------------------------------------------ */
  var toastEl = document.getElementById("editToast");
  var toastTimer = null;

  function showToast(message, isError) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.toggle("is-error", !!isError);
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 3200);
  }
})();
