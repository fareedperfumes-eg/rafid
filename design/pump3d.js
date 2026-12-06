/* ==========================================================================
   رافد — pump3d.js
   A hand-written WebGL cutaway of a centrifugal pump, drawn to a computed
   duty point. No libraries, no textures, no CDN.

   Stated problem (every number on screen comes from these):
     pump curve      H = 34.0 - 0.0022222 Q^2      (H0 = 34 m shut-off,
                                                   H = 26 m at 60 m3/h)
     system curve    H = 13.5 + 0.0030556 Q^2      (static 13.5 m,
                                                   11.0 m of pipe loss at 60)
     best point      eta = 0.72 at Q = 60 m3/h, n = 1450 rpm, D2 = 220 mm
   The duty point is the intersection of the two curves, solved in closed form:
     Q* = sqrt((H0 - Hs) / (a + R)),  H* = Hs + R Q*^2
   -> Q* = 62.32 m3/h, H* = 25.37 m, eta = 0.720, shaft power = 5.98 kW

   Contract (same as hero3d.js):
     RafidPump3D.mount(element, options) -> { stats, still(), retint(), destroy() }
     auto-mounts every [data-rafid-pump3d] on load.
   Behaviour:
     - impeller turns; the assembly eases toward the pointer
     - prefers-reduced-motion: no rAF loop, one frame drawn, handle stays
     - no WebGL: an inline SVG cutaway with the same numbers and curves
     - adaptive: drops render scale when frames run long; pauses off-screen
   ========================================================================== */
