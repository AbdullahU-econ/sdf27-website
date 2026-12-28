/**
 * SDF '27: flags on a round stand that turns. Used twice on index.html with the same code:
 *  - flag chamber: .chamber-photo (city), #plazaCanvas (terrace and stand), #flagRingViewport (flags)
 *  - home page:    #homeStand; turns with the scroll or by hand, a press on a flag opens the chamber
 *
 * - No ES modules, no getImageData() / toDataURL(): works from file:///
 * - Unselected flags are dimmed in the shader, never blurred
 * - Only one stand is drawn at a time, and only while it is on screen; both share cloth and textures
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

  var reducedMotionQuery = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };
  var prefersReducedMotion = !!reducedMotionQuery.matches;

  /* Lengths are in flag lengths. RING: poles; CAM: viewer to the front pole; EYE: eye level in pole heights */
  var RING = 2.4;
  var CAM = 7.5;
  var EYE = 0.55;
  var RIM = RING + 0.42;       // Upper step of the stand
  var RIM_LOW = RING + 0.75;   // Lower step
  var HUB = 0.95;              // Still middle part with the lily
  var STEP_H = 0.085;
  var FRONT = Math.asin(0.5 / RING); // Turned a little, so that the lily shows between two poles
  var LILY = 'M50 3C55 17 66 27 66 45C66 60 58 68 56 80H44C42 68 34 60 34 45C34 27 45 17 50 3ZM60 80C61 66 68 62 70 48C72 34 84 26 93 34C102 42 98 58 86 60C79 61 75 56 77 51C81 54 87 52 87 46C87 40 80 40 79 47C77 62 70 67 67 80ZM40 80C39 66 32 62 30 48C28 34 16 26 7 34C-2 42 2 58 14 60C21 61 25 56 23 51C19 54 13 52 13 46C13 40 20 40 21 47C23 62 30 67 33 80ZM27 84H73V91H27ZM44 95H56C56 104 54 111 50 119C46 111 44 104 44 95ZM60 95H69C70 103 76 107 85 104C78 114 61 112 60 95ZM40 95H31C30 103 24 107 15 104C22 114 39 112 40 95Z';

  /* ad = places from the selected flag. Constant from 3 on, matching getTierIndexForAd */
  function getFlagDim(ad) {
    var near = Math.min(1, ad);
    near = near * near * (3 - 2 * near);
    var far = Math.max(0, Math.min(1, (ad - 1) / 2));
    return 0.18 * near + 0.27 * far;
  }

  // ==================== LIGHT SPRITES ====================
  function createGlowSprite() {
    var c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    var cctx = c.getContext('2d');
    var g = cctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255, 226, 170, 0.95)');
    g.addColorStop(0.25, 'rgba(250, 205, 136, 0.45)');
    g.addColorStop(0.6, 'rgba(226, 170, 98, 0.12)');
    g.addColorStop(1, 'rgba(226, 170, 98, 0)');
    cctx.fillStyle = g;
    cctx.fillRect(0, 0, 128, 128);
    return c;
  }

  /* Light of a floor lamp shining up along the pole */
  function createBeamSprite() {
    var c = document.createElement('canvas');
    c.width = 128;
    c.height = 256;
    var cctx = c.getContext('2d');
    for (var x = 0; x < 128; x++) {
      var across = Math.pow(Math.cos((x - 63.5) / 64 * Math.PI / 2), 2.4);
      cctx.fillStyle = 'rgba(255, 222, 165, ' + (across * 0.5).toFixed(3) + ')';
      cctx.fillRect(x, 0, 1, 256);
    }
    var fade = cctx.createLinearGradient(0, 0, 0, 256);
    fade.addColorStop(0, 'rgba(0, 0, 0, 0)');
    fade.addColorStop(1, 'rgba(0, 0, 0, 1)');
    cctx.globalCompositeOperation = 'destination-in';
    cctx.fillStyle = fade;
    cctx.fillRect(0, 0, 128, 256);
    return c;
  }

  var glowSprite = createGlowSprite();
  var beamSprite = createBeamSprite();

  function fillEllipse(ctx, x, y, rx, ry, fill) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, TWO_PI);
    ctx.fillStyle = fill;
    ctx.fill();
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
  // 4 pre-baked darkening tiers (96 x 920) rendered ONCE at startup
  var POLE_SPRITE_W = 96;
  var POLE_SPRITE_H = 920;
  var POLE_CX = 48;
  var POLE_TOP_Y = 6;
  var POLE_BASE_Y = 908;
  var POLE_LEN = POLE_BASE_Y - POLE_TOP_Y; // 902

  var POLE_TIER_DIM = [0, 0.14, 0.28, 0.42];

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
    /* Brass instead of aluminium: keep the light and shade, change only the colour */
    var shape = document.createElement('canvas');
    shape.width = POLE_SPRITE_W;
    shape.height = POLE_SPRITE_H;
    shape.getContext('2d').drawImage(sharp, 0, 0);
    var brass = sharp.getContext('2d');
    brass.globalCompositeOperation = 'color';
    brass.fillStyle = '#C9A566';
    brass.fillRect(0, 0, POLE_SPRITE_W, POLE_SPRITE_H);
    brass.globalCompositeOperation = 'multiply';
    brass.fillStyle = '#E3D2B0';
    brass.fillRect(0, 0, POLE_SPRITE_W, POLE_SPRITE_H);
    brass.globalCompositeOperation = 'destination-in';
    brass.drawImage(shape, 0, 0);
    var tiers = [];
    for (var i = 0; i < POLE_TIER_DIM.length; i++) {
      if (i === 0) {
        tiers.push(sharp);
      } else {
        var tc = document.createElement('canvas');
        tc.width = POLE_SPRITE_W;
        tc.height = POLE_SPRITE_H;
        var tctx = tc.getContext('2d');
        tctx.drawImage(sharp, 0, 0);
        tctx.globalCompositeOperation = 'source-atop';
        tctx.fillStyle = 'rgba(8, 16, 30, ' + POLE_TIER_DIM[i] + ')';
        tctx.fillRect(0, 0, POLE_SPRITE_W, POLE_SPRITE_H);
        tiers.push(tc);
      }
    }
    return tiers;
  }

  var POLE_MASTER_TIERS = createPoleMasterTiers();

  // ==================== TRUE 3D VERLET / PBD CLOTH ENGINE & SHARED WEBGL1 SATIN SHADER ====================
  var FLAG_TEX_W = 512;
  var FLAG_TEX_H = 256; // Power-of-Two texture for WebGL1 hardware mipmaps (LINEAR_MIPMAP_LINEAR)
  var LARGE = Math.min(window.innerWidth, window.innerHeight) >= 680;
  var FLAG_TEX_SCALE = LARGE ? 2 : 1;
  var OUT_W = LARGE ? 464 : 278;
  var OUT_H = LARGE ? 364 : 218;      // Matches .flag-canvas (116% x 136%) around upright 3:2 .flag-fabric-wrap
  var GL_W = LARGE ? 580 : 348;
  var GL_H = LARGE ? 455 : 272;       // 1.25x supersampled single shared offscreen WebGL1 canvas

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
    base.width = FLAG_TEX_W * FLAG_TEX_SCALE;
    base.height = FLAG_TEX_H * FLAG_TEX_SCALE;
    var bctx = base.getContext('2d');
    bctx.scale(FLAG_TEX_SCALE, FLAG_TEX_SCALE);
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
        'uniform float uDim;',
        'varying vec2 vUv;',
        'varying vec3 vNormal;',
        'varying float vZ;',
        'void main() {',
        '  vec4 tex = texture2D(uSampler, vUv);',
        '  vec3 N = normalize(vNormal);',
        '  if (!gl_FrontFacing) N = -N;',
        '  vec3 L_key = normalize(vec3(-0.22, -0.72, 0.66));',
        '  vec3 L_fill = normalize(vec3(0.52, 0.24, 0.82));',
        '  vec3 V = normalize(vec3(0.0, -0.10, 0.995));',
        '  vec3 H = normalize(L_key + V);',
        '  float ndl = max(dot(N, L_key), 0.0);',
        '  float ndf = max(dot(N, L_fill), 0.0);',
        '  float ndh = max(dot(N, H), 0.0);',
        '  float spec = (pow(ndh, 20.0) * 0.22 + pow(ndh, 5.0) * 0.09) * (1.0 - uDim * 0.80);',
        '  float valleyOcc = clamp(0.86 + vZ * 1.45, 0.64, 1.06);',
        '  float hoistAO = mix(0.84, 1.0, smoothstep(0.0, 0.14, vUv.x));',
        '  float lum = (0.56 + 0.44 * ndl + 0.14 * ndf) * valleyOcc * hoistAO;',
        '  vec3 lit = tex.rgb * lum + vec3(1.0, 0.97, 0.91) * spec * valleyOcc;',
        '  float gray = dot(lit, vec3(0.299, 0.587, 0.114));',
        '  lit = mix(lit, vec3(gray), uDim * 0.25) * (1.0 - uDim);',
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

  function renderFlagMeshWebGL(flagObj, cloth, dimVal) {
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

    var ctx = flagObj.ctx;
    var dpr = flagObj.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, OUT_W, OUT_H);

    ctx.drawImage(sgl.canvas, 0, 0, GL_W, GL_H, 0, 0, OUT_W, OUT_H);
    return true;
  }

  // Clean 2D projected-quad fallback if WebGL1 is unavailable
  function renderFlagMesh2DFallback(flagObj, cloth, dimVal) {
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

    var sw = src.width / cols;
    var sh = src.height / rows;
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
          ctx.fillStyle = 'rgba(6, 12, 24, ' + Math.min(0.42, (0.35 - shade) * 0.65).toFixed(2) + ')';
          ctx.fillRect(minX, minY, Math.max(1, maxX - minX + 0.6), Math.max(1, maxY - minY + 0.6));
        }
      }
    }

    if (dimVal > 0) {
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = 'rgba(0, 0, 0, ' + dimVal.toFixed(3) + ')';
      ctx.fillRect(0, 0, OUT_W, OUT_H);
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  function drawFlag(flagObj, tSec, ad, staticReduced, dt, camAngVel, solverIters) {
    if (!flagObj.ready || !flagObj.cloth) return;
    if (!staticReduced && dt > 0) {
      stepClothMesh(flagObj.cloth, dt, tSec, camAngVel || 0, solverIters || 4);
    }

    var dimVal = getFlagDim(ad);
    if (!renderFlagMeshWebGL(flagObj, flagObj.cloth, dimVal)) {
      renderFlagMesh2DFallback(flagObj, flagObj.cloth, dimVal);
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

  // ==================== SHARED FLAGS: picture, texture and cloth per country ====================
  var flagAssets = {};

  function getFlagAsset(country, idx) {
    var asset = flagAssets[country.code];
    if (asset) return asset;
    var seed = idx * 1.43 + ((idx * 37) % 11) * 0.31;
    asset = flagAssets[country.code] = {
      cloth: createClothInstance(seed, window.innerWidth < 768),
      texCanvas: null,
      glTex: null,
      ready: false
    };
    var img = new Image();
    img.onload = function () {
      asset.texCanvas = composeFlagTextureCanvas(img);
      asset.glTex = createWebGLFlagTexture(asset.texCanvas);
      asset.ready = true;
      if (chamber) chamber.wake();
      if (home) home.wake();
    };
    img.src = resolveFlagImageSrc(country.code);
    return asset;
  }

  function isOverlayOrFormBlocking() {
    var active = document.activeElement;
    return !!((active && (/^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName) || active.isContentEditable)) ||
      document.querySelector('.fihrist-overlay.is-open, [data-overlay-open="true"]'));
  }

  // ==================== ONE ROUND STAND ====================
  /* opts: canvas, viewport, home (bool), onChange(country, index), onPress(country, index, isSelected) */
  function createStage(opts) {
    var canvas = opts.canvas;
    var ctx = canvas.getContext('2d');
    var viewport = opts.viewport;
    var countries = getCountries();
    var total = countries.length;
    var flags = [];
    var lilyEl = null;

    var running = false;
    var rafId = 0;
    var frameCount = 0;
    var lastFrameMs = 0;
    var currentPos = 0;
    var targetPos = 0;
    var lastPos = NaN;
    var activeIdx = -1;
    var dirty = true;
    var layout = null;
    var drag = null;       // { id, x, y, pos, moved, lastX, lastT, speed }
    var justDragged = false;

    function normalize(n) {
      return ((n % total) + total) % total;
    }

    function offsetFromCurrent(idx) {
      return normalize(idx - currentPos + total / 2) - total / 2;
    }

    /* Flags near the front get more room than those at the back */
    function angleAt(d) {
      var a = d * TWO_PI / total;
      return a + 0.35 * Math.sin(a) - FRONT;
    }

    // ---- Layout ----
    var dockEl = null;
    var photoEl = null;
    var panelShift = -1;   // 1 = country panel open (the stage uses the area it leaves free), 0 = minimised
    var panelFreeW = 0;

    function updatePanelShift() {
      if (!dockEl) dockEl = document.querySelector('.chamber-dossier-dock');
      var open = !!dockEl && !document.getElementById('delegationChamber').classList.contains('is-dossier-collapsed');
      if (open) panelFreeW = dockEl.offsetLeft;
      var target = open ? 1 : 0;
      if (panelShift === target) return;
      if (panelShift < 0 || prefersReducedMotion || Math.abs(target - panelShift) < 0.002) panelShift = target;
      else panelShift += (target - panelShift) * 0.12;
      dirty = true;
    }

    function computeLayout(sw, sh) {
      var small = sw < 680;
      var areaW = sw;
      var top = small ? 86 : 118;
      var edgeY = sh;
      var share = small ? 0.3 : 0.145;
      if (opts.home) {
        top = 12;
        edgeY = sh - 14;
      } else {
        if (!small) areaW = sw + (panelFreeW - sw) * panelShift;
        /* Phones: the panel is a bottom sheet, the stage ends above it */
        else if (dockEl) edgeY = sh - 80 + (dockEl.offsetTop - sh + 80) * panelShift;
        edgeY -= small ? (sh > 700 ? 64 : 10) : 96;
        if (!small) {
          share += 0.055 * panelShift;
          top += 44 * (1 - panelShift);   // Clear of the minimised panel
        }
      }
      var room = edgeY - top - (opts.home ? 0 : small ? 8 : 22);
      /* Height taken by the pole, the front of the stand below it and its two steps */
      var drop = EYE * (RIM_LOW - RING) / (CAM - RIM_LOW + RING);
      var flagLen = Math.min(areaW * share, room / (1 / 0.6 * (1 + drop) + 2.4 * STEP_H));
      var poleH = Math.min((room - 2.4 * STEP_H * flagLen) / (1 + drop), flagLen * (small ? 2.3 : 2.5));
      var baseY = edgeY - (opts.home ? 0 : small ? 8 : 22) - drop * poleH - 2.4 * STEP_H * flagLen;
      return {
        x: areaW / 2 - 0.12 * flagLen,
        areaW: areaW,
        flagLen: flagLen,
        poleH: poleH,
        baseY: baseY,
        edgeY: edgeY,
        horizonY: baseY - poleH * EYE
      };
    }

    /* angle and radius on the stand (radius in flag lengths), h pixels above it */
    function project(angle, radius, h) {
      var L = layout;
      var z = RING - radius * Math.cos(angle);
      var scale = CAM / Math.max(0.5, CAM + z);
      return {
        x: L.x + radius * Math.sin(angle) * L.flagLen * scale,
        y: L.horizonY + (L.baseY - L.horizonY - h) * scale,
        scale: scale,
        z: z
      };
    }

    /* assets/sarajevo-evening.jpg: size, eye level, middle of the city hall */
    function placePhoto(sw) {
      if (!photoEl) photoEl = document.querySelector('.chamber-photo');
      var L = layout;
      var scale = Math.max(sw / 1710, L.horizonY / 672, sw < 680 ? 0.5 : 0.8);
      var left = Math.min(0, Math.max(sw - 1710 * scale, L.areaW * 0.5 - 490 * scale));
      photoEl.style.backgroundSize = (1710 * scale).toFixed(1) + 'px auto';
      photoEl.style.backgroundPosition = left.toFixed(1) + 'px ' + (L.horizonY - 672 * scale).toFixed(1) + 'px';
    }

    // ---- Drawing the stand ----
    function traceArc(radius, h, from, to, move) {
      var steps = Math.max(2, Math.ceil(Math.abs(to - from) / 0.06));
      for (var i = 0; i <= steps; i++) {
        var p = project(from + (to - from) * i / steps, radius, h);
        if (i || !move) ctx.lineTo(p.x, p.y);
        else ctx.moveTo(p.x, p.y);
      }
    }

    function disc(radius, h, fill, stroke, width) {
      ctx.beginPath();
      traceArc(radius, h, 0, TWO_PI, true);
      ctx.closePath();
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width || 1;
        ctx.stroke();
      }
    }

    /* Side of a round step: the space between its two outlines */
    function drum(radius, h0, h1, fill) {
      var wide = Math.acos(Math.min(1, radius / (CAM + RING)));  // Where the outline is widest
      ctx.beginPath();
      traceArc(radius, h1, -wide, wide, true);
      traceArc(radius, h0, wide, -wide, false);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }

    function sideShade(radius) {
      var half = radius * layout.flagLen;
      var g = ctx.createLinearGradient(layout.x - half, 0, layout.x + half, 0);
      g.addColorStop(0, '#0E1A2E');
      g.addColorStop(0.4, '#2F4465');
      g.addColorStop(0.6, '#293D5D');
      g.addColorStop(1, '#0C1728');
      return g;
    }

    /* Terrace floor and parapet of the flag chamber */
    function renderTerrace(sw) {
      var L = layout;
      var wallScale = CAM / (CAM + RING * 2 + 1.4);
      var wallY = L.horizonY + (L.baseY - L.horizonY) * wallScale + STEP_H * 2 * L.flagLen * wallScale;
      var wallH = L.poleH * 0.1 * wallScale;
      var g = ctx.createLinearGradient(0, wallY, 0, L.edgeY);
      g.addColorStop(0, '#141F33');
      g.addColorStop(1, '#263650');
      ctx.fillStyle = g;
      ctx.fillRect(0, wallY, sw, L.edgeY - wallY);
      ctx.fillStyle = '#3B4250';
      ctx.fillRect(0, wallY - wallH, sw, wallH);
      ctx.fillStyle = '#10192A';
      ctx.fillRect(0, wallY - wallH * 0.12, sw, wallH * 0.12);
      ctx.fillStyle = '#727784';
      ctx.fillRect(0, wallY - wallH, sw, wallH * 0.14);
      ctx.fillStyle = '#C9AE78';
      ctx.fillRect(0, wallY - wallH - 1.5, sw, 1.5);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.5;
      var gap = L.flagLen * 0.8;
      var r = L.flagLen * 0.24;
      for (var x = ((L.x % gap) + gap) % gap - gap; x < sw + gap; x += gap) {
        ctx.drawImage(glowSprite, x - r, wallY - wallH * 0.5 - r * 0.7, r * 2, r * 1.4);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    function renderScene(sw, sh) {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      var w = Math.round(sw * dpr);
      var h = Math.round(sh * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      var L = layout;
      var step = STEP_H * L.flagLen;
      var i, d, a, p;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, sw, sh);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, sw, opts.home ? sh : L.edgeY);
      ctx.clip();
      if (!opts.home) renderTerrace(sw);

      disc(RIM_LOW + 0.12, -2 * step, 'rgba(4, 9, 18, 0.45)');
      disc(RIM_LOW, -step, '#22334F');
      drum(RIM_LOW, -2 * step, -step, sideShade(RIM_LOW));
      disc(RIM_LOW, -step, null, 'rgba(180, 192, 208, 0.35)', 1);
      disc(RIM + 0.05, -step, 'rgba(4, 9, 18, 0.4)');
      drum(RIM, -step, 0, sideShade(RIM));

      var top = ctx.createLinearGradient(0, project(Math.PI, RIM, 0).y, 0, project(0, RIM, 0).y);
      top.addColorStop(0, '#1A2943');
      top.addColorStop(1, '#3A5072');
      disc(RIM, 0, top, '#C9AE78', 1.6);

      /* One field per flag; the selected one is lit */
      ctx.lineWidth = 1;
      for (i = 0; i < total; i++) {
        d = offsetFromCurrent(i);
        a = angleAt(d - 0.5);
        var lit = Math.max(0, 1 - Math.abs(d));
        if (lit > 0) {
          ctx.globalAlpha = lit * lit * (3 - 2 * lit) * 0.5;
          ctx.beginPath();
          traceArc(RIM - 0.08, 0, a, angleAt(d + 0.5), true);
          traceArc(HUB, 0, angleAt(d + 0.5), a, false);
          ctx.closePath();
          ctx.fillStyle = '#C9AE78';
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        ctx.beginPath();
        p = project(a, HUB, 0);
        ctx.moveTo(p.x, p.y);
        p = project(a, RIM - 0.08, 0);
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = 'rgba(10, 20, 36, 0.55)';
        ctx.stroke();
      }
      disc(RIM - 0.08, 0, null, 'rgba(201, 174, 120, 0.45)', 1);

      /* Foot and lamp of every pole, far ones first */
      var order = flags.map(function (_, idx) { return project(angleAt(offsetFromCurrent(idx)), RING, 0); });
      order.sort(function (m, n) { return n.z - m.z; });
      order.forEach(function (foot) {
        var rx = L.flagLen * 0.085 * foot.scale;
        var ry = rx * 0.3;
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.22 + 0.4 * Math.max(0, 1 - foot.z / RING);
        ctx.drawImage(glowSprite, foot.x - rx * 4, foot.y - rx * 1.3, rx * 8, rx * 2.6);
        ctx.globalAlpha *= 0.6;
        ctx.drawImage(beamSprite, foot.x - rx * 1.6, foot.y - L.poleH * foot.scale * 0.5, rx * 3.2, L.poleH * foot.scale * 0.5);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        fillEllipse(ctx, foot.x, foot.y + rx * 0.16, rx, ry, '#6E5227');
        fillEllipse(ctx, foot.x, foot.y, rx, ry, '#C9AE78');
      });

      /* Middle part: does not turn, carries the lily */
      disc(HUB, 0, '#13213A', '#C9AE78', 1.4);
      disc(HUB * 0.5, 0, '#22334F');
      drum(HUB * 0.5, 0, step, sideShade(HUB * 0.5));
      disc(HUB * 0.5, step, '#3A5072', '#C9AE78', 1.2);
      p = project(0, 0, step);
      var glow = L.flagLen * 0.75 * p.scale;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.5;
      ctx.drawImage(glowSprite, p.x - glow, p.y - glow * 1.25, glow * 2, glow * 2);
      ctx.globalAlpha = 1;
      ctx.restore();

      if (!opts.home) {
        /* Front of the terrace and the strip under the flag rail */
        ctx.fillStyle = '#C9AE78';
        ctx.fillRect(0, L.edgeY - 1, sw, 2);
        ctx.fillStyle = '#101E33';
        ctx.fillRect(0, L.edgeY + 1, sw, sh - L.edgeY);
      }
    }

    // ---- Placing the flags and the lily ----
    function placeFlags() {
      var L = layout;
      flags.forEach(function (ref, idx) {
        var d = offsetFromCurrent(idx);
        ref.ad = Math.abs(d);
        var spot = project(angleAt(d), RING, 0);
        var flagW = L.flagLen * spot.scale;
        var poleH = L.poleH * spot.scale;
        ref.onScreen = spot.x + flagW * 1.2 > 0 && spot.x - 40 < viewport.clientWidth;
        ref.el.style.display = ref.onScreen ? '' : 'none';
        if (!ref.onScreen) return;

        ref.el.style.height = poleH.toFixed(1) + 'px';
        ref.el.style.transform = 'translate3d(' + spot.x.toFixed(2) + 'px, ' + (spot.y - poleH).toFixed(2) + 'px, 0)';
        ref.el.style.zIndex = String(Math.round(1000 - spot.z * 100));

        var spriteH = poleH * POLE_SPRITE_H / POLE_LEN;
        var spriteW = Math.max(8, spriteH * POLE_SPRITE_W / POLE_SPRITE_H);
        ref.pole.style.width = spriteW.toFixed(2) + 'px';
        ref.pole.style.height = spriteH.toFixed(2) + 'px';
        ref.pole.style.left = (-spriteW * POLE_CX / POLE_SPRITE_W).toFixed(2) + 'px';
        ref.pole.style.top = (-spriteH * POLE_TOP_Y / POLE_SPRITE_H).toFixed(2) + 'px';
        var tier = getTierIndexForAd(ref.ad);
        if (tier !== ref.poleTier) {
          ref.poleCtx.clearRect(0, 0, POLE_SPRITE_W, POLE_SPRITE_H);
          ref.poleCtx.drawImage(POLE_MASTER_TIERS[tier], 0, 0);
          ref.poleTier = tier;
        }

        ref.wrap.style.left = (6.8 * spriteW / POLE_SPRITE_W).toFixed(1) + 'px';
        ref.wrap.style.top = ((48 - POLE_TOP_Y) * poleH / POLE_LEN - flagW * 0.04).toFixed(1) + 'px';
        ref.wrap.style.width = flagW.toFixed(1) + 'px';
        ref.wrap.style.height = (flagW * 2 / 3).toFixed(1) + 'px';
        ref.el.classList.toggle('is-center', ref.ad < 0.08);
      });

      var mid = project(0, 0, STEP_H * L.flagLen);
      var lilyH = L.flagLen * 0.82 * mid.scale;
      lilyEl.style.height = lilyH.toFixed(1) + 'px';
      lilyEl.style.width = (lilyH * 100 / 122).toFixed(1) + 'px';
      lilyEl.style.transform = 'translate3d(' + (mid.x - lilyH * 50 / 122).toFixed(1) + 'px, ' + (mid.y - lilyH).toFixed(1) + 'px, 0)';
      lilyEl.style.zIndex = String(Math.round(1000 - RING * 100));
    }

    function buildFlags() {
      var gradId = opts.home ? 'lilyGoldHome' : 'lilyGoldChamber';
      viewport.innerHTML = '<svg class="stand-lily" viewBox="0 0 100 122" aria-hidden="true"><defs>' +
        '<linearGradient id="' + gradId + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F0DFB4"></stop>' +
        '<stop offset="0.45" stop-color="#C9AE78"></stop><stop offset="1" stop-color="#806436"></stop></linearGradient></defs>' +
        '<path d="' + LILY + '" fill="url(#' + gradId + ')"></path></svg>';
      lilyEl = viewport.firstChild;

      flags = countries.map(function (country, idx) {
        var el = document.createElement('div');
        el.className = 'flagpole-assembly';
        el.setAttribute('data-country-code', country.code);
        el.innerHTML =
          '<div class="pole-hardware-group"><canvas class="pole-canvas" width="' + POLE_SPRITE_W + '" height="' + POLE_SPRITE_H + '"></canvas></div>' +
          '<div class="flag-fabric-wrap"><canvas class="flag-canvas"></canvas></div>';
        var asset = getFlagAsset(country, idx);
        var pole = el.querySelector('.pole-canvas');
        var flagCanvas = el.querySelector('.flag-canvas');
        var ref = {
          el: el,
          pole: pole,
          poleCtx: pole.getContext('2d'),
          poleTier: -1,
          wrap: el.querySelector('.flag-fabric-wrap'),
          ad: 0,
          onScreen: true,
          /* Passed to drawFlag() */
          canvas: flagCanvas,
          ctx: flagCanvas.getContext('2d'),
          cloth: asset.cloth,
          asset: asset,
          ready: false,
          drawnOnce: false,
          lastTier: -1,
          dpr: 1
        };
        sizeFlagCanvas(ref);

        ref.wrap.addEventListener('pointermove', function (ev) {
          if (drag || prefersReducedMotion) return;
          var rect = ref.wrap.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          injectClothPointerRipple(ref.cloth,
            Math.max(0.06, Math.min(0.98, (ev.clientX - rect.left) / rect.width)),
            Math.max(0, Math.min(1, (ev.clientY - rect.top) / rect.height)),
            ev.movementX || 0, ev.movementY || 0);
        }, { passive: true });

        el.addEventListener('click', function (ev) {
          ev.stopPropagation();
          if (justDragged) return;
          opts.onPress(country, idx, idx === normalize(Math.round(targetPos)));
        });
        viewport.appendChild(el);
        return ref;
      });
    }

    // ---- Loop: runs only while this stand is on screen ----
    function reportChange() {
      var idx = normalize(Math.round(currentPos));
      if (idx === activeIdx) return;
      activeIdx = idx;
      opts.onChange(countries[idx], idx);
    }

    function draw(ts) {
      var dt = Math.min(0.033, Math.max(0.004, lastFrameMs ? (ts - lastFrameMs) / 1000 : 0.016));
      lastFrameMs = ts;
      frameCount++;

      var diff = targetPos - currentPos;
      if (Math.abs(diff) > 0.0004) currentPos += prefersReducedMotion && !drag ? diff : diff * (drag ? 0.28 : 0.105);
      else currentPos = targetPos;

      var sw = Math.max(280, viewport.clientWidth);
      var sh = Math.max(opts.home ? 240 : 420, viewport.clientHeight);
      if (!opts.home) updatePanelShift();
      var turnSpeed = isNaN(lastPos) ? 0 : (currentPos - lastPos) * TWO_PI / total / dt;
      if (dirty || currentPos !== lastPos) {
        layout = computeLayout(sw, sh);
        if (!opts.home) placePhoto(sw);
        renderScene(sw, sh);
        placeFlags();
        dirty = false;
      }
      lastPos = currentPos;

      /* Cloth: every frame in front, every 2nd at the sides, every 4th at the back */
      flags.forEach(function (ref, idx) {
        if (!ref.ready) {
          if (!ref.asset.ready) return;
          ref.texCanvas = ref.asset.texCanvas;
          ref.glTex = ref.asset.glTex;
          ref.ready = true;
        }
        if (!ref.onScreen) return;
        var fresh = !ref.drawnOnce || getTierIndexForAd(ref.ad) !== ref.lastTier;
        if (prefersReducedMotion) {
          if (fresh) drawFlag(ref, 0, ref.ad, true, 0, 0, 3);
          return;
        }
        var stride = ref.ad < 1.65 ? 1 : ref.ad < 3.1 ? 2 : 4;
        if (fresh || (frameCount + idx) % stride === 0) {
          drawFlag(ref, ts / 1000, ref.ad, false, Math.min(0.032, dt * stride), turnSpeed, sw >= 768 && stride === 1 ? 4 : 3);
        }
      });
      reportChange();
    }

    function loop(ts) {
      rafId = 0;
      if (!running) return;
      draw(ts || performance.now());
      rafId = requestAnimationFrame(loop);
    }

    function setRunning(on) {
      if (running === on) return;
      running = on;
      lastFrameMs = 0;
      dirty = true;
      if (on && !rafId) rafId = requestAnimationFrame(loop);
    }

    // ---- Turning by hand ----
    viewport.addEventListener('pointerdown', function (e) {
      if (!running || e.button > 0) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, pos: currentPos, moved: false, lastX: e.clientX, lastT: e.timeStamp, speed: 0 };
      justDragged = false;
      targetPos = currentPos;
    });

    window.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(dx) <= 6) return;
        drag.moved = true;
      }
      var place = layout.flagLen * 0.95;
      var dt = Math.max(1, e.timeStamp - drag.lastT);
      drag.speed = drag.speed * 0.6 - (e.clientX - drag.lastX) / place / dt * 0.4;
      drag.lastX = e.clientX;
      drag.lastT = e.timeStamp;
      targetPos = drag.pos - dx / place;
    });

    function endDrag(e) {
      if (!drag || e.pointerId !== drag.id) return;
      /* Let go while moving: the stand runs on a little */
      var fling = e.type === 'pointerup' && e.timeStamp - drag.lastT < 80 ? drag.speed * 260 : 0;
      targetPos = Math.round(targetPos + Math.max(-4, Math.min(4, fling)));
      justDragged = drag.moved;
      drag = null;
      setTimeout(function () { justDragged = false; }, 45);
    }
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    var resizeTimer = 0;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        flags.forEach(function (ref) {
          sizeFlagCanvas(ref);
          ref.drawnOnce = false;
        });
        dirty = true;
      }, 120);
    });

    buildFlags();
    if (!opts.home) updatePanelShift();

    return {
      countries: countries,
      setRunning: setRunning,
      isRunning: function () { return running; },
      isDragging: function () { return !!drag; },
      /* A picture arrived while the stand is still: paint one frame */
      wake: function () { if (!running && !rafId) rafId = requestAnimationFrame(function (ts) { rafId = 0; draw(ts); if (running) loop(ts); }); },
      turnBy: function (places) { targetPos = Math.round(targetPos) + places; },
      roll: function (amount) { targetPos += amount; },
      settle: function () { targetPos = Math.round(targetPos); },
      setPos: function (pos) { currentPos = targetPos = pos; },
      turnTo: function (idx, immediate) {
        var diff = normalize(idx - Math.round(targetPos) + Math.floor(total / 2)) - Math.floor(total / 2);
        targetPos = Math.round(targetPos) + diff;
        if (immediate || prefersReducedMotion) {
          currentPos = targetPos;
          reportChange();
        }
      },
      glideIn: function () {
        targetPos = Math.round(targetPos);
        if (!prefersReducedMotion) currentPos = targetPos + 1.35;
      },
      getIndex: function () { return normalize(Math.round(targetPos)); }
    };
  }

  // ==================== THE TWO STANDS ====================
  var chamber = null;
  var home = null;
  var homeVisible = false;
  var chamberOpen = false;

  function emit(name, country, index) {
    window.dispatchEvent(new CustomEvent(name, { detail: { index: index, code: country.code, iso2: country.iso2 } }));
  }

  function resolveIndex(code) {
    var list = chamber.countries;
    for (var i = 0; i < list.length; i++) {
      if (list[i].code === code) return i;
    }
    return 0;
  }

  function updateRunning() {
    chamber.setRunning(chamberOpen);
    if (home) home.setRunning(homeVisible && !chamberOpen);
  }

  function initHome(el) {
    home = createStage({
      canvas: el.querySelector('canvas'),
      viewport: el.querySelector('.flag-ring-viewport'),
      home: true,
      onChange: function (country, index) { emit('sdf:homecountry', country, index); },
      onPress: function (country, index) { emit('sdf:open-dossier', country, index); }
    });
    new IntersectionObserver(function (entries) {
      homeVisible = entries[entries.length - 1].isIntersecting;
      updateRunning();
    }, { rootMargin: '80px 0px' }).observe(el);

    /* The page scroll turns the stand; it stops with a flag in front */
    var lastY = window.scrollY;
    var settleTimer = 0;
    window.addEventListener('scroll', function () {
      var dy = window.scrollY - lastY;
      lastY = window.scrollY;
      if (!home.isRunning() || home.isDragging() || prefersReducedMotion) return;
      home.roll(Math.max(-3, Math.min(3, dy / (window.innerHeight * 0.26))));
      clearTimeout(settleTimer);
      settleTimer = setTimeout(function () { if (!home.isDragging()) home.settle(); }, 160);
    }, { passive: true });
  }

  function init() {
    var viewport = document.getElementById('flagRingViewport');
    if (chamber || !viewport) return;
    ensureStageStyles();
    chamber = createStage({
      canvas: document.getElementById('plazaCanvas'),
      viewport: viewport,
      home: false,
      onChange: function (country, index) { emit('sdf:countrychange', country, index); },
      onPress: function (country, index, isSelected) {
        if (isSelected) emit('sdf:open-dossier', country, index);
        else chamber.turnTo(index);
      }
    });
    var homeEl = document.getElementById('homeStand');
    if (homeEl) initHome(homeEl);

    var wheelLock = false;
    viewport.addEventListener('wheel', function (e) {
      var delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (!chamberOpen || Math.abs(delta) <= 8) return;
      e.preventDefault();
      if (wheelLock) return;
      chamber.turnBy(delta > 0 ? 1 : -1);
      wheelLock = true;
      setTimeout(function () { wheelLock = false; }, 165);
    }, { passive: false });

    document.addEventListener('keydown', function (e) {
      if (!chamberOpen || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || isOverlayOrFormBlocking()) return;
      e.preventDefault();
      chamber.turnBy(e.key === 'ArrowLeft' ? -1 : 1);
    });

    if (reducedMotionQuery.addEventListener) {
      reducedMotionQuery.addEventListener('change', function (ev) { prefersReducedMotion = ev.matches; });
    }
  }

  // ==================== PUBLIC API ====================
  window.SDF3DCamera = {
    setChamberActive: function (isOpen, withGlide) {
      if (!chamber) return;
      chamberOpen = !!isOpen;
      if (chamberOpen && withGlide) chamber.glideIn();
      /* Back on the page, the small stand shows the country that was open */
      if (!chamberOpen && home) home.turnTo(chamber.getIndex(), true);
      updateRunning();
    },
    focusCountry: function (code, opts) {
      if (chamber) chamber.turnTo(resolveIndex(code), !!(opts && opts.immediate));
    },
    next: function () { chamber.turnBy(1); },
    prev: function () { chamber.turnBy(-1); },
    turnHome: function (places) { if (home) home.turnBy(places); },
    getHomeCode: function () { return home ? home.countries[home.getIndex()].code : ''; },
    getActiveCode: function () { return chamber ? chamber.countries[chamber.getIndex()].code : 'BIH'; },
    /* Protocol intro (off by default): 0..1 turns the stand to its first flag */
    setIntroProgress: function (p) {
      if (chamber) chamber.setPos(6.5 * Math.pow(1 - Math.max(0, Math.min(1, Number(p) || 0)), 3.2));
    }
  };

  /* The script stands at the end of <body> */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
