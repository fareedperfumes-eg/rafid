/* ==========================================================================
   مَجْرَى — network3d.js
   A hand-written WebGL section through a pressurised irrigation network:
   pump station, main along the ground profile, three offtakes with valves,
   drawn to a Hazen-Williams solve. No libraries, no textures, no CDN.

   Stated problem (every number on screen comes from these):
     pump discharge head 46.00 m · main DN200, 400 m, C = 130
     offtake A  chainage 140 m · 12.0 L/s · branch DN125, 250 m · ground +2.0 m
     offtake B  chainage 260 m ·  9.0 L/s · branch DN125, 200 m · ground +6.0 m
     offtake C  chainage 360 m ·  7.5 L/s · branch DN100, 180 m · ground +11.0 m
     required service pressure at an offtake 20.0 m
   Derived: main flows 28.5 / 16.5 / 7.5 L/s, main loss 0.87 m, branch losses
   2.25 / 1.06 / 2.00 m, service pressures 41.1 / 38.1 / 32.1 m, main velocity
   0.91 m/s. All three offtakes sit above the 20 m minimum; C is critical.

   Contract (same as hero3d.js, pump3d.js and dam3d.js):
     RafidNetwork3D.mount(element, options) -> { stats, still(), retint(), pause(), resume(), destroy() }
     auto-mounts every [data-rafid-network3d] on load.
   ========================================================================== */
