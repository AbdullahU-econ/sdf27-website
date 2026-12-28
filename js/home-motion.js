/* ==========================================================================
   HOME PAGE MOTION (index.html only)
   Everything follows the scroll position. The flag stand turns in js/hall-stage.js.
   js/ui-app.js fires sdf:languagechange after it has written the texts.
   Visitors who ask for reduced motion get the finished state of every scene.
   ========================================================================== */
(function () {
  'use strict';

  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var halves = document.querySelectorAll('.meet-half');
  var meet = document.querySelector('.meet-table');
  var table = document.querySelector('.round-table');
  var articles = document.querySelectorAll('[data-negotiate]');
  var stamp = document.querySelector('.stamp');
  var wrap = document.querySelector('.river-wrap');
  var bed = wrap.querySelector('.river-bed');
  var water = wrap.querySelector('.river-water');
  var mark = wrap.querySelector('.river-mark');
  var hall = document.getElementById('hallBackdrop');
  var oldBridge = document.querySelector('.close-photo');
  var riverLength = 0;
  var queued = false;

  root.classList.toggle('can-move', !still);

  function clamp(n) {
    return Math.max(0, Math.min(1, n));
  }

  /* 0 when the element's top is at `from` of the screen height, 1 at `to` */
  function progress(el, from, to) {
    var vh = window.innerHeight;
    return clamp((from * vh - el.getBoundingClientRect().top) / ((from - to) * vh));
  }

  function span(cls, text) {
    var el = document.createElement('span');
    el.className = cls;
    el.textContent = text;
    return el;
  }

  /* "[draft|agreed]" in the texts becomes a bracketed draft that can be swapped */
  function buildText() {
    articles.forEach(function (p) {
      var parts = p.textContent.split(/\[([^|\]]+)\|([^\]]+)\]/);
      p.textContent = '';
      for (var i = 0; i < parts.length; i += 3) {
        p.appendChild(document.createTextNode(parts[i]));
        if (i + 2 >= parts.length) break;
        var deal = span('deal', '');
        var old = span('deal-old', '[' + parts[i + 1] + ']');
        old.setAttribute('aria-hidden', 'true');
        deal.appendChild(old);
        deal.appendChild(span('deal-new', parts[i + 2]));
        p.appendChild(deal);
      }
    });
  }

  function agree(deal, on) {
    deal.classList.toggle('is-agreed', on);
    deal.style.width = (on ? deal.newWidth : deal.oldWidth) + 'px';
  }

  /* Both versions are measured so the page below never jumps when words change */
  function measureText() {
    root.classList.add('is-measuring');
    articles.forEach(function (p) {
      var deals = Array.prototype.slice.call(p.querySelectorAll('.deal'));
      var before = deals.map(function (d) { return d.classList.contains('is-agreed'); });
      p.style.minHeight = '';
      deals.forEach(function (d) {
        d.oldWidth = Math.ceil(d.firstChild.getBoundingClientRect().width) + 1;
        d.newWidth = Math.ceil(d.lastChild.getBoundingClientRect().width) + 1;
      });
      var tallest = 0;
      [false, true].forEach(function (state) {
        deals.forEach(function (d) { agree(d, state); });
        tallest = Math.max(tallest, p.offsetHeight);
      });
      p.style.minHeight = tallest + 'px';
      deals.forEach(function (d, i) { agree(d, still || before[i]); });
      void p.offsetHeight;
    });
    root.classList.remove('is-measuring');
  }

  /* One line runs through the four days and fills with the scroll */
  function measureRiver() {
    var box = wrap.getBoundingClientRect();
    var x = box.width > 900 ? box.width / 2 : 7;
    var d = 'M' + x + ' 0V' + (box.height - 40);
    bed.setAttribute('d', d);
    water.setAttribute('d', d);
    riverLength = box.height - 40;
    water.style.strokeDasharray = riverLength;
    mark.style.left = x + 'px';
  }

  function measure() {
    measureText();
    measureRiver();
    update();
  }

  function update() {
    queued = false;
    var vh = window.innerHeight;
    var joined = still ? 1 : progress(meet, 0.95, 0.3);
    var gap = (1 - joined) * 62;
    /* On wide screens the left half stops short of the text beside it */
    halves[0].style.transform = 'translate3d(' + -(window.innerWidth < 960 ? gap : gap / 3).toFixed(2) + '%,0,0)';
    halves[1].style.transform = 'translate3d(' + gap.toFixed(2) + '%,0,0)';

    var seated = still ? 1 : progress(table, 0.95, 0.3);
    table.style.setProperty('--out', (-(1 - seated) * 90).toFixed(1) + 'px');

    var open = 0;
    document.querySelectorAll('.deal').forEach(function (deal) {
      var r = deal.getBoundingClientRect();
      /* Words further right agree a little later; they reopen only once off screen */
      var line = r.top + r.left * 0.12;
      var agreed = still || line < vh * 0.62 ||
        (deal.classList.contains('is-agreed') && r.top < vh);
      if (agreed !== deal.classList.contains('is-agreed')) agree(deal, agreed);
      if (!agreed) open++;
    });
    stamp.classList.toggle('is-down', !open && (still || stamp.getBoundingClientRect().top < vh * 0.8));

    if (still) return;
    /* Photographs move a little slower than the page */
    if (window.scrollY < vh * 1.3) hall.style.translate = '0 ' + (window.scrollY * 0.22).toFixed(1) + 'px';
    oldBridge.style.translate = '0 ' + ((progress(oldBridge, 1, -0.4) - 1) * 14).toFixed(2) + '%';

    if (!riverLength) return;
    var box = wrap.getBoundingClientRect();
    var sailed = clamp((vh * 0.55 - box.top) / box.height);
    water.style.strokeDashoffset = riverLength * (1 - sailed);
    mark.style.transform = 'translate3d(0,' + (sailed * riverLength).toFixed(1) + 'px,0)';
    wrap.querySelectorAll('.river-day:not(.is-in)').forEach(function (day) {
      if (day.getBoundingClientRect().top < vh * 0.72) day.classList.add('is-in');
    });
  }

  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }

  window.addEventListener('sdf:languagechange', function () {
    buildText();
    measure();
  });
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  if (document.fonts) document.fonts.ready.then(measure);
})();
