// ---- layout.js — الكارد بيحضن المحتوى، والمحتوى بيتقاس على المساحة ----
// ملف مشترك لكل السلاسل: بيتحمّل بعد engine.js وقبل سكربت المشهد.
// الفكرة: نقيس المحتوى اللي المشهد بيرسمه فعلًا (من البكسل)، وبعدين نحط الكارد
// حواليه بـpadding، ونكبّر المحتوى لو المساحة أكبر.
const _BB = {};
const PANEL = {x: 80, y: 232, w: 1760, h: 604};   // أقصى مساحة مسموحة للكارت
const LAY = {pad: 60, minW: 480, minH: 240, maxScale: 1.8, splitX: 975};

function measureScene(i) {
  if (_BB[i]) return _BB[i];
  const s = SCENES[i];
  // بنرسم المحتوى على كانفس فاضي (renderFrame بينادي دي قبل darkBg فبتتمسح)
  try { s.draw(1, 0, s.dur || 10); } catch (e) { }
  const d = ctx.getImageData(PANEL.x, PANEL.y, PANEL.w, PANEL.h).data;
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, hasL = false, hasR = false;
  for (let y = 0; y < PANEL.h; y++) {
    for (let x = 0; x < PANEL.w; x++) {
      const k = (y * PANEL.w + x) * 4;
      if (Math.max(d[k], d[k + 1], d[k + 2]) < 120) continue;
      const X = x + PANEL.x, Y = y + PANEL.y;
      if (X < x0) x0 = X; if (Y < y0) y0 = Y;
      if (X > x1) x1 = X; if (Y > y1) y1 = Y;
      if (X < LAY.splitX) hasL = true; else hasR = true;
    }
  }
  const m = x1 < 0
    ? {x0: PANEL.x, y0: PANEL.y, x1: PANEL.x + PANEL.w - 1, y1: PANEL.y + PANEL.h - 1, hasL: false, hasR: false, empty: true}
    : {x0: x0, y0: y0, x1: x1, y1: y1, hasL: hasL, hasR: hasR, empty: false};
  // bbox منفصل لكل عمود (عشان موازنة العمودين)
  const lb = {x0: 1e9, y0: 1e9, x1: -1, y1: -1}, rb = {x0: 1e9, y0: 1e9, x1: -1, y1: -1};
  for (let y = 0; y < PANEL.h; y++) {
    for (let x = 0; x < PANEL.w; x++) {
      const k = (y * PANEL.w + x) * 4;
      if (Math.max(d[k], d[k + 1], d[k + 2]) < 120) continue;
      const X = x + PANEL.x, Y = y + PANEL.y;
      const b = X < LAY.splitX ? lb : rb;
      if (X < b.x0) b.x0 = X; if (Y < b.y0) b.y0 = Y;
      if (X > b.x1) b.x1 = X; if (Y > b.y1) b.y1 = Y;
    }
  }
  m.leftBB = lb; m.rightBB = rb;
  _BB[i] = m;
  return m;
}

function layoutCard(i) {
  const m = measureScene(i);
  const cw = Math.max(1, m.x1 - m.x0 + 1), ch = Math.max(1, m.y1 - m.y0 + 1);
  let w = Math.min(PANEL.w, Math.max(LAY.minW, cw + 2 * LAY.pad));
  let h = Math.min(PANEL.h, Math.max(LAY.minH, ch + 2 * LAY.pad));
  const ccx = (m.x0 + m.x1) / 2, ccy = (m.y0 + m.y1) / 2;
  let x = Math.round(ccx - w / 2), y = Math.round(ccy - h / 2);
  // عمود واحد بس؟ الكارت يتوسّط أفقيًا في الإطار بدل ما يتلزق في ناحية
  if (!(m.hasL && m.hasR)) x = Math.round((PANEL.x + PANEL.w / 2) - w / 2);
  x = Math.max(PANEL.x, Math.min(x, PANEL.x + PANEL.w - w));
  y = Math.max(PANEL.y, Math.min(y, PANEL.y + PANEL.h - h));
  // مقياس واحد للمشهد كله = min(مقياس العمود الشمال, مقياس اليمين)
  const inner = h - 2 * LAY.pad;
  const fitL = m.hasL ? inner / Math.max(1, m.leftBB.y1 - m.leftBB.y0 + 1) : Infinity;
  const fitR = m.hasR ? inner / Math.max(1, m.rightBB.y1 - m.rightBB.y0 + 1) : Infinity;
  let s = Math.min(fitL, fitR, (w - 2 * LAY.pad) / cw);
  s = Math.max(1, Math.min(LAY.maxScale, s));
  return {x: x, y: y, w: w, h: h, s: s, cx: ccx, cy: ccy,
          split: (m.hasL && m.hasR), content: {w: cw, h: ch}};
}

