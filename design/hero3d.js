/* ==========================================================================
   مَجْرَى — hero3d.js
   A hand-written WebGL scene: an open-channel cross-section carrying water,
   drawn to real hydraulics. No libraries, no textures, no CDN.

   Stated problem (the numbers on screen come from these):
     Q = 10.10 m3/s   b = 5.00 m   side slope z = 1.5 H:1V
     n = 0.022        S = 0.0002   g = 9.81 m/s2
   These are the numbers of the platform's own worked example (chapter wsgv106,
   "العمق الطبيعي لترعة": b = 5.0 m, z = 1.5, n = 0.022, S = 0.0002, and the
   printed check Q = 10.10 m3/s at y = 1.8 m). An earlier version of this scene
   drew b = 3.50 m with n = 0.017: a channel that does not exist anywhere on the
   site, and with the example's n it would carry 7.81 m3/s, not 10.10. The scene
   now solves the example, so the drawing and the chapter agree.
   The normal depth y is solved from Manning, then everything (water depth,
   top width, wetted perimeter, velocity, Froude number) is derived from it
   and the section is modelled at those proportions: 1 unit = 1 metre.

   Contract:
     RafidHero3D.mount(element, options) -> { stats, still(), destroy() }
     auto-mounts every [data-rafid-hero3d] on load.
   Behaviour:
     - slow orbit, eases toward the pointer
     - prefers-reduced-motion: no rAF loop at all, one frame is drawn
     - no WebGL: an inline SVG section with the same numbers, no canvas
     - adaptive: drops render scale if frames run long; pauses off-screen
   ========================================================================== */
