/* ==========================================================================
   مَجْرَى — well3d.js
   A hand-written WebGL cutaway of a pumped well: the cone of depression drawn
   to the transient Theis solve. No libraries, no textures.

   Interactive: the pumping rate Q and the transmissivity T are the two inputs;
   the drawdown at the well s_w is the number on screen. Every other number in
   the picture (the cone, the well head, R, the log-r chart) is derived from
   the same solve.

   Equation used, from the ONE shared implementation in design/theis.js — the
   same file the 2D simulation (sims/drawdown-cone.html) reads, so the two
   surfaces cannot disagree:
     s(r,t) = Q W(u) / (4 pi T),  u = r^2 S / (4 T t),  R = 1.5 sqrt(T t / S)
   Defaults: Q = 1500 m^3/day, T = 500 m^2/day, log10 S = -3.0, t = 30 d,
   r_w = 0.20 m, aquifer thickness H = 25 m.

   Contract (same as the other scenes):
     RafidWell3D.mount(element, options) -> { stats, still(), retint(), pause(), resume(), destroy() }
     auto-mounts every [data-rafid-well3d] on load.
   ========================================================================== */
(function (global) {
  "use strict";

  /* ---------------------------------------------------------------- model */
  var MODEL = {
    Q: 1500,      /* m3/day  pumping rate */
    T: 500,       /* m2/day  transmissivity */
    lS: -3.0,     /* -       log10 storativity */
    t: 30,        /* days    pumping time */
    rw: 0.20,     /* m       well radius */
    H: 25.0       /* m       aquifer thickness */
  };

  /* The piezometric surface is H minus the Theis drawdown, read from the one
     shared solve (design/theis.js) that the 2D simulation also reads, so the
     picture and the number cannot drift apart. */
  var THEIS = global.RF && global.RF.Theis;
  function head(r, m, hw, H) {
    if (!m.th) return H;
    return Math.max(0.15, H - m.th.sAt(r));
  }
  function solve(m) {
    m.th = THEIS.solve({ Q: m.Q, T: m.T, lS: m.lS, t: m.t, rw: m.rw });
    m.sw = m.th.sw;
    m.R = m.th.R;
    var hw = Math.max(0.15, m.H - m.sw);
    var pts = [1, 2, 5, 10, 25, 50, 100, 200, 300], prof = [], i, r, hh;
    for (i = 0; i < pts.length; i++) {
      r = pts[i];
      hh = head(r, m, hw, m.H);
      prof.push({ r: r, h: hh, s: m.H - hh });
    }
    return { hw: hw, Q: m.Q, Qh: m.Q / 24, sc: m.Q / Math.max(0.1, m.sw), prof: prof, logR: Math.log(m.R / m.rw) };
  }

  /* --------------------------------------------------------- geometry ----- */
  /* The scene is a SECTION, not a tank: the horizontal axis is log(r) from the
     well axis (left edge) out to the radius of influence (right edge), the
     vertical axis is elevation in metres. The water table is a line inside the
     soil body, exactly like drain3d.js. */
  var HS = 0.17, WX = 4.4, DZ = 0.45, NX = 26, GLM = 30.5;
  function hgt(y) { return y * HS; }
  function xr(u) { return -WX + 2 * WX * u; }
  function rMap(u, m) { return m.rw * Math.pow(m.R / m.rw, u); }
  function wY(u, m, s) { return hgt(head(rMap(u, m), m, s.hw, m.H)); }
  var GL = hgt(GLM);

  /* front face split into the saturated zone and the dry soil above it */
  function buildSoil(m, s) {
    var wet = mesh(), dry = mesh(), top = mesh(), i, u0, u1, x0, x1, w0, w1, y0, y1;
    for (i = 0; i < NX; i++) {
      u0 = i / NX; u1 = (i + 1) / NX;
      x0 = xr(u0); x1 = xr(u1);
      w0 = wY(u0, m, s); w1 = wY(u1, m, s);
      /* front cut face */
      quad(wet, [x0, 0, DZ], [x1, 0, DZ], [x1, w1, DZ], [x0, w0, DZ], [0, 0, 1]);
      quad(dry, [x0, w0, DZ], [x1, w1, DZ], [x1, GL, DZ], [x0, GL, DZ], [0, 0, 1]);
      /* back face */
      quad(wet, [x1, 0, -DZ], [x0, 0, -DZ], [x0, w0, -DZ], [x1, w1, -DZ], [0, 0, -1]);
      quad(dry, [x1, w1, -DZ], [x0, w0, -DZ], [x0, GL, -DZ], [x1, GL, -DZ], [0, 0, -1]);
    }
    /* end caps */
    w0 = wY(0, m, s); w1 = wY(1, m, s);
    quad(wet, [-WX, 0, DZ], [-WX, 0, -DZ], [-WX, w0, -DZ], [-WX, w0, DZ], [-1, 0, 0]);
    quad(dry, [-WX, w0, DZ], [-WX, w0, -DZ], [-WX, GL, -DZ], [-WX, GL, DZ], [-1, 0, 0]);
    quad(wet, [WX, 0, -DZ], [WX, 0, DZ], [WX, w1, DZ], [WX, w1, -DZ], [1, 0, 0]);
    quad(dry, [WX, w1, -DZ], [WX, w1, DZ], [WX, GL, DZ], [WX, GL, -DZ], [1, 0, 0]);
    /* ground surface */
    quad(top, [-WX, GL, DZ], [WX, GL, DZ], [WX, GL, -DZ], [-WX, GL, -DZ], [0, 1, 0]);
    return { wet: wet, dry: dry, top: top };
  }

  /* the drawdown wedge: rest water table down to the pumped curve */
  function buildWedge(m, s) {
    var g = mesh(), i, u0, u1, y0, y1, hH = hgt(m.H);
    for (i = 0; i < NX * 2; i++) {
      u0 = i / (NX * 2); u1 = (i + 1) / (NX * 2);
      y0 = wY(u0, m, s); y1 = wY(u1, m, s);
      quad(g, [xr(u0), y0, DZ + 0.012], [xr(u1), y1, DZ + 0.012], [xr(u1), hH, DZ + 0.012], [xr(u0), hH, DZ + 0.012], [0, 0, 1]);
    }
    return g;
  }

  /* the impermeable base the aquifer sits on */
  function buildBase(m, s) {
    var g = mesh(), y = -0.20;
    quad(g, [-WX, y, DZ], [WX, y, DZ], [WX, 0, DZ], [-WX, 0, DZ], [0, 0, 1]);
    quad(g, [WX, y, -DZ], [-WX, y, -DZ], [-WX, 0, -DZ], [WX, 0, -DZ], [0, 0, -1]);
    quad(g, [-WX, y, -DZ], [-WX, y, DZ], [-WX, 0, DZ], [-WX, 0, -DZ], [-1, 0, 0]);
    quad(g, [WX, y, DZ], [WX, y, -DZ], [WX, 0, -DZ], [WX, 0, DZ], [1, 0, 0]);
    quad(g, [-WX, y, -DZ], [WX, y, -DZ], [WX, y, DZ], [-WX, y, DZ], [0, -1, 0]);
    return g;
  }

  /* the well: a casing shaft at the axis (left edge) with a head plate */
  function buildWell(m, s) {
    var g = mesh(), x0 = -WX, x1 = -WX + 0.30, top = GL + 0.58, z = DZ * 1.16;
    quad(g, [x0, -0.20, z], [x1, -0.20, z], [x1, top, z], [x0, top, z], [0, 0, 1]);
    quad(g, [x1, -0.20, -z], [x0, -0.20, -z], [x0, top, -z], [x1, top, -z], [0, 0, -1]);
    quad(g, [x0, -0.20, -z], [x0, -0.20, z], [x0, top, z], [x0, top, -z], [-1, 0, 0]);
    quad(g, [x1, -0.20, z], [x1, -0.20, -z], [x1, top, -z], [x1, top, z], [1, 0, 0]);
    quad(g, [x0, top, z], [x1, top, z], [x1, top, -z], [x0, top, -z], [0, 1, 0]);
    /* head plate */
    quad(g, [x0 - 0.07, top, z], [x1 + 0.07, top, z], [x1 + 0.07, top + 0.10, z], [x0 - 0.07, top + 0.10, z], [0, 0, 1]);
    quad(g, [x1 + 0.07, top, -z], [x0 - 0.07, top, -z], [x0 - 0.07, top + 0.10, -z], [x1 + 0.07, top + 0.10, -z], [0, 0, -1]);
    quad(g, [x0 - 0.07, top + 0.10, z], [x1 + 0.07, top + 0.10, z], [x1 + 0.07, top + 0.10, -z], [x0 - 0.07, top + 0.10, -z], [0, 1, 0]);
    quad(g, [x0 - 0.07, top, -z], [x0 - 0.07, top, z], [x0 - 0.07, top + 0.10, z], [x0 - 0.07, top + 0.10, -z], [-1, 0, 0]);
    quad(g, [x1 + 0.07, top, z], [x1 + 0.07, top, -z], [x1 + 0.07, top + 0.10, -z], [x1 + 0.07, top + 0.10, z], [1, 0, 0]);
    return g;
  }

  /* water table curve, free-surface marker, and the dimension lines */
  function buildLines(m, s) {
    var wt = [], dim = [], i, u, x, y, prev = null, cur, hw = hgt(s.hw), hH = hgt(m.H);
    function seg(arr, p, q) { arr.push(p[0], p[1], p[2], q[0], q[1], q[2]); }
    for (i = 0; i <= 60; i++) {
      u = i / 60; x = xr(u); y = wY(u, m, s);
      cur = [x, y, DZ + 0.02];
      if (prev) seg(wt, prev, cur);
      prev = cur;
    }
    /* original water table at rest */
    seg(dim, [xr(0), hH, DZ + 0.02], [xr(1), hH, DZ + 0.02]);
    /* free-surface triangle sitting on the current water table at the well face */
    u = 0.045; x = xr(u); y = wY(u, m, s);
    var t = 0.34;
    seg(dim, [x - t * 0.62, y, DZ + 0.02], [x, y + t, DZ + 0.02]);
    seg(dim, [x, y + t, DZ + 0.02], [x + t * 0.62, y, DZ + 0.02]);
    /* sw dimension, outside the left edge */
    var xs = -WX - 0.26;
    seg(dim, [xs, hw, DZ], [xs, hH, DZ]);
    seg(dim, [xs - 0.10, hw, DZ], [xs + 0.10, hw, DZ]);
    seg(dim, [xs - 0.10, hH, DZ], [xs + 0.10, hH, DZ]);
    /* H dimension, outside the right edge */
    var xh = WX + 0.26;
    seg(dim, [xh, 0, DZ], [xh, hH, DZ]);
    seg(dim, [xh - 0.10, 0, DZ], [xh + 0.10, 0, DZ]);
    seg(dim, [xh - 0.10, hH, DZ], [xh + 0.10, hH, DZ]);
    /* R dimension, under the base */
    var yr = -0.46;
    seg(dim, [-WX, yr, DZ], [WX, yr, DZ]);
    seg(dim, [-WX, yr - 0.09, DZ], [-WX, yr + 0.09, DZ]);
    seg(dim, [WX, yr - 0.09, DZ], [WX, yr + 0.09, DZ]);
    return { wt: new Float32Array(wt), dim: new Float32Array(dim) };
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
  /* The cone of depression against log(r): the true curve, not the mapped one. */
  function chartSVG(m, s) {
    var W = 240, H = 146, L = 36, R = 198, T = 28, B = 110;
    var r0 = Math.log(m.rw), r1 = Math.log(m.R);
    function X(r) { return L + ((Math.log(r) - r0) / (r1 - r0)) * (R - L); }
    var yMin = s.hw - 2, yMax = m.H + 1;
    function Y(h) { return B - ((h - yMin) / (yMax - yMin)) * (B - T); }
    var g = [], i, r, hh, pts = [];
    var gv = [20, 22, 24, 25];
    for (i = 0; i < gv.length; i++) {
      var hv = gv[i];
      g.push('<path d="M' + L + " " + Y(hv).toFixed(1) + "L" + R + " " + Y(hv).toFixed(1) + '" stroke="var(--border,rgba(124,199,242,.13))" stroke-width="1"/>');
      g.push('<text class="rp3d-m" x="' + (L - 6) + '" y="' + (Y(hv) + 3.4).toFixed(1) + '" text-anchor="end" font-size="9">' + hv.toFixed(0) + "</text>");
    }
    g.push('<text class="rp3d-m" x="' + (L - 6) + '" y="' + (T - 12) + '" text-anchor="end" font-size="8.5">h m</text>');
    g.push('<text class="rp3d-m" x="' + R + '" y="' + (T - 12) + '" text-anchor="end" font-size="8.5">r m</text>');
    var ticks = [], dk;
    for (dk = 1; dk < m.R; dk *= 10) if (dk >= m.rw) ticks.push(dk);
    for (i = 0; i < ticks.length; i++) {
      var anch = i === ticks.length - 1 ? "end" : (i === ticks.length - 2 ? "end" : "middle");
      g.push('<text class="rp3d-m" x="' + (X(ticks[i]) - (anch === "end" && i < ticks.length - 1 ? 3 : 0)).toFixed(1) + '" y="' + (B + 13) + '" text-anchor="' + anch + '" font-size="9">' + ticks[i] + "</text>");
    }
    g.push('<path d="M' + L + " " + Y(m.H).toFixed(1) + "L" + R + " " + Y(m.H).toFixed(1) + '" stroke="var(--border-strong,rgba(207,235,251,.30))" stroke-width="1" stroke-dasharray="4 4"/>');
    for (i = 0; i <= 70; i++) {
      r = m.rw * Math.pow(m.R / m.rw, i / 70);
      hh = head(r, m, s.hw, m.H);
      pts.push((i ? "L" : "M") + X(r).toFixed(1) + " " + Y(hh).toFixed(1));
    }
    g.push('<path d="' + pts.join("") + '" fill="none" stroke="var(--viz-line,#7cc7f2)" stroke-width="1.9" stroke-linejoin="round"/>');
    g.push('<path d="M' + X(m.rw).toFixed(1) + " " + Y(m.H).toFixed(1) + "L" + X(m.rw).toFixed(1) + " " + Y(s.hw).toFixed(1) +
      '" stroke="var(--accent,#2fd3c0)" stroke-width="1" stroke-dasharray="3 3"/>');
    g.push('<circle cx="' + X(m.rw).toFixed(1) + '" cy="' + Y(s.hw).toFixed(1) + '" r="2.6" fill="var(--accent,#2fd3c0)"/>');
    g.push('<text class="rp3d-m is-key" x="' + (X(m.rw) + 8).toFixed(1) + '" y="' + (Y(s.hw) + 14).toFixed(1) + '" font-size="9.5">sw ' + m.sw.toFixed(2) + "</text>");
    return '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="مخروط الهبوط حول البئر: منسوب الماء مقابل نصف القطر على مقياس لوغاريتمي">' + g.join("") + "</svg>";
  }

  function hudHTML(m, s) {
    function row(k, v, unit) {
      return "<div><span>" + k + "</span><b>" + v + (unit ? " " + unit : "") + "</b></div>";
    }
    return row("Q", m.Q.toFixed(0), "m³/d") + row("T", m.T.toFixed(0), "m²/d") +
      row("sw", m.sw.toFixed(2), "m") + row("R", m.R.toFixed(0), "m") +
      row("S", m.th ? m.th.S.toExponential(1) : "-", "");
  }

  /* ------------------------------------------------------- fallback (SVG) -- */
  function fallbackSVG(m, s, compact) {
    var L = compact
      ? { W: 420, H: 470, x0: 210, y0: 150, sx: 150, sy: 3.0 }
      : { W: 760, H: 400, x0: 380, y0: 150, sx: 300, sy: 4.4 };
    function X(dr) {
      var t = Math.sign(dr) * Math.log(Math.max(m.rw, Math.abs(dr)) / m.rw) / Math.log(m.R / m.rw);
      return L.x0 + t * L.sx;
    }
    function Y(h) { return L.y0 - (h / m.H) * (L.H * 0.5); }
    var P = [], i, r, hh, pts = [], base = Y(0);
    for (i = 0; i <= 60; i++) {
      r = m.rw * Math.pow(m.R / m.rw, i / 60);
      hh = head(r, m, s.hw, m.H);
      pts.push([X(r), Y(hh)]);
    }
    var right = pts.map(function (p, k) { return (k ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("");
    var left = pts.slice().reverse().map(function (p) { return "L" + (L.x0 * 2 - p[0]).toFixed(1) + " " + p[1].toFixed(1); }).join("");
    P.push('<path d="' + right + left + "L" + (L.x0 * 2 - pts[pts.length - 1][0]).toFixed(1) + " " + base.toFixed(1) +
      "L" + pts[pts.length - 1][0].toFixed(1) + " " + base.toFixed(1) + 'Z" fill="var(--water-600,#0b6fa4)" opacity=".45"/>');
    P.push('<path d="' + right + '" fill="none" stroke="var(--sky-100,#cfebfb)" stroke-width="2"/>');
    P.push('<path d="' + left + '" fill="none" stroke="var(--sky-100,#cfebfb)" stroke-width="2"/>');
    P.push('<path d="M' + (L.x0 - L.sx) + " " + Y(m.H).toFixed(1) + "L" + (L.x0 + L.sx) + " " + Y(m.H).toFixed(1) +
      '" stroke="var(--border-strong,#6b8598)" stroke-width="1.4" stroke-dasharray="5 4"/>');
    P.push('<rect x="' + (L.x0 - 5) + '" y="' + Y(s.hw).toFixed(1) + '" width="10" height="' + (base - Y(s.hw)).toFixed(1) +
      '" fill="var(--accent,#2fd3c0)"/>');
    P.push('<text class="rp3d-m is-key" x="' + (L.x0 + 12) + '" y="' + (Y(s.hw) - 8).toFixed(1) + '" font-size="12">sw ' + m.sw.toFixed(2) + " m</text>");
    P.push('<text class="rp3d-m" x="' + (L.x0 - L.sx) + '" y="' + (Y(m.H) - 8).toFixed(1) + '" font-size="12">H ' + m.H.toFixed(1) + " m</text>");
    P.push('<text class="rp3d-m is-key" x="' + (L.W / 2) + '" y="' + (L.y0 + 60) + '" text-anchor="middle" font-size="12">Q ' + s.Qh.toFixed(1) +
      " m³/h · K " + m.K.toFixed(1) + " m/d · R " + m.R.toFixed(0) + " m · rw " + m.rw.toFixed(2) + " m</text>");
    P.push('<svg x="' + (L.W - 270) + '" y="' + (L.H - 170) + '" width="260" height="150" viewBox="0 0 252 140">' +
      chartSVG(m, s).replace(/^<svg[^>]*>|<\/svg>$/g, "") + "</svg>");
    return '<svg class="rp3d-fb" viewBox="0 0 ' + L.W + " " + L.H + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' +
      ("مخروط الهبوط حول بئر: التصريف " + s.Qh.toFixed(1) + " متر مكعب في الساعة، الهبوط في البئر " + m.sw.toFixed(2) + " م") + '">' + P.join("") + "</svg>";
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
    if (!THEIS) {
      el.insertAdjacentHTML("beforeend", '<p style="padding:12px;font:13px/1.6 system-ui;color:#b45309">' +
        "design/theis.js غير محمّل: المشهد يقرأ حل ثايس منه، فلازم يُحمَّل قبله.</p>");
      return { fallback: true, hydraulics: null, model: model, stats: { drawCalls: 0, triangles: 0, frames: 0, avgFrameMs: 0 },
        still: function () { return null; }, retint: function () {}, pause: function () {}, resume: function () {},
        destroy: function () { el.innerHTML = ""; } };
    }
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
          if (el._rw3d === stub) el._rw3d = real;
        }, { rootMargin: "240px" });
        dObs.observe(el);
        return stub;
      }
    }

    var canvas = document.createElement("canvas");
    canvas.className = "rh3d-canvas";
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "مخروط الهبوط حول بئر: التصريف " + s.Qh.toFixed(1) +
      " متر مكعب في الساعة، الهبوط في البئر " + model.sw.toFixed(2) + " م");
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

    var soil = buildSoil(model, s);
    var gWet = upload(gl, soil.wet), gDry = upload(gl, soil.dry), gTop = upload(gl, soil.top);
    var gBase = upload(gl, buildBase(model, s));
    var gWedge = upload(gl, buildWedge(model, s));
    var gWell = upload(gl, buildWell(model, s));
    var dims = buildLines(model, s);
    var bWt = buffer(gl, dims.wt), bDim = buffer(gl, dims.dim);
    var bSky = buffer(gl, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));

    var proj = mat4(), view = mat4(), vp = mat4(), model4 = ident(mat4());
    var W = 1, H = 1, scale = 1, camPos = [0, 0, 0], narrow = false, short = false, tiny = false;
    var st = { yaw: 0.09, pitch: 0.13, tYaw: 0, tPitch: 0, time: 0, frames: 0, sum: 0, avg: 16 };
    var stats = { drawCalls: 9, triangles: gWet.tris + gDry.tris + gTop.tris + gBase.tris + gWell.tris + gWedge.tris };
    var T, C;
    function retint() {
      T = readTokens(el);
      C = {
        steel: shade(T, 0.45),
        soilDry: shade(T, 0.10),
        soilTop: shade(T, 0.22),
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

    /* ------------------------------------------------ the two controls ---- */
    /* Q and T are the only inputs. s_w is the product: it is solved by the
       shared Theis function and printed with its unit on the same line as the
       slider that moves it, so it stays readable on a 390 panel where the HUD
       is hidden. */
    var ctl = null, swOut = null;
    function buildCtl() {
      ctl = document.createElement("div");
      ctl.className = "rw3d-ctl";
      ctl.innerHTML =
        '<div class="rw3d-ctl-row"><label>معدل الضخ Q <b>' + model.Q.toFixed(0) + '</b><span>m³/d</span></label>' +
        '<input type="range" min="200" max="4000" step="50" value="' + model.Q + '" aria-label="معدل الضخ Q بالمتر المكعب في اليوم"></div>' +
        '<div class="rw3d-ctl-row"><label>الناقلية T <b>' + model.T.toFixed(0) + '</b><span>m²/d</span></label>' +
        '<input type="range" min="50" max="2000" step="10" value="' + model.T + '" aria-label="الناقلية T بالمتر المربع في اليوم"></div>' +
        '<p class="rw3d-ctl-sw"><span>الهبوط عند البئر s_w</span><b>' + model.sw.toFixed(2) + ' m</b></p>';
      el.appendChild(ctl);
      swOut = ctl.querySelector(".rw3d-ctl-sw b");
      var ins = ctl.querySelectorAll("input"), i2;
      for (i2 = 0; i2 < ins.length; i2++) ins[i2].addEventListener("input", onCtl, { passive: true });
    }
    function onCtl() {
      var ins = ctl.querySelectorAll("input");
      model.Q = Number(ins[0].value);
      model.T = Number(ins[1].value);
      var lb = ctl.querySelectorAll(".rw3d-ctl-row b");
      lb[0].textContent = model.Q.toFixed(0);
      lb[1].textContent = model.T.toFixed(0);
      rebuild();
      swOut.textContent = model.sw.toFixed(2) + " m";
    }

    /* every geometric buffer is a function of (model, solve), so a change of
       input rebuilds the section, the wedge, the well and the dimension lines */
    function rebuild() {
      s = solve(model);
      [gWet, gDry, gTop, gBase, gWedge, gWell].forEach(function (g) {
        if (g) { gl.deleteBuffer(g.pos); gl.deleteBuffer(g.nrm); gl.deleteBuffer(g.idx); }
      });
      var soil2 = buildSoil(model, s);
      gWet = upload(gl, soil2.wet); gDry = upload(gl, soil2.dry); gTop = upload(gl, soil2.top);
      gBase = upload(gl, buildBase(model, s));
      gWedge = upload(gl, buildWedge(model, s));
      gWell = upload(gl, buildWell(model, s));
      var d2 = buildLines(model, s);
      gl.deleteBuffer(bWt); gl.deleteBuffer(bDim);
      bWt = buffer(gl, d2.wt); bDim = buffer(gl, d2.dim);
      hud.innerHTML = hudHTML(model, s);
      chart.innerHTML = chartSVG(model, s);
      lv[0].t = "sw " + model.sw.toFixed(2) + " m";
      lv[0].y = hgt(model.H - model.sw / 2);
      lv[2].t = "R " + model.R.toFixed(0) + " m";
      for (lk = 0; lk < lv.length; lk++) labs[lk].textContent = lv[lk].t;
      canvas.setAttribute("aria-label", "مخروط الهبوط حول بئر: التصريف " + s.Qh.toFixed(1) +
        " متر مكعب في الساعة، الهبوط في البئر " + model.sw.toFixed(2) + " م");
      stats.triangles = gWet.tris + gDry.tris + gTop.tris + gBase.tris + gWell.tris + gWedge.tris;
      frame(st.time);
    }

    var lv = [
      { t: "sw " + model.sw.toFixed(2) + " m", x: -WX - 1.45, y: hgt(model.H - model.sw / 2), under: false },
      { t: "H " + model.H.toFixed(1) + " m", x: WX + 1.45, y: hgt(model.H * 0.5), under: false },
      { t: "R " + model.R.toFixed(0) + " m", x: 0, y: -0.46, under: true }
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
      if (ctl && ctl.offsetHeight) used.push({ x: ctl.offsetLeft - 4, y: ctl.offsetTop - 4, w: ctl.offsetWidth + 8, h: ctl.offsetHeight + 8 });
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

    buildCtl();
    /* the controls are part of the scene: give a short panel the room to hold
       both the bar and the section */
    if (el.clientHeight && el.clientHeight < 380) el.style.minHeight = "380px";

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
      /* with the two controls at the top of a narrow panel there is no room for
         the chart as well: s_w already sits in the control bar */
      el.classList.toggle("rh3d--nochart", (ctl && W < 560) || chEst > H * 0.50 || H - chEst < 96);
      if (chart) chart.style.inlineSize = narrow ? "50%" : "30%";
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
        [-WX - 0.42, -0.62, DZ], [WX + 0.42, -0.62, DZ],
        [-WX - 0.42, GL + 0.75, DZ], [WX + 0.42, GL + 0.75, DZ],
        [-WX - 0.42, GL + 0.75, -DZ], [WX + 0.42, GL + 0.75, -DZ],
        [0, -0.62, DZ], [0, GL + 0.75, DZ]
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
      var padX = 14, padTop = ctl && ctl.offsetHeight ? ctl.offsetHeight + 14 : 16;
      var plateH = Math.max(chart && chart.offsetHeight ? chart.offsetHeight : 0, hud && hud.offsetHeight ? hud.offsetHeight : 0);
      var padBottom = plateH + 20;
      var availW = Math.max(1, W - padX * 2);
      var availH = Math.max(1, H - padTop - padBottom);
      var midY = padTop + availH / 2;
      var target = [0, hgt(model.H) * 0.42, 0];
      var R = Math.max(8, availW / (2 * t15)), bb, k, wpp;
      bb = bboxAt(target, R);
      if (bb.x1 > bb.x0 && bb.y1 > bb.y0) {
        k = Math.min(availW / (bb.x1 - bb.x0), availH / (bb.y1 - bb.y0)) * 1.0;
        R = R / Math.max(0.2, k);
      }
      for (var it = 0; it < 5; it++) {
        bb = bboxAt(target, R);
        if (bb.x1 > bb.x0 && bb.y1 > bb.y0) {
          k = Math.min(availW / (bb.x1 - bb.x0), availH / (bb.y1 - bb.y0));
          R = Math.max(6, R / Math.max(0.35, k));
        }
        bb = bboxAt(target, R);
        wpp = 2 * R * t15 / H;
        target[0] += ((bb.x0 + bb.x1) / 2 - W / 2) * wpp / Math.cos(st.yaw);
        target[1] -= ((bb.y0 + bb.y1) / 2 - midY) * wpp;
      }
      stats.view = { W: W, H: H, availH: Math.round(availH), R: Math.round(R), bw: Math.round(bb.x1 - bb.x0), bh: Math.round(bb.y1 - bb.y0) };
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

      draw(gWet, 3, C.water, 0);
      draw(gWedge, 3, C.drain, 0, 0.20);
      draw(gDry, 3, C.soilDry, 0);
      draw(gTop, 3, C.soilTop, 0);
      draw(gBase, 3, C.imperm, 0);
      draw(gWell, 1, C.steel, 0);

      gl.useProgram(pLine.p);
      gl.uniformMatrix4fv(pLine.u.uVP, false, vp);
      gl.uniform3fv(pLine.u.uColor, C.line);
      gl.uniform1f(pLine.u.uAlpha, 0.55);
      gl.bindBuffer(gl.ARRAY_BUFFER, bDim);
      gl.enableVertexAttribArray(pLine.a.aPos);
      gl.vertexAttribPointer(pLine.a.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINES, 0, dims.dim.length / 3);

      gl.uniform3fv(pLine.u.uColor, rgb(T.waterLight));
      gl.uniform1f(pLine.u.uAlpha, 0.95);
      gl.bindBuffer(gl.ARRAY_BUFFER, bWt);
      gl.vertexAttribPointer(pLine.a.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINES, 0, dims.wt.length / 3);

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
      st.yaw = 0.09 + Math.sin(st.time * 0.05) * 0.018;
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

  var API = { version: "1.1.0", model: MODEL, mount: mount, solve: solve, head: head, chartSVG: chartSVG };
  global.RafidWell3D = API;
  function auto() {
    var nodes = document.querySelectorAll("[data-rafid-well3d]");
    for (var i = 0; i < nodes.length; i++) if (!nodes[i]._rw3d) nodes[i]._rw3d = mount(nodes[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", auto);
  else auto();
})(typeof window !== "undefined" ? window : this);
