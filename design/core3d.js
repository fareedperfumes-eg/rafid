/* ==========================================================================
   مَجْرَى — core3d.js
   The shared core behind hero3d.js, pump3d.js, dam3d.js and network3d.js:
   matrix math, mesh building, the four shader programs, the colour tokens read
   from CSS, and the shared stylesheet. One file, no dependencies, no network.

   Nothing here draws a scene on its own; each scene keeps its own model,
   geometry and copy, and mounts through the same core.

     Rafid3DCore.version
     Rafid3DCore.math      { mat4, ident, perspective, lookAt, mul, rotX, project }
     Rafid3DCore.mesh      { mesh, push, tri, quad, merge, cyl, annulus }
     Rafid3DCore.gl        { compile, program, buffer, upload }
     Rafid3DCore.tokens    { readTokens, rgb, mixc }
     Rafid3DCore.css       { ensure }
     Rafid3DCore.shaders   { VS_SOLID, FS_SOLID, VS_SKY, FS_SKY, VS_LINE, FS_LINE }
   ========================================================================== */
(function (global) {
  "use strict";
  if (global.Rafid3DCore) return;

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
      navyDeep: tok("--scene-bg", tok("--bg", tok("--navy-950", "#04101f"))),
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
    "background:var(--scene-bg,#04101f);border:1px solid var(--border,rgba(124,199,242,.16));border-radius:var(--radius-lg,16px);overflow:hidden;isolation:isolate}",
    ".rh3d-canvas{display:block;width:100%;height:100%}",
    ".rh3d-hud{position:absolute;inset-block-start:var(--sp-4,1rem);inset-inline-start:var(--sp-4,1rem);",
    "display:grid;gap:2px;padding:var(--sp-3,.75rem) var(--sp-4,1rem);",
    "background:color-mix(in oklab,var(--surface-2,#0a2237) 86%,transparent);",
    "border:1px solid var(--border,rgba(124,199,242,.16));border-radius:var(--radius-md,10px);",
    "backdrop-filter:blur(6px);font-size:var(--fs-xs,13px);color:var(--fg-muted,#a8bfd1);line-height:1.6}",
    ".rh3d-hud div{display:flex;align-items:baseline;justify-content:space-between;gap:.75em;direction:ltr}",
    ".rh3d-hud b{font-family:var(--font-mono,monospace);color:var(--fg,#e8f2f8);font-weight:500;",
    "font-variant-numeric:tabular-nums;direction:ltr;unicode-bidi:isolate}",
    ".rh3d-hud span{font-family:var(--font-mono,monospace);direction:ltr;unicode-bidi:isolate;opacity:.75}",
    ".rh3d-chart{position:absolute;inset-block-end:var(--sp-3,.75rem);inset-inline-end:var(--sp-3,.75rem);",
    "inline-size:clamp(10.5rem,38%,19rem);padding:.4rem .5rem .3rem;",
    "background:color-mix(in oklab,var(--surface-2,#0a2237) 88%,transparent);",
    "border:1px solid var(--border,rgba(124,199,242,.16));border-radius:var(--radius-md,10px);backdrop-filter:blur(6px)}",
    ".rh3d-chart svg{display:block;width:100%;height:auto;direction:ltr}",
    ".rh3d-note{position:absolute;inset-block-end:var(--sp-3,.75rem);inset-inline-end:var(--sp-4,1rem);",
    "font-size:var(--fs-2xs,12px);color:var(--fg-subtle,#8299ac)}",
    "@media (max-width:40rem){.rh3d-hud{font-size:11px;padding:.45rem .6rem;line-height:1.5}",
    ".rh3d-chart{inline-size:52%;inset-block-end:.5rem;inset-inline-end:.5rem}}",
    ".rh3d--narrow .rh3d-hud{display:none}",
    ".rh3d-chart{inline-size:clamp(9rem,32%,15rem)}",
    ".rh3d--narrow .rh3d-chart{inline-size:44%;inset-block-end:.4rem;inset-inline-end:.4rem;padding:.25rem .3rem .2rem}",
    ".rh3d--narrow .rh3d-lab{font-size:10px;padding:0 4px}",
    ".rh3d--short .rh3d-hud{display:none}",
    ".rh3d--short .rh3d-chart{inline-size:40%}",
    ".rh3d--tiny .rh3d-chart{display:none}",
    ".rh3d--nochart .rh3d-chart{display:none}",
    ".rh3d--tiny .rh3d-lab{font-size:9.5px;padding:0 3px}",
    ".rp3d-fb{display:block;width:100%;height:auto}",
    ".rp3d-fb-chart{display:block;width:100%;height:auto}",
    ".rh3d[data-rh3d=fallback]{display:block;height:auto;overflow:visible;padding:var(--sp-3,.75rem)}",
    ".rh3d[data-rh3d=fallback] .rh3d-note{position:static;display:block;margin-block-start:6px;text-align:end}",
    ".rp3d-t{font-family:var(--font-ar,inherit);font-size:14px;fill:var(--fg-subtle,#8299ac)}",
    ".rp3d-m{font-family:var(--font-mono,monospace);font-size:13px;fill:var(--fg-muted,#a8bfd1);",
    "direction:ltr;unicode-bidi:isolate;letter-spacing:0}",
    ".rp3d-m.is-key{fill:var(--fg,#e8f2f8)}",
    ".rh3d-lab{position:absolute;left:0;top:0;padding:1px 5px;border-radius:4px;",
    "background:color-mix(in oklab,var(--surface-2,#0a2237) 84%,transparent);",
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
  /* ---------------------------------------------------------------- labels */
  /* One placement routine for every scene: project an anchor, keep the plate
     clear of the chart plate, the HUD plate and the labels already placed,
     and hide it rather than overlap. */
  function createLabels(el, items) {
    var els = [], i, dv;
    for (i = 0; i < items.length; i++) {
      dv = document.createElement("div");
      dv.className = "rh3d-lab";
      dv.textContent = items[i].text;
      el.appendChild(dv);
      els.push(dv);
    }
    function rect(o) { return { x: o.offsetLeft - 4, y: o.offsetTop - 4, w: o.offsetWidth + 8, h: o.offsetHeight + 8 }; }
    return {
      items: items, els: els,
      /* ctx: { vp, W, H, narrow, chart, hud, gap } */
      place: function (ctx) {
        var used = [], i, it, dd, p2, w, h, lx, ly, base, placed, c, ty, off;
        var gap = ctx.gap === undefined ? 6 : ctx.gap;
        var bandTop = ctx.narrow && ctx.chart && ctx.chart.offsetHeight
          ? ctx.H - (ctx.chart.offsetHeight + 14) : ctx.H;
        if (ctx.chart && ctx.chart.offsetHeight) used.push(rect(ctx.chart));
        if (ctx.hud && ctx.hud.offsetHeight && ctx.hud.offsetParent) used.push(rect(ctx.hud));
        function hits(r) {
          for (var j = 0; j < used.length; j++) {
            var u = used[j];
            if (r.x < u.x + u.w && r.x + r.w > u.x && r.y < u.y + u.h && r.y + r.h > u.y) return true;
          }
          return false;
        }
        for (i = 0; i < items.length; i++) {
          it = items[i]; dd = els[i];
          if (!it || !dd) continue;
          p2 = project(ctx.vp, it.anchor, ctx.W, ctx.H);
          if (!p2 || !(p2.x > -60 && p2.x < ctx.W + 60 && p2.y > -30 && p2.y < ctx.H + 30)) { dd.style.opacity = "0"; continue; }
          w = dd.offsetWidth; h = dd.offsetHeight;
          lx = Math.max(8, Math.min(ctx.W - w - 8, p2.x - w / 2));
          off = it.offset === undefined ? gap : it.offset;
          base = it.mode === "below" ? p2.y + off : p2.y - h - off;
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
    };
  }

  /* Material shade: one mix for both themes, but on a light surface the dark
     end is compressed so a 10% mix is still visible against near-white. */
  function shade(T, k) {
    var bg = rgb(T.bg || T.surface), lite = (bg[0] + bg[1] + bg[2]) / 3 > 0.5;
    var kk = lite ? 0.5 + (k - 0.5) * 0.55 : k;
    return mixc(rgb(T.surface), rgb(T.fg), Math.max(0, Math.min(1, kk)));
  }

  global.Rafid3DCore = {
    version: "1.0.0",
    math: { mat4: mat4, ident: ident, perspective: perspective, lookAt: lookAt, mul: mul, rotX: rotX, project: project },
    mesh: { mesh: mesh, push: push, tri: tri, quad: quad, merge: merge, cyl: cyl, annulus: annulus },
    gl: { compile: compile, program: program, buffer: buffer, upload: upload },
    tokens: { readTokens: readTokens, rgb: rgb, mixc: mixc, shade: shade },
    css: { ensure: ensureCss },
    labels: { create: createLabels },
    shaders: { VS_SOLID: VS_SOLID, FS_SOLID: FS_SOLID, VS_SKY: VS_SKY, FS_SKY: FS_SKY, VS_LINE: VS_LINE, FS_LINE: FS_LINE }
  };
})(typeof window !== "undefined" ? window : this);
