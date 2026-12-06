/* مَجْرَى — sim-shell.js
   الشِل المشترك لكل المحاكيات: يبني السلايدرات وأرقام الإدخال من window.SIM.controls،
   يوصّل الأحداث، ويستدعي SIM.compute / SIM.draw. مفيش أي رسم هنا.
   يُحمَّل بعد سكريبت النموذج (اللي بيعرّف window.SIM) وفي نفس مكانه القديم في نهاية body.
*/

/* core: controls, readouts, canvas fitting, reduced-motion aware drawing */
(function () {
  var S = window.SIM;
  var FONT = '"Noto Sans Arabic","Segoe UI",Tahoma,sans-serif';
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  var cv = document.getElementById('cv'), ctx = cv.getContext('2d');
  var wrap = cv.parentElement;
  var W = 720, H = 380, dpr = Math.min(2, window.devicePixelRatio || 1);
  var P = {}, inp = {}, lastR = null, playing = false, raf = 0, lastTs = 0;
  var num = {};

  function fmt(v, d) {
    if (v === null || v === undefined || !isFinite(v)) return '—';
    var s = Math.abs(v) >= 1e5 || (Math.abs(v) > 0 && Math.abs(v) < 1e-3) ? v.toExponential(Math.max(1, d - 1)) : v.toFixed(d);
    return s.replace('-', '−');
  }
  num.fmt = fmt;
  /* وحدة العرض: '-' معناها بلا وحدة، فمتطبعش شرطة لوحدها فوق خانة الرقم */
  function UNIT(u) { u = (u === null || u === undefined) ? '' : String(u).trim(); return (u === '-' || u === '·' || u === '•' || u === '.' || u === '—') ? '' : u; }
  /* ---------- drawing helpers shared with sims ---------- */
  var g = window.G = {};
  g.fmt = fmt;
  g.font = FONT;
  function mk(dir) {
    return function (s, x, y, o) {
      o = o || {};
      ctx.save();
      ctx.font = (o.weight ? o.weight + ' ' : '') + (o.size || 12.5) + 'px ' + FONT;
      ctx.fillStyle = o.color || '#12242e';
      ctx.direction = dir;
      ctx.textAlign = o.align || (dir === 'rtl' ? 'right' : 'left');
      ctx.textBaseline = o.base || 'middle';
      if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
      ctx.fillText(s, x, y);
      ctx.restore();
    };
  }
  g.tx = mk('rtl');   /* Arabic text: right-aligned by default */
  g.tn = mk('ltr');   /* numbers/units: LTR run, never reordered */
  /* Arabic label + Latin value pair: label right-aligned at x, value just left of it */
  g.pair = function (ar, val, x, y, o) {
    o = o || {};
    ctx.save(); ctx.font = (o.size || 12.5) + 'px ' + FONT;
    var w = ctx.measureText(ar).width; ctx.restore();
    var o1 = { color: o.color, size: o.size, weight: o.weight, base: o.base, align: 'right' };
    var o2 = { color: o.color, size: o.size, weight: o.weight, base: o.base, align: 'right' };
    g.tx(ar, x, y, o1);
    g.tn(val, x - w - (o.gap === undefined ? 6 : o.gap), y, o2);
  };
  /* label on a light chip so it stays readable over busy drawing */
  g.chip = function (ar, x, y, o) {
    o = o || {};
    ctx.save(); ctx.font = (o.size || 12) + 'px ' + FONT;
    var w = ctx.measureText(ar).width, h = (o.size || 12) + 8;
    var lx = o.align === 'left' ? x : x - w - 10;
    ctx.fillStyle = 'rgba(255,255,255,0.86)';
    g.roundRect(lx, y - h / 2, w + 10, h, 5); ctx.fill();
    ctx.restore();
    g.tx(ar, o.align === 'left' ? x + 5 : x - 5, y, { color: o.color || '#22404c', size: o.size || 12, align: o.align || 'right' });
    return w + 10;
  };
  g.roundRect = function (x, y, w, h, r) {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };
  g.arrow = function (x1, y1, x2, y2, color, w) {
    ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = w || 1.6;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    var a = Math.atan2(y2 - y1, x2 - x1), s = 5 + (w || 1.6) * 1.6;
    ctx.beginPath(); ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - s * Math.cos(a - 0.4), y2 - s * Math.sin(a - 0.4));
    ctx.lineTo(x2 - s * Math.cos(a + 0.4), y2 - s * Math.sin(a + 0.4));
    ctx.closePath(); ctx.fill(); ctx.restore();
  };
  g.RM = RM;

  /* ---------- controls ---------- */
  var host = document.getElementById('ctrls');
  S.controls.forEach(function (c) {
    var d = document.createElement('div'); d.className = 'ctl';
    if (c.options) {
      var lb0 = document.createElement('label'); lb0.className = 'lb'; lb0.textContent = c.label;
      var seg = document.createElement('div'); seg.className = 'seg';
      var st = { value: c.value, spec: c, box: seg };
      c.options.forEach(function (o) {
        var l = document.createElement('label');
        var r = document.createElement('input'); r.type = 'radio'; r.name = 'seg_' + c.key; r.value = o.v;
        r.checked = (o.v === c.value); r.setAttribute('aria-label', o.t);
        if (r.checked) l.className = 'on';
        r.addEventListener('change', function () {
          st.value = o.v;
          Array.prototype.forEach.call(seg.children, function (x) { x.className = ''; });
          l.className = 'on'; sync();
        });
        var sp = document.createElement('span'); sp.textContent = o.t;
        l.appendChild(r); l.appendChild(sp); seg.appendChild(l);
      });
      d.appendChild(lb0); d.appendChild(seg);
      host.appendChild(d);
      inp[c.key] = { seg: st, spec: c };
      return;
    }
    var top = document.createElement('div'); top.className = 'top';
    var lb = document.createElement('label'); lb.className = 'lb'; lb.textContent = c.label;
    var un = document.createElement('span'); un.className = 'un'; un.textContent = UNIT(c.unit);
    var row = document.createElement('div'); row.className = 'row';
    var r = document.createElement('input'); r.type = 'range';
    r.min = c.min; r.max = c.max; r.step = c.step; r.value = c.value; r.setAttribute('aria-label', c.label);
    var n = document.createElement('input'); n.type = 'number';
    n.min = c.min; n.max = c.max; n.step = c.step; n.value = c.value;
    n.setAttribute('aria-label', c.label + ' قيمة رقمية'); n.inputMode = 'decimal';
    r.addEventListener('input', function () { n.value = r.value; sync(); });
    n.addEventListener('input', function () { if (n.value === '') return; r.value = n.value; sync(); });
    n.addEventListener('blur', function () { var v = Math.min(c.max, Math.max(c.min, +n.value || c.min)); n.value = v; r.value = v; sync(); });
    lb.htmlFor = r.id = 'c_' + c.key;
    row.appendChild(r); row.appendChild(n);
    top.appendChild(lb); top.appendChild(un);
    d.appendChild(top); d.appendChild(row);
    host.appendChild(d);
    inp[c.key] = { range: r, number: n, spec: c, el: d };
  });

  /* ---------- time / play ---------- */
  var tKey = S.time ? S.time.key : null;
  var playBtn = null;
  if (tKey) {
    var pr = document.createElement('div'); pr.className = 'playrow';
    playBtn = document.createElement('button');
    playBtn.type = 'button';
    var PL = S.time.playLabel || 'تشغيل';
    playBtn.textContent = RM.matches ? 'خطوة واحدة' : PL;
    playBtn.addEventListener('click', function () {
      var spec = inp[tKey].spec;
      if (RM.matches) { step(+spec.step * 4); return; }
      playing = !playing;
      playBtn.textContent = playing ? 'إيقاف' : PL;
      if (playing) { lastTs = 0; raf = requestAnimationFrame(tick); }
    });
    var rst = document.createElement('button'); rst.type = 'button'; rst.className = 'ghost'; rst.textContent = S.time.resetLabel || 'إعادة';
    rst.addEventListener('click', function () { setVal(tKey, inp[tKey].spec.min); });
    pr.appendChild(playBtn); pr.appendChild(rst);
    var note = document.createElement('span'); note.className = 'un';
    note.textContent = RM.matches ? 'الحركة التلقائية معطّلة' : '';
    pr.appendChild(note);
    host.appendChild(pr);
  }
  function setVal(k, v) {
    var spec = inp[k].spec;
    if (inp[k].seg) {
      inp[k].seg.value = v;
      var segEl = inp[k].seg.box.querySelectorAll('label');
      for (var i = 0; i < segEl.length; i++) {
        var r = segEl[i].querySelector('input');
        var on = (r && r.value === v);
        if (r) r.checked = on;
        segEl[i].className = on ? 'on' : '';
      }
      sync(); return;
    }
    v = Math.min(spec.max, Math.max(spec.min, v));
    inp[k].range.value = v; inp[k].number.value = (+v).toFixed(DEC(spec.step)).replace(/0+$/, '').replace(/\.$/, '') || v;
    inp[k].number.value = v; sync();
  }
  function step(dv) { setVal(tKey, (+inp[tKey].range.value) + dv); }

  var LIMIT_BASE = (function(){ var el=document.getElementById('limitCard'); return el? el.innerHTML : ''; })();

  function DEC(st){ var d=Math.ceil(-Math.log10(st||0.01))+1; return Math.max(2,Math.min(7,d)); }

  /* ---------- readouts ---------- */
  var outHost = document.getElementById('out');
  var cells = {};
  S.readouts.forEach(function (o) {
    var row = document.createElement('div'); row.className = 'orr';
    var l = document.createElement('span'); l.className = 'k'; l.textContent = o.label;
    var v = document.createElement('span'); v.className = 'v'; if (!o.text) v.dir = 'ltr';
    row.appendChild(l); row.appendChild(v); outHost.appendChild(row);
    cells[o.key] = { el: v, spec: o };
  });

  /* ---------- fit + draw ---------- */
  function fit() {
    var w = Math.max(300, Math.round(wrap.clientWidth - 10));
    var h = Math.round(Math.min(560, Math.max(200, w * S.aspect)));
    W = w; H = h;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    cv.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function sync() {
    S.controls.forEach(function (c) {
      P[c.key] = inp[c.key].seg ? inp[c.key].seg.value : +inp[c.key].range.value;
    });
    S.controls.forEach(function (c) {
      if (c.showIf && inp[c.key].el) {
        inp[c.key].el.style.display = (P[c.showIf.key] === c.showIf.eq) ? '' : 'none';
      }
    });
    var R;
    try { R = S.compute(P); } catch (e) { R = {}; }
    lastR = R;
    S.readouts.forEach(function (o) {
      var val = R[o.key];
      cells[o.key].el.textContent = o.text ? String(val === undefined ? '' : val)
        : (!isFinite(val) ? '—  (خارج المدى)'
           : fmt(val, o.digits === undefined ? 2 : o.digits) + (o.suffix ? ' ' + o.suffix : ''));
    });
    var lc = document.getElementById('limitCard');
    if (lc) {
      var lmsg = null;
      try { lmsg = S.limitCheck ? S.limitCheck(P, R) : null; } catch (e) { lmsg = null; }
      if (lmsg) { lc.className = 'limit on'; lc.innerHTML = '<span>خارج نطاق النموذج:</span> ' + lmsg; }
      else { lc.className = 'limit'; lc.innerHTML = LIMIT_BASE; }
    }
    S.draw(ctx, W, H, P, R, perfNow());
  }

  function perfNow() { return (window.performance && performance.now()) || Date.now(); }

  function tick(ts) {
    if (!playing) return;
    if (!lastTs) lastTs = ts;
    var dt = Math.min(0.06, (ts - lastTs) / 1000); lastTs = ts;
    var spec = inp[tKey].spec;
    var v = (+inp[tKey].range.value) + dt * S.time.rate;
    if (v >= spec.max) { v = spec.max; playing = false; playBtn.textContent = (S.time.playLabel || 'تشغيل'); }
    inp[tKey].range.value = v; inp[tKey].number.value = (+v).toFixed(3); sync();
    if (playing) raf = requestAnimationFrame(tick);
  }

  var ro = new ResizeObserver(function () { fit(); sync(); });
  ro.observe(wrap);
  RM.addEventListener && RM.addEventListener('change', function () {
    if (playBtn) playBtn.textContent = RM.matches ? 'خطوة واحدة' : 'تشغيل';
    if (RM.matches) { playing = false; if (playBtn) playBtn.textContent = 'خطوة واحدة'; }
  });

  /* URL overrides: ?Q=2.5&n=0.013 */
  try {
    var q = new URLSearchParams(location.search);
    S.controls.forEach(function (c) {
      if (c.options) return;
      if (q.has(c.key)) {
        var v = Math.min(c.max, Math.max(c.min, parseFloat(q.get(c.key))));
        if (isFinite(v)) { inp[c.key].range.value = v; inp[c.key].number.value = v; }
      }
    });
  } catch (e) {}

  fit(); sync();
  if (S.animated && !RM.matches) {
    var loop = function (ts) { S.draw(ctx, W, H, P, lastR, ts); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
  }

  window.__state = function () { return { P: JSON.parse(JSON.stringify(P)), R: lastR, w: W, h: H }; };
  window.__setP = function (k, v) { setVal(k, v); };
})();

