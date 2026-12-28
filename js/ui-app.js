/* ==========================================================================
   SARAJEVO DIPLOMACY FORUM ’27 — V2 EDITORIAL UI & INTERACTION CONTROLLER
   Global Namespace : window.SDFApp (classic JS, 100% file:/// safe)
   Integrates       : window.SDF_COUNTRIES, window.SDF_FLAGS_SVG,
                      window.SDF_I18N, window.SDF_DELEGATIONS, window.SDF3DCamera
   Custom Events    : sdf:countrychange, sdf:open-dossier
   ========================================================================== */
(function (global) {
  'use strict';

  var STORAGE_LANG_KEY = 'sdf27_lang_v2';
  var STORAGE_INTRO_KEY = 'sdf27_intro_seen_v2';
  var STORAGE_DISPATCH_KEY = 'sdf27_dispatches_v2';
  var SUMMIT_OPENING_ISO = '2027-05-03T09:00:00+02:00';

  var state = {
    lang: 'en',
    activeCode: 'BIH',
    activeIndex: 0,
    drawerOpen: false,
    drawerCode: 'BIH',
    drawerCommittee: 'foreign',
    fihristOpen: false,
    dispatchTrack: 'sim',
    introRunning: false,
    introTimers: []
  };

  /* ------------------------------------------------------------------------
     SAFE STORAGE & HELPERS
     ------------------------------------------------------------------------ */
  function safeGetStorage(key) {
    try {
      return global.localStorage ? global.localStorage.getItem(key) : null;
    } catch (_) {
      return null;
    }
  }

  function safeSetStorage(key, val) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(key, val);
      }
    } catch (_) {
      /* ignore file:/// storage restriction if any */
    }
  }

  function prefersReducedMotion() {
    try {
      return Boolean(
        global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    } catch (_) {
      return false;
    }
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getDict(lang) {
    var root = global.SDF_I18N || {};
    return root[lang] || root.en || {};
  }

  function resolvePath(obj, path) {
    if (!obj || !path) return undefined;
    var parts = path.split('.');
    var cur = obj;
    for (var i = 0; i < parts.length; i++) {
      if (cur == null) return undefined;
      cur = cur[parts[i]];
    }
    return cur;
  }

  function t(path, fallback) {
    var val = resolvePath(getDict(state.lang), path);
    if (val !== undefined && val !== null) return val;
    var enVal = resolvePath(getDict('en'), path);
    if (enVal !== undefined && enVal !== null) return enVal;
    return fallback !== undefined ? fallback : '';
  }

  function getCountries() {
    if (Array.isArray(global.SDF_COUNTRIES) && global.SDF_COUNTRIES.length > 0) {
      return global.SDF_COUNTRIES;
    }
    /* js/flags-data.js owns the list; fall back to the dossiers if it is missing */
    return Object.keys(global.SDF_DELEGATIONS || {}).map(function (code, i) {
      return { index: i, code: code };
    });
  }

  function getDelegation(code) {
    var all = global.SDF_DELEGATIONS || {};
    var entry = all[code] || all.BIH || {};
    return entry[state.lang] || entry.en || {
      name: code,
      officialName: code,
      roleTag: '',
      capital: '',
      nexus: '',
      statusBadge: '',
      statusDetail: '',
      committees: { foreign: '', justice: '', humanitarian: '' }
    };
  }

  function renderFlagInto(container, code, altLabel) {
    if (!container) return;
    var flags = global.SDF_FLAGS_SVG || {};
    var src = flags[code];
    if (src && src.indexOf('data:image/svg+xml') === 0) {
      container.innerHTML =
        '<img src="' + escapeHtml(src) + '" alt="' + escapeHtml(altLabel || code) + '" loading="eager" decoding="async" />';
      return;
    }
    var inlineFlags = global.SDF_FLAGS_INLINE_SVG || {};
    if (inlineFlags[code]) {
      container.innerHTML = inlineFlags[code];
      return;
    }
    if (src && src.indexOf('<svg') !== -1) {
      container.innerHTML = src;
    }
  }

  function syncBodyScrollLock() {
    var locked = state.drawerOpen || state.fihristOpen;
    document.body.classList.toggle('is-modal-open', locked);
  }

  /* ------------------------------------------------------------------------
     TRILINGUAL I18N APPLICATION (EN | BS | TR)
     ------------------------------------------------------------------------ */
  function applyStaticTranslations() {
    var dict = getDict(state.lang);
    document.documentElement.lang = state.lang;
    /* Sub-pages name their own title via <html data-title-key="..."> */
    var titleKey = document.documentElement.getAttribute('data-title-key');
    if (titleKey) {
      document.title = t(titleKey) + ' · Sarajevo Diplomacy Forum ’27';
    } else if (dict.metaTitle) {
      document.title = dict.metaTitle;
    }

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var key = el.getAttribute('data-i18n');
      var val = resolvePath(dict, key);
      if (typeof val === 'string') {
        el.textContent = val;
      }
    }

    var ariaNodes = document.querySelectorAll('[data-i18n-aria]');
    for (var j = 0; j < ariaNodes.length; j++) {
      var aEl = ariaNodes[j];
      var aKey = aEl.getAttribute('data-i18n-aria');
      var aVal = resolvePath(dict, aKey);
      if (typeof aVal === 'string') {
        aEl.setAttribute('aria-label', aVal);
      }
    }

    var langActiveEl = document.getElementById('langActiveCode');
    if (langActiveEl) {
      langActiveEl.textContent = state.lang.toUpperCase();
    }

    var langBtns = document.querySelectorAll('[data-lang-btn]');
    for (var k = 0; k < langBtns.length; k++) {
      var btn = langBtns[k];
      var bLang = btn.getAttribute('data-lang-btn');
      var isAct = bLang === state.lang;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    }

    var copyBtn = document.getElementById('copyDispatchReceiptBtn');
    if (copyBtn) {
      var copyLabels = { en: 'Copy Receipt', bs: 'Kopiraj potvrdu', tr: 'Belgeyi Kopyala' };
      copyBtn.textContent = copyLabels[state.lang] || copyLabels.en;
    }
  }

  function setLanguage(lang) {
    if (lang !== 'en' && lang !== 'bs' && lang !== 'tr') {
      lang = 'en';
    }
    state.lang = lang;
    safeSetStorage(STORAGE_LANG_KEY, lang);

    applyStaticTranslations();
    renderChamberRail();
    renderFihristDelegations();
    renderProgram();
    renderHomeCountry();
    labelHeroVideo();
    openSeat();
    renderTeams();
    renderDelegationDrawerContent();
    populateDispatchTrackOptions();
    renderFormTrack();
    global.dispatchEvent(new CustomEvent('sdf:languagechange'));
  }

  /* ------------------------------------------------------------------------
     CHAMBER FLAG RAIL
     ------------------------------------------------------------------------ */
  function renderChamberRail() {
    var rail = document.getElementById('chamberRail');
    if (!rail) return;
    var list = getCountries();
    rail.innerHTML = '';
    for (var i = 0; i < list.length; i++) {
      var name = getDelegation(list[i].code).name || list[i].code;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chamber-rail-btn';
      btn.setAttribute('data-code', list[i].code);
      btn.setAttribute('aria-label', name);
      btn.title = name;
      var flag = document.createElement('span');
      flag.className = 'chamber-rail-flag';
      flag.setAttribute('aria-hidden', 'true');
      renderFlagInto(flag, list[i].code, name);
      btn.appendChild(flag);
      rail.appendChild(btn);
    }
    syncChamberRail();
  }

  function syncChamberRail() {
    var rail = document.getElementById('chamberRail');
    if (!rail) return;
    for (var i = 0; i < rail.children.length; i++) {
      var btn = rail.children[i];
      var on = btn.getAttribute('data-code') === state.activeCode;
      if (on) {
        btn.setAttribute('aria-current', 'true');
        rail.scrollTo({
          left: btn.offsetLeft - (rail.clientWidth - btn.offsetWidth) / 2,
          behavior: prefersReducedMotion() ? 'auto' : 'smooth'
        });
      } else {
        btn.removeAttribute('aria-current');
      }
    }
  }

  function triggerSoftFade(el) {
    if (!el || prefersReducedMotion()) return;
    el.classList.remove('sdf-panel-fade');
    void el.offsetWidth;
    el.classList.add('sdf-panel-fade');
  }

  function setActiveCountryByCode(code, idx) {
    if (!code) return;
    var changed = code !== state.activeCode;
    state.activeCode = code;
    state.drawerCode = code;
    if (typeof idx === 'number') {
      state.activeIndex = idx;
    } else {
      var list = getCountries();
      for (var i = 0; i < list.length; i++) {
        if (list[i].code === code) {
          state.activeIndex = i;
          break;
        }
      }
    }
    syncChamberRail();
    renderDelegationDrawerContent();
    if (changed && state.drawerOpen) {
      var dossierBody = document.querySelector('.chamber-dossier-body');
      if (dossierBody) {
        dossierBody.scrollTop = 0;
        triggerSoftFade(dossierBody);
      }
    }
  }

  /* ------------------------------------------------------------------------
     PROTOCOL INDEX (FIHRIST) OVERLAY
     ------------------------------------------------------------------------ */
  function renderFihristDelegations() {
    var grid = document.getElementById('indexDelegationGrid');
    if (!grid) return;
    var countries = getCountries();
    var flags = global.SDF_FLAGS_SVG || {};
    var html = '';

    for (var i = 0; i < countries.length; i++) {
      var code = countries[i].code;
      var del = getDelegation(code);
      var flagSrc = flags[code] || '';
      html +=
        '<button type="button" class="fihrist-country-btn" data-fihrist-country="' +
        escapeHtml(code) +
        '">' +
        '<span class="fihrist-flag-thumb">' +
        (flagSrc
          ? '<img src="' + escapeHtml(flagSrc) + '" alt="' + escapeHtml(del.name) + '" loading="lazy" />'
          : '') +
        '</span>' +
        '<span class="fihrist-country-meta">' +
        '<span class="fihrist-country-code">' +
        escapeHtml(code) +
        '</span>' +
        '<span class="fihrist-country-name">' +
        escapeHtml(del.name) +
        '</span>' +
        '</span>' +
        '</button>';
    }
    grid.innerHTML = html;
  }

  function openProtocolIndex() {
    var overlay = document.getElementById('protocolIndexOverlay');
    if (!overlay) return;
    state.fihristOpen = true;
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    var trigger = document.getElementById('navIndexBtn');
    if (trigger) trigger.setAttribute('aria-expanded', 'true');
    syncBodyScrollLock();
  }

  function closeProtocolIndex() {
    var overlay = document.getElementById('protocolIndexOverlay');
    if (!overlay) return;
    state.fihristOpen = false;
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    var trigger = document.getElementById('navIndexBtn');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
    syncBodyScrollLock();
  }

  /* ------------------------------------------------------------------------
     SLIDE-OVER COUNTRY DELEGATION BRIEFING DRAWER
     ------------------------------------------------------------------------ */
  function renderDelegationDrawerContent() {
    var code = state.drawerCode || state.activeCode || 'BIH';
    var del = getDelegation(code);

    var flagBox = document.getElementById('drawerFlagFrame');
    var isoBadge = document.getElementById('drawerIsoCode');
    var roleEl = document.getElementById('drawerRoleTag');
    var titleEl = document.getElementById('drawerCountryName');
    var officialEl = document.getElementById('drawerOfficialName');
    var capEl = document.getElementById('drawerCapitalVal');
    var statusBadgeEl = document.getElementById('drawerStatusBadge');
    var nexusEl = document.getElementById('drawerNexusBody');
    var committeeBodyEl = document.getElementById('drawerCommitteeBody');
    var statusDetailEl = document.getElementById('drawerStatusDetail');

    renderFlagInto(flagBox, code, del.name);
    if (isoBadge) isoBadge.textContent = code;
    if (roleEl) roleEl.textContent = del.roleTag || '';
    if (titleEl) titleEl.textContent = del.name || code;
    if (officialEl) officialEl.textContent = del.officialName || del.name || code;
    if (capEl) capEl.textContent = del.capital || '—';
    if (statusBadgeEl) statusBadgeEl.textContent = del.statusBadge || '';
    if (nexusEl) nexusEl.textContent = del.nexus || '';
    if (statusDetailEl) statusDetailEl.textContent = del.statusDetail || '';

    var tabBtns = document.querySelectorAll('[data-committee-tab]');
    for (var i = 0; i < tabBtns.length; i++) {
      var btn = tabBtns[i];
      var key = btn.getAttribute('data-committee-tab');
      btn.setAttribute('aria-selected', key === state.drawerCommittee ? 'true' : 'false');
    }

    if (committeeBodyEl) {
      var comms = del.committees || {};
      committeeBodyEl.textContent = comms[state.drawerCommittee] || comms.foreign || '';
    }
  }

  function clearChamberDragInlineStyles() {
    var chamber = document.getElementById('delegationChamber');
    var backdrop = document.getElementById('chamberBackdrop');
    var pullTab = document.getElementById('chamberPullTab');
    if (chamber) {
      chamber.classList.remove('is-dragging');
      chamber.style.transform = '';
    }
    if (backdrop) {
      backdrop.classList.remove('is-dragging');
      backdrop.style.opacity = '';
    }
    if (pullTab) {
      pullTab.classList.remove('is-dragging');
      pullTab.style.transform = '';
    }
  }

  /* js/hall-stage.js watches this class and re-centres the flag ring in the free area */
  function setDossierCollapsed(collapsed) {
    var chamber = document.getElementById('delegationChamber');
    var btn = document.getElementById('toggleDossierCardBtn');
    if (chamber) chamber.classList.toggle('is-dossier-collapsed', collapsed);
    if (btn) btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
  }

  function openDelegationChamber(code, withGlide) {
    clearChamberDragInlineStyles();
    if (code) {
      state.activeCode = code;
      state.drawerCode = code;
    } else {
      state.drawerCode = state.activeCode || 'BIH';
    }
    state.drawerCommittee = 'foreign';

    var chamber = document.getElementById('delegationChamber');
    var backdrop = document.getElementById('chamberBackdrop');
    var pullTab = document.getElementById('chamberPullTab');
    state.drawerOpen = true;
    syncChamberRail();
    renderDelegationDrawerContent();

    if (chamber) {
      chamber.classList.add('is-open');
      chamber.setAttribute('aria-hidden', 'false');
    }
    if (backdrop) {
      backdrop.classList.add('is-open');
      backdrop.setAttribute('aria-hidden', 'false');
    }
    if (pullTab) {
      pullTab.setAttribute('aria-expanded', 'true');
    }
    syncBodyScrollLock();

    if (global.SDF3DCamera) {
      if (code && typeof global.SDF3DCamera.focusCountry === 'function') {
        global.SDF3DCamera.focusCountry(code, { immediate: !withGlide });
      }
      if (typeof global.SDF3DCamera.setChamberActive === 'function') {
        global.SDF3DCamera.setChamberActive(true, !!withGlide);
      }
    }
  }

  function closeDelegationChamber() {
    clearChamberDragInlineStyles();
    var chamber = document.getElementById('delegationChamber');
    var backdrop = document.getElementById('chamberBackdrop');
    var pullTab = document.getElementById('chamberPullTab');
    state.drawerOpen = false;
    if (chamber) {
      chamber.classList.remove('is-open');
      chamber.setAttribute('aria-hidden', 'true');
    }
    if (backdrop) {
      backdrop.classList.remove('is-open');
      backdrop.setAttribute('aria-hidden', 'true');
    }
    if (pullTab) {
      pullTab.setAttribute('aria-expanded', 'false');
    }
    syncBodyScrollLock();

    if (global.SDF3DCamera && typeof global.SDF3DCamera.setChamberActive === 'function') {
      global.SDF3DCamera.setChamberActive(false, false);
    }
  }

  function openDelegationDrawer(code) {
    openDelegationChamber(code, true);
  }

  function closeDelegationDrawer() {
    closeDelegationChamber();
  }

  function bindPullTabPhysics() {
    var pullTab = document.getElementById('chamberPullTab');
    var chamber = document.getElementById('delegationChamber');
    var backdrop = document.getElementById('chamberBackdrop');
    if (!pullTab || !chamber) return;

    var dragging = false;
    var hasDragged = false;
    var activePid = null;
    var startX = 0;
    var startTime = 0;
    var lastDx = 0;

    pullTab.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      if (state.drawerOpen || state.introRunning) return;
      dragging = true;
      hasDragged = false;
      activePid = e.pointerId;
      startX = e.clientX;
      startTime = performance.now();
      lastDx = 0;
      if (typeof pullTab.setPointerCapture === 'function' && activePid !== undefined) {
        try { pullTab.setPointerCapture(activePid); } catch (_) {}
      }
    });

    pullTab.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      if (activePid !== null && e.pointerId !== undefined && e.pointerId !== activePid) return;
      var dx = Math.max(0, e.clientX - startX);
      lastDx = dx;

      if (!hasDragged && dx > 6) {
        hasDragged = true;
        chamber.classList.add('is-dragging');
        if (backdrop) backdrop.classList.add('is-dragging');
        pullTab.classList.add('is-dragging');
        syncChamberRail();
        renderDelegationDrawerContent();
        if (global.SDF3DCamera && typeof global.SDF3DCamera.setChamberActive === 'function') {
          global.SDF3DCamera.setChamberActive(true, false);
        }
      }

      if (hasDragged) {
        var span = Math.max(240, window.innerWidth * 0.85);
        var progress = Math.min(1, dx / span);
        chamber.style.transform = 'translate3d(' + (-100 + progress * 100).toFixed(2) + '%, 0, 0)';
        if (backdrop) backdrop.style.opacity = (progress * 0.92).toFixed(3);
        pullTab.style.transform = 'translate3d(' + dx.toFixed(1) + 'px, -50%, 0)';
      }
    });

    function finishPull(e) {
      if (!dragging) return;
      if (activePid !== null && e && e.pointerId !== undefined && e.pointerId !== activePid) return;
      dragging = false;
      if (typeof pullTab.releasePointerCapture === 'function' && activePid !== null) {
        try { pullTab.releasePointerCapture(activePid); } catch (_) {}
      }
      activePid = null;

      if (!hasDragged) {
        openDelegationChamber(state.activeCode, true);
        return;
      }

      var elapsed = Math.max(16, performance.now() - startTime);
      var velocity = lastDx / elapsed;
      var threshold = Math.min(160, window.innerWidth * 0.22);
      if (lastDx >= threshold || velocity > 0.45) {
        openDelegationChamber(state.activeCode, false);
      } else {
        closeDelegationChamber();
      }
    }

    pullTab.addEventListener('pointerup', finishPull);
    pullTab.addEventListener('pointercancel', finishPull);

    pullTab.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openDelegationChamber(state.activeCode, true);
      }
    });
  }

  /* ------------------------------------------------------------------------
     PROGRAMME: short list on index.html, full days on program.html
     ------------------------------------------------------------------------ */
  /* Stone bridge with as many arches as the day number */
  function bridgeSvg(arches) {
    var width = (272 - (arches - 1) * 14) / arches;
    var rx = width / 2;
    var ry = Math.min(rx, 58);
    var d = 'M2 130V52Q160 8 318 52V130';
    var joints = '';
    /* Back along the feet, right to left, cutting out each arch */
    for (var i = arches - 1; i >= 0; i--) {
      var x = 24 + i * (width + 14);
      d += 'H' + (x + width) + 'V' + (58 + ry) + 'A' + rx + ' ' + ry + ' 0 0 0 ' + x + ' ' + (58 + ry) + 'V130';
      /* The ring of cut stones around the arch */
      var ring = arches > 1 ? 6 : 11;
      var count = arches > 1 ? 11 : 19;
      joints += 'M' + (x - ring) + ' ' + (58 + ry) + 'a' + (rx + ring) + ' ' + (ry + ring) + ' 0 0 1 ' + (width + 2 * ring) + ' 0';
      for (var j = 0; j <= count; j++) {
        var a = Math.PI * j / count;
        joints += 'M' + (x + rx - Math.cos(a) * rx).toFixed(1) + ' ' + (58 + ry - Math.sin(a) * ry).toFixed(1) +
          'l' + (-Math.cos(a) * ring).toFixed(1) + ' ' + (-Math.sin(a) * ring).toFixed(1);
      }
    }
    return '<svg class="bridge" viewBox="0 0 320 132" aria-hidden="true"><path d="' + d + 'Z"></path>' +
      '<path class="bridge-joints" d="' + joints + '"></path>' +
      '<path class="bridge-rail" d="M2 61Q160 17 318 61"></path></svg>';
  }

  function renderProgram() {
    var days = t('chronicle.days', []);
    if (!Array.isArray(days)) return;
    var homeList = document.getElementById('homeProgram');
    var dayNav = document.getElementById('programDayNav');
    var dayWrap = document.getElementById('programDays');

    if (homeList) {
      homeList.innerHTML = days.map(function (d, i) {
        return '<li class="river-day">' + bridgeSvg(i + 1) +
          '<div class="river-day-text"><p class="river-day-date">' + escapeHtml(d.dateLabel.replace(/\s*2027\.?$/, '')) + '</p>' +
          '<h3>' + escapeHtml(d.title) + '</h3><p>' + escapeHtml(d.summary) + '</p>' +
          '<a href="program.html#' + escapeHtml(d.id) + '" class="text-link">' + escapeHtml(t('home.dayLink')) + ' →</a></div></li>';
      }).join('');
    }

    if (dayNav) {
      dayNav.innerHTML = days.map(function (d) {
        return '<a href="#' + escapeHtml(d.id) + '">' + escapeHtml(d.dateLabel.replace(/\s*2027\.?$/, '')) + '</a>';
      }).join('');
    }

    if (dayWrap) {
      dayWrap.innerHTML = days.map(function (d, i) {
        var sessions = d.sessions.map(function (s) {
          return '<li class="session-row"><span class="session-row-tag">' + escapeHtml(s.tag) + '</span>' +
            '<div><h3>' + escapeHtml(s.title) + '</h3><p>' + escapeHtml(s.desc) + '</p></div></li>';
        }).join('');
        return '<section id="' + escapeHtml(d.id) + '" class="program-day">' +
          '<div class="program-day-head">' + bridgeSvg(i + 1) + '<p class="program-day-date">' + escapeHtml(d.dateLabel) + '</p>' +
          '<h2 class="section-title">' + escapeHtml(d.title) + '</h2>' +
          '<p>' + escapeHtml(d.summary) + '</p></div>' +
          '<ol class="session-list">' + sessions + '</ol></section>';
      }).join('');
    }
  }

  /* Muted clip behind the hero title. Placeholder: see the note at #heroVideoBtn in index.html */
  function labelHeroVideo() {
    var btn = document.getElementById('heroVideoBtn');
    if (btn) btn.setAttribute('aria-label', t(btn.classList.contains('is-paused') ? 'hero.videoPlay' : 'hero.videoPause'));
  }

  function initHeroVideo() {
    var btn = document.getElementById('heroVideoBtn');
    var local = global.location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(global.location.hostname);
    /* Phones and visitors who ask for less motion keep the photograph */
    if (!btn || !local || prefersReducedMotion() || global.innerWidth < 768) return;

    var start = Number(btn.getAttribute('data-start'));
    var end = start + Number(btn.getAttribute('data-length'));
    var video = document.createElement('video');
    var wanted = true;
    video.className = 'hero-video';
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';

    function play() {
      var p = video.play();
      if (p) p.catch(function () {});
    }
    function restart() {
      video.currentTime = start;
      if (wanted) play();
    }
    video.addEventListener('loadedmetadata', restart);
    video.addEventListener('timeupdate', function () { if (video.currentTime >= end) restart(); });
    video.addEventListener('ended', restart);
    video.addEventListener('playing', function () {
      video.classList.add('is-ready');
      btn.hidden = false;
    });
    /* No file yet: the photograph stays */
    video.addEventListener('error', function () { video.remove(); });

    btn.addEventListener('click', function () {
      wanted = !wanted;
      btn.classList.toggle('is-paused', !wanted);
      if (wanted) play();
      else video.pause();
      labelHeroVideo();
    });
    new IntersectionObserver(function (entries) {
      if (!entries[entries.length - 1].isIntersecting) video.pause();
      else if (wanted && video.readyState) play();
    }).observe(document.getElementById('heroStage'));

    video.src = btn.getAttribute('data-src');
    document.getElementById('hallBackdrop').appendChild(video);
  }

  /* Name under the flag stand on the home page; #delegations=XXX opens that country's file */
  function renderHomeCountry() {
    var link = document.getElementById('homeCountry');
    if (!link || !global.SDF3DCamera) return;
    var code = global.SDF3DCamera.getHomeCode() || 'BIH';
    link.href = '#delegations=' + code;
    link.innerHTML = '<strong>' + escapeHtml(getDelegation(code).name) + '</strong> <span aria-hidden="true">→</span>';
  }

  /* Round table: one seat is open at a time; without an argument the open one is redrawn */
  function openSeat(btn) {
    var seats = Array.prototype.slice.call(document.querySelectorAll('.seat'));
    if (!seats.length) return;
    var index = btn ? seats.indexOf(btn) : state.seat || 0;
    var track = t('home.tracks.' + index, {});
    var top = document.querySelector('.table-top');
    var detail = document.getElementById('seatDetail');
    /* Turn the light the short way round */
    var target = index * 360 / seats.length;
    var turn = state.seatTurn || 0;
    turn += ((target - turn) % 360 + 540) % 360 - 180;
    state.seat = index;
    state.seatTurn = turn;
    top.style.setProperty('--turn', turn + 'deg');
    seats.forEach(function (s, i) { s.setAttribute('aria-pressed', i === index ? 'true' : 'false'); });
    detail.innerHTML = '<span>' + escapeHtml(track.kind) + '</span><strong>' + escapeHtml(track.title) + '</strong>' +
      '<p>' + escapeHtml(track.desc) + '</p>';
    detail.classList.toggle('is-new', !!btn && !prefersReducedMotion());
  }

  /* ------------------------------------------------------------------------
     ORGANISING TEAMS (organizers.html, data in js/team-data.js)
     ------------------------------------------------------------------------ */
  function renderTeams() {
    var wrap = document.getElementById('teamSections');
    if (!wrap) return;

    function pick(texts) {
      return texts ? texts[state.lang] || texts.en || '' : '';
    }

    wrap.innerHTML = (global.SDF_TEAMS || []).map(function (team) {
      var members = team.members.map(function (m) {
        var photo = m.photo
          ? '<img src="' + escapeHtml(m.photo) + '" alt="" loading="lazy" />'
          : '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="24" r="11"></circle><path d="M10 64c0-14 9.5-23 22-23s22 9 22 23z"></path></svg>';
        var link = m.linkedin
          ? '<a href="' + escapeHtml(m.linkedin) + '" class="text-link" target="_blank" rel="noopener">LinkedIn</a>'
          : '';
        return '<li class="member' + (m.name ? '' : ' member--empty') + '">' +
          '<div class="member-photo">' + photo + '</div>' +
          '<h4>' + escapeHtml(m.name || t('organizers.namePlaceholder')) + '</h4>' +
          '<p>' + escapeHtml(pick(m.role) || t('organizers.rolePlaceholder')) + '</p>' + link + '</li>';
      }).join('');
      return '<section id="' + escapeHtml(team.id) + '" class="team">' +
        '<div class="team-head"><h3>' + escapeHtml(pick(team.name)) + '</h3>' +
        '<p>' + escapeHtml(pick(team.desc)) + '</p></div>' +
        '<ul class="member-grid">' + members + '</ul></section>';
    }).join('');
  }

  /* ------------------------------------------------------------------------
     STAGE IV: LIVE CALENDAR COUNTDOWN & CREDENTIAL FOIL TILT
     ------------------------------------------------------------------------ */
  function updateCountdown() {
    var targetMs = Date.parse(SUMMIT_OPENING_ISO);
    var nowMs = Date.now();
    var diff = Math.max(0, targetMs - nowMs);

    var dayMs = 86400000;
    var hourMs = 3600000;
    var minMs = 60000;

    var days = Math.floor(diff / dayMs);
    var hours = Math.floor((diff % dayMs) / hourMs);
    var mins = Math.floor((diff % hourMs) / minMs);

    var dEl = document.getElementById('cdDays');
    var hEl = document.getElementById('cdHours');
    var mEl = document.getElementById('cdMins');

    if (dEl) dEl.textContent = String(days);
    if (hEl) hEl.textContent = hours < 10 ? '0' + hours : String(hours);
    if (mEl) mEl.textContent = mins < 10 ? '0' + mins : String(mins);
  }

  function bindCredentialFoilTilt() {
    var cards = document.querySelectorAll('.credential-pass');
    for (var i = 0; i < cards.length; i++) {
      (function (card) {
        card.addEventListener('pointermove', function (e) {
          if (prefersReducedMotion()) return;
          var rect = card.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          var px = (e.clientX - rect.left) / rect.width;
          var py = (e.clientY - rect.top) / rect.height;
          var rx = ((0.5 - py) * 5.2).toFixed(2) + 'deg';
          var ry = ((px - 0.5) * 5.2).toFixed(2) + 'deg';
          card.style.setProperty('--foil-x', (px * 100).toFixed(1) + '%');
          card.style.setProperty('--foil-y', (py * 100).toFixed(1) + '%');
          card.style.setProperty('--tilt-rx', rx);
          card.style.setProperty('--tilt-ry', ry);
        });
        card.addEventListener('pointerleave', function () {
          card.style.setProperty('--foil-x', '50%');
          card.style.setProperty('--foil-y', '24%');
          card.style.setProperty('--tilt-rx', '0deg');
          card.style.setProperty('--tilt-ry', '0deg');
        });
      })(cards[i]);
    }
  }

  /* ------------------------------------------------------------------------
     APPLICATION FORM PAGE (apply-form.html)
     ------------------------------------------------------------------------ */
  function populateDispatchTrackOptions() {
    var sel = document.getElementById('dispatchTrackSelect');
    if (!sel) return;
    var current = state.dispatchTrack || sel.value || 'sim';
    var simTitle = t('apply.passSim.title', 'Ministerial Simulation Delegate');
    var genTitle = t('apply.passGen.title', 'General Forum Observer');
    var partnerTitle = t('partners.dossierSubject', 'Institutional Partnership Dossier Inquiry');

    sel.innerHTML =
      '<option value="sim">' + escapeHtml(simTitle) + '</option>' +
      '<option value="gen">' + escapeHtml(genTitle) + '</option>' +
      '<option value="partner">' + escapeHtml(partnerTitle) + '</option>';
    sel.value = current;
  }

  function readTrackFromUrl() {
    var m = /[?&]track=(sim|gen|partner)(?:&|$)/.exec(global.location.search);
    return m ? m[1] : 'sim';
  }

  /* Page title, back link and track summary follow the selected track */
  function renderFormTrack() {
    var card = document.getElementById('formTrackCard');
    if (!card) return;
    var isPartner = state.dispatchTrack === 'partner';

    function setText(id, val) {
      var el = document.getElementById(id);
      if (el) el.textContent = val;
    }

    setText('formPageTitle', t(isPartner ? 'partners.dossierCta' : 'apply.formTitle'));
    setText('formPageLead', t(isPartner ? 'partners.dossierNote' : 'apply.dispatchSubtitle'));
    setText('formBackLabel', t(isPartner ? 'nav.partnership' : 'apply.backToOptions'));
    var back = document.getElementById('formBackLink');
    if (back) back.setAttribute('href', isPartner ? 'partnership.html' : 'apply.html');

    card.hidden = isPartner;
    if (!isPartner) {
      var pass = state.dispatchTrack === 'gen' ? 'apply.passGen.' : 'apply.passSim.';
      setText('formTrackTitle', t(pass + 'title'));
      setText('formTrackSubtitle', t(pass + 'subtitle'));
      setText('formTrackEligibility', t(pass + 'eligibility'));
      setText('formTrackScope', t(pass + 'scope'));
    }
  }

  function handleDispatchSubmit(e) {
    e.preventDefault();
    var trackSel = document.getElementById('dispatchTrackSelect');
    var nameIn = document.getElementById('dispatchNameInput');
    var emailIn = document.getElementById('dispatchEmailInput');
    var instIn = document.getElementById('dispatchInstInput');
    var motIn = document.getElementById('dispatchMotivationInput');
    var errEl = document.getElementById('dispatchFormError');

    var nameVal = nameIn ? nameIn.value.trim() : '';
    var emailVal = emailIn ? emailIn.value.trim() : '';
    var instVal = instIn ? instIn.value.trim() : '';
    var motVal = motIn ? motIn.value.trim() : '';
    var trackVal = trackSel ? trackSel.value : 'sim';

    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
    if (!nameVal || !emailOk || !instVal) {
      var msgMap = {
        en: 'Please complete your full name, a valid email address, and your institution.',
        bs: 'Molimo unesite puno ime, ispravnu e-mail adresu i naziv institucije.',
        tr: 'Lütfen ad-soyad, geçerli bir e-posta adresi ve kurum bilgisini eksiksiz giriniz.'
      };
      if (errEl) errEl.textContent = msgMap[state.lang] || msgMap.en;
      var firstInvalid = !nameVal ? nameIn : (!emailOk ? emailIn : instIn);
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    if (errEl) errEl.textContent = '';
    var protocolRef =
      'SDF27-' +
      trackVal.toUpperCase() +
      '-' +
      String(Date.now()).slice(-6);

    var record = {
      ref: protocolRef,
      track: trackVal,
      trackText: trackSel && trackSel.options[trackSel.selectedIndex]
        ? trackSel.options[trackSel.selectedIndex].text
        : trackVal,
      name: nameVal,
      email: emailVal,
      institution: instVal,
      statement: motVal,
      lang: state.lang,
      createdAt: new Date().toISOString()
    };

    try {
      var existing = JSON.parse(safeGetStorage(STORAGE_DISPATCH_KEY) || '[]');
      if (Array.isArray(existing)) {
        existing.push(record);
        safeSetStorage(STORAGE_DISPATCH_KEY, JSON.stringify(existing));
      }
    } catch (_) {
      /* ignore JSON error */
    }

    var summaryText =
      'SARAJEVO DIPLOMACY FORUM ’27 — OFFICIAL PROTOCOL DISPATCH\n' +
      'Reference   : ' + record.ref + '\n' +
      'Track       : ' + record.trackText + '\n' +
      'Applicant   : ' + record.name + '\n' +
      'Email       : ' + record.email + '\n' +
      'Institution : ' + record.institution + '\n' +
      (record.statement ? 'Statement   : ' + record.statement + '\n' : '');

    var refBox = document.getElementById('dispatchProtocolSummary');
    if (refBox) {
      refBox.textContent = summaryText;
    }

    var formWrap = document.getElementById('dispatchFormWrap');
    var successWrap = document.getElementById('dispatchSuccessWrap');
    if (formWrap) formWrap.hidden = true;
    if (successWrap) {
      successWrap.hidden = false;
      successWrap.focus();
    }
  }

  /* ------------------------------------------------------------------------
     UNIFIED 8.000-SECOND MASTER-CLOCK PROTOCOL WELCOME & MENU CHOREOGRAPHY
     ------------------------------------------------------------------------ */
  function clearIntroTimers() {
    if (state.introRafId) {
      cancelAnimationFrame(state.introRafId);
      state.introRafId = 0;
    }
    for (var i = 0; i < state.introTimers.length; i++) {
      clearTimeout(state.introTimers[i]);
    }
    state.introTimers = [];
  }

  function finishProtocolIntro(isSkip) {
    clearIntroTimers();
    state.introRunning = false;
    document.body.classList.remove('is-intro-stage-hidden');

    if (global.SDF3DCamera && typeof global.SDF3DCamera.setIntroProgress === 'function') {
      global.SDF3DCamera.setIntroProgress(1);
    }

    var overlay = document.getElementById('protocolWelcome');
    if (overlay) {
      overlay.classList.remove('is-sweeping', 'is-finishing');
      overlay.classList.add('is-hidden');
      overlay.setAttribute('aria-hidden', 'true');
    }
  }

  function startProtocolIntro() {
    var overlay = document.getElementById('protocolWelcome');
    if (!overlay) return;

    clearIntroTimers();
    state.introRunning = true;

    var bar = overlay.querySelector('.welcome-progress-bar');
    if (bar) bar.style.transform = 'scaleX(0)';

    document.body.classList.add('is-intro-stage-hidden');
    overlay.classList.remove('is-hidden', 'is-sweeping', 'is-finishing');
    overlay.setAttribute('aria-hidden', 'false');

    if (global.SDF3DCamera && typeof global.SDF3DCamera.setIntroProgress === 'function') {
      global.SDF3DCamera.setIntroProgress(0);
    }

    if (prefersReducedMotion()) {
      document.body.classList.remove('is-intro-stage-hidden');
      state.introTimers.push(
        setTimeout(function () {
          finishProtocolIntro(false);
        }, 1600)
      );
      return;
    }

    /* Start the single 8.000s master clock ONLY on the first painted frame */
    var TOTAL_MS = 8000;
    var SWEEP_START = 2500;
    var SWEEP_DUR = 5300;   /* Camera settles cleanly on BIH at 7.80s */
    var UI_REVEAL_AT = 6800; /* Final 1.20s: menu & podium glide in while welcome fades out */

    var sweepingStarted = false;
    var uiRevealStarted = false;
    var t0 = 0;

    function tickIntro(now) {
      if (!state.introRunning) return;
      if (!t0) t0 = now;
      var elapsed = now - t0;
      var frac = Math.max(0, Math.min(1, elapsed / TOTAL_MS));

      if (bar) {
        bar.style.transform = 'scaleX(' + frac.toFixed(4) + ')';
      }

      if (elapsed >= SWEEP_START) {
        if (!sweepingStarted) {
          sweepingStarted = true;
          overlay.classList.add('is-sweeping');
        }
        var sweepP = Math.max(0, Math.min(1, (elapsed - SWEEP_START) / SWEEP_DUR));
        if (global.SDF3DCamera && typeof global.SDF3DCamera.setIntroProgress === 'function') {
          global.SDF3DCamera.setIntroProgress(sweepP);
        }
      }

      if (elapsed >= UI_REVEAL_AT && !uiRevealStarted) {
        uiRevealStarted = true;
        overlay.classList.add('is-finishing');
        document.body.classList.remove('is-intro-stage-hidden');
      }

      if (elapsed >= TOTAL_MS) {
        finishProtocolIntro(false);
        return;
      }

      state.introRafId = requestAnimationFrame(tickIntro);
    }

    /* Double-rAF guarantees initial GPU/WebGL texture upload & paint precede t=0 */
    state.introRafId = requestAnimationFrame(function () {
      if (!state.introRunning) return;
      state.introRafId = requestAnimationFrame(tickIntro);
    });
  }

  function closeLangDropdown() {
    var dd = document.getElementById('langDropdown');
    var trig = document.getElementById('langDropdownBtn');
    if (dd) dd.classList.remove('is-open');
    if (trig) trig.setAttribute('aria-expanded', 'false');
  }

  function toggleLangDropdown() {
    var dd = document.getElementById('langDropdown');
    var trig = document.getElementById('langDropdownBtn');
    if (!dd) return;
    var open = !dd.classList.contains('is-open');
    dd.classList.toggle('is-open', open);
    if (trig) trig.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  /* ------------------------------------------------------------------------
     EVENT BINDINGS
     ------------------------------------------------------------------------ */
  function bindEvents() {
    /* Protocol Language Dropdown Trigger & Option Selection */
    var langTrig = document.getElementById('langDropdownBtn');
    if (langTrig) {
      langTrig.addEventListener('click', function (e) {
        e.stopPropagation();
        toggleLangDropdown();
      });
    }

    document.addEventListener('click', function (e) {
      var langBtn = e.target.closest('[data-lang-btn]');
      if (langBtn) {
        setLanguage(langBtn.getAttribute('data-lang-btn'));
        closeLangDropdown();
        return;
      }

      if (!e.target.closest('#langDropdown')) {
        closeLangDropdown();
      }

      /* Fihrist Country Quick-Focus Click */
      var fihristCountry = e.target.closest('[data-fihrist-country]');
      if (fihristCountry) {
        var fCode = fihristCountry.getAttribute('data-fihrist-country');
        closeProtocolIndex();
        if (document.getElementById('delegationChamber')) {
          openDelegationChamber(fCode, true);
        } else {
          global.location.href = 'index.html#delegations=' + fCode;
        }
        return;
      }

      /* Fihrist Chapter Link Click */
      var chapterLink = e.target.closest('[data-fihrist-link]');
      if (chapterLink) {
        closeProtocolIndex();
        return;
      }

      /* Home: seats of the round table */
      var seatBtn = e.target.closest('.seat');
      if (seatBtn) {
        openSeat(seatBtn);
        return;
      }

      /* Dossier Committee Tab Click */
      var commTab = e.target.closest('[data-committee-tab]');
      if (commTab) {
        state.drawerCommittee = commTab.getAttribute('data-committee-tab') || 'foreign';
        renderDelegationDrawerContent();
        triggerSoftFade(document.getElementById('drawerCommitteeBody'));
        return;
      }
    });

    /* Command Capsule & Fihrist Buttons */
    var navIndexBtn = document.getElementById('navIndexBtn');
    if (navIndexBtn) navIndexBtn.addEventListener('click', openProtocolIndex);

    var closeIndexBtn = document.getElementById('closeIndexBtn');
    if (closeIndexBtn) closeIndexBtn.addEventListener('click', closeProtocolIndex);

    /* Intro Skip / Enter */
    var introSkip = document.getElementById('introSkipBtn');
    if (introSkip) introSkip.addEventListener('click', finishProtocolIntro);

    var introEnter = document.getElementById('introEnterBtn');
    if (introEnter) introEnter.addEventListener('click', finishProtocolIntro);

    /* Hero Orbit Arrows & Podium Inspect */
    var prevBtn = document.getElementById('heroPrevBtn');
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (global.SDF3DCamera && typeof global.SDF3DCamera.prev === 'function') {
          global.SDF3DCamera.prev();
        }
      });
    }

    var nextBtn = document.getElementById('heroNextBtn');
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (global.SDF3DCamera && typeof global.SDF3DCamera.next === 'function') {
          global.SDF3DCamera.next();
        }
      });
    }

    var chamberRail = document.getElementById('chamberRail');
    if (chamberRail) {
      chamberRail.addEventListener('click', function (e) {
        var btn = e.target.closest('.chamber-rail-btn');
        if (btn && global.SDF3DCamera) global.SDF3DCamera.focusCountry(btn.getAttribute('data-code'));
      });
      /* The rail gets wider or narrower with the window and the panel */
      if (global.ResizeObserver) new global.ResizeObserver(syncChamberRail).observe(chamberRail);
    }

    /* Hero Explore Delegations CTA & Tactile Left-Edge Pull-Tab */
    var heroOpenChamberBtn = document.getElementById('heroOpenChamberBtn');
    if (heroOpenChamberBtn) {
      heroOpenChamberBtn.addEventListener('click', function () {
        openDelegationChamber(state.activeCode, true);
      });
    }
    bindPullTabPhysics();

    /* Chamber Close, Compact Dossier Collapse Toggle & Apply CTA */
    var closeChamberBtn = document.getElementById('closeChamberBtn');
    if (closeChamberBtn) closeChamberBtn.addEventListener('click', closeDelegationChamber);

    var toggleDossierBtn = document.getElementById('toggleDossierCardBtn');
    if (toggleDossierBtn) {
      toggleDossierBtn.addEventListener('click', function () {
        var chamber = document.getElementById('delegationChamber');
        setDossierCollapsed(!(chamber && chamber.classList.contains('is-dossier-collapsed')));
      });
    }

    var chamberBackdrop = document.getElementById('chamberBackdrop');
    if (chamberBackdrop) chamberBackdrop.addEventListener('click', closeDelegationChamber);

    /* Application Form */
    var dispatchForm = document.getElementById('dispatchForm');
    if (dispatchForm) dispatchForm.addEventListener('submit', handleDispatchSubmit);

    var trackSelect = document.getElementById('dispatchTrackSelect');
    if (trackSelect) {
      trackSelect.addEventListener('change', function () {
        state.dispatchTrack = trackSelect.value;
        renderFormTrack();
      });
    }

    var copyReceiptBtn = document.getElementById('copyDispatchReceiptBtn');
    if (copyReceiptBtn) {
      copyReceiptBtn.addEventListener('click', function () {
        var box = document.getElementById('dispatchProtocolSummary');
        if (!box || !navigator.clipboard) return;
        navigator.clipboard.writeText(box.textContent || '').then(function () {
          var copyLabels = { en: 'Copy Receipt', bs: 'Kopiraj potvrdu', tr: 'Belgeyi Kopyala' };
          copyReceiptBtn.textContent = '✓';
          setTimeout(function () {
            copyReceiptBtn.textContent = copyLabels[state.lang] || copyLabels.en;
          }, 1400);
        }).catch(function () {});
      });
    }

    /* Escape Key Handling */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeLangDropdown();
        if (state.introRunning) {
          finishProtocolIntro();
          return;
        }
        if (state.drawerOpen) {
          closeDelegationDrawer();
          return;
        }
        if (state.fihristOpen) {
          closeProtocolIndex();
        }
      }
    });

    /* Custom 3D Stage Events from js/hall-stage.js */
    global.addEventListener('sdf:countrychange', function (e) {
      var detail = (e && e.detail) || {};
      if (detail.code) {
        setActiveCountryByCode(detail.code, detail.index);
      }
    });

    global.addEventListener('sdf:homecountry', renderHomeCountry);
    document.querySelectorAll('[data-stand-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        global.SDF3DCamera.turnHome(Number(btn.getAttribute('data-stand-step')));
      });
    });

    global.addEventListener('sdf:open-dossier', function (e) {
      var detail = (e && e.detail) || {};
      var code = detail.code || state.activeCode || 'BIH';
      setActiveCountryByCode(code, detail.index);
      setDossierCollapsed(false);
      if (!state.drawerOpen) openDelegationChamber(code, false);
    });
  }

  /* index.html#delegations or #delegations=TUR opens the flag screen from any page */
  function openChamberFromHash() {
    var m = /^#delegations(?:=([A-Z]{3}))?$/.exec(global.location.hash);
    if (!m || !document.getElementById('delegationChamber')) return;
    /* Drop the hash so the same link works again after closing */
    global.history.replaceState(null, '', global.location.pathname + global.location.search);
    openDelegationChamber(m[1] || state.activeCode, false);
  }

  /* Programme days are rendered after load, so the browser misses #day2 on its own */
  function scrollToRenderedHash() {
    var m = /^#(day\d)$/.exec(global.location.hash);
    var el = m && document.getElementById(m[1]);
    if (el) el.scrollIntoView({ behavior: 'instant' });
  }

  function initScrollRevealAndSpotlights() {
    /* Frameless Masthead Scroll-Glass Observer (zero scroll event listeners per taste-skill §7) */
    var sentinel = document.getElementById('mastheadSentinel');
    var mastheadWrap = document.querySelector('.command-capsule-wrap');
    if (sentinel && mastheadWrap && typeof IntersectionObserver === 'function') {
      var mastheadIo = new IntersectionObserver(
        function (entries) {
          for (var m = 0; m < entries.length; m++) {
            mastheadWrap.classList.toggle('is-scrolled', !entries[m].isIntersecting);
          }
        },
        { threshold: 0 }
      );
      mastheadIo.observe(sentinel);
    }

    /* Narrow screens: the delegations tab leaves with the hero so it never covers text */
    var hero = document.getElementById('heroStage');
    if (hero && typeof IntersectionObserver === 'function') {
      new IntersectionObserver(function (entries) {
        document.body.classList.toggle('is-past-hero', !entries[entries.length - 1].isIntersecting);
      }, { rootMargin: '-45% 0px 0px 0px' }).observe(hero);
    }

    var revealEls = document.querySelectorAll('[data-reveal]');
    if (prefersReducedMotion() || typeof IntersectionObserver !== 'function') {
      for (var i = 0; i < revealEls.length; i++) {
        revealEls[i].classList.add('is-revealed');
      }
    } else {
      var io = new IntersectionObserver(
        function (entries) {
          for (var j = 0; j < entries.length; j++) {
            if (entries[j].isIntersecting) {
              entries[j].target.classList.add('is-revealed');
              io.unobserve(entries[j].target);
            }
          }
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );
      for (var k = 0; k < revealEls.length; k++) {
        io.observe(revealEls[k]);
      }
    }

    if (!prefersReducedMotion()) {
      document.addEventListener(
        'pointermove',
        function (e) {
          var surface = e.target && e.target.closest ? e.target.closest('.spotlight-surface') : null;
          if (!surface) return;
          var rect = surface.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          surface.style.setProperty('--spot-x', (e.clientX - rect.left).toFixed(1) + 'px');
          surface.style.setProperty('--spot-y', (e.clientY - rect.top).toFixed(1) + 'px');
        },
        { passive: true }
      );
    }
  }

  /* ------------------------------------------------------------------------
     INITIALIZATION
     ------------------------------------------------------------------------ */
  function init() {
    var savedLang = safeGetStorage(STORAGE_LANG_KEY);
    if (savedLang === 'en' || savedLang === 'bs' || savedLang === 'tr') {
      state.lang = savedLang;
    }

    if (global.SDF3DCamera && typeof global.SDF3DCamera.getActiveCode === 'function') {
      var initCode = global.SDF3DCamera.getActiveCode();
      if (initCode) state.activeCode = initCode;
    }

    state.dispatchTrack = readTrackFromUrl();
    setLanguage(state.lang);
    updateCountdown();
    setInterval(updateCountdown, 15000);
    bindCredentialFoilTilt();
    initScrollRevealAndSpotlights();
    bindEvents();
    initHeroVideo();
    scrollToRenderedHash();
    openChamberFromHash();
    global.addEventListener('hashchange', openChamberFromHash);
    /* Toggle lives at the top of index.html (SHOW_INTRO / ?intro=1) */
    if (global.SDF_SHOW_INTRO) startProtocolIntro();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  global.SDFApp = {
    setLanguage: setLanguage,
    getLanguage: function () { return state.lang; },
    openProtocolIndex: openProtocolIndex,
    closeProtocolIndex: closeProtocolIndex,
    openDelegationChamber: openDelegationChamber,
    closeDelegationChamber: closeDelegationChamber,
    openDelegationDrawer: openDelegationDrawer,
    closeDelegationDrawer: closeDelegationDrawer,
    replayIntro: function () { startProtocolIntro(true); }
  };
})(window);
