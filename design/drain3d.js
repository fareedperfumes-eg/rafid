/* ==========================================================================
   مَجْرَى — drain3d.js
   A hand-written WebGL section through a drained field: two parallel pipe
   drains under a falling water table, drawn to a Hooghoudt solve. No
   libraries, no textures, no CDN.

   Stated problem (every number on screen comes from these):
     K = 1.00 m/day (sandy loam) · drain depth 1.20 m below ground
     D = 4.00 m from drain level to the impermeable layer
     design discharge q = 10.0 mm/day = 0.010 m/day
     water table held 0.60 m above the drains at the midpoint
     Hooghoudt:  q = 4 K h² / L² + 8 K D h / L²
   Derived: spacing for the design discharge L = 45.4 m; the same field at
   L = 40 m removes 12.9 mm/day; flow to one drain 0.227 m³/day per metre.

   Contract (same as hero3d.js, pump3d.js, dam3d.js and network3d.js):
     RafidDrain3D.mount(element, options) -> { stats, still(), retint(), pause(), resume(), destroy() }
     auto-mounts every [data-rafid-drain3d] on load.
   ========================================================================== */
(function (global) {
  "use strict";

  /* ---------------------------------------------------------------- model */
  var MODEL = {
    K: 1.00,           /* m/day   saturated conductivity */
    drainDepth: 1.20,  /* m       drain invert below ground surface */
    D: 4.00,           /* m       drain level to the impermeable layer */
    h: 0.60,           /* m       water table above the drains at midspan */
    qDesign: 0.010,    /* m/day   design discharge, 10.0 mm/day */
    impTh: 0.40        /* m       thickness of the impermeable layer drawn */
  };

  /* Hooghoudt, steady state, two parallel drains: q in m/day */
  function qOf(L, m) {
    return (4 * m.K * m.h * m.h + 8 * m.K * m.D * m.h) / (L * L);
  }
  function solve(m) {
    var num = 4 * m.K * m.h * m.h + 8 * m.K * m.D * m.h;
    var L = Math.sqrt(num / m.qDesign);
    return {
      num: num, L: L, q: m.qDesign, qmm: m.qDesign * 1000,
      Lref: 40, qRef: num / 1600, qRefmm: (num / 1600) * 1000,
      perMetre: m.qDesign * L / 2,
      wt: m.drainDepth - m.h,
      imperm: -(m.drainDepth + m.D)
    };
  }

  /* --------------------------------------------------------- geometry ----- */
  /* 1 unit = 1 m vertically; 0.30 units per metre along the section so a
     45 m spacing fits a frame that is wider than it is tall */
  var SX = 0.30, X0 = -1.2, ZB = -1.9;
  function dx(x) { return X0 + x * SX; }
  function wtAt(x, s, m) {
    var u = (x / s.L) * 2 - 1;
    var c = 1 - u * u;
    return -m.drainDepth + m.h * Math.sqrt(c > 0 ? c : 0);
  }

  function box(m, x0, x1, y0, y1, z0, z1) {
    quad(m, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]);
    quad(m, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]);
    quad(m, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]);
    quad(m, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]);
    quad(m, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]);
  }

  /* The section is a soil body: one mass from the ground surface down to the
     impermeable layer, cut at z = 0. The water table is a line inside it and
     the saturated zone is the same soil, darker, in front of the cut face. */
  var SEG = 26, ZF = 0.012, ZD = 0.030, ZL = 0.045;
  function buildSoil(m, s) {
    var g = mesh(), bottom = s.imperm - m.impTh;
    var xL = dx(0) - 1.5, xR = dx(s.L) + 1.5;
    quad(g, [xL, 0, ZB], [xR, 0, ZB], [xR, 0, 0], [xL, 0, 0], [0, 1, 0]);             /* ground surface */
    quad(g, [xL, bottom, 0], [xR, bottom, 0], [xR, 0, 0], [xL, 0, 0], [0, 0, 1]);      /* the cut face */
    quad(g, [xR, bottom, 0], [xR, bottom, ZB], [xR, 0, ZB], [xR, 0, 0], [1, 0, 0]);    /* right side */
    quad(g, [xL, bottom, ZB], [xL, bottom, 0], [xL, 0, 0], [xL, 0, ZB], [-1, 0, 0]);   /* left side */
    quad(g, [xL, bottom, ZB], [xR, bottom, ZB], [xR, 0, ZB], [xL, 0, ZB], [0, 0, -1]); /* back */
    quad(g, [xL, bottom, ZB], [xR, bottom, ZB], [xR, bottom, 0], [xL, bottom, 0], [0, -1, 0]);
    return g;
  }

  /* the saturated part of the same soil: from the impermeable layer up to the
     water table, drawn just in front of the cut face so it reads as wetter
     ground rather than as a body of water standing in a hole */
  function buildSaturated(m, s) {
    var g = mesh(), i, xa, xb, ya, yb, base = s.imperm;
    for (i = 0; i < SEG; i++) {
      xa = (s.L / SEG) * i; xb = (s.L / SEG) * (i + 1);
      ya = wtAt(xa, s, m); yb = wtAt(xb, s, m);
      quad(g, [dx(xa), base, ZF], [dx(xb), base, ZF], [dx(xb), yb, ZF], [dx(xa), ya, ZF], [0, 0, 1]);
    }
    return g;
  }

  /* the impermeable layer, as its own band across the bottom of the cut */
  function buildImperm(m, s) {
    var g = mesh(), xL = dx(0) - 1.5, xR = dx(s.L) + 1.5, y = s.imperm, b = s.imperm - m.impTh;
    quad(g, [xL, y, ZF], [xR, y, ZF], [xR, b, ZF], [xL, b, ZF], [0, 0, 1]);
    quad(g, [xL, y, ZB], [xR, y, ZB], [xR, y, 0], [xL, y, 0], [0, 1, 0]);
    quad(g, [xL, b, ZB], [xL, b, 0], [xL, y, 0], [xL, y, ZB], [-1, 0, 0]);
    quad(g, [xR, b, 0], [xR, b, ZB], [xR, y, ZB], [xR, y, 0], [1, 0, 0]);
    return g;
  }

  /* the two drains, seen as bores on the cut face, each in its gravel surround */
  function buildDrains(m, s) {
    var g = mesh(), xs = [0, s.L], i, x, r = 0.16, R = 0.33;
    for (i = 0; i < xs.length; i++) {
      x = dx(xs[i]);
      cyl(g, "z", [x, -m.drainDepth, ZD], [x, -m.drainDepth, ZD + 0.05], R, R, 16);
      cyl(g, "z", [x, -m.drainDepth, ZD + 0.06], [x, -m.drainDepth, ZD + 0.10], r, r, 14);
    }
    return g;
  }

  /* section lines: ground, the water table with its free-surface symbol, the
     drain invert, and the flow paths into each drain */
  function buildLines(m, s) {
    var v = [], i, xa, xb, x, n, k;
    function seg(a, b) { v.push(a[0], a[1], a[2], b[0], b[1], b[2]); }
    seg([dx(0) - 1.5, 0, ZL], [dx(s.L) + 1.5, 0, ZL]);
    for (i = 0; i < SEG; i++) {
      xa = (s.L / SEG) * i; xb = (s.L / SEG) * (i + 1);
      seg([dx(xa), wtAt(xa, s, m), ZL], [dx(xb), wtAt(xb, s, m), ZL]);
    }
    seg([dx(0), -m.drainDepth, ZL], [dx(s.L), -m.drainDepth, ZL]);
    /* free-surface symbol at midspan: a triangle standing on the water table */
    var xm = s.L / 2, ym = wtAt(xm, s, m), xc = dx(xm);
    seg([xc - 0.26, ym + 0.30, ZL], [xc + 0.26, ym + 0.30, ZL]);
    seg([xc - 0.26, ym + 0.30, ZL], [xc, ym, ZL]);
    seg([xc + 0.26, ym + 0.30, ZL], [xc, ym, ZL]);
    /* flow paths into each drain */
    for (n = 0; n < 2; n++) {
      var xd = dx(n ? s.L : 0), dir = n ? 1 : -1;
      for (k = 0; k < 2; k++) {
        var hx = xd + dir * (0.62 + k * 0.52), hy = -m.drainDepth + 0.46 + k * 0.32;
        seg([hx, hy, ZL], [xd + dir * 0.30, -m.drainDepth + 0.14, ZL]);
        seg([xd + dir * 0.30, -m.drainDepth + 0.14, ZL], [xd + dir * 0.46, -m.drainDepth + 0.26, ZL]);
        seg([xd + dir * 0.30, -m.drainDepth + 0.14, ZL], [xd + dir * 0.40, -m.drainDepth + 0.36, ZL]);
      }
    }
    return new Float32Array(v);
  }

  /* ---------------------------------------------------------------- shaders */
  /* one extra program: the flow particles on the water table, shared shape
     with network3d.js */
  var VS_FLOW = [
    "attribute vec3 aPos; uniform mat4 uVP; uniform mat4 uModel; uniform float uTime;",
    "varying vec2 vUv; varying vec3 vP;",
    "void main(){ vP = aPos; vUv = vec2(aPos.x * 0.18 + uTime * 0.05, aPos.z * 0.4);",
    "  gl_Position = uVP * uModel * vec4(aPos, 1.0); }"
  ].join("\n");
  var FS_FLOW = [
    "precision highp float; varying vec2 vUv; varying vec3 vP;",
    "uniform vec3 uColor; uniform vec3 uLight; uniform float uAlpha;",
    "void main(){ float s = smoothstep(0.55, 1.0, sin(vUv.x * 6.2831) * 0.5 + 0.5);",
    "  vec3 c = uColor * (0.72 + 0.28 * s); gl_FragColor = vec4(c, uAlpha * (0.55 + 0.45 * s)); }"
  ].join("\n");

  /* ---- shared core: math, mesh, shaders, tokens, stylesheet ---- */
  var CORE = global.Rafid3DCore;
  if (!CORE) throw new Error("Rafid3DCore must load before drain3d.js");
  var mat4 = CORE.math.mat4, ident = CORE.math.ident, perspective = CORE.math.perspective,
      lookAt = CORE.math.lookAt, mul = CORE.math.mul, project = CORE.math.project;
  var mesh = CORE.mesh.mesh, push = CORE.mesh.push, tri = CORE.mesh.tri, quad = CORE.mesh.quad,
      merge = CORE.mesh.merge, cyl = CORE.mesh.cyl, annulus = CORE.mesh.annulus;
  var compile = CORE.gl.compile, program = CORE.gl.program, buffer = CORE.gl.buffer, upload = CORE.gl.upload;
  var readTokens = CORE.tokens.readTokens, rgb = CORE.tokens.rgb, mixc = CORE.tokens.mixc, shade = CORE.tokens.shade;
  var ensureCss = CORE.css.ensure;
  var VS_SOLID = CORE.shaders.VS_SOLID, FS_SOLID = CORE.shaders.FS_SOLID,
      VS_SKY = CORE.shaders.VS_SKY, FS_SKY = CORE.shaders.FS_SKY,
      VS_LINE = CORE.shaders.VS_LINE, FS_LINE = CORE.shaders.FS_LINE;

  /* ------------------------------------------------------------- chart ---- */
  /* Two panels, both from the same solve: the water table between the drains,
     and q against spacing with the design point marked. */
  function chartSVG(m, s) {
    var W = 252, H = 140;
    var L = 36, R = 152, T = 20, B = 104;
    var top = 0.15, bot = -1.45;
    function X(x) { return L + (x / s.L) * (R - L); }
    function Y(y) { return B - ((y - bot) / (top - bot)) * (B - T); }
    var g = [], i, x, y, pts = [];
    for (y = -1.2; y <= 0.01; y += 0.6) {
      g.push('<path d="M' + L + " " + Y(y).toFixed(1) + "L" + R + " " + Y(y).toFixed(1) + '" stroke="var(--border,rgba(124,199,242,.12))" stroke-width="1"/>');
      g.push('<text class="rp3d-m" x="' + (L - 4) + '" y="' + (Y(y) + 3.5).toFixed(1) + '" text-anchor="end" font-size="9">' + y.toFixed(1) + "</text>");
    }
    for (i = 0; i <= 2; i++) {
      g.push('<text class="rp3d-m" x="' + X(s.L / 2 * i).toFixed(1) + '" y="' + (B + 12) + '" text-anchor="middle" font-size="9">' +
        (i === 2 ? "m" : (i ? (s.L / 2).toFixed(1) : "0")) + "</text>");
    }
    /* ground and drain invert */
    g.push('<path d="M' + L + " " + Y(0).toFixed(1) + "L" + R + " " + Y(0).toFixed(1) + '" stroke="var(--border-strong,#6b8598)" stroke-width="1.2"/>');
    g.push('<path d="M' + L + " " + Y(-m.drainDepth).toFixed(1) + "L" + R + " " + Y(-m.drainDepth).toFixed(1) +
      '" stroke="var(--accent,#2fd3c0)" stroke-width="1" stroke-dasharray="3 3" opacity=".8"/>');
    /* the water table */
    for (i = 0; i <= 40; i++) {
      x = (s.L / 40) * i;
      pts.push((i ? "L" : "M") + X(x).toFixed(1) + " " + Y(wtAt(x, s, m)).toFixed(1));
    }
    g.push('<path d="' + pts.join("") + '" fill="none" stroke="var(--viz-line,#7cc7f2)" stroke-width="1.8"/>');
    /* h at midspan */
    x = s.L / 2;
    g.push('<path d="M' + X(x).toFixed(1) + " " + Y(-m.drainDepth).toFixed(1) + "L" + X(x).toFixed(1) + " " + Y(wtAt(x, s, m)).toFixed(1) +
      '" stroke="var(--sky-100,#cfebfb)" stroke-width="1" stroke-dasharray="2 2"/>');
    g.push('<circle cx="' + X(x).toFixed(1) + '" cy="' + Y(wtAt(x, s, m)).toFixed(1) + '" r="2.8" fill="var(--accent,#2fd3c0)"/>');
    g.push('<text class="rp3d-m is-key" x="' + (X(x) + 5).toFixed(1) + '" y="' + (Y(wtAt(x, s, m)) - 5).toFixed(1) + '" font-size="9.5">h ' + m.h.toFixed(2) + "</text>");
    /* right panel: q against spacing */
    var l0 = 18, l1 = 66, q0 = 0, q1 = 30, A = 168, Bx = 242, C2 = 104, D2 = 20;
    function QX(Lv) { return A + ((Lv - l0) / (l1 - l0)) * (Bx - A); }
    function QY(q) { return C2 - ((q - q0) / (q1 - q0)) * (C2 - D2); }
    var qp = [];
    for (i = 0; i <= 40; i++) {
      var Lv = l0 + (l1 - l0) * i / 40;
      qp.push((i ? "L" : "M") + QX(Lv).toFixed(1) + " " + QY(Math.min(q1, qOf(Lv, m) * 1000)).toFixed(1));
    }
    g.push('<path d="' + qp.join("") + '" fill="none" stroke="var(--viz-line,#7cc7f2)" stroke-width="1.6"/>');
    g.push('<path d="M' + A + " " + QY(10).toFixed(1) + "L" + Bx + " " + QY(10).toFixed(1) +
      '" stroke="var(--accent,#2fd3c0)" stroke-width="1" stroke-dasharray="3 3" opacity=".8"/>');
    g.push('<circle cx="' + QX(s.L).toFixed(1) + '" cy="' + QY(10).toFixed(1) + '" r="2.8" fill="var(--accent,#2fd3c0)"/>');
    g.push('<text class="rp3d-m is-key" x="' + (QX(s.L) - 4).toFixed(1) + '" y="' + (QY(10) - 5).toFixed(1) + '" text-anchor="end" font-size="8.5">' + s.L.toFixed(1) + "</text>");
    g.push('<text class="rp3d-m" x="' + A + '" y="' + (D2 - 6) + '" font-size="8.5">q mm/d</text>');
    g.push('<text class="rp3d-m" x="' + Bx + '" y="' + (C2 + 12) + '" text-anchor="end" font-size="8.5">L m</text>');
    return '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="منسوب الماء بين المصرفين، وتصريف التصميم مقابل المسافة بين المصارف">' + g.join("") + "</svg>";
  }

  function hudHTML(m, s) {
    function row(k, v, unit) {
      return "<div><span>" + k + "</span><b>" + v + (unit ? " " + unit : "") + "</b></div>";
    }
    return row("K", m.K.toFixed(2), "m/d") + row("D", m.D.toFixed(2), "m") +
      row("h", m.h.toFixed(2), "m") + row("L", s.L.toFixed(1), "m") +
      row("q", s.qmm.toFixed(1), "mm/d");
  }

  /* ------------------------------------------------------- fallback (SVG) -- */
  function fallbackSVG(m, s, compact) {
    var L = compact
      ? { W: 420, H: 470, x0: 30, sx: 7.4, y0: 150, sy: 34 }
      : { W: 760, H: 400, x0: 90, sx: 12.6, y0: 150, sy: 46 };
    function X(x) { return L.x0 + x * L.sx; }
    function Y(y) { return L.y0 - y * L.sy; }
    var P = [], i, x, pts = [], base = s.imperm;
    P.push('<path d="M' + X(0) + " " + Y(0) + "L" + X(s.L) + " " + Y(0) + "L" + X(s.L) + " " + Y(base - m.impTh) +
      "L" + X(0) + " " + Y(base - m.impTh) + 'Z" fill="var(--surface-3,#0d2a42)" opacity=".55"/>');
    for (i = 0; i <= 40; i++) {
      x = (s.L / 40) * i;
      pts.push((i ? "L" : "M") + X(x).toFixed(1) + " " + Y(wtAt(x, s, m)).toFixed(1));
    }
    P.push('<path d="' + pts + "L" + X(s.L) + " " + Y(base) + "L" + X(0) + " " + Y(base) + 'Z" fill="var(--water-600,#0b6fa4)" opacity=".55"/>');
    P.push('<path d="' + pts + '" fill="none" stroke="var(--sky-100,#cfebfb)" stroke-width="2"/>');
    P.push('<path d="M' + X(0) + " " + Y(0) + "L" + X(s.L) + " " + Y(0) + '" stroke="var(--border-strong,#6b8598)" stroke-width="2"/>');
    P.push('<path d="M' + X(0) + " " + Y(base) + "L" + X(s.L) + " " + Y(base) + '" stroke="var(--fg-subtle,#8299ac)" stroke-width="2" stroke-dasharray="5 4"/>');
    P.push('<path d="M' + X(0) + " " + Y(-m.drainDepth) + "L" + X(s.L) + " " + Y(-m.drainDepth) + '" stroke="var(--accent,#2fd3c0)" stroke-width="1" stroke-dasharray="3 3" opacity=".8"/>');
    for (i = 0; i < 2; i++) {
      x = i ? s.L : 0;
      P.push('<circle cx="' + X(x).toFixed(1) + '" cy="' + Y(-m.drainDepth).toFixed(1) + '" r="6" fill="var(--accent,#2fd3c0)"/>');
      P.push('<circle cx="' + X(x).toFixed(1) + '" cy="' + Y(-m.drainDepth).toFixed(1) + '" r="2.6" fill="var(--navy-950,#04101f)"/>');
    }
    P.push('<text class="rp3d-m is-key" x="' + (X(s.L / 2)).toFixed(1) + '" y="' + (Y(wtAt(s.L / 2, s, m)) - 10).toFixed(1) + '" text-anchor="middle" font-size="13">h ' + m.h.toFixed(2) + " m</text>");
    P.push('<text class="rp3d-m" x="' + X(0) + '" y="' + (Y(0) - 8) + '" font-size="12">GL 0.00</text>');
    P.push('<text class="rp3d-m" x="' + X(0) + '" y="' + (Y(-m.drainDepth) + 18) + '" font-size="12">drain ' + (-m.drainDepth).toFixed(2) + "</text>");
    P.push('<text class="rp3d-m" x="' + X(0) + '" y="' + (Y(base) + 18) + '" font-size="12">impermeable ' + base.toFixed(2) + "</text>");
    P.push('<text class="rp3d-m is-key" x="' + X(0) + '" y="' + (L.y0 + 60) + '" font-size="12">L ' + s.L.toFixed(1) + " m · q " +
      s.qmm.toFixed(1) + " mm/d · K " + m.K.toFixed(2) + " m/d · D " + m.D.toFixed(2) + " m</text>");
    P.push('<svg x="' + (L.W - 270) + '" y="' + (L.H - 170) + '" width="260" height="150" viewBox="0 0 252 140">' +
      chartSVG(m, s).replace(/^<svg[^>]*>|<\/svg>$/g, "") + "</svg>");
    return '<svg class="rp3d-fb" viewBox="0 0 ' + L.W + " " + L.H + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' +
      ("مقطع حقل مصفّى: المسافة بين المصرفين " + s.L.toFixed(1) + " م، تصريف التصميم " + s.qmm.toFixed(1) + " مم/يوم") + '">' + P.join("") + "</svg>";
  }

  /* ------------------------------------------------------------------ mount */
  function mount(el, options) {
    options = options || {};
    /* a page that mounts the scene itself and the module's own auto-mount both
       reach here: inject once per container, never twice */
    if (el.querySelector(".rh3d-canvas,.rp3d-fb,.rh3d-fb")) {
      return el._rd3d || el._rh3d || el._rw3d ||
        { duplicate: true, stats: { drawCalls: 0, triangles: 0, frames: 0, avgFrameMs: 0 },
          still: function () { return null; }, retint: function () {}, pause: function () {},
          resume: function () {}, destroy: function () { el.innerHTML = ""; } };
    }

    ensureCss();
    var model = {}, k;
    for (k in MODEL) model[k] = MODEL[k];
    if (options.model) for (k in options.model) model[k] = options.model[k];
    var s = solve(model);

    var reduce = global.matchMedia ? global.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
    var small = Math.min(global.innerWidth || 1024, global.innerHeight || 768) < 620;

    el.classList.add("rh3d");
    if (!el.style.height && !el.clientHeight) el.style.height = small ? "320px" : "470px";

    if (global.IntersectionObserver && !options.eager) {
      var r0 = el.getBoundingClientRect(), vh = global.innerHeight || 800;
      if (r0.width > 0 && (r0.top > vh * 1.15 || r0.bottom < -vh * 0.15)) {
        var stub = {
          deferred: true, hydraulics: s, model: model,
          stats: { drawCalls: 0, triangles: 0, frames: 0, avgFrameMs: 0 },
          still: function () { return null; }, retint: function () {},
          pause: function () {}, resume: function () {},
          destroy: function () { if (dObs) dObs.disconnect(); el.innerHTML = ""; }
        };
        var dObs = new IntersectionObserver(function (en) {
          if (!en[0].isIntersecting) return;
          dObs.disconnect();
          var o2 = {}, kk;
          for (kk in options) o2[kk] = options[kk];
          o2.eager = true;
          var real = mount(el, o2);
          if (el._rdr3d === stub) el._rdr3d = real;
        }, { rootMargin: "240px" });
        dObs.observe(el);
        return stub;
      }
    }

    var canvas = document.createElement("canvas");
    canvas.className = "rh3d-canvas";
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "مقطع حقل مصفّى: المسافة بين المصرفين " + s.L.toFixed(1) +
      " م، تصريف التصميم " + s.qmm.toFixed(1) + " مم/يوم");
    el.appendChild(canvas);

    var lost = false;
    canvas.addEventListener("webglcontextlost", function (ev) {
      ev.preventDefault();
      lost = true;
      try { canvas.remove(); } catch (e) {}
      if (!el.querySelector(".rp3d-fb")) {
        el.insertAdjacentHTML("afterbegin", fallbackSVG(model, s, small));
        el.insertAdjacentHTML("beforeend", '<span class="rh3d-note">نسخة ثابتة · سياق WebGL انقطع</span>');
      }
      el.setAttribute("data-rh3d", "fallback");
    }, false);

    var gl = null;
    try {
      gl = canvas.getContext("webgl", { antialias: true, alpha: false, depth: true, preserveDrawingBuffer: true })
        || canvas.getContext("experimental-webgl");
    } catch (e) { gl = null; }

    if (!gl) {
      canvas.remove();
      el.insertAdjacentHTML("afterbegin", fallbackSVG(model, s, small));
      el.insertAdjacentHTML("beforeend", '<span class="rh3d-note">نسخة ثابتة · WebGL غير متاح</span>');
      el.setAttribute("data-rh3d", "fallback");
      return {
        fallback: true, hydraulics: s, model: model, stats: { drawCalls: 0, triangles: 0, frames: 0, avgFrameMs: 0 },
        still: function () { return null; }, retint: function () {},
        pause: function () {}, resume: function () {}, destroy: function () { el.innerHTML = ""; }
      };
    }

    var pSolid = program(gl, VS_SOLID, FS_SOLID, ["aPos", "aNrm"],
      ["uVP", "uModel", "uCam", "uLight", "uColor", "uSun", "uFog", "uAccent", "uKind", "uCut", "uAlpha"]);
    var pSky = program(gl, VS_SKY, FS_SKY, ["aPos"], ["uTop", "uBottom", "uHaze"]);
    var pFlow = program(gl, VS_FLOW, FS_FLOW, ["aPos"], ["uVP", "uModel", "uColor", "uLight", "uTime", "uAlpha"]);
    var pLine = program(gl, VS_LINE, FS_LINE, ["aPos"], ["uVP", "uColor", "uAlpha"]);

    var gSoil = upload(gl, buildSoil(model, s));
    var gSat = upload(gl, buildSaturated(model, s));
    var gImperm = upload(gl, buildImperm(model, s));
    var gDrains = upload(gl, buildDrains(model, s));
    var dims = buildLines(model, s);
    var bDim = buffer(gl, dims);
    var bSky = buffer(gl, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));

    var proj = mat4(), view = mat4(), vp = mat4(), model4 = ident(mat4());
    var W = 1, H = 1, scale = 1, camPos = [0, 0, 0], narrow = false, short = false, tiny = false;
    var st = { yaw: 0.10, pitch: 0.16, tYaw: 0, tPitch: 0, time: 0, frames: 0, sum: 0, avg: 16 };
    var stats = { drawCalls: 6, triangles: gSoil.tris + gSat.tris + gImperm.tris + gDrains.tris };
    var T, C;
    function retint() {
      T = readTokens(el);
      C = {
        soil: shade(T, 0.10),
        soilDry: shade(T, 0.10),
        imperm: mixc(rgb(T.surface), rgb(T.navyDeep), 0.45),
        water: mixc(rgb(T.waterDeep), rgb(T.navyDeep), 0.30),
        drain: mixc(rgb(T.accent), rgb(T.navyDeep), 0.25),
        line: rgb(T.accent),
        fog: mixc(rgb(T.navyDeep), rgb(T.navy), 0.55),
        sun: mixc([1, 1, 1], rgb(T.waterLight), 0.45),
        light: (function () { var v = [0.35, 0.88, 0.45], L = Math.hypot(v[0], v[1], v[2]); return [v[0] / L, v[1] / L, v[2] / L]; })()
      };
      stats.tokens = { water: T.water, accent: T.accent, fg: T.fg };
    }
    retint();
    var themeObs = null;
    if (global.MutationObserver) {
      themeObs = new MutationObserver(function () { retint(); frame(st.time); });
      themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    }

    var hud = document.createElement("div");
    hud.className = "rh3d-hud";
    hud.innerHTML = hudHTML(model, s);
    hud.style.insetBlockStart = "auto";
    hud.style.insetBlockEnd = "var(--sp-3,.75rem)";
    el.appendChild(hud);
    var chart = document.createElement("div");
    chart.className = "rh3d-chart";
    chart.innerHTML = chartSVG(model, s);
    el.appendChild(chart);

    var lv = [
      { t: "GL 0.00", x: dx(0) - 1.1, y: 0.10, under: false },
      { t: "WT " + (-s.wt).toFixed(2), x: dx(s.L * 0.5), y: wtAt(s.L * 0.5, s, model) + 0.42, under: false },
      { t: "drain " + (-model.drainDepth).toFixed(2), x: dx(s.L), y: -model.drainDepth - 0.34, under: true },
      { t: "impermeable " + s.imperm.toFixed(2), x: dx(s.L * 0.62), y: s.imperm - model.impTh - 0.10, under: true }
    ], labs = [], lk;
    for (lk = 0; lk < lv.length; lk++) {
      var dv = document.createElement("div");
      dv.className = "rh3d-lab";
      dv.textContent = lv[lk].t;
      el.appendChild(dv);
      labs.push(dv);
    }
    function placeLabels() {
      var used = [], i, q, dd, p2, w, h, lx, base, placed, c, ty;
      var bandTop = narrow ? H - ((chart && chart.offsetHeight ? chart.offsetHeight : 0) + 14) : H;
      if (chart && chart.offsetHeight) used.push({ x: chart.offsetLeft - 4, y: chart.offsetTop - 4, w: chart.offsetWidth + 8, h: chart.offsetHeight + 8 });
      if (hud && hud.offsetHeight && hud.offsetParent) used.push({ x: hud.offsetLeft - 4, y: hud.offsetTop - 4, w: hud.offsetWidth + 8, h: hud.offsetHeight + 8 });
      function hits(r) {
        for (var j = 0; j < used.length; j++) {
          var u = used[j];
          if (r.x < u.x + u.w && r.x + r.w > u.x && r.y < u.y + u.h && r.y + r.h > u.y) return true;
        }
        return false;
      }
      for (i = 0; i < lv.length; i++) {
        q = lv[i]; dd = labs[i];
        if (!q || !dd) continue;
        p2 = project(vp, [q.x, q.y, 0], W, H);
        if (!p2 || !(p2.x > -60 && p2.x < W + 60 && p2.y > -30 && p2.y < H + 30)) { dd.style.opacity = "0"; continue; }
        w = dd.offsetWidth; h = dd.offsetHeight;
        lx = Math.max(8, Math.min(W - w - 8, p2.x - w / 2));
        base = q.under ? p2.y : p2.y - h;
        placed = null;
        for (c = 0; c < 7; c++) {
          ty = base + [0, h + 4, -(h + 4), 2 * (h + 4), -2 * (h + 4), 3 * (h + 4), -3 * (h + 4)][c];
          ty = Math.max(4, Math.min(bandTop - h - 2, ty));
          if (!hits({ x: lx, y: ty, w: w, h: h })) { placed = ty; break; }
        }
        if (placed === null) { dd.style.opacity = "0"; continue; }
        used.push({ x: lx, y: placed, w: w, h: h });
        dd.style.opacity = "1";
        dd.style.transform = "translate(" + lx + "px," + placed + "px)";
      }
    }

    function resize() {
      var r = el.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width));
      H = Math.max(1, Math.round(r.height));
      narrow = W < 560;
      short = H < 300;
      tiny = H < 240;
      el.classList.toggle("rh3d--narrow", narrow);
      el.classList.toggle("rh3d--short", short);
      el.classList.toggle("rh3d--tiny", tiny);
      var chEst = Math.round(W * (narrow ? 0.44 : 0.32) * 0.565 + 14);
      el.classList.toggle("rh3d--nochart", chEst > H * 0.50 || H - chEst < 96);
      if (chart) chart.style.inlineSize = narrow ? "50%" : "";
      var dpr = Math.min(global.devicePixelRatio || 1, (small || W * H > 420000) ? 1.5 : 2) * scale;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    function camAt(target, R) {
      var yaw = st.yaw + st.tYaw;
      var pitch = Math.min(0.60, Math.max(0.04, st.pitch + st.tPitch));
      var eye = [target[0] + Math.sin(yaw) * Math.cos(pitch) * R, target[1] + Math.sin(pitch) * R, Math.cos(yaw) * Math.cos(pitch) * R];
      lookAt(view, eye, target, [0, 1, 0]);
      perspective(proj, 30 * Math.PI / 180, W / H, 0.5, 400);
      mul(vp, proj, view);
      return eye;
    }
    var fitPts = [];
    function buildFitPts() {
      fitPts = [
        [dx(0) - 1.5, 0, 0], [dx(s.L) + 1.5, 0, 0],
        [dx(0) - 1.5, s.imperm - model.impTh, 0], [dx(s.L) + 1.5, s.imperm - model.impTh, 0],
        [dx(s.L * 0.5), wtAt(s.L * 0.5, s, model), 0]
      ];
    }
    buildFitPts();
    function bboxAt(target, R) {
      var i, p, bb = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 };
      camAt(target, R);
      for (i = 0; i < fitPts.length; i++) {
        p = project(vp, fitPts[i], W, H);
        if (!p) continue;
        bb.x0 = Math.min(bb.x0, p.x); bb.x1 = Math.max(bb.x1, p.x);
        bb.y0 = Math.min(bb.y0, p.y); bb.y1 = Math.max(bb.y1, p.y);
      }
      return bb;
    }
    function cam() {
      var t15 = Math.tan(15 * Math.PI / 180);
      var padX = 14, padTop = 18;
      var plateH = Math.max(chart && chart.offsetHeight ? chart.offsetHeight : 0, hud && hud.offsetHeight ? hud.offsetHeight : 0);
      var padBottom = plateH + 28;
      var availW = Math.max(1, W - padX * 2);
      var availH = Math.max(1, H - padTop - padBottom);
      var midY = padTop + availH / 2;
      var target = [dx(s.L * 0.5), (s.imperm - model.impTh) * 0.45, 0];
      var R = Math.max(8, availW / (2 * t15)), bb, k, wpp;
      bb = bboxAt(target, R);
      if (bb.x1 > bb.x0 && bb.y1 > bb.y0) {
        k = Math.min(availW / (bb.x1 - bb.x0), availH / (bb.y1 - bb.y0)) * 1.0;
        R = R / Math.max(0.2, k);
      }
      for (var it = 0; it < 3; it++) {
        bb = bboxAt(target, R);
        wpp = 2 * R * t15 / H;
        target[0] += ((bb.x0 + bb.x1) / 2 - W / 2) * wpp / Math.cos(st.yaw);
        target[1] -= ((bb.y0 + bb.y1) / 2 - midY) * wpp;
      }
      return camAt(target, R);
    }
    function draw(g, kind, color, cut, alpha) {
      gl.useProgram(pSolid.p);
      gl.uniformMatrix4fv(pSolid.u.uVP, false, vp);
      gl.uniformMatrix4fv(pSolid.u.uModel, false, model4);
      gl.uniform3fv(pSolid.u.uCam, camPos);
      gl.uniform3fv(pSolid.u.uLight, C.light);
      gl.uniform3fv(pSolid.u.uSun, C.sun);
      gl.uniform3fv(pSolid.u.uFog, C.fog);
      gl.uniform3fv(pSolid.u.uAccent, C.line);
      gl.uniform3fv(pSolid.u.uColor, color);
      gl.uniform1f(pSolid.u.uKind, kind);
      gl.uniform1f(pSolid.u.uCut, cut ? 1 : 0);
      gl.uniform1f(pSolid.u.uAlpha, alpha === undefined ? 1 : alpha);
      gl.bindBuffer(gl.ARRAY_BUFFER, g.pos);
      gl.enableVertexAttribArray(pSolid.a.aPos);
      gl.vertexAttribPointer(pSolid.a.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, g.nrm);
      gl.enableVertexAttribArray(pSolid.a.aNrm);
      gl.vertexAttribPointer(pSolid.a.aNrm, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.idx);
      gl.drawElements(gl.TRIANGLES, g.count, gl.UNSIGNED_SHORT, 0);
    }
    function frame(t) {
      camPos = cam();
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.clearColor(C.fog[0], C.fog[1], C.fog[2], 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(pSky.p);
      gl.uniform3fv(pSky.u.uTop, rgb(T.navyDeep));
      gl.uniform3fv(pSky.u.uBottom, mixc(rgb(T.navy), C.fog, 0.5));
      gl.uniform3fv(pSky.u.uHaze, mixc(C.sun, rgb(T.navyDeep), 0.62));
      gl.bindBuffer(gl.ARRAY_BUFFER, bSky);
      gl.enableVertexAttribArray(pSky.a.aPos);
      gl.vertexAttribPointer(pSky.a.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.DEPTH_TEST);

      draw(gSoil, 3, C.soil, 0);
      draw(gSat, 3, C.water, 0);
      draw(gImperm, 3, C.imperm, 0);
      draw(gDrains, 1, C.drain, 0);

      gl.useProgram(pLine.p);
      gl.uniformMatrix4fv(pLine.u.uVP, false, vp);
      gl.uniform3fv(pLine.u.uColor, C.line);
      gl.uniform1f(pLine.u.uAlpha, 0.85);
      gl.bindBuffer(gl.ARRAY_BUFFER, bDim);
      gl.enableVertexAttribArray(pLine.a.aPos);
      gl.vertexAttribPointer(pLine.a.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINES, 0, dims.length / 3);

      placeLabels();
      st.frames++;
    }
    var raf = 0, last = 0, running = true, inView = true, ro = null, io = null;
    function tick(now) {
      raf = requestAnimationFrame(tick);
      if (!running || !inView) { last = now; return; }
      var dt = last ? Math.min(now - last, 120) : 16;
      last = now;
      st.time += dt / 1000;
      st.yaw = 0.10 + Math.sin(st.time * 0.05) * 0.022;
      frame(st.time);
      st.sum += dt;
      if (st.frames % 45 === 0 && st.frames) {
        st.avg = st.sum / 45; st.sum = 0;
        if (st.avg > 21 && scale > 0.62) { scale = Math.max(0.62, scale - 0.12); resize(); }
        else if (st.avg < 12 && scale < 1) { scale = Math.min(1, scale + 0.08); resize(); }
        stats.avgFrameMs = Math.round(st.avg * 10) / 10;
        stats.fps = Math.round(1000 / st.avg);
        stats.renderScale = Math.round(scale * 100) / 100;
      }
      stats.frames = st.frames;
    }
    function onMove(e) {
      var r = el.getBoundingClientRect();
      st.tYaw = ((e.clientX - r.left) / r.width - 0.5) * 0.26;
      st.tPitch = -((e.clientY - r.top) / r.height - 0.5) * 0.14;
    }
    function onLeave() { st.tYaw = 0; st.tPitch = 0; }
    function onVis() { running = !document.hidden; }

    resize();
    if (global.ResizeObserver) {
      ro = new ResizeObserver(function () { resize(); if (reduce.matches) frame(0.8); });
      ro.observe(el);
    }
    if (global.IntersectionObserver) {
      io = new IntersectionObserver(function (en) { inView = en[0].isIntersecting; }, { threshold: 0.02 });
      io.observe(el);
    }
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave, { passive: true });
    document.addEventListener("visibilitychange", onVis);

    var handle = {
      hydraulics: s, model: model, stats: stats,
      pause: function () { running = false; },
      resume: function () { running = true; },
      still: function (t) { frame(typeof t === "number" ? t : 0.8); return canvas.toDataURL("image/png"); },
      retint: retint,
      destroy: function () {
        running = false;
        if (raf) cancelAnimationFrame(raf);
        if (ro) ro.disconnect();
        if (io) io.disconnect();
        if (themeObs) themeObs.disconnect();
        document.removeEventListener("visibilitychange", onVis);
        el.innerHTML = "";
      }
    };
    if (reduce.matches) { frame(0.8); handle.paused = true; }
    else { raf = requestAnimationFrame(tick); }
    return handle;
  }

  var API = { version: "1.0.0", model: MODEL, mount: mount, solve: solve, qOf: qOf, chartSVG: chartSVG };
  global.RafidDrain3D = API;
  function auto() {
    var nodes = document.querySelectorAll("[data-rafid-drain3d]");
    for (var i = 0; i < nodes.length; i++) if (!nodes[i]._rdr3d) nodes[i]._rdr3d = mount(nodes[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", auto);
  else auto();
})(typeof window !== "undefined" ? window : this);
