/* ==========================================================================
   HOME PAGE MOTION (index.html only)
   Everything follows the scroll position; only the country cards drift by themselves.
   js/ui-app.js fires sdf:languagechange after it has written the texts.
   Visitors who ask for reduced motion get the finished state of every scene.
   ========================================================================== */
(function () {
  'use strict';

  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var halves = document.querySelectorAll('.meet-half');
  var meet = document.querySelector('.meet-table');
  var cards = document.querySelector('.cards-row');
  var table = document.querySelector('.round-table');
  var articles = document.querySelectorAll('[data-negotiate]');
  var stamp = document.querySelector('.stamp');
  var wrap = document.querySelector('.river-wrap');
  var bed = wrap.querySelector('.river-bed');
  var water = wrap.querySelector('.river-water');
  var boat = wrap.querySelector('.boat');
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

  /* The river bends from bank to bank and passes under every bridge */
  function measureRiver() {
    var box = wrap.getBoundingClientRect();
    var wide = box.width > 900;
    var bend = wide ? 150 : 90;
    var x = box.width / 2;
    var y = 0;
    var side = 1;
    var d = 'M' + x + ' 0';
    var stops = Array.prototype.map.call(wrap.querySelectorAll('.bridge'), function (b) {
      /* offsets ignore the entrance transform */
      return b.parentNode.offsetTop + b.parentNode.parentNode.offsetTop +
        (wide ? b.parentNode.offsetHeight / 2 : 100);
    });
    stops.push(box.height + 60);
    stops.forEach(function (next) {
      var step = (next - y) / 3;
      d += 'C' + [x + bend * side, y + step, x + bend * side, next - step, x, next].join(' ');
      y = next;
      side = -side;
    });
    bed.setAttribute('d', d);
    water.setAttribute('d', d);
    bed.style.strokeWidth = wide ? 128 : 96;
    water.style.strokeWidth = wide ? 96 : 70;
    riverLength = water.getTotalLength();
    water.style.strokeDasharray = riverLength;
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

    if (still || !riverLength) return;
    var box = wrap.getBoundingClientRect();
    var sailed = clamp((vh * 0.55 - box.top) / box.height);
    var point = water.getPointAtLength(sailed * riverLength);
    var ahead = water.getPointAtLength(Math.min(riverLength, sailed * riverLength + 40));
    water.style.strokeDashoffset = riverLength * (1 - clamp(sailed + 0.12));
    boat.style.transform = 'translate3d(' + point.x.toFixed(1) + 'px,' + point.y.toFixed(1) + 'px,0) rotate(' +
      ((ahead.x - point.x) * 0.45).toFixed(1) + 'deg)';
    wrap.querySelectorAll('.river-day:not(.is-in)').forEach(function (day) {
      if (day.getBoundingClientRect().top < vh * 0.72) day.classList.add('is-in');
    });
  }

  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }

  /* Cards drift slowly, faster while the page scrolls, and turn back at the ends.
     The row stays a normal scroller: swipe, wheel and keyboard focus keep working. */
  function driftCards() {
    var visible = false;
    var hold = false;
    var restUntil = 0;
    var dir = 1;
    var pos = 0;
    var last = 0;
    var lastY = 0;

    function frame(now) {
      if (!visible) return;
      var dt = Math.min(50, now - last);
      var y = window.scrollY;
      last = now;
      if (Math.abs(cards.scrollLeft - pos) > 2) {
        pos = cards.scrollLeft;
        restUntil = now + 2500;
      }
      if (!hold && now > restUntil) {
        var max = cards.scrollWidth - cards.clientWidth;
        pos += dir * (dt * 0.04 + Math.abs(y - lastY) * 0.4);
        if (pos >= max || pos <= 0) {
          pos = Math.max(0, Math.min(max, pos));
          dir = pos ? -1 : 1;
        }
        cards.scrollLeft = pos;
      }
      lastY = y;
      requestAnimationFrame(frame);
    }

    cards.addEventListener('pointerenter', function () { hold = true; });
    cards.addEventListener('pointerleave', function () { hold = cards.contains(document.activeElement); });
    cards.addEventListener('focusin', function () { hold = true; });
    cards.addEventListener('focusout', function () { hold = false; });
    new IntersectionObserver(function (entries) {
      var now = entries[entries.length - 1].isIntersecting;
      if (now && !visible) {
        last = performance.now();
        lastY = window.scrollY;
        requestAnimationFrame(frame);
      }
      visible = now;
    }).observe(cards);
  }

  window.addEventListener('sdf:languagechange', function () {
    buildText();
    measure();
  });
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  if (document.fonts) document.fonts.ready.then(measure);
  if (!still) driftCards();
})();