(function (global) {
  "use strict";

  /* ---------------------------------------------------------------- model */
  var MODEL = {
    H0: 34.0,        // m        shut-off head
    Qa: 60.0,        // m3/h     flow at which the pump curve is stated
    Ha: 26.0,        // m        head at Qa
    Hs: 13.5,        // m        static head of the system
    hf: 11.0,        // m        pipe friction at Qa
    etaMax: 0.72,    // -        best efficiency
    QBep: 60.0,      // m3/h     flow at best efficiency
    rpm: 1450,       // 1/min    shaft speed
    D2: 0.220,       // m        impeller outside diameter
    D1: 0.080,       // m        suction bore
    rho: 998,        // kg/m3
    g: 9.81,
    eye: 0.105       // m        radius of the impeller passages shown
  };

  function curves(m) {
    var a = (m.H0 - m.Ha) / (m.Qa * m.Qa);       // pump curve coefficient
    var R = m.hf / (m.Qa * m.Qa);                // system resistance
    return { a: a, R: R };
  }
  function headPump(Q, m, c) { return m.H0 - c.a * Q * Q; }
  function headSys(Q, m, c) { return m.Hs + c.R * Q * Q; }
  function duty(m) {
    var c = curves(m);
    var Q = Math.sqrt(Math.max(0, (m.H0 - m.Hs) / (c.a + c.R)));
    var H = headSys(Q, m, c);
    var rel = Q / m.QBep - 1;
    var eta = m.etaMax * (1 - 0.35 * rel * rel);
    var Ph = m.rho * m.g * (Q / 3600) * H;       // W  hydraulic power
    var Ps = Ph / eta;                            // W  shaft power
    return { Q: Q, H: H, eta: eta, Ph: Ph, Ps: Ps, a: c.a, R: c.R,
             Hp: headPump(Q, m, c), Hs: headSys(Q, m, c) };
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

  /* --------------------------------------------------- casing (volute) ---- */
  /* A spiral of circular sections around the x axis, wall thickness 8 mm.
     The front half (z > 0) is dropped in the fragment shader, which is what
     makes it a cutaway rather than a closed shell. */
  function buildCasing(m, seg, phiSeg) {
    var msh = mesh();
    var wall = 0.008;
    function Rc(t) { return 0.118 + 0.030 * t; }        // spiral centre radius
    function ro(t) { return 0.030 + 0.020 * t; }        // section radius
    function pt(t, phi, r) {
      var th = t * Math.PI * 2;
      var R = Rc(t), ca = Math.cos(th), sa = Math.sin(th);
      return [Math.sin(phi) * r, ca * (R + Math.cos(phi) * r), sa * (R + Math.cos(phi) * r)];
    }
    function nr(t, phi) {
      var th = t * Math.PI * 2;
      var ca = Math.cos(th), sa = Math.sin(th);
      return [Math.sin(phi), ca * Math.cos(phi), sa * Math.cos(phi)];
    }
    var i, j, p0, p1, u0, u1;
    for (i = 0; i < seg; i++) {
      u0 = i / seg; u1 = (i + 1) / seg;
      for (j = 0; j < phiSeg; j++) {
        p0 = (j / phiSeg) * Math.PI * 2; p1 = ((j + 1) / phiSeg) * Math.PI * 2;
        quad(msh, pt(u0, p0, ro(u0)), pt(u1, p0, ro(u1)), pt(u1, p1, ro(u1)), pt(u0, p1, ro(u0)),
          nr((u0 + u1) / 2, (p0 + p1) / 2));
        var n0 = nr(u0, p0);
        quad(msh, pt(u0, p1, ro(u0) - wall), pt(u1, p1, ro(u1) - wall),
          pt(u1, p0, ro(u1) - wall), pt(u0, p0, ro(u0) - wall), [-n0[0], -n0[1], -n0[2]]);
      }
    }
    /* the two ends of the spiral: cutwater face and throat face */
    for (var e = 0; e < 2; e++) {
      var uu = e ? 1 : 0, nn = [e ? 1 : -1, 0, 0];
      for (j = 0; j < phiSeg; j++) {
        p0 = (j / phiSeg) * Math.PI * 2; p1 = ((j + 1) / phiSeg) * Math.PI * 2;
        var a0 = pt(uu, p0, ro(uu)), a1 = pt(uu, p1, ro(uu));
        var b0 = pt(uu, p0, ro(uu) - wall), b1 = pt(uu, p1, ro(uu) - wall);
        if (e) quad(msh, a0, a1, b1, b0, nn); else quad(msh, b0, b1, a1, a0, nn);
      }
    }
    return msh;
  }

  /* ------------------------------------------------------ impeller -------- */
  function buildImpeller(m, blades, steps, seg) {
    var msh = mesh();
    var r0 = 0.030, r1 = m.eye, xFront = -0.030, xBack = 0.030, th = 0.005;
    annulus(msh, xBack, r0 * 0.6, r1, seg, 1);
    annulus(msh, xBack, r0 * 0.6, r1, seg, -1);
    annulus(msh, xFront, r0, r1, seg, 1);
    annulus(msh, xFront, r0, r1, seg, -1);
    cyl(msh, 0, [xFront - 0.004, 0, 0], [xBack + 0.004, 0, 0], r0, r0, seg);
    /* blades: a backswept sheet from r0 to r1, 5 mm thick, spanning x */
    for (var b = 0; b < blades; b++) {
      var base = (b / blades) * Math.PI * 2;
      for (var i = 0; i < steps; i++) {
        var q = [];
        for (var k = 0; k < 4; k++) {
          var t = (k === 1 || k === 2) ? (i + 1) / steps : i / steps;
          var side = (k < 2) ? -1 : 1;
          var r = r0 + (r1 - r0) * t;
          var ang = base + 1.05 * t * t;
          var dr = (r1 - r0), da = 1.05 * 2 * t;
          var tx = dr * Math.cos(ang) - r * da * Math.sin(ang);
          var ty = dr * Math.sin(ang) + r * da * Math.cos(ang);
          var L = Math.hypot(tx, ty) || 1;
          var nx = -ty / L, ny = tx / L;
          var off = side * th * 0.5;
          q.push([Math.cos(ang) * r + nx * off, Math.sin(ang) * r + ny * off]);
        }
        quad(msh, [xFront, q[0][0], q[0][1]], [xFront, q[1][0], q[1][1]],
          [xFront, q[2][0], q[2][1]], [xFront, q[3][0], q[3][1]], [-1, 0, 0]);
        quad(msh, [xBack, q[3][0], q[3][1]], [xBack, q[2][0], q[2][1]],
          [xBack, q[1][0], q[1][1]], [xBack, q[0][0], q[0][1]], [1, 0, 0]);
        /* the two camber faces: their normals lie in the y-z plane */
        var tm = (i + 0.5) / steps;
        var rm = r0 + (r1 - r0) * tm, am = base + 1.05 * tm * tm;
        var tmy = (r1 - r0) * Math.cos(am) - rm * 2.1 * tm * Math.sin(am);
        var tmz = (r1 - r0) * Math.sin(am) + rm * 2.1 * tm * Math.cos(am);
        var tl = Math.hypot(tmy, tmz) || 1;
        var nY = -tmz / tl, nZ = tmy / tl;
        quad(msh, [xFront, q[0][0], q[0][1]], [xFront, q[1][0], q[1][1]],
          [xBack, q[1][0], q[1][1]], [xBack, q[0][0], q[0][1]], [0, nY, nZ]);
        quad(msh, [xBack, q[3][0], q[3][1]], [xBack, q[2][0], q[2][1]],
          [xFront, q[2][0], q[2][1]], [xFront, q[3][0], q[3][1]], [0, -nY, -nZ]);
      }
    }
    return msh;
  }

  /* ------------------------------------------- pipes, shaft, bearing ------ */
  function buildPipes(m, seg) {
    var msh = mesh();
    cyl(msh, 0, [-0.300, 0, 0], [-0.230, 0, 0], 0.052, 0.044, seg);
    cyl(msh, 0, [-0.230, 0, 0], [-0.034, 0, 0], 0.044, 0.040, seg);
    cyl(msh, 0, [-0.316, 0, 0], [-0.300, 0, 0], 0.062, 0.062, seg);
    cyl(msh, 1, [0, 0.150, 0], [0, 0.250, 0], 0.034, 0.032, seg);
    cyl(msh, 1, [0, 0.250, 0], [0, 0.268, 0], 0.046, 0.046, seg);
    cyl(msh, 0, [0.026, 0, 0], [0.062, 0, 0], 0.016, 0.016, seg);
    cyl(msh, 0, [0.062, 0, 0], [0.158, 0, 0], 0.046, 0.034, seg);
    cyl(msh, 0, [0.158, 0, 0], [0.168, 0, 0], 0.034, 0.028, seg);
    return msh;
  }

  /* ------------------------------------------------------------- water ---- */
  function buildWater(m, seg) {
    var w = { pos: [], nrm: [], idx: [], tris: 0 };
    var inner = m.eye, wall = 0.008;
    function Rout(t) { return 0.118 + 0.030 * t + 0.030 + 0.020 * t - wall - 0.012; }
    for (var i = 0; i < seg; i++) {
      var u0 = i / seg, u1 = (i + 1) / seg;
      var a0 = u0 * Math.PI * 2, a1 = u1 * Math.PI * 2;
      var p0 = [0, Math.cos(a0) * inner, Math.sin(a0) * inner];
      var p1 = [0, Math.cos(a1) * inner, Math.sin(a1) * inner];
      var p2 = [0, Math.cos(a1) * Rout(u1), Math.sin(a1) * Rout(u1)];
      var p3 = [0, Math.cos(a0) * Rout(u0), Math.sin(a0) * Rout(u0)];
      quad(w, p0, p1, p2, p3, [0, 0, 1]);
      quad(w, p3, p2, p1, p0, [0, 0, -1]);
    }
    var d = mesh();
    annulus(d, -0.314, 0.0, 0.050, seg, 1);
    annulus(d, -0.314, 0.0, 0.050, seg, -1);
    merge(w, d);
    return w;
  }

  /* ------------------------------------------------------- centrelines ---- */
  function buildLines(m) {
    var v = [];
    function seg(a, b) { v.push(a[0], a[1], a[2], b[0], b[1], b[2]); }
    seg([-0.045, 0, 0], [0.060, 0, 0]);                     /* short shaft centreline */
    return new Float32Array(v);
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
    "    col += uColor * 0.40 * head + uSun * 0.05 * rim;",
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

    ".rh3d.is-compact .rh3d-note{inset-block-end:auto;inset-block-start:var(--sp-2,.5rem);inset-inline-end:var(--sp-3,.75rem);font-size:10px;padding:1px 6px}",    "font-size:var(--fs-2xs,12px);color:var(--fg-subtle,#8299ac)}",
    "@media (max-width:40rem){.rh3d-hud{font-size:11px;padding:.45rem .6rem;line-height:1.5}",
    ".rh3d-chart{inline-size:52%;inset-block-end:.5rem;inset-inline-end:.5rem}}",
    ".rp3d-fb{display:block;width:100%;height:100%;max-block-size:100%}",
    ".rh3d[data-rh3d=fallback]{display:grid;place-items:stretch;padding:var(--sp-3,.75rem)}",
    ".rp3d-t{font-family:var(--font-ar,inherit);font-size:14px;fill:var(--fg-subtle,#8299ac)}",
    ".rp3d-m{font-family:var(--font-mono,monospace);font-size:13px;fill:var(--fg-muted,#a8bfd1);",
    "direction:ltr;unicode-bidi:isolate;letter-spacing:0}",
    ".rp3d-m.is-key{fill:var(--sky-100,#cfebfb)}"
  ].join("");

  function ensureCss() {
    if (document.getElementById("rp3d-css")) return;
    var s = document.createElement("style");
    s.id = "rp3d-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ------------------------------------------------------- curve chart ---- */
  /* Drawn from the same two functions the duty point is solved from, so the
     picture cannot drift away from the numbers. */
  function chartSVG(m, d) {
    var W = 240, H = 132, L = 26, R = 228, T = 16, B = 104;
    var qMax = 80, hMax = 36;
    function X(q) { return L + (q / qMax) * (R - L); }
    function Y(h) { return B - (h / hMax) * (B - T); }
    function path(fn) {
      var out = [], i, q, h;
      for (i = 0; i <= 40; i++) {
        q = (i / 40) * qMax;
        h = Math.max(0, Math.min(hMax, fn(q)));
        out.push((i ? "L" : "M") + X(q).toFixed(1) + " " + Y(h).toFixed(1));
      }
      return out.join("");
    }
    var g = [];
    for (var h = 0; h <= 30; h += 10) {
      g.push('<path d="M' + L + " " + Y(h).toFixed(1) + "L" + R + " " + Y(h).toFixed(1) + '" stroke="rgba(124,199,242,.16)" stroke-width="1"/>');
      g.push('<text class="rp3d-m" x="' + (L - 4) + '" y="' + (Y(h) + 3.5).toFixed(1) + '" text-anchor="end" font-size="10">' + h + "</text>");
    }
    for (var q = 0; q <= 80; q += 20) {
      g.push('<path d="M' + X(q).toFixed(1) + " " + T + "L" + X(q).toFixed(1) + " " + B + '" stroke="rgba(124,199,242,.10)" stroke-width="1"/>');
      g.push('<text class="rp3d-m" x="' + X(q).toFixed(1) + '" y="' + (B + 11) + '" text-anchor="middle" font-size="10">' + q + "</text>");
    }
    g.push('<text class="rp3d-m" x="' + R + '" y="' + (B + 23) + '" text-anchor="end" font-size="9">m³/h</text>');
    g.push('<text class="rp3d-m" x="' + L + '" y="' + (T - 6) + '" font-size="9">H m</text>');
    g.push('<path d="' + path(function (qq) { return m.H0 - d.a * qq * qq; }) + '" fill="none" stroke="var(--water-300,#7cc7f2)" stroke-width="1.8"/>');
    g.push('<path d="' + path(function (qq) { return m.Hs + d.R * qq * qq; }) + '" fill="none" stroke="var(--fg-muted,#a8bfd1)" stroke-width="1.5" stroke-dasharray="4 3"/>');
    g.push('<path d="M' + X(d.Q).toFixed(1) + " " + B + "L" + X(d.Q).toFixed(1) + " " + Y(d.H).toFixed(1) +
      "L" + L + " " + Y(d.H).toFixed(1) + '" stroke="var(--accent,#2fd3c0)" stroke-width="1" stroke-dasharray="2 2"/>');
    g.push('<circle cx="' + X(d.Q).toFixed(1) + '" cy="' + Y(d.H).toFixed(1) + '" r="3.4" fill="var(--accent,#2fd3c0)"/>');
    g.push('<text class="rp3d-m is-key" x="' + (X(d.Q) - 8).toFixed(1) + '" y="' + (Y(d.H) + 13).toFixed(1) + '" text-anchor="end" font-size="10">' +
      d.Q.toFixed(1) + " m³/h</text>");
    return '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="منحنى المضخة ومنحنى الشبكة ونقطة التشغيل">' +
      g.join("") + "</svg>";
  }

  /* ------------------------------------------------------- fallback (SVG) -- */
  function fallbackSVG(m, d, compact) {
    var L = compact
      ? { W: 420, H: 560, sc: 520, cx: 210, cy: 172, chart: [10, 356, 400, 196] }
      : { W: 740, H: 420, sc: 600, cx: 258, cy: 214, chart: [452, 262, 268, 142] };
    function X(z) { return L.cx + z * L.sc; }
    function Y(y) { return L.cy - y * L.sc; }
    function Rc(t) { return 0.118 + 0.030 * t; }
    function ro(t) { return 0.030 + 0.020 * t; }
    var P = [];
    /* the casing wall, seen in section: one spiral line of constant width */
    var spiral = [];
    for (var i = 0; i <= 72; i++) {
      var t = i / 72, th = t * Math.PI * 2, r = Rc(t) + ro(t);
      spiral.push((i ? "L" : "M") + X(Math.sin(th) * r).toFixed(1) + " " + Y(Math.cos(th) * r).toFixed(1));
    }
    P.push('<path d="' + spiral.join("") + '" fill="none" stroke="var(--water-300,#7cc7f2)" stroke-width="6" stroke-linecap="round"/>');
    /* impeller: back shroud, hub and six backswept blades */
    P.push('<circle cx="' + L.cx + '" cy="' + L.cy + '" r="' + (m.eye * L.sc).toFixed(1) + '" fill="none" stroke="var(--fg-muted,#a8bfd1)" stroke-width="2"/>');
    for (var b = 0; b < 6; b++) {
      var base = (b / 6) * Math.PI * 2, pts = [];
      for (i = 0; i <= 10; i++) {
        var tt = i / 10, rr = 0.030 + (m.eye - 0.030) * tt, ang = base + 1.05 * tt * tt;
        pts.push((i ? "L" : "M") + X(Math.sin(ang) * rr).toFixed(1) + " " + Y(Math.cos(ang) * rr).toFixed(1));
      }
      P.push('<path d="' + pts.join("") + '" fill="none" stroke="var(--water-400,#3fa8e0)" stroke-width="3.2" stroke-linecap="round"/>');
    }
    P.push('<circle cx="' + L.cx + '" cy="' + L.cy + '" r="' + (0.030 * L.sc).toFixed(1) + '" fill="var(--surface-3,#0d2a42)" stroke="var(--water-300,#7cc7f2)" stroke-width="2"/>');
    /* suction pipe (left) and discharge riser (up), both with flow arrows */
    var sy = 0.040 * L.sc, ry = (Rc(1) + ro(1)) * L.sc;
    P.push('<rect x="' + X(-0.300).toFixed(1) + '" y="' + (L.cy - sy).toFixed(1) + '" width="' + (X(-0.030) - X(-0.300)).toFixed(1) +
      '" height="' + (sy * 2).toFixed(1) + '" fill="none" stroke="var(--border-strong,#6b8598)" stroke-width="2"/>');
    P.push('<rect x="' + (L.cx - 0.032 * L.sc).toFixed(1) + '" y="' + (L.cy - ry - 0.10 * L.sc).toFixed(1) + '" width="' + (0.064 * L.sc).toFixed(1) +
      '" height="' + (0.10 * L.sc).toFixed(1) + '" fill="none" stroke="var(--border-strong,#6b8598)" stroke-width="2"/>');
    var ax0 = X(-0.290), ax1 = X(-0.120);
    P.push('<path d="M' + ax0.toFixed(1) + " " + L.cy + "L" + ax1.toFixed(1) + " " + L.cy + '" stroke="var(--accent,#2fd3c0)" stroke-width="2.4"/>');
    P.push('<path d="M' + (ax1 + 12).toFixed(1) + " " + L.cy + 'l-12 6l12 6z" fill="var(--accent,#2fd3c0)"/>');
    var dy0 = L.cy - ry - 0.095 * L.sc, dy1 = L.cy - ry - 0.020 * L.sc;
    P.push('<path d="M' + L.cx + " " + dy1.toFixed(1) + "L" + L.cx + " " + dy0.toFixed(1) + '" stroke="var(--accent,#2fd3c0)" stroke-width="2.4"/>');
    P.push('<path d="M' + L.cx + " " + (dy0 - 12).toFixed(1) + 'l6 12l-6 12z" fill="var(--accent,#2fd3c0)"/>');
    /* labels */
    function lab(x, y, body, cls, anchor) {
      return '<text class="rp3d-m' + (cls ? " " + cls : "") + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '"' +
        (anchor ? ' text-anchor="' + anchor + '"' : "") + ">" + body + "</text>";
    }
    P.push(lab(X(-0.290), L.cy - sy - 10, "Q* = " + d.Q.toFixed(1) + " m³/h", "is-key"));
    P.push(lab(L.cx + 0.040 * L.sc, dy0 + 4, "H* = " + d.H.toFixed(1) + " m", "is-key"));
    /* the two label lines clear the casing wall, not just the eye: in the phone
       frame the eye radius sits inside the spiral and the text landed on it */
    var caseR = (Rc(1) + ro(1)) * L.sc;
    var labY = L.cy + Math.max(m.eye * L.sc, caseR) + (compact ? 30 : 22);
    P.push(lab(L.cx, labY, "D2 = 220 mm · n = 1450 rpm", "", "middle"));
    P.push(lab(L.cx, labY + (compact ? 22 : 18), "η = " + (d.eta * 100).toFixed(0) + "% · P = " + (d.Ps / 1000).toFixed(2) + " kW", "", "middle"));
    P.push('<svg x="' + L.chart[0] + '" y="' + L.chart[1] + '" width="' + L.chart[2] + '" height="' + L.chart[3] +
      '" viewBox="0 0 240 128">' + chartSVG(m, d).replace(/^<svg[^>]*>|<\/svg>$/g, "") + "</svg>");
    return '<svg class="rp3d-fb" viewBox="0 0 ' + L.W + " " + L.H + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' +
      ("مقطع مضخة طرد مركزي: تصرف " + d.Q.toFixed(1) + " م3/ساعة عند رأس " + d.H.toFixed(1) + " م") + '">' + P.join("") + "</svg>";
  }

  function hudHTML(m, d) {
    function row(k, v, unit) {
      return "<div><span>" + k + "</span><b>" + v + (unit ? " " + unit : "") + "</b></div>";
    }
    return row("Q", d.Q.toFixed(2), "m³/h") + row("H", d.H.toFixed(2), "m") +
      row("η", (d.eta * 100).toFixed(1), "%") + row("P", (d.Ps / 1000).toFixed(2), "kW") +
      row("n", m.rpm, "1/min");
  }

  /* ------------------------------------------------------------------ mount */
  function mount(el, options) {
    options = options || {};
    ensureCss();
    var model = {}, k;
    for (k in MODEL) model[k] = MODEL[k];
    if (options.model) for (k in options.model) model[k] = options.model[k];
    var d = duty(model);

    var reduce = global.matchMedia ? global.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
    var small = Math.min(global.innerWidth || 1024, global.innerHeight || 768) < 620;

    el.classList.add("rh3d");
    if (small) el.classList.add("is-compact");
    if (!el.style.height && !el.clientHeight) el.style.height = small ? "320px" : "480px";

    var canvas = document.createElement("canvas");
    canvas.className = "rh3d-canvas";
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "مقطع ثلاثي الأبعاد لمضخة طرد مركزي: نقطة التشغيل " +
      d.Q.toFixed(1) + " م3/ساعة عند رأس " + d.H.toFixed(1) + " م");
    el.appendChild(canvas);

    var gl = null;
    try {
      gl = canvas.getContext("webgl", { antialias: true, alpha: false, depth: true, preserveDrawingBuffer: true })
        || canvas.getContext("experimental-webgl");
    } catch (e) { gl = null; }

    if (!gl) {
      canvas.remove();
      el.insertAdjacentHTML("afterbegin", fallbackSVG(model, d, small));
      el.insertAdjacentHTML("beforeend", '<span class="rh3d-note">نسخة ثابتة · WebGL غير متاح</span>');
      el.setAttribute("data-rh3d", "fallback");
      return {
        fallback: true, duty: d, stats: { drawCalls: 0, triangles: 0, frames: 0, avgFrameMs: 0 },
        still: function () { return null; }, retint: function () {}, destroy: function () { el.innerHTML = ""; }
      };
    }

    var pSolid = program(gl, VS_SOLID, FS_SOLID, ["aPos", "aNrm"],
      ["uVP", "uModel", "uCam", "uLight", "uColor", "uSun", "uFog", "uAccent", "uKind", "uCut", "uAlpha"]);
    var pSky = program(gl, VS_SKY, FS_SKY, ["aPos"], ["uTop", "uBottom", "uHaze"]);
    var pLine = program(gl, VS_LINE, FS_LINE, ["aPos"], ["uVP", "uColor", "uAlpha"]);

    var spiralSeg = small ? 40 : 64, phiSeg = small ? 8 : 12;
    var gCasing = upload(gl, buildCasing(model, spiralSeg, phiSeg));
    var gImpeller = upload(gl, buildImpeller(model, 6, small ? 6 : 10, small ? 28 : 40));
    var gPipes = upload(gl, buildPipes(model, small ? 20 : 28));
    var gWater = upload(gl, buildWater(model, small ? 32 : 48));
    var dims = buildLines(model);
    var bDim = buffer(gl, dims);
    var bSky = buffer(gl, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));

    var proj = mat4(), view = mat4(), vp = mat4(), model4 = ident(mat4()), mRot = mat4();
    var W = 1, H = 1, scale = 1, camPos = [0, 0, 0];
    var st = { yaw: 0.30, pitch: 0.24, tYaw: 0, tPitch: 0, ang: 0.9, time: 0, frames: 0, sum: 0, avg: 16 };
    var stats = { drawCalls: 6, triangles: gCasing.tris + gImpeller.tris + gPipes.tris + gWater.tris + 2 + dims.length / 6 };
    var T, C;
    function retint() {
      T = readTokens(el);
      var steel = mixc(rgb(T.surface), rgb(T.fg), 0.26);
      C = {
        casing: mixc(rgb(T.surface), rgb(T.fg), 0.26),
        impeller: mixc(rgb(T.water), rgb(T.fg), 0.34),
        pipes: mixc(rgb(T.surface), rgb(T.fg), 0.40),
        water: rgb(T.water),
        line: rgb(T.accent),
        fog: mixc(rgb(T.navyDeep), rgb(T.navy), 0.55),
        sun: mixc([1, 1, 1], rgb(T.waterLight), 0.40),
        light: (function () { var v = [0.42, 0.86, 0.52], L = Math.hypot(v[0], v[1], v[2]); return [v[0] / L, v[1] / L, v[2] / L]; })()
      };
      stats.tokens = { water: T.water, accent: T.accent, fg: T.fg };
    }
    retint();
    var themeObs = null;
    if (global.MutationObserver) {
      themeObs = new MutationObserver(function () { retint(); frame(st.time); });
      themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    }

    /* hud + chart live in the DOM so the numbers stay selectable and sharp */
    var hud = document.createElement("div");
    hud.className = "rh3d-hud";
    hud.innerHTML = hudHTML(model, d);
    el.appendChild(hud);
    var chart = document.createElement("div");
    chart.className = "rh3d-chart";
    chart.innerHTML = chartSVG(model, d);
    el.appendChild(chart);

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
      var fit = aspect < 1.25 ? Math.pow(1.25 / aspect, 0.85) : 1;
      var R = 0.86 * fit;
      var yaw = st.yaw + st.tYaw;
      var pitch = Math.min(0.92, Math.max(0.06, st.pitch + st.tPitch));
      var eye = [Math.sin(yaw) * Math.cos(pitch) * R, 0.05 + Math.sin(pitch) * R, Math.cos(yaw) * Math.cos(pitch) * R];
      lookAt(view, eye, [0, 0.010, 0], [0, 1, 0]);
      perspective(proj, 32 * Math.PI / 180, aspect, 0.05, 6);
      mul(vp, proj, view);
      return eye;
    }
    function draw(g, kind, color, cut, modelM, alpha) {
      gl.useProgram(pSolid.p);
      gl.uniformMatrix4fv(pSolid.u.uVP, false, vp);
      gl.uniformMatrix4fv(pSolid.u.uModel, false, modelM || model4);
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
      gl.uniform3fv(pSky.u.uBottom, mixc(rgb(T.navy), C.fog, 0.45));
      gl.uniform3fv(pSky.u.uHaze, mixc(C.sun, rgb(T.navyDeep), 0.6));
      gl.bindBuffer(gl.ARRAY_BUFFER, bSky);
      gl.enableVertexAttribArray(pSky.a.aPos);
      gl.vertexAttribPointer(pSky.a.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.DEPTH_TEST);

      draw(gCasing, 0, C.casing, 1);
      draw(gPipes, 2, C.pipes, 0);
      rotX(mRot, st.ang);
      draw(gImpeller, 1, C.impeller, 1, mRot);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      draw(gWater, 4, C.water, 0, null, 0.40);
      gl.disable(gl.BLEND);

      gl.useProgram(pLine.p);
      gl.uniformMatrix4fv(pLine.u.uVP, false, vp);
      gl.uniform3fv(pLine.u.uColor, C.line);
      gl.uniform1f(pLine.u.uAlpha, 0.35);
      gl.bindBuffer(gl.ARRAY_BUFFER, bDim);
      gl.enableVertexAttribArray(pLine.a.aPos);
      gl.vertexAttribPointer(pLine.a.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINES, 0, dims.length / 3);

      st.frames++;
    }
    var raf = 0, last = 0, running = true, inView = true, ro = null, io = null;
    function tick(now) {
      raf = requestAnimationFrame(tick);
      if (!running || !inView) { last = now; return; }
      var dt = last ? Math.min(now - last, 120) : 16;
      last = now;
      st.time += dt / 1000;
      st.ang += dt / 1000 * 2.2;
      st.yaw = 0.30 + Math.sin(st.time * 0.11) * 0.09;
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
      st.tYaw = ((e.clientX - r.left) / r.width - 0.5) * 0.50;
      st.tPitch = -((e.clientY - r.top) / r.height - 0.5) * 0.26;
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
      duty: d,
      model: model,
      stats: stats,
      pause: function () { running = false; },
      resume: function () { running = true; },
      still: function (t) {
        var keep = st.ang;
        st.ang = 0.9;
        frame(typeof t === "number" ? t : 0.8);
        var url = canvas.toDataURL("image/png");
        st.ang = keep;
        return url;
      },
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

    if (reduce.matches) {
      st.ang = 0.9;
      frame(0.8);
      handle.paused = true;
    } else {
      raf = requestAnimationFrame(tick);
    }
    return handle;
  }

  /* ------------------------------------------------------------------ api */
  var API = { version: "1.0.0", model: MODEL, mount: mount, duty: duty, chartSVG: chartSVG };
  global.RafidPump3D = API;

  function auto() {
    var nodes = document.querySelectorAll("[data-rafid-pump3d]");
    for (var i = 0; i < nodes.length; i++) {
      if (!nodes[i]._rp3d) nodes[i]._rp3d = mount(nodes[i]);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", auto);
  else auto();
})(typeof window !== "undefined" ? window : this);
