(() => {
  "use strict";

  let CATALOG = [];
  let BIKES = [];
  let SITE_BRAND = "APEX SPECS";
  let MAX_STAGE_PLAYLIST = 12;
  let N = 0;

  const BG_STOPS = [
    [0, -0.34],
    [70, -0.26],
    [120, -0.20],
    [200, -0.08],
    [248, 0],
    [300, 0.08],
    [380, 0.21],
    [450, 0.36],
    [530, 0.53],
    [610, 0.66],
    [700, 0.755],
    [810, 0.82]
  ];

  const SIDE_SCALE = 740 / 1240;
  const TEX_W = 2048;
  const TEX_H = 1024;
  const TEX_BIKE_LEFT = 134;
  const TEX_BIKE_W = 1780;
  const TEX_GROUND_Y = 960;
  const TEX_CY = 960 - ((628 - 427) * 1780) / 762;
  const DURATION = 1400;
  const AUTO_WAIT = 2000;
  const FIRST_WAIT = 3000;
  const DEFAULT_TITLE = "APEX SPECS | Hyper-Performance Motorcycle Index";

  const IS_DEV_MODE = (() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("dev") === "1") return true;
      if (params.get("dev") === "0") return false;
      const h = window.location.hostname || "";
      return (
        h === "localhost" ||
        h === "127.0.0.1" ||
        h === "::1" ||
        /^192\.168\.\d+\.\d+$/.test(h) ||
        /^10\.\d+\.\d+\.\d+$/.test(h) ||
        /^172\.(1[6-9]|2\d|3[01])\.\d+\.\d+$/.test(h)
      );
    } catch {
      return false;
    }
  })();

  const BRAND_DEALER_LOCATORS = {
    Ducati: "https://www.ducati.com/us/en/dealers",
    Kawasaki: "https://www.kawasaki.com/en-us/research-tools/dealer-locator",
    BMW: "https://www.bmwmotorcycles.com/en/public-pool/content-pool/dealerlocator.html",
    Aprilia: "https://www.aprilia.com/us_EN/dealer-locator/",
    Yamaha: "https://yamahamotorsports.com/dealers",
    Honda: "https://powersports.honda.com/find-a-dealer",
    Suzuki: "https://suzukicycles.com/dealers",
    KTM: "https://www.ktm.com/en-us/dealer-search.html",
    Triumph: "https://www.triumphmotorcycles.com/dealers/dealer-search",
    "MV Agusta": "https://www.mvagusta.com/dealers",
    "Aston Martin": "https://www.brough-superior-motorcycles.com/en/dealers",
    Bimota: "https://bimota.it/en/dealers/"
  };

  // DOM Elements — View 1
  const hero = document.getElementById("hero-view");
  const dotsEl = hero.querySelector(".dots");
  const wordEl = hero.querySelector(".word");
  const wordSrEl = document.getElementById("hero-word-sr");
  const wordSvgA = hero.querySelector(".word-svg-a");
  const wordSvgB = hero.querySelector(".word-svg-b");
  let canvas = hero.querySelector(".stage");
  const dragEl = hero.querySelector(".drag");
  const navEl = hero.querySelector(".nav");
  const heroBrandEl = document.getElementById("hero-brand");
  const prevBtn = hero.querySelector(".arrow-prev");
  const nextBtn = hero.querySelector(".arrow-next");
  const panelEl = document.getElementById("hero-specs-panel");
  const heroTitleEl = document.getElementById("specs-title");
  const heroYearEl = document.getElementById("hero-year-badge");
  const heroPriceEl = document.getElementById("hero-price-badge");
  const statusEl = document.getElementById("carousel-status");
  const exploreLabelEl = document.getElementById("explore-pill-label");
  const exploreResetBtn = document.getElementById("explore-reset-btn");
  const assetDropPill = document.getElementById("asset-drop-pill");
  const assetDropTrigger = document.getElementById("asset-drop-trigger");
  const assetDropTextEl = document.getElementById("asset-drop-text");
  const assetClearBtn = document.getElementById("asset-clear-btn");
  const assetFileInput = document.getElementById("asset-file-input");
  const dropOverlayEl = document.getElementById("drop-overlay");
  const dropOverlayTitleEl = document.getElementById("drop-overlay-title");
  const menuOpenBtn = document.getElementById("menu-open-btn");
  const drawerBackdrop = document.getElementById("drawer-backdrop");
  const drawerEl = document.getElementById("lineup-drawer");
  const drawerCloseBtn = document.getElementById("drawer-close-btn");
  const drawerCountBadge = document.getElementById("drawer-count-badge");
  const garageSearchEl = document.getElementById("garage-search");
  const garageBrandEl = document.getElementById("garage-brand");
  const garageEngineEl = document.getElementById("garage-engine");
  const garageSortEl = document.getElementById("garage-sort");
  const loadStageBtn = document.getElementById("load-stage-btn");
  const garageCapNoteEl = document.getElementById("garage-cap-note");
  const garageEmptyEl = document.getElementById("garage-empty");
  const garageEmptyResetBtn = document.getElementById("garage-empty-reset-btn");
  const drawerListEl = document.getElementById("drawer-list");

  // DOM Elements — View 2
  const specsView = document.getElementById("specs-view");
  const specsTopbar = document.getElementById("specs-topbar");
  const studioHero = document.getElementById("studio-hero");
  const specsWatermarkEl = document.getElementById("specs-watermark");
  const specsEyebrowEl = document.getElementById("specs-eyebrow");
  const bikeStageEl = document.getElementById("bike-stage");
  const bikeGlideWrapEl = document.getElementById("bike-glide-wrap");
  const specsBikeCanvas = document.getElementById("specs-bike-canvas");
  const hotspotLayer = document.getElementById("hotspot-layer");
  const hotspotLeaderEl = document.getElementById("hotspot-leader");
  const mobileHotspotPills = document.getElementById("mobile-hotspot-pills");
  const calloutCardEl = document.getElementById("callout-card");
  const calloutCloseBtn = document.getElementById("callout-close-btn");
  const calloutEyebrowEl = document.getElementById("callout-eyebrow");
  const calloutTitleEl = document.getElementById("callout-title");
  const calloutListEl = document.getElementById("callout-list");
  const hudPrevBtn = document.getElementById("hud-prev-btn");
  const hudNextBtn = document.getElementById("hud-next-btn");
  const hudCounterEl = document.getElementById("hud-counter");
  const specsTableGroups = document.getElementById("specs-table-groups");
  const verificationFooter = document.getElementById("verification-footer");
  const dynoSvg = document.getElementById("dyno-svg");
  const dynoReadout = document.getElementById("dyno-readout");
  const gaugeSvg = document.getElementById("gauge-svg");
  const aidsChipsEl = document.getElementById("aids-chips");

  // Modals
  const compareDialog = document.getElementById("compare-dialog");
  const compareSelectA = document.getElementById("compare-a");
  const compareSelectB = document.getElementById("compare-b");
  const compareTable = document.getElementById("compare-table");
  const contactDialog = document.getElementById("contact-dialog");
  const contactBikeSelect = document.getElementById("contact-bike");
  const contactPriceSummary = document.getElementById("contact-price-summary");
  const contactDealerLink = document.getElementById("contact-dealer-link");
  const contactOemLink = document.getElementById("contact-oem-link");

  const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const state = {
    pos: 0,
    anim: null,
    queued: 0,
    rafId: 0,
    autoTimer: 0,
    drag: null,
    pointerHeld: false,
    revealed: false,
    geom: null,
    dpr: 1,
    decodedCache: new Map(),
    loadingPromises: new Map(),
    activeWindowSlugs: new Set(),
    lastWindowCenter: null,
    stageLabel: "Featured",
    garagePreset: "featured",
    garageBrand: "all",
    garageEngine: "all",
    garageSearch: "",
    garageSort: "featured",
    renderer: null,
    fittedWords: null,
    lastWordIdxA: -1,
    lastWordIdxB: -1,
    lastPanelIdx: -1,
    panelSwapTimer: 0,
    drawerOpen: false,
    activeView: "hero",
    specsBikeIdx: 0,
    specsColorIdx: 0,
    specsThemeRgb: null,
    specsThemeRaf: 0,
    leaderGlideRaf: 0,
    colorwayTexCache: new Map(),
    specsMode: "studio",
    specsHotspotId: null,
    units: "metric",
    lastDrawerTrigger: null,
    lastModalTrigger: null,
    lastHotspotTrigger: null
  };

  heroBrandEl.innerHTML = `${SITE_BRAND}<sup>®</sup>`;
  document.getElementById("specs-topbar-brand").innerHTML = `${SITE_BRAND}<sup>®</sup>`;

  // =========================================================================
  // UTILITIES: MATH, COLOR & UNITS
  // =========================================================================

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const modN = (i) => ((i % N) + N) % N;

  function hexToRgb(hex) {
    const clean = hex.replace("#", "");
    const n = parseInt(clean, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  let BIKE_RGBS = [];
  let BIKE_ACCENTS = [];

  function shadeOrTint(rgb, amt) {
    if (amt < 0) {
      const k = 1 + amt;
      return [Math.round(rgb[0] * k), Math.round(rgb[1] * k), Math.round(rgb[2] * k)];
    }
    return [
      Math.round(rgb[0] + (255 - rgb[0]) * amt),
      Math.round(rgb[1] + (255 - rgb[1]) * amt),
      Math.round(rgb[2] + (255 - rgb[2]) * amt)
    ];
  }

  function rgbCss(rgb) {
    return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
  }

  function contrastInk(rgb) {
    const lum = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
    return lum > 0.45 ? "#16140a" : "#ffffff";
  }

  // Unit conversions (strict null checks -> "N/A (OEM unlisted)")
  const NA = "N/A (OEM unlisted)";
  const kmhToMph = (kmh) => (kmh * 0.621371).toFixed(1).replace(/\.0$/, "");
  const kmToMi = (km) => Math.round(km * 0.621371);
  const kgToLb = (kg) => (kg * 2.20462).toFixed(1).replace(/\.0$/, "");
  const mmToIn = (mm) => (mm / 25.4).toFixed(1);
  const nmToLbFt = (nm) => (nm * 0.737562).toFixed(1);
  const lToGal = (l) => (l * 0.264172).toFixed(2);
  const l100ToMpg = (l100) => (235.214583 / l100).toFixed(1);
  const ccToCuIn = (cc) => (cc * 0.0610237).toFixed(1);

  function fmtLen(mm, isMetric) {
    if (mm === null || mm === undefined) return NA;
    return isMetric ? `${mm.toLocaleString()} mm` : `${mmToIn(mm)} in`;
  }

  function fmtWeight(kg, isMetric) {
    if (kg === null || kg === undefined) return NA;
    return isMetric ? `${kg} kg` : `${kgToLb(kg)} lb`;
  }

  // =========================================================================
  // CUBIC-BEZIER EASING: cubic-bezier(0.51, 0, 0, 0.98)
  // =========================================================================

  function bezierCoord(t, p1, p2) {
    const u = 1 - t;
    return 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t;
  }

  function solveBezierT(target, p1, p2) {
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) * 0.5;
      if (bezierCoord(mid, p1, p2) < target) lo = mid;
      else hi = mid;
    }
    return (lo + hi) * 0.5;
  }

  function ease(x) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    return bezierCoord(solveBezierT(x, 0.51, 0), 0, 0.98);
  }

  function invEase(y) {
    if (y <= 0) return 0;
    if (y >= 1) return 1;
    return bezierCoord(solveBezierT(y, 0, 0.98), 0.51, 0);
  }

  // =========================================================================
  // TEXTURE PIPELINE: AUTO-TRIM, SOLIDIFY, CONTACT SHADOWS & SILHOUETTE FALLBACK
  // =========================================================================

  function drawEllipticalShadow(ctx, cx, cy, rx, ry, alpha) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    grad.addColorStop(0, `rgba(10, 7, 10, ${alpha})`);
    grad.addColorStop(0.45, `rgba(10, 7, 10, ${alpha * 0.55})`);
    grad.addColorStop(1, "rgba(10, 7, 10, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFourShadows(ctx, bike, drawX = TEX_BIKE_LEFT, drawW = TEX_BIKE_W) {
    const rearRatio = bike.rearTyreXRatio ?? 0.158;
    const frontRatio = bike.frontTyreXRatio ?? 0.843;
    const scaleW = drawW / TEX_BIKE_W;
    const centerX = drawX + drawW * 0.5;
    drawEllipticalShadow(ctx, centerX, 954, 1010 * scaleW, 58, 0.30);
    drawEllipticalShadow(ctx, centerX, 956, 720 * scaleW, 34, 0.26);
    drawEllipticalShadow(ctx, drawX + rearRatio * drawW, 957, 300 * scaleW, 26, 0.85);
    drawEllipticalShadow(ctx, drawX + frontRatio * drawW, 957, 300 * scaleW, 26, 0.85);
  }

  function buildTextureFromImage(img, bike) {
    const sw = img.naturalWidth || img.width;
    const sh = img.naturalHeight || img.height;

    const scan = document.createElement("canvas");
    scan.width = sw;
    scan.height = sh;
    const sctx = scan.getContext("2d");
    sctx.drawImage(img, 0, 0, sw, sh);

    const raw = sctx.getImageData(0, 0, sw, sh);
    const data = raw.data;

    let minX = sw, minY = sh, maxX = -1, maxY = -1;
    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        const idx = (y * sw + x) * 4 + 3;
        const a = data[idx];
        if (a >= 12) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
        data[idx] = a < 8 ? 0 : Math.min(255, Math.round(((a - 6) * 255) / 236));
      }
    }

    if (maxX < minX || maxY < minY) {
      return buildArchitecturalStageMarker(bike);
    }

    sctx.putImageData(raw, 0, 0);

    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;
    const scale = Math.min(TEX_BIKE_W / bw, 900 / bh);
    const drawW = bw * scale;
    const drawH = bh * scale;
    const drawX = TEX_BIKE_LEFT + (TEX_BIKE_W - drawW) / 2;
    const drawY = TEX_GROUND_Y - drawH;

    const tex = document.createElement("canvas");
    tex.width = TEX_W;
    tex.height = TEX_H;
    const tctx = tex.getContext("2d");
    drawFourShadows(tctx, bike, drawX, drawW);
    tctx.imageSmoothingEnabled = true;
    tctx.imageSmoothingQuality = "high";
    tctx.drawImage(scan, minX, minY, bw, bh, drawX, drawY, drawW, drawH);
    return tex;
  }

  function buildArchitecturalStageMarker(bike, customFilename) {
    const tex = document.createElement("canvas");
    tex.width = TEX_W;
    tex.height = TEX_H;
    const ctx = tex.getContext("2d");

    // Subtle ground studio plane gradient (zero cartoon bike drawing)
    drawEllipticalShadow(ctx, 1024, 956, 980, 44, 0.24);
    drawEllipticalShadow(ctx, 1024, 958, 660, 22, 0.20);

    const rearCx = TEX_BIKE_LEFT + (bike.rearTyreXRatio ?? 0.158) * TEX_BIKE_W;
    const frontCx = TEX_BIKE_LEFT + (bike.frontTyreXRatio ?? 0.843) * TEX_BIKE_W;
    const accent = bike.accentColor || "#FFE100";
    const stageTop = 260;
    const stageLeft = TEX_BIKE_LEFT + 70;
    const stageRight = TEX_BIKE_LEFT + TEX_BIKE_W - 70;

    ctx.save();

    // Fine architectural bay grid lines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
    ctx.lineWidth = 2;
    for (let x = stageLeft; x <= stageRight; x += 220) {
      ctx.beginPath();
      ctx.moveTo(x, stageTop + 80);
      ctx.lineTo(x, TEX_GROUND_Y);
      ctx.stroke();
    }
    for (let y = stageTop + 140; y < TEX_GROUND_Y; y += 160) {
      ctx.beginPath();
      ctx.moveTo(stageLeft, y);
      ctx.lineTo(stageRight, y);
      ctx.stroke();
    }

    // Ground datum line + wheelbase span
    ctx.strokeStyle = "rgba(255, 255, 255, 0.36)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(TEX_BIKE_LEFT, TEX_GROUND_Y);
    ctx.lineTo(TEX_BIKE_LEFT + TEX_BIKE_W, TEX_GROUND_Y);
    ctx.stroke();

    // Corner L-brackets framing the studio bay
    const arm = 76;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.44)";
    ctx.lineWidth = 4;
    [
      [stageLeft, stageTop, 1, 1],
      [stageRight, stageTop, -1, 1],
      [stageLeft, TEX_GROUND_Y - 22, 1, -1],
      [stageRight, TEX_GROUND_Y - 22, -1, -1]
    ].forEach(([cx, cy, dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(cx + arm * dx, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + arm * dy);
      ctx.stroke();
    });

    // Rear & front contact patch registration reticles
    [rearCx, frontCx].forEach((cx) => {
      const cy = TEX_GROUND_Y;
      ctx.beginPath();
      ctx.arc(cx, cy - 34, 24, 0, Math.PI * 2);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx - 42, cy - 34);
      ctx.lineTo(cx + 42, cy - 34);
      ctx.moveTo(cx, cy - 76);
      ctx.lineTo(cx, cy);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.52)";
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // Center stage blueprint tag
    const boxW = 860;
    const boxH = 128;
    const boxX = 1024 - boxW / 2;
    const boxY = 610;
    ctx.fillStyle = "rgba(14, 16, 22, 0.56)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 24);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
    ctx.font = '560 36px "Albert Sans", Arial, sans-serif';
    ctx.fillText(`${bike.brand.toUpperCase()}  ·  ${bike.dimensionsWeight.wheelbaseMm.toLocaleString()} MM WHEELBASE`, 1024, boxY + 56);

    ctx.fillStyle = accent;
    ctx.font = '500 24px "Albert Sans", Arial, sans-serif';
    const dropLabel = customFilename || `${bike.id}.webp`;
    const stageSub = IS_DEV_MODE
      ? `STAGE READY  ·  DROP ${dropLabel} TO PREVIEW`
      : "STUDIO PROFILE UNAVAILABLE  ·  OEM SPECS VERIFIED";
    ctx.fillText(stageSub, 1024, boxY + 98);

    ctx.restore();
    return tex;
  }

  function updateAssetDropPill() {
    if (!IS_DEV_MODE || !N) {
      assetDropPill.hidden = true;
      return;
    }
    const idx = modN(Math.round(state.pos));
    const bike = BIKES[idx];
    const slug = bike.slug || bike.id;
    const entry = state.decodedCache.get(slug);
    if (!entry) {
      assetDropPill.hidden = true;
      return;
    }
    if (entry.isFallback) {
      assetDropTextEl.textContent = `Missing asset: ${slug}.webp — Drop WebP/PNG here to preview`;
      assetClearBtn.hidden = true;
      assetDropPill.hidden = false;
    } else if (entry.isCustom) {
      assetDropTextEl.textContent = `Local preview: ${slug}.webp`;
      assetClearBtn.hidden = false;
      assetDropPill.hidden = false;
    } else {
      assetDropPill.hidden = true;
    }
  }

  // =========================================================================
  // SLIDING-WINDOW WEBGL RENDERER (STRICT 5-TEXTURE VRAM CAP) + 2D FALLBACK
  // =========================================================================

  function createWebGLRenderer() {
    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false
    });
    if (!gl) return null;

    const vsSource = `
      attribute vec2 aPos;
      attribute vec2 aUv;
      uniform vec2 uViewport;
      varying vec2 vUv;
      void main() {
        vec2 clip = (aPos / uViewport) * 2.0 - 1.0;
        gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
        vUv = aUv;
      }
    `;

    const fsSource = `
      precision mediump float;
      uniform sampler2D uTex;
      uniform float uSigma;
      uniform vec2 uRadius;
      uniform float uBias;
      varying vec2 vUv;
      void main() {
        if (uSigma <= 0.06) {
          gl_FragColor = texture2D(uTex, vUv, -0.35);
          return;
        }
        vec4 sum = vec4(0.0);
        float wsum = 0.0;
        for (int i = 0; i < 28; i++) {
          float f = float(i) + 0.5;
          float r = sqrt(f / 28.0);
          float angle = f * 2.399963;
          float w = exp(-2.0 * r * r);
          vec2 uv = vUv + vec2(cos(angle), sin(angle)) * r * uRadius;
          sum += texture2D(uTex, uv, uBias) * w;
          wsum += w;
        }
        gl_FragColor = sum / wsum;
      }
    `;

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    const vs = compile(gl.VERTEX_SHADER, vsSource);
    const fs = compile(gl.FRAGMENT_SHADER, fsSource);
    if (!vs || !fs) return null;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;

    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    const verts = new Float32Array(16);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.DYNAMIC_DRAW);

    const aPos = gl.getAttribLocation(prog, "aPos");
    const aUv = gl.getAttribLocation(prog, "aUv");
    gl.enableVertexAttribArray(aPos);
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 16, 0);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 16, 8);

    const uViewport = gl.getUniformLocation(prog, "uViewport");
    const uTex = gl.getUniformLocation(prog, "uTex");
    const uSigma = gl.getUniformLocation(prog, "uSigma");
    const uRadius = gl.getUniformLocation(prog, "uRadius");
    const uBias = gl.getUniformLocation(prog, "uBias");
    gl.uniform1i(uTex, 0);

    const aniso =
      gl.getExtension("EXT_texture_filter_anisotropic") ||
      gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic") ||
      gl.getExtension("MOZ_EXT_texture_filter_anisotropic");
    const maxAniso = aniso ? Math.min(4, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 0;

    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const textures = new Map();

    function configureTex(tex, srcCanvas) {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (aniso && maxAniso > 1) {
        gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, maxAniso);
      }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcCanvas);
      gl.generateMipmap(gl.TEXTURE_2D);
    }

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    return {
      hasTexture(slug) {
        return textures.has(slug);
      },
      isLost() {
        return gl.isContextLost();
      },
      getTextureCount() {
        return textures.size;
      },
      syncWindow(allowedSlugs) {
        if (gl.isContextLost()) return;
        for (const [slug, tex] of textures.entries()) {
          if (!allowedSlugs.has(slug)) {
            gl.deleteTexture(tex);
            textures.delete(slug);
          }
        }
      },
      setTexture(slug, srcCanvas) {
        if (gl.isContextLost() || !srcCanvas) return;
        let tex = textures.get(slug);
        if (!tex) {
          tex = gl.createTexture();
          textures.set(slug, tex);
        }
        configureTex(tex, srcCanvas);
      },
      draw(items, geom, dpr) {
        if (gl.isContextLost()) return;
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(uViewport, geom.W, geom.H);

        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          const tex = textures.get(item.slug);
          if (!tex) continue;

          const sigma = item.sigma;
          const pad = sigma <= 0.06 ? 0 : 2.2 * sigma;
          const x0 = item.left - pad;
          const y0 = item.top - pad;
          const x1 = item.left + item.w + pad;
          const y1 = item.top + item.h + pad;

          const u0 = -pad / item.w;
          const v0 = -pad / item.h;
          const u1 = 1 + pad / item.w;
          const v1 = 1 + pad / item.h;

          verts[0] = x0; verts[1] = y0; verts[2] = u0; verts[3] = v0;
          verts[4] = x1; verts[5] = y0; verts[6] = u1; verts[7] = v0;
          verts[8] = x0; verts[9] = y1; verts[10] = u0; verts[11] = v1;
          verts[12] = x1; verts[13] = y1; verts[14] = u1; verts[15] = v1;

          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.uniform1f(uSigma, sigma);
          if (sigma > 0.06) {
            gl.uniform2f(uRadius, (2 * sigma) / item.w, (2 * sigma) / item.h);
            gl.uniform1f(uBias, Math.log2(Math.max(1, sigma * dpr * 0.55)));
          } else {
            gl.uniform2f(uRadius, 0, 0);
            gl.uniform1f(uBias, -0.35);
          }
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, verts);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      }
    };
  }

  function create2DRenderer() {
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const textures = new Map();
    return {
      hasTexture(slug) { return textures.has(slug); },
      isLost() { return false; },
      getTextureCount() { return textures.size; },
      syncWindow(allowedSlugs) {
        for (const slug of Array.from(textures.keys())) {
          if (!allowedSlugs.has(slug)) textures.delete(slug);
        }
      },
      setTexture(slug, srcCanvas) {
        if (srcCanvas) textures.set(slug, srcCanvas);
      },
      draw(items, _geom, dpr) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.scale(dpr, dpr);
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          const src = textures.get(item.slug);
          if (!src) continue;
          ctx.save();
          ctx.filter = item.sigma > 0.06 ? `blur(${item.sigma * dpr}px)` : "none";
          ctx.drawImage(src, item.left, item.top, item.w, item.h);
          ctx.restore();
        }
      }
    };
  }

  let lastRecoverAttempt = 0;

  function initRenderer() {
    state.renderer = createWebGLRenderer() || create2DRenderer();
  }

  function ensureRendererAlive(force = false) {
    if (state.renderer && (!state.renderer.isLost || !state.renderer.isLost())) {
      return true;
    }
    const now = performance.now();
    if (!force && now - lastRecoverAttempt < 400) return false;
    lastRecoverAttempt = now;

    if (canvas && canvas.parentNode) {
      const fresh = document.createElement("canvas");
      fresh.className = "stage";
      fresh.setAttribute("aria-hidden", "true");
      canvas.replaceWith(fresh);
      canvas = fresh;
      attachCanvasListeners(canvas);
    }

    initRenderer();
    if (!state.renderer) return false;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = hero.clientWidth;
    const H = hero.clientHeight;
    if (W && H) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      state.dpr = dpr;
    }

    state.lastWindowCenter = null;
    syncStageTextureWindow(Math.round(state.pos));
    return true;
  }

  function syncStageTextureWindow(centerPos) {
    if (!state.renderer || !N) return;
    const allowed = new Set();
    const offsets = N === 1 ? [0] : [0, -1, 1, -2, 2];
    for (let i = 0; i < offsets.length && allowed.size < 5; i++) {
      const idx = modN(centerPos + offsets[i]);
      const bike = BIKES[idx];
      if (bike) allowed.add(bike.slug || bike.id);
    }

    state.activeWindowSlugs = allowed;
    state.renderer.syncWindow(allowed);

    for (const slug of allowed) {
      const cached = state.decodedCache.get(slug);
      if (cached && cached.canvas) {
        if (!state.renderer.hasTexture(slug)) {
          state.renderer.setTexture(slug, cached.canvas);
        }
      } else {
        const bike = CATALOG.find((b) => (b.slug || b.id) === slug) || BIKES.find((b) => (b.slug || b.id) === slug);
        if (!bike) continue;
        if (!state.renderer.hasTexture(slug)) {
          state.renderer.setTexture(slug, buildArchitecturalStageMarker(bike));
        }
        loadBikeTextureBySlug(bike);
      }
    }
  }

  // =========================================================================
  // DYNAMIC INK-FIT BACKGROUND WORD ENGINE
  // =========================================================================

  function fitAllWords() {
    const measureCanvas = document.createElement("canvas");
    const ctx = measureCanvas.getContext("2d");
    if (!ctx) return;

    ctx.font = '450 100px "Albert Sans", Arial, sans-serif';
    const refMetrics = ctx.measureText("T");
    const ascent = refMetrics.actualBoundingBoxAscent;
    if (!ascent) return;

    const SAFE_VIEWBOX_W = 1280;
    const baseSize = (100 * 198.5) / ascent;
    state.fittedWords = BIKES.map((bike) => {
      const text = bike.heroWord;
      let fontSize = baseSize;
      ctx.font = `450 ${fontSize}px "Albert Sans", Arial, sans-serif`;
      let m = ctx.measureText(text);
      let inkW = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      const minSx = 0.72;
      const maxSx = 1.12;

      if (inkW * minSx > SAFE_VIEWBOX_W) {
        fontSize = fontSize * (SAFE_VIEWBOX_W / (inkW * minSx));
        ctx.font = `450 ${fontSize}px "Albert Sans", Arial, sans-serif`;
        m = ctx.measureText(text);
        inkW = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      }

      const sx = inkW > 0 ? clamp(SAFE_VIEWBOX_W / inkW, minSx, maxSx) : 1;
      const renderedW = inkW * sx;
      const tx = (1357 - renderedW) / 2 + m.actualBoundingBoxLeft * sx;

      return { text, fontSize, tx, sx };
    });

    state.lastWordIdxA = -1;
    state.lastWordIdxB = -1;
    updateHeroWord(state.pos);
  }

  function setWordSvg(svgEl, idx) {
    const ns = "http://www.w3.org/2000/svg";
    const textEl = document.createElementNS(ns, "text");
    const fitted = state.fittedWords ? state.fittedWords[idx] : null;

    if (fitted) {
      textEl.setAttribute("x", "0");
      textEl.setAttribute("y", "0");
      textEl.setAttribute("font-size", String(fitted.fontSize));
      textEl.setAttribute("transform", `translate(${fitted.tx}, 198.5) scale(${fitted.sx}, 1)`);
      textEl.textContent = fitted.text;
    } else {
      textEl.setAttribute("x", "678.5");
      textEl.setAttribute("y", "198.5");
      textEl.setAttribute("text-anchor", "middle");
      textEl.setAttribute("font-size", "220");
      textEl.textContent = BIKES[idx].heroWord;
    }

    svgEl.replaceChildren(textEl);
  }

  function updateHeroWord(pos) {
    const base = Math.floor(pos);
    const f = pos - base;
    const idxA = modN(base);
    const idxB = modN(base + 1);

    if (state.lastWordIdxA !== idxA) {
      state.lastWordIdxA = idxA;
      setWordSvg(wordSvgA, idxA);
    }
    if (state.lastWordIdxB !== idxB) {
      state.lastWordIdxB = idxB;
      setWordSvg(wordSvgB, idxB);
    }

    if (f < 0.001) {
      wordSvgA.style.opacity = "1";
      wordSvgA.style.transform = "translateX(0px)";
      wordSvgB.style.opacity = "0";
      wordSvgB.style.transform = "translateX(24px)";
      return;
    }

    const opA = clamp(1 - f / 0.55, 0, 1);
    const opB = clamp((f - 0.45) / 0.55, 0, 1);
    wordSvgA.style.opacity = String(opA);
    wordSvgA.style.transform = `translateX(${(-24 * f).toFixed(2)}px)`;
    wordSvgB.style.opacity = String(opB);
    wordSvgB.style.transform = `translateX(${(24 * (1 - f)).toFixed(2)}px)`;
  }

  // =========================================================================
  // VIEW 1: HERO LAYOUT, GRADIENT, WEBGL RENDER & METRIC PANEL
  // =========================================================================

  function mapStopY(row, wordTop, ground, H) {
    let y;
    if (row <= 159) y = (row / 159) * wordTop;
    else if (row <= 628) y = wordTop + ((row - 159) / (628 - 159)) * (ground - wordTop);
    else y = ground + ((row - 628) / (810 - 628)) * (H - ground);
    return clamp(y, 0, H);
  }

  function interpArray(arr, pos) {
    const base = Math.floor(pos);
    const f = pos - base;
    const a = arr[modN(base)];
    const b = arr[modN(base + 1)];
    return [
      a[0] + (b[0] - a[0]) * f,
      a[1] + (b[1] - a[1]) * f,
      a[2] + (b[2] - a[2]) * f
    ];
  }

  function updateBackgroundAndTheme(pos) {
    const g = state.geom;
    const rgb = interpArray(BIKE_RGBS, pos);
    const accent = interpArray(BIKE_ACCENTS, pos).map((v) => Math.round(v));
    const drawerTint = shadeOrTint(rgb, -0.34);

    document.documentElement.style.setProperty("--accent", rgbCss(accent));
    document.documentElement.style.setProperty("--accent-ink", contrastInk(accent));
    document.documentElement.style.setProperty("--drawer-r", String(drawerTint[0]));
    document.documentElement.style.setProperty("--drawer-g", String(drawerTint[1]));
    document.documentElement.style.setProperty("--drawer-b", String(drawerTint[2]));

    if (!g) return;
    const stops = BG_STOPS.map((pair, i) => {
      const c = shadeOrTint(rgb, pair[1]);
      return `rgb(${c[0]},${c[1]},${c[2]}) ${g.stopY[i].toFixed(1)}px`;
    });
    hero.style.backgroundImage = `linear-gradient(to bottom, ${stops.join(", ")})`;
  }

  function updateHeroPanel(idx) {
    if (!N) return;
    if (state.lastPanelIdx === idx) return;
    const first = state.lastPanelIdx === -1;
    state.lastPanelIdx = idx;

    const bike = BIKES[idx];
    const bikeSlug = bike.slug || bike.id;
    const apply = () => {
      heroTitleEl.textContent = bike.fullName;
      heroYearEl.textContent = String(bike.modelYear);
      heroPriceEl.textContent = bike.priceDisplay || "";
      wordSrEl.textContent = bike.heroWord;

      document.getElementById("hero-m-power-label").textContent = bike.heroMetrics.power.label;
      document.getElementById("hero-m-power-val").textContent = bike.heroMetrics.power.metric;
      document.getElementById("hero-m-torque-label").textContent = bike.heroMetrics.torque.label;
      document.getElementById("hero-m-torque-val").textContent = bike.heroMetrics.torque.metric;
      document.getElementById("hero-m-weight-label").textContent = bike.heroMetrics.weight.label;
      document.getElementById("hero-m-weight-val").textContent = bike.heroMetrics.weight.metric;
      document.getElementById("hero-m-eng-label").textContent = bike.heroMetrics.engineLayout.label;
      document.getElementById("hero-m-eng-val").textContent = bike.heroMetrics.engineLayout.metric;
      document.getElementById("hero-m-cool-label").textContent = bike.heroMetrics.cooling.label;
      document.getElementById("hero-m-cool-val").textContent = bike.heroMetrics.cooling.metric;
      document.getElementById("hero-m-sixth-label").textContent = bike.heroMetrics.sixth.label;
      document.getElementById("hero-m-sixth-val").textContent = bike.heroMetrics.sixth.metric;
    };

    clearTimeout(state.panelSwapTimer);
    if (first || reduceMotionQuery.matches) {
      apply();
    } else {
      panelEl.classList.add("swapping");
      state.panelSwapTimer = setTimeout(() => {
        apply();
        panelEl.classList.remove("swapping");
        if (window.HeroMotion && typeof window.HeroMotion.onPanelSwap === "function") {
          window.HeroMotion.onPanelSwap(panelEl);
        }
      }, 90);
    }

    // Update garage card active state
    drawerListEl.querySelectorAll(".garage-card").forEach((card) => {
      card.classList.toggle("active", card.dataset.slug === bikeSlug);
    });

    updateAssetDropPill();
  }

  function layout() {
    if (state.activeView !== "hero") return;
    const W = hero.clientWidth;
    const H = hero.clientHeight;
    if (!W || !H) return;

    const ratio = W / H;
    let tier = "wide";
    if (ratio < 1.2) tier = "tall";
    else if (H <= 500 || W < 900) tier = "short";

    const isTall = tier === "tall";
    const isShort = tier === "short";
    const isTablet = isTall && W >= 580 && H >= 900;
    const isCols3 = (isTall && W >= 560) || (isShort && W < 840);
    const isNarrow = isTall && W < 360;
    const isRoomy = isTall && W < 560 && H >= 720;

    hero.dataset.tier = tier;
    hero.classList.toggle("cols-3", isCols3);
    hero.classList.toggle("narrow", isNarrow);
    hero.classList.toggle("roomy", isRoomy);
    hero.classList.toggle("tablet", isTablet);

    const uBase = tier === "wide" ? Math.min(W / 1440, H / 810) : 1;
    hero.style.setProperty("--u", `${uBase}px`);

    const panelTop = panelEl.offsetTop;

    let wordX, wordTop, wordW, wordH;
    let bikeCx, bikeCy, bikeW, ground, step;
    let arrowD, prevX, nextX, arrowY;

    if (!isTall) {
      let u, ox, oy;
      if (tier === "wide") {
        u = Math.min(W / 1440, H / 810);
        ox = W / 2 - 720 * u;
        oy = (H - 810 * u) * 0.5;
        const room = panelTop - 8 - (oy + 628 * u);
        if (room < 0) oy += room;
      } else {
        const navBottom = 46;
        const band = panelTop - navBottom;
        u = Math.min(W / 1440, (band - 10) / 478);
        ox = W / 2 - 720 * u;
        oy = navBottom + (band - 478 * u) / 2 - 150 * u;
      }

      wordX = ox + 48 * u;
      wordTop = oy + 159 * u;
      wordW = 1344 * u;
      wordH = 198.5 * u;

      bikeCx = ox + 710 * u;
      bikeCy = oy + 427 * u;
      bikeW = 762 * u;
      ground = oy + 628 * u;
      step = 776 * u;

      arrowD = Math.max(28, 36 * u);
      prevX = ox + 229 * u;
      nextX = ox + 1197.5 * u;
      arrowY = oy + 433 * u;
    } else {
      const navBottom = isTablet ? 84 : 58;
      const band = panelTop - navBottom;
      const wordK = (W - 36) / 1357;
      const rawBikeW = 0.92 * W;
      const overlap = 0.34 * 198.5 * wordK;
      const bikeH = 0.527 * rawBikeW;
      arrowD = isTablet ? 54 : H >= 720 ? 44 : 38;
      const gap = 12 + arrowD;
      const k = Math.min(1, (band - 16 - gap) / (overlap + bikeH));
      const top = navBottom + (band - (overlap + bikeH) * k - gap) / 2;

      wordW = 1357 * wordK * k;
      wordH = 198.5 * wordK * k;
      wordX = (W - wordW) / 2;
      wordTop = top;

      bikeW = rawBikeW * k;
      bikeCx = W / 2;
      bikeCy = top + overlap * k + (bikeH * k) / 2;
      ground = top + (overlap + bikeH) * k;
      step = W / 2 - 0.022 * W + (bikeW * SIDE_SCALE) / 2;

      prevX = W / 2 - 0.85 * arrowD;
      nextX = W / 2 + 0.85 * arrowD;
      arrowY = ground + 12 + arrowD / 2;
    }

    wordEl.style.left = `${wordX}px`;
    wordEl.style.top = `${wordTop}px`;
    wordEl.style.width = `${wordW}px`;
    wordEl.style.height = `${wordH}px`;

    prevBtn.style.left = `${prevX}px`;
    prevBtn.style.top = `${arrowY}px`;
    prevBtn.style.width = `${arrowD}px`;
    prevBtn.style.height = `${arrowD}px`;

    nextBtn.style.left = `${nextX}px`;
    nextBtn.style.top = `${arrowY}px`;
    nextBtn.style.width = `${arrowD}px`;
    nextBtn.style.height = `${arrowD}px`;

    const s = bikeW / 762;
    const tileW = Math.max(22, 45.4 * s);
    const tileH = Math.max(20, 41 * s);
    const posX = (((W / 2 - tileW / 2) % tileW) + tileW) % tileW;
    const posY = 31 * s - tileH / 2;

    dotsEl.style.height = `${wordTop + 0.75 * wordH}px`;
    dotsEl.style.backgroundSize = `${tileW}px ${tileH}px`;
    dotsEl.style.backgroundPosition = `${posX}px ${posY}px`;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const bw = Math.round(W * dpr);
    const bh = Math.round(H * dpr);
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    state.dpr = dpr;

    state.geom = {
      W,
      H,
      bikeCx,
      bikeCy,
      bikeW,
      step,
      stopY: BG_STOPS.map(([row]) => mapStopY(row, wordTop, ground, H))
    };

    renderAll();
  }

  function renderBikes() {
    const g = state.geom;
    if (!g || !N) return;
    if (!ensureRendererAlive(false)) return;

    const center = Math.round(state.pos);
    const reach = N === 1 ? 0 : Math.ceil((g.W / 2 + 0.4 * g.bikeW) / g.step) + 1;
    const items = [];

    for (let i = center - reach; i <= center + reach; i++) {
      const o = N === 1 ? 0 : i - state.pos;
      const absO = Math.abs(o);
      const t = Math.min(1, absO);
      const s = 1 + (SIDE_SCALE - 1) * t;
      const cx = g.bikeCx + o * g.step;
      const q = (g.bikeW * s) / TEX_BIKE_W;
      const left = cx - 1024 * q;
      const top = g.bikeCy - TEX_CY * q;
      const w = TEX_W * q;
      const h = TEX_H * q;

      if (left + w < -20 || left > g.W + 20) continue;

      const sIdx = modN(i);
      const bike = BIKES[sIdx];
      items.push({
        absO,
        slideIndex: sIdx,
        slug: bike.slug || bike.id,
        left,
        top,
        w,
        h,
        sigma: 4.5 * (g.bikeW / 762) * t
      });
    }

    items.sort((a, b) => b.absO - a.absO);
    state.renderer.draw(items, g, state.dpr);
  }

  function renderAll() {
    if (!N) return;
    const center = Math.round(state.pos);
    if (state.lastWindowCenter !== center) {
      state.lastWindowCenter = center;
      syncStageTextureWindow(center);
    }
    updateBackgroundAndTheme(state.pos);
    updateHeroWord(state.pos);
    updateHeroPanel(modN(center));
    renderBikes();
  }

  // =========================================================================
  // CAROUSEL TIMING, AUTOPLAY, ARROWS & DRAG
  // =========================================================================

  function announceBike(index) {
    statusEl.textContent = BIKES[modN(index)].fullName;
  }

  function clearAutoplay() {
    if (state.autoTimer) {
      clearTimeout(state.autoTimer);
      state.autoTimer = 0;
    }
  }

  function isAnyButtonKeyboardFocused() {
    const active = document.activeElement;
    return !!(active && active.tagName === "BUTTON" && active.matches(":focus-visible"));
  }

  function scheduleAutoplay(delay = AUTO_WAIT) {
    clearAutoplay();
    if (
      N <= 1 ||
      state.activeView !== "hero" ||
      state.drawerOpen ||
      !state.revealed ||
      state.anim ||
      state.drag ||
      state.pointerHeld ||
      document.hidden ||
      reduceMotionQuery.matches ||
      !state.renderer ||
      isAnyButtonKeyboardFocused()
    ) {
      return;
    }

    state.autoTimer = setTimeout(() => {
      state.autoTimer = 0;
      if (
        N <= 1 ||
        state.activeView !== "hero" ||
        state.drawerOpen ||
        state.anim ||
        state.drag ||
        state.pointerHeld ||
        document.hidden ||
        reduceMotionQuery.matches ||
        !state.renderer ||
        isAnyButtonKeyboardFocused()
      ) {
        return;
      }
      startMove(Math.round(state.pos), Math.round(state.pos) + 1, false);
    }, delay);
  }

  function stopRaf() {
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }
  }

  function tick(now) {
    state.rafId = 0;
    const anim = state.anim;
    if (!anim) return;

    const x = clamp((now - anim.startTime) / DURATION, 0, 1);
    state.pos = anim.from + (anim.to - anim.from) * ease(x);
    renderAll();

    if (x >= 1) {
      const settledTo = anim.to;
      state.pos = settledTo;
      state.anim = null;
      renderAll();

      if (state.queued !== 0) {
        const stepDir = state.queued;
        state.queued = 0;
        startMove(settledTo, settledTo + stepDir, true);
        return;
      }
      scheduleAutoplay(AUTO_WAIT);
    } else {
      state.rafId = requestAnimationFrame(tick);
    }
  }

  function startMove(from, to, userInitiated, customStartTime) {
    clearAutoplay();
    stopRaf();

    if (userInitiated) announceBike(to);

    if (reduceMotionQuery.matches) {
      state.anim = null;
      state.queued = 0;
      state.pos = to;
      renderAll();
      return;
    }

    state.anim = {
      from,
      to,
      startTime: customStartTime !== undefined ? customStartTime : performance.now()
    };
    state.rafId = requestAnimationFrame(tick);
  }

  function handleArrow(dir) {
    if (N <= 1 || (state.drag && state.drag.active)) return;
    if (state.anim) {
      state.queued = dir;
      return;
    }
    const base = Math.round(state.pos);
    startMove(base, base + dir, true);
  }

  prevBtn.addEventListener("click", () => handleArrow(-1));
  nextBtn.addEventListener("click", () => handleArrow(1));

  dragEl.addEventListener("pointerdown", (e) => {
    if (N <= 1 || e.button !== 0 || state.drag || state.activeView !== "hero") return;

    let interruptedDest = null;
    if (state.anim) {
      interruptedDest = state.anim.to;
      stopRaf();
      state.anim = null;
    }
    state.queued = 0;
    clearAutoplay();
    state.pointerHeld = true;

    const now = performance.now();
    state.drag = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startPos: state.pos,
      active: false,
      interruptedDest,
      samples: [{ x: e.clientX, t: now }]
    };

    try { dragEl.setPointerCapture(e.pointerId); } catch (_err) {}
  });

  dragEl.addEventListener("pointermove", (e) => {
    const d = state.drag;
    if (!d || e.pointerId !== d.pointerId) return;

    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    const now = performance.now();

    if (!d.active) {
      if (Math.hypot(dx, dy) < 5) return;
      if (Math.abs(dx) <= Math.abs(dy)) {
        const resumeDest = d.interruptedDest;
        state.drag = null;
        state.pointerHeld = false;
        try {
          if (dragEl.hasPointerCapture(e.pointerId)) dragEl.releasePointerCapture(e.pointerId);
        } catch (_err) {}
        if (resumeDest !== null) {
          const rem = Math.min(1, Math.abs(resumeDest - state.pos));
          if (rem > 0) {
            const sign = Math.sign(resumeDest - state.pos);
            startMove(resumeDest - sign, resumeDest, false, now - invEase(1 - rem) * DURATION);
            return;
          }
        }
        scheduleAutoplay(AUTO_WAIT);
        return;
      }
      d.active = true;
      dragEl.classList.add("dragging");
    }

    const step = state.geom ? state.geom.step : 776;
    state.pos = d.startPos - dx / step;
    renderAll();

    d.samples.push({ x: e.clientX, t: now });
    const cutoff = now - 90;
    while (d.samples.length > 2 && d.samples[1].t < cutoff) d.samples.shift();
  });

  function finishDrag(e, cancelled) {
    const d = state.drag;
    if (!d || e.pointerId !== d.pointerId) return;

    state.drag = null;
    state.pointerHeld = false;
    dragEl.classList.remove("dragging");

    try {
      if (dragEl.hasPointerCapture(e.pointerId)) dragEl.releasePointerCapture(e.pointerId);
    } catch (_err) {}

    const now = performance.now();

    if (!d.active) {
      const target = d.interruptedDest !== null ? d.interruptedDest : Math.round(state.pos);
      const rem = Math.min(1, Math.abs(target - state.pos));
      if (rem === 0 || reduceMotionQuery.matches) {
        state.pos = target;
        renderAll();
        scheduleAutoplay(AUTO_WAIT);
      } else {
        const dir = Math.sign(target - state.pos);
        startMove(target - dir, target, false, now - invEase(1 - rem) * DURATION);
      }
      return;
    }

    const samples = d.samples;
    const last = samples[samples.length - 1];
    let speed = 0;
    if (!cancelled && last && now - last.t < 90 && samples.length >= 2) {
      const first = samples[0];
      const dt = last.t - first.t;
      if (dt > 0) speed = (last.x - first.x) / dt;
    }

    let target = Math.round(state.pos);
    if (!cancelled && Math.abs(speed) > 0.45) {
      target = speed < 0 ? Math.ceil(state.pos) : Math.floor(state.pos);
    }

    announceBike(target);

    const remaining = Math.min(1, Math.abs(target - state.pos));
    if (remaining < 1e-4 || reduceMotionQuery.matches) {
      state.pos = target;
      renderAll();
      scheduleAutoplay(AUTO_WAIT);
      return;
    }

    const dir = Math.sign(target - state.pos);
    startMove(target - dir, target, false, now - invEase(1 - remaining) * DURATION);
  }

  dragEl.addEventListener("pointerup", (e) => finishDrag(e, false));
  dragEl.addEventListener("pointercancel", (e) => finishDrag(e, true));
  dragEl.addEventListener("lostpointercapture", (e) => finishDrag(e, true));

  // =========================================================================
  // GARAGE DRAWER (PRESETS, MULTI-FACET FILTERS, STAGE PLAYLIST & PRICE)
  // =========================================================================

  const PRESET_LABELS = {
    featured: "Featured",
    all: "All Bikes",
    hypersport: "Hypersport",
    superbikes: "Superbikes",
    hypernakeds: "Hyper-Nakeds",
    exotics: "Exotics",
    club300: "300+ Club"
  };

  function matchesEngineFacet(bike, facet) {
    if (facet === "all") return true;
    const cats = bike.engineCategory || [];
    if (cats.includes(facet)) return true;
    const layout = `${bike.engineLayout || ""} ${bike.engine?.type || ""}`.toLowerCase();
    if (facet === "v-twin") return /v-?twin|l-?twin/.test(layout);
    if (facet === "inline-3") return /inline-?3|triple|3-cyl/.test(layout);
    if (facet === "turbo") return /turbo/.test(layout);
    return false;
  }

  function getFilteredSortedBikes() {
    const q = state.garageSearch.trim().toLowerCase();
    const list = CATALOG
      .map((bike, catalogIdx) => ({ bike, catalogIdx }))
      .filter(({ bike }) => {
        if (state.garagePreset === "featured" && !bike.featured) return false;
        if (
          (state.garagePreset === "hypersport" ||
            state.garagePreset === "superbikes" ||
            state.garagePreset === "hypernakeds" ||
            state.garagePreset === "exotics") &&
          bike.category !== state.garagePreset
        ) {
          return false;
        }
        if (state.garagePreset === "club300" && !(bike.topSpeedKmh >= 300)) return false;

        if (state.garageBrand !== "all" && bike.brand !== state.garageBrand) return false;
        if (!matchesEngineFacet(bike, state.garageEngine)) return false;

        if (q) {
          const hay = `${bike.brand} ${bike.model} ${bike.modelYear} ${bike.engineLayout} ${bike.category} ${bike.livery} ${bike.priceDisplay}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

    if (state.garageSort === "hp") {
      list.sort((a, b) => b.bike.powerHp - a.bike.powerHp);
    } else if (state.garageSort === "speed") {
      list.sort((a, b) => (b.bike.topSpeedKmh || 0) - (a.bike.topSpeedKmh || 0));
    } else if (state.garageSort === "price-asc") {
      list.sort((a, b) => (a.bike.priceSortUsd || 0) - (b.bike.priceSortUsd || 0));
    } else if (state.garageSort === "price-desc") {
      list.sort((a, b) => (b.bike.priceSortUsd || 0) - (a.bike.priceSortUsd || 0));
    } else if (state.garageSort === "lightest") {
      list.sort((a, b) => a.bike.weightKg - b.bike.weightKg);
    }
    return list;
  }

  function updateStageNavigationUI() {
    const single = N <= 1;
    prevBtn.hidden = single;
    nextBtn.hidden = single;
    dragEl.style.cursor = single ? "default" : "";
    if (single) clearAutoplay();
  }

  function updateExplorePill(filteredCount) {
    const hasFilter =
      state.garagePreset !== "featured" ||
      state.garageBrand !== "all" ||
      state.garageEngine !== "all" ||
      state.garageSearch.trim() !== "";

    if (!hasFilter && state.stageLabel === "Featured") {
      exploreLabelEl.textContent = `Explore · ${CATALOG.length}`;
      exploreResetBtn.hidden = true;
    } else {
      const activeText = state.stageLabel && !hasFilter ? state.stageLabel : (PRESET_LABELS[state.garagePreset] || "Filtered");
      exploreLabelEl.textContent = `${activeText} · ${hasFilter ? filteredCount : BIKES.length}`;
      exploreResetBtn.hidden = false;
    }
    drawerCountBadge.textContent = String(filteredCount);
  }

  function setStagePlaylist(newBikes, label = "Featured") {
    if (!newBikes || !newBikes.length) return;
    stopRaf();
    clearAutoplay();
    state.anim = null;
    state.queued = 0;

    BIKES = newBikes.slice(0, MAX_STAGE_PLAYLIST);
    N = BIKES.length;
    BIKE_RGBS = BIKES.map((b) => hexToRgb(b.pageColor));
    BIKE_ACCENTS = BIKES.map((b) => hexToRgb(b.accentColor || "#FFE100"));
    state.stageLabel = label;
    state.pos = 0;
    state.lastPanelIdx = -1;
    state.lastWordIdxA = -1;
    state.lastWordIdxB = -1;
    state.lastWindowCenter = null;

    updateStageNavigationUI();
    fitAllWords();
    syncStageTextureWindow(0);
    if (state.activeView === "hero") {
      layout();
      renderAll();
      scheduleAutoplay(AUTO_WAIT);
    }
  }

  function renderDrawerList() {
    const activeStageBike = N ? BIKES[modN(Math.round(state.pos))] : null;
    const activeSlug = activeStageBike ? activeStageBike.slug || activeStageBike.id : "";
    const items = getFilteredSortedBikes();
    updateExplorePill(items.length);
    garageEmptyEl.hidden = items.length > 0;
    loadStageBtn.disabled = items.length === 0;

    if (items.length > MAX_STAGE_PLAYLIST) {
      garageCapNoteEl.textContent = `Top ${MAX_STAGE_PLAYLIST} of ${items.length} on stage`;
      garageCapNoteEl.hidden = false;
    } else {
      garageCapNoteEl.hidden = true;
    }

    drawerListEl.innerHTML = items.map(({ bike, catalogIdx }) => {
      const slug = bike.slug || bike.id;
      const entry = state.decodedCache.get(slug);
      const monogram = bike.monogram || bike.brand.slice(0, 2).toUpperCase();
      const customSrc = IS_DEV_MODE && entry && entry.isCustom && entry.assetUrl ? entry.assetUrl : "";
      const thumbSrc = customSrc || `./assets/bikes/thumbs/${slug}.webp`;
      const fullSrc = bike.image || `./assets/bikes/${slug}.webp`;
      const thumbHtml = `<img loading="lazy" decoding="async" src="${thumbSrc}" data-fallback-src="${fullSrc}" data-slug="${slug}" data-monogram="${monogram}" alt="">`;

      return `
        <li class="garage-card${slug === activeSlug ? " active" : ""}" data-slug="${slug}">
          <div class="garage-thumb" style="background:${rgbCss(shadeOrTint(hexToRgb(bike.pageColor), -0.25))}">
            ${thumbHtml}
            <span class="garage-paint-dot" style="background:${bike.pageColor}" aria-hidden="true"></span>
          </div>
          <button type="button" class="garage-main-btn" data-jump-slug="${slug}">
            <span class="garage-brand-row">
              <span class="garage-brand">${bike.brand}</span>
              <span class="garage-active-dot" aria-hidden="true"></span>
            </span>
            <span class="garage-model">${bike.model}</span>
            <span class="garage-sub">${bike.modelYear} · ${bike.livery}</span>
          </button>
          <div class="garage-right">
            <span class="garage-hp-row">${bike.powerHp} hp <span aria-hidden="true">&rarr;</span></span>
            <span class="garage-price">${bike.priceDisplay}</span>
            <button type="button" class="garage-specs-link" data-specs-idx="${catalogIdx}">Specs</button>
          </div>
        </li>
      `;
    }).join("");

    drawerListEl.querySelectorAll(".garage-thumb img").forEach((img) => {
      img.addEventListener("error", () => {
        if (!img.dataset.triedFull && img.dataset.fallbackSrc && img.getAttribute("src") !== img.dataset.fallbackSrc) {
          img.dataset.triedFull = "1";
          img.src = img.dataset.fallbackSrc;
          return;
        }
        if (IS_DEV_MODE) {
          console.warn(`[Garage] Missing thumbnail/photo for ${img.dataset.slug}: ${img.currentSrc || img.src}`);
        }
        const span = document.createElement("span");
        span.className = "garage-monogram";
        span.textContent = img.dataset.monogram || "";
        img.replaceWith(span);
      });
    });

    drawerListEl.querySelectorAll("[data-jump-slug]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slug = btn.dataset.jumpSlug;
        closeDrawer();
        let targetIdx = BIKES.findIndex((b) => (b.slug || b.id) === slug);
        if (targetIdx < 0) {
          const bike = CATALOG.find((b) => (b.slug || b.id) === slug);
          if (!bike) return;
          const itemsNow = getFilteredSortedBikes().map((x) => x.bike);
          const idxInItems = itemsNow.findIndex((b) => (b.slug || b.id) === slug);
          let nextStage;
          if (idxInItems >= 0) {
            nextStage =
              idxInItems >= MAX_STAGE_PLAYLIST
                ? [bike, ...itemsNow.filter((b) => (b.slug || b.id) !== slug)]
                : itemsNow;
          } else {
            nextStage = [bike, ...BIKES];
          }
          setStagePlaylist(nextStage, PRESET_LABELS[state.garagePreset] || "Filtered");
          targetIdx = BIKES.findIndex((b) => (b.slug || b.id) === slug);
        }
        if (N <= 1 || targetIdx < 0) return;
        const cur = Math.round(state.pos);
        const curMod = modN(cur);
        let delta = targetIdx - curMod;
        if (delta > N / 2) delta -= N;
        if (delta < -N / 2) delta += N;
        if (delta === 0) return;
        startMove(cur, cur + delta, true);
      });
    });

    drawerListEl.querySelectorAll("[data-specs-idx]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const targetIdx = Number(btn.dataset.specsIdx);
        openSpecsView(targetIdx, true);
      });
    });
  }

  function populateBrandOptions() {
    const brands = Array.from(new Set(CATALOG.map((b) => b.brand))).sort();
    garageBrandEl.innerHTML = `<option value="all">All Brands</option>` +
      brands.map((b) => `<option value="${b}">${b}</option>`).join("");
  }

  function resetGarageFilters() {
    state.garagePreset = "featured";
    state.garageBrand = "all";
    state.garageEngine = "all";
    state.garageSort = "featured";
    state.garageSearch = "";
    garageSearchEl.value = "";
    garageBrandEl.value = "all";
    garageEngineEl.value = "all";
    garageSortEl.value = "featured";
    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.preset === "featured");
    });
    const featured = CATALOG.filter((b) => b.featured);
    setStagePlaylist(featured.length ? featured : CATALOG.slice(0, 8), "Featured");
    renderDrawerList();
  }

  function buildDrawer() {
    populateBrandOptions();
    renderDrawerList();

    const promoteFeaturedToAll = () => {
      if (state.garagePreset !== "featured") return;
      state.garagePreset = "all";
      document.querySelectorAll("[data-preset]").forEach((b) => {
        b.classList.toggle("active", b.dataset.preset === "all");
      });
    };

    garageSearchEl.addEventListener("input", () => {
      state.garageSearch = garageSearchEl.value;
      if (state.garageSearch.trim()) promoteFeaturedToAll();
      renderDrawerList();
    });

    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.garagePreset = btn.dataset.preset;
        document.querySelectorAll("[data-preset]").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        renderDrawerList();
      });
    });

    garageBrandEl.addEventListener("change", () => {
      state.garageBrand = garageBrandEl.value;
      if (state.garageBrand !== "all") promoteFeaturedToAll();
      renderDrawerList();
    });

    garageEngineEl.addEventListener("change", () => {
      state.garageEngine = garageEngineEl.value;
      if (state.garageEngine !== "all") promoteFeaturedToAll();
      renderDrawerList();
    });

    garageSortEl.addEventListener("change", () => {
      state.garageSort = garageSortEl.value;
      renderDrawerList();
    });

    loadStageBtn.addEventListener("click", () => {
      const filtered = getFilteredSortedBikes().map((x) => x.bike);
      if (!filtered.length) return;
      const label = PRESET_LABELS[state.garagePreset] || "Filtered";
      setStagePlaylist(filtered, label);
      renderDrawerList();
      closeDrawer();
    });

    exploreResetBtn.addEventListener("click", resetGarageFilters);
    garageEmptyResetBtn.addEventListener("click", resetGarageFilters);
  }

  function openDrawer() {
    state.lastDrawerTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : menuOpenBtn;
    state.drawerOpen = true;
    clearAutoplay();
    renderDrawerList();
    drawerBackdrop.hidden = false;
    drawerEl.hidden = false;
    menuOpenBtn.setAttribute("aria-expanded", "true");
    drawerCloseBtn.focus();
  }

  function closeDrawer(restoreFocus = false) {
    if (!state.drawerOpen) return;
    state.drawerOpen = false;
    drawerBackdrop.hidden = true;
    drawerEl.hidden = true;
    menuOpenBtn.setAttribute("aria-expanded", "false");
    if (restoreFocus && state.lastDrawerTrigger && state.lastDrawerTrigger.isConnected) {
      state.lastDrawerTrigger.focus();
    }
    state.lastDrawerTrigger = null;
    if (state.activeView === "hero") scheduleAutoplay(AUTO_WAIT);
  }

  menuOpenBtn.addEventListener("click", openDrawer);
  drawerCloseBtn.addEventListener("click", () => closeDrawer(true));
  drawerBackdrop.addEventListener("click", () => closeDrawer(true));

  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && state.activeView === "hero" && !compareDialog.open && !contactDialog.open) {
      if (document.activeElement !== garageSearchEl) {
        e.preventDefault();
        if (!state.drawerOpen) openDrawer();
        garageSearchEl.focus();
      }
    } else if (e.key === "Escape" && state.drawerOpen) {
      closeDrawer(true);
    }
  });

  // =========================================================================
  // VIEW 2: FULL TECHNICAL SPECIFICATIONS
  // =========================================================================

  function getActiveSpecsColorway(bike) {
    const list = bike.colorways && bike.colorways.length ? bike.colorways : null;
    if (!list) {
      return {
        id: "default",
        name: bike.livery,
        swatchHex: bike.pageColor,
        pageColor: bike.pageColor,
        image: bike.image
      };
    }
    return list[state.specsColorIdx] || list[0];
  }

  function paintSpecsPalette(rgb, accentRgb) {
    const roundedRgb = rgb.map((v) => Math.round(v));
    const darkTop = shadeOrTint(roundedRgb, -0.34);
    const root = document.documentElement.style;
    root.setProperty("--hero-top", rgbCss(darkTop));
    root.setProperty("--topbar-r", String(darkTop[0]));
    root.setProperty("--topbar-g", String(darkTop[1]));
    root.setProperty("--topbar-b", String(darkTop[2]));
    root.setProperty("--hero-mid", rgbCss(roundedRgb));
    root.setProperty("--hero-floor", rgbCss(shadeOrTint(roundedRgb, 0.82)));
    root.setProperty("--dark-card", rgbCss(darkTop));
    root.setProperty("--dark-card-deep", rgbCss(shadeOrTint(roundedRgb, -0.56)));
    root.setProperty("--accent", rgbCss(accentRgb));
    root.setProperty("--accent-ink", contrastInk(accentRgb));

    const stops = BG_STOPS.map(([row, amt]) => {
      const c = shadeOrTint(roundedRgb, amt);
      return `rgb(${c[0]},${c[1]},${c[2]}) ${((row / 810) * 92).toFixed(1)}%`;
    });
    stops.push("#f4f4f2 100%");
    studioHero.style.backgroundImage = `linear-gradient(180deg, ${stops.join(", ")})`;

    const gaugeArc = document.getElementById("gauge-arc");
    if (gaugeArc) gaugeArc.setAttribute("stroke", rgbCss(roundedRgb));
  }

  function applySpecsTheme(bike, colorway, animate = false) {
    const cw = colorway || getActiveSpecsColorway(bike);
    const targetRgb = hexToRgb(cw.pageColor || bike.pageColor);
    const accentRgb = hexToRgb(bike.accentColor || "#FFE100");

    if (state.specsThemeRaf) {
      cancelAnimationFrame(state.specsThemeRaf);
      state.specsThemeRaf = 0;
    }

    if (!animate || reduceMotionQuery.matches || !state.specsThemeRgb) {
      state.specsThemeRgb = targetRgb.slice();
      paintSpecsPalette(targetRgb, accentRgb);
      return;
    }

    const fromRgb = state.specsThemeRgb.slice();
    const start = performance.now();
    const duration = 380;

    function tick(now) {
      const t = clamp((now - start) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const cur = [
        fromRgb[0] + (targetRgb[0] - fromRgb[0]) * eased,
        fromRgb[1] + (targetRgb[1] - fromRgb[1]) * eased,
        fromRgb[2] + (targetRgb[2] - fromRgb[2]) * eased
      ];
      state.specsThemeRgb = cur;
      paintSpecsPalette(cur, accentRgb);
      if (t < 1) {
        state.specsThemeRaf = requestAnimationFrame(tick);
      } else {
        state.specsThemeRaf = 0;
        state.specsThemeRgb = targetRgb.slice();
      }
    }

    state.specsThemeRaf = requestAnimationFrame(tick);
  }

  async function loadColorwayTexture(bikeIdx, cwIdx) {
    const bike = CATALOG[bikeIdx];
    const slug = bike.slug || bike.id;
    const list = bike.colorways && bike.colorways.length ? bike.colorways : [getActiveSpecsColorway(bike)];
    const cw = list[cwIdx] || list[0];
    const cacheKey = `${slug}::${cw.id}`;
    const idbKey = `${slug}-${cw.id}`;

    const cachedBlob = IS_DEV_MODE ? await idbGet(idbKey) : null;
    if (cachedBlob) {
      const objUrl = URL.createObjectURL(cachedBlob);
      const img = await tryLoadImage(objUrl, false);
      if (img) {
        state.colorwayTexCache.set(cacheKey, { tex: buildTextureFromImage(img, bike), isFallback: false, isCustom: true });
        if (state.activeView === "specs" && state.specsBikeIdx === bikeIdx && state.specsColorIdx === cwIdx) {
          renderSpecsBikeCanvas();
        }
        return;
      }
      URL.revokeObjectURL(objUrl);
    }

    const candidates = [];
    if (cw.image) candidates.push(cw.image);
    if (IS_DEV_MODE) candidates.push(`./assets/bikes/${slug}-${cw.id}.png`);

    for (const src of candidates) {
      const img = await tryLoadImage(src, true);
      if (img) {
        state.colorwayTexCache.set(cacheKey, { tex: buildTextureFromImage(img, bike), isFallback: false, isCustom: false });
        if (state.activeView === "specs" && state.specsBikeIdx === bikeIdx && state.specsColorIdx === cwIdx) {
          renderSpecsBikeCanvas();
        }
        return;
      }
    }

    if (!IS_DEV_MODE && cw.image) {
      await new Promise((res) => setTimeout(res, 900));
      const sep = cw.image.includes("?") ? "&" : "?";
      const retryImg = await tryLoadImage(`${cw.image}${sep}retry=1`, true);
      if (retryImg) {
        state.colorwayTexCache.set(cacheKey, { tex: buildTextureFromImage(retryImg, bike), isFallback: false, isCustom: false });
        if (state.activeView === "specs" && state.specsBikeIdx === bikeIdx && state.specsColorIdx === cwIdx) {
          renderSpecsBikeCanvas();
        }
        return;
      }
    }

    let defaultEntry = state.decodedCache.get(slug);
    if (!defaultEntry) {
      defaultEntry = await loadBikeTextureBySlug(bike);
    }
    const fallbackTex = defaultEntry && !defaultEntry.isFallback
      ? defaultEntry.canvas
      : buildArchitecturalStageMarker(bike, `${slug}-${cw.id}.webp`);

    state.colorwayTexCache.set(cacheKey, {
      tex: fallbackTex,
      isFallback: !defaultEntry || defaultEntry.isFallback,
      isCustom: false
    });
    if (state.activeView === "specs" && state.specsBikeIdx === bikeIdx && state.specsColorIdx === cwIdx) {
      renderSpecsBikeCanvas();
    }
  }

  function renderSpecsBikeCanvas() {
    const bike = CATALOG[state.specsBikeIdx];
    if (!bike) return;
    const slug = bike.slug || bike.id;
    const cw = getActiveSpecsColorway(bike);
    const cacheKey = `${slug}::${cw.id}`;
    const cached = state.colorwayTexCache.get(cacheKey);
    const defaultEntry = state.decodedCache.get(slug);

    let tex;
    if (cached) {
      tex = cached.tex;
    } else {
      tex = defaultEntry && !defaultEntry.isFallback
        ? defaultEntry.canvas
        : buildArchitecturalStageMarker(bike, `${slug}-${cw.id}.webp`);
      loadColorwayTexture(state.specsBikeIdx, state.specsColorIdx);
    }
    if (!tex) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = specsBikeCanvas.clientWidth;
    const h = specsBikeCanvas.clientHeight;
    if (!w || !h) return;

    const bw = Math.round(w * dpr);
    const bh = Math.round(h * dpr);
    if (specsBikeCanvas.width !== bw || specsBikeCanvas.height !== bh) {
      specsBikeCanvas.width = bw;
      specsBikeCanvas.height = bh;
    }
    const ctx = specsBikeCanvas.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, bw, bh);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(tex, 0, 0, bw, bh);
  }

  function convertCalloutText(val, isMetric) {
    if (isMetric) return val;
    return val
      .replace(/([\d.]+)\s*Nm/g, (_, v) => `${nmToLbFt(Number(v))} lb-ft`)
      .replace(/([\d.]+)\s*kg/g, (_, v) => `${kgToLb(Number(v))} lb`)
      .replace(
        /([\d.,]+)\s*[×x]\s*([\d.,]+)\s*mm/g,
        (_, a, b) => `${mmToIn(Number(a.replace(/,/g, "")))} × ${mmToIn(Number(b.replace(/,/g, "")))} in`
      )
      .replace(/([\d,]+(?:\.\d+)?)\s*mm/g, (_, v) => `${mmToIn(Number(v.replace(/,/g, "")))} in`)
      .replace(/([\d.]+)(\+?)\s*km\/h/g, (_, v, plus) => `${kmhToMph(Number(v))}${plus} mph`)
      .replace(/([\d.]+)\s*L\b/g, (_, v) => `${lToGal(Number(v))} US gal`);
  }

  function updateSpecsTopbarScroll() {
    if (!specsTopbar) return;
    specsTopbar.classList.toggle("scrolled", state.activeView === "specs" && window.scrollY >= 40);
  }

  window.addEventListener("scroll", updateSpecsTopbarScroll, { passive: true });

  const HOTSPOT_EYEBROWS = {
    engine: "ENGINE & INDUCTION",
    suspension: "CHASSIS & SUSPENSION",
    brakes: "BRAKES & WHEELS",
    exhaust: "EXHAUST & AERO"
  };

  function computeLeaderGeometry() {
    if (
      state.activeView !== "specs" ||
      !state.specsHotspotId ||
      calloutCardEl.hidden ||
      window.innerWidth < 960 ||
      studioHero.classList.contains("dimensions-mode")
    ) {
      return null;
    }
    const activePin = hotspotLayer.querySelector(".hotspot-pin.active");
    if (!activePin) return null;

    const stageRect = bikeStageEl.getBoundingClientRect();
    const cardRect = calloutCardEl.getBoundingClientRect();
    const pinRect = activePin.getBoundingClientRect();
    if (!stageRect.width || !cardRect.width || !pinRect.width) return null;

    const pinX = pinRect.left + pinRect.width / 2 - stageRect.left;
    const pinY = pinRect.top + pinRect.height / 2 - stageRect.top;
    const isRight = bikeStageEl.classList.contains("hud-right");
    const endX = isRight ? cardRect.left - stageRect.left : cardRect.right - stageRect.left;
    const endY = cardRect.top - stageRect.top + cardRect.height * 0.42;

    const dy = endY - pinY;
    const dxDir = endX >= pinX ? 1 : -1;
    const dxAvail = Math.max(0, Math.abs(endX - pinX) - 16);
    const diagDist = Math.abs(dy) <= dxAvail ? Math.abs(dy) : Math.max(8, dxAvail * 0.55);
    const elbowX = pinX + dxDir * diagDist;
    const elbowY = endY;

    const totalLen = Math.hypot(elbowX - pinX, elbowY - pinY) + Math.abs(endX - elbowX);
    return { w: stageRect.width, h: stageRect.height, pinX, pinY, elbowX, elbowY, endX, endY, totalLen };
  }

  function drawHotspotLeader(animateLine = false) {
    if (!hotspotLeaderEl) return;
    const geo = computeLeaderGeometry();
    if (!geo) {
      hotspotLeaderEl.innerHTML = "";
      return;
    }

    const pointsStr = `${geo.pinX.toFixed(1)},${geo.pinY.toFixed(1)} ${geo.elbowX.toFixed(1)},${geo.elbowY.toFixed(1)} ${geo.endX.toFixed(1)},${geo.endY.toFixed(1)}`;
    const existingLine = hotspotLeaderEl.querySelector(".hotspot-leader-line");

    if (!animateLine && existingLine) {
      hotspotLeaderEl.setAttribute("viewBox", `0 0 ${geo.w.toFixed(1)} ${geo.h.toFixed(1)}`);
      existingLine.setAttribute("points", pointsStr);
      const anchor = hotspotLeaderEl.querySelector(".hotspot-leader-anchor");
      if (anchor) {
        anchor.setAttribute("cx", geo.endX.toFixed(1));
        anchor.setAttribute("cy", geo.endY.toFixed(1));
      }
      return;
    }

    hotspotLeaderEl.setAttribute("viewBox", `0 0 ${geo.w.toFixed(1)} ${geo.h.toFixed(1)}`);
    const useGsapDraw = Boolean(animateLine && !reduceMotionQuery.matches && window.SpecsMotion && typeof window.SpecsMotion.animateLeader === "function");
    const dash = !useGsapDraw && animateLine && !reduceMotionQuery.matches ? geo.totalLen.toFixed(1) : "0";
    const dashStyle = useGsapDraw ? "" : ` style="stroke-dasharray:${geo.totalLen.toFixed(1)};stroke-dashoffset:${dash}"`;
    hotspotLeaderEl.innerHTML = `
      <polyline class="hotspot-leader-line" points="${pointsStr}" fill="none" stroke="var(--accent)" stroke-opacity="0.92" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"${dashStyle}/>
      <circle class="hotspot-leader-anchor" cx="${geo.endX.toFixed(1)}" cy="${geo.endY.toFixed(1)}" r="2.75" fill="var(--accent)"/>
    `;

    const line = hotspotLeaderEl.querySelector(".hotspot-leader-line");
    if (useGsapDraw && line) {
      if (window.SpecsMotion.animateLeader(line)) return;
    }

    if (animateLine && !reduceMotionQuery.matches && line) {
      requestAnimationFrame(() => {
        line.style.strokeDashoffset = "0";
      });
    }
  }

  function syncLeaderDuringGlide() {
    if (state.leaderGlideRaf) cancelAnimationFrame(state.leaderGlideRaf);
    if (reduceMotionQuery.matches || window.innerWidth < 960) return;
    const start = performance.now();
    function step(now) {
      drawHotspotLeader(false);
      if (now - start < 580 && state.specsHotspotId && state.activeView === "specs") {
        state.leaderGlideRaf = requestAnimationFrame(step);
      } else {
        state.leaderGlideRaf = 0;
      }
    }
    state.leaderGlideRaf = requestAnimationFrame(step);
  }

  function closeSpecsHotspot(restoreFocus = false) {
    if (!state.specsHotspotId) return;
    const prevPinId = state.specsHotspotId;
    state.specsHotspotId = null;
    if (state.leaderGlideRaf) {
      cancelAnimationFrame(state.leaderGlideRaf);
      state.leaderGlideRaf = 0;
    }
    renderSpecsHotspots(CATALOG[state.specsBikeIdx]);
    if (restoreFocus) {
      if (state.lastHotspotTrigger && state.lastHotspotTrigger.isConnected) {
        state.lastHotspotTrigger.focus();
      } else {
        const pin = document.querySelector(`[data-hs="${prevPinId}"]`);
        if (pin) pin.focus();
      }
    }
    state.lastHotspotTrigger = null;
  }

  function renderSpecsHotspots(bike) {
    const isMetric = state.units === "metric";
    const spots = bike.hotspots || [];
    if (state.specsHotspotId && !spots.some((s) => s.id === state.specsHotspotId)) {
      state.specsHotspotId = null;
    }

    const activeIdx = state.specsHotspotId ? spots.findIndex((s) => s.id === state.specsHotspotId) : -1;
    const active = activeIdx >= 0 ? spots[activeIdx] : null;
    const bracketsSvg = '<svg class="reticle-brackets" viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M9 2H2v7M27 2h7v7M9 34H2v-7M27 34h7v-7" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"/></svg>';

    hotspotLayer.classList.toggle("has-active", Boolean(active));
    hotspotLayer.innerHTML = spots.map((s) => {
      const isAct = s.id === state.specsHotspotId;
      return `
        <button type="button"
                class="hotspot-pin${isAct ? " active" : ""}"
                data-hs="${s.id}"
                style="left:${s.xPct}%;top:${s.yPct}%;"
                aria-label="${s.title}"
                aria-pressed="${isAct}">${isAct ? bracketsSvg : ""}</button>
      `;
    }).join("");

    const hsLabels = {
      engine: "Engine",
      suspension: "Chassis",
      brakes: "Brakes",
      exhaust: "Exhaust / Aero"
    };
    mobileHotspotPills.innerHTML = spots.map((s) => `
      <button type="button"
              class="mobile-hs-pill${s.id === state.specsHotspotId ? " active" : ""}"
              data-hs="${s.id}"
              aria-pressed="${s.id === state.specsHotspotId}">${hsLabels[s.id] || s.id}</button>
    `).join("");

    if (!active) {
      bikeStageEl.classList.remove("hud-left", "hud-right");
      calloutCardEl.hidden = true;
      hotspotLeaderEl.innerHTML = "";
    } else {
      const side = active.xPct <= 50 ? "hud-left" : "hud-right";
      bikeStageEl.classList.toggle("hud-left", side === "hud-left");
      bikeStageEl.classList.toggle("hud-right", side === "hud-right");

      const numStr = String(activeIdx + 1).padStart(2, "0");
      const totStr = String(spots.length).padStart(2, "0");
      calloutEyebrowEl.textContent = `${numStr} // ${HOTSPOT_EYEBROWS[active.id] || active.id.toUpperCase()}`;
      calloutTitleEl.textContent = active.title;
      hudCounterEl.textContent = `${numStr} / ${totStr}`;
      calloutListEl.innerHTML = active.specs
        .map(([k, v]) => `
          <div class="hud-cell">
            <span class="hud-val">${convertCalloutText(v, isMetric)}</span>
            <span class="hud-key">${k}</span>
          </div>
        `)
        .join("");

      calloutCardEl.hidden = false;
      requestAnimationFrame(() => {
        drawHotspotLeader(true);
        syncLeaderDuringGlide();
      });
    }

    document.querySelectorAll("[data-hs]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const clickedId = btn.dataset.hs;
        if (state.specsHotspotId === clickedId) {
          state.specsHotspotId = null;
          state.lastHotspotTrigger = null;
        } else {
          state.specsHotspotId = clickedId;
          state.lastHotspotTrigger = btn;
        }
        renderSpecsHotspots(CATALOG[state.specsBikeIdx]);
      });
    });
  }

  if (bikeGlideWrapEl) {
    bikeGlideWrapEl.addEventListener("transitionend", (e) => {
      if (e.propertyName === "transform" && state.specsHotspotId && state.activeView === "specs") {
        drawHotspotLeader(false);
      }
    });
  }

  function stepSpecsHotspot(delta) {
    const bike = CATALOG[state.specsBikeIdx];
    const spots = bike.hotspots || [];
    if (!spots.length) return;
    const curIdx = spots.findIndex((s) => s.id === state.specsHotspotId);
    const nextIdx = curIdx >= 0 ? (curIdx + delta + spots.length) % spots.length : 0;
    state.specsHotspotId = spots[nextIdx].id;
    renderSpecsHotspots(bike);
  }

  hudPrevBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    stepSpecsHotspot(-1);
  });

  hudNextBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    stepSpecsHotspot(1);
  });

  calloutCloseBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    closeSpecsHotspot(true);
  });

  studioHero.addEventListener("click", (e) => {
    if (!state.specsHotspotId) return;
    if (
      e.target.closest(".hotspot-pin") ||
      e.target.closest(".mobile-hs-pill") ||
      e.target.closest("#callout-card") ||
      e.target.closest(".swatches") ||
      e.target.closest(".segmented") ||
      e.target.closest(".summary-dock")
    ) {
      return;
    }
    closeSpecsHotspot(false);
  });

  document.addEventListener("keydown", (e) => {
    if (
      e.key === "Escape" &&
      state.activeView === "specs" &&
      state.specsHotspotId &&
      !compareDialog.open &&
      !contactDialog.open
    ) {
      closeSpecsHotspot(true);
    }
  });

  function renderDimensionsOverlay(bike) {
    const isMetric = state.units === "metric";
    const d = bike.dimensionsWeight;
    document.getElementById("dim-length").textContent = `Overall Length: ${fmtLen(d.lengthMm, isMetric)}`;
    document.getElementById("dim-wheelbase").textContent = `Wheelbase: ${fmtLen(d.wheelbaseMm, isMetric)}`;
    document.getElementById("dim-seat").textContent = `Seat Height: ${fmtLen(d.seatHeightMm, isMetric)}`;
    document.getElementById("dim-clearance").textContent = `Ground Clearance: ${fmtLen(d.groundClearanceMm, isMetric)}`;
  }

  function buildCatmullRomPath(pts) {
    if (pts.length < 2) return "";
    let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
      const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
      const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
      const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  }

  function renderDynoChart(bike) {
    const isMetric = state.units === "metric";
    const tel = bike.telemetry;
    const pts = tel.curvePoints;
    const maxRpm = Math.ceil(tel.maxRpm / 1000) * 1000;
    const maxY = Math.ceil(Math.max(tel.peakPower.hp, 220) / 50) * 50 + 20;

    const x0 = 46, x1 = 616, yTop = 20, yBot = 240;
    const mapX = (rpm) => x0 + (rpm / maxRpm) * (x1 - x0);
    const mapY = (val) => yBot - (val / maxY) * (yBot - yTop);

    const hpCoords = pts.map((p) => [mapX(p.rpm), mapY(p.hp)]);
    const tqCoords = pts.map((p) => [mapX(p.rpm), mapY(isMetric ? p.nm : Number(nmToLbFt(p.nm)))]);

    const hpPath = buildCatmullRomPath(hpCoords);
    const tqPath = buildCatmullRomPath(tqCoords);
    const areaPath = `${hpPath} L ${hpCoords[hpCoords.length - 1][0].toFixed(1)} ${yBot} L ${hpCoords[0][0].toFixed(1)} ${yBot} Z`;

    const yTicks = [];
    for (let v = 0; v <= maxY; v += 50) yTicks.push(v);

    const xTicks = [];
    const stepRpm = maxRpm > 15000 ? 3000 : 2000;
    for (let r = 0; r <= maxRpm; r += stepRpm) xTicks.push(r);

    const peakHpX = mapX(tel.peakPower.rpm);
    const peakHpY = mapY(tel.peakPower.hp);
    const peakTqVal = isMetric ? tel.peakTorque.nm : Number(nmToLbFt(tel.peakTorque.nm));
    const peakTqX = mapX(tel.peakTorque.rpm);
    const peakTqY = mapY(peakTqVal);
    const accent = bike.accentColor || "#FFE100";

    const hpBadgeX = clamp(peakHpX - 122, x0 + 6, x1 - 124);
    const tqBadgeX = clamp(peakTqX + 10, x0 + 6, x1 - 126);

    dynoSvg.innerHTML = `
      <defs>
        <linearGradient id="hp-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <g stroke="rgba(255,255,255,0.10)" stroke-width="1">
        ${yTicks.map((v) => `<line x1="${x0}" y1="${mapY(v).toFixed(1)}" x2="${x1}" y2="${mapY(v).toFixed(1)}"/>`).join("")}
        ${xTicks.map((r) => `<line x1="${mapX(r).toFixed(1)}" y1="${yTop}" x2="${mapX(r).toFixed(1)}" y2="${yBot}"/>`).join("")}
      </g>
      <g fill="rgba(255,255,255,0.68)" font-size="11" font-family="Albert Sans, sans-serif">
        ${yTicks.map((v) => `<text x="${x0 - 8}" y="${(mapY(v) + 4).toFixed(1)}" text-anchor="end">${v}</text>`).join("")}
        ${xTicks.map((r, idx) => `<text x="${mapX(r).toFixed(1)}" y="260" text-anchor="middle">${r === 0 ? "0" : r.toLocaleString()}${idx === xTicks.length - 1 ? " RPM" : ""}</text>`).join("")}
      </g>
      <path class="dyno-curve-tq" d="${tqPath}" fill="none" stroke="#ede6de" stroke-width="2.2" stroke-linecap="round"/>
      <path class="dyno-area" d="${areaPath}" fill="url(#hp-grad)"/>
      <path class="dyno-curve-hp" d="${hpPath}" fill="none" stroke="${accent}" stroke-width="2.8" stroke-linecap="round"/>
      <line x1="${peakTqX.toFixed(1)}" y1="${peakTqY.toFixed(1)}" x2="${peakTqX.toFixed(1)}" y2="${yBot}" stroke="rgba(255,255,255,0.28)" stroke-dasharray="3 3"/>
      <line x1="${peakHpX.toFixed(1)}" y1="${peakHpY.toFixed(1)}" x2="${peakHpX.toFixed(1)}" y2="${yBot}" stroke="${accent}" stroke-opacity="0.4" stroke-dasharray="3 3"/>
      <circle cx="${peakTqX.toFixed(1)}" cy="${peakTqY.toFixed(1)}" r="4" fill="#ede6de"/>
      <circle cx="${peakHpX.toFixed(1)}" cy="${peakHpY.toFixed(1)}" r="4.5" fill="${accent}"/>
      <g font-family="Albert Sans, sans-serif">
        <rect x="${hpBadgeX.toFixed(1)}" y="${clamp(peakHpY - 12, yTop + 4, yBot - 44).toFixed(1)}" width="118" height="36" rx="8" fill="#ffffff" fill-opacity="0.96"/>
        <text x="${(hpBadgeX + 10).toFixed(1)}" y="${(clamp(peakHpY - 12, yTop + 4, yBot - 44) + 15).toFixed(1)}" fill="#1d222b" font-size="11" font-weight="600">Peak ${tel.peakPower.hp} hp</text>
        <text x="${(hpBadgeX + 10).toFixed(1)}" y="${(clamp(peakHpY - 12, yTop + 4, yBot - 44) + 29).toFixed(1)}" fill="#5a5f69" font-size="11">@ ${tel.peakPower.rpm.toLocaleString()} rpm</text>

        <rect x="${tqBadgeX.toFixed(1)}" y="${clamp(peakTqY + 8, yTop + 44, yBot - 40).toFixed(1)}" width="122" height="36" rx="8" fill="#ffffff" fill-opacity="0.96"/>
        <text x="${(tqBadgeX + 10).toFixed(1)}" y="${(clamp(peakTqY + 8, yTop + 44, yBot - 40) + 15).toFixed(1)}" fill="#1d222b" font-size="11" font-weight="600">Peak ${peakTqVal} ${isMetric ? "Nm" : "lb-ft"}</text>
        <text x="${(tqBadgeX + 10).toFixed(1)}" y="${(clamp(peakTqY + 8, yTop + 44, yBot - 40) + 29).toFixed(1)}" fill="#5a5f69" font-size="11">@ ${tel.peakTorque.rpm.toLocaleString()} rpm</text>
      </g>
      <line id="dyno-cursor" x1="0" y1="${yTop}" x2="0" y2="${yBot}" stroke="rgba(255,255,255,0.45)" stroke-width="1" opacity="0"/>
    `;

    document.getElementById("legend-tq-label").textContent = isMetric ? "Torque (Nm)" : "Torque (lb-ft)";
    document.getElementById("dyno-footnote").textContent = tel.sourceNote;
  }

  function renderGaugeAndWeight(bike) {
    const isMetric = state.units === "metric";
    const dw = bike.dimensionsWeight;
    const hp = bike.engine.peakPowerHp;
    const ratioKg = hp / dw.weightKg;
    const ratioLb = hp / Number(kgToLb(dw.weightKg));

    document.getElementById("card-weight-val").textContent = fmtWeight(dw.weightKg, isMetric);
    document.getElementById("card-weight-label").textContent = dw.weightType;
    document.getElementById("card-ratio-val").textContent = isMetric
      ? `${ratioKg.toFixed(2)} hp/kg`
      : `${ratioLb.toFixed(2)} hp/lb`;

    // Semi-circular dial scaled cleanly from 0.8 -> 1.6 hp/kg
    const frac = clamp((ratioKg - 0.8) / (1.6 - 0.8), 0.12, 0.96);
    const angle = Math.PI * (1 - frac); // PI (left) -> 0 (right)
    const r = 68;
    const cx = 90;
    const cy = 92;
    const arcX = cx + r * Math.cos(angle);
    const arcY = cy - r * Math.sin(angle);
    const needleX = cx + 56 * Math.cos(angle);
    const needleY = cy - 56 * Math.sin(angle);

    const activeColor = getActiveSpecsColorway(bike).pageColor || bike.pageColor;
    gaugeSvg.innerHTML = `
      <path d="M 22 92 A 68 68 0 0 1 158 92" fill="none" stroke="#ebe9e5" stroke-width="10" stroke-linecap="round"/>
      <path id="gauge-arc" d="M 22 92 A 68 68 0 0 1 ${arcX.toFixed(1)} ${arcY.toFixed(1)}" fill="none" stroke="${activeColor}" stroke-width="10" stroke-linecap="round"/>
      <g stroke="#c6c2ba" stroke-width="1.5">
        <line x1="22" y1="92" x2="30" y2="92"/>
        <line x1="36" y1="53" x2="42" y2="59"/>
        <line x1="90" y1="24" x2="90" y2="32"/>
        <line x1="144" y1="53" x2="138" y2="59"/>
        <line x1="158" y1="92" x2="150" y2="92"/>
      </g>
      <line x1="90" y1="92" x2="${needleX.toFixed(1)}" y2="${needleY.toFixed(1)}" stroke="#1d222b" stroke-width="3" stroke-linecap="round"/>
      <circle cx="90" cy="92" r="6" fill="#1d222b"/>
      <circle cx="90" cy="92" r="2.5" fill="${bike.accentColor || "#FFE100"}"/>
    `;
  }

  function getFullSpecGroups(bike, isMetric) {
    const e = bike.engine;
    const p = bike.performance;
    const c = bike.chassis;
    const bw = bike.brakesWheels;
    const d = bike.dimensionsWeight;

    return [
      {
        id: "sec-engine",
        title: "01 / Engine & Transmission",
        rows: [
          ["Engine Type", e.type],
          ["Displacement", isMetric ? `${e.displacementCc.toLocaleString()} cc` : `${ccToCuIn(e.displacementCc)} cu in (${e.displacementCc.toLocaleString()} cc)`],
          ["Bore × Stroke", isMetric ? `${e.boreMm} mm × ${e.strokeMm} mm` : `${mmToIn(e.boreMm)} in × ${mmToIn(e.strokeMm)} in`],
          ["Compression Ratio", e.compressionRatio],
          ["Max Power", `${e.peakPowerHp} hp (${e.peakPowerKw} kW) @ ${e.peakPowerRpm.toLocaleString()} rpm — ${e.powerNote}`],
          ["Max Torque", isMetric ? `${e.peakTorqueNm} Nm (${e.peakTorqueLbFt} lb-ft) @ ${e.peakTorqueRpm.toLocaleString()} rpm` : `${e.peakTorqueLbFt} lb-ft (${e.peakTorqueNm} Nm) @ ${e.peakTorqueRpm.toLocaleString()} rpm`],
          ["Redline", e.redlineRpm ? `${e.redlineRpm.toLocaleString()} rpm (${e.redlineNote})` : e.redlineNote],
          ["Fuel Delivery", e.fuelSystem],
          ["Exhaust", e.exhaust],
          ["Transmission", e.transmission],
          ["Clutch", e.clutch],
          ["Final Drive", e.finalDrive]
        ]
      },
      {
        id: "sec-performance",
        title: "02 / Performance & Economy",
        rows: [
          ["Top Speed", p.topSpeedKmh ? `${isMetric ? `${p.topSpeedKmh} km/h` : `${kmhToMph(p.topSpeedKmh)} mph`} (${p.topSpeedNote})` : p.topSpeedNote],
          ["0–100 km/h", p.zeroToHundredSec ? `${p.zeroToHundredSec} s` : p.zeroToHundredNote],
          ["Fuel Tank Capacity", isMetric ? `${p.fuelTankL} L` : `${lToGal(p.fuelTankL)} US gal`],
          ["Fuel Consumption", p.wmtcLPer100km ? (isMetric ? `${p.wmtcLPer100km} L / 100 km` : `${l100ToMpg(p.wmtcLPer100km)} US mpg`) : "N/A (OEM unlisted)"],
          [p.rangeLabel, p.estRangeKm ? (isMetric ? `${p.estRangeKm} km` : `${kmToMi(p.estRangeKm)} mi`) : p.rangeLabel],
          ["Emissions / Homologation", p.emissions]
        ]
      },
      {
        id: "sec-chassis",
        title: "03 / Chassis & Suspension",
        rows: [
          ["Frame", c.frame],
          ["Front Suspension", `${c.frontSuspension} (${fmtLen(c.frontTravelMm, isMetric)} travel)`],
          ["Rear Suspension", `${c.rearSuspension} (${fmtLen(c.rearTravelMm, isMetric)} travel)`],
          ["Steering Damper", c.steeringDamper],
          ["Rake / Caster Angle", c.rakeDeg ? `${c.rakeDeg}°` : NA],
          ["Trail", fmtLen(c.trailMm, isMetric)]
        ]
      },
      {
        id: "sec-brakes",
        title: "04 / Brakes & Wheels",
        rows: [
          ["Front Brakes", bw.frontBrakes],
          ["Rear Brakes", bw.rearBrakes],
          ["ABS System", bw.absSystem],
          ["Front Wheel", bw.frontWheel],
          ["Rear Wheel", bw.rearWheel],
          ["Front Tire", bw.frontTire],
          ["Rear Tire", bw.rearTire]
        ]
      },
      {
        id: "sec-dimensions",
        title: "05 / Dimensions & Weight",
        rows: [
          ["Overall Length", fmtLen(d.lengthMm, isMetric)],
          ["Overall Width", fmtLen(d.widthMm, isMetric)],
          ["Overall Height", fmtLen(d.heightMm, isMetric)],
          ["Wheelbase", fmtLen(d.wheelbaseMm, isMetric)],
          ["Seat Height", fmtLen(d.seatHeightMm, isMetric)],
          ["Ground Clearance", fmtLen(d.groundClearanceMm, isMetric)],
          [d.weightType, fmtWeight(d.weightKg, isMetric)],
          ["Dry Weight", fmtWeight(d.dryWeightKg, isMetric)],
          ["Seat Capacity", d.seatCapacity]
        ]
      },
      {
        id: "sec-electronics",
        title: "06 / Electronics & Rider Aids",
        rows: bike.electronics.map((feat, idx) => [`System ${String(idx + 1).padStart(2, "0")}`, feat])
      }
    ];
  }

  function renderFullSpecTables(bike) {
    const isMetric = state.units === "metric";
    const groups = getFullSpecGroups(bike, isMetric);

    specsTableGroups.innerHTML = groups.map((g) => {
      const sepIdx = g.title.indexOf(" / ");
      const num = sepIdx >= 0 ? g.title.slice(0, sepIdx) : "";
      const label = sepIdx >= 0 ? g.title.slice(sepIdx + 3) : g.title;
      return `
      <div class="spec-group" id="${g.id}">
        <h3 class="spec-group-title">${num ? `<span class="spec-group-num">${num}</span>` : ""}<span class="spec-group-name">${label}</span></h3>
        <div class="spec-group-rule" aria-hidden="true"></div>
        <div class="spec-rows">
          ${g.rows.map(([k, v]) => `
            <div class="spec-row">
              <span class="spec-key">${k}</span>
              <span class="spec-val">${v}</span>
            </div>
          `).join("")}
        </div>
      </div>
    `;
    }).join("");

    const v = bike.verification;
    verificationFooter.innerHTML = `
      <div><strong>Data Audit Trail:</strong> ${v.modelYear} · ${v.marketSpec}</div>
      <div>${v.notes}</div>
      <div class="verification-links">
        <a href="${v.oemSourceUrl}" target="_blank" rel="noopener noreferrer">Primary OEM Spec Source</a>
        ${v.secondarySourceUrl ? `<a href="${v.secondarySourceUrl}" target="_blank" rel="noopener noreferrer">Secondary OEM Press/Tech Sheet</a>` : ""}
      </div>
    `;
  }

  function switchSpecsColorway(ci) {
    const bike = CATALOG[state.specsBikeIdx];
    const colorways = bike.colorways && bike.colorways.length ? bike.colorways : [getActiveSpecsColorway(bike)];
    if (ci < 0 || ci >= colorways.length) return;
    state.specsColorIdx = ci;
    state.specsHotspotId = null;
    const cw = colorways[ci];

    document.getElementById("specs-livery-label").textContent = cw.name;
    document.getElementById("specs-price-display").textContent = cw.priceDisplay || bike.priceDisplay || "";
    const swatchesEl = document.getElementById("specs-swatches");
    swatchesEl.querySelectorAll(".swatch").forEach((btn, idx) => {
      const active = idx === ci;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    applySpecsTheme(bike, cw, true);
    renderSpecsHotspots(bike);
    renderSpecsBikeCanvas();
    if (window.SpecsMotion && typeof window.SpecsMotion.refresh === "function") {
      window.SpecsMotion.refresh(specsView, bike);
    }
  }

  function renderSpecsView() {
    const bike = CATALOG[state.specsBikeIdx];
    if (!bike) return;
    const colorways = bike.colorways && bike.colorways.length ? bike.colorways : [getActiveSpecsColorway(bike)];
    if (state.specsColorIdx >= colorways.length) state.specsColorIdx = 0;
    const activeCw = colorways[state.specsColorIdx];
    const isMetric = state.units === "metric";
    applySpecsTheme(bike, activeCw, false);

    document.getElementById("specs-topbar-bike").textContent = bike.fullName;
    document.getElementById("specs-livery-label").textContent = activeCw.name;
    document.getElementById("specs-price-display").textContent = activeCw.priceDisplay || bike.priceDisplay || "";
    specsWatermarkEl.textContent = bike.heroWord;
    specsEyebrowEl.textContent = `${bike.brand.toUpperCase()} · ${bike.modelYear} ${bike.streetLegal ? "FLAGSHIP" : "TRACK-ONLY"}`;
    document.getElementById("specs-hero-title").textContent = bike.heroWord;
    document.getElementById("footer-headline").textContent = `READY TO EXPERIENCE THE ${bike.heroWord}?`;

    // Per-bike factory colorway switcher dots (hide dots if only 1 colorway)
    const swatchesEl = document.getElementById("specs-swatches");
    if (colorways.length <= 1) {
      swatchesEl.hidden = true;
      swatchesEl.innerHTML = "";
    } else {
      swatchesEl.hidden = false;
      swatchesEl.innerHTML = colorways.map((cw, ci) => `
        <button type="button"
                class="swatch${ci === state.specsColorIdx ? " active" : ""}"
                data-color-idx="${ci}"
                style="background:${cw.swatchHex}"
                aria-label="${cw.name}"
                aria-pressed="${ci === state.specsColorIdx}"></button>
      `).join("");

      swatchesEl.querySelectorAll(".swatch").forEach((btn) => {
        btn.addEventListener("click", () => {
          switchSpecsColorway(Number(btn.dataset.colorIdx));
        });
      });
    }

    // Continuity 6-metric bar (100% OEM verified, zero N/A)
    const hm = bike.heroMetrics;
    document.getElementById("sum-power-label").textContent = hm.power.label;
    document.getElementById("sum-power-val").textContent = isMetric ? hm.power.metric : hm.power.imperial;
    document.getElementById("sum-torque-label").textContent = hm.torque.label;
    document.getElementById("sum-torque-val").textContent = isMetric ? hm.torque.metric : hm.torque.imperial;
    document.getElementById("sum-weight-label").textContent = hm.weight.label;
    document.getElementById("sum-weight-val").textContent = isMetric ? hm.weight.metric : hm.weight.imperial;
    document.getElementById("sum-eng-label").textContent = hm.engineLayout.label;
    document.getElementById("sum-eng-val").textContent = isMetric ? hm.engineLayout.metric : hm.engineLayout.imperial;
    document.getElementById("sum-cool-label").textContent = hm.cooling.label;
    document.getElementById("sum-cool-val").textContent = isMetric ? hm.cooling.metric : hm.cooling.imperial;
    document.getElementById("sum-sixth-label").textContent = hm.sixth.label;
    document.getElementById("sum-sixth-val").textContent = isMetric ? hm.sixth.metric : hm.sixth.imperial;

    // Rider aids chips
    aidsChipsEl.innerHTML = bike.electronics.map((a) => `<span class="aid-chip">${a}</span>`).join("");

    renderSpecsBikeCanvas();
    renderSpecsHotspots(bike);
    renderDimensionsOverlay(bike);
    renderDynoChart(bike);
    renderGaugeAndWeight(bike);
    renderFullSpecTables(bike);
  }

  // Dyno chart interactive pointer scrubbing
  dynoSvg.addEventListener("pointermove", (e) => {
    if (state.activeView !== "specs") return;
    const bike = CATALOG[state.specsBikeIdx];
    const pts = bike.telemetry.curvePoints;
    const maxRpm = Math.ceil(bike.telemetry.maxRpm / 1000) * 1000;
    const x0 = 46, x1 = 616;
    const rect = dynoSvg.getBoundingClientRect();
    const svgX = clamp(((e.clientX - rect.left) / rect.width) * 640, mapFirstX(), x1);
    const rpm = Math.round(((svgX - x0) / (x1 - x0)) * maxRpm / 100) * 100;

    function mapFirstX() {
      return x0 + (pts[0].rpm / maxRpm) * (x1 - x0);
    }

    let hp = pts[0].hp;
    let nm = pts[0].nm;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      if (rpm >= a.rpm && rpm <= b.rpm) {
        const t = (rpm - a.rpm) / (b.rpm - a.rpm);
        hp = Math.round(a.hp + (b.hp - a.hp) * t);
        nm = Math.round(a.nm + (b.nm - a.nm) * t);
        break;
      }
    }

    const cursor = document.getElementById("dyno-cursor");
    if (cursor) {
      cursor.setAttribute("x1", svgX.toFixed(1));
      cursor.setAttribute("x2", svgX.toFixed(1));
      cursor.setAttribute("opacity", "1");
    }
    const tqText = state.units === "metric" ? `${nm} Nm` : `${nmToLbFt(nm)} lb-ft`;
    dynoReadout.textContent = `${rpm.toLocaleString()} rpm · ${hp} hp · ${tqText}`;
    dynoReadout.classList.add("visible");
  });

  dynoSvg.addEventListener("pointerleave", () => {
    const cursor = document.getElementById("dyno-cursor");
    if (cursor) cursor.setAttribute("opacity", "0");
    dynoReadout.classList.remove("visible");
  });

  // View 2 toggles
  document.querySelectorAll("[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.specsMode = btn.dataset.view;
      studioHero.classList.toggle("dimensions-mode", state.specsMode === "dimensions");
      document.querySelectorAll("[data-view]").forEach((b) => {
        const active = b.dataset.view === state.specsMode;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      });
    });
  });

  document.querySelectorAll("[data-units]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.units = btn.dataset.units;
      document.querySelectorAll("[data-units]").forEach((b) => {
        const active = b.dataset.units === state.units;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      renderSpecsView();
      if (window.SpecsMotion && typeof window.SpecsMotion.pulseUnits === "function") {
        window.SpecsMotion.pulseUnits(specsView);
      }
    });
  });

  async function buildAndPrintDossier() {
    const printSheetEl = document.getElementById("print-spec-sheet");
    const bike = CATALOG[state.specsBikeIdx];
    if (!printSheetEl || !bike) {
      window.print();
      return;
    }

    const cw = getActiveSpecsColorway(bike);
    const isMetric = state.units === "metric";
    const slug = bike.slug || bike.id;
    const baseRgb = hexToRgb(cw.pageColor || bike.pageColor);
    const darkRgb = shadeOrTint(baseRgb, -0.34);
    const deepRgb = shadeOrTint(baseRgb, -0.56);

    printSheetEl.style.setProperty("--pd-dark", rgbCss(darkRgb));
    printSheetEl.style.setProperty("--pd-deep", rgbCss(deepRgb));

    const hm = bike.heroMetrics;
    const metricCells = [
      hm.power,
      hm.torque,
      hm.weight,
      hm.engineLayout,
      hm.cooling,
      hm.sixth
    ].map((m) => `
      <div class="pd-metric-cell">
        <div class="pd-metric-val">${isMetric ? m.metric : m.imperial}</div>
        <div class="pd-metric-key">${m.label}</div>
      </div>
    `).join("");

    const dynoClone = dynoSvg.cloneNode(true);
    dynoClone.removeAttribute("id");
    dynoClone.setAttribute("viewBox", "0 0 640 275");
    dynoClone.querySelectorAll("linearGradient#hp-grad").forEach((g) => g.setAttribute("id", "pd-hp-grad"));
    dynoClone.querySelectorAll('path[fill="url(#hp-grad)"]').forEach((p) => p.setAttribute("fill", "url(#pd-hp-grad)"));
    dynoClone.querySelectorAll(".dyno-curve-tq, .dyno-curve-hp").forEach((p) => {
      p.style.strokeDasharray = "";
      p.style.strokeDashoffset = "";
    });
    dynoClone.querySelectorAll(".dyno-area").forEach((p) => {
      p.style.opacity = "1";
    });
    dynoClone.querySelectorAll("#dyno-cursor").forEach((el) => el.remove());

    const groups = getFullSpecGroups(bike, isMetric);
    const renderPdGroup = (g) => `
      <div class="pd-sec">
        <h3 class="pd-sec-title">${g.title}</h3>
        <div class="pd-rows">
          ${g.rows.map(([k, v]) => `
            <div class="pd-row">
              <span class="pd-key">${k}</span>
              <span class="pd-val">${v}</span>
            </div>
          `).join("")}
        </div>
      </div>
    `;

    const v = bike.verification;
    const priceText = cw.priceDisplay || bike.priceDisplay || "";
    const priceNote = cw.priceNote || bike.priceNote || v.marketSpec || "";

    printSheetEl.innerHTML = `
      <div class="pd-page-1">
        <div class="pd-header">
          <div class="pd-brand">${SITE_BRAND}<sup>®</sup></div>
          <div class="pd-tag">TECHNICAL DOSSIER · ${bike.modelYear} · ${isMetric ? "METRIC" : "IMPERIAL"}</div>
        </div>
        <div class="pd-title-row">
          <div>
            <div class="pd-eyebrow">${bike.brand} · ${bike.streetLegal ? "STREET HOMOLOGATED" : "CLOSED-COURSE / TRACK ONLY"}</div>
            <h1 class="pd-model">${bike.fullName}</h1>
            <div class="pd-colorway">
              <span class="pd-swatch-dot" style="background:${cw.swatchHex || bike.pageColor}"></span>
              <span>${cw.name}</span>
            </div>
          </div>
          <div class="pd-price-col">
            <div class="pd-price">${priceText}</div>
            <div class="pd-market">${priceNote}</div>
          </div>
        </div>
        <div class="pd-photo-stage">
          <img class="pd-bike-img" id="pd-bike-img" alt="${bike.fullName} — ${cw.name}">
        </div>
        <div class="pd-metrics-grid">${metricCells}</div>
        <div class="pd-dyno-box">
          <div class="pd-dyno-head">
            <span>Power &amp; Torque Delivery Curve</span>
            <span>Peak ${bike.telemetry.peakPower.hp} hp @ ${bike.telemetry.peakPower.rpm.toLocaleString()} rpm · ${isMetric ? `${bike.telemetry.peakTorque.nm} Nm` : `${nmToLbFt(bike.telemetry.peakTorque.nm)} lb-ft`} @ ${bike.telemetry.peakTorque.rpm.toLocaleString()} rpm</span>
          </div>
          <div class="pd-dyno-svg-wrap"></div>
          <div class="pd-dyno-note">${bike.telemetry.sourceNote}</div>
        </div>
        <div class="pd-p1-tables">
          ${renderPdGroup(groups[0])}
          ${renderPdGroup(groups[1])}
        </div>
      </div>
      <div class="pd-page-2">
        <div class="pd-p2-top">
          <div class="pd-p2-subhead">
            <span>${bike.fullName} — ${bike.modelYear} Chassis, Dimensions &amp; Electronics</span>
            <span>PAGE 02 / 02</span>
          </div>
          <div class="pd-p2-grid">
            <div class="pd-p2-col">
              ${renderPdGroup(groups[2])}
              ${renderPdGroup(groups[4])}
            </div>
            <div class="pd-p2-col">
              ${renderPdGroup(groups[3])}
              ${renderPdGroup(groups[5])}
            </div>
          </div>
        </div>
        <div class="pd-footer">
          <div><strong>Data Audit Trail:</strong> ${v.modelYear} · ${v.marketSpec} · ${v.notes}</div>
          <div><strong>MSRP Notice:</strong> Displayed pricing (${priceText}) represents base manufacturer suggested retail or published factory pricing excluding destination, tax, title, and dealer preparation fees.</div>
          <div class="pd-footer-urls"><strong>OEM Verification Sources:</strong> ${v.oemSourceUrl}${v.secondarySourceUrl ? ` | ${v.secondarySourceUrl}` : ""}</div>
        </div>
      </div>
    `;

    const svgWrap = printSheetEl.querySelector(".pd-dyno-svg-wrap");
    if (svgWrap) svgWrap.appendChild(dynoClone);

    const pdImg = document.getElementById("pd-bike-img");
    const primaryFallback = `./assets/bikes/${slug}.webp`;
    const srcCandidates = [];
    if (cw.image) srcCandidates.push(cw.image);
    if (!srcCandidates.includes(primaryFallback)) srcCandidates.push(primaryFallback);

    let loaded = false;
    for (const src of srcCandidates) {
      pdImg.src = src;
      try {
        await pdImg.decode();
        loaded = true;
        break;
      } catch (_) {}
    }

    if (!loaded && specsBikeCanvas && specsBikeCanvas.width > 0) {
      try {
        pdImg.src = specsBikeCanvas.toDataURL("image/png");
        await pdImg.decode();
      } catch (_) {}
    }

    window.print();
  }

  document.getElementById("download-btn").addEventListener("click", () => {
    buildAndPrintDossier();
  });

  // Sticky sidebar scroll-spy
  const specsNavLinks = Array.from(document.querySelectorAll(".specs-nav-link"));
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((en) => en.isIntersecting);
        if (visible.length > 0) {
          const id = visible[0].target.id;
          specsNavLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${id}`));
        }
      },
      { rootMargin: "-20% 0px -65% 0px" }
    );
    document.querySelectorAll(".specs-nav-link").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const target = document.querySelector(link.getAttribute("href"));
        if (target) target.scrollIntoView({ behavior: reduceMotionQuery.matches ? "auto" : "smooth" });
      });
    });
    // Observe whenever groups are rendered
    new MutationObserver(() => {
      obs.disconnect();
      document.querySelectorAll(".spec-group").forEach((el) => obs.observe(el));
    }).observe(specsTableGroups, { childList: true });
  }

  // =========================================================================
  // VIEW TRANSITIONS & HASH ROUTER
  // =========================================================================

  function openSpecsView(catalogIdx, updateHash = true) {
    if (!CATALOG.length) return;
    if (window.SpecsMotion && typeof window.SpecsMotion.destroy === "function") {
      window.SpecsMotion.destroy(specsView);
    }
    state.activeView = "specs";
    state.specsBikeIdx = clamp(catalogIdx, 0, CATALOG.length - 1);
    state.specsColorIdx = 0;
    state.specsThemeRgb = null;
    if (state.specsThemeRaf) {
      cancelAnimationFrame(state.specsThemeRaf);
      state.specsThemeRaf = 0;
    }
    state.specsHotspotId = null;

    clearAutoplay();
    stopRaf();
    state.anim = null;
    closeDrawer(false);

    const targetBike = CATALOG[state.specsBikeIdx];
    document.title = `${targetBike.fullName} (${targetBike.modelYear}) | ${SITE_BRAND}`;
    if (updateHash) {
      history.pushState(null, "", `#specs/${targetBike.slug || targetBike.id}`);
    }

    hero.hidden = true;
    specsView.hidden = false;
    document.body.classList.add("specs-open");
    window.scrollTo(0, 0);
    updateSpecsTopbarScroll();
    renderSpecsView();

    if (window.SpecsMotion && typeof window.SpecsMotion.init === "function") {
      window.SpecsMotion.init(specsView, targetBike);
    }
  }

  function closeSpecsView(updateHash = true) {
    if (window.SpecsMotion && typeof window.SpecsMotion.destroy === "function") {
      window.SpecsMotion.destroy(specsView);
    }
    state.activeView = "hero";
    const viewedBike = CATALOG[state.specsBikeIdx];
    if (viewedBike) {
      const stageIdx = BIKES.findIndex((b) => (b.slug || b.id) === (viewedBike.slug || viewedBike.id));
      if (stageIdx >= 0) {
        state.pos = stageIdx;
      } else {
        setStagePlaylist([viewedBike, ...BIKES.slice(0, MAX_STAGE_PLAYLIST - 1)], state.stageLabel);
        state.pos = 0;
      }
    }
    if (state.specsThemeRaf) {
      cancelAnimationFrame(state.specsThemeRaf);
      state.specsThemeRaf = 0;
    }
    if (state.leaderGlideRaf) {
      cancelAnimationFrame(state.leaderGlideRaf);
      state.leaderGlideRaf = 0;
    }
    state.specsThemeRgb = null;
    studioHero.style.backgroundImage = "";
    bikeStageEl.classList.remove("hud-left", "hud-right");
    hotspotLeaderEl.innerHTML = "";
    specsTopbar.classList.remove("scrolled");
    document.body.classList.remove("specs-open");
    specsView.hidden = true;
    hero.hidden = false;

    if (updateHash) {
      history.pushState(null, "", "#");
    }
    document.title = DEFAULT_TITLE;

    ensureRendererAlive(true);
    syncStageTextureWindow(Math.round(state.pos));
    layout();
    renderAll();

    if (!reduceMotionQuery.matches && hero.animate) {
      hero.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: "ease-out" });
    }
    if (window.HeroMotion) {
      window.HeroMotion.init(hero);
      window.HeroMotion.onReturn(hero);
    }
    scheduleAutoplay(AUTO_WAIT);
  }

  document.getElementById("view-full-specs-btn").addEventListener("click", () => {
    if (!N) return;
    const stageBike = BIKES[modN(Math.round(state.pos))];
    const catIdx = stageBike ? CATALOG.findIndex((b) => (b.slug || b.id) === (stageBike.slug || stageBike.id)) : 0;
    openSpecsView(catIdx >= 0 ? catIdx : 0, true);
  });
  document.getElementById("specs-back-btn").addEventListener("click", () => closeSpecsView(true));
  document.getElementById("footer-back-btn").addEventListener("click", () => closeSpecsView(true));

  window.addEventListener("hashchange", () => {
    const hash = window.location.hash;
    if (hash.startsWith("#specs/")) {
      const slug = hash.slice(7);
      const found = CATALOG.findIndex((b) => (b.slug || b.id) === slug);
      if (found >= 0) {
        openSpecsView(found, false);
      } else {
        history.replaceState(null, "", "#");
        if (state.activeView === "specs") closeSpecsView(false);
        else document.title = DEFAULT_TITLE;
      }
    } else if (state.activeView === "specs") {
      closeSpecsView(false);
    }
  });

  // =========================================================================
  // MODALS: 2-BIKE COMPARISON & CONTACT / DEALER
  // =========================================================================

  function populateComparisonTable() {
    const a = CATALOG[Number(compareSelectA.value)];
    const b = CATALOG[Number(compareSelectB.value)];
    if (!a || !b) return;
    const isMetric = state.units === "metric";

    const rows = [
      ["Model Year / Trim", a.marketSpec, b.marketSpec],
      ["MSRP", a.priceDisplay, b.priceDisplay],
      ["Engine Displacement", isMetric ? `${a.engine.displacementCc} cc` : `${ccToCuIn(a.engine.displacementCc)} cu in`, isMetric ? `${b.engine.displacementCc} cc` : `${ccToCuIn(b.engine.displacementCc)} cu in`],
      ["Peak Power", `${a.engine.peakPowerHp} hp @ ${a.engine.peakPowerRpm.toLocaleString()} rpm`, `${b.engine.peakPowerHp} hp @ ${b.engine.peakPowerRpm.toLocaleString()} rpm`],
      ["Peak Torque", isMetric ? `${a.engine.peakTorqueNm} Nm @ ${a.engine.peakTorqueRpm.toLocaleString()} rpm` : `${a.engine.peakTorqueLbFt} lb-ft`, isMetric ? `${b.engine.peakTorqueNm} Nm @ ${b.engine.peakTorqueRpm.toLocaleString()} rpm` : `${b.engine.peakTorqueLbFt} lb-ft`],
      ["Top Speed", a.performance.topSpeedKmh ? (isMetric ? `${a.performance.topSpeedKmh} km/h` : `${kmhToMph(a.performance.topSpeedKmh)} mph`) : "Unlisted", b.performance.topSpeedKmh ? (isMetric ? `${b.performance.topSpeedKmh} km/h` : `${kmhToMph(b.performance.topSpeedKmh)} mph`) : "Unlisted"],
      ["Weight", `${fmtWeight(a.dimensionsWeight.weightKg, isMetric)} — ${a.dimensionsWeight.weightType}`, `${fmtWeight(b.dimensionsWeight.weightKg, isMetric)} — ${b.dimensionsWeight.weightType}`],
      ["Seat Height", fmtLen(a.dimensionsWeight.seatHeightMm, isMetric), fmtLen(b.dimensionsWeight.seatHeightMm, isMetric)],
      ["Wheelbase", fmtLen(a.dimensionsWeight.wheelbaseMm, isMetric), fmtLen(b.dimensionsWeight.wheelbaseMm, isMetric)],
      ["Fuel Tank", isMetric ? `${a.performance.fuelTankL} L` : `${lToGal(a.performance.fuelTankL)} gal`, isMetric ? `${b.performance.fuelTankL} L` : `${lToGal(b.performance.fuelTankL)} gal`]
    ];

    compareTable.innerHTML = `
      <thead>
        <tr>
          <th>Specification</th>
          <th>${a.fullName}</th>
          <th>${b.fullName}</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map(([label, va, vb]) => {
          const diffClass = va !== vb ? "diff" : "";
          return `<tr><th>${label}</th><td class="${diffClass}">${va}</td><td class="${diffClass}">${vb}</td></tr>`;
        }).join("")}
      </tbody>
    `;
  }

  function initModals() {
    const opts = CATALOG.map((b, i) => `<option value="${i}">${b.modelYear} ${b.fullName} (${b.priceDisplay})</option>`).join("");
    compareSelectA.innerHTML = opts;
    compareSelectB.innerHTML = opts;
    contactBikeSelect.innerHTML = opts;

    compareSelectA.addEventListener("change", populateComparisonTable);
    compareSelectB.addEventListener("change", populateComparisonTable);

    document.getElementById("open-compare-btn").addEventListener("click", (e) => {
      state.lastModalTrigger = e.currentTarget;
      compareSelectA.value = String(state.specsBikeIdx);
      compareSelectB.value = String((state.specsBikeIdx + 1) % Math.max(1, CATALOG.length));
      populateComparisonTable();
      compareDialog.showModal();
    });
    document.getElementById("compare-close-btn").addEventListener("click", () => compareDialog.close());
    compareDialog.addEventListener("click", (e) => { if (e.target === compareDialog) compareDialog.close(); });
    compareDialog.addEventListener("close", () => {
      if (state.lastModalTrigger && state.lastModalTrigger.isConnected) state.lastModalTrigger.focus();
      state.lastModalTrigger = null;
    });

    const syncContactDetails = () => {
      const bike = CATALOG[Number(contactBikeSelect.value)] || CATALOG[0];
      if (!bike) return;
      const cw = state.activeView === "specs" && CATALOG[state.specsBikeIdx] === bike
        ? getActiveSpecsColorway(bike)
        : null;
      const priceText = (cw && cw.priceDisplay) || bike.priceDisplay || "";
      const noteText = (cw && cw.priceNote) || bike.priceNote || bike.marketSpec || "";
      const oemUrl = (bike.verification && (bike.verification.oemSourceUrl || (bike.verification.sources && bike.verification.sources[0]))) || "#";
      const dealerUrl = BRAND_DEALER_LOCATORS[bike.brand] || oemUrl;

      if (contactPriceSummary) {
        contactPriceSummary.textContent = `${priceText}${noteText ? ` · ${noteText}` : ""}`;
      }
      if (contactDealerLink) {
        contactDealerLink.href = dealerUrl;
        contactDealerLink.textContent = `Official ${bike.brand} Dealer Locator ↗`;
      }
      if (contactOemLink) {
        contactOemLink.href = oemUrl;
        contactOemLink.textContent = `View ${bike.brand} OEM Model Page ↗`;
      }
    };

    contactBikeSelect.addEventListener("change", syncContactDetails);

    const openContact = (e) => {
      state.lastModalTrigger = e && e.currentTarget instanceof HTMLElement ? e.currentTarget : null;
      if (state.activeView === "specs") {
        contactBikeSelect.value = String(state.specsBikeIdx);
      } else if (N) {
        const stageBike = BIKES[modN(Math.round(state.pos))];
        const catIdx = stageBike ? CATALOG.findIndex((b) => (b.slug || b.id) === (stageBike.slug || stageBike.id)) : 0;
        contactBikeSelect.value = String(Math.max(0, catIdx));
      }
      syncContactDetails();
      clearAutoplay();
      contactDialog.showModal();
    };
    document.getElementById("hero-contact-btn").addEventListener("click", openContact);
    document.getElementById("specs-contact-btn").addEventListener("click", openContact);
    document.getElementById("contact-close-btn").addEventListener("click", () => {
      contactDialog.close();
    });
    contactDialog.addEventListener("click", (e) => {
      if (e.target === contactDialog) {
        contactDialog.close();
      }
    });
    contactDialog.addEventListener("close", () => {
      if (state.lastModalTrigger && state.lastModalTrigger.isConnected) state.lastModalTrigger.focus();
      state.lastModalTrigger = null;
      if (state.activeView === "hero") scheduleAutoplay(AUTO_WAIT);
    });
  }

  // =========================================================================
  // LIFECYCLE, VISIBILITY, WEBGL RESTORE & ASYNC CATALOG BOOTSTRAP
  // =========================================================================

  function attachCanvasListeners(el) {
    if (!el) return;
    el.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      state.renderer = null;
      stopRaf();
      state.anim = null;
      clearAutoplay();
    });

    el.addEventListener("webglcontextrestored", () => {
      if (N) {
        initRenderer();
        state.lastWindowCenter = null;
        syncStageTextureWindow(Math.round(state.pos));
        if (state.activeView === "hero") {
          layout();
          scheduleAutoplay(AUTO_WAIT);
        }
      }
    });
  }

  attachCanvasListeners(canvas);

  window.addEventListener("afterprint", () => {
    if (N && state.activeView === "hero") {
      ensureRendererAlive(true);
      layout();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearAutoplay();
    else {
      if (N && state.activeView === "hero") {
        ensureRendererAlive(true);
        layout();
      }
      scheduleAutoplay(AUTO_WAIT);
    }
  });

  reduceMotionQuery.addEventListener("change", () => {
    if (reduceMotionQuery.matches) {
      clearAutoplay();
      if (state.anim) {
        stopRaf();
        state.pos = state.anim.to;
        state.anim = null;
        state.queued = 0;
        renderAll();
      }
    } else {
      scheduleAutoplay(AUTO_WAIT);
    }
  });

  document.addEventListener("focusin", () => {
    if (isAnyButtonKeyboardFocused()) clearAutoplay();
  });

  document.addEventListener("focusout", () => {
    setTimeout(() => {
      if (!isAnyButtonKeyboardFocused()) scheduleAutoplay(AUTO_WAIT);
    }, 0);
  });

  // =========================================================================
  // LOCAL ASSET LOADER (.webp -> .png) + INDEXEDDB DRAG-AND-DROP MANAGER
  // =========================================================================

  const IDB_NAME = "apex-specs-assets";
  const IDB_STORE = "bike-cutouts";

  function openAssetDb() {
    return new Promise((resolve) => {
      if (!("indexedDB" in window)) return resolve(null);
      try {
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => {
          if (!req.result.objectStoreNames.contains(IDB_STORE)) {
            req.result.createObjectStore(IDB_STORE);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  async function idbGet(key) {
    const db = await openAssetDb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, "readonly");
        const req = tx.objectStore(IDB_STORE).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  async function idbPut(key, value) {
    const db = await openAssetDb();
    if (!db) return;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).put(value, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  async function idbDelete(key) {
    const db = await openAssetDb();
    if (!db) return;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).delete(key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  function tryLoadImage(src, useCors = true) {
    return new Promise((resolve) => {
      const img = new Image();
      if (useCors) img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  async function loadBikeTextureBySlug(bike) {
    const slug = bike.slug || bike.id;
    if (state.loadingPromises.has(slug)) {
      return state.loadingPromises.get(slug);
    }

    const promise = (async () => {
      const cachedBlob = IS_DEV_MODE ? await idbGet(slug) : null;
      if (cachedBlob) {
        const objUrl = URL.createObjectURL(cachedBlob);
        const img = await tryLoadImage(objUrl, false);
        if (img) {
          const entry = {
            canvas: buildTextureFromImage(img, bike),
            isFallback: false,
            isCustom: true,
            assetUrl: objUrl
          };
          state.decodedCache.set(slug, entry);
          if (state.renderer && state.activeWindowSlugs.has(slug)) {
            state.renderer.setTexture(slug, entry.canvas);
            renderBikes();
          }
          updateAssetDropPill();
          if (state.drawerOpen) renderDrawerList();
          return entry;
        }
        URL.revokeObjectURL(objUrl);
      }

      const candidates = Array.from(
        new Set([bike.image, `./assets/bikes/${slug}.webp`, `./assets/bikes/${slug}.png`].filter(Boolean))
      );
      for (const src of candidates) {
        const img = await tryLoadImage(src, true);
        if (img) {
          const entry = {
            canvas: buildTextureFromImage(img, bike),
            isFallback: false,
            isCustom: false,
            assetUrl: src
          };
          state.decodedCache.set(slug, entry);
          if (state.renderer && state.activeWindowSlugs.has(slug)) {
            state.renderer.setTexture(slug, entry.canvas);
            renderBikes();
          }
          updateAssetDropPill();
          if (state.drawerOpen) renderDrawerList();
          return entry;
        }
      }

      if (!IS_DEV_MODE && candidates[0]) {
        await new Promise((res) => setTimeout(res, 900));
        const baseSrc = candidates[0];
        const sep = baseSrc.includes("?") ? "&" : "?";
        const retryImg = await tryLoadImage(`${baseSrc}${sep}retry=1`, true);
        if (retryImg) {
          const entry = {
            canvas: buildTextureFromImage(retryImg, bike),
            isFallback: false,
            isCustom: false,
            assetUrl: baseSrc
          };
          state.decodedCache.set(slug, entry);
          if (state.renderer && state.activeWindowSlugs.has(slug)) {
            state.renderer.setTexture(slug, entry.canvas);
            renderBikes();
          }
          updateAssetDropPill();
          if (state.drawerOpen) renderDrawerList();
          return entry;
        }
      }

      const fallbackEntry = {
        canvas: buildArchitecturalStageMarker(bike),
        isFallback: true,
        isCustom: false,
        assetUrl: null
      };
      state.decodedCache.set(slug, fallbackEntry);
      if (state.renderer && state.activeWindowSlugs.has(slug)) {
        state.renderer.setTexture(slug, fallbackEntry.canvas);
        renderBikes();
      }
      updateAssetDropPill();
      return fallbackEntry;
    })().finally(() => {
      state.loadingPromises.delete(slug);
    });

    state.loadingPromises.set(slug, promise);
    return promise;
  }

  async function handleDroppedOrPickedFile(file, stageIdx) {
    if (!file || !file.type.startsWith("image/") || !N) return;
    const bike = BIKES[stageIdx];
    const slug = bike.slug || bike.id;
    const objUrl = URL.createObjectURL(file);
    const img = await tryLoadImage(objUrl, false);
    if (!img) {
      URL.revokeObjectURL(objUrl);
      return;
    }
    const prev = state.decodedCache.get(slug);
    if (prev && prev.isCustom && prev.assetUrl) {
      URL.revokeObjectURL(prev.assetUrl);
    }
    const entry = {
      canvas: buildTextureFromImage(img, bike),
      isFallback: false,
      isCustom: true,
      assetUrl: objUrl
    };
    state.decodedCache.set(slug, entry);
    if (state.renderer && state.activeWindowSlugs.has(slug)) {
      state.renderer.setTexture(slug, entry.canvas);
    }
    await idbPut(slug, file);
    updateAssetDropPill();
    renderDrawerList();
    if (state.activeView === "hero") renderAll();
    else renderSpecsBikeCanvas();
  }

  if (IS_DEV_MODE) {
    assetDropTrigger.addEventListener("click", () => {
      assetFileInput.value = "";
      assetFileInput.click();
    });

    assetFileInput.addEventListener("change", () => {
      const file = assetFileInput.files && assetFileInput.files[0];
      if (file && N) handleDroppedOrPickedFile(file, modN(Math.round(state.pos)));
    });

    assetClearBtn.addEventListener("click", async () => {
      if (!N) return;
      const bike = BIKES[modN(Math.round(state.pos))];
      const slug = bike.slug || bike.id;
      const prev = state.decodedCache.get(slug);
      if (prev && prev.isCustom && prev.assetUrl) {
        URL.revokeObjectURL(prev.assetUrl);
      }
      state.decodedCache.delete(slug);
      await idbDelete(slug);
      await loadBikeTextureBySlug(bike);
      updateAssetDropPill();
      renderDrawerList();
      if (state.activeView === "hero") renderAll();
      else renderSpecsBikeCanvas();
    });
  }

  async function handleDroppedOrPickedColorwayFile(file, bikeIdx, cwIdx) {
    if (!IS_DEV_MODE || !file || !file.type.startsWith("image/")) return;
    const bike = CATALOG[bikeIdx];
    if (!bike) return;
    const slug = bike.slug || bike.id;
    const colorways = bike.colorways && bike.colorways.length ? bike.colorways : [getActiveSpecsColorway(bike)];
    const cw = colorways[cwIdx] || colorways[0];
    const objUrl = URL.createObjectURL(file);
    const img = await tryLoadImage(objUrl, false);
    URL.revokeObjectURL(objUrl);
    if (!img) return;
    const tex = buildTextureFromImage(img, bike);
    state.colorwayTexCache.set(`${slug}::${cw.id}`, { tex, isFallback: false, isCustom: true });
    await idbPut(`${slug}-${cw.id}`, file);
    if (state.activeView === "specs" && state.specsBikeIdx === bikeIdx && state.specsColorIdx === cwIdx) {
      renderSpecsBikeCanvas();
    }
  }

  let dragDepth = 0;
  if (IS_DEV_MODE) {
    window.addEventListener("dragenter", (e) => {
      if (!e.dataTransfer || !Array.from(e.dataTransfer.types || []).includes("Files")) return;
      e.preventDefault();
      dragDepth++;
      if (state.activeView === "specs") {
        const bike = CATALOG[state.specsBikeIdx];
        if (!bike) return;
        const cw = getActiveSpecsColorway(bike);
        dropOverlayTitleEl.textContent = `Drop ${bike.slug || bike.id}-${cw.id}.webp to preview`;
      } else if (N) {
        const bike = BIKES[modN(Math.round(state.pos))];
        dropOverlayTitleEl.textContent = `Drop ${bike.slug || bike.id}.webp to preview`;
      }
      dropOverlayEl.hidden = false;
    });

    window.addEventListener("dragover", (e) => {
      if (!e.dataTransfer || !Array.from(e.dataTransfer.types || []).includes("Files")) return;
      e.preventDefault();
    });

    window.addEventListener("dragleave", () => {
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) dropOverlayEl.hidden = true;
    });

    window.addEventListener("drop", (e) => {
      if (!e.dataTransfer || !e.dataTransfer.files || !e.dataTransfer.files.length) return;
      e.preventDefault();
      dragDepth = 0;
      dropOverlayEl.hidden = true;
      const file = e.dataTransfer.files[0];
      if (state.activeView === "specs") {
        handleDroppedOrPickedColorwayFile(file, state.specsBikeIdx, state.specsColorIdx);
      } else if (N) {
        handleDroppedOrPickedFile(file, modN(Math.round(state.pos)));
      }
    });
  }

  async function loadTyreMetrics() {
    try {
      const res = await fetch("./assets/bikes/tyre-metrics.json", { cache: "no-cache" });
      if (!res.ok) return;
      const metrics = await res.json();
      if (!metrics || typeof metrics !== "object") return;
      CATALOG.forEach((bike) => {
        const entry = metrics[bike.slug || bike.id];
        if (!entry || typeof entry !== "object") return;
        if (typeof entry.rearTyreXRatio === "number") bike.rearTyreXRatio = entry.rearTyreXRatio;
        if (typeof entry.frontTyreXRatio === "number") bike.frontTyreXRatio = entry.frontTyreXRatio;
      });
    } catch {
      // Ignore if tyre-metrics.json is absent
    }
  }

  async function loadCatalogData() {
    const manifestRes = await fetch("./data/manifest.json", { cache: "no-cache" });
    if (!manifestRes.ok) throw new Error(`Failed loading manifest.json (${manifestRes.status})`);
    const manifest = await manifestRes.json();
    if (manifest.siteBrand) SITE_BRAND = manifest.siteBrand;
    if (typeof manifest.maxStagePlaylist === "number") MAX_STAGE_PLAYLIST = manifest.maxStagePlaylist;

    heroBrandEl.innerHTML = `${SITE_BRAND}<sup>®</sup>`;
    document.getElementById("specs-topbar-brand").innerHTML = `${SITE_BRAND}<sup>®</sup>`;

    const files = (manifest.categories || []).map((c) => c.file).filter(Boolean);
    const arrays = await Promise.all(
      files.map(async (file) => {
        const res = await fetch(file, { cache: "no-cache" });
        if (!res.ok) throw new Error(`Failed loading ${file} (${res.status})`);
        return res.json();
      })
    );
    CATALOG = arrays.flat();
    const featured = CATALOG.filter((b) => b.featured);
    BIKES = (featured.length ? featured : CATALOG.slice(0, 8)).slice(0, MAX_STAGE_PLAYLIST);
    N = BIKES.length;
    BIKE_RGBS = BIKES.map((b) => hexToRgb(b.pageColor));
    BIKE_ACCENTS = BIKES.map((b) => hexToRgb(b.accentColor || "#FFE100"));
  }

  window.__APEX_DEBUG__ = {
    getGpuTextureCount: () => (state.renderer ? state.renderer.getTextureCount() : 0),
    getWindowSlugs: () => Array.from(state.activeWindowSlugs),
    getStageSlugs: () => BIKES.map((b) => b.slug || b.id),
    getCatalogCount: () => CATALOG.length
  };

  function reveal() {
    if (state.revealed) return;
    state.revealed = true;
    hero.classList.remove("pending");

    if (state.activeView === "specs") {
      openSpecsView(state.specsBikeIdx, false);
      return;
    }

    if (!reduceMotionQuery.matches) {
      const targets = [
        [wordEl, 0],
        [canvas, 60],
        [navEl, 120],
        [prevBtn, 150],
        [nextBtn, 150],
        [panelEl, 150]
      ];
      for (let i = 0; i < targets.length; i++) {
        const [el, delay] = targets[i];
        if (el && el.animate) {
          el.animate(
            [{ opacity: 0, translate: "0 16px" }, { opacity: 1, translate: "0 0" }],
            { duration: 850, delay, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" }
          );
        }
      }
    }

    if (window.HeroMotion) {
      window.HeroMotion.init(hero);
      window.HeroMotion.onReveal(hero);
    }

    scheduleAutoplay(FIRST_WAIT);
  }

  async function bootstrap() {
    const fontPromise = document.fonts
      ? document.fonts.load('450 100px "Albert Sans"').catch(() => {})
      : Promise.resolve();

    try {
      await loadCatalogData();
    } catch (err) {
      console.error("Failed loading modular bike catalog:", err);
      return;
    }

    if (!N) return;
    await loadTyreMetrics();

    initRenderer();
    buildDrawer();
    initModals();
    updateStageNavigationUI();

    const initialHash = window.location.hash;
    if (initialHash.startsWith("#specs/")) {
      const slug = initialHash.slice(7);
      const found = CATALOG.findIndex((b) => (b.slug || b.id) === slug);
      if (found >= 0) {
        state.specsBikeIdx = found;
        state.activeView = "specs";
        const inStage = BIKES.findIndex((b) => (b.slug || b.id) === slug);
        if (inStage >= 0) state.pos = inStage;
      } else {
        history.replaceState(null, "", "#");
        document.title = DEFAULT_TITLE;
      }
    } else {
      document.title = DEFAULT_TITLE;
    }

    layout();
    new ResizeObserver(() => {
      if (state.activeView === "hero") layout();
      else {
        renderSpecsBikeCanvas();
        drawHotspotLeader();
      }
    }).observe(document.body);

    const failsafe = setTimeout(() => requestAnimationFrame(reveal), 3000);

    await fontPromise;
    fitAllWords();
    if (state.activeView === "hero") layout();

    // Wait briefly for center & adjacent sliding-window textures before reveal
    const windowWait = Promise.all(
      Array.from(state.activeWindowSlugs).map((slug) => {
        const bike = BIKES.find((b) => (b.slug || b.id) === slug);
        return bike ? loadBikeTextureBySlug(bike) : Promise.resolve();
      })
    );

    await Promise.race([
      windowWait,
      new Promise((res) => setTimeout(res, 1500))
    ]);

    clearTimeout(failsafe);
    requestAnimationFrame(reveal);
  }

  bootstrap();
})();
