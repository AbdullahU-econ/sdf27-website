/* ==========================================================================
   SUB-PAGE MOTION (program, organizers, partnership)
   The table in the page head turns with the scroll, items take their places as they
   come into view, and on the programme page a paper boat sails along the days.
   With reduced motion everything stands in its final place; the boat then marks the day only.
   ========================================================================== */
(function () {
  'use strict';

  var ITEMS = '.program-day, .session-row, .host-line, .team-head, .member, .tier-list, .tier-foot';
  var BOAT = '<span class="day-water" aria-hidden="true"><svg class="day-boat" viewBox="0 0 58 40">' +
    '<path d="M29 2L43 24H15Z" fill="#FFFDF8"></path><path d="M2 20L15 24H43L56 20L46 38H12Z" fill="#ECE7DC"></path></svg></span>';

  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var table = document.querySelector('.head-table');
  var cards = document.querySelectorAll('.institution');
  var nav = document.getElementById('programDayNav');
  var waiting = [];
  var days = [];
  var links = [];
  var water = null;
  var drawn = false;
  var queued = false;

  document.documentElement.classList.toggle('can-move', !still);

  function clamp(n) {
    return Math.max(0, Math.min(1, n));
  }

  /* The boat's place: which day is on screen, and how much of it has passed */
  function sail(vh) {
    var line = vh * 0.45;
    var place = 0;
    var current = 0;
    days.forEach(function (day, i) {
      var r = day.getBoundingClientRect();
      if (r.top > line) return;
      current = i;
      place = i + clamp((line - r.top) / r.height);
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) place = days.length;
    water.style.setProperty('--sailed', (still ? current + 0.5 : place) / days.length);
    links.forEach(function (link, i) {
      if (i === current) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  function update() {
    queued = false;
    var vh = window.innerHeight;
    if (nav && water) sail(vh);
    if (still) return;

    table.style.rotate = (window.scrollY * 0.09).toFixed(2) + 'deg';
    if (cards.length) {
      /* The two institutions come in from both sides and meet */
      var apart = 1 - clamp((vh * 0.98 - cards[0].parentNode.getBoundingClientRect().top) / (vh * 0.34));
      cards[0].style.transform = 'translateX(' + (-38 * apart).toFixed(2) + '%) rotate(' + (-7 * apart).toFixed(2) + 'deg)';
      cards[1].style.transform = 'translateX(' + (38 * apart).toFixed(2) + '%) rotate(' + (7 * apart).toFixed(2) + 'deg)';
    }
    waiting = waiting.filter(function (el) {
      if (el.getBoundingClientRect().top > vh * 0.86) return true;
      el.classList.add('is-in');
      return false;
    });
  }

  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }

  window.addEventListener('sdf:languagechange', function () {
    waiting = Array.prototype.slice.call(document.querySelectorAll(ITEMS));
    if (nav) {
      nav.insertAdjacentHTML('beforeend', BOAT);
      water = nav.querySelector('.day-water');
      links = Array.prototype.slice.call(nav.querySelectorAll('a'));
      days = Array.prototype.slice.call(document.querySelectorAll('.program-day'));
    }
    /* First time: one painted frame at the start position. Later: no replay of what is on screen */
    if (drawn) update();
    else requestAnimationFrame(function () { setTimeout(queue, 120); });
    drawn = true;
  });
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
})();
