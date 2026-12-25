/**
 * SDF '27 — Monumental Indoor Diplomatic Summit Stage & 3D Analytical Pinhole Flag Engine
 * Mounts onto #plazaCanvas and #flagRingViewport inside #heroStage (#hallBackdrop stays 100% static).
 *
 * Preserves 100% of V1's 60+ FPS & file:/// safety architecture:
 * - Zero ES modules (classic IIFE exposing window.SDF3DCamera)
 * - Zero getImageData() / toDataURL() calls anywhere (100% file:/// SecurityError-free)
 * - Zero live CSS filter: blur() anywhere in hero
 * - 4 pre-baked optical DoF bitmap tiers (240x160 offscreen canvases) + 4 pre-baked satin-brass pole tiers
 * - Pre-computed Float32Array wave & trigonometry LUTs
 * - Pure 'source-over' column slice blitting & zero idle DOM writes when camera is stationary
 */
(function () {
  'use strict';

  var TWO_PI = Math.PI * 2;

  var FALLBACK_COUNTRIES = [
    { index: 0, code: 'BIH', iso2: 'ba' },
    { index: 1, code: 'TUR', iso2: 'tr' },
    { index: 2, code: 'DEU', iso2: 'de' },
    { index: 3, code: 'FRA', iso2: 'fr' },
    { index: 4, code: 'GBR', iso2: 'gb' },
    { index: 5, code: 'ITA', iso2: 'it' },
    { index: 6, code: 'HRV', iso2: 'hr' },
    { index: 7, code: 'AUT', iso2: 'at' },
    { index: 8, code: 'NLD', iso2: 'nl' },
    { index: 9, code: 'ESP', iso2: 'es' },
    { index: 10, code: 'POL', iso2: 'pl' },
    { index: 11, code: 'BEL', iso2: 'be' }
  ];

  function getCountries() {
    return (Array.isArray(window.SDF_COUNTRIES) && window.SDF_COUNTRIES.length > 0)
      ? window.SDF_COUNTRIES
      : FALLBACK_COUNTRIES;
  }

  // ==================== 3D WORLD GEOMETRY CONSTANTS ====================
  var R = 11.20;             // Spacious 19-nation outdoor UN Flag Plaza ring radius
  var R_plaza = 12.90;       // Raised circular travertine & granite UN island radius
  var R_medallion = 3.70;    // Central inlaid bronze & travertine SDF '27 seal radius
  var H_pole = 9.40;         // Towering 9.4m outdoor structural UN flagpole height
  var W_flag = 3.24;         // Protocol flag width (3:2, 88% inter-pole chord presence)
  var H_flag = 2.16;         // Protocol flag height (3:2, 4.35:1 ceremonial pole-to-flag ratio)

  // ==================== RUNTIME STATE ====================
  var initialized = false;
  var rafId = 0;
  var countries = getCountries();
  var total = countries.length;

  var reducedMotionQuery = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };
  var prefersReducedMotion = !!reducedMotionQuery.matches;

  var currentPos = 0;
  var targetPos = 0;
  var lastActiveIdx = -1;
  var frameCount = 0;

  var isDragging = false;
  var dragStartX = 0;
  var dragStartY = 0;
  var dragStartPos = 0;
  var dragMoved = false;
  var dragLockedHorizontal = false;
  var activePointerId = null;

  var heroVisible = true;
  var heroIntersecting = true;
  var chamberOpen = false;
  var initialPrepaintDone = false;

  // Intro sweep state (unified 8.000s master clock via setIntroProgress, or standalone playIntroSweep)
  var introSweep = {
    active: false,
    external: false,
    startTime: 0,
    duration: 5000,
    fromPos: 4.5, // ~135 degrees sweep across GBR -> FRA -> DEU -> TUR -> BIH
    toPos: 0
  };
  var lastFrameMs = 0;
  var prevCamAngleForPhysics = NaN;

  // DOM mounts
  var heroStageEl = null;
  var plazaCanvas = null;
  var plazaCtx = null;
  var viewportEl = null;

  // Flag & pole collections
  var poleRefs = [];
  var flagRenderers = [];

  // Dirty-tracking for zero idle DOM/canvas writes
  var plazaDirty = true;
  var lastPlazaAngle = NaN;
  var lastPlazaSw = 0;
  var lastPlazaSh = 0;
  var lastPlazaDpr = 0;

  var lastLayoutCamAngle = NaN;
  var lastLayoutSw = 0;
  var lastLayoutSh = 0;

  // ==================== PRE-COMPUTED TRIGONOMETRY LUTS ====================
  var SEG_72 = 72;
  var SIN_72 = new Float32Array(SEG_72);
  var COS_72 = new Float32Array(SEG_72);
  for (var k72 = 0; k72 < SEG_72; k72++) {
    var a72 = (k72 / SEG_72) * TWO_PI;
    SIN_72[k72] = Math.sin(a72);
    COS_72[k72] = Math.cos(a72);
  }

  var SEG_36 = 36;
  var SIN_36 = new Float32Array(SEG_36);
  var COS_36 = new Float32Array(SEG_36);
  for (var k36 = 0; k36 < SEG_36; k36++) {
    var a36 = (k36 / SEG_36) * TWO_PI;
    SIN_36[k36] = Math.sin(a36);
    COS_36[k36] = Math.cos(a36);
  }

  var SEG_24 = 24;
  var SIN_24 = new Float32Array(SEG_24 + 1);
  var COS_24 = new Float32Array(SEG_24 + 1);
  for (var k24 = 0; k24 <= SEG_24; k24++) {
    var a24 = (k24 / SEG_24) * TWO_PI;
    SIN_24[k24] = Math.sin(a24);
    COS_24[k24] = Math.cos(a24);
  }

  var SEG_12 = 12;
  var SIN_12 = new Float32Array(SEG_12);
  var COS_12 = new Float32Array(SEG_12);
  for (var k12 = 0; k12 < SEG_12; k12++) {
    var a12 = (k12 / SEG_12) * TWO_PI;
    SIN_12[k12] = Math.sin(a12);
    COS_12[k12] = Math.cos(a12);
  }

  var SEG_8 = 8;
  var SIN_8 = new Float32Array(SEG_8);
  var COS_8 = new Float32Array(SEG_8);
  for (var k8 = 0; k8 < SEG_8; k8++) {
    var a8 = (k8 / SEG_8) * TWO_PI;
    SIN_8[k8] = Math.sin(a8);
    COS_8[k8] = Math.cos(a8);
  }

  // ==================== ANALYTICAL 3D PINHOLE CAMERA ====================
  function getNormalizedIndex(val) {
    return ((val % total) + total) % total;
  }

  function getCamAngle() {
    return currentPos * (TWO_PI / total);
  }

  function getCamParams(sw, sh) {
    if (sw < 680) {
      return {
        D_cam: 30.2,
        H_cam: 6.95,
        pitch: 0.145,
        f: Math.max(410, sw * 1.04),
        cx: sw * 0.50,
        cy: sh * 0.365
      };
    }
    if (sw < 1180) {
      return {
        D_cam: 28.8,
        H_cam: 6.75,
        pitch: 0.145,
        f: Math.min(860, Math.max(690, sw * 0.78)),
        cx: sw * 0.385,
        cy: sh * 0.555
      };
    }
    return {
      D_cam: 28.6,
      H_cam: 6.75,
      pitch: 0.145,
      f: Math.min(890, sh * 0.99),
      cx: sw * 0.45,
      cy: sh * 0.56
    };
  }

  // ==================== UN PALAIS DES NATIONS VISTA ↔ 3D TERRACE HORIZON LOCK ====================
  var backdropEl = null;

  function syncChamberBackdrop(terraceY) {
    if (!backdropEl) backdropEl = document.querySelector('.chamber-rotunda-bg');
    if (!backdropEl) return;
    backdropEl.style.backgroundSize = '';
    backdropEl.style.backgroundPosition = '';
    backdropEl.style.height = Math.max(200, Math.round(terraceY + 6)) + 'px';
  }

  function project(wx, wy, wz, sw, sh, camAngleOverride) {
    var a = camAngleOverride !== undefined ? camAngleOverride : getCamAngle();
    var p = getCamParams(sw, sh);

    var cosA = Math.cos(a);
    var sinA = Math.sin(a);
    var rx = wx * cosA - wz * sinA;
    var rz = wx * sinA + wz * cosA;

    var dx = rx;
    var dy = wy - p.H_cam;
    var dz = rz - p.D_cam;

    var cosP = Math.cos(p.pitch);
    var sinP = Math.sin(p.pitch);
    var zc = -dz * cosP - dy * sinP;
    var yc = dy * cosP - dz * sinP;

    var safeZc = zc > 0.2 ? zc : 0.2;
    var scale = p.f / safeZc;
    return {
      sx: p.cx + dx * scale,
      sy: p.cy - yc * scale,
      zc: safeZc,
      scale: scale
    };
  }

  // ==================== PROGRESSIVE FOCUS-LOCK DEPTH-OF-FIELD OPACITY STOPS ====================
  var SDF_FLAG_OPACITY_STOPS = [
    { ad: 0.18, opacity: 1.00 },
    { ad: 1.00, opacity: 0.88 },
    { ad: 2.00, opacity: 0.78 },
    { ad: 3.50, opacity: 0.68 },
    { ad: 9.50, opacity: 0.58 }
  ];

  var SDF_POLE_OPACITY_STOPS = [
    { ad: 0.18, opacity: 1.00 },
    { ad: 1.00, opacity: 0.90 },
    { ad: 2.00, opacity: 0.80 },
    { ad: 3.50, opacity: 0.70 },
    { ad: 9.50, opacity: 0.60 }
  ];

  function sampleDofStops(stops, ad) {
    var clamped = Math.min(9.5, ad);
    var s0 = stops[0];
    var s1 = stops[stops.length - 1];
    for (var i = 0; i < stops.length - 1; i++) {
      if (clamped >= stops[i].ad && clamped <= stops[i + 1].ad) {
        s0 = stops[i];
        s1 = stops[i + 1];
        break;
      }
    }
    var span = s1.ad - s0.ad || 1;
    return s0.opacity + (s1.opacity - s0.opacity) * ((clamped - s0.ad) / span);
  }

  function applyPoleDepthStyle(el, ad) {
    var flagWrap = el._flagWrap;
    var poleGroup = el._poleGroup;

    if (ad <= 0.18) {
      if (flagWrap) {
        flagWrap.style.opacity = '1';
      }
      if (poleGroup) {
        poleGroup.style.opacity = '1';
      }
      return;
    }

    if (flagWrap) {
      flagWrap.style.opacity = sampleDofStops(SDF_FLAG_OPACITY_STOPS, ad).toFixed(3);
    }
    if (poleGroup) {
      poleGroup.style.opacity = sampleDofStops(SDF_POLE_OPACITY_STOPS, ad).toFixed(3);
    }
  }

  // ==================== PROCEDURAL OBSIDIAN MARBLE & CONTACT SHADOW SPRITES ====================
  function createObsidianMarbleTileCanvas() {
    var tile = document.createElement('canvas');
    tile.width = 128;
    tile.height = 128;
    var tctx = tile.getContext('2d');
    tctx.clearRect(0, 0, 128, 128);

    // Subtle deep midnight mineral strata
    for (var y = 0; y < 128; y += 4) {
      var h = ((y * 31 + 17) ^ (y * 11)) & 31;
      if (h < 8) {
        tctx.fillStyle = 'rgba(155, 185, 228, 0.12)';
        tctx.fillRect(0, y, 128, 1);
      } else if (h > 23) {
        tctx.fillStyle = 'rgba(2, 6, 14, 0.30)';
        tctx.fillRect(0, y, 128, 1 + (h & 1));
      }
    }

    // Delicate diagonal champagne-quartz & slate micro-veins
    tctx.lineWidth = 0.85;
    for (var v = 0; v < 7; v++) {
      var startX = (v * 23) % 128;
      var startY = (v * 37) % 128;
      tctx.strokeStyle = (v % 3 === 0)
        ? 'rgba(200, 169, 106, 0.15)'
        : 'rgba(130, 164, 214, 0.14)';
      tctx.beginPath();
      tctx.moveTo(startX, startY);
      tctx.bezierCurveTo(
        startX + 26, startY + 14 - (v % 3) * 8,
        startX + 54, startY + 32 + (v % 2) * 9,
        startX + 86, startY + 46
      );
      tctx.stroke();
    }

    // Polished crystalline micro-flecks
    for (var i = 0; i < 180; i++) {
      var rx = ((i * 59 + 19) ^ (i * 23)) & 127;
      var ry = ((i * 41 + 43) ^ (i * 13)) & 127;
      var rw = 1 + (i % 4);
      if (i % 4 === 0) {
        tctx.fillStyle = 'rgba(212, 182, 120, 0.16)';
      } else if (i % 3 === 0) {
        tctx.fillStyle = 'rgba(176, 204, 242, 0.16)';
      } else {
        tctx.fillStyle = 'rgba(2, 7, 16, 0.28)';
      }
      tctx.fillRect(rx, ry, rw, 1);
    }

    return tile;
  }

  function createOccSpriteCanvas() {
    var sp = document.createElement('canvas');
    sp.width = 64;
    sp.height = 64;
    var sctx = sp.getContext('2d');
    var g = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0.00, 'rgba(1, 4, 10, 0.78)');
    g.addColorStop(0.38, 'rgba(2, 7, 16, 0.48)');
    g.addColorStop(0.72, 'rgba(3, 9, 20, 0.16)');
    g.addColorStop(1.00, 'rgba(3, 9, 20, 0)');
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, 64, 64);
    return sp;
  }

  function createPedestalGlowSprite() {
    var sp = document.createElement('canvas');
    sp.width = 64;
    sp.height = 64;
    var sctx = sp.getContext('2d');
    var g = sctx.createRadialGradient(32, 32, 2, 32, 32, 32);
    g.addColorStop(0.00, 'rgba(218, 188, 124, 0.22)');
    g.addColorStop(0.48, 'rgba(200, 169, 106, 0.08)');
    g.addColorStop(1.00, 'rgba(200, 169, 106, 0)');
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, 64, 64);
    return sp;
  }

  var obsidianMarbleTile = createObsidianMarbleTileCanvas();
  var obsidianPattern = null;
  var occSprite = createOccSpriteCanvas();
  var pedestalGlowSprite = createPedestalGlowSprite();

  var OBSIDIAN_MARBLE_RGB = [
    [7, 18, 35],
    [9, 22, 43],
    [11, 26, 49],
    [8, 20, 38],
    [12, 29, 54]
  ];

  // ==================== 3D SUMMIT PLATFORM & MONOCHROME GOLD CENTER SEAL ====================
  function traceProjectedCircle36(ctx, radius, wy, offX, offZ, sw, sh, camAngle) {
    ctx.beginPath();
    for (var k = 0; k < SEG_36; k++) {
      var p = project(radius * SIN_36[k] + offX, wy, radius * COS_36[k] + offZ, sw, sh, camAngle);
      if (k === 0) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    ctx.closePath();
  }

  function traceProjectedCircle72(ctx, radius, wy, offX, offZ, sw, sh, camAngle) {
    ctx.beginPath();
    for (var k = 0; k < SEG_72; k++) {
      var p = project(radius * SIN_72[k] + offX, wy, radius * COS_72[k] + offZ, sw, sh, camAngle);
      if (k === 0) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    ctx.closePath();
  }

  function traceFloorPolyline(ctx, pts, sw, sh, camAngle, closeIt, zOffset) {
    var zOff = zOffset || 0;
    ctx.beginPath();
    for (var i = 0; i < pts.length; i++) {
      var p = project(pts[i][0], 0, pts[i][1] + zOff, sw, sh, camAngle);
      if (i === 0) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    if (closeIt) ctx.closePath();
  }

  // Minimalist Geometric Vector Glyphs for Engraved 'SDF ’27' Floor Seal (100% 3D floor-projected)
  var SEAL_GLYPHS = {
    S: [
      [[0.36, -0.44], [0.22, -0.52], [-0.14, -0.52], [-0.32, -0.40], [-0.32, -0.22], [-0.14, -0.08], [0.18, 0.04], [0.34, 0.18], [0.34, 0.38], [0.16, 0.52], [-0.20, 0.52], [-0.36, 0.42]]
    ],
    D: [
      [[-0.32, -0.52], [-0.32, 0.52]],
      [[-0.32, -0.52], [0.06, -0.52], [0.28, -0.36], [0.36, -0.14], [0.36, 0.14], [0.28, 0.36], [0.06, 0.52], [-0.32, 0.52]]
    ],
    F: [
      [[-0.30, 0.52], [-0.30, -0.52], [0.32, -0.52]],
      [[-0.30, -0.02], [0.20, -0.02]]
    ],
    APOS: [
      [[0.06, -0.52], [0.06, -0.30], [-0.08, -0.12]]
    ],
    '2': [
      [[-0.32, -0.34], [-0.16, -0.52], [0.16, -0.52], [0.32, -0.36], [0.32, -0.16], [0.12, 0.08], [-0.34, 0.52], [0.36, 0.52]]
    ],
    '7': [
      [[-0.34, -0.52], [0.34, -0.52], [-0.08, 0.52]]
    ]
  };

  function drawProjectedSealText(ctx, sw, sh) {
    // Project crisp flush-etched 'SDF ’27' onto the y=0 marble floor plane
    var chars = [
      { key: 'S', cx: -1.18 },
      { key: 'D', cx: -0.74 },
      { key: 'F', cx: -0.31 },
      { key: 'APOS', cx: 0.29 },
      { key: '2', cx: 0.68 },
      { key: '7', cx: 1.14 }
    ];
    var zBase = 1.44;
    var sxScale = 0.27;
    var szScale = 0.36;

    // 1. Subtle recessed stone shadow pass (+0.036m z offset)
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(2, 6, 14, 0.58)';
    ctx.lineWidth = Math.max(1.25, sw < 640 ? 1.35 : 2.1);
    ctx.beginPath();
    for (var c = 0; c < chars.length; c++) {
      var item = chars[c];
      var strokes = SEAL_GLYPHS[item.key];
      for (var s = 0; s < strokes.length; s++) {
        var poly = strokes[s];
        for (var i = 0; i < poly.length; i++) {
          var wx = item.cx + poly[i][0] * sxScale;
          var wz = zBase + poly[i][1] * szScale + 0.036;
          var p = project(wx, 0, wz, sw, sh, 0);
          if (i === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
      }
    }
    ctx.stroke();

    // 2. Architectural etched satin-platinum inlay pass
    ctx.strokeStyle = 'rgba(214, 223, 236, 0.54)';
    ctx.lineWidth = Math.max(1.0, sw < 640 ? 1.1 : 1.75);
    ctx.beginPath();
    for (var c2 = 0; c2 < chars.length; c2++) {
      var item2 = chars[c2];
      var strokes2 = SEAL_GLYPHS[item2.key];
      for (var s2 = 0; s2 < strokes2.length; s2++) {
        var poly2 = strokes2[s2];
        for (var i2 = 0; i2 < poly2.length; i2++) {
          var wx2 = item2.cx + poly2[i2][0] * sxScale;
          var wz2 = zBase + poly2[i2][1] * szScale;
          var p2 = project(wx2, 0, wz2, sw, sh, 0);
          if (i2 === 0) ctx.moveTo(p2.sx, p2.sy);
          else ctx.lineTo(p2.sx, p2.sy);
        }
      }
    }
    ctx.stroke();
  }

  // Official SDF '27 Transparent Emblem Stamp for 3D Perspective-Projected Marble Floor Medallion (100% file:/// safe)
  var floorEmblemStamp = null;
  (function loadOfficialFloorEmblem() {
    var img = new Image();
    img.onload = function () {
      var sz = 280;
      var c = document.createElement('canvas');
      c.width = sz;
      c.height = sz;
      var cctx = c.getContext('2d');
      var aspect = (img.naturalWidth && img.naturalHeight) ? (img.naturalWidth / img.naturalHeight) : 1;
      var drawH = sz * 0.86;
      var drawW = drawH * aspect;
      if (drawW > sz * 0.86) {
        drawW = sz * 0.86;
        drawH = drawW / aspect;
      }
      var dx = (sz - drawW) * 0.5;
      var dy = (sz - drawH) * 0.5;
      cctx.clearRect(0, 0, sz, sz);
      cctx.drawImage(img, dx, dy, drawW, drawH);
      floorEmblemStamp = c;
      plazaDirty = true;
    };
    img.src = 'assets/sdf27-emblem-clear.png';
  })();

  // ==================== SUNLIT TRAVERTINE TERRACE & 3D RAISED UN PLAZA RENDERER ====================
  function createTravertineTileCanvas() {
    var tile = document.createElement('canvas');
    tile.width = 96;
    tile.height = 96;
    var tctx = tile.getContext('2d');
    tctx.fillStyle = '#E4E0D7';
    tctx.fillRect(0, 0, 96, 96);

    for (var y = 0; y < 96; y += 2) {
      var v = ((y * 37) ^ (y * 13)) & 31;
      if (v < 9) {
        tctx.fillStyle = 'rgba(255, 253, 248, 0.35)';
        tctx.fillRect(0, y, 96, 1);
      } else if (v > 22) {
        tctx.fillStyle = 'rgba(128, 120, 108, 0.14)';
        tctx.fillRect(0, y, 96, 1);
      }
    }

    for (var i = 0; i < 140; i++) {
      var rx = ((i * 53 + 17) ^ (i * 19)) % 96;
      var ry = ((i * 31 + 29) ^ (i * 11)) % 96;
      tctx.fillStyle = (i % 3 === 0) ? 'rgba(255, 254, 250, 0.30)' : 'rgba(118, 110, 98, 0.14)';
      tctx.fillRect(rx, ry, 2, 1);
    }
    return tile;
  }

  var travertineTile = createTravertineTileCanvas();
  var staticTerraceCanvas = document.createElement('canvas');
  var staticTerraceCtx = staticTerraceCanvas.getContext('2d');

  var TRAVERTINE_RGB = [
    [238, 234, 226],
    [231, 226, 217],
    [242, 239, 232],
    [226, 221, 211],
    [235, 231, 223]
  ];

  // World-locked warm morning sunlight azimuth (~129 degrees)
  var SUN_AZ = 2.25;
  var SDX = Math.cos(SUN_AZ);
  var SDZ = Math.sin(SUN_AZ);
  var PDX = -SDZ;
  var PDZ = SDX;

  function rebuildStaticTerrace(sw, sh, dpr, terraceY) {
    staticTerraceCanvas.width = Math.round(sw * dpr);
    staticTerraceCanvas.height = Math.round(sh * dpr);
    var sctx = staticTerraceCtx;
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sctx.clearRect(0, 0, sw, sh);

    // 1. Warm sunlit limestone/travertine courtyard terrace base (terraceY .. sh)
    var groundGrad = sctx.createLinearGradient(0, terraceY, 0, sh);
    groundGrad.addColorStop(0.00, '#E3E1DA');
    groundGrad.addColorStop(0.24, '#DFDBD1');
    groundGrad.addColorStop(0.62, '#D9D4C8');
    groundGrad.addColorStop(1.00, '#D2CCC0');
    sctx.fillStyle = groundGrad;
    sctx.fillRect(0, terraceY, sw, sh - terraceY);

    // 2. Subtle procedural travertine stone grain
    var sPat = sctx.createPattern(travertineTile, 'repeat');
    if (sPat) {
      sctx.save();
      sctx.globalAlpha = 0.055;
      sctx.fillStyle = sPat;
      sctx.fillRect(0, terraceY, sw, sh - terraceY);
      sctx.restore();
    }

    // 3. 3D camera-projected horizontal terrace ashlar stone courses (100% locked to camera!)
    sctx.strokeStyle = 'rgba(112, 106, 96, 0.14)';
    sctx.lineWidth = 0.85;
    var courseZs = [-24.5, -20.5, -16.8, 14.8, 18.5, 22.0];
    for (var c = 0; c < courseZs.length; c++) {
      var py = project(0, -0.18, courseZs[c], sw, sh, 0).sy;
      if (py > terraceY + 6 && py < sh) {
        sctx.beginPath();
        sctx.moveTo(0, py);
        sctx.lineTo(sw, py);
        sctx.stroke();
      }
    }

    // 4. Crisp 3D-projected low limestone terrace parapet curb along terraceY
    sctx.strokeStyle = 'rgba(248, 246, 240, 0.85)';
    sctx.lineWidth = 1.6;
    sctx.beginPath();
    sctx.moveTo(0, terraceY + 0.8);
    sctx.lineTo(sw, terraceY + 0.8);
    sctx.stroke();

    sctx.strokeStyle = 'rgba(128, 122, 110, 0.34)';
    sctx.lineWidth = 1.0;
    sctx.beginPath();
    sctx.moveTo(0, terraceY + 2.4);
    sctx.lineTo(sw, terraceY + 2.4);
    sctx.stroke();

    // 5. 48px sunlit atmospheric horizon feather merging Ariana Park trees cleanly into terrace
    var mistTop = terraceY - 34;
    var mistH = 48;
    var horizonMistGrad = sctx.createLinearGradient(0, mistTop, 0, mistTop + mistH);
    horizonMistGrad.addColorStop(0.00, 'rgba(227, 225, 218, 0)');
    horizonMistGrad.addColorStop(0.48, 'rgba(227, 225, 218, 0.36)');
    horizonMistGrad.addColorStop(0.76, 'rgba(227, 225, 218, 0.94)');
    horizonMistGrad.addColorStop(1.00, 'rgba(227, 225, 218, 0)');
    sctx.fillStyle = horizonMistGrad;
    sctx.fillRect(0, mistTop, sw, mistH);
  }

  function renderMonochromeGoldCenterSeal(ctx, camAngle, sw, sh) {
    var rMed = R_medallion;       // 3.70m
    var rInnerBed = rMed * 0.78;

    // A. Recessed warm honed travertine medallion bed
    traceProjectedCircle72(ctx, rMed, 0, 0, 0, sw, sh, camAngle);
    ctx.fillStyle = '#DCD6CA';
    ctx.fill();

    // Outer recessed stone seam + antique-bronze bezel ring
    traceProjectedCircle72(ctx, rMed + 0.06, 0, 0, 0, sw, sh, camAngle);
    ctx.strokeStyle = 'rgba(72, 66, 56, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    traceProjectedCircle72(ctx, rMed, 0, 0, 0, sw, sh, camAngle);
    ctx.strokeStyle = 'rgba(162, 134, 82, 0.76)';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // 19 world-locked delegation azimuth ticks inside outer bronze bezel
    ctx.strokeStyle = 'rgba(116, 98, 66, 0.50)';
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    for (var i = 0; i < total; i++) {
      var ti = i * (TWO_PI / total);
      var si = Math.sin(ti);
      var ci = Math.cos(ti);
      var pT0 = project(rMed * 0.82 * si, 0, rMed * 0.82 * ci, sw, sh, camAngle);
      var pT1 = project(rMed * 0.96 * si, 0, rMed * 0.96 * ci, sw, sh, camAngle);
      ctx.moveTo(pT0.sx, pT0.sy);
      ctx.lineTo(pT1.sx, pT1.sy);
    }
    ctx.stroke();

    // B. Inner inlaid travertine & bronze rings
    traceProjectedCircle72(ctx, rInnerBed, 0, 0, 0, sw, sh, camAngle);
    ctx.fillStyle = '#E5E0D6';
    ctx.fill();
    ctx.strokeStyle = 'rgba(154, 126, 76, 0.72)';
    ctx.lineWidth = 1.15;
    ctx.stroke();

    traceProjectedCircle72(ctx, rInnerBed * 0.91, 0, 0, 0, sw, sh, camAngle);
    ctx.strokeStyle = 'rgba(100, 96, 88, 0.28)';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // Fine 36-point engraved bronze beading circle
    ctx.fillStyle = 'rgba(140, 114, 70, 0.46)';
    var rBead = rInnerBed * 0.84;
    for (var b = 0; b < SEG_36; b++) {
      var pb = project(rBead * SIN_36[b], 0, rBead * COS_36[b], sw, sh, camAngle);
      ctx.fillRect(pb.sx - 0.65, pb.sy - 0.5, 1.3, 1.0);
    }

    // C. 3D Perspective-Projected Official SDF '27 Emblem inlaid into travertine floor
    if (floorEmblemStamp) {
      var rLogo = rInnerBed * 0.78;
      var pCenter = project(0, 0, 0, sw, sh, camAngle);
      var pRight = project(rLogo, 0, 0, sw, sh, 0);
      var pFront = project(0, 0, rLogo, sw, sh, 0);
      var pBack = project(0, 0, -rLogo, sw, sh, 0);
      var rx = Math.max(14, Math.abs(pRight.sx - pCenter.sx));
      var ry = Math.max(4, Math.abs(pFront.sy - pBack.sy) * 0.5);
      var foreshortenY = ry / rx;

      ctx.save();
      ctx.translate(pCenter.sx, pCenter.sy);
      ctx.scale(1, foreshortenY);
      ctx.rotate(camAngle);
      ctx.globalAlpha = 0.90;
      ctx.drawImage(floorEmblemStamp, -rx, -rx, rx * 2, rx * 2);
      ctx.restore();
    }
  }

  function renderPlazaScene(camAngle, sw, sh) {
    if (!plazaCanvas || !plazaCtx || sw <= 0 || sh <= 0) return;

    // Cap DPR at 1.35 for locked 60+ FPS smooth orbit rendering
    var dpr = Math.min(window.devicePixelRatio || 1, 1.35);
    var sizeChanged = sw !== lastPlazaSw || sh !== lastPlazaSh || dpr !== lastPlazaDpr;
    var angleChanged = isNaN(lastPlazaAngle) || Math.abs(camAngle - lastPlazaAngle) > 0.00005;

    if (!plazaDirty && !sizeChanged && !angleChanged) {
      return;
    }
    if (lastPlazaSw > 0 && !plazaDirty && !sizeChanged && (!chamberOpen || document.hidden)) {
      return;
    }

    var pTerrace = project(0, -0.18, -27.5, sw, sh, 0);
    var pBackPlaza = project(0, -0.18, -(R_plaza + 0.75), sw, sh, 0);
    var terraceY = Math.min(pTerrace.sy, pBackPlaza.sy - 22);

    if (sizeChanged || plazaDirty) {
      syncChamberBackdrop(terraceY);
    }

    if (sizeChanged) {
      plazaCanvas.width = Math.round(sw * dpr);
      plazaCanvas.height = Math.round(sh * dpr);
      rebuildStaticTerrace(sw, sh, dpr, terraceY);
      lastPlazaSw = sw;
      lastPlazaSh = sh;
      lastPlazaDpr = dpr;
    }

    lastPlazaAngle = camAngle;
    plazaDirty = false;

    var ctx = plazaCtx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, sw, sh);

    // ==================== STEP A: BLIT 3D SUNLIT TRAVERTINE TERRACE & HORIZON MIST ====================
    ctx.drawImage(staticTerraceCanvas, 0, 0, sw, sh);

    // ==================== STEP B: SOLID 3D RAISED TRAVERTINE & GRANITE UN PLAZA ISLAND ====================
    var rOuterGranite = R_plaza + 0.38;
    var rInnerTravertine = R_plaza - 0.16;
    var stepDropY = -0.18; // True 18cm 3D extruded granite curb riser onto the terrace
    var pPlazaBackY = project(0, 0, -rOuterGranite, sw, sh, 0).sy;
    var pPlazaFrontY = project(0, 0, rOuterGranite, sw, sh, 0).sy;

    // 1. Soft directional sunlight perimeter drop shadow on terrace (wy = -0.18m)
    traceProjectedCircle36(ctx, rOuterGranite + 0.22, stepDropY, SDX * 0.32, SDZ * 0.32, sw, sh, camAngle);
    ctx.fillStyle = 'rgba(28, 36, 48, 0.16)';
    ctx.fill();

    traceProjectedCircle36(ctx, rOuterGranite + 0.08, stepDropY, SDX * 0.14, SDZ * 0.14, sw, sh, camAngle);
    ctx.fillStyle = 'rgba(24, 32, 44, 0.24)';
    ctx.fill();

    // 2. True 3D Extruded Vertical Granite Step Riser (wy = 0 down to wy = -0.18m) around visible perimeter
    var cosCam = Math.cos(camAngle);
    var sinCam = Math.sin(camAngle);
    for (var f = 0; f < SEG_36; f++) {
      var fNext = (f + 1) % SEG_36;
      var s0 = SIN_36[f], c0 = COS_36[f];
      var s1 = SIN_36[fNext], c1 = COS_36[fNext];
      var nx = (s0 + s1) * 0.5;
      var nz = (c0 + c1) * 0.5;
      // Camera-space Z of facet normal: draw front-facing & side-facing granite riser faces
      var rnz = nx * sinCam + nz * cosCam;
      if (rnz < -0.12) continue;

      var pt0 = project(rOuterGranite * s0, 0, rOuterGranite * c0, sw, sh, camAngle);
      var pt1 = project(rOuterGranite * s1, 0, rOuterGranite * c1, sw, sh, camAngle);
      var pb1 = project(rOuterGranite * s1, stepDropY, rOuterGranite * c1, sw, sh, camAngle);
      var pb0 = project(rOuterGranite * s0, stepDropY, rOuterGranite * c0, sw, sh, camAngle);

      var sunDot = Math.max(-1, Math.min(1, nx * (-SDX) + nz * (-SDZ)));
      var shade = 0.5 + 0.5 * sunDot;
      var rCol = Math.round(86 + 40 * shade);
      var gCol = Math.round(94 + 41 * shade);
      var bCol = Math.round(106 + 42 * shade);

      ctx.beginPath();
      ctx.moveTo(pt0.sx, pt0.sy);
      ctx.lineTo(pt1.sx, pt1.sy);
      ctx.lineTo(pb1.sx, pb1.sy);
      ctx.lineTo(pb0.sx, pb0.sy);
      ctx.closePath();
      ctx.fillStyle = 'rgb(' + rCol + ',' + gCol + ',' + bCol + ')';
      ctx.fill();

      // Crisp bottom contact shadow line where stone riser meets travertine terrace
      ctx.strokeStyle = 'rgba(24, 30, 40, 0.42)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(pb0.sx, pb0.sy);
      ctx.lineTo(pb1.sx, pb1.sy);
      ctx.stroke();
    }

    // 3. Outer Architectural Granite Curb Top Ring (wy = 0)
    traceProjectedCircle72(ctx, rOuterGranite, 0, 0, 0, sw, sh, camAngle);
    var graniteGrad = ctx.createLinearGradient(0, pPlazaBackY, 0, pPlazaFrontY);
    graniteGrad.addColorStop(0.00, '#969FA9');
    graniteGrad.addColorStop(0.45, '#7A8490');
    graniteGrad.addColorStop(1.00, '#68727E');
    ctx.fillStyle = graniteGrad;
    ctx.fill();

    // Sunlit top bevel highlight on outer granite curb
    traceProjectedCircle72(ctx, rOuterGranite - 0.04, 0, 0, 0, sw, sh, camAngle);
    ctx.strokeStyle = 'rgba(255, 252, 245, 0.42)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // 36 radial cut-granite curb block joints
    ctx.strokeStyle = 'rgba(24, 32, 44, 0.24)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    for (var s = 0; s < SEG_36; s++) {
      var pIn = project(rInnerTravertine * SIN_36[s], 0, rInnerTravertine * COS_36[s], sw, sh, camAngle);
      var pOut = project(rOuterGranite * SIN_36[s], 0, rOuterGranite * COS_36[s], sw, sh, camAngle);
      ctx.moveTo(pIn.sx, pIn.sy);
      ctx.lineTo(pOut.sx, pOut.sy);
    }
    ctx.stroke();

    // 4. Solid Warm Travertine Base Fill + 5 Concentric Ashlar Courses x 24 3D Quads
    traceProjectedCircle72(ctx, rInnerTravertine, 0, 0, 0, sw, sh, camAngle);
    ctx.fillStyle = '#EAE5DC';
    ctx.fill();

    var ringRadii = [R_medallion, 5.65, 7.65, 9.55, R, rInnerTravertine];
    ctx.lineWidth = 0.75;
    ctx.strokeStyle = 'rgba(116, 108, 96, 0.22)';

    for (var rIdx = 0; rIdx < ringRadii.length - 1; rIdx++) {
      var r0 = ringRadii[rIdx];
      var r1 = ringRadii[rIdx + 1];

      for (var sIdx = 0; sIdx < SEG_24; sIdx++) {
        var sa0 = SIN_24[sIdx], ca0 = COS_24[sIdx];
        var sa1 = SIN_24[sIdx + 1], ca1 = COS_24[sIdx + 1];

        var q00 = project(r0 * sa0, 0, r0 * ca0, sw, sh, camAngle);
        var q01 = project(r0 * sa1, 0, r0 * ca1, sw, sh, camAngle);
        var q11 = project(r1 * sa1, 0, r1 * ca1, sw, sh, camAngle);
        var q10 = project(r1 * sa0, 0, r1 * ca0, sw, sh, camAngle);

        var midZc = (q00.zc + q11.zc) * 0.5;
        var depthT = Math.max(0, Math.min(1, (midZc - 17) / 28));
        var shadeIdx = (rIdx * 7 + sIdx * 13 + rIdx * sIdx * 3) % TRAVERTINE_RGB.length;
        var baseRgb = TRAVERTINE_RGB[shadeIdx];
        var br = Math.round(baseRgb[0] - depthT * 8);
        var bg = Math.round(baseRgb[1] - depthT * 7);
        var bb = Math.round(baseRgb[2] - depthT * 6);

        ctx.beginPath();
        ctx.moveTo(q00.sx, q00.sy);
        ctx.lineTo(q01.sx, q01.sy);
        ctx.lineTo(q11.sx, q11.sy);
        ctx.lineTo(q10.sx, q10.sy);
        ctx.closePath();
        ctx.fillStyle = 'rgb(' + br + ',' + bg + ',' + bb + ')';
        ctx.fill();
        ctx.stroke();
      }
    }

    // Crisp pole-circle stone inlay seam along R = 11.20m
    traceProjectedCircle72(ctx, R, 0, 0, 0, sw, sh, camAngle);
    ctx.strokeStyle = 'rgba(116, 108, 96, 0.30)';
    ctx.lineWidth = 1.0;
    ctx.stroke();

    // ==================== STEP C: FLUSH INLAID BRONZE & TRAVERTINE 'SDF ’27' CENTER SEAL ====================
    renderMonochromeGoldCenterSeal(ctx, camAngle, sw, sh);

    // ==================== STEP D: DIRECTIONAL SUN POLE SHADOWS & RECESSED BRONZE/GRANITE SOCKETS ====================
    var stepAngle = TWO_PI / total;
    for (var idx = 0; idx < total; idx++) {
      var pTheta = idx * stepAngle;
      var wx = R * Math.sin(pTheta);
      var wz = R * Math.cos(pTheta);
      var pBase = project(wx, 0, wz, sw, sh, camAngle);
      var distFade = Math.max(0.45, Math.min(1.0, 1.0 - (pBase.zc - 20) / 42));

      // 1. Directional morning sun cast shadow across travertine stones (parallel SDX, SDZ)
      var shadowLen = 3.2;
      var pTip = project(wx + SDX * shadowLen, 0, wz + SDZ * shadowLen, sw, sh, camAngle);
      var shGrad = ctx.createLinearGradient(pBase.sx, pBase.sy, pTip.sx, pTip.sy);
      shGrad.addColorStop(0.00, 'rgba(32, 40, 52, ' + (0.34 * distFade).toFixed(3) + ')');
      shGrad.addColorStop(0.55, 'rgba(32, 40, 52, ' + (0.14 * distFade).toFixed(3) + ')');
      shGrad.addColorStop(1.00, 'rgba(32, 40, 52, 0)');

      var bL = project(wx - PDX * 0.16, 0, wz - PDZ * 0.16, sw, sh, camAngle);
      var bR = project(wx + PDX * 0.16, 0, wz + PDZ * 0.16, sw, sh, camAngle);
      var tR = project(wx + SDX * shadowLen + PDX * 0.24, 0, wz + SDZ * shadowLen + PDZ * 0.24, sw, sh, camAngle);
      var tL = project(wx + SDX * shadowLen - PDX * 0.24, 0, wz + SDZ * shadowLen - PDZ * 0.24, sw, sh, camAngle);

      ctx.beginPath();
      ctx.moveTo(bL.sx, bL.sy);
      ctx.lineTo(bR.sx, bR.sy);
      ctx.lineTo(tR.sx, tR.sy);
      ctx.lineTo(tL.sx, tL.sy);
      ctx.closePath();
      ctx.fillStyle = shGrad;
      ctx.fill();

      // 2. Crisp elliptical contact occlusion directly under architectural socket collar
      var occRx = Math.max(4.5, 0.42 * pBase.scale);
      var occRy = Math.max(1.6, occRx * 0.28);
      ctx.globalAlpha = 0.72 * distFade;
      ctx.drawImage(occSprite, pBase.sx - occRx, pBase.sy - occRy, occRx * 2, occRy * 2);
      ctx.globalAlpha = 1;

      // 3. Recessed machined bronze-granite architectural floor mounting socket (r = 0.26m)
      ctx.beginPath();
      for (var k = 0; k < SEG_12; k++) {
        var pp = project(wx + 0.26 * COS_12[k], 0, wz + 0.26 * SIN_12[k], sw, sh, camAngle);
        if (k === 0) ctx.moveTo(pp.sx, pp.sy);
        else ctx.lineTo(pp.sx, pp.sy);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(58, 64, 72, ' + (0.86 * distFade).toFixed(3) + ')';
      ctx.fill();
      ctx.strokeStyle = 'rgba(235, 232, 224, ' + (0.58 * distFade).toFixed(3) + ')';
      ctx.lineWidth = Math.max(0.75, 1.15 * (pBase.scale / 48));
      ctx.stroke();
    }
  }

  // ==================== PROCEDURAL DUCHESSE-SATIN WEAVE & ANISOTROPIC CONICAL FOLD LIGHT MAP ====================
  function createWovenPatternCanvas() {
    var tile = document.createElement('canvas');
    tile.width = 48;
    tile.height = 48;
    var wctx = tile.getContext('2d');
    wctx.clearRect(0, 0, 48, 48);

    // Fine heavy ceremonial duchesse-satin micro-twill threads
    for (var i = 0; i < 48; i += 2) {
      wctx.fillStyle = (i % 4 === 0) ? 'rgba(255, 251, 242, 0.16)' : 'rgba(255, 251, 242, 0.07)';
      wctx.fillRect(0, i, 48, 1);
    }

    wctx.lineWidth = 1;
    for (var d = -48; d < 96; d += 3) {
      wctx.strokeStyle = 'rgba(255, 252, 245, 0.24)';
      wctx.beginPath();
      wctx.moveTo(d, 0);
      wctx.lineTo(d + 48, 48);
      wctx.stroke();

      wctx.strokeStyle = 'rgba(4, 11, 24, 0.22)';
      wctx.beginPath();
      wctx.moveTo(d + 1.5, 0);
      wctx.lineTo(d + 49.5, 48);
      wctx.stroke();
    }

    return tile;
  }

  // 256 x 96 continuous 2D anisotropic satin-silk conical drape fold lighting LUT
  function createClothLightMap() {
    var c = document.createElement('canvas');
    c.width = 256;
    c.height = 96;
    var lctx = c.getContext('2d');
    lctx.clearRect(0, 0, 256, 96);

    for (var px = 0; px < 256; px++) {
      var phase = (px / 256) * TWO_PI;
      for (var py = 0; py < 96; py++) {
        var v = py / 95;
        // Diagonal conical tension shear radiating from upper hoist ring down toward lower fly hem
        var ph = phase - 1.08 * v;
        var topSpotBoost = 1.18 - 0.30 * v;
        var s = -Math.cos(ph);
        if (s > 0.01) {
          // Soft warm auditorium diffuse + narrow high-order duchesse-satin specular silk sheen crest
          var spec = Math.pow(s, 4.2) * 0.19;
          var hiAlpha = Math.min(0.38, (0.21 * s + spec) * topSpotBoost);
          lctx.fillStyle = 'rgba(255, 250, 240, ' + hiAlpha.toFixed(3) + ')';
          lctx.fillRect(px, py, 1, 1);
        } else if (s < -0.01) {
          // Deep self-occluding conical fold valley shadows
          var shAlpha = Math.min(0.48, (0.38 * (-s) + 0.08 * s * s) * (0.90 + 0.26 * v));
          lctx.fillStyle = 'rgba(3, 9, 20, ' + shAlpha.toFixed(3) + ')';
          lctx.fillRect(px, py, 1, 1);
        }
      }
    }
    return c;
  }

  var wovenTileCanvas = createWovenPatternCanvas();
  var clothLightMap = createClothLightMap();

  // ==================== OUTDOOR STRUCTURAL UN BRUSHED-ALUMINIUM FLAGPOLE SPRITES ====================
  // 4 pre-baked daylight optical DoF tiers (96 x 920) rendered ONCE at startup — ZERO live CSS filter: blur()!
  var POLE_SPRITE_W = 96;
  var POLE_SPRITE_H = 920;
  var POLE_CX = 48;
  var POLE_TOP_Y = 6;
  var POLE_BASE_Y = 908;
  var POLE_LEN = POLE_BASE_Y - POLE_TOP_Y; // 902

  var POLE_TIER_FILTERS = [
    'none',
    'blur(1.8px)',
    'blur(3.2px)',
    'blur(4.6px)'
  ];

  function traceRoundRect(ctx, x, y, w, h, r) {
    var rad = Array.isArray(r) ? r : [r, r, r, r];
    var r0 = rad[0], r1 = rad[1], r2 = rad[2], r3 = rad[3];
    ctx.beginPath();
    ctx.moveTo(x + r0, y);
    ctx.lineTo(x + w - r1, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r1);
    ctx.lineTo(x + w, y + h - r2);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r2, y + h);
    ctx.lineTo(x + r3, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r3);
    ctx.lineTo(x, y + r0);
    ctx.quadraticCurveTo(x, y, x + r0, y);
    ctx.closePath();
  }

  function renderMasterPoleCanvas() {
    var c = document.createElement('canvas');
    c.width = POLE_SPRITE_W;
    c.height = POLE_SPRITE_H;
    var ctx = c.getContext('2d');
    var cx = POLE_CX;

    // Thick structural entasis-tapered outdoor UN mast: 10.4px top to 19.4px base
    function shaftHalfW(y) {
      var t = Math.max(0, Math.min(1, (y - 40) / (904 - 40)));
      return 5.2 + 4.5 * t + 0.35 * Math.sin(Math.PI * t);
    }

    // 1. Thick Entasis-Tapered Outdoor Brushed-Aluminium / 316L Stainless Mast (y = 40..904)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - shaftHalfW(40), 40);
    for (var y = 64; y <= 904; y += 24) {
      ctx.lineTo(cx - shaftHalfW(y), y);
    }
    ctx.lineTo(cx + shaftHalfW(904), 904);
    for (var y2 = 904; y2 >= 64; y2 -= 24) {
      ctx.lineTo(cx + shaftHalfW(y2), y2);
    }
    ctx.lineTo(cx + shaftHalfW(40), 40);
    ctx.closePath();
    ctx.clip();

    // Bright outdoor daylight cylindrical brushed-aluminium shading (solid against both sky & trees)
    var segStep = 28;
    for (var ys = 40; ys < 904; ys += segStep) {
      var yEnd = Math.min(904, ys + segStep + 1);
      var rMid = shaftHalfW((ys + yEnd) * 0.5);
      var g = ctx.createLinearGradient(cx - rMid, 0, cx + rMid, 0);
      g.addColorStop(0.00, '#5C6D82');
      g.addColorStop(0.16, '#BCCAD9');
      g.addColorStop(0.35, '#F8FBFF');
      g.addColorStop(0.46, '#FFFFFF');
      g.addColorStop(0.62, '#C5D2E0');
      g.addColorStop(0.82, '#7F90A4');
      g.addColorStop(1.00, '#4E5E72');
      ctx.fillStyle = g;
      ctx.fillRect(cx - rMid - 1, ys, rMid * 2 + 2, yEnd - ys);
    }

    // Gentle sunlit vertical atmospheric gradient along the towering shaft
    var vLight = ctx.createLinearGradient(0, 40, 0, 904);
    vLight.addColorStop(0.00, 'rgba(255, 255, 255, 0.16)');
    vLight.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
    vLight.addColorStop(1.00, 'rgba(42, 52, 66, 0.16)');
    ctx.fillStyle = vLight;
    ctx.fillRect(cx - 14, 40, 28, 866);

    // Precision architectural section coupling seams
    var jointYs = [330, 620];
    for (var j = 0; j < jointYs.length; j++) {
      var jy = jointYs[j];
      ctx.fillStyle = 'rgba(48, 58, 72, 0.45)';
      ctx.fillRect(cx - 12, jy, 24, 1.4);
      ctx.fillStyle = 'rgba(252, 254, 255, 0.65)';
      ctx.fillRect(cx - 12, jy + 1.4, 24, 1.1);
    }
    ctx.restore();

    // 2. External Taut Halyard Line, Sturdy Hoist Rings & Machined Belaying Cleat
    ctx.save();
    ctx.strokeStyle = 'rgba(232, 236, 240, 0.72)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(cx + shaftHalfW(46) + 1.8, 46);
    ctx.lineTo(cx + shaftHalfW(655) + 1.8, 655);
    ctx.stroke();

    // Machined brushed-steel halyard cleat at y = 655
    var cleatX = cx + shaftHalfW(655);
    ctx.fillStyle = '#8A9AAF';
    traceRoundRect(ctx, cleatX - 0.5, 646, 4.4, 18, 1.5);
    ctx.fill();
    ctx.fillStyle = '#E6EEF6';
    ctx.fillRect(cleatX + 0.6, 648, 1.3, 14);
    ctx.restore();

    // Two sturdy machined satin-steel hoist rings aligned to 23% ceremonial flag hoist (y = 48 & y = 252)
    var ringYs = [48, 252];
    for (var r = 0; r < ringYs.length; r++) {
      var ry = ringYs[r];
      var rw = shaftHalfW(ry) + 1.8;
      var ringGrad = ctx.createLinearGradient(cx - rw, ry, cx + rw + 4.4, ry);
      ringGrad.addColorStop(0.00, '#4F5F73');
      ringGrad.addColorStop(0.36, '#F4F8FC');
      ringGrad.addColorStop(0.72, '#9AAABB');
      ringGrad.addColorStop(1.00, '#465466');
      ctx.fillStyle = ringGrad;
      traceRoundRect(ctx, cx - rw, ry - 2.6, rw * 2 + 4.4, 5.2, 2.0);
      ctx.fill();
    }

    // 3. Authentic UN-Standard Warm Champagne-Gold / Brushed-Brass Spherical Finial (y = 8..42)
    ctx.save();
    // Machined brushed-steel & brass neck collar (y = 33..42)
    var colGrad = ctx.createLinearGradient(cx - 7.8, 33, cx + 7.8, 33);
    colGrad.addColorStop(0.00, '#5E4B22');
    colGrad.addColorStop(0.34, '#F4DC9A');
    colGrad.addColorStop(0.68, '#B89244');
    colGrad.addColorStop(1.00, '#4C3B17');
    ctx.fillStyle = colGrad;
    traceRoundRect(ctx, cx - 7.5, 33.0, 15.0, 9.0, 2.2);
    ctx.fill();

    // Prominent spun warm-gold UN ball finial (center y = 21.5, r = 10.2)
    var orbR = 10.2;
    var orbCy = 21.5;
    var orbGrad = ctx.createRadialGradient(cx - 3.4, orbCy - 3.4, 1.0, cx, orbCy, orbR);
    orbGrad.addColorStop(0.00, '#FFFDF4');
    orbGrad.addColorStop(0.22, '#F6DF9C');
    orbGrad.addColorStop(0.52, '#CFA650');
    orbGrad.addColorStop(0.80, '#8F6B24');
    orbGrad.addColorStop(1.00, '#4F390F');
    ctx.beginPath();
    ctx.arc(cx, orbCy, orbR, 0, TWO_PI);
    ctx.fillStyle = orbGrad;
    ctx.fill();

    // Crisp sunlight specular glint on gold sphere finial
    ctx.fillStyle = 'rgba(255, 255, 250, 0.94)';
    ctx.beginPath();
    ctx.arc(cx - 3.4, orbCy - 3.4, 2.2, 0, TWO_PI);
    ctx.fill();
    ctx.restore();

    // 4. Recessed Architectural Stepped Brushed-Steel & Bronze Ground Collar Sleeve (y = 884..908)
    ctx.save();
    var sleeveGrad = ctx.createLinearGradient(cx - 13, 884, cx + 13, 884);
    sleeveGrad.addColorStop(0.00, '#465260');
    sleeveGrad.addColorStop(0.34, '#DCE4EE');
    sleeveGrad.addColorStop(0.66, '#8F9DAD');
    sleeveGrad.addColorStop(1.00, '#3C4654');
    ctx.fillStyle = sleeveGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 9.8, 884);
    ctx.lineTo(cx + 9.8, 884);
    ctx.lineTo(cx + 12.8, 898);
    ctx.lineTo(cx - 12.8, 898);
    ctx.closePath();
    ctx.fill();

    // Lower bronze-steel flush mounting flange seated directly in granite socket (half-width 15.6px)
    var flangeGrad = ctx.createLinearGradient(cx - 15.6, 898, cx + 15.6, 908);
    flangeGrad.addColorStop(0.00, '#3A414A');
    flangeGrad.addColorStop(0.35, '#8E97A2');
    flangeGrad.addColorStop(0.68, '#5E6670');
    flangeGrad.addColorStop(1.00, '#2E343C');
    ctx.fillStyle = flangeGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 13.0, 898);
    ctx.lineTo(cx + 13.0, 898);
    ctx.lineTo(cx + 15.6, POLE_BASE_Y);
    ctx.quadraticCurveTo(cx, POLE_BASE_Y + 3.2, cx - 15.6, POLE_BASE_Y);
    ctx.closePath();
    ctx.fill();

    // Fine sunlit top bevel & subtle stone contact line
    ctx.strokeStyle = 'rgba(244, 248, 252, 0.78)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(cx - 12.6, 898.3);
    ctx.lineTo(cx + 12.6, 898.3);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(24, 30, 38, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - 15.6, POLE_BASE_Y + 0.3);
    ctx.quadraticCurveTo(cx, POLE_BASE_Y + 3.4, cx + 15.6, POLE_BASE_Y + 0.3);
    ctx.stroke();
    ctx.restore();

    return c;
  }

  function createPoleMasterTiers() {
    var sharp = renderMasterPoleCanvas();
    var tiers = [];
    for (var i = 0; i < POLE_TIER_FILTERS.length; i++) {
      if (i === 0) {
        tiers.push(sharp);
      } else {
        var tc = document.createElement('canvas');
        tc.width = POLE_SPRITE_W;
        tc.height = POLE_SPRITE_H;
        var tctx = tc.getContext('2d');
        if ('filter' in tctx) {
          tctx.filter = POLE_TIER_FILTERS[i];
        }
        tctx.drawImage(sharp, 0, 0);
        tctx.filter = 'none';
        tiers.push(tc);
      }
    }
    return tiers;
  }

  var POLE_MASTER_TIERS = createPoleMasterTiers();

  // ==================== TRUE 3D VERLET / PBD CLOTH ENGINE & SHARED WEBGL1 SATIN SHADER ====================
  var FLAG_TEX_W = 512;
  var FLAG_TEX_H = 256; // Power-of-Two texture for WebGL1 hardware mipmaps (LINEAR_MIPMAP_LINEAR)
  var OUT_W = 278;
  var OUT_H = 218;      // Matches .flag-canvas (116% x 136%) around upright 3:2 .flag-fabric-wrap
  var GL_W = 348;
  var GL_H = 272;       // 1.25x supersampled single shared offscreen WebGL1 canvas

  var CLOTH_W = 1.0;
  var CLOTH_H = 2 / 3;  // 0.6666667 exact 3:2 ceremonial flag ratio
  var VIEW_X_MIN = -0.06;
  var VIEW_X_SPAN = 1.16;
  var VIEW_Y_MIN = -0.18 * CLOTH_H; // -0.120
  var VIEW_Y_SPAN = 1.36 * CLOTH_H; //  0.90667

  function getTierIndexForAd(ad) {
    if (ad < 0.35) return 0;
    if (ad < 1.45) return 1;
    if (ad < 2.65) return 2;
    return 3;
  }

  function resolveFlagImageSrc(code) {
    var map = window.SDF_FLAGS_SVG || {};
    var val = map[code];
    if (!val && window.SDF_FLAGS_INLINE_SVG && window.SDF_FLAGS_INLINE_SVG[code]) {
      val = window.SDF_FLAGS_INLINE_SVG[code];
    }
    if (!val) return '';
    if (val.indexOf('data:image/svg+xml') === 0) {
      return val;
    }
    var cleaned = val.replace(/\s+/g, ' ').trim();
    cleaned = cleaned.replace(/^<svg\b([^>]*)>/i, function (_, attrs) {
      var parMatch = attrs.match(/\bpreserveAspectRatio\s*=\s*["']([^"']*)["']/i);
      var parVal = parMatch ? parMatch[1] : 'xMidYMid slice';
      var stripped = attrs.replace(/\s+\b(?:width|height|preserveAspectRatio)\s*=\s*["'][^"']*["']/gi, '');
      return '<svg width="720" height="480" preserveAspectRatio="' + parVal + '"' + stripped + '>';
    });
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(cleaned);
  }

  // Compose 512x256 Power-of-Two ceremonial satin texture (file:/// safe — zero getImageData/toDataURL)
  function composeFlagTextureCanvas(img) {
    var base = document.createElement('canvas');
    base.width = FLAG_TEX_W;
    base.height = FLAG_TEX_H;
    var bctx = base.getContext('2d');
    bctx.drawImage(img, 0, 0, FLAG_TEX_W, FLAG_TEX_H);

    // Subtle duchesse-satin diagonal micro-twill weave
    var weavePat = bctx.createPattern(wovenTileCanvas, 'repeat');
    if (weavePat) {
      bctx.save();
      bctx.globalAlpha = 0.085;
      bctx.fillStyle = weavePat;
      bctx.fillRect(0, 0, FLAG_TEX_W, FLAG_TEX_H);
      bctx.restore();
    }

    // Authentic double-needle tonal perimeter stitched hem
    bctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    bctx.lineWidth = 1.4;
    bctx.strokeRect(0.8, 0.8, FLAG_TEX_W - 1.6, FLAG_TEX_H - 1.6);

    bctx.save();
    bctx.strokeStyle = 'rgba(6, 12, 22, 0.22)';
    bctx.lineWidth = 1.1;
    if (bctx.setLineDash) bctx.setLineDash([4.2, 3.2]);
    bctx.strokeRect(4.5, 4.5, FLAG_TEX_W - 9.0, FLAG_TEX_H - 9.0);
    bctx.restore();

    // Reinforced platinum-canvas hoist sleeve + 2 brushed 316L stainless-steel grommets
    var hoistW = 12;
    var sleeveGrad = bctx.createLinearGradient(0, 0, hoistW, 0);
    sleeveGrad.addColorStop(0.00, '#5B697C');
    sleeveGrad.addColorStop(0.35, '#EDF2F8');
    sleeveGrad.addColorStop(0.75, '#9BA9BC');
    sleeveGrad.addColorStop(1.00, '#4A5768');
    bctx.fillStyle = sleeveGrad;
    bctx.fillRect(0, 0, hoistW, FLAG_TEX_H);

    bctx.fillStyle = 'rgba(6, 14, 28, 0.34)';
    bctx.fillRect(hoistW, 0, 2, FLAG_TEX_H);

    var gx = hoistW * 0.5;
    var grommetYs = [FLAG_TEX_H * 0.08, FLAG_TEX_H * 0.92];
    for (var g = 0; g < 2; g++) {
      var gy = grommetYs[g];
      bctx.beginPath();
      bctx.arc(gx, gy, 3.6, 0, TWO_PI);
      bctx.fillStyle = '#F4F8FC';
      bctx.fill();
      bctx.beginPath();
      bctx.arc(gx, gy, 1.6, 0, TWO_PI);
      bctx.fillStyle = '#121A24';
      bctx.fill();
    }

    return base;
  }

  // ==================== SHARED OFFSCREEN WEBGL1 ANISOTROPIC SATIN RENDERER ====================
  var sharedGL = null;

  function compileShader(gl, type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function initSharedFlagWebGL() {
    if (sharedGL !== null) return sharedGL;
    try {
      var c = document.createElement('canvas');
      c.width = GL_W;
      c.height = GL_H;
      var attrs = {
        alpha: true,
        antialias: true,
        depth: true,
        premultipliedAlpha: false,
        preserveDrawingBuffer: true
      };
      var gl = c.getContext('webgl', attrs) || c.getContext('experimental-webgl', attrs);
      if (!gl) {
        sharedGL = false;
        return false;
      }

      var vsSrc = [
        'attribute vec3 aPos;',
        'attribute vec3 aNormal;',
        'attribute vec2 aUv;',
        'varying vec2 vUv;',
        'varying vec3 vNormal;',
        'varying float vZ;',
        'void main() {',
        '  float persp = 1.0 / max(0.45, 1.0 - aPos.z * 0.24);',
        '  float px = aPos.x * persp;',
        '  float py = 0.3333333 + (aPos.y - 0.3333333) * persp;',
        '  float nx = (px - (-0.06)) / 1.16;',
        '  float ny = (py - (-0.12)) / 0.9066667;',
        '  float clipX = nx * 2.0 - 1.0;',
        '  float clipY = 1.0 - ny * 2.0;',
        '  float clipZ = clamp(-aPos.z * 1.5, -0.95, 0.95);',
        '  gl_Position = vec4(clipX, clipY, clipZ, 1.0);',
        '  vUv = aUv;',
        '  vNormal = aNormal;',
        '  vZ = aPos.z;',
        '}'
      ].join('\n');

      var fsSrc = [
        'precision mediump float;',
        'uniform sampler2D uSampler;',
        'uniform float uDof;',
        'uniform float uBlur;',
        'varying vec2 vUv;',
        'varying vec3 vNormal;',
        'varying float vZ;',
        'void main() {',
        '  vec4 tex;',
        '  if (uBlur > 0.01) {',
        '    float rx = uBlur * 0.017;',
        '    float ry = uBlur * 0.023;',
        '    tex  = texture2D(uSampler, vUv) * 0.20;',
        '    tex += texture2D(uSampler, clamp(vUv + vec2( rx,  0.0), 0.0, 1.0)) * 0.11;',
        '    tex += texture2D(uSampler, clamp(vUv + vec2(-rx,  0.0), 0.0, 1.0)) * 0.11;',
        '    tex += texture2D(uSampler, clamp(vUv + vec2( 0.0,  ry), 0.0, 1.0)) * 0.11;',
        '    tex += texture2D(uSampler, clamp(vUv + vec2( 0.0, -ry), 0.0, 1.0)) * 0.11;',
        '    tex += texture2D(uSampler, clamp(vUv + vec2( rx * 0.72,  ry * 0.72), 0.0, 1.0)) * 0.09;',
        '    tex += texture2D(uSampler, clamp(vUv + vec2(-rx * 0.72,  ry * 0.72), 0.0, 1.0)) * 0.09;',
        '    tex += texture2D(uSampler, clamp(vUv + vec2( rx * 0.72, -ry * 0.72), 0.0, 1.0)) * 0.09;',
        '    tex += texture2D(uSampler, clamp(vUv + vec2(-rx * 0.72, -ry * 0.72), 0.0, 1.0)) * 0.09;',
        '  } else {',
        '    tex = texture2D(uSampler, vUv);',
        '  }',
        '  vec3 N = normalize(vNormal);',
        '  if (!gl_FrontFacing) N = -N;',
        '  vec3 L_key = normalize(vec3(-0.22, -0.72, 0.66));',
        '  vec3 L_fill = normalize(vec3(0.52, 0.24, 0.82));',
        '  vec3 V = normalize(vec3(0.0, -0.10, 0.995));',
        '  vec3 H = normalize(L_key + V);',
        '  float ndl = max(dot(N, L_key), 0.0);',
        '  float ndf = max(dot(N, L_fill), 0.0);',
        '  float ndh = max(dot(N, H), 0.0);',
        '  float spec = (pow(ndh, 20.0) * 0.22 + pow(ndh, 5.0) * 0.09) * (1.0 - uDof * 0.55);',
        '  float valleyOcc = clamp(0.86 + vZ * 1.45, 0.64, 1.06);',
        '  float hoistAO = mix(0.84, 1.0, smoothstep(0.0, 0.14, vUv.x));',
        '  float lum = (0.56 + 0.44 * ndl + 0.14 * ndf) * valleyOcc * hoistAO;',
        '  vec3 lit = tex.rgb * lum + vec3(1.0, 0.97, 0.91) * spec * valleyOcc;',
        '  float gray = dot(lit, vec3(0.299, 0.587, 0.114));',
        '  lit = mix(lit, vec3(gray), uDof * 0.50);',
        '  vec3 hallFog = vec3(0.155, 0.215, 0.315);',
        '  lit = mix(lit, hallFog, uDof * 0.44);',
        '  float edgeX = smoothstep(0.0, 0.028, vUv.x) * smoothstep(1.0, 0.972, vUv.x);',
        '  float edgeY = smoothstep(0.0, 0.032, vUv.y) * smoothstep(1.0, 0.968, vUv.y);',
        '  float softAlpha = tex.a * mix(1.0, edgeX * edgeY, uBlur * 0.36);',
        '  gl_FragColor = vec4(clamp(lit, 0.0, 1.0), softAlpha);',
        '}'
      ].join('\n');

      var vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
      var fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) {
        sharedGL = false;
        return false;
      }

      var prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        sharedGL = false;
        return false;
      }

      gl.useProgram(prog);
      gl.viewport(0, 0, GL_W, GL_H);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);

      sharedGL = {
        canvas: c,
        gl: gl,
        prog: prog,
        aPos: gl.getAttribLocation(prog, 'aPos'),
        aNormal: gl.getAttribLocation(prog, 'aNormal'),
        aUv: gl.getAttribLocation(prog, 'aUv'),
        uSampler: gl.getUniformLocation(prog, 'uSampler'),
        uDof: gl.getUniformLocation(prog, 'uDof'),
        uBlur: gl.getUniformLocation(prog, 'uBlur'),
        posBuf: gl.createBuffer(),
        normBuf: gl.createBuffer(),
        uvBuf: gl.createBuffer(),
        idxBuf: gl.createBuffer(),
        boundTopoKey: ''
      };
      return sharedGL;
    } catch (e) {
      sharedGL = false;
      return false;
    }
  }

  function createWebGLFlagTexture(texCanvas) {
    var sgl = initSharedFlagWebGL();
    if (!sgl) return null;
    var gl = sgl.gl;
    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, texCanvas);
    gl.generateMipmap(gl.TEXTURE_2D);
    return tex;
  }

  // ==================== 3D VERLET / POSITION-BASED DYNAMICS CLOTH TOPOLOGY & SOLVER ====================
  var topologyCache = {};

  function getClothTopology(cols, rows) {
    var key = cols + 'x' + rows;
    if (topologyCache[key]) return topologyCache[key];

    var numVerts = (cols + 1) * (rows + 1);
    var dx = CLOTH_W / cols;
    var dy = CLOTH_H / rows;
    var diag = Math.sqrt(dx * dx + dy * dy);

    var uvs = new Float32Array(numVerts * 2);
    var invMass = new Float32Array(numVerts);
    for (var r = 0; r <= rows; r++) {
      for (var c = 0; c <= cols; c++) {
        var vi = r * (cols + 1) + c;
        uvs[vi * 2] = c / cols;
        uvs[vi * 2 + 1] = r / rows;
        invMass[vi] = (c === 0) ? 0.0 : 1.0; // Entire hoist edge locked to 316L steel mast
      }
    }

    var idxList = [];
    for (var rq = 0; rq < rows; rq++) {
      for (var cq = 0; cq < cols; cq++) {
        var i0 = rq * (cols + 1) + cq;
        var i1 = i0 + 1;
        var i2 = i0 + (cols + 1);
        var i3 = i2 + 1;
        idxList.push(i0, i2, i1, i1, i2, i3);
      }
    }

    // Constraints: structural (1.0), diagonal shear (0.82), 2-hop ceremonial duchesse-satin bending (0.48)
    var cA = [];
    var cB = [];
    var cRest = [];
    var cStiff = [];
    function addConstraint(a, b, rest, stiff) {
      cA.push(a);
      cB.push(b);
      cRest.push(rest);
      cStiff.push(stiff);
    }

    for (var rr = 0; rr <= rows; rr++) {
      for (var cc = 0; cc <= cols; cc++) {
        var v = rr * (cols + 1) + cc;
        if (cc < cols) addConstraint(v, v + 1, dx, 1.0);
        if (rr < rows) addConstraint(v, v + (cols + 1), dy, 1.0);
        if (cc < cols && rr < rows) {
          addConstraint(v, v + (cols + 1) + 1, diag, 0.82);
          addConstraint(v + 1, v + (cols + 1), diag, 0.82);
        }
        if (cc + 2 <= cols) addConstraint(v, v + 2, dx * 2, 0.48);
        if (rr + 2 <= rows) addConstraint(v, v + (cols + 1) * 2, dy * 2, 0.48);
      }
    }

    var topo = {
      key: key,
      cols: cols,
      rows: rows,
      numVerts: numVerts,
      dx: dx,
      dy: dy,
      uvs: uvs,
      invMass: invMass,
      indices: new Uint16Array(idxList),
      cCount: cA.length,
      cA: new Uint16Array(cA),
      cB: new Uint16Array(cB),
      cRest: new Float32Array(cRest),
      cStiff: new Float32Array(cStiff)
    };
    topologyCache[key] = topo;
    return topo;
  }

  function computeClothNormals(cloth) {
    var topo = cloth.topo;
    var cols = topo.cols;
    var rows = topo.rows;
    var stride = cols + 1;
    var pos = cloth.pos;
    var norm = cloth.norm;

    for (var r = 0; r <= rows; r++) {
      var rUp = r > 0 ? r - 1 : r;
      var rDn = r < rows ? r + 1 : r;
      for (var c = 0; c <= cols; c++) {
        var cL = c > 0 ? c - 1 : c;
        var cR = c < cols ? c + 1 : c;

        var iL = (r * stride + cL) * 3;
        var iR = (r * stride + cR) * 3;
        var iU = (rUp * stride + c) * 3;
        var iD = (rDn * stride + c) * 3;

        var tx = pos[iR] - pos[iL];
        var ty = pos[iR + 1] - pos[iL + 1];
        var tz = pos[iR + 2] - pos[iL + 2];

        var bx = pos[iD] - pos[iU];
        var by = pos[iD + 1] - pos[iU + 1];
        var bz = pos[iD + 2] - pos[iU + 2];

        var nx = ty * bz - tz * by;
        var ny = tz * bx - tx * bz;
        var nz = tx * by - ty * bx;
        var len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        var o = (r * stride + c) * 3;
        norm[o] = nx / len;
        norm[o + 1] = ny / len;
        norm[o + 2] = nz / len;
      }
    }
  }

  function stepClothMesh(cloth, dt, tSec, camAngVel, solverIters) {
    var topo = cloth.topo;
    var cols = topo.cols;
    var rows = topo.rows;
    var stride = cols + 1;
    var n = topo.numVerts;
    var pos = cloth.pos;
    var prev = cloth.prev;
    var norm = cloth.norm;
    var invMass = topo.invMass;
    var seed = cloth.seed;

    var dtClamped = Math.min(0.032, Math.max(0.006, dt));
    var dt2 = dtClamped * dtClamped;
    var damping = 0.980;
    var gravityY = 0.06;
    var angVelClamped = Math.max(-2.5, Math.min(2.5, camAngVel || 0));

    computeClothNormals(cloth);

    // 1. Verlet integration: upright right-facing horizontal breeze, 3D traveling waves & orbit inertia
    for (var r = 0; r <= rows; r++) {
      var vFrac = r / rows;
      for (var c = 0; c <= cols; c++) {
        var vi = r * stride + c;
        if (invMass[vi] === 0) continue;

        var o = vi * 3;
        var x = pos[o];
        var y = pos[o + 1];
        var z = pos[o + 2];

        var vx = (x - prev[o]) * damping;
        var vy = (y - prev[o + 1]) * damping;
        var vz = (z - prev[o + 2]) * damping;

        prev[o] = x;
        prev[o + 1] = y;
        prev[o + 2] = z;

        var uFrac = c / cols;
        // Smooth horizontal ceremonial breeze + multi-eddy 3D depth ripples
        var ph1 = tSec * 1.45 - uFrac * 4.8 + vFrac * 1.2 + seed;
        var ph2 = tSec * 2.25 - uFrac * 7.4 - vFrac * 1.8 + seed * 1.7;
        var wx = 0.72 + 0.16 * Math.sin(ph1 * 0.7) + angVelClamped * 0.16 * uFrac;
        var wy = 0.025 * Math.sin(ph2 * 0.85) - 0.015;
        var wz = 0.24 * Math.sin(ph1) + 0.14 * Math.cos(ph2) + angVelClamped * 0.24 * uFrac;

        var relVx = wx - vx / dtClamped;
        var relVy = wy - vy / dtClamped;
        var relVz = wz - vz / dtClamped;

        var nx = norm[o];
        var ny = norm[o + 1];
        var nz = norm[o + 2];
        var dotN = relVx * nx + relVy * ny + relVz * nz;
        var aero = 0.38 * uFrac;

        var ax = nx * dotN * aero + 0.42 * uFrac + angVelClamped * 0.10 * uFrac;
        var ay = gravityY + ny * dotN * aero;
        var az = nz * dotN * aero + 0.14 * uFrac * Math.sin(tSec * 1.35 - uFrac * 5.2 + seed);

        pos[o] = x + vx + ax * dt2;
        pos[o + 1] = y + vy + ay * dt2;
        pos[o + 2] = z + vz + az * dt2;
      }
    }

    // 2. Position-Based Dynamics constraint solver + upright horizontal top/bottom carry
    var cCount = topo.cCount;
    var cA = topo.cA;
    var cB = topo.cB;
    var cRest = topo.cRest;
    var cStiff = topo.cStiff;
    var iters = solverIters || 4;

    for (var it = 0; it < iters; it++) {
      // Keep top & bottom edges level facing right while leaving ~4.5% horizontal slack for rich 3D z-waves
      for (var ch = 1; ch <= cols; ch++) {
        var uH = ch / cols;
        var oh = ch * 3;
        var guideX = CLOTH_W * (0.955 * uH);
        var guideY = CLOTH_H * (0.008 * uH * uH);
        var compliance = (1.0 - uH) * 0.22 + 0.065;
        pos[oh] += (guideX - pos[oh]) * compliance;
        pos[oh + 1] += (guideY - pos[oh + 1]) * compliance;

        var obot = (rows * stride + ch) * 3;
        var botGuideX = CLOTH_W * (0.948 * uH);
        var botGuideY = CLOTH_H * (1.0 + 0.012 * uH);
        pos[obot] += (botGuideX - pos[obot]) * 0.045;
        pos[obot + 1] += (botGuideY - pos[obot + 1]) * 0.045;
      }

      for (var ci = 0; ci < cCount; ci++) {
        var a = cA[ci];
        var b = cB[ci];
        var wa = invMass[a];
        var wb = invMass[b];
        var wSum = wa + wb;
        if (wSum === 0) continue;

        var oa = a * 3;
        var ob = b * 3;
        var dxC = pos[ob] - pos[oa];
        var dyC = pos[ob + 1] - pos[oa + 1];
        var dzC = pos[ob + 2] - pos[oa + 2];
        var dist = Math.sqrt(dxC * dxC + dyC * dyC + dzC * dzC);
        if (dist < 1e-6) continue;

        var diff = ((dist - cRest[ci]) / dist) * cStiff[ci];
        var corrA = diff * (wa / wSum);
        var corrB = diff * (wb / wSum);

        pos[oa] += dxC * corrA;
        pos[oa + 1] += dyC * corrA;
        pos[oa + 2] += dzC * corrA;
        pos[ob] -= dxC * corrB;
        pos[ob + 1] -= dyC * corrB;
        pos[ob + 2] -= dzC * corrB;
      }

      // Re-clamp hoist edge strictly onto the 316L steel mast
      for (var rp = 0; rp <= rows; rp++) {
        var op = rp * stride * 3;
        pos[op] = 0;
        pos[op + 1] = rp * topo.dy;
        pos[op + 2] = 0;
      }
    }

    computeClothNormals(cloth);
  }

  function createClothInstance(seed, isCompact) {
    var cols = isCompact ? 14 : 22;
    var rows = isCompact ? 10 : 15;
    var topo = getClothTopology(cols, rows);
    var pos = new Float32Array(topo.numVerts * 3);
    var prev = new Float32Array(topo.numVerts * 3);
    var norm = new Float32Array(topo.numVerts * 3);

    // Initial upright right-facing 3D sinusoidal wave seed
    for (var r = 0; r <= rows; r++) {
      var v = r / rows;
      for (var c = 0; c <= cols; c++) {
        var u = c / cols;
        var o = (r * (cols + 1) + c) * 3;
        var x0 = CLOTH_W * (0.955 * u);
        var y0 = r * topo.dy + CLOTH_H * (0.008 * u * u);
        var z0 = (c === 0) ? 0 : 0.062 * Math.pow(u, 0.85) * Math.sin(TWO_PI * 1.45 * u - 0.30 * v + seed);
        pos[o] = x0;
        pos[o + 1] = y0;
        pos[o + 2] = z0;
        prev[o] = x0;
        prev[o + 1] = y0;
        prev[o + 2] = z0;
      }
    }

    var cloth = {
      topo: topo,
      pos: pos,
      prev: prev,
      norm: norm,
      seed: seed
    };

    // Pre-relax 55 steps so every flag opens in natural 3D pleated equilibrium at t = 0
    for (var step = 0; step < 55; step++) {
      stepClothMesh(cloth, 0.016, step * 0.016, 0, 4);
    }
    return cloth;
  }

  function injectClothPointerRipple(cloth, uTarget, vTarget, mvX, mvY) {
    if (!cloth || prefersReducedMotion) return;
    var topo = cloth.topo;
    var cols = topo.cols;
    var rows = topo.rows;
    var stride = cols + 1;
    var pos = cloth.pos;
    var prev = cloth.prev;
    var invMass = topo.invMass;
    var radius = 0.20;
    var invR2 = 1 / (radius * radius);

    var speed = Math.min(28, Math.sqrt(mvX * mvX + mvY * mvY));
    if (speed < 0.8) return;
    var impZ = Math.min(0.016, speed * 0.00055) * (mvX >= 0 ? 1 : -1);
    var impX = Math.max(-0.008, Math.min(0.008, mvX * 0.00024));
    var impY = Math.max(-0.008, Math.min(0.008, mvY * 0.00024));

    for (var r = 0; r <= rows; r++) {
      var v = r / rows;
      var dv = v - vTarget;
      if (Math.abs(dv) > radius) continue;
      for (var c = 1; c <= cols; c++) {
        var u = c / cols;
        var du = u - uTarget;
        var d2 = du * du + dv * dv;
        if (d2 > radius * radius) continue;
        var vi = r * stride + c;
        if (invMass[vi] === 0) continue;
        var w = Math.exp(-d2 * invR2 * 2.4) * Math.min(1, u * 2.2);
        var o = vi * 3;
        prev[o] -= impX * w;
        prev[o + 1] -= impY * w;
        prev[o + 2] -= impZ * w;
      }
    }
  }

  function sizeFlagCanvas(flagObj) {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var targetW = Math.round(OUT_W * dpr);
    var targetH = Math.round(OUT_H * dpr);

    if (flagObj.canvas.width !== targetW || flagObj.canvas.height !== targetH) {
      flagObj.canvas.width = targetW;
      flagObj.canvas.height = targetH;
    }
    flagObj.dpr = dpr;
  }

  // Offscreen hardware-bilinear optical defocus pyramid buffer for creamy bokeh on unfocused flags
  var dofScratchCanvas = document.createElement('canvas');
  dofScratchCanvas.width = 128;
  dofScratchCanvas.height = 100;
  var dofScratchCtx = dofScratchCanvas.getContext('2d');

  function renderFlagMeshWebGL(flagObj, cloth, dofVal, blurVal) {
    var sgl = initSharedFlagWebGL();
    if (!sgl || !flagObj.glTex) return false;
    var gl = sgl.gl;
    var topo = cloth.topo;

    gl.useProgram(sgl.prog);
    gl.viewport(0, 0, GL_W, GL_H);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    if (sgl.boundTopoKey !== topo.key) {
      gl.bindBuffer(gl.ARRAY_BUFFER, sgl.uvBuf);
      gl.bufferData(gl.ARRAY_BUFFER, topo.uvs, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(sgl.aUv);
      gl.vertexAttribPointer(sgl.aUv, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, sgl.idxBuf);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, topo.indices, gl.STATIC_DRAW);
      sgl.boundTopoKey = topo.key;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, sgl.posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, cloth.pos, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(sgl.aPos);
    gl.vertexAttribPointer(sgl.aPos, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, sgl.normBuf);
    gl.bufferData(gl.ARRAY_BUFFER, cloth.norm, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(sgl.aNormal);
    gl.vertexAttribPointer(sgl.aNormal, 3, gl.FLOAT, false, 0, 0);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, flagObj.glTex);
    gl.uniform1i(sgl.uSampler, 0);
    gl.uniform1f(sgl.uDof, dofVal);
    gl.uniform1f(sgl.uBlur, blurVal);

    gl.drawElements(gl.TRIANGLES, topo.indices.length, gl.UNSIGNED_SHORT, 0);

    var ctx = flagObj.ctx;
    var dpr = flagObj.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, OUT_W, OUT_H);

    if (blurVal > 0.02) {
      var scaleDown = Math.max(0.13, 0.36 - blurVal * 0.22);
      var dw = Math.max(32, Math.round(OUT_W * scaleDown));
      var dh = Math.max(24, Math.round(OUT_H * scaleDown));
      dofScratchCtx.clearRect(0, 0, dw + 2, dh + 2);
      dofScratchCtx.imageSmoothingEnabled = true;
      dofScratchCtx.drawImage(sgl.canvas, 0, 0, GL_W, GL_H, 0, 0, dw, dh);

      ctx.imageSmoothingEnabled = true;
      if ('filter' in ctx) {
        ctx.filter = 'blur(' + (1.8 + blurVal * 3.4).toFixed(1) + 'px)';
      }
      ctx.drawImage(dofScratchCanvas, 0, 0, dw, dh, 0, 0, OUT_W, OUT_H);
      if ('filter' in ctx) {
        ctx.filter = 'none';
      }
    } else {
      ctx.drawImage(sgl.canvas, 0, 0, GL_W, GL_H, 0, 0, OUT_W, OUT_H);
    }
    return true;
  }

  // Clean 2D projected-quad fallback if WebGL1 is unavailable
  function renderFlagMesh2DFallback(flagObj, cloth, dofVal) {
    if (!flagObj.texCanvas) return;
    var ctx = flagObj.ctx;
    var dpr = flagObj.dpr;
    var topo = cloth.topo;
    var cols = topo.cols;
    var rows = topo.rows;
    var stride = cols + 1;
    var pos = cloth.pos;
    var norm = cloth.norm;
    var src = flagObj.texCanvas;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, OUT_W, OUT_H);

    function proj2D(idx) {
      var o = idx * 3;
      var z = pos[o + 2];
      var persp = 1.0 / Math.max(0.45, 1.0 - z * 0.24);
      var px = pos[o] * persp;
      var py = 0.3333333 + (pos[o + 1] - 0.3333333) * persp;
      return {
        x: ((px - VIEW_X_MIN) / VIEW_X_SPAN) * OUT_W,
        y: ((py - VIEW_Y_MIN) / VIEW_Y_SPAN) * OUT_H,
        z: z
      };
    }

    var sw = FLAG_TEX_W / cols;
    var sh = FLAG_TEX_H / rows;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var i0 = r * stride + c;
        var i1 = i0 + 1;
        var i2 = i0 + stride;
        var i3 = i2 + 1;
        var p0 = proj2D(i0);
        var p1 = proj2D(i1);
        var p2 = proj2D(i2);
        var p3 = proj2D(i3);

        var minX = Math.min(p0.x, p1.x, p2.x, p3.x);
        var minY = Math.min(p0.y, p1.y, p2.y, p3.y);
        var maxX = Math.max(p0.x, p1.x, p2.x, p3.x);
        var maxY = Math.max(p0.y, p1.y, p2.y, p3.y);
        ctx.drawImage(src, c * sw, r * sh, sw, sh, minX, minY, Math.max(1, maxX - minX + 0.6), Math.max(1, maxY - minY + 0.6));

        var nz = norm[i0 * 3 + 2];
        var ny = norm[i0 * 3 + 1];
        var shade = -ny * 0.55 + nz * 0.45;
        if (shade < 0.35) {
          ctx.fillStyle = 'rgba(6, 12, 24, ' + Math.min(0.42, (0.35 - shade) * 0.65 + dofVal * 0.18).toFixed(2) + ')';
          ctx.fillRect(minX, minY, Math.max(1, maxX - minX + 0.6), Math.max(1, maxY - minY + 0.6));
        }
      }
    }
  }

  function drawFlag(flagObj, tSec, ad, staticReduced, dt, camAngVel, solverIters) {
    if (!flagObj.ready || !flagObj.cloth) return;
    if (!staticReduced && dt > 0) {
      stepClothMesh(flagObj.cloth, dt, tSec, camAngVel || 0, solverIters || 4);
    }

    // True focus-lock optical bokeh: center flag is 100% razor-sharp; neighbors & back flags genuinely hazy (puslu)
    var dofVal = ad <= 0.18 ? 0 : Math.min(1, 0.38 + (ad - 0.18) * 0.22);
    var blurVal = ad <= 0.18 ? 0 : Math.min(1, 0.36 + (ad - 0.18) * 0.26);
    if (!renderFlagMeshWebGL(flagObj, flagObj.cloth, dofVal, blurVal)) {
      renderFlagMesh2DFallback(flagObj, flagObj.cloth, dofVal);
    }

    flagObj.lastTier = getTierIndexForAd(ad);
    flagObj.drawnOnce = true;
  }

  // ==================== FALLBACK SCOPED CSS GUARANTEE ====================
  function ensureStageStyles() {
    if (document.getElementById('sdf-hall-stage-fallback-css')) return;
    var st = document.createElement('style');
    st.id = 'sdf-hall-stage-fallback-css';
    st.textContent = [
      '.flagpole-assembly{position:absolute;left:0;top:0;width:0;height:470px;overflow:visible;will-change:transform;cursor:pointer;}',
      '.pole-hardware-group{position:absolute;inset:0;pointer-events:none;will-change:opacity;}',
      '.pole-canvas{position:absolute;display:block;pointer-events:auto;z-index:6;}',
      '.flag-fabric-wrap{position:absolute;left:3px;top:16px;width:140px;height:94px;z-index:7;overflow:visible;pointer-events:auto;will-change:opacity;}',
      '.flagpole-assembly.is-center .flag-fabric-wrap{filter:drop-shadow(0 12px 22px rgba(2,7,16,0.52));}',
      '.flag-canvas{position:absolute;left:-6%;top:-18%;width:116%;height:136%;display:block;pointer-events:none;}'
    ].join('\n');
    document.head.appendChild(st);
  }

  // ==================== BUILD 12 INDOOR CEREMONIAL FLAGPOLES ====================
  function buildFlagpoles() {
    if (!viewportEl) return;
    viewportEl.innerHTML = '';
    poleRefs.length = 0;
    flagRenderers.length = 0;

    countries = getCountries();
    total = countries.length;
    var isCompactMesh = window.innerWidth < 768;

    for (var i = 0; i < total; i++) {
      (function (idx) {
        var country = countries[idx];
        var el = document.createElement('div');
        el.className = 'flagpole-assembly';
        el.setAttribute('role', 'button');
        el.setAttribute('tabindex', '-1');
        el.setAttribute('data-country-code', country.code);
        el.setAttribute('data-country-index', String(idx));
        el.setAttribute('aria-label', country.code);

        el.innerHTML =
          '<div class="pole-hardware-group"><canvas class="pole-canvas"></canvas></div>' +
          '<div class="flag-fabric-wrap"><canvas class="flag-canvas"></canvas></div>';

        var poleCanvas = el.querySelector('.pole-canvas');
        poleCanvas.width = POLE_SPRITE_W;
        poleCanvas.height = POLE_SPRITE_H;
        var poleCtx = poleCanvas.getContext('2d');

        var refs = {
          el: el,
          poleGroup: el.querySelector('.pole-hardware-group'),
          poleCanvas: poleCanvas,
          poleCtx: poleCtx,
          lastPoleTier: -1,
          flagWrap: el.querySelector('.flag-fabric-wrap'),
          cachedAd: 0
        };

        el._flagWrap = refs.flagWrap;
        el._poleGroup = refs.poleGroup;

        var flagCanvas = el.querySelector('.flag-canvas');
        var flagCtx = flagCanvas.getContext('2d');
        var img = new Image();
        var seed = idx * 1.43 + ((idx * 37) % 11) * 0.31;

        var flagObj = {
          canvas: flagCanvas,
          ctx: flagCtx,
          img: img,
          texCanvas: null,
          glTex: null,
          cloth: createClothInstance(seed, isCompactMesh),
          lastTier: -1,
          seed: seed,
          ready: false,
          drawnOnce: false,
          dpr: 1
        };

        sizeFlagCanvas(flagObj);

        function initFlagTextures() {
          if (flagObj.ready) return;
          flagObj.texCanvas = composeFlagTextureCanvas(img);
          flagObj.glTex = createWebGLFlagTexture(flagObj.texCanvas);
          flagObj.ready = true;
          var adInit = refs.cachedAd || 0;
          drawFlag(flagObj, prefersReducedMotion ? 0 : performance.now() / 1000, adInit, prefersReducedMotion, 0, 0, 4);
        }

        img.onload = initFlagTextures;
        img.src = resolveFlagImageSrc(country.code);
        if (img.complete && img.naturalWidth > 0) {
          initFlagTextures();
        }

        // Measured pointer hover ripple across nearby 3D cloth vertices
        refs.flagWrap.addEventListener('pointermove', function (ev) {
          if (isDragging || prefersReducedMotion || !flagObj.cloth) return;
          var rect = refs.flagWrap.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          var u = Math.max(0.06, Math.min(0.98, (ev.clientX - rect.left) / rect.width));
          var v = Math.max(0.0, Math.min(1.0, (ev.clientY - rect.top) / rect.height));
          injectClothPointerRipple(flagObj.cloth, u, v, ev.movementX || 0, ev.movementY || 0);
        }, { passive: true });

        el.addEventListener('click', function (ev) {
          ev.stopPropagation();
          if (dragMoved) return;
          cancelIntroSweep(false);
          var activeIdx = getNormalizedIndex(Math.round(targetPos));
          if (idx === activeIdx) {
            dispatchOpenDossier(idx);
          } else {
            rotateToIndex(idx, false);
          }
        });

        viewportEl.appendChild(el);
        poleRefs.push(refs);
        flagRenderers.push(flagObj);
      })(i);
    }
  }

  // ==================== CUSTOM EVENTS & NAVIGATION HELPERS ====================
  function dispatchCountryChange(idx) {
    var norm = getNormalizedIndex(idx);
    var c = countries[norm] || FALLBACK_COUNTRIES[0];
    window.dispatchEvent(new CustomEvent('sdf:countrychange', {
      detail: { index: norm, code: c.code, iso2: c.iso2 }
    }));
  }

  function dispatchOpenDossier(idx) {
    var norm = getNormalizedIndex(idx);
    var c = countries[norm] || FALLBACK_COUNTRIES[0];
    window.dispatchEvent(new CustomEvent('sdf:open-dossier', {
      detail: { index: norm, code: c.code, iso2: c.iso2 }
    }));
  }

  function dispatchIntroComplete() {
    var norm = getNormalizedIndex(Math.round(currentPos));
    var c = countries[norm] || FALLBACK_COUNTRIES[0];
    window.dispatchEvent(new CustomEvent('sdf:introcomplete', {
      detail: { index: norm, code: c.code }
    }));
  }

  function cancelIntroSweep(emitComplete) {
    if (!introSweep.active && !introSweep.external) return;
    introSweep.active = false;
    introSweep.external = false;
    if (emitComplete) {
      dispatchIntroComplete();
    }
  }

  function resolveCountryIndex(indexOrCode) {
    if (typeof indexOrCode === 'number' && !isNaN(indexOrCode)) {
      return getNormalizedIndex(Math.round(indexOrCode));
    }
    if (typeof indexOrCode === 'string') {
      var q = indexOrCode.trim().toUpperCase();
      var ql = indexOrCode.trim().toLowerCase();
      for (var i = 0; i < countries.length; i++) {
        if (countries[i].code === q || countries[i].iso2 === ql) {
          return i;
        }
      }
      var parsed = parseInt(indexOrCode, 10);
      if (!isNaN(parsed)) return getNormalizedIndex(parsed);
    }
    return 0;
  }

  function rotateToIndex(idx, immediate) {
    var targetIdx = getNormalizedIndex(idx);
    var baseRound = Math.round(targetPos);
    var currentNorm = getNormalizedIndex(baseRound);
    var diff = targetIdx - currentNorm;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;

    targetPos = baseRound + diff;
    if (immediate || prefersReducedMotion) {
      currentPos = targetPos;
      plazaDirty = true;
      lastLayoutSw = 0;
      var nowActive = getNormalizedIndex(Math.round(currentPos));
      if (nowActive !== lastActiveIdx) {
        lastActiveIdx = nowActive;
        dispatchCountryChange(nowActive);
      }
    }
  }

  // ==================== MAIN 60+ FPS ANALYTICAL RENDER LOOP ====================
  function getStageDimensions() {
    var refEl = viewportEl || plazaCanvas || heroStageEl;
    var sw = (refEl && refEl.clientWidth) ? refEl.clientWidth : window.innerWidth;
    var sh = (refEl && refEl.clientHeight) ? refEl.clientHeight : window.innerHeight;
    return { sw: Math.max(280, sw), sh: Math.max(420, sh) };
  }

  function renderLoop(nowMs) {
    frameCount++;
    var ts = nowMs || performance.now();
    var dt = Math.min(0.033, Math.max(0.004, lastFrameMs ? (ts - lastFrameMs) / 1000 : 0.016));
    lastFrameMs = ts;
    var nowSec = ts / 1000;

    if (introSweep.external) {
      // Driven synchronously by ui-app.js single 8.000s master rAF clock via setIntroProgress(p)
    } else if (introSweep.active) {
      var elapsed = ts - introSweep.startTime;
      var p = Math.max(0, Math.min(1, elapsed / introSweep.duration));
      // Silky ceremonial cubic-quintic ease-out landing on BIH (0)
      var eased = 1 - Math.pow(1 - p, 3.25);
      currentPos = introSweep.fromPos + (introSweep.toPos - introSweep.fromPos) * eased;
      targetPos = currentPos;

      if (p >= 1) {
        introSweep.active = false;
        currentPos = introSweep.toPos;
        targetPos = introSweep.toPos;
        dispatchIntroComplete();
      }
    } else {
      var diff = targetPos - currentPos;
      if (Math.abs(diff) > 0.0004) {
        currentPos += diff * (isDragging ? 0.28 : 0.105);
      } else if (!isDragging && currentPos !== targetPos) {
        currentPos = targetPos;
      }
    }

    var dims = getStageDimensions();
    var sw = dims.sw;
    var sh = dims.sh;
    var camAngle = getCamAngle();
    var camAngVel = isNaN(prevCamAngleForPhysics) ? 0 : (camAngle - prevCamAngleForPhysics) / dt;
    prevCamAngleForPhysics = camAngle;
    var activeIdx = getNormalizedIndex(Math.round(currentPos));
    var canRenderActive = chamberOpen && !document.hidden;
    var needsAnyInitialFlagPaint = false;
    if (!canRenderActive && !document.hidden) {
      for (var pIdx = 0; pIdx < total; pIdx++) {
        if (flagRenderers[pIdx] && flagRenderers[pIdx].ready && !flagRenderers[pIdx].drawnOnce) {
          needsAnyInitialFlagPaint = true;
          break;
        }
      }
    }
    var shouldDrawCanvases = canRenderActive || !initialPrepaintDone || needsAnyInitialFlagPaint;

    var layoutChanged =
      !initialPrepaintDone ||
      plazaDirty ||
      isNaN(lastLayoutCamAngle) ||
      Math.abs(camAngle - lastLayoutCamAngle) > 0.00005 ||
      sw !== lastLayoutSw ||
      sh !== lastLayoutSh;

    if (layoutChanged && (canRenderActive || !initialPrepaintDone)) {
      lastLayoutCamAngle = camAngle;
      lastLayoutSw = sw;
      lastLayoutSh = sh;

      renderPlazaScene(camAngle, sw, sh);

      var angleStep = TWO_PI / total;

      for (var idx = 0; idx < total; idx++) {
        var ref = poleRefs[idx];
        if (!ref) continue;
        var el = ref.el;

        var d = idx - currentPos;
        d = ((d % total) + total + total / 2) % total - total / 2;
        var ad = Math.abs(d);
        ref.cachedAd = ad;

        var theta = idx * angleStep;
        var wx = R * Math.sin(theta);
        var wz = R * Math.cos(theta);

        var pBase = project(wx, 0, wz, sw, sh, camAngle);
        var pTop = project(wx, H_pole, wz, sw, sh, camAngle);

        var polePxH = Math.max(40, pBase.sy - pTop.sy);

        el.style.height = polePxH.toFixed(1) + 'px';
        el.style.transform = 'translate3d(' + pBase.sx.toFixed(2) + 'px, ' + pTop.sy.toFixed(2) + 'px, 0)';
        el.style.zIndex = String(Math.round(5000 - pBase.zc * 100));

        var spriteCssH = polePxH * (POLE_SPRITE_H / POLE_LEN);
        var spriteCssW = Math.max(12, spriteCssH * (POLE_SPRITE_W / POLE_SPRITE_H));
        var spriteLeft = -spriteCssW * (POLE_CX / POLE_SPRITE_W);
        var spriteTop = -spriteCssH * (POLE_TOP_Y / POLE_SPRITE_H);

        ref.poleCanvas.style.width = spriteCssW.toFixed(2) + 'px';
        ref.poleCanvas.style.height = spriteCssH.toFixed(2) + 'px';
        ref.poleCanvas.style.left = spriteLeft.toFixed(2) + 'px';
        ref.poleCanvas.style.top = spriteTop.toFixed(2) + 'px';

        var poleTier = getTierIndexForAd(ad);
        if (poleTier !== ref.lastPoleTier) {
          ref.poleCtx.clearRect(0, 0, POLE_SPRITE_W, POLE_SPRITE_H);
          ref.poleCtx.drawImage(POLE_MASTER_TIERS[poleTier], 0, 0);
          ref.lastPoleTier = poleTier;
        }

        var sSprite = polePxH / POLE_LEN;
        var relAngle = theta - camAngle;
        var foreshorten = 0.74 + 0.26 * Math.abs(Math.cos(relAngle * 0.55));
        var flagCssW = W_flag * pTop.scale * foreshorten;
        var flagCssH = H_flag * pTop.scale;
        var flagLeft = 6.8 * (spriteCssW / POLE_SPRITE_W);
        var flagTop = (48 - POLE_TOP_Y) * sSprite - flagCssH * 0.06;

        ref.flagWrap.style.left = flagLeft.toFixed(1) + 'px';
        ref.flagWrap.style.top = flagTop.toFixed(1) + 'px';
        ref.flagWrap.style.width = flagCssW.toFixed(1) + 'px';
        ref.flagWrap.style.height = flagCssH.toFixed(1) + 'px';

        if (ad < 0.08) {
          el.classList.add('is-center');
        } else {
          el.classList.remove('is-center');
        }

        applyPoleDepthStyle(el, ad);
      }
    }

    // Distance-tiered 3D Verlet cloth simulation & WebGL1 rendering (60fps front, 30fps flank, 15fps back)
    if (shouldDrawCanvases) {
      var isCompact = sw < 768;
      for (var fIdx = 0; fIdx < total; fIdx++) {
        var flagObj = flagRenderers[fIdx];
        if (!flagObj || !flagObj.ready) continue;
        var adNow = poleRefs[fIdx] ? poleRefs[fIdx].cachedAd : 0;
        var neededTier = getTierIndexForAd(adNow);
        var tierChanged = neededTier !== flagObj.lastTier;

        if (prefersReducedMotion || !canRenderActive) {
          if (!flagObj.drawnOnce || tierChanged) {
            drawFlag(flagObj, 0, adNow, true, 0, 0, 3);
          }
        } else {
          var adNorm = adNow * (12 / total);
          var stepStride = adNorm < 1.65 ? 1 : (adNorm < 3.1 ? 2 : 4);
          if (!flagObj.drawnOnce || tierChanged || (frameCount + fIdx) % stepStride === 0) {
            var effDt = Math.min(0.032, dt * stepStride);
            var iters = (!isCompact && adNorm < 1.65) ? 4 : 3;
            drawFlag(flagObj, nowSec, adNow, false, effDt, camAngVel, iters);
          }
        }
      }
      if (!initialPrepaintDone && sw > 0 && sh > 0) {
        initialPrepaintDone = true;
      }
    }

    if (activeIdx !== lastActiveIdx) {
      lastActiveIdx = activeIdx;
      dispatchCountryChange(activeIdx);
    }

    rafId = window.requestAnimationFrame(renderLoop);
  }

  // ==================== INTERACTION & EVENT LISTENERS ====================
  function isOverlayOrFormBlocking() {
    var active = document.activeElement;
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT' || active.isContentEditable)) {
      return true;
    }
    var openSelectors = [
      '.fihrist-overlay.is-open',
      '.dispatch-modal-overlay.is-open',
      '.dispatch-modal.is-open',
      '[data-overlay-open="true"]'
    ];
    for (var i = 0; i < openSelectors.length; i++) {
      if (document.querySelector(openSelectors[i])) return true;
    }
    return false;
  }

  function bindInteractions() {
    var dragSurface = viewportEl || heroStageEl;
    if (!dragSurface) return;

    // 1. Pointer / Touch Horizontal Orbit Drag inside Flag Chamber
    dragSurface.addEventListener('pointerdown', function (e) {
      if (!chamberOpen) return;
      if (e.button !== undefined && e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('button, a, input, textarea, select, .chamber-topbar, .chamber-dossier-panel, .chamber-bottom-bar')) {
        return;
      }
      cancelIntroSweep(true);
      isDragging = true;
      dragMoved = false;
      dragLockedHorizontal = false;
      activePointerId = e.pointerId;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragStartPos = currentPos;
      targetPos = currentPos;
    });

    window.addEventListener('pointermove', function (e) {
      if (!isDragging) return;
      if (activePointerId !== null && e.pointerId !== undefined && e.pointerId !== activePointerId) return;

      var dx = e.clientX - dragStartX;
      var dy = e.clientY - dragStartY;

      if (!dragLockedHorizontal) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx) * 1.2) {
          // User is scrolling vertically on touch screen — release horizontal drag cleanly
          isDragging = false;
          activePointerId = null;
          targetPos = Math.round(currentPos);
          return;
        }
        if (Math.abs(dx) > 6) {
          dragLockedHorizontal = true;
          dragMoved = true;
        }
      }

      if (dragLockedHorizontal || Math.abs(dx) > 4) {
        var sensitivity = window.innerWidth < 640 ? 120 : 175;
        targetPos = dragStartPos - dx / sensitivity;
      }
    });

    function endPointerDrag(e) {
      if (!isDragging) return;
      if (activePointerId !== null && e && e.pointerId !== undefined && e.pointerId !== activePointerId) return;
      isDragging = false;
      activePointerId = null;
      targetPos = Math.round(targetPos);
      setTimeout(function () {
        dragMoved = false;
      }, 45);
    }

    window.addEventListener('pointerup', endPointerDrag);
    window.addEventListener('pointercancel', endPointerDrag);

    // 2. Horizontal Wheel / Trackpad Pan inside Flag Chamber
    var wheelLock = false;
    var wheelTarget = dragSurface;
    wheelTarget.addEventListener('wheel', function (e) {
      if (!chamberOpen) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 8) {
        e.preventDefault();
        if (wheelLock) return;
        cancelIntroSweep(true);
        targetPos = Math.round(targetPos) + (e.deltaX > 0 ? 1 : -1);
        wheelLock = true;
        setTimeout(function () {
          wheelLock = false;
        }, 165);
      }
    }, { passive: false });

    // 3. Keyboard ArrowLeft / ArrowRight whenever Delegation Flag Chamber is open
    document.addEventListener('keydown', function (e) {
      if (!chamberOpen || isOverlayOrFormBlocking()) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        cancelIntroSweep(true);
        targetPos = Math.round(targetPos) - 1;
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        cancelIntroSweep(true);
        targetPos = Math.round(targetPos) + 1;
      }
    });

    // 4. IntersectionObserver fallback (chamber lifecycle governs active GPU rendering)
    if ('IntersectionObserver' in window && heroStageEl) {
      var heroObserver = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          heroVisible = entries[i].intersectionRatio >= 0.45;
          heroIntersecting = entries[i].isIntersecting;
        }
      }, { threshold: [0, 0.45, 1] });
      heroObserver.observe(heroStageEl);
    }

    // 5. Debounced Resize Handler
    var resizeTimer = 0;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        plazaDirty = true;
        lastLayoutSw = 0;
        var tSec = prefersReducedMotion ? 0 : performance.now() / 1000;
        for (var i = 0; i < flagRenderers.length; i++) {
          sizeFlagCanvas(flagRenderers[i]);
          if (flagRenderers[i].ready) {
            drawFlag(flagRenderers[i], tSec, poleRefs[i] ? poleRefs[i].cachedAd : 0, prefersReducedMotion, 0, 0, 3);
          }
        }
      }, 120);
    });

    // 6. Reduced Motion Preference Live Listener
    if (reducedMotionQuery && typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', function (ev) {
        prefersReducedMotion = !!ev.matches;
        for (var i = 0; i < flagRenderers.length; i++) {
          if (flagRenderers[i].ready) {
            drawFlag(flagRenderers[i], 0, poleRefs[i] ? poleRefs[i].cachedAd : 0, prefersReducedMotion, 0, 0, 3);
          }
        }
      });
    }
  }

  // ==================== PUBLIC API (window.SDF3DCamera) ====================
  function init() {
    if (initialized) return api;

    plazaCanvas = document.getElementById('plazaCanvas');
    viewportEl = document.getElementById('flagRingViewport');
    heroStageEl = document.getElementById('delegationChamber') || document.getElementById('heroStage') || (viewportEl ? viewportEl.parentElement : null);

    if (!plazaCanvas || !viewportEl) {
      return api;
    }

    plazaCtx = plazaCanvas.getContext('2d');
    ensureStageStyles();
    buildFlagpoles();
    bindInteractions();

    initialized = true;
    plazaDirty = true;
    lastLayoutSw = 0;
    lastActiveIdx = -1;

    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = window.requestAnimationFrame(renderLoop);
    return api;
  }

  function focusCountry(indexOrCode, opts) {
    if (!initialized) init();
    cancelIntroSweep(false);
    var idx = resolveCountryIndex(indexOrCode);
    var immediate = !!(opts && opts.immediate);
    rotateToIndex(idx, immediate);
    return idx;
  }

  function next() {
    if (!initialized) init();
    cancelIntroSweep(true);
    targetPos = Math.round(targetPos) + 1;
    return getNormalizedIndex(Math.round(targetPos));
  }

  function prev() {
    if (!initialized) init();
    cancelIntroSweep(true);
    targetPos = Math.round(targetPos) - 1;
    return getNormalizedIndex(Math.round(targetPos));
  }

  function getActiveIndex() {
    return getNormalizedIndex(Math.round(introSweep.active ? currentPos : targetPos));
  }

  function getActiveCode() {
    var idx = getActiveIndex();
    return (countries[idx] && countries[idx].code) ? countries[idx].code : 'BIH';
  }

  function playIntroSweep(durationMs) {
    if (!initialized) init();
    var dur = (typeof durationMs === 'number' && durationMs > 0) ? durationMs : 5000;

    if (prefersReducedMotion) {
      introSweep.active = false;
      currentPos = 0;
      targetPos = 0;
      plazaDirty = true;
      lastLayoutSw = 0;
      if (lastActiveIdx !== 0) {
        lastActiveIdx = 0;
        dispatchCountryChange(0);
      }
      setTimeout(dispatchIntroComplete, 30);
      return;
    }

    // Sweep ~125 degrees across the ceremonial arc and land gracefully on BIH (index 0)
    var destRound = Math.round(targetPos / total) * total;
    var sweepSpan = Math.min(6.5, total * 0.35);
    introSweep.fromPos = destRound + sweepSpan;
    introSweep.toPos = destRound;
    introSweep.duration = dur;
    introSweep.startTime = performance.now();
    introSweep.active = true;
    currentPos = introSweep.fromPos;
    targetPos = introSweep.fromPos;
    plazaDirty = true;
    lastLayoutSw = 0;
  }

  function setIntroProgress(p) {
    if (!initialized) init();
    var clamped = Math.max(0, Math.min(1, Number(p) || 0));
    var destRound = Math.round(targetPos / total) * total;

    if (clamped < 1) {
      introSweep.active = false;
      introSweep.external = true;
      var sweepSpan = Math.min(6.5, total * 0.35);
      var fromP = destRound + sweepSpan;
      var eased = 1 - Math.pow(1 - clamped, 3.20);
      currentPos = fromP + (destRound - fromP) * eased;
      targetPos = currentPos;
    } else {
      introSweep.active = false;
      introSweep.external = false;
      currentPos = destRound;
      targetPos = destRound;
    }
    plazaDirty = true;
    lastLayoutSw = 0;
  }

  function setChamberActive(isOpen, withGlide) {
    if (!initialized) init();
    chamberOpen = !!isOpen;
    if (chamberOpen) {
      plazaDirty = true;
      lastLayoutSw = 0;
      if (withGlide && !prefersReducedMotion) {
        var dest = Math.round(targetPos);
        currentPos = dest + 1.35;
        targetPos = dest;
      }
    }
    return chamberOpen;
  }

  var api = {
    init: init,
    setChamberActive: setChamberActive,
    focusCountry: focusCountry,
    next: next,
    prev: prev,
    getActiveIndex: getActiveIndex,
    getActiveCode: getActiveCode,
    playIntroSweep: playIntroSweep,
    setIntroProgress: setIntroProgress,
    // Analytical 3D camera inspection properties
    R: R,
    R_plaza: R_plaza,
    R_medallion: R_medallion,
    H_pole: H_pole,
    W_flag: W_flag,
    H_flag: H_flag,
    getCamAngle: getCamAngle,
    getCamParams: getCamParams,
    project: project
  };

  window.SDF3DCamera = api;

  function autoBoot() {
    if (document.getElementById('plazaCanvas') && document.getElementById('flagRingViewport')) {
      init();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoBoot);
  } else {
    autoBoot();
  }
})();
