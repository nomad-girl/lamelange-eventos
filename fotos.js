/* ============================================================
   Fotos guardables — La Melange
   Las fotos del sitio son fondos CSS (background-image), y el navegador
   no ofrece "Guardar imagen" / "Copiar imagen" sobre un fondo.
   Este script pone encima de cada una un <img> real y transparente con la
   misma foto: el diseño no cambia, y botón derecho (o mantener apretado
   en el celular) muestra el menú normal del navegador.
   Funciona solo con cualquier foto nueva puesta como style="background-image:url(...)".

   window.fotoMenuAbierto(): true mientras está abierto el menú del botón
   derecho. Las galerías que rotan solas lo consultan para no cambiar la
   foto justo cuando la están guardando.
   ============================================================ */
(function () {
  var SEL = '[style*="background-image"]';

  function urlDe(el) {
    var m = (el.style.backgroundImage || '').match(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/);
    return m ? (m[1] || m[2] || m[3] || '').trim() : '';
  }

  function sync(el) {
    var url = urlDe(el), img = el._foto;
    if (!url) { if (img) { img.remove(); el._foto = null; } return; }
    if (!img || img.parentNode !== el) {
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      img = document.createElement('img');
      img.className = 'foto-real';
      img.alt = '';
      img.setAttribute('aria-hidden', 'true');
      img.loading = 'lazy';
      el._foto = img;
      el.insertBefore(img, el.firstChild);   // primero: flechas y botones quedan arriba
    }
    if (img.getAttribute('src') !== url) img.src = url;
  }

  function scan(root) {
    if (root.nodeType !== 1) return;
    if (root.matches(SEL)) sync(root);
    root.querySelectorAll(SEL).forEach(sync);
  }

  scan(document.body);
  new MutationObserver(function (muts) {
    muts.forEach(function (m) {
      if (m.type === 'attributes') { if (m.target._foto || m.target.matches(SEL)) sync(m.target); }
      else m.addedNodes.forEach(scan);
    });
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });

  /* Menú abierto: desde el botón derecho hasta que el mouse o el teclado vuelven a la página */
  var abierto = false, desde = 0;
  document.addEventListener('contextmenu', function (e) {
    abierto = !!(e.target.classList && e.target.classList.contains('foto-real'));
    desde = Date.now();
  }, true);
  ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) {
    document.addEventListener(ev, function () { if (abierto && Date.now() - desde > 300) abierto = false; }, { capture: true, passive: true });
  });
  window.fotoMenuAbierto = function () { return abierto; };
})();