function drawPanel(i, p) {
  const L = layoutCard(i);
  card(L.x, L.y, L.w, L.h, seg(p, 0, 0.24), GOLD);
  if (L.split) {
    ctx.save();
    ctx.globalAlpha = ctx.globalAlpha * seg(p, 0.08, 0.30) * 0.35;
    ctx.beginPath();
    const dx = L.x + L.w / 2;
    ctx.moveTo(dx, L.y + 24);
    ctx.lineTo(dx, L.y + L.h - 24);
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(214,167,86,0.8)'; ctx.stroke();
    ctx.restore();
  }
  return L;
}

let _ROWQ = [], _COLLECT = false;
function _installRowHook() {
  if (typeof window === 'undefined') return;
  if (window.row && !window.row._hooked) {
    const o = window.row;
    const h = function (xr, y, text, color, a, size) {
      if (_COLLECT) { _ROWQ.push([y, 'row', text, color, a, size || 34]); return; }
      return o(xr, y, text, color, a, size);
    };
    h._hooked = true;
    window.row = h;
  }
  if (window.sub && !window.sub._hooked) {
    const o2 = window.sub;
    const h2 = function (xr, y, text, a) {
      if (_COLLECT) { _ROWQ.push([y, 'sub', text, null, a, 26]); return; }
      return o2(xr, y, text, a);
    };
    h2._hooked = true;
    window.sub = h2;
  }
}

function _drawRowsJustified(L, xr) {
  const n = _ROWQ.length;
  if (!n) return;
  const q = _ROWQ.slice().sort((a, b) => a[0] - b[0]);
  const top = L.y + LAY.pad, avail = L.h - 2 * LAY.pad;
  const step = n > 1 ? avail / (n - 1) : 0;
  for (let i = 0; i < n; i++) {
    const [y0, kind, text, color, a, size] = q[i];
    const y = n > 1 ? top + i * step : top + avail / 2;
    if (kind === 'sub') sub(xr, Math.round(y), text, a);
    else row(xr, Math.round(y), text, color, a, size);
  }
  _ROWQ = [];
}

function _halfDraw(s, p, t, dur, box, bb, L) {
  const cw = Math.max(1, bb.x1 - bb.x0 + 1), ch = Math.max(1, bb.y1 - bb.y0 + 1);
  let sc = Math.min((L.h - 2 * LAY.pad) / ch, (box.x1 - box.x0 - 24) / cw);
  sc = Math.max(0.8, Math.min(2.2, sc));
  ctx.save();
  ctx.beginPath(); ctx.rect(box.x0, L.y + 6, box.x1 - box.x0, L.h - 12); ctx.clip();
  ctx.translate((box.x0 + box.x1) / 2 - sc * (bb.x0 + bb.x1) / 2,
                (L.y + L.h / 2) - sc * (bb.y0 + bb.y1) / 2);
  ctx.scale(sc, sc);
  s.draw(p, t, dur);
  ctx.restore();
  return sc;
}

function drawSceneInPanel(s, i, p, t, dur) {
  if (s.statement) { s.draw(p, t, dur); return null; }
  const L = drawPanel(i, p);
  const m = _BB[i];
  if (!L.split) {
    _installRowHook();
    _ROWQ = []; _COLLECT = true;
    ctx.save();
    ctx.translate(L.x + L.w / 2 - L.s * L.cx, L.y + L.h / 2 - L.s * L.cy);
    ctx.scale(L.s, L.s);
    s.draw(p, t, dur);
    ctx.restore();
    _COLLECT = false;
    _drawRowsJustified(L, L.x + L.w - LAY.pad);
    return L;
  }
  // عمودين: مقياس واحد للاتنين، والسطور بتتوزّع على ارتفاع الكارد
  _installRowHook();
  _ROWQ = []; _COLLECT = true;
  ctx.save();
  ctx.translate(L.x + L.w / 2 - L.s * L.cx, L.y + L.h / 2 - L.s * L.cy);
  ctx.scale(L.s, L.s);
  s.draw(p, t, dur);
  ctx.restore();
  _COLLECT = false;
  _drawRowsJustified(L, L.x + L.w - LAY.pad);
  return L;
}