(function (global) {
  "use strict";

  /* ---------------------------------------------------------------- model */
  var MODEL = {
    pumpHead: 46.0,      /* m   discharge head at the pump flange */
    C: 130,              /* -   Hazen-Williams roughness, uPVC / PE */
    mainD: 0.200,        /* m   main internal diameter */
    mainL: 400.0,        /* m   main length, chainage 0 -> 400 */
    minPressure: 20.0,   /* m   required service pressure at an offtake */
    g: 9.81,
    nodes: [
      { id: "A", chainage: 140.0, flow: 12.0, branchD: 0.125, branchL: 250.0, rise: 2.0 },
      { id: "B", chainage: 260.0, flow: 9.0,  branchD: 0.125, branchL: 200.0, rise: 6.0 },
      { id: "C", chainage: 360.0, flow: 7.5,  branchD: 0.100, branchL: 180.0, rise: 11.0 }
    ]
  };

  /* Hazen-Williams head loss, SI units: Q m3/s, D m, L m -> m */
  function hw(Q, D, L, C) {
    if (!(Q > 0) || !(D > 0) || !(L > 0)) return 0;
    return 10.67 * L * Math.pow(Q, 1.852) / (Math.pow(C, 1.852) * Math.pow(D, 4.87));
  }

  function solve(m) {
    var i, nodes = [], segs = [], total = 0, carried, prev = 0, head = m.pumpHead, loss = 0, n, L, hl;
    for (i = 0; i < m.nodes.length; i++) total += m.nodes[i].flow;
    carried = total / 1000;
    for (i = 0; i < m.nodes.length; i++) {
      n = m.nodes[i];
      L = n.chainage - prev;
      hl = hw(carried, m.mainD, L, m.C);
      segs.push({ from: prev, to: n.chainage, q: carried * 1000, loss: hl, headFrom: head, headTo: head - hl });
      head -= hl; loss += hl;
      var bl = hw(n.flow / 1000, n.branchD, n.branchL, m.C);
      nodes.push({
        id: n.id, chainage: n.chainage, flow: n.flow, rise: n.rise,
        branchD: n.branchD, branchL: n.branchL,
        head: head, mainPressure: head - n.rise,
        branchLoss: bl, pressure: head - n.rise - bl,
        velocity: (n.flow / 1000) / (Math.PI * Math.pow(n.branchD / 2, 2))
      });
      carried -= n.flow / 1000;
      prev = n.chainage;
    }
    segs.push({ from: prev, to: m.mainL, q: 0, loss: 0, headFrom: head, headTo: head });
    var critical = nodes[0];
    for (i = 1; i < nodes.length; i++) if (nodes[i].pressure < critical.pressure) critical = nodes[i];
    return {
      nodes: nodes, segs: segs, total: total, pumpHead: m.pumpHead, mainLoss: loss,
      mainV: (total / 1000) / (Math.PI * Math.pow(m.mainD / 2, 2)),
      critical: critical, minPressure: m.minPressure,
      ok: critical.pressure >= m.minPressure
    };
  }

  /* --------------------------------------------------------- geometry ----- */
  /* plan scale 1 unit = 18.2 m of chainage; heads at 0.06 units per metre */
  var SX = 0.055, SY = 0.30, PR = 0.34, X0 = 1.15;
  function nodeX(ch) { return X0 + ch * SX; }
  function groundY(rise) { return rise * SY; }
  function pipeY(rise) { return groundY(rise) + PR + 0.05; }
  function headY(head) { return head * SY; }

  function box(m, x0, x1, y0, y1, z0, z1) {
    quad(m, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]);
    quad(m, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]);
    quad(m, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]);
    quad(m, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]);
    quad(m, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]);
  }

  /* ground: one slab per interval, stepping up at each offtake */
  function buildGround(m, s) {
    var g = mesh(), i, from, to, rise;
    for (i = 0; i <= s.nodes.length; i++) {
      from = i === 0 ? -26 : s.nodes[i - 1].chainage;
      to = i < s.nodes.length ? s.nodes[i].chainage : m.mainL + 22;
      rise = i === 0 ? 0 : s.nodes[i - 1].rise;
      box(g, nodeX(from), nodeX(to), groundY(rise) - 0.50, groundY(rise), -4.4, 0);
    }
    return g;
  }

  /* main pipe: a run per interval, a short bend where the ground steps */
  function buildPipe(m, s, rad) {
    var g = mesh(), i, from, to, rise, y, y2;
    for (i = 0; i <= s.nodes.length; i++) {
      from = i === 0 ? -1.2 : s.nodes[i - 1].chainage;
      to = i < s.nodes.length ? s.nodes[i].chainage : m.mainL + 22;
      rise = i === 0 ? 0 : s.nodes[i - 1].rise;
      y = pipeY(rise);
      cyl(g, "x", [nodeX(from), y, 0], [nodeX(to), y, 0], rad, rad, 18);
      if (i < s.nodes.length) {
        y2 = pipeY(s.nodes[i].rise);
        if (Math.abs(y2 - y) > 0.02) cyl(g, "y", [nodeX(s.nodes[i].chainage), y, 0], [nodeX(s.nodes[i].chainage), y2, 0], rad, rad, 18);
      }
    }
    return g;
  }

  function buildStation(m, s) {
    var g = mesh(), x = nodeX(0);
    box(g, x - 1.55, x - 0.05, 0.0, 1.12, -1.8, 0);            /* pump house */
    box(g, x - 1.30, x - 0.30, 1.12, 1.34, -1.5, -0.15);        /* roof unit */
    cyl(g, "y", [x - 0.30, 0.10, 0], [x - 0.30, 0.80, 0], 0.26, 0.26, 16);  /* pump body */
    cyl(g, "x", [x - 0.30, 0.62, 0], [x + 0.35, pipeY(0), 0], 0.15, 0.15, 14); /* discharge bend */
    return g;
  }

  function buildOfftakes(m, s) {
    var g = mesh(), i, n, x, yTop, yb;
    for (i = 0; i < s.nodes.length; i++) {
      n = s.nodes[i]; x = nodeX(n.chainage);
      yb = pipeY(n.rise);
      yTop = groundY(n.rise) + 1.95;
      cyl(g, "y", [x, yb, 0], [x, yTop, 0], 0.19, 0.19, 14);                 /* riser */
      cyl(g, "y", [x, groundY(n.rise) + 0.58, 0], [x, groundY(n.rise) + 1.02, 0], 0.31, 0.31, 14); /* valve body */
      cyl(g, "y", [x, groundY(n.rise) + 1.02, 0], [x, groundY(n.rise) + 1.24, 0], 0.10, 0.10, 10); /* stem */
      cyl(g, "z", [x, yTop, 0], [x, yTop, -2.55], 0.155, 0.155, 12);           /* branch into the field */
      box(g, x - 0.26, x + 0.26, yTop - 0.22, yTop + 0.22, -2.55, -1.95);      /* field hydrant */
    }
    return g;
  }

  function buildLines(m, s) {
    var v = [], i, seg, n, x, yTop, yb;
    function seg2(a, b) { v.push(a[0], a[1], a[2], b[0], b[1], b[2]); }
    /* hydraulic grade line, one straight run per main segment */
    seg2([nodeX(0), headY(m.pumpHead), 0], [nodeX(s.segs[0].to), headY(s.segs[0].headTo), 0]);
    for (i = 1; i < s.segs.length; i++) {
      seg2([nodeX(s.segs[i].from), headY(s.segs[i].headFrom), 0], [nodeX(s.segs[i].to), headY(s.segs[i].headTo), 0]);
    }
    /* pressure column at each offtake, from the grade line down to the pipe */
    for (i = 0; i < s.nodes.length; i++) {
      n = s.nodes[i]; x = nodeX(n.chainage);
      seg2([x, headY(n.head), 0], [x, pipeY(n.rise) + 0.34, 0]);
    }
    /* datum */
    seg2([nodeX(-26), 0, 0], [nodeX(m.mainL + 22), 0, 0]);
    return new Float32Array(v);
  }

  /* ---------------------------------------------------------------- shaders */
  var VS_FLOW = [
    "attribute vec3 aPos; uniform mat4 uVP; uniform mat4 uModel;",
    "varying vec3 vW;",
    "void main(){ vec4 w = uModel * vec4(aPos, 1.0); vW = w.xyz; gl_Position = uVP * w; }"
  ].join("\n");
  var FS_FLOW = [
    "precision highp float;",
    "varying vec3 vW;",
    "uniform vec3 uColor; uniform vec3 uLight; uniform float uTime; uniform float uAlpha;",
    "void main(){",
    "  float w = 0.5 + 0.5 * sin(vW.x * 0.9 - uTime * 0.9);",
    "  float w2 = 0.5 + 0.5 * sin(vW.x * 2.3 - uTime * 1.6 + 1.7);",
    "  vec3 col = uColor * (0.90 + 0.07 * w + 0.04 * w2);",
    "  col += uLight * 0.03 * w2;",
    "  gl_FragColor = vec4(col, uAlpha);",
    "}"
  ].join("\n");

  /* ---- shared core: math, mesh, shaders, tokens, stylesheet ---- */
  var CORE = global.Rafid3DCore;
  if (!CORE) throw new Error("Rafid3DCore must load before network3d.js");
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
  function chartSVG(m, h) {
    var W = 244, H = 138, L = 30, R = 232, T = 18, B = 104;
    var pMax = 50, pMin = 10;
    function X(ch) { return L + (ch / m.mainL) * (R - L); }
    function Y(p) { return B - ((p - pMin) / (pMax - pMin)) * (B - T); }
    var g = [], i, n, pts = [], p;
    for (p = 10; p <= 50; p += 10) {
      g.push('<path d="M' + L + " " + Y(p).toFixed(1) + "L" + R + " " + Y(p).toFixed(1) + '" stroke="var(--border,rgba(124,199,242,.12))" stroke-width="1"/>');
      g.push('<text class="rp3d-m" x="' + (L - 4) + '" y="' + (Y(p) + 3.5).toFixed(1) + '" text-anchor="end" font-size="10">' + p + "</text>");
    }
    for (i = 0; i <= 4; i++) {
      var ch = (m.mainL / 4) * i;
      g.push('<text class="rp3d-m" x="' + X(ch).toFixed(1) + '" y="' + (B + 12) + '" text-anchor="middle" font-size="10">' + ch + "</text>");
    }
    g.push('<text class="rp3d-m" x="' + (L + 2) + '" y="' + (T - 6) + '" text-anchor="start" font-size="9">m</text>');
    g.push('<text class="rp3d-m" x="' + R + '" y="' + (B + 12) + '" text-anchor="end" font-size="9">m</text>');
    /* main pressure, stepped by the ground rise at each offtake */
    pts.push("M" + X(0).toFixed(1) + " " + Y(h.pumpHead).toFixed(1));
    for (i = 0; i < h.segs.length; i++) {
      var sg = h.segs[i];
      pts.push("L" + X(sg.to).toFixed(1) + " " + Y(sg.headTo - (i < h.nodes.length ? h.nodes[i].rise : h.nodes[h.nodes.length - 1].rise)).toFixed(1));
    }
    g.push('<path d="' + pts.join("") + '" fill="none" stroke="var(--viz-line,#7cc7f2)" stroke-width="1.8"/>');
    g.push('<path d="M' + L + " " + Y(h.minPressure).toFixed(1) + "L" + R + " " + Y(h.minPressure).toFixed(1) +
      '" stroke="var(--accent,#2fd3c0)" stroke-width="1" stroke-dasharray="3 3" opacity=".85"/>');
    for (i = 0; i < h.nodes.length; i++) {
      n = h.nodes[i];
      g.push('<circle cx="' + X(n.chainage).toFixed(1) + '" cy="' + Y(n.pressure).toFixed(1) + '" r="3.2" fill="var(--accent,#2fd3c0)"/>');
      g.push('<text class="rp3d-m is-key" x="' + X(n.chainage).toFixed(1) + '" y="' + (Y(n.pressure) - 6).toFixed(1) +
        '" text-anchor="middle" font-size="9.5">' + n.pressure.toFixed(1) + "</text>");
    }
    return '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="منحنى الضغط على طول الخط الرئيسي مع منسوب الضغط الأدنى">' + g.join("") + "</svg>";
  }

  function hudHTML(m, h) {
    function row(k, v, unit) {
      return "<div><span>" + k + "</span><b>" + v + (unit ? " " + unit : "") + "</b></div>";
    }
    return row("Hp", h.pumpHead.toFixed(1), "m") + row("Q", h.total.toFixed(1), "L/s") +
      row("v", h.mainV.toFixed(2), "m/s") + row("hf", h.mainLoss.toFixed(2), "m") +
      row("pmin", h.critical.pressure.toFixed(1), "m");
  }

  /* ------------------------------------------------------- fallback (SVG) -- */
  function fallbackSVG(m, h, compact) {
    var L = compact
      ? { W: 420, H: 520, sx: 0.72, x0: 40, y0: 300, sy: 3.2, chart: [10, 336, 400, 170] }
      : { W: 760, H: 420, sx: 1.28, x0: 96, y0: 268, sy: 3.6, chart: [470, 250, 268, 152] };
    function X(ch) { return L.x0 + ch * L.sx; }
    function Y(mh) { return L.y0 - mh * L.sy; }
    var P = [], i, n, pts;
    /* ground steps */
    var prof = "M" + X(-30).toFixed(1) + " " + Y(0).toFixed(1);
    var prevRise = 0;
    for (i = 0; i < h.nodes.length; i++) {
      prof += "L" + X(h.nodes[i].chainage).toFixed(1) + " " + Y(prevRise).toFixed(1);
      prof += "L" + X(h.nodes[i].chainage).toFixed(1) + " " + Y(h.nodes[i].rise).toFixed(1);
      prevRise = h.nodes[i].rise;
    }
    prof += "L" + X(m.mainL + 30).toFixed(1) + " " + Y(prevRise).toFixed(1);
    P.push('<path d="' + prof + "L" + X(m.mainL + 30).toFixed(1) + " " + (L.y0 + 40) + "L" + X(-30).toFixed(1) + " " + (L.y0 + 40) +
      '" fill="var(--surface-3,#0d2a42)" opacity=".65" stroke="none"/>');
    P.push('<path d="' + prof + '" fill="none" stroke="var(--border-strong,#6b8598)" stroke-width="1.6"/>');
    /* main pipe along the ground, rising at each offtake */
    var pipe = "M" + X(0).toFixed(1) + " " + Y(0.35).toFixed(1);
    prevRise = 0;
    for (i = 0; i < h.nodes.length; i++) {
      pipe += "L" + X(h.nodes[i].chainage).toFixed(1) + " " + Y(prevRise + 0.35).toFixed(1);
      pipe += "L" + X(h.nodes[i].chainage).toFixed(1) + " " + Y(h.nodes[i].rise + 0.35).toFixed(1);
      prevRise = h.nodes[i].rise;
    }
    pipe += "L" + X(m.mainL + 30).toFixed(1) + " " + Y(prevRise + 0.35).toFixed(1);
    P.push('<path d="' + pipe + '" fill="none" stroke="var(--viz-line,#7cc7f2)" stroke-width="5" opacity=".9" stroke-linecap="round"/>');
    /* hydraulic grade line */
    pts = "M" + X(0).toFixed(1) + " " + Y(h.pumpHead).toFixed(1);
    for (i = 0; i < h.segs.length; i++) pts += "L" + X(h.segs[i].to).toFixed(1) + " " + Y(h.segs[i].headTo).toFixed(1);
    P.push('<path d="' + pts + '" fill="none" stroke="var(--accent,#2fd3c0)" stroke-width="1.6" stroke-dasharray="6 4"/>');
    /* offtakes */
    for (i = 0; i < h.nodes.length; i++) {
      n = h.nodes[i];
      var x = X(n.chainage);
      P.push('<path d="M' + x.toFixed(1) + " " + Y(n.rise + 0.35).toFixed(1) + "L" + x.toFixed(1) + " " + Y(n.head).toFixed(1) +
        '" stroke="var(--accent,#2fd3c0)" stroke-width="1" opacity=".45"/>');
      P.push('<circle cx="' + x.toFixed(1) + '" cy="' + Y(n.head).toFixed(1) + '" r="2.6" fill="var(--accent,#2fd3c0)"/>');
      P.push('<path d="M' + x.toFixed(1) + " " + Y(n.rise + 0.35).toFixed(1) + "L" + x.toFixed(1) + " " + Y(n.rise + 2.4).toFixed(1) +
        '" stroke="var(--viz-line,#7cc7f2)" stroke-width="2.4"/>');
      P.push('<text class="rp3d-m is-key" x="' + (x + 6).toFixed(1) + '" y="' + (Y(n.rise + 2.4) - 6).toFixed(1) + '" font-size="11">' +
        n.id + " · " + n.flow.toFixed(1) + " L/s · " + n.pressure.toFixed(1) + " m</text>");
    }
    P.push('<path d="M' + X(-30).toFixed(1) + " " + Y(h.minPressure).toFixed(1) + "L" + X(m.mainL + 30).toFixed(1) + " " + Y(h.minPressure).toFixed(1) +
      '" stroke="var(--fg-subtle,#8299ac)" stroke-width="1" stroke-dasharray="3 4" opacity=".7"/>');
    P.push('<text class="rp3d-m" x="' + X(-30).toFixed(1) + '" y="' + (Y(h.minPressure) - 6).toFixed(1) + '" font-size="11">p min ' +
      h.minPressure.toFixed(1) + " m</text>");
    P.push('<text class="rp3d-m is-key" x="' + X(0).toFixed(1) + '" y="' + (Y(h.pumpHead) - 8).toFixed(1) + '" font-size="11">Hp ' +
      h.pumpHead.toFixed(1) + " m · Q " + h.total.toFixed(1) + " L/s</text>");
    P.push('<svg x="' + L.chart[0] + '" y="' + L.chart[1] + '" width="' + L.chart[2] + '" height="' + L.chart[3] +
      '" viewBox="0 0 244 138">' + chartSVG(m, h).replace(/^<svg[^>]*>|<\/svg>$/g, "") + "</svg>");
    return '<svg class="rp3d-fb" viewBox="0 0 ' + L.W + " " + L.H + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' +
      ("مقطع شبكة ري: تصريف المضخة " + h.total.toFixed(1) + " لتر/ث، أقل ضغط عند المأخذ " + h.critical.pressure.toFixed(1) + " م") + '">' + P.join("") + "</svg>";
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
    var h = solve(model);

    var reduce = global.matchMedia ? global.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
    var small = Math.min(global.innerWidth || 1024, global.innerHeight || 768) < 620;

    el.classList.add("rh3d");
    if (!el.style.height && !el.clientHeight) el.style.height = small ? "320px" : "470px";

    if (global.IntersectionObserver && !options.eager) {
      var r0 = el.getBoundingClientRect(), vh = global.innerHeight || 800;
      if (r0.width > 0 && (r0.top > vh * 1.15 || r0.bottom < -vh * 0.15)) {
        var stub = {
          deferred: true, hydraulics: h, model: model,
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
          if (el._rd3d === stub) el._rd3d = real;
        }, { rootMargin: "240px" });
        dObs.observe(el);
        return stub;
      }
    }

    var canvas = document.createElement("canvas");
    canvas.className = "rh3d-canvas";
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "مقطع شبكة ري: تصريف المضخة " + h.total.toFixed(1) +
      " لتر/ث، أقل ضغط عند المأخذ " + h.critical.pressure.toFixed(1) + " م");
    el.appendChild(canvas);

    var lost = false;
    canvas.addEventListener("webglcontextlost", function (ev) {
      ev.preventDefault();
      lost = true;
      try { canvas.remove(); } catch (e) {}
      if (!el.querySelector(".rp3d-fb")) {
        el.insertAdjacentHTML("afterbegin", fallbackSVG(model, h, small));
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
      el.insertAdjacentHTML("afterbegin", fallbackSVG(model, h, small));
      el.insertAdjacentHTML("beforeend", '<span class="rh3d-note">نسخة ثابتة · WebGL غير متاح</span>');
      el.setAttribute("data-rh3d", "fallback");
      return {
        fallback: true, hydraulics: h, model: model, stats: { drawCalls: 0, triangles: 0, frames: 0, avgFrameMs: 0 },
        still: function () { return null; }, retint: function () {},
        pause: function () {}, resume: function () {}, destroy: function () { el.innerHTML = ""; }
      };
    }

    var pSolid = program(gl, VS_SOLID, FS_SOLID, ["aPos", "aNrm"],
      ["uVP", "uModel", "uCam", "uLight", "uColor", "uSun", "uFog", "uAccent", "uKind", "uCut", "uAlpha"]);
    var pSky = program(gl, VS_SKY, FS_SKY, ["aPos"], ["uTop", "uBottom", "uHaze"]);
    var pFlow = program(gl, VS_FLOW, FS_FLOW, ["aPos"], ["uVP", "uModel", "uColor", "uLight", "uTime", "uAlpha"]);
    var pLine = program(gl, VS_LINE, FS_LINE, ["aPos"], ["uVP", "uColor", "uAlpha"]);

    var gGround = upload(gl, buildGround(model, h));
    var gPipe = upload(gl, buildPipe(model, h, PR));
    var gStation = upload(gl, buildStation(model, h));
    var gOff = upload(gl, buildOfftakes(model, h));
    var gWater = upload(gl, buildPipe(model, h, PR * 0.66));
    var dims = buildLines(model, h);
    var bDim = buffer(gl, dims);
    var bSky = buffer(gl, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));

    var proj = mat4(), view = mat4(), vp = mat4(), model4 = ident(mat4());
    var W = 1, H = 1, scale = 1, camPos = [0, 0, 0], narrow = false, short = false, tiny = false;
    var st = { yaw: 0.10, pitch: 0.19, tYaw: 0, tPitch: 0, time: 0, frames: 0, sum: 0, avg: 16 };
    var stats = { drawCalls: 7, triangles: gGround.tris + gPipe.tris + gStation.tris + gOff.tris + gWater.tris + 2 };
    var T, C;
    function retint() {
      T = readTokens(el);
      C = {
        steel: shade(T, 0.30),
        pipe: mixc(rgb(T.surface), rgb(T.navyDeep), 0.22),
        ground: mixc(rgb(T.navyDeep), rgb(T.surface), 0.52),
        water: mixc(rgb(T.water), rgb(T.waterDeep), 0.30),
        deep: rgb(T.waterDeep),
        shallow: rgb(T.waterLight),
        sky: rgb(T.navy),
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
    hud.innerHTML = hudHTML(model, h);
    /* the grade line runs along the top of this scene: keep the plate below it */
    hud.style.insetBlockStart = "auto";
    hud.style.insetBlockEnd = "var(--sp-3,.75rem)";
    el.appendChild(hud);
    var chart = document.createElement("div");
    chart.className = "rh3d-chart";
    chart.innerHTML = chartSVG(model, h);
    el.appendChild(chart);

    var lv = [{ t: "Hp " + h.pumpHead.toFixed(1) + " m", x: nodeX(0) - 1.2, y: headY(h.pumpHead) + 0.30, under: false }], labs = [], lk;
    var shortLab = (global.innerWidth || 1024) < 620;
    for (k = 0; k < h.nodes.length; k++) {
      /* narrow frames get the short form so three offtakes still fit a row */
      lv.push({
        t: h.nodes[k].id + " " + h.nodes[k].flow.toFixed(1) + (shortLab ? "" : " L/s"),
        x: nodeX(h.nodes[k].chainage),
        y: groundY(h.nodes[k].rise) + 2.08,
        under: false
      });
    }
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
    function buildFitPts(h) {
      fitPts = [
        [nodeX(-26), 0, 0], [nodeX(0), headY(h.pumpHead) + 0.35, 0],
        [nodeX(model.mainL + 22), headY(h.segs[h.segs.length - 1].headTo), 0],
        [nodeX(model.mainL + 22), 0, 0],
        [nodeX(h.nodes[0].chainage), groundY(h.nodes[0].rise) - 0.35, 0],
        [nodeX(h.nodes[h.nodes.length - 1].chainage), groundY(h.nodes[h.nodes.length - 1].rise) - 0.35, 0]
      ];
    }
    buildFitPts(h);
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
      /* two passes: measure the subject, scale it to fill the band above the
         chart plate, then recentre on that band */
      var t15 = Math.tan(15 * Math.PI / 180);
      var padX = 12, padTop = 16;
      var plateH = Math.max(chart && chart.offsetHeight ? chart.offsetHeight : 0, hud && hud.offsetHeight ? hud.offsetHeight : 0);
      var padBottom = plateH + 16;
      var availW = Math.max(1, W - padX * 2);
      var availH = Math.max(1, H - padTop - padBottom);
      var midY = padTop + availH / 2;
      var target = [nodeX(model.mainL * 0.5), headY(model.pumpHead) * 0.45, 0];
      var R = Math.max(14, availW / (2 * t15)) , bb, k, wpp;
      bb = bboxAt(target, R);
      if (bb.x1 > bb.x0 && bb.y1 > bb.y0) {
        k = Math.min(availW / (bb.x1 - bb.x0), availH / (bb.y1 - bb.y0)) * 1.0;
        R = R / Math.max(0.2, k);
      }
      bb = bboxAt(target, R);
      wpp = 2 * R * t15 / H;
      target[0] += ((bb.x0 + bb.x1) / 2 - W / 2) * wpp / Math.cos(st.yaw);
      target[1] -= ((bb.y0 + bb.y1) / 2 - midY) * wpp;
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

      draw(gGround, 3, C.ground, 1);
      draw(gPipe, 0, C.pipe, 1);
      draw(gStation, 0, C.steel, 1);
      draw(gOff, 1, C.steel, 1);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(pFlow.p);
      gl.uniformMatrix4fv(pFlow.u.uVP, false, vp);
      gl.uniformMatrix4fv(pFlow.u.uModel, false, model4);
      gl.uniform3fv(pFlow.u.uColor, C.water);
      gl.uniform3fv(pFlow.u.uLight, C.sun);
      gl.uniform1f(pFlow.u.uTime, t);
      gl.uniform1f(pFlow.u.uAlpha, 0.94);
      gl.bindBuffer(gl.ARRAY_BUFFER, gWater.pos);
      gl.enableVertexAttribArray(pFlow.a.aPos);
      gl.vertexAttribPointer(pFlow.a.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gWater.idx);
      gl.drawElements(gl.TRIANGLES, gWater.count, gl.UNSIGNED_SHORT, 0);
      gl.disable(gl.BLEND);

      gl.useProgram(pLine.p);
      gl.uniformMatrix4fv(pLine.u.uVP, false, vp);
      gl.uniform3fv(pLine.u.uColor, C.line);
      gl.uniform1f(pLine.u.uAlpha, 0.8);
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
      st.yaw = 0.10 + Math.sin(st.time * 0.06) * 0.030;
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
      st.tYaw = ((e.clientX - r.left) / r.width - 0.5) * 0.34;
      st.tPitch = -((e.clientY - r.top) / r.height - 0.5) * 0.18;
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
      hydraulics: h, model: model, stats: stats,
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

  var API = { version: "1.0.0", model: MODEL, mount: mount, solve: solve, hw: hw, chartSVG: chartSVG };
  global.RafidNetwork3D = API;
  function auto() {
    var nodes = document.querySelectorAll("[data-rafid-network3d]");
    for (var i = 0; i < nodes.length; i++) if (!nodes[i]._rd3d) nodes[i]._rd3d = mount(nodes[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", auto);
  else auto();
})(typeof window !== "undefined" ? window : this);
