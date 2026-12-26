/* ==========================================================================
   SHARED HEADER, MENU & FOOTER (one source for every page, file:/// safe)
   Each page calls SDFShell.header() right after <body> and SDFShell.footer()
   after <main>. Set <html data-page="..."> to mark the current menu item.
   Texts are English defaults; js/ui-app.js translates every data-i18n node.
   ========================================================================== */
(function (global) {
  'use strict';

  var page = document.documentElement.getAttribute('data-page') || '';
  var home = page === 'home' ? '' : 'index.html';

  /* inBar: also shown directly in the top bar on wide screens */
  var LINKS = [
    { id: 'home', href: home + '#heroStage', key: 'nav.homeBtn', text: 'Home' },
    { id: 'about', href: home + '#about', key: 'nav.about', text: 'About' },
    { id: 'program', href: 'program.html', key: 'nav.program', text: 'Programme', inBar: true },
    { id: 'delegations', href: home + '#delegations', key: 'nav.delegations', text: 'Delegations' },
    { id: 'organizers', href: 'organizers.html', key: 'nav.organizers', text: 'Organisers', inBar: true },
    { id: 'partnership', href: 'partnership.html', key: 'nav.partnership', text: 'Partnership', inBar: true },
    { id: 'apply', href: 'apply.html', key: 'nav.applyBtn', text: 'Apply' }
  ];

  function link(item, cls, attrs) {
    return '<a href="' + item.href + '" class="' + cls + '"' + (attrs || '') +
      (item.id === page ? ' aria-current="page"' : '') +
      ' data-i18n="' + item.key + '">' + item.text + '</a>';
  }

  function brand(tag, attrs) {
    return '<' + tag + ' class="capsule-brand"' + (attrs || '') + '>' +
      '<img src="assets/sdf27-emblem-clear.png" alt="" class="capsule-logo-img" />' +
      '<span class="capsule-brand-stack">' +
      '<span class="capsule-brand-main">SARAJEVO</span>' +
      '<span class="capsule-brand-sub">DIPLOMACY FORUM <em>’27</em></span>' +
      '</span></' + tag + '>';
  }

  function languageOption(code, name) {
    return '<button type="button" class="lang-dropdown-option" data-lang-btn="' + code + '" role="option" aria-selected="false">' +
      '<span class="lang-opt-code">' + code.toUpperCase() + '</span>' +
      '<span class="lang-opt-name">' + name + '</span></button>';
  }

  function headerHtml() {
    var bar = '';
    var menu = '';
    for (var i = 0; i < LINKS.length; i++) {
      if (LINKS[i].inBar) bar += link(LINKS[i], 'capsule-ghost-btn');
      menu += '<li>' + link(LINKS[i], 'fihrist-chapter-link fihrist-chapter-text', ' data-fihrist-link') + '</li>';
    }

    return '' +
      '<div id="mastheadSentinel" class="masthead-sentinel" aria-hidden="true"></div>' +
      '<header class="command-capsule-wrap"><nav class="command-capsule" data-i18n-aria="nav.indexBtn" aria-label="Menu">' +
      brand('a', ' href="' + home + '#heroStage" aria-label="Sarajevo Diplomacy Forum ’27"') +
      '<div class="capsule-controls">' +
      '<div class="capsule-links">' + bar + '</div>' +
      '<div class="lang-dropdown" id="langDropdown">' +
      '<button type="button" id="langDropdownBtn" class="lang-dropdown-trigger" aria-haspopup="listbox" aria-expanded="false" aria-label="Select Language">' +
      '<span id="langActiveCode" class="lang-active-code">EN</span>' +
      '<svg class="lang-chevron" width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2.5 4.5L6 8L9.5 4.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>' +
      '</button>' +
      '<div id="langDropdownMenu" class="lang-dropdown-menu" role="listbox" aria-label="Languages">' +
      languageOption('en', 'English') + languageOption('bs', 'Bosanski') + languageOption('tr', 'Türkçe') +
      '</div></div>' +
      '<button type="button" id="navIndexBtn" class="capsule-ghost-btn" aria-expanded="false" aria-controls="protocolIndexOverlay" data-i18n-aria="nav.indexBtn" aria-label="Menu">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><line x1="4" y1="8" x2="20" y2="8"></line><line x1="4" y1="16" x2="20" y2="16"></line></svg>' +
      '<span class="capsule-index-label" data-i18n="nav.indexBtn">Menu</span></button>' +
      '<a href="apply.html" id="navApplyBtn" class="btn-gold capsule-cta" data-i18n="nav.applyBtn">Apply</a>' +
      '</div></nav></header>' +

      '<aside id="protocolIndexOverlay" class="fihrist-overlay" role="dialog" aria-modal="true" aria-hidden="true" data-i18n-aria="nav.indexBtn" aria-label="Menu"><div class="fihrist-inner">' +
      '<div class="fihrist-topbar">' + brand('div') +
      '<button type="button" id="closeIndexBtn" class="btn-obsidian"><span data-i18n="nav.closeBtn">Close</span><span aria-hidden="true">✕</span></button></div>' +
      '<div class="fihrist-grid">' +
      '<div><h2 class="fihrist-section-title" data-i18n="nav.chaptersLabel">Pages</h2><ul class="fihrist-chapters">' + menu + '</ul></div>' +
      '<div><h2 class="fihrist-section-title" data-i18n="nav.delegationsLabel">Participating Delegations</h2>' +
      '<div id="indexDelegationGrid" class="fihrist-delegations-grid"></div></div>' +
      '</div>' +
      '<div class="fihrist-stamp"><span data-i18n="hero.dateVenue">3–6 May 2027 · International University of Sarajevo</span></div>' +
      '</div></aside>';
  }

  function footerHtml() {
    var links = '';
    for (var i = 0; i < LINKS.length; i++) {
      links += '<li>' + link(LINKS[i], 'capsule-ghost-btn') + '</li>';
    }
    return '' +
      '<footer id="siteFooter" class="site-footer"><div class="sdf-container"><div class="footer-grid">' +
      '<div class="footer-about">' +
      '<div class="footer-brand"><img src="assets/sdf27-emblem-clear.png" alt="" class="footer-logo-img" />' +
      '<span>SARAJEVO DIPLOMACY FORUM <em>’27</em></span></div>' +
      '<p class="footer-motto" data-i18n="footer.motto">“From Sarajevo to a More Peaceful World”</p>' +
      '<p data-i18n="footer.venue">International University of Sarajevo (IUS) · 3–6 May 2027</p>' +
      '<p data-i18n="footer.organisersLine">Co-organised by IUS Law Club &amp; Genç Diplomasi Derneği (GDD)</p>' +
      '</div>' +
      '<ul class="footer-links">' + links + '</ul>' +
      '</div><div class="footer-bottom"><span data-i18n="footer.rights">© 2027 Sarajevo Diplomacy Forum.</span></div></div></footer>';
  }

  /* Inserts where the calling inline <script> stands, so nothing pops in later */
  function insert(html) {
    document.currentScript.insertAdjacentHTML('beforebegin', html);
  }

  global.SDFShell = {
    header: function () { insert(headerHtml()); },
    footer: function () { insert(footerHtml()); }
  };
})(window);
