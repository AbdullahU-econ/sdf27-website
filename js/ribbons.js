/* ==========================================================================
   WORD RIBBONS (home, organisers, partnership)
   They run in opposite directions, faster while the page scrolls, and rest under the mouse.
   js/ui-app.js fills them and fires sdf:languagechange. They stay still with reduced motion.
   ========================================================================== */
(function () {
  'use strict';

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var box = document.querySelector('.ribbons');
  var tracks = Array.prototype.slice.call(box.querySelectorAll('.ribbon-track'));
  var loops = [];
  var visible = false;
  var hold = false;
  var offset = 0;
  var last = 0;
  var lastY = 0;

  function measure() {
    loops = tracks.map(function (el) { return el.scrollWidth / 2; });
  }

  function frame(now) {
    if (!visible) return;
    var y = window.scrollY;
    offset += (hold ? 0 : Math.min(50, now - last) * 0.045) + Math.abs(y - lastY) * 0.35;
    last = now;
    lastY = y;
    tracks.forEach(function (el, i) {
      if (!loops[i]) return;
      var x = offset % loops[i];
      el.style.transform = 'translate3d(' + (i % 2 ? x - loops[i] : -x).toFixed(1) + 'px,0,0)';
    });
    requestAnimationFrame(frame);
  }

  box.addEventListener('pointerover', function (e) { hold = e.pointerType === 'mouse'; });
  box.addEventListener('pointerleave', function () { hold = false; });
  new IntersectionObserver(function (entries) {
    var now = entries[entries.length - 1].isIntersecting;
    if (now && !visible) {
      last = performance.now();
      lastY = window.scrollY;
      requestAnimationFrame(frame);
    }
    visible = now;
  }).observe(tracks[0].parentNode);

  window.addEventListener('sdf:languagechange', measure);
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  if (document.fonts) document.fonts.ready.then(measure);
})();