(function (global) {
  "use strict";

  /* ---------------------------------------------------------------- model */
  var MODEL = {
    Q: 10.10,      // m3/s  design discharge, the example's printed check at y = 1.8 m
    b: 5.00,       // m     bottom width, the example's channel
    z: 1.5,        // H:V   side slope
    n: 0.022,      // s/m^(1/3) Manning roughness, the example's
    S: 0.0002,     // m/m   bed slope
    g: 9.81,
    freeboard: 0.42,
    length: 14.0   // m     length of channel shown
  };

  function sectionAt(y, m) {
    var A = y * (m.b + m.z * y);
    var T = m.b + 2 * m.z * y;
    var P = m.b + 2 * y * Math.sqrt(1 + m.z * m.z);
    var R = A / P;
    return { A: A, T: T, P: P, R: R, D: A / T };
  }
  function manningQ(y, m) {
    var s = sectionAt(y, m);
    return (1 / m.n) * s.A * Math.pow(s.R, 2 / 3) * Math.sqrt(m.S);
  }
  /* bisection is plenty: Q(y) is monotonic and we need 1e-4 m */
  function normalDepth(m) {
    var lo = 0.02, hi = 6, mid = 0;
    for (var i = 0; i < 60; i++) {
      mid = (lo + hi) / 2;
      if (manningQ(mid, m) < m.Q) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }
  /* critical depth: Q^2 T / (g A^3) = 1, monotonic in y so bisection is enough */
  function criticalDepth(m) {
    var lo = 0.02, hi = 6, mid = 0, s;
    for (var i = 0; i < 60; i++) {
      mid = (lo + hi) / 2;
      s = sectionAt(mid, m);
      if ((m.Q * m.Q * s.T) / (m.g * s.A * s.A * s.A) > 1) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }
  function hydraulics(m) {
    var y = normalDepth(m);
    var s = sectionAt(y, m);
    var V = m.Q / s.A;
    var Fr = V / Math.sqrt(m.g * s.D);
    return { y: y, A: s.A, T: s.T, P: s.P, R: s.R, D: s.D, V: V, Fr: Fr, Q: m.Q, yc: criticalDepth(m) };
  }

  /* ------------------------------------------------------------------ math */
  function mat4() { return new Float32Array(16); }
  function perspective(out, fovy, aspect, near, far) {
    var f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
    out[0] = f / aspect; out[1] = 0; out[2] = 0; out[3] = 0;
    out[4] = 0; out[5] = f; out[6] = 0; out[7] = 0;
    out[8] = 0; out[9] = 0; out[10] = (far + near) * nf; out[11] = -1;
    out[12] = 0; out[13] = 0; out[14] = 2 * far * near * nf; out[15] = 0;
    return out;
  }
  function lookAt(out, eye, center, up) {
    var z0 = eye[0] - center[0], z1 = eye[1] - center[1], z2 = eye[2] - center[2];
    var len = Math.hypot(z0, z1, z2) || 1;
    z0 /= len; z1 /= len; z2 /= len;
    var x0 = up[1] * z2 - up[2] * z1, x1 = up[2] * z0 - up[0] * z2, x2 = up[0] * z1 - up[1] * z0;
    len = Math.hypot(x0, x1, x2) || 1; x0 /= len; x1 /= len; x2 /= len;
    var y0 = z1 * x2 - z2 * x1, y1 = z2 * x0 - z0 * x2, y2 = z0 * x1 - z1 * x0;
    out[0] = x0; out[1] = y0; out[2] = z0; out[3] = 0;
    out[4] = x1; out[5] = y1; out[6] = z1; out[7] = 0;
    out[8] = x2; out[9] = y2; out[10] = z2; out[11] = 0;
    out[12] = -(x0 * eye[0] + x1 * eye[1] + x2 * eye[2]);
    out[13] = -(y0 * eye[0] + y1 * eye[1] + y2 * eye[2]);
    out[14] = -(z0 * eye[0] + z1 * eye[1] + z2 * eye[2]);
    out[15] = 1;
    return out;
  }
  function mul(out, a, b) {
    for (var i = 0; i < 4; i++) {
      var ai0 = a[i], ai1 = a[i + 4], ai2 = a[i + 8], ai3 = a[i + 12];
      out[i] = ai0 * b[0] + ai1 * b[1] + ai2 * b[2] + ai3 * b[3];
      out[i + 4] = ai0 * b[4] + ai1 * b[5] + ai2 * b[6] + ai3 * b[7];
      out[i + 8] = ai0 * b[8] + ai1 * b[9] + ai2 * b[10] + ai3 * b[11];
      out[i + 12] = ai0 * b[12] + ai1 * b[13] + ai2 * b[14] + ai3 * b[15];
    }
    return out;
  }
  function project(mvp, p, w, h) {
    var x = mvp[0] * p[0] + mvp[4] * p[1] + mvp[8] * p[2] + mvp[12];
    var y = mvp[1] * p[0] + mvp[5] * p[1] + mvp[9] * p[2] + mvp[13];
    var wc = mvp[3] * p[0] + mvp[7] * p[1] + mvp[11] * p[2] + mvp[15];
    if (wc <= 0.001) return null;
    return { x: (x / wc * 0.5 + 0.5) * w, y: (0.5 - y / wc * 0.5) * h, w: wc };
  }

  /* -------------------------------------------------------------- geometry */
  /* every mesh: { pos:[], nrm:[], uv:[], idx:[], mode } — 1 unit = 1 metre */
  function mesh() { return { pos: [], nrm: [], uv: [], idx: [], tris: 0 }; }

  function quad(m, a, b, c, d, n, uvs) {
    var base = m.pos.length / 3;
    var pts = [a, b, c, d];
    for (var i = 0; i < 4; i++) {
      m.pos.push(pts[i][0], pts[i][1], pts[i][2]);
      m.nrm.push(n[0], n[1], n[2]);
      m.uv.push(uvs ? uvs[i][0] : 0, uvs ? uvs[i][1] : 0);
    }
    m.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    m.tris += 2;
  }

  /* the lining: left slope, bed, right slope, extruded along z */
  function buildLining(m, yw) {
    lin = mesh();
    var b = m.b, z = m.z, H = yw + m.freeboard, L = m.length / 2;
    var xTop = b / 2 + z * H;
    var sl = Math.sqrt(1 + z * z);
    // left slope: from top edge to bed edge, normal points into the channel
    var nl = [-1 / sl, z / sl, 0];
    var nr = [1 / sl, z / sl, 0];
    quad(lin, [-xTop, H, -L], [-b / 2, 0, -L], [-b / 2, 0, L], [-xTop, H, L], nl, [[0, 0], [1, 0], [1, 1], [0, 1]]);
    quad(lin, [-b / 2, 0, -L], [b / 2, 0, -L], [b / 2, 0, L], [-b / 2, 0, L], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]);
    quad(lin, [b / 2, 0, -L], [xTop, H, -L], [xTop, H, L], [b / 2, 0, L], nr, [[0, 0], [1, 0], [1, 1], [0, 1]]);
    // end walls so the cut reads as solid from the front
    quad(lin, [-xTop, H, -L], [-b / 2, 0, -L], [b / 2, 0, -L], [xTop, H, -L], [0, 0, -1]);
    quad(lin, [xTop, H, L], [b / 2, 0, L], [-b / 2, 0, L], [-xTop, H, L], [0, 0, 1]);
  }

  /* earth embankment either side of the lining, with a hatched top */
  function buildEarth(m, yw) {
    ear = mesh();
    var H = yw + m.freeboard, L = m.length / 2, xTop = m.b / 2 + m.z * H, W = 6.2, D = 1.6;
    // top surfaces
    quad(ear, [-W, H, -L], [-xTop, H, -L], [-xTop, H, L], [-W, H, L], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]);
    quad(ear, [xTop, H, -L], [W, H, -L], [W, H, L], [xTop, H, L], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]);
    // outer faces
    quad(ear, [-W, H, -L], [-W, H, L], [-W, -D, L], [-W, -D, -L], [-1, 0, 0]);
    quad(ear, [W, H, -L], [W, H, L], [W, -D, L], [W, -D, -L], [1, 0, 0]);
    // front and back cut faces
    quad(ear, [-W, H, -L], [-xTop, H, -L], [-xTop, -D, -L], [-W, -D, -L], [0, 0, -1]);
    quad(ear, [xTop, H, -L], [W, H, -L], [W, -D, -L], [xTop, -D, -L], [0, 0, -1]);
    quad(ear, [-W, H, L], [-xTop, H, L], [-xTop, -D, L], [-W, -D, L], [0, 0, 1]);
    quad(ear, [xTop, H, L], [W, H, L], [W, -D, L], [xTop, -D, L], [0, 0, 1]);
    // underside
    quad(ear, [-W, -D, -L], [W, -D, -L], [W, -D, L], [-W, -D, L], [0, -1, 0]);
  }

  /* water: side faces (volume) + a subdivided wavy top surface */
  function buildWaterSides(yw) {
    var m = MODEL;
    var b = m.b, z = m.z, L = m.length / 2, xt = b / 2 + z * yw;
    var sl = Math.sqrt(1 + z * z);
    var w = mesh();
    quad(w, [-xt, yw, -L], [-b / 2, 0, -L], [-b / 2, 0, L], [-xt, yw, L], [-1 / sl, z / sl, 0]);
    quad(w, [b / 2, 0, -L], [xt, yw, -L], [xt, yw, L], [b / 2, 0, L], [1 / sl, z / sl, 0]);
    quad(w, [-b / 2, 0, -L], [b / 2, 0, -L], [b / 2, 0, L], [-b / 2, 0, L], [0, 1, 0]);
    /* no flat lid here: the subdivided top surface (buildWaterTop) closes the
       volume. Two coplanar surfaces at y = yw z-fought and read as a jagged
       tear across the water. */
    return w;
  }
  function buildWaterTop(yw, nx, nz) {
    var m = MODEL;
    var xt = m.b / 2 + m.z * yw, L = m.length / 2;
    var w = { pos: [], nrm: [], uv: [], idx: [], tris: 0, wTop: xt * 2, len: m.length };
    for (var j = 0; j <= nz; j++) {
      for (var i = 0; i <= nx; i++) {
        var u = i / nx, v = j / nz;
        w.pos.push(-xt + u * 2 * xt, yw, -L + v * m.length);
        w.nrm.push(0, 1, 0);
        w.uv.push(u, v);
      }
    }
    for (j = 0; j < nz; j++) {
      for (i = 0; i < nx; i++) {
        var a = j * (nx + 1) + i, b2 = a + 1, c = a + nx + 1, d = c + 1;
        w.idx.push(a, c, b2, b2, c, d);
        w.tris += 2;
      }
    }
    return w;
  }

  /* dimension lines: b at the bed, y on the water surface, drawn as segments */
  function buildDims(yw) {
    var m = MODEL;
    var b = m.b, L = m.length / 2, xt = b / 2 + m.z * yw, zz = L + 0.40;
    var v = [];
    function seg(a, c) { v.push(a[0], a[1], a[2], c[0], c[1], c[2]); }
    // b
    seg([-b / 2, -0.34, zz], [b / 2, -0.34, zz]);
    seg([-b / 2, -0.34, zz], [-b / 2, -0.06, zz]);
    seg([b / 2, -0.34, zz], [b / 2, -0.06, zz]);
    // y
    var x = xt + 0.55;
    seg([x, 0.0, zz], [x, yw, zz]);
    seg([x - 0.16, yw, zz], [x + 0.16, yw, zz]);
    seg([x - 0.16, 0.0, zz], [x + 0.16, 0.0, zz]);
    // water surface line across, so the level reads at a glance
    seg([-xt, yw, zz], [xt, yw, zz]);
    // yc: the critical depth, dashed, so y against yc reads without arithmetic
    var yc = criticalDepth(m), xtc = b / 2 + m.z * yc, xd;
    for (xd = -xtc; xd < xtc - 0.05; xd += 0.46) {
      seg([xd, yc, zz], [Math.min(xd + 0.28, xtc), yc, zz]);
    }
    return new Float32Array(v);
  }
  var lin = mesh(), ear = mesh();

  /* ---------------------------------------------------------------- shaders */
  var VS_SOLID = [
    "attribute vec3 aPos; attribute vec3 aNrm; attribute vec2 aUv;",
    "uniform mat4 uVP; varying vec3 vN; varying vec3 vW; varying vec2 vUv;",
    "void main(){ vW = aPos; vN = aNrm; vUv = aUv; gl_Position = uVP * vec4(aPos, 1.0); }"
  ].join("\n");

  var FS_SOLID = [
    "precision highp float;",
    "varying vec3 vN; varying vec3 vW; varying vec2 vUv;",
    "uniform vec3 uCam; uniform vec3 uLight; uniform vec3 uColor; uniform vec3 uSun;",
    "uniform vec3 uFog; uniform float uWaterY; uniform float uKind;",
    "void main(){",
    "  vec3 N = normalize(vN);",
    "  float lam = max(dot(N, uLight), 0.0);",
    "  float sky = 0.5 + 0.5 * N.y;",
    "  vec3 col = uColor * (0.36 + 0.50 * lam + 0.30 * sky);",
    "  if (uKind < 0.5) {",                                  // concrete lining
    "    float d = vW.y - uWaterY;",
    "    col = mix(col * 0.58, col, smoothstep(-0.03, 0.34, d));",  // wet band at the waterline
    "    col += uSun * 0.06 * pow(lam, 12.0);",
    "  } else if (uKind > 1.5) {",                           // water body (flat)
    "    col = uColor * (0.55 + 0.45 * sky);",
    "  } else {",                                            // earth: diagonal hatch
    "    float h = step(0.5, fract((vW.x + vW.y) * 2.2 + vW.z * 0.30));",
    "    col *= 0.86 + 0.14 * h;",
    "  }",
    "  vec3 Vd = normalize(uCam - vW);",
    "  col += uSun * 0.05 * pow(1.0 - abs(dot(N, Vd)), 3.0);",
    "  float fog = clamp(length(vW - uCam) / 34.0, 0.0, 0.55);",
    "  col = mix(col, uFog, fog);",
    "  gl_FragColor = vec4(col, 1.0);",
    "}"
  ].join("\n");

  var VS_SKY = [
    "attribute vec2 aPos; varying vec2 vUv;",
    "void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.9999, 1.0); }"
  ].join("\n");

  var FS_SKY = [
    "precision highp float; varying vec2 vUv;",
    "uniform vec3 uTop; uniform vec3 uBottom; uniform vec3 uHaze;",
    "void main(){",
    "  float h = clamp(vUv.y, 0.0, 1.0);",
    "  vec3 c = mix(uBottom, uTop, pow(h, 0.80));",
    "  c += uHaze * exp(-pow((h - 0.34) * 5.5, 2.0)) * 0.35;",
    "  gl_FragColor = vec4(c, 1.0);",
    "}"
  ].join("\n");

  var VS_WATER = [
    "attribute vec3 aPos; attribute vec2 aUv;",
    "uniform mat4 uVP; uniform float uTime; uniform float uAmp;",
    "uniform float uWTop; uniform float uLen;",
    "varying vec3 vW; varying vec3 vN; varying vec2 vUv;",
    "void main(){",
    "  float u = aUv.x, v = aUv.y;",
    "  float w = sin(v * 8.0 - uTime * 1.5) * 0.50",
    "          + sin(u * 6.0 + v * 3.5 + uTime * 1.1) * 0.30",
    "          + sin(v * 21.0 + u * 2.5 - uTime * 2.3) * 0.18;",
    "  vec3 p = aPos; p.y += w * uAmp;",
    "  float dwdv = cos(v * 8.0 - uTime * 1.5) * 4.0",
    "             + cos(u * 6.0 + v * 3.5 + uTime * 1.1) * 1.05",
    "             + cos(v * 21.0 + u * 2.5 - uTime * 2.3) * 3.78;",
    "  float dwdu = cos(u * 6.0 + v * 3.5 + uTime * 1.1) * 1.80",
    "             + cos(v * 21.0 + u * 2.5 - uTime * 2.3) * 0.45;",
    "  vec3 Tu = vec3(uWTop, dwdu * uAmp, 0.0);",
    "  vec3 Tv = vec3(0.0, dwdv * uAmp, uLen);",
    "  vN = normalize(cross(Tv, Tu));",
    "  vW = p; vUv = aUv;",
    "  gl_Position = uVP * vec4(p, 1.0);",
    "}"
  ].join("\n");

  var FS_WATER = [
    "precision highp float;",
    "varying vec3 vW; varying vec3 vN; varying vec2 vUv;",
    "uniform vec3 uCam; uniform vec3 uSun; uniform vec3 uDeep; uniform vec3 uShallow;",
    "uniform vec3 uSky; uniform vec3 uHorizon; uniform float uTime;",
    "void main(){",
    "  vec3 N = normalize(vN);",
    "  N = normalize(N + vec3(sin(vUv.y * 150.0 + uTime * 2.1) * 0.045",
    "                         + sin(vUv.y * 61.0 - vUv.x * 24.0 - uTime * 3.4) * 0.038",
    "                         + sin(vUv.y * 311.0 + vUv.x * 37.0 - uTime * 5.2) * 0.022, 0.0,",
    "                         cos(vUv.x * 104.0 - uTime * 1.6) * 0.045",
    "                         + cos(vUv.x * 47.0 + vUv.y * 18.0 + uTime * 2.9) * 0.034",
    "                         + cos(vUv.x * 268.0 - vUv.y * 41.0 + uTime * 4.6) * 0.020));",
    "  vec3 V = normalize(uCam - vW);",
    "  float ndv = clamp(dot(N, V), 0.0, 1.0);",
    "  float fres = pow(1.0 - ndv, 5.0);",
    "  vec3 R = reflect(-V, N);",
    "  vec3 refl = mix(uHorizon, uSky, clamp(R.y * 1.5 + 0.15, 0.0, 1.0));",
    "  vec3 H = normalize(V + uSun);",
    "  float spec = pow(max(dot(N, H), 0.0), 430.0) * 1.9;",
    "  vec3 base = mix(uDeep, uShallow, clamp(vUv.x * 0.35 + 0.35, 0.0, 1.0));",
    "  float streak = smoothstep(0.70, 1.0, sin(vUv.y * 44.0 - uTime * 2.7 + sin(vUv.x * 7.0) * 2.0));",
    "  vec3 col = mix(base, refl, 0.12 + 0.46 * fres) + uSun * spec + vec3(streak * 0.06);",
    "  gl_FragColor = vec4(col, 0.88 + 0.10 * fres);",
    "}"
  ].join("\n");

  var VS_LINE = [
    "attribute vec3 aPos; uniform mat4 uVP;",
    "void main(){ gl_Position = uVP * vec4(aPos, 1.0); }"
  ].join("\n");
  var FS_LINE = [
    "precision highp float; uniform vec3 uColor; uniform float uAlpha;",
    "void main(){ gl_FragColor = vec4(uColor, uAlpha); }"
  ].join("\n");

  /* ------------------------------------------------------------- gl helpers */
  function compile(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      var log = gl.getShaderInfoLog(s);
      gl.deleteShader(s);
      throw new Error("shader: " + log);
    }
    return s;
  }
  function program(gl, vs, fs, attribs, uniforms) {
    var p = gl.createProgram();
    gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("link: " + gl.getProgramInfoLog(p));
    var o = { p: p, a: {}, u: {} };
    attribs.forEach(function (n) { o.a[n] = gl.getAttribLocation(p, n); });
    uniforms.forEach(function (n) { o.u[n] = gl.getUniformLocation(p, n); });
    return o;
  }
  function buffer(gl, data, target) {
    var b = gl.createBuffer();
    gl.bindBuffer(target || gl.ARRAY_BUFFER, b);
    gl.bufferData(target || gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return b;
  }

  /* --------------------------------------------------------------- colours */
  /* the scene takes its palette from tokens.css: no colour is hard-coded here */
  function readTokens(el) {
    var cs = getComputedStyle(el);
    function tok(name, fb) {
      var v = cs.getPropertyValue(name).trim();
      return v || fb;
    }
    return {
      water: tok("--water-500", "#1687c9"),
      waterDeep: tok("--water-700", "#085c90"),
      waterLight: tok("--sky-200", "#a8dcf8"),
      navy: tok("--bg-2", tok("--navy-900", "#071b2e")),
      navyDeep: tok("--scene-bg", tok("--bg", tok("--navy-950", "#04101f"))),
      bg: tok("--scene-bg", tok("--bg", "#04101f")),
      surface: tok("--surface-3", "#0d2a42"),
      accent: tok("--accent", "#2fd3c0"),
      fg: tok("--fg", "#e8f2f8"),
      muted: tok("--fg-muted", "#a8bfd1")
    };
  }
  /* sRGB hex -> linear-ish vec3 for the shaders (gamma 2.2 approximation) */
  function rgb(str) {
    var m = str.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (!m) return [0.1, 0.4, 0.7];
    var h = m[1];
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
  }
  function shade(T, k) {
    var bg = rgb(T.bg || T.surface), lite = (bg[0] + bg[1] + bg[2]) / 3 > 0.5;
    var kk = lite ? 0.5 + (k - 0.5) * 0.55 : k;
    return mixc(rgb(T.surface), rgb(T.fg), Math.max(0, Math.min(1, kk)));
  }
  function mixc(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

  /* ------------------------------------------------------------------- css */
  var CSS = [
    ".rh3d{position:relative;overflow:hidden;border-radius:var(--radius-lg,14px);",
    "background:var(--scene-bg,#04101f);border:1px solid var(--border,rgba(124,199,242,.16));isolation:isolate}",
    ".rh3d-canvas{display:block;width:100%;height:100%}",
    ".rh3d-hud{position:absolute;inset-block-start:var(--sp-4,1rem);inset-inline-start:var(--sp-4,1rem);",
    "display:grid;gap:2px;padding:var(--sp-3,.75rem) var(--sp-4,1rem);",
    "background:color-mix(in oklab,var(--surface-2,#0a2237) 86%,transparent);",
    "border:1px solid var(--border,rgba(124,199,242,.16));border-radius:var(--radius-md,10px);",
    "backdrop-filter:blur(6px);font-size:var(--fs-xs,13px);color:var(--fg-muted,#a8bfd1);line-height:1.6}",
    ".rh3d-hud div{display:flex;align-items:baseline;justify-content:space-between;gap:.75em}",
    ".rh3d-hud b{font-family:var(--font-mono,monospace);color:var(--fg,#e8f2f8);font-weight:500;",
    "font-variant-numeric:tabular-nums;direction:ltr;unicode-bidi:isolate}",
    ".rh3d-hud span{font-family:var(--font-mono,monospace);direction:ltr;unicode-bidi:isolate;opacity:.75}",
    ".rh3d-lab{position:absolute;left:0;top:0;padding:1px 6px;border-radius:var(--radius-xs,4px);",
    "background:color-mix(in oklab,var(--surface-2,#0a2237) 88%,transparent);",
    "border:1px solid var(--border-strong,rgba(124,199,242,.5));",
    "font-family:var(--font-mono,monospace);font-size:11px;letter-spacing:.01em;",
    "color:var(--fg,#e8f2f8);direction:ltr;unicode-bidi:isolate;white-space:nowrap;",
    "will-change:transform;pointer-events:none}",
    ".rh3d-note{position:absolute;inset-block-end:var(--sp-3,.75rem);inset-inline-end:var(--sp-4,1rem);",
    "font-size:var(--fs-2xs,12px);color:var(--fg-subtle,#8299ac)}",
    "@media (max-width:40rem){.rh3d-hud{font-size:11px;padding:.5rem .6rem;line-height:1.5}}",
    ".rh3d-fb{display:block;width:100%;height:auto}",
    ".rh3d[data-rh3d=fallback]{display:block;height:auto;overflow:visible;padding:var(--sp-3,.75rem)}",
    ".rh3d[data-rh3d=fallback] .rh3d-note{position:static;display:block;margin-block-start:6px;text-align:end}",
    ".rh3d-fb-t{font-family:var(--font-ar,inherit);font-size:14px;fill:var(--fg-subtle,#8299ac)}",
    ".rh3d-fb-m{font-family:var(--font-mono,monospace);font-size:13px;fill:var(--fg-muted,#a8bfd1);",
    "direction:ltr;unicode-bidi:isolate;letter-spacing:0}",
    ".rh3d-fb-m.is-key{fill:var(--fg,#e8f2f8)}"
  ].join("");

  function ensureCss() {
    if (document.getElementById("rh3d-css")) return;
    var s = document.createElement("style");
    s.id = "rh3d-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ---------------------------------------------------------------- fallback */
  function fallbackSVG(h, m, box) {
    /* The block takes the height its own content needs: the section is drawn at
       the panel's real width in CSS pixels and the block grows to fit it, so the
       discharge line above the water and the dimensions under the bed stay
       inside the frame at every width. */
    var W = Math.max(300, Math.round((box && box.w) || 740));
    var pad = 12, narrow = W < 460;
    var hb0 = m.b / 2, ht0 = hb0 + m.z * h.y;
    var arrowGap = narrow ? 26 : 30, topPad = arrowGap + 30, botPad = 58;
    var rightPad = narrow ? 58 : 92, leftPad = narrow ? 16 : 52;
    var drawW = W - leftPad - pad - rightPad;
    var sc = drawW / (2 * ht0 + 0.7);
    var H = Math.round(topPad + h.y * sc + botPad);
    var L = {
      W: W, H: H, sc: sc, fs: 13,
      cx: leftPad + drawW / 2,
      by: topPad + h.y * sc,
      dyGap: narrow ? 16 : 26,
      arrowGap: arrowGap
    };
    function X(x) { return L.cx + x * L.sc; }
    function Y(y) { return L.by - y * L.sc; }
    var hb = m.b / 2, ht = hb + m.z * h.y;
    var P = [];
    function txt(x, y, body, cls, anchor, rot) {
      return '<text class="rh3d-fb-m' + (cls ? " " + cls : "") + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" style="font-size:' + L.fs + 'px"' +
        (anchor ? ' text-anchor="' + anchor + '"' : "") +
        (rot ? ' transform="rotate(-90 ' + x.toFixed(1) + " " + y.toFixed(1) + ')"' : "") + ">" + body + "</text>";
    }
    /* section, water prism, surface, and the ground either side of it */
    var outline = "M" + X(-ht) + " " + Y(h.y) + "L" + X(-hb) + " " + Y(0) + "L" + X(hb) + " " + Y(0) + "L" + X(ht) + " " + Y(h.y);
    P.push('<path d="' + outline + '" fill="var(--surface-3,#0d2a42)" stroke="var(--viz-line,#7cc7f2)" stroke-width="2.5" stroke-linejoin="round"/>');
    P.push('<path d="' + outline + 'Z" fill="url(#rh3d-fb-w)" opacity=".92"/>');
    P.push('<path d="M' + X(-ht) + " " + Y(h.y) + "L" + X(ht) + " " + Y(h.y) + '" stroke="var(--sky-100,#cfebfb)" stroke-width="2.5"/>');
    var bank = narrow ? 18 : 48;
    P.push('<path d="M' + (X(-ht) - bank) + " " + Y(h.y) + "L" + X(-ht) + " " + Y(h.y) + "M" + X(ht) + " " + Y(h.y) + "L" + (X(ht) + bank) + " " + Y(h.y) + '" stroke="var(--border-strong,#6b8598)" stroke-width="2"/>');
    /* discharge arrow along the water surface, with its value on the arrow */
    var ay = Y(h.y) - L.arrowGap, ax0 = X(ht) - 4, ax1 = X(-ht) + 4;
    P.push('<path d="M' + ax0 + " " + ay + "L" + ax1 + " " + ay + '" stroke="var(--accent,#2fd3c0)" stroke-width="2"/>');
    P.push('<path d="M' + (ax1 + 12) + " " + ay + 'l12 5.5l-12 5.5z" fill="var(--accent,#2fd3c0)"/>');
    var qBody = "Q = " + m.Q.toFixed(2) + " m\u00b3/s \u00b7 V = " + h.V.toFixed(2) + " m/s";
    P.push(narrow
      ? '<text class="rh3d-fb-m is-key" x="' + L.cx.toFixed(1) + '" y="' + (ay - 10).toFixed(1) + '" text-anchor="middle" style="font-size:11.5px">' + qBody + "</text>"
      : '<text class="rh3d-fb-m is-key" x="' + X(-ht).toFixed(1) + '" y="' + (ay - 12).toFixed(1) + '" style="font-size:13px">' + qBody + "</text>");
    /* bed width, dimensioned under the bed */
    var bY = L.by + 26;
    P.push('<path d="M' + X(-hb) + " " + bY + "L" + X(hb) + " " + bY + '" stroke="var(--fg-muted,#a8bfd1)" stroke-width="1.4"/>');
    P.push('<path d="M' + X(-hb) + " " + (bY - 6) + "L" + X(-hb) + " " + (bY + 6) + "M" + X(hb) + " " + (bY - 6) + "L" + X(hb) + " " + (bY + 6) + '" stroke="var(--fg-muted,#a8bfd1)" stroke-width="1.4"/>');
    P.push(txt(X(0), bY + 22, "b = " + m.b.toFixed(2) + " m", "", "middle"));
    /* depth, dimensioned clear of the bank; rotated where width is tight */
    var dy = X(ht) + L.dyGap;
    P.push('<path d="M' + dy + " " + Y(0) + "L" + dy + " " + Y(h.y) + '" stroke="var(--fg-muted,#a8bfd1)" stroke-width="1.4"/>');
    P.push('<path d="M' + (dy - 6) + " " + Y(0) + "L" + (dy + 6) + " " + Y(0) + "M" + (dy - 6) + " " + Y(h.y) + "L" + (dy + 6) + " " + Y(h.y) + '" stroke="var(--fg-muted,#a8bfd1)" stroke-width="1.4"/>');
    if (narrow) P.push(txt(dy + 15, Y(h.y / 2), "y = " + h.y.toFixed(2) + " m", "", "middle", true));
    else P.push(txt(dy - 9, Y(h.y / 2) + 5, "y = " + h.y.toFixed(2) + " m", "", "end"));
    /* critical depth: dashed across the water, labelled on the left bank */
    var yc = h.yc, htc = hb + m.z * yc;
    P.push('<path d="M' + X(-htc).toFixed(1) + " " + Y(yc).toFixed(1) + "L" + X(htc).toFixed(1) + " " + Y(yc).toFixed(1) +
      '" stroke="var(--accent,#2fd3c0)" stroke-width="1.6" stroke-dasharray="7 5"/>');
    if (narrow) P.push(txt(X(-htc) + 8, Y(yc) - 6, "yc = " + yc.toFixed(2) + " m", "is-key"));
    else P.push(txt(X(-htc) - 8, Y(yc) + 4, "yc = " + yc.toFixed(2) + " m", "is-key", "end"));
    /* side slope, off the section so it never sits on the water */
    P.push(narrow ? txt(W - pad, bY + 22, "1 : " + m.z.toFixed(1), "", "end")
                  : txt(X(hb) + 22, bY + 22, "1 : " + m.z.toFixed(1)));
    return [
      '<svg class="rh3d-fb" viewBox="0 0 ' + L.W + " " + L.H + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' +
        ("مقطع عرضي لقناة مفتوحة: عرض القاع " + m.b.toFixed(2) + " م، العمق " + h.y.toFixed(2) + " م، التصرف " + m.Q.toFixed(2) + " م3/ث") + '">',
      '<defs><linearGradient id="rh3d-fb-w" x1="0" y1="0" x2="0" y2="1">',
      '<stop offset="0" stop-color="var(--water-400,#3fa8e0)"/>',
      '<stop offset="1" stop-color="var(--water-700,#085c90)"/></linearGradient></defs>',
      P.join(""),
      "</svg>"
    ].join("");
  }

  /* ------------------------------------------------- fallback entry point -- */
  function fbMount(el, h, m) {
    el.style.height = "auto";
    el.style.blockSize = "auto";
    el.insertAdjacentHTML("afterbegin", fallbackSVG(h, m, { w: el.clientWidth, h: el.clientHeight }));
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
    var h = hydraulics(model);

    var reduce = global.matchMedia ? global.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
    var small = Math.min(global.innerWidth || 1024, global.innerHeight || 768) < 620;

    el.classList.add("rh3d");
    if (!el.style.height && !el.clientHeight) el.style.height = small ? "320px" : "480px";

    var canvas = document.createElement("canvas");
    canvas.className = "rh3d-canvas";
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "مقطع ثلاثي الأبعاد لقناة مفتوحة: عرض القاع " + model.b.toFixed(2) +
      " م، العمق " + h.y.toFixed(2) + " م، تصرف " + model.Q.toFixed(2) + " م3/ث");
    el.appendChild(canvas);

    var gl = null;
    try {
      gl = canvas.getContext("webgl", { antialias: true, alpha: false, depth: true, preserveDrawingBuffer: true })
        || canvas.getContext("experimental-webgl");
    } catch (e) { gl = null; }

    if (!gl) {
      canvas.remove();
      fbMount(el, h, model);
      el.insertAdjacentHTML("beforeend", '<span class="rh3d-note">نسخة ثابتة · WebGL غير متاح</span>');
      el.setAttribute("data-rh3d", "fallback");
      return {
        fallback: true, hydraulics: h, stats: { drawCalls: 0, triangles: 0, frames: 0, avgFrameMs: 0 },
        still: function () { return null; }, retint: function () {}, destroy: function () { el.innerHTML = ""; }
      };
    }

    var pSolid = program(gl, VS_SOLID, FS_SOLID, ["aPos", "aNrm", "aUv"],
      ["uVP", "uCam", "uLight", "uColor", "uSun", "uFog", "uWaterY", "uKind"]);
    var pSky = program(gl, VS_SKY, FS_SKY, ["aPos"], ["uTop", "uBottom", "uHaze"]);
    var pWater = program(gl, VS_WATER, FS_WATER, ["aPos", "aUv"],
      ["uVP", "uTime", "uAmp", "uWTop", "uLen", "uCam", "uSun", "uDeep", "uShallow", "uSky", "uHorizon"]);
    var pLine = program(gl, VS_LINE, FS_LINE, ["aPos"], ["uVP", "uColor", "uAlpha"]);

    buildLining(model, h.y);
    buildEarth(model, h.y);
    var sides = buildWaterSides(h.y);
    var nx = small ? 14 : 26, nz = small ? 20 : 34;
    var top = buildWaterTop(h.y, nx, nz);
    var dims = buildDims(h.y);

    function pack(m) {
      return {
        pos: buffer(gl, new Float32Array(m.pos)),
        nrm: m.nrm.length ? buffer(gl, new Float32Array(m.nrm)) : null,
        uv: m.uv.length ? buffer(gl, new Float32Array(m.uv)) : null,
        idx: buffer(gl, new Uint16Array(m.idx), gl.ELEMENT_ARRAY_BUFFER),
        count: m.idx.length, tris: m.tris
      };
    }
    var gLin = pack(lin), gEar = pack(ear), gSide = pack(sides), gTop = pack(top);
    var bDim = buffer(gl, dims);
    var bSky = buffer(gl, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
    var tris = gLin.tris + gEar.tris + gSide.tris + gTop.tris;
    var calls = 6;

    var T, C;
    function retint() {
      T = readTokens(el);
      C = {
      concrete: shade(T, 0.22),
      earth: mixc(rgb(T.surface), rgb(T.navyDeep), 0.30),
      waterBody: rgb(T.waterDeep),
      deep: mixc(rgb(T.waterDeep), rgb(T.navyDeep), 0.55),
      shallow: rgb(T.water),
      sky: mixc(rgb(T.navy), rgb(T.waterLight), 0.12),
      horizon: mixc(rgb(T.waterLight), rgb(T.navy), 0.25),
      sun: mixc([1, 1, 1], rgb(T.waterLight), 0.35),
      fog: mixc(rgb(T.navyDeep), rgb(T.waterLight), 0.07),
      line: rgb(T.accent)
      };
      stats.tokens = { water: T.water, navy: T.navy, accent: T.accent, fg: T.fg };
    }
    var light = (function () { var v = [0.45, 0.78, 0.42], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
    var sun = (function () { var v = [0.42, 0.52, 0.74], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();

    var hud = document.createElement("div");
    hud.className = "rh3d-hud";
    hud.innerHTML = "<div><span>Q</span><b>" + model.Q.toFixed(2) + " m³/s</b></div>" +
      "<div><span>b</span><b>" + model.b.toFixed(2) + " m</b></div>" +
      "<div><span>z</span><b>1 : " + model.z.toFixed(1) + "</b></div>" +
      "<div><span>y</span><b>" + h.y.toFixed(2) + " m</b></div>" +
      "<div><span>V</span><b>" + h.V.toFixed(2) + " m/s</b></div>" +
      "<div><span>Fr</span><b>" + h.Fr.toFixed(2) + "</b></div>";
    el.appendChild(hud);
    var labs = {};
    [["b", "b = " + model.b.toFixed(2) + " m"], ["y", "y = " + h.y.toFixed(2) + " m"],
      ["yc", "yc = " + h.yc.toFixed(2) + " m"]].forEach(function (pair) {
      var d = document.createElement("div");
      d.className = "rh3d-lab";
      d.textContent = pair[1];
      el.appendChild(d);
      labs[pair[0]] = d;
    });

    var proj = mat4(), view = mat4(), vp = mat4();
    var W = 1, H = 1, scale = 1, camPos = [0, 0, 0];
    var st = { yaw: 0.60, pitch: 0.28, tYaw: 0, tPitch: 0, time: 0, frames: 0, sum: 0, avg: 16 };
    var stats0 = {
      drawCalls: calls, triangles: tris, indices: gLin.count + gEar.count + gSide.count + gTop.count,
      frames: 0, avgFrameMs: 0, fps: 0, renderScale: 1, renderer: "",
      hydraulics: { Q: model.Q, b: model.b, z: model.z, y: h.y, V: h.V, Fr: h.Fr, A: h.A, R: h.R, T: h.T }
    };
    var stats = stats0;
    try {
      var dbg = gl.getExtension("WEBGL_debug_renderer_info");
      stats.renderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    } catch (e) { stats.renderer = "unknown"; }
    retint();
    // a theme switch on the host page re-reads the tokens and repaints once
    var themeObs = null;
    if (global.MutationObserver) {
      themeObs = new MutationObserver(function () {
        retint();
        frame(st.time);
      });
      themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    }

    function resize() {
      var r = el.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width));
      H = Math.max(1, Math.round(r.height));
      var dpr = Math.min(global.devicePixelRatio || 1, small ? 1.5 : 2) * scale;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    function cam() {
      var aspect = W / H;
      var fit = aspect < 1.3 ? Math.pow(1.3 / aspect, 0.90) : 1;
      var R = 25.0 * fit;
      var yaw = st.yaw + st.tYaw;
      var pitch = Math.min(0.95, Math.max(0.06, st.pitch + st.tPitch));
      var cy = -0.10;
      var eye = [Math.sin(yaw) * Math.cos(pitch) * R, cy + Math.sin(pitch) * R, Math.cos(yaw) * Math.cos(pitch) * R];
      lookAt(view, eye, [0, cy, 0], [0, 1, 0]);
      perspective(proj, 34 * Math.PI / 180, aspect, 0.4, 90);
      mul(vp, proj, view);
      return eye;
    }
    function drawMesh(g, kind, color, u) {
      gl.useProgram(u.p);
      gl.uniformMatrix4fv(u.u.uVP, false, vp);
      gl.uniform3fv(u.u.uCam, camPos);
      gl.uniform3fv(u.u.uLight, light);
      gl.uniform3fv(u.u.uSun, sun);
      gl.uniform3fv(u.u.uFog, C.fog);
      gl.uniform1f(u.u.uWaterY, h.y);
      gl.uniform1f(u.u.uKind, kind);
      gl.uniform3fv(u.u.uColor, color);
      gl.bindBuffer(gl.ARRAY_BUFFER, g.pos);
      gl.enableVertexAttribArray(u.a.aPos);
      gl.vertexAttribPointer(u.a.aPos, 3, gl.FLOAT, false, 0, 0);
      if (u.a.aNrm >= 0 && g.nrm) {
        gl.bindBuffer(gl.ARRAY_BUFFER, g.nrm);
        gl.enableVertexAttribArray(u.a.aNrm);
        gl.vertexAttribPointer(u.a.aNrm, 3, gl.FLOAT, false, 0, 0);
      }
      if (u.a.aUv >= 0 && g.uv) {
        gl.bindBuffer(gl.ARRAY_BUFFER, g.uv);
        gl.enableVertexAttribArray(u.a.aUv);
        gl.vertexAttribPointer(u.a.aUv, 2, gl.FLOAT, false, 0, 0);
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.idx);
      gl.drawElements(gl.TRIANGLES, g.count, gl.UNSIGNED_SHORT, 0);
    }
    function placeLabels() {
      var L = model.length / 2, xt = model.b / 2 + model.z * h.y;
      var xtc = model.b / 2 + model.z * h.yc;
      var pts = {
        b: [0, -0.62, L + 0.40],
        y: [xt + 0.62, h.y * 0.5, L + 0.08],
        yc: [xtc + 0.15, h.yc - 0.30, L + 0.08]
      };
      /* y and b sit where they belong; yc yields to them, so the two depth
         chips never land on top of each other at a low camera angle */
      var used = [];
      ["y", "b", "yc"].forEach(function (kk) {
        var p = project(vp, pts[kk], W, H), d = labs[kk];
        if (!p || !d) return;
        var vis = p.x > -60 && p.x < W + 60 && p.y > -30 && p.y < H + 30;
        d.style.opacity = vis ? "1" : "0";
        if (!vis) return;
        var w = d.offsetWidth, hh = d.offsetHeight;
        var x = Math.max(4, Math.min(W - w - 4, p.x - w / 2)), y0 = p.y - hh / 2, ty = y0, c, j, u, ok;
        for (c = 1; c < 6; c++) {
          ok = true;
          for (j = 0; j < used.length; j++) {
            u = used[j];
            if (x < u.x + u.w + 4 && x + w + 4 > u.x && ty < u.y + u.h + 2 && ty + hh + 2 > u.y) { ok = false; break; }
          }
          if (ok) break;
          ty = y0 + c * (hh + 6);
        }
        used.push({ x: x, y: ty, w: w, h: hh });
        d.style.transform = "translate(" + x + "px," + ty + "px)";
      });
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
      gl.uniform3fv(pSky.u.uBottom, C.sky);
      gl.uniform3fv(pSky.u.uHaze, mixc(C.sun, rgb(T.navyDeep), 0.55));
      gl.bindBuffer(gl.ARRAY_BUFFER, bSky);
      gl.enableVertexAttribArray(pSky.a.aPos);
      gl.vertexAttribPointer(pSky.a.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.DEPTH_TEST);

      drawMesh(gEar, 1, C.earth, pSolid);
      drawMesh(gLin, 0, C.concrete, pSolid);
      drawMesh(gSide, 2, C.waterBody, pSolid);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(pWater.p);
      gl.uniformMatrix4fv(pWater.u.uVP, false, vp);
      gl.uniform1f(pWater.u.uTime, t);
      gl.uniform1f(pWater.u.uAmp, 0.032);
      gl.uniform1f(pWater.u.uWTop, model.b + 2 * model.z * h.y);
      gl.uniform1f(pWater.u.uLen, model.length);
      gl.uniform3fv(pWater.u.uCam, camPos);
      gl.uniform3fv(pWater.u.uSun, sun);
      gl.uniform3fv(pWater.u.uDeep, C.deep);
      gl.uniform3fv(pWater.u.uShallow, C.shallow);
      gl.uniform3fv(pWater.u.uSky, C.sky);
      gl.uniform3fv(pWater.u.uHorizon, C.horizon);
      gl.bindBuffer(gl.ARRAY_BUFFER, gTop.pos);
      gl.enableVertexAttribArray(pWater.a.aPos);
      gl.vertexAttribPointer(pWater.a.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, gTop.uv);
      gl.enableVertexAttribArray(pWater.a.aUv);
      gl.vertexAttribPointer(pWater.a.aUv, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gTop.idx);
      gl.drawElements(gl.TRIANGLES, gTop.count, gl.UNSIGNED_SHORT, 0);
      gl.disable(gl.BLEND);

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
      st.yaw = 0.60 + Math.sin(st.time * 0.10) * 0.16;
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
      st.tYaw = ((e.clientX - r.left) / r.width - 0.5) * 0.55;
      st.tPitch = -((e.clientY - r.top) / r.height - 0.5) * 0.30;
    }
    function onLeave() { st.tYaw = 0; st.tPitch = 0; }
    function onVis() { running = !document.hidden; }

    resize();
    if (global.ResizeObserver) {
      ro = new ResizeObserver(function () { resize(); if (reduce.matches) frame(0.8); });
      ro.observe(el);
    }
    if ("IntersectionObserver" in global) {
      io = new IntersectionObserver(function (es) { inView = es[0].isIntersecting; }, { threshold: 0.05 });
      io.observe(el);
    }
    document.addEventListener("visibilitychange", onVis);

    if (reduce.matches) {
      st.time = 0.8; st.yaw = 0.72;
      frame(st.time);
      el.setAttribute("data-rh3d", "still");
      return {
        fallback: false, hydraulics: h, stats: stats,
        still: function (t) { frame(typeof t === "number" ? t : 0.8); return canvas.toDataURL("image/png"); },
        retint: retint,
        destroy: function () { document.removeEventListener("visibilitychange", onVis); if (ro) ro.disconnect(); if (io) io.disconnect(); el.innerHTML = ""; }
      };
    }

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    el.setAttribute("data-rh3d", "live");
    raf = requestAnimationFrame(tick);

    return {
      fallback: false, hydraulics: h, stats: stats,
      still: function (t) { frame(typeof t === "number" ? t : st.time); return canvas.toDataURL("image/png"); },
      retint: retint,
      pause: function () { running = false; },
      resume: function () { running = true; },
      destroy: function () {
        cancelAnimationFrame(raf);
        document.removeEventListener("visibilitychange", onVis);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
        if (ro) ro.disconnect();
        if (io) io.disconnect();
        if (themeObs) themeObs.disconnect();
        el.innerHTML = "";
      }
    };
  }

  var API = { mount: mount, hydraulics: hydraulics, MODEL: MODEL };
  global.RafidHero3D = API;

  function auto() {
    var nodes = document.querySelectorAll("[data-rafid-hero3d]");
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].getAttribute("data-rh3d")) continue;
      try { nodes[i]._rh3d = mount(nodes[i]); } catch (e) { if (global.console) console.warn("hero3d:", e.message); }
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", auto);
  else auto();
})(window);
