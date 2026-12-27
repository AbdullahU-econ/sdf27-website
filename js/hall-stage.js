/**
 * SDF '27 — Blue-Hour UN New York Diagonal Flag Avenue & 3D Analytical Cloth Engine
 * Mounts onto #plazaCanvas and #flagRingViewport inside #delegationChamber.
 *
 * Architecture guarantees:
 * - Zero ES modules (classic IIFE exposing window.SDF3DCamera)
 * - Zero getImageData() / toDataURL() calls (100% file:/// SecurityError-free)
 * - Zero live CSS filter: blur() on hero DOM elements
 * - True ~28 deg straight diagonal Flag Avenue ("Bayraklar Caddesi") with wet honed
 *   dark-granite East River waterfront promenade & low architectural parapet
 * - Stationary flagpoles; camera dollies smoothly along boulevard while #chamberPhotoLayer
 *   glides with bounded +/-3.4% optical horizontal parallax
 * - Real 4-tier focal-distance optical bokeh on BOTH foreground (d < 0) and receding (d > 0)
 *   flags & poles + Blue-Hour 3400K upward architectural floodlighting in WebGL1
 */
(function () {
  'use strict';

  var TWO_PI = Math.PI * 2;

  var FALLBACK_COUNTRIES = [
    { index: 0, code: 'BIH', iso2: 'ba' },
    { index: 1, code: 'TUR', iso2: 'tr' },
    { index: 2, code: 'PSE', iso2: 'ps' },
    { index: 3, code: 'EGY', iso2: 'eg' },
    { index: 4, code: 'SAU', iso2: 'sa' },
    { index: 5, code: 'AZE', iso2: 'az' },
    { index: 6, code: 'DEU', iso2: 'de' },
    { index: 7, code: 'FRA', iso2: 'fr' },
    { index: 8, code: 'GBR', iso2: 'gb' },
    { index: 9, code: 'USA', iso2: 'us' },
    { index: 10, code: 'ITA', iso2: 'it' },
    { index: 11, code: 'ESP', iso2: 'es' },
    { index: 12, code: 'GRC', iso2: 'gr' },
    { index: 13, code: 'HUN', iso2: 'hu' },
    { index: 14, code: 'HRV', iso2: 'hr' },
    { index: 15, code: 'AUT', iso2: 'at' },
    { index: 16, code: 'NLD', iso2: 'nl' },
    { index: 17, code: 'POL', iso2: 'pl' },
    { index: 18, code: 'BEL', iso2: 'be' }
  ];

  function getCountries() {
    return (Array.isArray(window.SDF_COUNTRIES) && window.SDF_COUNTRIES.length > 0)
      ? window.SDF_COUNTRIES
      : FALLBACK_COUNTRIES;
  }

  // ==================== 3D DIAGONAL FLAG AVENUE GEOMETRY ====================
  var S_pole = 4.25;         // Uniform 4.25m architectural spacing along boulevard
  var AVE_ANGLE = 0.488;     // ~28.0 deg diagonal perspective receding right into depth
  var UX = Math.cos(AVE_ANGLE);   // +0.8833 (right along boulevard)
  var UZ = -Math.sin(AVE_ANGLE);  // -0.4689 (receding into depth)
  var NX = -Math.sin(AVE_ANGLE);  // -0.4689 (perpendicular back toward East River)
  var NZ = -Math.cos(AVE_ANGLE);  // -0.8833 (perpendicular back toward East River)

  var H_pole = 10.20;        // Towering 10.2m outdoor 316L steel UN flagpole
  var W_flag = 3.36;         // Protocol flag width (exact 3:2)
  var H_flag = 2.24;         // Protocol flag height (4.55:1 ceremonial pole-to-flag ratio)
  var PARAPET_BACK = 2.35;   // Parapet inner face 2.35m behind pole line (all poles on stone)
  var PARAPET_DEPTH = 0.56;  // Parapet coping wall thickness
  var PARAPET_H = 0.66;      // Low architectural granite riverfront parapet height
  var RAIL_H = 0.94;         // Slim brushed-steel top safety rail height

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

  var chamberOpen = false;
  var initialPrepaintDone = false;

  // Intro sweep state (preserved for compatibility)
  var introSweep = {
    active: false,
    external: false,
    startTime: 0,
    duration: 5000,
    fromPos: 4.5,
    toPos: 0
  };
  var lastFrameMs = 0;
  var prevPosForPhysics = NaN;

  // DOM mounts
  var heroStageEl = null;
  var plazaCanvas = null;
  var plazaCtx = null;
  var viewportEl = null;
  var photoLayerEl = null;

  // Flag & pole collections
  var poleRefs = [];
  var flagRenderers = [];

  // Dirty-tracking for zero idle DOM/canvas writes
  var plazaDirty = true;
  var lastPlazaPos = NaN;
  var lastPlazaSw = 0;
  var lastPlazaSh = 0;
  var lastPlazaDpr = 0;

  var lastLayoutPos = NaN;
  var lastLayoutSw = 0;
  var lastLayoutSh = 0;

  // ==================== ANALYTICAL 3D DIAGONAL CAMERA ====================
  function getNormalizedIndex(val) {
    return ((val % total) + total) % total;
  }

  function getCamAngle() {
    return currentPos * (TWO_PI / total);
  }

  function getCamParams(sw, sh) {
    if (sw < 680) {
      return {
        H_cam: 5.10,
        pitch: 0.068,
        f: Math.max(460, sw * 1.24),
        cx: sw * 0.44,
        cy: sh * 0.56,
        rx0: -0.90,
        rz0: -14.8
      };
    }
    if (sw < 1180) {
      return {
        H_cam: 5.05,
        pitch: 0.072,
        f: Math.min(860, Math.max(640, sw * 0.70)),
        cx: sw * 0.43,
        cy: sh * 0.565,
        rx0: -0.95,
        rz0: -18.2
      };
    }
    return {
      H_cam: 5.05,
      pitch: 0.072,
      f: Math.min(940, Math.max(700, sw * 0.66)),
      cx: sw * 0.44,
      cy: sh * 0.565,
      rx0: -1.05,
      rz0: -18.0
    };
  }

  // Project camera-relative coordinates (rx, wy, rz) through the calibrated pinhole camera
  function projectCameraRel(rx, wy, rz, sw, sh, cam) {
    var p = cam || getCamParams(sw, sh);
    var dy = wy - p.H_cam;
    var dz = rz; // negative in front of camera

    var cosP = Math.cos(p.pitch);
    var sinP = Math.sin(p.pitch);
    var zc = -dz * cosP - dy * sinP;
    var yc = dy * cosP - dz * sinP;

    var safeZc = zc > 0.25 ? zc : 0.25;
    var scale = p.f / safeZc;
    return {
      sx: p.cx + rx * scale,
      sy: p.cy - yc * scale,
      zc: safeZc,
      scale: scale,
      inFront: zc > 0.35
    };
  }

  // Project boulevard coordinates (s along diagonal avenue in meters from focal pole, wy height, n perp back)
  function projectAvenue(sMeters, wy, nBackMeters, sw, sh, cam) {
    var p = cam || getCamParams(sw, sh);
    var n = nBackMeters || 0;
    var rx = p.rx0 + sMeters * UX + n * NX;
    var rz = p.rz0 + sMeters * UZ + n * NZ;
    return projectCameraRel(rx, wy, rz, sw, sh, p);
  }

  // Compatibility alias for external inspection callers
  function project(wx, wy, wz, sw, sh) {
    return projectCameraRel(wx, wy, wz, sw, sh, getCamParams(sw, sh));
  }

  // ==================== BOUNDED +/-3.4% OPTICAL PARALLAX ON UN NY PHOTO ====================
  function syncPhotoParallax(pos, sw) {
    if (!photoLayerEl) photoLayerEl = document.getElementById('chamberPhotoLayer');
    if (!photoLayerEl) return;
    if (prefersReducedMotion) {
      photoLayerEl.style.transform = 'translate3d(0px, 0px, 0px)';
      return;
    }
    // Bounded smooth periodic shift matching the 4.5% CSS horizontal bleed (zero edge gap, zero snap)
    var maxShift = sw * 0.034;
    var offsetPx = -Math.sin(pos * (TWO_PI / total)) * maxShift;
    photoLayerEl.style.transform = 'translate3d(' + offsetPx.toFixed(2) + 'px, 0px, 0px)';
  }

  // ==================== REAL 4-TIER FOCAL-DISTANCE OPTICAL BOKEH ====================
  // Focal distance in meters from the active pole's depth plane (works identically for d < 0 & d > 0)
  var FLAG_BOKEH_PX = [0, 1.9, 3.8, 6.0];
  var POLE_BOKEH_PX = [0, 1.8, 3.4, 5.2];
  var POLE_TIER_VEIL = [0, 0.14, 0.26, 0.38];

  function getTierForFocalDist(focalDistMeters) {
    if (focalDistMeters < 0.85) return 0;
    if (focalDistMeters < 2.85) return 1;
    if (focalDistMeters < 5.00) return 2;
    return 3;
  }

  function getTwilightAttenuation(focalDistMeters) {
    if (focalDistMeters <= 0.4) return 0;
    var t = Math.min(1, (focalDistMeters - 0.4) / 8.5);
    return t * 0.34;
  }

  // ==================== PROCEDURAL WET DARK-GRANITE & FLOODLIGHT SPRITES ====================
  function createGraniteTileCanvas() {
    var tile = document.createElement('canvas');
    tile.width = 128;
    tile.height = 128;
    var tctx = tile.getContext('2d');
    tctx.clearRect(0, 0, 128, 128);

    // Subtle mineral grain for honed wet dark granite
    for (var i = 0; i < 240; i++) {
      var rx = ((i * 59 + 19) ^ (i * 23)) & 127;
      var ry = ((i * 41 + 43) ^ (i * 13)) & 127;
      var rw = 1 + (i % 3);
      if (i % 5 === 0) {
        tctx.fillStyle = 'rgba(142, 174, 218, 0.10)';
      } else if (i % 4 === 0) {
        tctx.fillStyle = 'rgba(220, 194, 146, 0.06)';
      } else {
        tctx.fillStyle = 'rgba(2, 6, 14, 0.22)';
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
    g.addColorStop(0.00, 'rgba(2, 5, 11, 0.82)');
    g.addColorStop(0.40, 'rgba(3, 8, 18, 0.48)');
    g.addColorStop(0.75, 'rgba(4, 10, 22, 0.14)');
    g.addColorStop(1.00, 'rgba(4, 10, 22, 0)');
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, 64, 64);
    return sp;
  }

  function createWarmUplightSprite() {
    var sp = document.createElement('canvas');
    sp.width = 96;
    sp.height = 96;
    var sctx = sp.getContext('2d');
    var g = sctx.createRadialGradient(48, 48, 2, 48, 48, 48);
    g.addColorStop(0.00, 'rgba(255, 232, 184, 0.72)');
    g.addColorStop(0.28, 'rgba(246, 206, 138, 0.34)');
    g.addColorStop(0.62, 'rgba(214, 174, 112, 0.10)');
    g.addColorStop(1.00, 'rgba(200, 160, 100, 0)');
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, 96, 96);
    return sp;
  }

  var graniteTile = createGraniteTileCanvas();
  var granitePattern = null;
  var occSprite = createOccSpriteCanvas();
  var warmUplightSprite = createWarmUplightSprite();

  // ==================== 3D WET GRANITE WATERFRONT PROMENADE & PARAPET ====================
  function renderPlazaScene(pos, sw, sh) {
    if (!plazaCanvas || !plazaCtx || sw <= 0 || sh <= 0) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var sizeChanged = sw !== lastPlazaSw || sh !== lastPlazaSh || dpr !== lastPlazaDpr;
    var posChanged = isNaN(lastPlazaPos) || Math.abs(pos - lastPlazaPos) > 0.00005;

    if (!plazaDirty && !sizeChanged && !posChanged) {
      return;
    }
    if (lastPlazaSw > 0 && !plazaDirty && !sizeChanged && (!chamberOpen || document.hidden)) {
      return;
    }

    if (sizeChanged) {
      plazaCanvas.width = Math.round(sw * dpr);
      plazaCanvas.height = Math.round(sh * dpr);
      lastPlazaSw = sw;
      lastPlazaSh = sh;
      lastPlazaDpr = dpr;
    }

    lastPlazaPos = pos;
    plazaDirty = false;

    var ctx = plazaCtx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, sw, sh);

    var cam = getCamParams(sw, sh);

    // Boulevard longitudinal span covering full horizontal viewport with generous bleed
    var sMin = -18;
    var sMax = 68;
    var nFront = -14.5; // extends comfortably below bottom of viewport

    // 1. Subtle blue-hour waterfront shadow veil immediately below parapet line (seats stone onto riverbank)
    var pBackL = projectAvenue(sMin, 0, PARAPET_BACK + PARAPET_DEPTH, sw, sh, cam);
    var pBackR = projectAvenue(sMax, 0, PARAPET_BACK + PARAPET_DEPTH, sw, sh, cam);
    var pParTopL = projectAvenue(sMin, PARAPET_H, PARAPET_BACK, sw, sh, cam);
    var pParTopR = projectAvenue(sMax, PARAPET_H, PARAPET_BACK, sw, sh, cam);
    var pParOutL = projectAvenue(sMin, PARAPET_H, PARAPET_BACK + PARAPET_DEPTH, sw, sh, cam);
    var pParOutR = projectAvenue(sMax, PARAPET_H, PARAPET_BACK + PARAPET_DEPTH, sw, sh, cam);
    var pParBaseL = projectAvenue(sMin, 0, PARAPET_BACK, sw, sh, cam);
    var pParBaseR = projectAvenue(sMax, 0, PARAPET_BACK, sw, sh, cam);
    var pDeckFL = projectAvenue(sMin, 0, nFront, sw, sh, cam);
    var pDeckFR = projectAvenue(sMax, 0, nFront, sw, sh, cam);

    // 2. Low Waterfront Granite Parapet Wall (Coping Top + Inner Face)
    // Top coping stone catching blue-hour cobalt sky reflections
    ctx.beginPath();
    ctx.moveTo(pParOutL.sx, pParOutL.sy);
    ctx.lineTo(pParOutR.sx, pParOutR.sy);
    ctx.lineTo(pParTopR.sx, pParTopR.sy);
    ctx.lineTo(pParTopL.sx, pParTopL.sy);
    ctx.closePath();
    var copingGrad = ctx.createLinearGradient(0, Math.min(pParOutL.sy, pParOutR.sy), 0, Math.max(pParTopL.sy, pParTopR.sy) + 4);
    copingGrad.addColorStop(0.00, '#2B4263');
    copingGrad.addColorStop(0.55, '#20334F');
    copingGrad.addColorStop(1.00, '#182840');
    ctx.fillStyle = copingGrad;
    ctx.fill();

    // Vertical inner granite wall of the parapet
    ctx.beginPath();
    ctx.moveTo(pParTopL.sx, pParTopL.sy);
    ctx.lineTo(pParTopR.sx, pParTopR.sy);
    ctx.lineTo(pParBaseR.sx, pParBaseR.sy);
    ctx.lineTo(pParBaseL.sx, pParBaseL.sy);
    ctx.closePath();
    var wallGrad = ctx.createLinearGradient(0, pParTopR.sy, 0, pParBaseL.sy);
    wallGrad.addColorStop(0.00, '#16263E');
    wallGrad.addColorStop(0.55, '#101C30');
    wallGrad.addColorStop(1.00, '#091220');
    ctx.fillStyle = wallGrad;
    ctx.fill();

    // Crisp cool-twilight specular highlight along the stone coping lip
    ctx.strokeStyle = 'rgba(156, 188, 228, 0.34)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(pParTopL.sx, pParTopL.sy);
    ctx.lineTo(pParTopR.sx, pParTopR.sy);
    ctx.stroke();

    // Subtle outer lip along river edge
    ctx.strokeStyle = 'rgba(120, 158, 206, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pParOutL.sx, pParOutL.sy);
    ctx.lineTo(pParOutR.sx, pParOutR.sy);
    ctx.stroke();

    // 3. Slim Architectural Brushed-Steel Waterfront Safety Rail above Parapet
    var pRailL = projectAvenue(sMin, RAIL_H, PARAPET_BACK + 0.20, sw, sh, cam);
    var pRailR = projectAvenue(sMax, RAIL_H, PARAPET_BACK + 0.20, sw, sh, cam);
    var pRailMidL = projectAvenue(sMin, PARAPET_H + 0.14, PARAPET_BACK + 0.20, sw, sh, cam);
    var pRailMidR = projectAvenue(sMax, PARAPET_H + 0.14, PARAPET_BACK + 0.20, sw, sh, cam);

    // Scrolling stanchions locked 1:1 to world boulevard coordinates (midpoint between poles)
    var worldOffsetM = pos * S_pole;
    var firstStanchionWorld = Math.floor((worldOffsetM + sMin) / S_pole) * S_pole;
    ctx.strokeStyle = 'rgba(130, 158, 194, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (var swM = firstStanchionWorld; swM <= worldOffsetM + sMax; swM += S_pole) {
      var sRelSt = (swM + S_pole * 0.5) - worldOffsetM;
      if (sRelSt < sMin || sRelSt > sMax) continue;
      var pStBot = projectAvenue(sRelSt, PARAPET_H, PARAPET_BACK + 0.20, sw, sh, cam);
      var pStTop = projectAvenue(sRelSt, RAIL_H, PARAPET_BACK + 0.20, sw, sh, cam);
      ctx.moveTo(pStBot.sx, pStBot.sy);
      ctx.lineTo(pStTop.sx, pStTop.sy);
    }
    ctx.stroke();

    ctx.strokeStyle = 'rgba(164, 192, 226, 0.30)';
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(pRailL.sx, pRailL.sy);
    ctx.lineTo(pRailR.sx, pRailR.sy);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(128, 156, 192, 0.18)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(pRailMidL.sx, pRailMidL.sy);
    ctx.lineTo(pRailMidR.sx, pRailMidR.sy);
    ctx.stroke();

    // 4. Wet Honed Dark-Granite Diagonal Promenade Deck (wy = 0)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pParBaseL.sx, pParBaseL.sy);
    ctx.lineTo(pParBaseR.sx, pParBaseR.sy);
    ctx.lineTo(pDeckFR.sx, pDeckFR.sy);
    ctx.lineTo(sw + 40, sh + 40);
    ctx.lineTo(-40, sh + 40);
    ctx.lineTo(pDeckFL.sx, pDeckFL.sy);
    ctx.closePath();

    var deckGrad = ctx.createLinearGradient(0, Math.min(pParBaseL.sy, pParBaseR.sy), 0, sh);
    deckGrad.addColorStop(0.00, '#0E1B2F');
    deckGrad.addColorStop(0.28, '#13243C');
    deckGrad.addColorStop(0.68, '#0D192B');
    deckGrad.addColorStop(1.00, '#070E1A');
    ctx.fillStyle = deckGrad;
    ctx.fill();
    ctx.clip();

    // Subtle mineral texture overlay on honed granite
    if (!granitePattern) {
      granitePattern = ctx.createPattern(graniteTile, 'repeat');
    }
    if (granitePattern) {
      ctx.globalAlpha = 0.42;
      ctx.fillStyle = granitePattern;
      ctx.fillRect(0, Math.min(pParBaseL.sy, pParBaseR.sy) - 20, sw, sh);
      ctx.globalAlpha = 1;
    }

    // Subtle cool twilight sky sheen across the wet granite surface
    var wetSheen = ctx.createLinearGradient(sw * 0.18, pParBaseR.sy, sw * 0.72, sh * 0.95);
    wetSheen.addColorStop(0.00, 'rgba(62, 102, 158, 0.00)');
    wetSheen.addColorStop(0.45, 'rgba(84, 128, 188, 0.11)');
    wetSheen.addColorStop(1.00, 'rgba(32, 58, 96, 0.00)');
    ctx.fillStyle = wetSheen;
    ctx.fillRect(0, Math.min(pParBaseL.sy, pParBaseR.sy) - 20, sw, sh);

    // Longitudinal granite curbing joints parallel to the boulevard
    var longOffsets = [PARAPET_BACK - 0.12, 1.05, 0.0, -1.15, -2.95, -5.20];
    ctx.lineWidth = 1;
    for (var lIdx = 0; lIdx < longOffsets.length; lIdx++) {
      var nOff = longOffsets[lIdx];
      var pL1 = projectAvenue(sMin, 0, nOff, sw, sh, cam);
      var pL2 = projectAvenue(sMax, 0, nOff, sw, sh, cam);
      ctx.strokeStyle = (nOff === 0.0)
        ? 'rgba(182, 158, 116, 0.16)' // subtle ceremonial brass-granite axis line under poles
        : 'rgba(130, 162, 204, 0.10)';
      ctx.beginPath();
      ctx.moveTo(pL1.sx, pL1.sy);
      ctx.lineTo(pL2.sx, pL2.sy);
      ctx.stroke();
    }

    // Transverse granite paver seams scrolling 1:1 with (currentPos * S_pole)
    var slabStep = S_pole * 0.5; // 2.125m architectural granite slabs
    var firstSlabWorld = Math.floor((worldOffsetM + sMin) / slabStep) * slabStep;
    ctx.strokeStyle = 'rgba(120, 152, 194, 0.11)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var sW = firstSlabWorld; sW <= worldOffsetM + sMax; sW += slabStep) {
      var sRel = sW - worldOffsetM;
      if (sRel < sMin || sRel > sMax) continue;
      var pSBack = projectAvenue(sRel, 0, PARAPET_BACK, sw, sh, cam);
      var pSFront = projectAvenue(sRel, 0, nFront, sw, sh, cam);
      ctx.moveTo(pSBack.sx, pSBack.sy);
      ctx.lineTo(pSFront.sx, pSFront.sy);
    }
    ctx.stroke();

    // Subtle dark recessed shadow crease at foot of parapet wall
    ctx.strokeStyle = 'rgba(3, 8, 16, 0.62)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(pParBaseL.sx, pParBaseL.sy);
    ctx.lineTo(pParBaseR.sx, pParBaseR.sy);
    ctx.stroke();

    // 5. Per-Pole Recessed Sockets, Warm 3400K In-Ground Uplight Pools & Wet-Stone Mast Reflections
    for (var idx = 0; idx < total; idx++) {
      var d = idx - pos;
      d = ((d % total) + total + total / 2) % total - total / 2;
      if (d < -2.7 || d > 9.0) continue;

      var sPoleM = d * S_pole;
      var pBase = projectAvenue(sPoleM, 0, 0, sw, sh, cam);
      if (!pBase.inFront) continue;

      var edgeFade = 1;
      if (d < -1.45) edgeFade = Math.max(0, 1 - (-1.45 - d) / 0.68);
      else if (d > 6.6) edgeFade = Math.max(0, 1 - (d - 6.6) / 2.2);
      if (edgeFade <= 0.01) continue;

      var isFocusFactor = Math.max(0, 1 - Math.abs(d) * 0.72);

      // Wet-stone vertical specular reflection streak descending below each pole base
      var reflH = Math.max(18, Math.min(130, pBase.scale * 2.15));
      var reflW = Math.max(1.8, pBase.scale * 0.095);
      var reflGrad = ctx.createLinearGradient(0, pBase.sy, 0, pBase.sy + reflH);
      var reflAlpha = (0.14 + 0.22 * isFocusFactor) * edgeFade;
      reflGrad.addColorStop(0.00, 'rgba(248, 218, 162, ' + reflAlpha.toFixed(3) + ')');
      reflGrad.addColorStop(0.42, 'rgba(182, 206, 236, ' + (reflAlpha * 0.45).toFixed(3) + ')');
      reflGrad.addColorStop(1.00, 'rgba(120, 158, 210, 0)');
      ctx.fillStyle = reflGrad;
      ctx.fillRect(pBase.sx - reflW * 0.5, pBase.sy + 1, reflW, reflH);

      // Warm 3400K architectural in-ground uplight pool on dark wet granite
      var glowRx = Math.max(12, pBase.scale * (0.92 + 0.35 * isFocusFactor));
      var glowRy = Math.max(4, glowRx * 0.28);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = (0.28 + 0.34 * isFocusFactor) * edgeFade;
      ctx.drawImage(warmUplightSprite, pBase.sx - glowRx, pBase.sy - glowRy, glowRx * 2, glowRy * 2);
      ctx.restore();

      // Contact ambient occlusion under base flange
      var occRx = Math.max(4.5, 0.36 * pBase.scale);
      var occRy = Math.max(1.5, occRx * 0.30);
      ctx.globalAlpha = 0.85 * edgeFade;
      ctx.drawImage(occSprite, pBase.sx - occRx, pBase.sy - occRy, occRx * 2, occRy * 2);

      // Machined bronze-steel flush ground socket ring
      var sockRx = Math.max(3.2, 0.24 * pBase.scale);
      var sockRy = Math.max(1.1, sockRx * 0.32);
      ctx.beginPath();
      ctx.ellipse(pBase.sx, pBase.sy, sockRx, sockRy, 0, 0, TWO_PI);
      ctx.fillStyle = isFocusFactor > 0.45 ? 'rgba(42, 52, 66, 0.92)' : 'rgba(28, 38, 52, 0.85)';
      ctx.fill();
      ctx.strokeStyle = isFocusFactor > 0.45
        ? 'rgba(218, 188, 134, 0.58)'
        : 'rgba(154, 174, 200, 0.28)';
      ctx.lineWidth = Math.max(0.8, sockRx * 0.11);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore(); // end granite deck clip

    // 6. Subtle Upward Volumetric 3400K Architectural Floodlight Cones (Unclipped, rising into twilight air)
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (var vIdx = 0; vIdx < total; vIdx++) {
      var dv = vIdx - pos;
      dv = ((dv % total) + total + total / 2) % total - total / 2;
      if (dv < -2.2 || dv > 5.5) continue;

      var sV = dv * S_pole;
      var pb = projectAvenue(sV, 0, 0, sw, sh, cam);
      var pt = projectAvenue(sV, H_pole * 0.68, 0, sw, sh, cam);
      if (!pb.inFront) continue;

      var focusW = Math.max(0, 1 - Math.abs(dv) * 0.62);
      var coneAlpha = 0.022 + 0.068 * focusW;
      var botHalf = Math.max(4, pb.scale * 0.22);
      var topHalf = Math.max(18, pt.scale * (1.05 + 0.35 * focusW));

      var coneGrad = ctx.createLinearGradient(pb.sx, pb.sy, pt.sx, pt.sy);
      coneGrad.addColorStop(0.00, 'rgba(255, 224, 168, ' + coneAlpha.toFixed(3) + ')');
      coneGrad.addColorStop(0.45, 'rgba(232, 202, 152, ' + (coneAlpha * 0.42).toFixed(3) + ')');
      coneGrad.addColorStop(1.00, 'rgba(180, 198, 228, 0)');

      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(pb.sx - botHalf, pb.sy);
      ctx.lineTo(pb.sx + botHalf, pb.sy);
      ctx.lineTo(pt.sx + topHalf, pt.sy);
      ctx.lineTo(pt.sx - topHalf, pt.sy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // ==================== PROCEDURAL DUCHESSE-SATIN MICRO-TWILL WEAVE ====================
  function createWovenPatternCanvas() {
    var tile = document.createElement('canvas');
    tile.width = 48;
    tile.height = 48;
    var wctx = tile.getContext('2d');
    wctx.clearRect(0, 0, 48, 48);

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

  var wovenTileCanvas = createWovenPatternCanvas();

  // ==================== BLUE-HOUR FLOODLIT 316L BRUSHED-STEEL FLAGPOLE SPRITES ====================
  // 4 pre-baked real optical bokeh tiers (96 x 920) rendered ONCE at startup
  var POLE_SPRITE_W = 96;
  var POLE_SPRITE_H = 920;
  var POLE_CX = 48;
  var POLE_TOP_Y = 6;
  var POLE_BASE_Y = 908;
  var POLE_LEN = POLE_BASE_Y - POLE_TOP_Y; // 902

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

    // Thick structural entasis-tapered outdoor UN 316L steel mast: 10.6px top to 19.6px base
    function shaftHalfW(y) {
      var t = Math.max(0, Math.min(1, (y - 40) / (904 - 40)));
      return 5.3 + 4.5 * t + 0.35 * Math.sin(Math.PI * t);
    }

    // 1. Thick Entasis-Tapered Blue-Hour Floodlit 316L Brushed-Steel Mast (y = 40..904)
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

    // Cylindrical steel reflectance: cool cobalt-indigo shadow edges + bright architectural silver core
    var segStep = 28;
    for (var ys = 40; ys < 904; ys += segStep) {
      var yEnd = Math.min(904, ys + segStep + 1);
      var rMid = shaftHalfW((ys + yEnd) * 0.5);
      var g = ctx.createLinearGradient(cx - rMid, 0, cx + rMid, 0);
      g.addColorStop(0.00, '#2C3D56');
      g.addColorStop(0.16, '#8CA3C0');
      g.addColorStop(0.35, '#EAF2FC');
      g.addColorStop(0.46, '#FFFDF7');
      g.addColorStop(0.62, '#A7BAD2');
      g.addColorStop(0.82, '#536884');
      g.addColorStop(1.00, '#27364C');
      ctx.fillStyle = g;
      ctx.fillRect(cx - rMid - 1, ys, rMid * 2 + 2, yEnd - ys);
    }

    // Blue-hour dual vertical lighting: cool sky sheen at top, warm 3400K ground floodlight glow below
    var vLight = ctx.createLinearGradient(0, 40, 0, 904);
    vLight.addColorStop(0.00, 'rgba(130, 174, 232, 0.22)');
    vLight.addColorStop(0.42, 'rgba(255, 255, 255, 0.00)');
    vLight.addColorStop(0.76, 'rgba(255, 224, 172, 0.22)');
    vLight.addColorStop(1.00, 'rgba(255, 214, 148, 0.34)');
    ctx.fillStyle = vLight;
    ctx.fillRect(cx - 14, 40, 28, 866);

    // Precision architectural section coupling seams
    var jointYs = [330, 620];
    for (var j = 0; j < jointYs.length; j++) {
      var jy = jointYs[j];
      ctx.fillStyle = 'rgba(20, 32, 50, 0.54)';
      ctx.fillRect(cx - 12, jy, 24, 1.4);
      ctx.fillStyle = 'rgba(236, 244, 255, 0.56)';
      ctx.fillRect(cx - 12, jy + 1.4, 24, 1.0);
    }
    ctx.restore();

    // 2. External Taut Halyard Line, Sturdy Hoist Rings & Machined Belaying Cleat
    ctx.save();
    ctx.strokeStyle = 'rgba(214, 226, 242, 0.68)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(cx + shaftHalfW(46) + 1.8, 46);
    ctx.lineTo(cx + shaftHalfW(655) + 1.8, 655);
    ctx.stroke();

    var cleatX = cx + shaftHalfW(655);
    ctx.fillStyle = '#7C90AA';
    traceRoundRect(ctx, cleatX - 0.5, 646, 4.4, 18, 1.5);
    ctx.fill();
    ctx.fillStyle = '#E8EEF6';
    ctx.fillRect(cleatX + 0.6, 648, 1.3, 14);
    ctx.restore();

    // Two machined satin-steel hoist rings aligned to ceremonial flag hoist (y = 48 & y = 252)
    var ringYs = [48, 252];
    for (var r = 0; r < ringYs.length; r++) {
      var ry = ringYs[r];
      var rw = shaftHalfW(ry) + 1.8;
      var ringGrad = ctx.createLinearGradient(cx - rw, ry, cx + rw + 4.4, ry);
      ringGrad.addColorStop(0.00, '#304159');
      ringGrad.addColorStop(0.36, '#ECF3FC');
      ringGrad.addColorStop(0.72, '#869BB4');
      ringGrad.addColorStop(1.00, '#28364A');
      ctx.fillStyle = ringGrad;
      traceRoundRect(ctx, cx - rw, ry - 2.6, rw * 2 + 4.4, 5.2, 2.0);
      ctx.fill();
    }

    // 3. Authentic UN-Standard Warm Champagne-Gold Spherical Finial (y = 8..42)
    ctx.save();
    var colGrad = ctx.createLinearGradient(cx - 7.8, 33, cx + 7.8, 33);
    colGrad.addColorStop(0.00, '#4E3C1A');
    colGrad.addColorStop(0.34, '#F5DDA0');
    colGrad.addColorStop(0.68, '#B89246');
    colGrad.addColorStop(1.00, '#3C2D12');
    ctx.fillStyle = colGrad;
    traceRoundRect(ctx, cx - 7.5, 33.0, 15.0, 9.0, 2.2);
    ctx.fill();

    var orbR = 10.4;
    var orbCy = 21.5;
    var orbGrad = ctx.createRadialGradient(cx - 3.4, orbCy - 3.4, 1.0, cx, orbCy, orbR);
    orbGrad.addColorStop(0.00, '#FFFDF4');
    orbGrad.addColorStop(0.22, '#F7E0A0');
    orbGrad.addColorStop(0.52, '#CCA350');
    orbGrad.addColorStop(0.80, '#846222');
    orbGrad.addColorStop(1.00, '#422F0C');
    ctx.beginPath();
    ctx.arc(cx, orbCy, orbR, 0, TWO_PI);
    ctx.fillStyle = orbGrad;
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 250, 0.94)';
    ctx.beginPath();
    ctx.arc(cx - 3.4, orbCy - 3.4, 2.2, 0, TWO_PI);
    ctx.fill();
    ctx.restore();

    // 4. Recessed Architectural Stepped Brushed-Steel & Bronze Ground Collar Sleeve (y = 884..908)
    ctx.save();
    var sleeveGrad = ctx.createLinearGradient(cx - 13, 884, cx + 13, 884);
    sleeveGrad.addColorStop(0.00, '#2B3748');
    sleeveGrad.addColorStop(0.34, '#DCE2EC');
    sleeveGrad.addColorStop(0.66, '#8B98A8');
    sleeveGrad.addColorStop(1.00, '#242E3D');
    ctx.fillStyle = sleeveGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 9.8, 884);
    ctx.lineTo(cx + 9.8, 884);
    ctx.lineTo(cx + 12.8, 898);
    ctx.lineTo(cx - 12.8, 898);
    ctx.closePath();
    ctx.fill();

    var flangeGrad = ctx.createLinearGradient(cx - 15.6, 898, cx + 15.6, 908);
    flangeGrad.addColorStop(0.00, '#262E3A');
    flangeGrad.addColorStop(0.35, '#969CA6');
    flangeGrad.addColorStop(0.68, '#58626E');
    flangeGrad.addColorStop(1.00, '#1E2530');
    ctx.fillStyle = flangeGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 13.0, 898);
    ctx.lineTo(cx + 13.0, 898);
    ctx.lineTo(cx + 15.6, POLE_BASE_Y);
    ctx.quadraticCurveTo(cx, POLE_BASE_Y + 3.2, cx - 15.6, POLE_BASE_Y);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(248, 232, 198, 0.72)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(cx - 12.6, 898.3);
    ctx.lineTo(cx + 12.6, 898.3);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(12, 18, 28, 0.72)';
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
    for (var i = 0; i < POLE_BOKEH_PX.length; i++) {
      if (i === 0) {
        tiers.push(sharp);
      } else {
        var tc = document.createElement('canvas');
        tc.width = POLE_SPRITE_W;
        tc.height = POLE_SPRITE_H;
        var tctx = tc.getContext('2d');
        var blurPx = POLE_BOKEH_PX[i];
        if (typeof tctx.filter === 'string') {
          tctx.filter = 'blur(' + blurPx + 'px)';
          tctx.drawImage(sharp, 0, 0);
          tctx.filter = 'none';
        } else {
          // Bilinear downscale/upscale fallback
          var scale = Math.max(0.22, 1 / (1 + blurPx * 0.45));
          var tmp = document.createElement('canvas');
          tmp.width = Math.max(12, Math.round(POLE_SPRITE_W * scale));
          tmp.height = Math.max(60, Math.round(POLE_SPRITE_H * scale));
          tmp.getContext('2d').drawImage(sharp, 0, 0, tmp.width, tmp.height);
          tctx.drawImage(tmp, 0, 0, POLE_SPRITE_W, POLE_SPRITE_H);
        }
        // Subtle blue-hour atmospheric twilight depth veil
        tctx.globalCompositeOperation = 'source-atop';
        tctx.fillStyle = 'rgba(16, 32, 60, ' + POLE_TIER_VEIL[i] + ')';
        tctx.fillRect(0, 0, POLE_SPRITE_W, POLE_SPRITE_H);
        tctx.globalCompositeOperation = 'source-over';
        tiers.push(tc);
      }
    }
    return tiers;
  }

  var POLE_MASTER_TIERS = createPoleMasterTiers();

  // ==================== TRUE 3D VERLET / PBD CLOTH ENGINE & BLUE-HOUR WEBGL1 SHADER ====================
  var FLAG_TEX_W = 512;
  var FLAG_TEX_H = 256; // Power-of-Two texture for WebGL1 hardware mipmaps
  var OUT_W = 278;
  var OUT_H = 218;      // Matches .flag-canvas (116% x 136%) around upright 3:2 .flag-fabric-wrap
  var GL_W = 348;
  var GL_H = 272;       // 1.25x supersampled single shared offscreen WebGL1 canvas

  var CLOTH_W = 1.0;
  var CLOTH_H = 2 / 3;  // Exact 3:2 ceremonial flag ratio
  var VIEW_X_MIN = -0.06;
  var VIEW_X_SPAN = 1.16;
  var VIEW_Y_MIN = -0.18 * CLOTH_H;
  var VIEW_Y_SPAN = 1.36 * CLOTH_H;

  // Offscreen scratch canvas for bilinear bokeh fallback when ctx.filter is unsupported
  var dofScratchCanvas = document.createElement('canvas');
  dofScratchCanvas.width = OUT_W;
  dofScratchCanvas.height = OUT_H;
  var dofScratchCtx = dofScratchCanvas.getContext('2d');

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
    sleeveGrad.addColorStop(0.00, '#4E5D70');
    sleeveGrad.addColorStop(0.35, '#EDF2F8');
    sleeveGrad.addColorStop(0.75, '#95A4B8');
    sleeveGrad.addColorStop(1.00, '#404D5E');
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

  // ==================== SHARED OFFSCREEN WEBGL1 BLUE-HOUR SATIN RENDERER ====================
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

      // Dual-source Blue-Hour Architectural Lighting:
      // 1) Upward 3400K ground floodlight radiating from base of mast
      // 2) Cool cobalt-indigo twilight sky ambient fill + silver-blue Fresnel rim
      var fsSrc = [
        'precision mediump float;',
        'uniform sampler2D uSampler;',
        'uniform float uDim;',
        'varying vec2 vUv;',
        'varying vec3 vNormal;',
        'varying float vZ;',
        'void main() {',
        '  vec4 tex = texture2D(uSampler, vUv);',
        '  vec3 N = normalize(vNormal);',
        '  if (!gl_FrontFacing) N = -N;',
        '  vec3 L_uplight = normalize(vec3(-0.26, 0.68, 0.68));',
        '  vec3 L_sky = normalize(vec3(0.32, -0.78, 0.54));',
        '  vec3 V = normalize(vec3(0.0, -0.08, 0.996));',
        '  vec3 H_up = normalize(L_uplight + V);',
        '  float ndUp = max(dot(N, L_uplight), 0.0);',
        '  float ndSky = max(dot(N, L_sky), 0.0);',
        '  float ndh = max(dot(N, H_up), 0.0);',
        '  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);',
        '  float uplightFalloff = mix(0.76, 1.16, vUv.y) * mix(1.12, 0.88, vUv.x);',
        '  float valleyOcc = clamp(0.84 + vZ * 1.55, 0.60, 1.08);',
        '  float hoistAO = mix(0.84, 1.0, smoothstep(0.0, 0.14, vUv.x));',
        '  vec3 warmFill = vec3(1.00, 0.92, 0.80) * (0.44 + 0.50 * ndUp * uplightFalloff);',
        '  vec3 skyFill = vec3(0.46, 0.64, 0.92) * (0.14 + 0.24 * ndSky);',
        '  float spec = (pow(ndh, 22.0) * 0.20 + pow(ndh, 6.0) * 0.08) * (1.0 - uDim * 0.75);',
        '  vec3 rim = vec3(0.62, 0.78, 0.98) * fresnel * 0.14 * (1.0 - uDim * 0.65);',
        '  vec3 lit = tex.rgb * (warmFill + skyFill) * valleyOcc * hoistAO',
        '           + vec3(1.00, 0.94, 0.84) * spec * valleyOcc',
        '           + rim;',
        '  vec3 twilightTint = vec3(0.07, 0.13, 0.24);',
        '  lit = mix(lit, twilightTint, uDim * 0.72) * (1.0 - uDim * 0.34);',
        '  gl_FragColor = vec4(clamp(lit, 0.0, 1.0), tex.a);',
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
        uDim: gl.getUniformLocation(prog, 'uDim'),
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

  // ==================== 3D VERLET / PBD CLOTH TOPOLOGY & SOLVER ====================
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
        invMass[vi] = (c === 0) ? 0.0 : 1.0;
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

  function stepClothMesh(cloth, dt, tSec, dollyVel, solverIters) {
    var topo = cloth.topo;
    var cols = topo.cols;
    var rows = topo.rows;
    var stride = cols + 1;
    var pos = cloth.pos;
    var prev = cloth.prev;
    var norm = cloth.norm;
    var invMass = topo.invMass;
    var seed = cloth.seed;

    var dtClamped = Math.min(0.032, Math.max(0.006, dt));
    var dt2 = dtClamped * dtClamped;
    var damping = 0.980;
    var gravityY = 0.06;
    var velClamped = Math.max(-2.5, Math.min(2.5, dollyVel || 0));

    computeClothNormals(cloth);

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
        var ph1 = tSec * 1.45 - uFrac * 4.8 + vFrac * 1.2 + seed;
        var ph2 = tSec * 2.25 - uFrac * 7.4 - vFrac * 1.8 + seed * 1.7;
        var wx = 0.72 + 0.16 * Math.sin(ph1 * 0.7) + velClamped * 0.14 * uFrac;
        var wy = 0.025 * Math.sin(ph2 * 0.85) - 0.015;
        var wz = 0.24 * Math.sin(ph1) + 0.14 * Math.cos(ph2) + velClamped * 0.20 * uFrac;

        var relVx = wx - vx / dtClamped;
        var relVy = wy - vy / dtClamped;
        var relVz = wz - vz / dtClamped;

        var nx = norm[o];
        var ny = norm[o + 1];
        var nz = norm[o + 2];
        var dotN = relVx * nx + relVy * ny + relVz * nz;
        var aero = 0.38 * uFrac;

        var ax = nx * dotN * aero + 0.42 * uFrac + velClamped * 0.09 * uFrac;
        var ay = gravityY + ny * dotN * aero;
        var az = nz * dotN * aero + 0.14 * uFrac * Math.sin(tSec * 1.35 - uFrac * 5.2 + seed);

        pos[o] = x + vx + ax * dt2;
        pos[o + 1] = y + vy + ay * dt2;
        pos[o + 2] = z + vz + az * dt2;
      }
    }

    var cCount = topo.cCount;
    var cA = topo.cA;
    var cB = topo.cB;
    var cRest = topo.cRest;
    var cStiff = topo.cStiff;
    var iters = solverIters || 4;

    for (var it = 0; it < iters; it++) {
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

  function blitWithOpticalBokeh(dstCtx, dpr, srcCanvas, srcW, srcH, blurPx) {
    dstCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dstCtx.globalCompositeOperation = 'source-over';
    dstCtx.globalAlpha = 1;
    dstCtx.clearRect(0, 0, OUT_W, OUT_H);

    if (blurPx <= 0.05) {
      if (typeof dstCtx.filter === 'string') dstCtx.filter = 'none';
      dstCtx.drawImage(srcCanvas, 0, 0, srcW, srcH, 0, 0, OUT_W, OUT_H);
      return;
    }

    if (typeof dstCtx.filter === 'string') {
      dstCtx.filter = 'blur(' + blurPx.toFixed(1) + 'px)';
      dstCtx.drawImage(srcCanvas, 0, 0, srcW, srcH, 0, 0, OUT_W, OUT_H);
      dstCtx.filter = 'none';
    } else {
      // Hardware-bilinear downscale/upscale fallback
      var scale = Math.max(0.24, 1 / (1 + blurPx * 0.42));
      var dw = Math.max(24, Math.round(OUT_W * scale));
      var dh = Math.max(18, Math.round(OUT_H * scale));
      dofScratchCtx.clearRect(0, 0, OUT_W, OUT_H);
      dofScratchCtx.drawImage(srcCanvas, 0, 0, srcW, srcH, 0, 0, dw, dh);
      dstCtx.drawImage(dofScratchCanvas, 0, 0, dw, dh, 0, 0, OUT_W, OUT_H);
    }
  }

  function renderFlagMeshWebGL(flagObj, cloth, dimVal, blurPx) {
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
    gl.uniform1f(sgl.uDim, dimVal);

    gl.drawElements(gl.TRIANGLES, topo.indices.length, gl.UNSIGNED_SHORT, 0);

    blitWithOpticalBokeh(flagObj.ctx, flagObj.dpr, sgl.canvas, GL_W, GL_H, blurPx);
    return true;
  }

  function renderFlagMesh2DFallback(flagObj, cloth, dimVal, blurPx) {
    if (!flagObj.texCanvas) return;
    var topo = cloth.topo;
    var cols = topo.cols;
    var rows = topo.rows;
    var stride = cols + 1;
    var pos = cloth.pos;
    var norm = cloth.norm;
    var src = flagObj.texCanvas;

    dofScratchCtx.setTransform(1, 0, 0, 1, 0, 0);
    dofScratchCtx.globalCompositeOperation = 'source-over';
    dofScratchCtx.globalAlpha = 1;
    dofScratchCtx.clearRect(0, 0, OUT_W, OUT_H);

    function proj2D(idx) {
      var o = idx * 3;
      var z = pos[o + 2];
      var persp = 1.0 / Math.max(0.45, 1.0 - z * 0.24);
      var px = pos[o] * persp;
      var py = 0.3333333 + (pos[o + 1] - 0.3333333) * persp;
      return {
        x: ((px - VIEW_X_MIN) / VIEW_X_SPAN) * OUT_W,
        y: ((py - VIEW_Y_MIN) / VIEW_Y_SPAN) * OUT_H
      };
    }

    var sw = FLAG_TEX_W / cols;
    var sh = FLAG_TEX_H / rows;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var i0 = r * stride + c;
        var p0 = proj2D(i0);
        var p1 = proj2D(i0 + 1);
        var p2 = proj2D(i0 + stride);
        var p3 = proj2D(i0 + stride + 1);

        var minX = Math.min(p0.x, p1.x, p2.x, p3.x);
        var minY = Math.min(p0.y, p1.y, p2.y, p3.y);
        var maxX = Math.max(p0.x, p1.x, p2.x, p3.x);
        var maxY = Math.max(p0.y, p1.y, p2.y, p3.y);
        dofScratchCtx.drawImage(src, c * sw, r * sh, sw, sh, minX, minY, Math.max(1, maxX - minX + 0.6), Math.max(1, maxY - minY + 0.6));

        var nz = norm[i0 * 3 + 2];
        var ny = norm[i0 * 3 + 1];
        var shade = ny * 0.45 + nz * 0.55;
        if (shade < 0.35) {
          dofScratchCtx.fillStyle = 'rgba(6, 14, 28, ' + Math.min(0.40, (0.35 - shade) * 0.60).toFixed(2) + ')';
          dofScratchCtx.fillRect(minX, minY, Math.max(1, maxX - minX + 0.6), Math.max(1, maxY - minY + 0.6));
        }
      }
    }

    if (dimVal > 0) {
      dofScratchCtx.globalCompositeOperation = 'source-atop';
      dofScratchCtx.fillStyle = 'rgba(12, 24, 46, ' + dimVal.toFixed(3) + ')';
      dofScratchCtx.fillRect(0, 0, OUT_W, OUT_H);
      dofScratchCtx.globalCompositeOperation = 'source-over';
    }

    blitWithOpticalBokeh(flagObj.ctx, flagObj.dpr, dofScratchCanvas, OUT_W, OUT_H, blurPx);
  }

  function drawFlag(flagObj, tSec, focalDist, staticReduced, dt, dollyVel, solverIters) {
    if (!flagObj.ready || !flagObj.cloth) return;
    if (!staticReduced && dt > 0) {
      stepClothMesh(flagObj.cloth, dt, tSec, dollyVel || 0, solverIters || 4);
    }

    var tier = getTierForFocalDist(focalDist);
    var dimVal = getTwilightAttenuation(focalDist);
    var blurPx = FLAG_BOKEH_PX[tier];

    if (!renderFlagMeshWebGL(flagObj, flagObj.cloth, dimVal, blurPx)) {
      renderFlagMesh2DFallback(flagObj, flagObj.cloth, dimVal, blurPx);
    }

    flagObj.lastTier = tier;
    flagObj.drawnOnce = true;
  }

  // ==================== FALLBACK SCOPED CSS GUARANTEE ====================
  function ensureStageStyles() {
    if (document.getElementById('sdf-hall-stage-fallback-css')) return;
    var st = document.createElement('style');
    st.id = 'sdf-hall-stage-fallback-css';
    st.textContent = [
      '.flagpole-assembly{position:absolute;left:0;top:0;width:0;height:470px;overflow:visible;will-change:transform,opacity;cursor:pointer;}',
      '.pole-hardware-group{position:absolute;inset:0;pointer-events:none;}',
      '.pole-canvas{position:absolute;display:block;pointer-events:auto;z-index:6;}',
      '.flag-fabric-wrap{position:absolute;left:3px;top:16px;width:140px;height:94px;z-index:7;overflow:visible;pointer-events:auto;}',
      '.flagpole-assembly.is-center .flag-fabric-wrap{filter:drop-shadow(0 14px 24px rgba(2,7,18,0.56));}',
      '.flag-canvas{position:absolute;left:-6%;top:-18%;width:116%;height:136%;display:block;pointer-events:none;}'
    ].join('\n');
    document.head.appendChild(st);
  }

  // ==================== BUILD 19 AVENUE FLAGPOLES ====================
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
          cachedFocalDist: 0,
          cachedVisible: true
        };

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
          drawFlag(flagObj, prefersReducedMotion ? 0 : performance.now() / 1000, refs.cachedFocalDist || 0, prefersReducedMotion, 0, 0, 4);
        }

        img.onload = initFlagTextures;
        img.src = resolveFlagImageSrc(country.code);
        if (img.complete && img.naturalWidth > 0) {
          initFlagTextures();
        }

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
      // Driven externally via setIntroProgress(p)
    } else if (introSweep.active) {
      var elapsed = ts - introSweep.startTime;
      var p = Math.max(0, Math.min(1, elapsed / introSweep.duration));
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
        currentPos += diff * (isDragging ? 0.28 : 0.11);
      } else if (!isDragging && currentPos !== targetPos) {
        currentPos = targetPos;
      }
    }

    var dims = getStageDimensions();
    var sw = dims.sw;
    var sh = dims.sh;
    var dollyVel = isNaN(prevPosForPhysics) ? 0 : (currentPos - prevPosForPhysics) / dt;
    prevPosForPhysics = currentPos;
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
      isNaN(lastLayoutPos) ||
      Math.abs(currentPos - lastLayoutPos) > 0.00005 ||
      sw !== lastLayoutSw ||
      sh !== lastLayoutSh;

    if (layoutChanged && (canRenderActive || !initialPrepaintDone)) {
      lastLayoutPos = currentPos;
      lastLayoutSw = sw;
      lastLayoutSh = sh;

      syncPhotoParallax(currentPos, sw);
      renderPlazaScene(currentPos, sw, sh);

      var cam = getCamParams(sw, sh);
      var pFocus = projectAvenue(0, 0, 0, sw, sh, cam);
      var zcFocus = pFocus.zc;

      for (var idx = 0; idx < total; idx++) {
        var ref = poleRefs[idx];
        if (!ref) continue;
        var el = ref.el;

        // Periodic straight-avenue boulevard offset d in [-total/2, +total/2]
        var d = idx - currentPos;
        d = ((d % total) + total + total / 2) % total - total / 2;

        // Smooth frustum edge visibility & opacity fade (zero overlap with bottom-left cinema title)
        var edgeOpacity = 1;
        if (d < -1.45) {
          edgeOpacity = Math.max(0, 1 - (-1.45 - d) / 0.68);
        } else if (d > 6.6) {
          edgeOpacity = Math.max(0, 1 - (d - 6.6) / 1.9);
        }

        if (edgeOpacity <= 0.01) {
          ref.cachedVisible = false;
          el.style.visibility = 'hidden';
          el.style.opacity = '0';
          continue;
        }

        var sMeters = d * S_pole;
        var pBase = projectAvenue(sMeters, 0, 0, sw, sh, cam);
        var pTop = projectAvenue(sMeters, H_pole, 0, sw, sh, cam);

        if (!pBase.inFront || pBase.sx < -260 || pBase.sx > sw + 220) {
          ref.cachedVisible = false;
          el.style.visibility = 'hidden';
          el.style.opacity = '0';
          continue;
        }

        ref.cachedVisible = true;
        var focalDist = Math.abs(pBase.zc - zcFocus);
        ref.cachedFocalDist = focalDist;

        var polePxH = Math.max(40, pBase.sy - pTop.sy);

        el.style.visibility = 'visible';
        el.style.opacity = edgeOpacity.toFixed(3);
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

        var poleTier = getTierForFocalDist(focalDist);
        if (poleTier !== ref.lastPoleTier) {
          ref.poleCtx.clearRect(0, 0, POLE_SPRITE_W, POLE_SPRITE_H);
          ref.poleCtx.drawImage(POLE_MASTER_TIERS[poleTier], 0, 0);
          ref.lastPoleTier = poleTier;
        }

        var sSprite = polePxH / POLE_LEN;
        // Uniform ceremonial diagonal orientation along the straight boulevard
        var foreshorten = 0.94;
        var flagCssW = W_flag * pTop.scale * foreshorten;
        var flagCssH = H_flag * pTop.scale;
        var flagLeft = 6.8 * (spriteCssW / POLE_SPRITE_W);
        var flagTop = (48 - POLE_TOP_Y) * sSprite - flagCssH * 0.06;

        ref.flagWrap.style.left = flagLeft.toFixed(1) + 'px';
        ref.flagWrap.style.top = flagTop.toFixed(1) + 'px';
        ref.flagWrap.style.width = flagCssW.toFixed(1) + 'px';
        ref.flagWrap.style.height = flagCssH.toFixed(1) + 'px';

        if (Math.abs(d) < 0.14) {
          el.classList.add('is-center');
        } else {
          el.classList.remove('is-center');
        }
      }
    }

    // Distance-tiered 3D Verlet cloth simulation & WebGL1 optical-bokeh rendering
    if (shouldDrawCanvases) {
      var isCompact = sw < 768;
      for (var fIdx = 0; fIdx < total; fIdx++) {
        var flagObj = flagRenderers[fIdx];
        var refObj = poleRefs[fIdx];
        if (!flagObj || !flagObj.ready) continue;
        if (refObj && !refObj.cachedVisible && flagObj.drawnOnce) continue;

        var focalDistNow = refObj ? refObj.cachedFocalDist : 0;
        var neededTier = getTierForFocalDist(focalDistNow);
        var tierChanged = neededTier !== flagObj.lastTier;

        if (prefersReducedMotion || !canRenderActive) {
          if (!flagObj.drawnOnce || tierChanged) {
            drawFlag(flagObj, 0, focalDistNow, true, 0, 0, 3);
          }
        } else {
          var stepStride = neededTier === 0 ? 1 : (neededTier === 1 ? 1 : (neededTier === 2 ? 2 : 4));
          if (!flagObj.drawnOnce || tierChanged || (frameCount + fIdx) % stepStride === 0) {
            var effDt = Math.min(0.032, dt * stepStride);
            var iters = (!isCompact && neededTier <= 1) ? 4 : 3;
            drawFlag(flagObj, nowSec, focalDistNow, false, effDt, dollyVel, iters);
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
      '.delegation-chamber.is-folio-open',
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

    // 1. Pointer / Touch Horizontal Dolly Drag along Flag Avenue
    dragSurface.addEventListener('pointerdown', function (e) {
      if (!chamberOpen) return;
      if (e.button !== undefined && e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('button, a, input, textarea, select, .chamber-topbar, .chamber-cinema-strip, .chamber-dossier-folio, .chamber-folio-backdrop')) {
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

    // 2. Horizontal Wheel / Trackpad Dolly along Flag Avenue
    var wheelLock = false;
    dragSurface.addEventListener('wheel', function (e) {
      if (!chamberOpen || isOverlayOrFormBlocking()) return;
      var primaryDelta = Math.abs(e.deltaX) >= Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(primaryDelta) > 10) {
        e.preventDefault();
        if (wheelLock) return;
        cancelIntroSweep(true);
        targetPos = Math.round(targetPos) + (primaryDelta > 0 ? 1 : -1);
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

    // 4. Debounced Resize Handler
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
            drawFlag(flagRenderers[i], tSec, poleRefs[i] ? poleRefs[i].cachedFocalDist : 0, prefersReducedMotion, 0, 0, 3);
          }
        }
      }, 120);
    });

    // 5. Reduced Motion Preference Live Listener
    if (reducedMotionQuery && typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', function (ev) {
        prefersReducedMotion = !!ev.matches;
        plazaDirty = true;
        lastLayoutSw = 0;
        for (var i = 0; i < flagRenderers.length; i++) {
          if (flagRenderers[i].ready) {
            drawFlag(flagRenderers[i], 0, poleRefs[i] ? poleRefs[i].cachedFocalDist : 0, prefersReducedMotion, 0, 0, 3);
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
    photoLayerEl = document.getElementById('chamberPhotoLayer');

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
        currentPos = dest + 1.25;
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
    S_pole: S_pole,
    AVE_ANGLE: AVE_ANGLE,
    H_pole: H_pole,
    W_flag: W_flag,
    H_flag: H_flag,
    getCamAngle: getCamAngle,
    getCamParams: getCamParams,
    project: project,
    projectAvenue: projectAvenue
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
