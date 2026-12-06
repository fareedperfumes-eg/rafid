/* ==========================================================================
   رافد — dam3d.js
   A hand-written WebGL cutaway of a concrete gravity dam: reservoir, ogee
   spillway, outlet works and stilling basin, drawn to computed hydraulics.
   No libraries, no textures, no CDN.

   Stated problem (every number on screen comes from these):
     foundation 22.00 m · crest 62.00 m · spillway crest 54.00 m
     reservoir level (FSL) 58.50 m · tailwater 26.00 m
     spillway: uncontrolled ogee, L = 12.00 m, C = 2.20 -> Q = C L H^1.5
     outlet:    1.20 m bore, invert 30.00 m, Cd = 0.62 -> Q = Cd A sqrt(2 g H)
   Derived: spillway head 4.50 m -> 252.0 m3/s; outlet head 27.90 m ->
   16.4 m3/s; freeboard 3.50 m; jet velocity at the toe 25.3 m/s, pre-jump
   depth 0.83 m, Froude 8.87, conjugate depth 10.0 m.

   Contract (same as hero3d.js and pump3d.js):
     RafidDam3D.mount(element, options) -> { stats, still(), retint(), destroy() }
     auto-mounts every [data-rafid-dam3d] on load.
   ========================================================================== */
(function (global) {
  "use strict";

  /* ---------------------------------------------------------------- model */
  var MODEL = {
    foundation: 22.0,   // m  dam foundation level
    crest: 62.0,        // m  dam crest level
    spillCrest: 54.0,   // m  ogee crest level
    fsl: 58.5,          // m  full supply (reservoir) level
    tailwater: 26.0,    // m  tailwater level in the basin
    crestWidth: 6.0,    // m  crest width
    baseWidth: 26.0,    // m  heel to toe
    spillL: 12.0,       // m  spillway length
    C: 2.20,            // -  ogee coefficient, Q = C L H^1.5
    bore: 1.20,         // m  outlet bore
    invert: 30.0,       // m  outlet invert level
    Cd: 0.62,           // -  outlet discharge coefficient
    slice: 26.0,        // m  depth of the monolith shown
    g: 9.81
  };

  function hydraulics(m) {
    var H = Math.max(0, m.fsl - m.spillCrest);            // head over the ogee
    var Qs = m.C * m.spillL * Math.pow(H, 1.5);           // m3/s over the spillway
    var A = Math.PI * Math.pow(m.bore / 2, 2);            // m2
    var Ho = Math.max(0, m.fsl - (m.invert + m.bore / 2)); // head to the outlet centre
    var Qo = m.Cd * A * Math.sqrt(2 * m.g * Ho);          // m3/s through the outlet
    var q = m.spillL > 0 ? Qs / m.spillL : 0;             // m2/s per metre
    var drop = Math.max(0.1, m.fsl - m.tailwater);
    var v = Math.sqrt(2 * m.g * drop);                    // m/s at the toe
    var y1 = q / v;                                       // pre-jump depth
    var Fr = y1 > 0 ? v / Math.sqrt(m.g * y1) : 0;
    var y2 = y1 / 2 * (Math.sqrt(1 + 8 * Fr * Fr) - 1);   // conjugate depth
    return { H: H, Qs: Qs, Qo: Qo, q: q, v: v, y1: y1, Fr: Fr, y2: y2,
             freeboard: m.crest - m.fsl, Ho: Ho, A: A };
  }
  /* ------------------------------------------------------------------ math */
  function mat4() { return new Float32Array(16); }
  function ident(o) { o[0]=1;o[1]=0;o[2]=0;o[3]=0;o[4]=0;o[5]=1;o[6]=0;o[7]=0;o[8]=0;o[9]=0;o[10]=1;o[11]=0;o[12]=0;o[13]=0;o[14]=0;o[15]=1; return o; }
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
      var a0 = a[i], a1 = a[i + 4], a2 = a[i + 8], a3 = a[i + 12];
      out[i] = a0 * b[0] + a1 * b[1] + a2 * b[2] + a3 * b[3];
      out[i + 4] = a0 * b[4] + a1 * b[5] + a2 * b[6] + a3 * b[7];
      out[i + 8] = a0 * b[8] + a1 * b[9] + a2 * b[10] + a3 * b[11];
      out[i + 12] = a0 * b[12] + a1 * b[13] + a2 * b[14] + a3 * b[15];
    }
    return out;
  }
  /* rotation about the x axis: the impeller turns on the shaft, which is x */
  function rotX(out, ang) {
    var c = Math.cos(ang), s = Math.sin(ang);
    ident(out);
    out[5] = c; out[6] = s; out[9] = -s; out[10] = c;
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
  /* every mesh: { pos:[], nrm:[], idx:[], tris } — 1 unit = 1 metre */
  function mesh() { return { pos: [], nrm: [], idx: [], tris: 0 }; }
  function push(m, p, n) {
    m.pos.push(p[0], p[1], p[2]);
    m.nrm.push(n[0], n[1], n[2]);
    return m.pos.length / 3 - 1;
  }
  function tri(m, a, b, c) { m.idx.push(a, b, c); m.tris += 1; }
  function quad(m, a, b, c, d, n) {
    var i = push(m, a, n), j = push(m, b, n), k = push(m, c, n), l = push(m, d, n);
    tri(m, i, j, k); tri(m, i, k, l);
  }
  function merge(dst, src) {
    var off = dst.pos.length / 3;
    for (var i = 0; i < src.pos.length; i++) dst.pos.push(src.pos[i]);
    for (i = 0; i < src.nrm.length; i++) dst.nrm.push(src.nrm[i]);
    for (i = 0; i < src.idx.length; i++) dst.idx.push(src.idx[i] + off);
    dst.tris += src.tris;
    return dst;
  }
  /* a cylinder along an axis, capped, with outward normals */
  function cyl(m, axis, from, to, r0, r1, seg) {
    var d = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
    var L = Math.hypot(d[0], d[1], d[2]) || 1;
    d = [d[0] / L, d[1] / L, d[2] / L];
    var up = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    var u = [d[1] * up[2] - d[2] * up[1], d[2] * up[0] - d[0] * up[2], d[0] * up[1] - d[1] * up[0]];
    var ul = Math.hypot(u[0], u[1], u[2]) || 1; u = [u[0] / ul, u[1] / ul, u[2] / ul];
    var v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    function at(ang, rad, base) {
      var ca = Math.cos(ang), sa = Math.sin(ang);
      return [base[0] + (u[0] * ca + v[0] * sa) * rad,
              base[1] + (u[1] * ca + v[1] * sa) * rad,
              base[2] + (u[2] * ca + v[2] * sa) * rad];
    }
    function nrm(ang) {
      var ca = Math.cos(ang), sa = Math.sin(ang);
      return [u[0] * ca + v[0] * sa, u[1] * ca + v[1] * sa, u[2] * ca + v[2] * sa];
    }
    for (var i = 0; i < seg; i++) {
      var a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
      quad(m, at(a0, r0, from), at(a1, r0, from), at(a1, r1, to), at(a0, r1, to),
        nrm((a0 + a1) / 2));
      quad(m, at(a1, r1, to), at(a0, r1, to), [to[0], to[1], to[2]], [to[0], to[1], to[2]], d);
    }
    for (i = 0; i < seg; i++) {
      a0 = (i / seg) * Math.PI * 2; a1 = ((i + 1) / seg) * Math.PI * 2;
      quad(m, at(a1, r0, from), at(a0, r0, from), [from[0], from[1], from[2]], [from[0], from[1], from[2]],
        [-d[0], -d[1], -d[2]]);
    }
  }
  /* an annulus in the plane x = const, facing +x or -x */
  function annulus(m, x, r0, r1, seg, facing, a0, a1) {
    var A = a0 === undefined ? 0 : a0, B = a1 === undefined ? Math.PI * 2 : a1;
    var n = [facing, 0, 0];
    for (var i = 0; i < seg; i++) {
      var t0 = A + (B - A) * (i / seg), t1 = A + (B - A) * ((i + 1) / seg);
      var p0 = [x, Math.cos(t0) * r0, Math.sin(t0) * r0];
      var p1 = [x, Math.cos(t1) * r0, Math.sin(t1) * r0];
      var p2 = [x, Math.cos(t1) * r1, Math.sin(t1) * r1];
      var p3 = [x, Math.cos(t0) * r1, Math.sin(t0) * r1];
      if (facing > 0) quad(m, p0, p1, p2, p3, n); else quad(m, p3, p2, p1, p0, n);
    }
  }

  /* ---------------------------------------------------------------- shaders */
  var VS_SOLID = [
    "attribute vec3 aPos; attribute vec3 aNrm;",
    "uniform mat4 uVP; uniform mat4 uModel;",
    "varying vec3 vN; varying vec3 vW;",
    "void main(){ vec4 w = uModel * vec4(aPos, 1.0); vW = w.xyz;",
    "  vN = mat3(uModel) * aNrm; gl_Position = uVP * w; }"
  ].join("\n");

  var FS_SOLID = [
    "precision highp float;",
    "varying vec3 vN; varying vec3 vW;",
    "uniform vec3 uCam; uniform vec3 uLight; uniform vec3 uColor; uniform vec3 uSun;",
    "uniform vec3 uFog; uniform vec3 uAccent; uniform float uKind; uniform float uCut; uniform float uAlpha;",
    "void main(){",
    "  if (uCut > 0.5 && vW.z > 0.0) discard;",
    "  vec3 N = normalize(vN);",
    "  float lam = max(dot(N, uLight), 0.0);",
    "  float sky = 0.5 + 0.5 * N.y;",
    "  vec3 V = normalize(uCam - vW);",
    "  float rim = pow(1.0 - abs(dot(N, V)), 2.4);",
    "  float head = max(dot(N, V), 0.0);",
    "  vec3 col;",
    "  if (uKind > 3.5) {",                                     // water
    "    col = uColor * (0.60 + 0.40 * sky) + uSun * 0.10 * pow(max(dot(N, normalize(V + uSun)), 0.0), 40.0);",
    "  } else {",
    "    col = uColor * (0.38 + 0.56 * lam + 0.26 * sky);",
    "    col += uSun * (0.22 + 0.40 * uKind) * pow(lam, 22.0);",  // machined sheen
    "    col += uColor * 0.28 * head + uSun * 0.05 * rim;",
    "  }",
    "  float fog = clamp(length(vW - uCam) / 4.0, 0.0, 0.28);",
    "  col = mix(col, uFog, fog);",
    "  gl_FragColor = vec4(col, uAlpha);",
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
    "  vec3 c = mix(uBottom, uTop, pow(h, 0.85));",
    "  c += uHaze * exp(-pow((h - 0.30) * 5.0, 2.0)) * 0.30;",
    "  gl_FragColor = vec4(c, 1.0);",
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
  function upload(gl, m) {
    return {
      pos: buffer(gl, new Float32Array(m.pos)),
      nrm: buffer(gl, new Float32Array(m.nrm)),
      idx: buffer(gl, new Uint16Array(m.idx), gl.ELEMENT_ARRAY_BUFFER),
      count: m.idx.length,
      tris: m.tris
    };
  }

  /* --------------------------------------------------------------- colours */
  function readTokens(el) {
    var cs = getComputedStyle(el);
    function tok(name, fb) { var v = cs.getPropertyValue(name).trim(); return v || fb; }
    return {
      water: tok("--water-500", "#1687c9"),
      waterDeep: tok("--water-700", "#085c90"),
      waterLight: tok("--sky-200", "#a8dcf8"),
      navy: tok("--bg-2", tok("--navy-900", "#071b2e")),
      navyDeep: tok("--bg", tok("--navy-950", "#04101f")),
      surface: tok("--surface-3", "#0d2a42"),
      accent: tok("--accent", "#2fd3c0"),
      fg: tok("--fg", "#e8f2f8"),
      muted: tok("--fg-muted", "#a8bfd1")
    };
  }
  function rgb(str) {
    var m = str.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (!m) return [0.1, 0.4, 0.7];
    var h = m[1];
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
  }
  function mixc(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

  /* ------------------------------------------------------------------- css */
  var CSS = [
    ".rh3d{position:relative;overflow:hidden;border-radius:var(--radius-lg,14px);",
    "background:var(--navy-950,#04101f);isolation:isolate}",
    ".rh3d-canvas{display:block;width:100%;height:100%}",
    ".rh3d-hud{position:absolute;inset-block-start:var(--sp-4,1rem);inset-inline-start:var(--sp-4,1rem);",
    "display:grid;gap:2px;padding:var(--sp-3,.75rem) var(--sp-4,1rem);",
    "background:color-mix(in oklab,var(--navy-950,#04101f) 72%,transparent);",
    "border:1px solid var(--border,rgba(124,199,242,.16));border-radius:var(--radius-md,10px);",
    "backdrop-filter:blur(6px);font-size:var(--fs-xs,13px);color:var(--fg-muted,#a8bfd1);line-height:1.6}",
    ".rh3d-hud div{display:flex;align-items:baseline;justify-content:space-between;gap:.75em;direction:ltr}",
    ".rh3d-hud b{font-family:var(--font-mono,monospace);color:var(--fg,#e8f2f8);font-weight:500;",
    "font-variant-numeric:tabular-nums;direction:ltr;unicode-bidi:isolate}",
    ".rh3d-hud span{font-family:var(--font-mono,monospace);direction:ltr;unicode-bidi:isolate;opacity:.75}",
    ".rh3d-chart{position:absolute;inset-block-end:var(--sp-3,.75rem);inset-inline-end:var(--sp-3,.75rem);",
    "inline-size:clamp(10.5rem,38%,19rem);padding:.4rem .5rem .3rem;",
    "background:color-mix(in oklab,var(--navy-950,#04101f) 74%,transparent);",
    "border:1px solid var(--border,rgba(124,199,242,.16));border-radius:var(--radius-md,10px);backdrop-filter:blur(6px)}",
    ".rh3d-chart svg{display:block;width:100%;height:auto;direction:ltr}",
    ".rh3d-note{position:absolute;inset-block-end:var(--sp-3,.75rem);inset-inline-end:var(--sp-4,1rem);",
    "font-size:var(--fs-2xs,12px);color:var(--fg-subtle,#8299ac)}",
    "@media (max-width:40rem){.rh3d-hud{font-size:11px;padding:.45rem .6rem;line-height:1.5}",
    ".rh3d-chart{inline-size:52%;inset-block-end:.5rem;inset-inline-end:.5rem}}",
    ".rh3d--narrow .rh3d-hud{display:none}",
    ".rh3d--narrow .rh3d-chart{inline-size:46%;inset-block-end:.4rem;inset-inline-end:.4rem;padding:.25rem .3rem .2rem}",
    ".rh3d--narrow .rh3d-lab{font-size:10px;padding:0 4px}",
    ".rh3d--short .rh3d-hud{display:none}",
    ".rh3d--short .rh3d-chart{inline-size:40%}",
    ".rh3d--tiny .rh3d-chart{display:none}",
    ".rh3d--nochart .rh3d-chart{display:none}",
    ".rh3d--tiny .rh3d-lab{font-size:9.5px;padding:0 3px}",
    ".rp3d-fb{display:block;width:100%;height:100%;max-block-size:100%}",
    ".rh3d[data-rh3d=fallback]{display:grid;place-items:stretch;padding:var(--sp-3,.75rem)}",
    ".rp3d-t{font-family:var(--font-ar,inherit);font-size:14px;fill:var(--fg-subtle,#8299ac)}",
    ".rp3d-m{font-family:var(--font-mono,monospace);font-size:13px;fill:var(--fg-muted,#a8bfd1);",
    "direction:ltr;unicode-bidi:isolate;letter-spacing:0}",
    ".rp3d-m.is-key{fill:var(--sky-100,#cfebfb)}",
    ".rh3d-lab{position:absolute;left:0;top:0;padding:1px 5px;border-radius:4px;",
    "background:color-mix(in oklab,var(--navy-950,#04101f) 70%,transparent);",
    "border:1px solid var(--border,rgba(124,199,242,.18));",
    "font-family:var(--font-mono,monospace);font-size:11px;color:var(--fg-muted,#a8bfd1);",
    "direction:ltr;unicode-bidi:isolate;white-space:nowrap;pointer-events:none}"
  ].join("");

  function ensureCss() {
    if (document.getElementById("rp3d-css")) return;
    var s = document.createElement("style");
    s.id = "rp3d-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }


  /* --------------------------------------------------------- geometry ----- */
  /* a closed prism from a 2D profile, fanned from vertex 0 */
  function prism(m, prof, z0, z1) {
    var i, n = prof.length;
    function P(p, z) { return [p[0], p[1], z]; }
    for (i = 0; i < n; i++) {
      var a = prof[i], b = prof[(i + 1) % n];
      var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
      quad(m, P(a, z0), P(b, z0), P(b, z1), P(a, z1), [dy / L, -dx / L, 0]);
    }
    for (i = 1; i < n - 1; i++) {
      tri(m, push(m, P(prof[0], z1), [0, 0, 1]), push(m, P(prof[i], z1), [0, 0, 1]), push(m, P(prof[i + 1], z1), [0, 0, 1]));
      tri(m, push(m, P(prof[0], z0), [0, 0, -1]), push(m, P(prof[i + 1], z0), [0, 0, -1]), push(m, P(prof[i], z0), [0, 0, -1]));
    }
  }
  /* the dam: a solid abutment block behind, the ogee spillway section in front */
  function buildDam(m) {
    var d = mesh();
    var Hs = m.spillCrest - m.foundation;
    var zBack = -m.spillL;
    var prof = [[0, 0], [0, Hs], [1.2, Hs]];
    var x = 1.2;
    while (x < 40) {
      var y = Hs - 0.30 * Math.pow(x - 1.2, 1.85);
      if (y <= 0) { prof.push([x + (0 - y) / 0.30, 0]); break; }
      prof.push([x, y]);
      x += 1.1;
    }
    prism(d, prof, zBack, 0);
    prism(d, [[0, 0], [0, m.crest - m.foundation], [m.crestWidth, m.crest - m.foundation], [m.baseWidth, 0]],
      zBack - 0.9, zBack);
    return { mesh: d, profile: prof, Hs: Hs, H: m.crest - m.foundation };
  }
  function buildGround(m) {
    var g = mesh();
    var x0 = -60, x1 = 70, z0 = -46, z1 = 14, y = -0.4;
    quad(g, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, 1, 0]);
    return g;
  }
  /* the outlet: a bore through the dam. Cut by the section plane, it reads as
     a half-round groove, which is exactly how a pipe is drawn in section. */
  function buildOutlet(m) {
    var o = mesh();
    cyl(o, 0, [-4, m.invert - m.foundation + m.bore / 2, 0], [m.baseWidth + 2, m.invert - m.foundation + m.bore / 2, 0], m.bore / 2, m.bore / 2, 20);
    return o;
  }
  /* water: a reservoir upstream, tailwater downstream, and a sheet on the ogee */
  function buildWater(m, nx, nz) {
    var w = { pos: [], nrm: [], uv: [], idx: [], tris: 0 };
    function grid(x0, x1, y, z0, z1) {
      var base = w.pos.length / 3, i, j;
      for (j = 0; j <= nz; j++) {
        for (i = 0; i <= nx; i++) {
          var u = i / nx, v = j / nz;
          w.pos.push(x0 + (x1 - x0) * u, y, z0 + (z1 - z0) * v);
          w.nrm.push(0, 1, 0);
          w.uv.push(u, v);
        }
      }
      for (j = 0; j < nz; j++) {
        for (i = 0; i < nx; i++) {
          var a = base + j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
          w.idx.push(a, c, b, b, c, d);
          w.tris += 2;
        }
      }
    }
    grid(-34, 0, m.fsl - m.foundation, -m.slice, 0);
    grid(m.baseWidth, 44, m.tailwater - m.foundation, -m.slice, 0);
    /* the section face at z = 0: the water body seen in cut */
    var f = mesh();
    /* the water body seen in section: a filled area, not a line */
    quad(f, [-34, 0, 0], [0, 0, 0], [0, m.fsl - m.foundation, 0], [-34, m.fsl - m.foundation, 0], [0, 0, 1]);
    quad(f, [m.baseWidth, 0, 0], [44, 0, 0], [44, m.tailwater - m.foundation, 0], [m.baseWidth, m.tailwater - m.foundation, 0], [0, 0, 1]);
    return { top: w, face: f };
  }
  /* the sheet of water running down the ogee, drawn on the spillway profile */
  function buildNappe(m, prof, Hs) {
    var n = mesh();
    var z0 = -m.spillL, z1 = 0;
    for (var i = 0; i < prof.length - 1; i++) {
      var a = prof[i], b = prof[i + 1];
      var ya = a[1] + 0.35, yb = b[1] + 0.35;
      if (a[1] > Hs + 0.6) continue;
      quad(n, [a[0], ya, z0], [b[0], yb, z0], [b[0], yb, z1], [a[0], ya, z1], [0, 1, 0]);
    }
    return n;
  }
  function buildGrid() {
    var v = [];
    function seg(a, b) { v.push(a[0], a[1], a[2], b[0], b[1], b[2]); }
    return new Float32Array(v);
  }
  function buildLines(m) {
    var v = [];
    function seg(a, b) { v.push(a[0], a[1], a[2], b[0], b[1], b[2]); }
    var yf = m.fsl - m.foundation, yc = m.crest - m.foundation, yt = m.tailwater - m.foundation;
    seg([-34, yf, 0], [1.5, yf, 0]);                  /* reservoir level */
    seg([-10, yc, 0], [6, yc, 0]);                    /* crest level */
    seg([-10, m.spillCrest - m.foundation, 0], [1.4, m.spillCrest - m.foundation, 0]); /* ogee crest */
    seg([m.baseWidth, yt, 0], [44, yt, 0]);           /* tailwater */
    return new Float32Array(v);
  }

  var VS_WATER = [
    "attribute vec3 aPos; attribute vec2 aUv;",
    "uniform mat4 uVP; uniform float uTime; uniform float uAmp;",
    "varying vec3 vW; varying vec3 vN; varying vec2 vUv;",
    "void main(){",
    "  float u = aUv.x, v = aUv.y;",
    "  float w = sin(v * 34.0 - uTime * 1.6) * 0.55 + sin(u * 26.0 + v * 18.0 + uTime * 1.1) * 0.35;",
    "  vec3 p = aPos; p.y += w * uAmp;",
    "  float dv = cos(v * 34.0 - uTime * 1.6) * 18.7 + cos(u * 26.0 + v * 18.0 + uTime * 1.1) * 6.3;",
    "  float du = cos(u * 26.0 + v * 18.0 + uTime * 1.1) * 9.1;",
    "  vN = normalize(vec3(-du * uAmp, 1.0, -dv * uAmp));",
    "  vW = p; vUv = aUv;",
    "  gl_Position = uVP * vec4(p, 1.0);",
    "}"
  ].join("\n");
  var FS_WATER = [
    "precision highp float;",
    "varying vec3 vW; varying vec3 vN; varying vec2 vUv;",
    "uniform vec3 uCam; uniform vec3 uSun; uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uSky;",
    "void main(){",
    "  vec3 N = normalize(vN);",
    "  vec3 V = normalize(uCam - vW);",
    "  float fres = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 4.0);",
    "  vec3 base = mix(uDeep, uShallow, clamp(vUv.x * 0.5 + 0.45, 0.0, 1.0));",
    "  vec3 H = normalize(V + uSun);",
    "  float spec = pow(max(dot(N, H), 0.0), 180.0) * 1.2;",
    "  vec3 col = mix(base, uSky, 0.06 + 0.26 * fres) + uSun * spec;",
    "  col = mix(col, uShallow * 0.92, 0.22);",
    "  gl_FragColor = vec4(col, 0.86);",
    "}"
  ].join("\n");

  /* ------------------------------------------------------- rating chart ---- */
  function chartSVG(m, h) {
    var W = 240, H = 132, L = 26, R = 228, T = 16, B = 104;
    var hMax = 6.0, qMax = 360;
    function X(v) { return L + (v / hMax) * (R - L); }
    function Y(q) { return B - (q / qMax) * (B - T); }
    var g = [], i, v, q;
    for (v = 0; v <= 6; v += 2) {
      g.push('<path d="M' + X(v).toFixed(1) + " " + T + "L" + X(v).toFixed(1) + " " + B + '" stroke="rgba(124,199,242,.12)" stroke-width="1"/>');
      g.push('<text class="rp3d-m" x="' + X(v).toFixed(1) + '" y="' + (B + 12) + '" text-anchor="middle" font-size="10">' + v + "</text>");
    }
    for (q = 0; q <= 300; q += 100) {
      g.push('<path d="M' + L + " " + Y(q).toFixed(1) + "L" + R + " " + Y(q).toFixed(1) + '" stroke="rgba(124,199,242,.12)" stroke-width="1"/>');
      g.push('<text class="rp3d-m" x="' + (L - 4) + '" y="' + (Y(q) + 3.5).toFixed(1) + '" text-anchor="end" font-size="10">' + q + "</text>");
    }
    g.push('<text class="rp3d-m" x="' + R + '" y="' + (T - 6) + '" text-anchor="end" font-size="9">H m</text>');
    g.push('<text class="rp3d-m" x="' + L + '" y="' + (T - 6) + '" font-size="9">Q m³/s</text>');
    var pts = [];
    for (i = 0; i <= 40; i++) {
      v = (i / 40) * hMax;
      q = Math.min(qMax, m.C * m.spillL * Math.pow(v, 1.5));
      pts.push((i ? "L" : "M") + X(v).toFixed(1) + " " + Y(q).toFixed(1));
    }
    g.push('<path d="' + pts.join("") + '" fill="none" stroke="var(--water-300,#7cc7f2)" stroke-width="1.8"/>');
    g.push('<path d="M' + X(h.H).toFixed(1) + " " + B + "L" + X(h.H).toFixed(1) + " " + Y(h.Qs).toFixed(1) +
      "L" + L + " " + Y(h.Qs).toFixed(1) + '" stroke="var(--accent,#2fd3c0)" stroke-width="1" stroke-dasharray="2 2"/>');
    g.push('<circle cx="' + X(h.H).toFixed(1) + '" cy="' + Y(h.Qs).toFixed(1) + '" r="3.4" fill="var(--accent,#2fd3c0)"/>');
    g.push('<text class="rp3d-m is-key" x="' + (X(h.H) - 8).toFixed(1) + '" y="' + (Y(h.Qs) - 8).toFixed(1) + '" text-anchor="end" font-size="10">' +
      h.Qs.toFixed(0) + " m³/s</text>");
    return '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="منحنى تصريف المفيض عند منسوب الخزان">' + g.join("") + "</svg>";
  }

  function hudHTML(m, h) {
    function row(k, v, unit) {
      return "<div><span>" + k + "</span><b>" + v + (unit ? " " + unit : "") + "</b></div>";
    }
    return row("FSL", m.fsl.toFixed(2), "m") + row("H", h.H.toFixed(2), "m") +
      row("Qs", h.Qs.toFixed(1), "m³/s") + row("Qo", h.Qo.toFixed(1), "m³/s") +
      row("fb", h.freeboard.toFixed(2), "m") + row("y2", h.y2.toFixed(1), "m");
  }

  /* ------------------------------------------------------- fallback (SVG) -- */
  function fallbackSVG(m, h, compact) {
    var L = compact
      ? { W: 420, H: 560, sx: 3.1, x0: 96, y0: 336, chart: [10, 386, 400, 168] }
      : { W: 760, H: 430, sx: 4.6, x0: 236, y0: 352, chart: [520, 268, 226, 140] };
    function X(x) { return L.x0 + x * L.sx; }
    function Y(lv) { return L.y0 - (lv - m.foundation) * L.sx; }
    var P = [];
    var heel = [X(0), Y(m.foundation)], crestA = [X(0), Y(m.crest)],
        toe = [X(m.baseWidth), Y(m.foundation)];
    P.push('<rect x="' + (X(0) - 170).toFixed(1) + '" y="' + Y(m.fsl).toFixed(1) + '" width="170" height="' +
      (L.y0 - Y(m.fsl)).toFixed(1) + '" fill="var(--water-700,#085c90)" opacity=".55"/>');
    P.push('<rect x="' + X(m.baseWidth).toFixed(1) + '" y="' + Y(m.tailwater).toFixed(1) + '" width="150" height="' +
      (L.y0 - Y(m.tailwater)).toFixed(1) + '" fill="var(--water-700,#085c90)" opacity=".45"/>');
    var ogee = [], x = 1.2;
    while (x < 40) {
      var yy = m.spillCrest - 0.30 * Math.pow(x - 1.2, 1.85);
      if (yy <= m.foundation) break;
      ogee.push([X(x), Y(yy)]);
      x += 0.8;
    }
    var body = "M" + heel[0] + " " + heel[1] + "L" + crestA[0] + " " + crestA[1] +
      "L" + X(1.2) + " " + Y(m.spillCrest);
    for (var i = 0; i < ogee.length; i++) body += "L" + ogee[i][0].toFixed(1) + " " + ogee[i][1].toFixed(1);
    body += "L" + toe[0] + " " + toe[1] + "Z";
    P.push('<path d="' + body + '" fill="var(--surface-3,#0d2a42)" stroke="var(--water-300,#7cc7f2)" stroke-width="2.4"/>');
    P.push('<path d="M' + X(-3) + " " + Y(m.foundation) + "L" + X(-3) + " " + Y(m.crest) + "L" + X(m.crestWidth + 2) + " " + Y(m.crest) +
      "L" + X(m.baseWidth + 4) + " " + Y(m.foundation) + '" fill="none" stroke="var(--border-strong,#6b8598)" stroke-width="1.4" stroke-dasharray="6 4"/>');
    P.push('<path d="M' + X(-1) + " " + Y(m.invert + m.bore) + "L" + X(m.baseWidth + 2) + " " + Y(m.invert + m.bore) +
      '" stroke="var(--accent,#2fd3c0)" stroke-width="4" opacity=".8"/>');
    function level(lv, label, x1) {
      return '<path d="M' + (X(0) - 170) + " " + Y(lv).toFixed(1) + "L" + X(x1).toFixed(1) + " " + Y(lv).toFixed(1) +
        '" stroke="var(--fg-muted,#a8bfd1)" stroke-width="1" stroke-dasharray="4 3"/>' +
        '<text class="rp3d-m" x="' + (X(0) - 176).toFixed(1) + '" y="' + (Y(lv) + 4).toFixed(1) + '" text-anchor="end" font-size="12">' +
        label + " " + lv.toFixed(2) + "</text>";
    }
    P.push(level(m.fsl, "FSL", m.baseWidth + 6));
    P.push(level(m.crest, "crest", m.baseWidth + 6));
    P.push(level(m.spillCrest, "ogee", m.baseWidth + 6));
    P.push(level(m.tailwater, "TW", m.baseWidth + 6));
    P.push(level(m.foundation, "found.", m.baseWidth + 6));
    P.push('<text class="rp3d-m is-key" x="' + X(2).toFixed(1) + '" y="' + (Y(m.spillCrest) - 10).toFixed(1) + '" font-size="12">Qs = ' +
      h.Qs.toFixed(0) + " m³/s</text>");
    P.push('<text class="rp3d-m is-key" x="' + X(m.baseWidth + 3).toFixed(1) + '" y="' + (Y(m.invert) - 8).toFixed(1) + '" font-size="12">Qo = ' +
      h.Qo.toFixed(1) + " m³/s</text>");
    P.push('<svg x="' + L.chart[0] + '" y="' + L.chart[1] + '" width="' + L.chart[2] + '" height="' + L.chart[3] +
      '" viewBox="0 0 240 132">' + chartSVG(m, h).replace(/^<svg[^>]*>|<\/svg>$/g, "") + "</svg>");
    return '<svg class="rp3d-fb" viewBox="0 0 ' + L.W + " " + L.H + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' +
      ("مقطع سد: منسوب الخزان " + m.fsl.toFixed(2) + " م، تصريف المفيض " + h.Qs.toFixed(0) + " م3/ث") + '">' + P.join("") + "</svg>";
  }

  /* ------------------------------------------------------------------ mount */
  function mount(el, options) {
    options = options || {};
    ensureCss();
    var model = {}, k;
    for (k in MODEL) model[k] = MODEL[k];
    if (options.model) for (k in options.model) model[k] = options.model[k];
    var h = hydraulics(model);

    var reduce = global.matchMedia ? global.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
    var small = Math.min(global.innerWidth || 1024, global.innerHeight || 768) < 620;

    el.classList.add("rh3d");
    if (!el.style.height && !el.clientHeight) el.style.height = small ? "320px" : "480px";

    /* a page can hold several scenes; only create a GL context when the scene
       comes near the viewport, so a long page never keeps three contexts alive */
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
    canvas.setAttribute("aria-label", "مقطع ثلاثي الأبعاد لسد: منسوب الخزان " + model.fsl.toFixed(2) +
      " م، تصريف المفيض " + h.Qs.toFixed(0) + " م3/ث");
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
        fallback: true, hydraulics: h, stats: { drawCalls: 0, triangles: 0, frames: 0, avgFrameMs: 0 },
        still: function () { return null; }, retint: function () {}, destroy: function () { el.innerHTML = ""; }
      };
    }

    var pSolid = program(gl, VS_SOLID, FS_SOLID, ["aPos", "aNrm"],
      ["uVP", "uModel", "uCam", "uLight", "uColor", "uSun", "uFog", "uAccent", "uKind", "uCut", "uAlpha"]);
    var pSky = program(gl, VS_SKY, FS_SKY, ["aPos"], ["uTop", "uBottom", "uHaze"]);
    var pWater = program(gl, VS_WATER, FS_WATER, ["aPos", "aUv"],
      ["uVP", "uTime", "uAmp", "uCam", "uSun", "uDeep", "uShallow", "uSky"]);
    var pLine = program(gl, VS_LINE, FS_LINE, ["aPos"], ["uVP", "uColor", "uAlpha"]);

    var dam = buildDam(model);
    var gDam = upload(gl, dam.mesh);
    var gOutlet = upload(gl, buildOutlet(model));
    var gGround = upload(gl, buildGround(model));
    var wset = buildWater(model, small ? 14 : 24, small ? 8 : 12);
    var gWater = upload(gl, wset.top);
    var gFace = upload(gl, wset.face);
    var gNappe = upload(gl, buildNappe(model, dam.profile, dam.Hs));
    var dims = buildLines(model);
    var bDim = buffer(gl, dims);
    var grid = buildGrid();
    var bGrid = buffer(gl, grid);
    var bSky = buffer(gl, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));

    var proj = mat4(), view = mat4(), vp = mat4(), model4 = ident(mat4());
    var W = 1, H = 1, scale = 1, camPos = [0, 0, 0];
    var st = { yaw: 0.09, pitch: 0.11, tYaw: 0, tPitch: 0, time: 0, frames: 0, sum: 0, avg: 16 };
    var stats = { drawCalls: 9, triangles: gDam.tris + gOutlet.tris + gGround.tris + gWater.tris + gFace.tris + gNappe.tris + 2 };
    var T, C;
    function retint() {
      T = readTokens(el);
      C = {
        concrete: mixc(rgb(T.surface), rgb(T.fg), 0.24),
        ground: mixc(rgb(T.navyDeep), rgb(T.surface), 0.55),
        outlet: mixc(rgb(T.water), rgb(T.navyDeep), 0.45),
        water: rgb(T.water),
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
    el.appendChild(hud);
    var chart = document.createElement("div");
    chart.className = "rh3d-chart";
    chart.innerHTML = chartSVG(model, h);
    el.appendChild(chart);
    /* level labels, placed by projection so they sit on their own line */
    var lv = {
      fsl: ["FSL", model.fsl, -30], crest: ["crest", model.crest, -10],
      outlet: ["outlet", model.invert + model.bore, model.baseWidth + 3],
      ogee: ["ogee", model.spillCrest, -10], tw: ["TW", model.tailwater, model.baseWidth]
    };
    var labs = {};
    for (var lk in lv) {
      var dv = document.createElement("div");
      dv.className = "rh3d-lab";
      dv.textContent = lv[lk][0] + " " + lv[lk][1].toFixed(2);
      el.appendChild(dv);
      labs[lk] = dv;
    }
    var labOrder = ["fsl", "crest", "ogee", "outlet", "tw"];
    function placeLabels() {
      var used = [], i, kk, q, dd, p2, w, h, lx, base, placed, c, ty;
      var bandTop = narrow ? H - ((chart && chart.offsetHeight ? chart.offsetHeight : 90) + 16) : H;
      if (chart && chart.offsetHeight) used.push({ x: chart.offsetLeft - 4, y: chart.offsetTop - 4, w: chart.offsetWidth + 8, h: chart.offsetHeight + 8 });
      if (hud && hud.offsetHeight && hud.offsetParent) used.push({ x: hud.offsetLeft - 4, y: hud.offsetTop - 4, w: hud.offsetWidth + 8, h: hud.offsetHeight + 8 });
      function hits(r) {
        for (var j = 0; j < used.length; j++) {
          var u = used[j];
          if (r.x < u.x + u.w && r.x + r.w > u.x && r.y < u.y + u.h && r.y + r.h > u.y) return true;
        }
        return false;
      }
      var order = tiny ? ["fsl", "crest", "outlet"] : (short ? ["fsl", "crest", "outlet", "tw"] : labOrder);
      for (i = 0; i < order.length; i++) {
        kk = order[i]; q = lv[kk]; dd = labs[kk];
        if (!q || !dd) continue;
        p2 = project(vp, [q[2], q[1] - model.foundation, 0], W, H);
        if (!p2) { dd.style.opacity = "0"; continue; }
        if (!(p2.x > -60 && p2.x < W + 60 && p2.y > -30 && p2.y < H + 30)) { dd.style.opacity = "0"; continue; }
        w = dd.offsetWidth; h = dd.offsetHeight;
        lx = Math.max(4, Math.min(W - w - 4, p2.x - w));
        base = p2.y - h / 2;
        placed = null;
        for (c = 0; c < 7; c++) {
          ty = base + [0, -(h + 4), h + 4, -2 * (h + 4), 2 * (h + 4), -3 * (h + 4), 3 * (h + 4)][c];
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
      /* a chart that cannot show its axes whole is worse than no chart */
      var chEst = Math.round(W * (narrow ? 0.46 : 0.38) * 0.565 + 14);
      el.classList.toggle("rh3d--nochart", chEst > H * 0.42 || H - chEst < 120);
      var dpr = Math.min(global.devicePixelRatio || 1, (small || W * H > 420000) ? 1.5 : 2) * scale;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    var narrow = false, short = false, tiny = false;
    var fitPts = [];
    function buildFitPts() {
      fitPts = [
        [-6, model.crest - model.foundation, 0], [-6, model.foundation, 0],
        [model.crestWidth, model.crest - model.foundation, 0],
        [model.baseWidth + 2, model.tailwater - model.foundation, 0],
        [model.baseWidth + 4, model.foundation, 0],
        [1.5, model.spillCrest - model.foundation, 0],
        [-6, model.fsl - model.foundation, 0]
      ];
    }
    buildFitPts();
    function camAt(target, R) {
      var yaw = st.yaw + st.tYaw;
      var pitch = Math.min(0.70, Math.max(0.06, st.pitch + st.tPitch));
      var eye = [target[0] + Math.sin(yaw) * Math.cos(pitch) * R, target[1] + Math.sin(pitch) * R, target[2] + Math.cos(yaw) * Math.cos(pitch) * R];
      lookAt(view, eye, target, [0, 1, 0]);
      perspective(proj, 30 * Math.PI / 180, W / H, 1.0, 600);
      mul(vp, proj, view);
      return eye;
    }
    /* narrow frames: project the body, then pull back and recentre until every
       corner sits inside the frame with the chart band kept clear */
    function camFit() {
      /* keep the approved wide framing, and pull back only as far as needed so
         the body and its level lines clear the frame edges and the chart band */
      var aspect = W / H;
      var fit = aspect < 1.3 ? Math.pow(1.3 / aspect, 0.9) : 1;
      var R = 108 * fit, target = [7, 19, -13];
      var padX = 12, padTop = 22;
      var padBottom = (chart && chart.offsetHeight ? chart.offsetHeight : 0) + 14;
      var availW = Math.max(1, W - padX * 2), availH = Math.max(1, H - padTop - padBottom);
      var midY = padTop + availH / 2;
      var it, i, p, bb, over, wpp;
      for (it = 0; it < 3; it++) {
        camAt(target, R);
        bb = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 };
        for (i = 0; i < fitPts.length; i++) {
          p = project(vp, fitPts[i], W, H);
          if (!p) continue;
          bb.x0 = Math.min(bb.x0, p.x); bb.x1 = Math.max(bb.x1, p.x);
          bb.y0 = Math.min(bb.y0, p.y); bb.y1 = Math.max(bb.y1, p.y);
        }
        if (!(bb.x1 > bb.x0)) break;
        over = Math.max(
          (padX - bb.x0) / availW,
          (bb.x1 - (W - padX)) / availW,
          (padTop - bb.y0) / availH,
          (bb.y1 - (H - padBottom)) / availH,
          0
        );
        if (over <= 0.002) break;
        R *= 1 + over * 1.2;
        wpp = 2 * R * Math.tan(15 * Math.PI / 180) / H;
        target[0] += ((bb.x0 + bb.x1) / 2 - W / 2) * wpp / Math.cos(st.yaw);
        target[1] -= ((bb.y0 + bb.y1) / 2 - midY) * wpp;
      }
      return camAt(target, R);
    }
    function cam() {
      if (narrow) return camFit();
      var aspect = W / H;
      var fit = aspect < 1.3 ? Math.pow(1.3 / aspect, 0.9) : 1;
      var R = 108 * fit;
      var yaw = st.yaw + st.tYaw;
      var pitch = Math.min(0.70, Math.max(0.06, st.pitch + st.tPitch));
      var eye = [Math.sin(yaw) * Math.cos(pitch) * R, 19 + Math.sin(pitch) * R, Math.cos(yaw) * Math.cos(pitch) * R];
      lookAt(view, eye, [7, 19, -13], [0, 1, 0]);
      perspective(proj, 30 * Math.PI / 180, aspect, 1.0, 600);
      mul(vp, proj, view);
      return eye;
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

      draw(gGround, 3, C.ground, 0);
      draw(gDam, 0, C.concrete, 1);
      draw(gOutlet, 4, C.outlet, 1);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      draw(gFace, 4, C.water, 0, 0.50);
      gl.useProgram(pWater.p);
      gl.uniformMatrix4fv(pWater.u.uVP, false, vp);
      gl.uniform1f(pWater.u.uTime, t);
      gl.uniform1f(pWater.u.uAmp, 0.55);
      gl.uniform3fv(pWater.u.uCam, camPos);
      gl.uniform3fv(pWater.u.uSun, C.sun);
      gl.uniform3fv(pWater.u.uDeep, C.deep);
      gl.uniform3fv(pWater.u.uShallow, C.shallow);
      gl.uniform3fv(pWater.u.uSky, C.sky);
      gl.bindBuffer(gl.ARRAY_BUFFER, gWater.pos);
      gl.enableVertexAttribArray(pWater.a.aPos);
      gl.vertexAttribPointer(pWater.a.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, gWater.uv);
      gl.enableVertexAttribArray(pWater.a.aUv);
      gl.vertexAttribPointer(pWater.a.aUv, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gWater.idx);
      gl.drawElements(gl.TRIANGLES, gWater.count, gl.UNSIGNED_SHORT, 0);
      draw(gNappe, 4, C.shallow, 0, 0.55);
      gl.disable(gl.BLEND);

      gl.useProgram(pLine.p);
      gl.uniformMatrix4fv(pLine.u.uVP, false, vp);
      gl.uniform3fv(pLine.u.uColor, C.line);
      gl.uniform1f(pLine.u.uAlpha, 0.45);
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
      st.yaw = 0.09 + Math.sin(st.time * 0.07) * 0.035;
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
      st.tYaw = ((e.clientX - r.left) / r.width - 0.5) * 0.40;
      st.tPitch = -((e.clientY - r.top) / r.height - 0.5) * 0.22;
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

  var API = { version: "1.0.0", model: MODEL, mount: mount, hydraulics: hydraulics, chartSVG: chartSVG };
  global.RafidDam3D = API;
  function auto() {
    var nodes = document.querySelectorAll("[data-rafid-dam3d]");
    for (var i = 0; i < nodes.length; i++) if (!nodes[i]._rd3d) nodes[i]._rd3d = mount(nodes[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", auto);
  else auto();
})(typeof window !== "undefined" ? window : this);
