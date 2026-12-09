// ---- layout.js — الكارد بيحضن المحتوى، والفاصل بيتقرر من فراغ حقيقي ----
// ملف مشترك لكل السلاسل: بيتحمّل بعد engine.js وقبل سكربت المشهد.
const _BB = {};
const PANEL = {x: 80, y: 232, w: 1760, h: 604};
const LAY = {pad: 60, minW: 480, minH: 240, maxScale: 1.8, splitX: 975, gapMin: 40};

let _ROWQ = [], _COLLECT = false, _QI = -1;
// NOFIG (facdec2): مفيش رسمات في الدفعة دي — الأشكال بتتشال، والتسميات بتتحول قايمة في عمود النص
const _NOFIG = true;
let _LBLQ = [], _TXQ = [];
// TXGATE: جوه مشهد، النص المسموح هو نص الصفوف بس — أي نص بإحداثي حر بيتشال من الرسم
let _INSCENE = false, _ALLOWTX = false;
function _installTxGate() {
  if (typeof ctx === 'undefined' || !ctx || !ctx.fillText || ctx.fillText._gated) return;
  const _FT = ctx.fillText.bind(ctx);
  const g = function (t, x, y) { if (_INSCENE && !_ALLOWTX) return; return _FT(t, x, y); };
  g._gated = true;
  ctx.fillText = g;
}
let _PREP = false, _PREPPING = false;
let _MEASURING = false;
let _SHAPES = 0;

function _installHooks() {
  if (typeof window === 'undefined') return;
  _installTxGate();
  if (window.row && !window.row._hooked) {
    const o = window.row;
    const h = function (xr, y, text, color, a, size, minX) {
      if (_COLLECT) {
        _ROWQ.push([y, 'row', text, color, a, size || 34, _QI]);
        if (!_MEASURING) return;      // اتسجّل — _drawRowsJustified هيرسمه مرة واحدة
      }
      _ALLOWTX = true;
      try { return o(xr, y, text, color, a, size, minX); } finally { _ALLOWTX = false; }
    };
    h._hooked = true; window.row = h;
  }
  const SH = ['box','bar','rectFill','rrect','roundRect','arw','arrow','line2','dash','divider','poly','curve','grid','axes','dots','circle','cir','ellipse','polygon','path','paper','chip','stamp','rule','sline','arc','srect','strokeRect','line'];
  for (const nm of SH) {
    const f = window[nm];
    if (typeof f !== 'function' || f._hooked) continue;
    const w = function () { if (_MEASURING) _SHAPES++; if (_NOFIG && _INSCENE) return; return f.apply(this, arguments); };
    w._hooked = true; window[nm] = w;
  }
  if (window.lbl && !window.lbl._hooked) {
    const o3 = window.lbl;
    const h3 = function (t, x, y, color, size, a, align) {
      if (_COLLECT) { _LBLQ.push(String(t == null ? '' : t)); return; }
      return o3.apply(this, arguments);
    };
    h3._hooked = true; window.lbl = h3;
  }
  for (const nm of ['txt', 'num']) {
    const o4 = window[nm];
    if (typeof o4 !== 'function' || o4._hooked2) continue;
    const h4 = function (c2, s2, x, y, o2) {
      if (_COLLECT) { _TXQ.push({ t: String(s2 == null ? '' : s2), x: x, y: y }); return; }
      return o4.apply(this, arguments);
    };
    h4._hooked2 = true; window[nm] = h4;
  }
  if (window.sub && !window.sub._hooked) {
    const o2 = window.sub;
    const h2 = function (xr, y, text, a, minX) {
      if (_COLLECT) {
        _ROWQ.push([y, 'sub', text, null, a, 26, _QI]);
        if (!_MEASURING) return;
      }
      _ALLOWTX = true;
      try { return o2(xr, y, text, a, minX); } finally { _ALLOWTX = false; }
    };
    h2._hooked = true; window.sub = h2;
  }
}

function _ink(x) { return false; }
function _norm(t) { return String(t == null ? '' : t).replace(/[\u2066\u2069]/g, '').replace(/\s+/g, ' ').trim(); }

function _prepareAll() {
  if (_PREP || _PREPPING) return;
  _PREPPING = true;
  for (let i = 0; i < SCENES.length; i++) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 1920, 1080);
    measureScene(i);
  }
  // ممنوع تصريحين ورا بعض: أقصى تصريح كل ٣ مشاهد
  for (let i = 0; i < SCENES.length; i++) {
    const m = _BB[i]; if (!m || !m.statement) continue;
    if ((i > 0 && _BB[i-1].statement) || (i > 1 && _BB[i-2].statement)) m.statement = false;
  }
  _PREPPING = false; _PREP = true;
}

let _MB = null;
function markBB(x, y, w, h) {
  if (x == null) return;
  const b = {x0: x, y0: y, x1: x + (w || 0), y1: y + (h || 0)};
  if (!_MB) { _MB = b; return; }
  _MB.x0 = Math.min(_MB.x0, b.x0); _MB.y0 = Math.min(_MB.y0, b.y0);
  _MB.x1 = Math.max(_MB.x1, b.x1); _MB.y1 = Math.max(_MB.y1, b.y1);
}

// FREE_PASS: نص الرسمة اللي بيتحط بإحداثيات حرة (ومش بيعدي على row/sub) بيتجمّع هنا
function _freeLines(i) {
  const s = SCENES[i];
  const rec = [];
  const of = ctx.fillText;
  ctx.fillText = function (t, x, y) { rec.push({ t: String(t), x: x, y: y }); };
  const prevC = _COLLECT, prevM = _MEASURING, prevQ = _ROWQ, prevL = _LBLQ, prevT = _TXQ;
  _COLLECT = true; _MEASURING = false; _ROWQ = []; _LBLQ = []; _TXQ = [];
  try { ctx.setTransform(1, 0, 0, 1, 0, 0); s.draw(1, 0, s.dur || 10); } catch (e) { }
  ctx.fillText = of;
  _COLLECT = prevC; _MEASURING = prevM; _ROWQ = prevQ; _LBLQ = prevL; _TXQ = prevT;
  const g = {}, out = [];
  for (const e of rec) { const k = Math.round(e.y / 8) * 8; (g[k] || (g[k] = [])).push(e); }
  Object.keys(g).map(Number).sort((a, b) => a - b).forEach(k => {
    const line = g[k].sort((a, b) => b.x - a.x).map(e => e.t).filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
    if (line) out.push(line);
  });
  return out;
}

function measureScene(i) {
  if (!_PREP && !_PREPPING) _prepareAll();
  if (_BB[i]) return _BB[i];
  const s = SCENES[i];
  _installHooks();
  _ROWQ = []; _LBLQ = []; _TXQ = []; _COLLECT = true; _MB = null; _MEASURING = true; _SHAPES = 0;   // قياس: نسجّل ونرسم
  try { s.draw(1, 0, s.dur || 10); } catch (e) { }
  _COLLECT = false; _MEASURING = false;
  const _MBM = _MB ? {x0: _MB.x0, y0: _MB.y0, x1: _MB.x1, y1: _MB.y1} : null;   // MB_COPY: نسخة ثابتة، مش المرجع الحي
  _MB = null;
  const rowCount = _ROWQ.filter(r => r[1] === 'row').length;
  const rowTexts = _ROWQ.filter(r => r[1] === 'row').map(r => String(r[2] || ''));
  // FREE_TEXT: نص الرسمة اللي كان بيتحط بإحداثيات حرة بيتجمّع سطور (y واحد = سطر، ترتيب من اليمين)
  const freeL = [];
  { const g = {};
    for (const e of _TXQ) { const k = Math.round(e.y / 8) * 8; (g[k] || (g[k] = [])).push(e); }
    Object.keys(g).map(Number).sort((a, b) => a - b).forEach(k => {
      const line = g[k].sort((a, b) => b.x - a.x).map(e => e.t).filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
      if (line) freeL.push(line);
    }); }
  let freeP = [];
  try { freeP = _freeLines(i); } catch (e) { freeP = []; }
  const labels = _LBLQ.filter(t => String(t).trim()).map(t => String(t).trim()).concat(freeL).concat(freeP);
  _ROWQ = []; _LBLQ = []; _TXQ = [];

  const d = ctx.getImageData(PANEL.x, PANEL.y, PANEL.w, PANEL.h).data;
  const colInk = new Uint8Array(PANEL.w);
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, hasL = false, hasR = false;
  for (let y = 0; y < PANEL.h; y++) {
    for (let x = 0; x < PANEL.w; x++) {
      const k = (y * PANEL.w + x) * 4;
      if (Math.max(d[k], d[k + 1], d[k + 2]) < 120) continue;
      colInk[x] = 1;
      const X = x + PANEL.x, Y = y + PANEL.y;
      if (X < x0) x0 = X; if (Y < y0) y0 = Y;
      if (X > x1) x1 = X; if (Y > y1) y1 = Y;
      if (X < LAY.splitX) hasL = true; else hasR = true;
    }
  }
  if (_MBM) {   // حدود الأشكال المسجّلة (drawlib) — القياس بالبكسل لوحده بيضيّع الخطوط الرفيعة
    if (_MBM.x0 < x0) x0 = _MBM.x0; if (_MBM.y0 < y0) y0 = _MBM.y0;
    if (_MBM.x1 > x1) x1 = _MBM.x1; if (_MBM.y1 > y1) y1 = _MBM.y1;
    if (_MBM.x0 < LAY.splitX) hasL = true;
    if (_MBM.x1 >= LAY.splitX) hasR = true;
  }
  // فجوة حقيقية: أطول مقطع فاضي بيغطي منطقة الفاصل
  const sx = LAY.splitX - PANEL.x;
  let gapL = -1, gapR = -1, runStart = -1;
  for (let x = 0; x <= PANEL.w; x++) {
    const empty = x < PANEL.w ? !colInk[x] : false;
    if (empty && runStart < 0) runStart = x;
    if ((!empty || x === PANEL.w) && runStart >= 0) {
      const end = x - 1;
      if (runStart <= sx && end >= sx - 20 && (end - runStart + 1) >= LAY.gapMin) {
        gapL = runStart; gapR = end;
      }
      runStart = -1;
    }
  }
  // CLR_AFTER_MEASURE: مسح الكانفس بعد القياس — الرسم بيحصل تاني في drawSceneInPanel
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, 1920, 1080);
  const empty = x1 < 0;
  const m = empty
    ? {x0: PANEL.x, y0: PANEL.y, x1: PANEL.x + PANEL.w - 1, y1: PANEL.y + PANEL.h - 1,
       hasL: false, hasR: false, gap: false, gapX: LAY.splitX, rows: rowCount, mb: null, shapes: 0}
    : {x0: x0, y0: y0, x1: x1, y1: y1, hasL: hasL, hasR: hasR,
       gap: gapL >= 0, gapX: gapL >= 0 ? Math.round((gapL + gapR) / 2) + PANEL.x : LAY.splitX,
       rows: rowCount, mb: _MBM, shapes: _SHAPES};
  // تصريح: مفيش فجوة (عمود واحد) وسطرين أو أقل
  // تصريح: مفيش فجوة + ≤٢ سطر + المنطوق ≤٦ ثانية (القرار من الصوت مش من الشاشة)
  const dur = (typeof SCENES[i].dur === 'number') ? SCENES[i].dur : 99;
  m.statement = (!m.gap && m.rows <= 2 && !empty && dur <= 6);
  m.rowTexts = rowTexts; m.labels = labels;
  _BB[i] = m;
  return m;
}

// NEARDUP (2026-12-09): البند بيتشال بس لو نصه قريب المعنى من نص الكارت أو من بند قبله.
// القاعدة: ≥٣ كلمات معنى، و≥٦٠٪ منها موجودة. المطابقة الحرفية وحدها كانت بتسيب المعاد صياغته.
const _NDSTOP = {'في':1,'من':1,'على':1,'الى':1,'إلى':1,'ال':1,'و':1,'عن':1,'مع':1,'او':1,'أو':1,'اللي':1,'ده':1,'دي':1,'مش':1,'بس':1,'هي':1,'هو':1,'كان':1};
function _ndWords(s){ return String(s||'').split(/[^\w\u0600-\u06FF]+/).filter(w => w && w.length > 1 && !_NDSTOP[w]).map(w => (w.length > 3 ? w.replace(/^[\u0648\u0627\u0644]+/, '') : w)).filter(w => w && w.length > 1 && !_NDSTOP[w]); }
function _nearDup(t, other){
  const w = _ndWords(t);
  if (w.length < 3) return false;
  const rw = new Set(_ndWords(other));
  return w.filter(x => rw.has(x)).length / w.length >= 0.6;
}

function layoutCard(i) {
  const m = measureScene(i);
  if (typeof window !== 'undefined') { (window.__M || (window.__M = []))[i] = m; }
  const cw = Math.max(1, m.x1 - m.x0 + 1), ch = Math.max(1, m.y1 - m.y0 + 1);
  let w = Math.min(PANEL.w, Math.max(LAY.minW, cw + 2 * LAY.pad));
  let h = Math.min(PANEL.h, Math.max(LAY.minH, ch + 2 * LAY.pad));
  const ccx = (m.x0 + m.x1) / 2, ccy = (m.y0 + m.y1) / 2;
  let x = Math.round(ccx - w / 2), y = Math.round(ccy - h / 2);
  if (!m.gap) x = Math.round((PANEL.x + PANEL.w / 2) - w / 2);
  x = Math.max(PANEL.x, Math.min(x, PANEL.x + PANEL.w - w));
  y = Math.max(PANEL.y, Math.min(y, PANEL.y + PANEL.h - h));
  // HUG (facdec2): الكارت يحضن النص — اللفّ والقياس قبل رسم الكارت، والتسميات قايمة في عمود النص
  let para = null;
  if (!m.statement) {
    w = PANEL.w; x = PANEL.x; h = PANEL.h; y = PANEL.y;
    const tx = (m.rowTexts || []);
    const avg = tx.length ? tx.reduce((a, t) => a + t.length, 0) / tx.length : 0;
    const isW = ls => ls.length > 1 && ls[ls.length - 1].split(/\s+/).filter(Boolean).length === 1;
    const fixW = ls => { if (!isW(ls)) return ls;
      const a = ls[ls.length - 2].split(/\s+/).filter(Boolean);
      if (a.length <= 2) return ls;
      ls[ls.length - 2] = a.slice(0, -1).join(' ');
      ls[ls.length - 1] = a[a.length - 1] + ' ' + ls[ls.length - 1];
      return ls; };
    const wrapAt = (txt, sz, mw) => { const ls = []; let cur = '';
      for (const wd of txt.split(/\s+/).filter(Boolean)) {
        const t = cur ? cur + ' ' + wd : wd;
        if (measure(ctx, t, sz, 700, AR) > mw && cur) { ls.push(cur); cur = wd; } else cur = t; }
      if (cur) ls.push(cur); return ls; };
    let lines = [], sz2 = 0, joined = '';
    if (!m.statement && tx.length >= 2 && avg >= 25) {
      joined = tx.join(' ').replace(/\s+/g, ' ').trim();
      const innerW = Math.round((PANEL.w - 2 * LAY.pad) * 0.94);
      for (const sz of [34, 32, 30, 28, 26]) {
        const ls = fixW(wrapAt(joined, sz, innerW));
        if (ls.length <= 3 && !isW(ls)) { lines = ls; sz2 = sz; break; }
      }
      if (!lines.length) { sz2 = 26; lines = wrapAt(joined, 26, innerW); }
    } else if (tx.length) {
      sz2 = 34; lines = tx.map(t => String(t).trim()).filter(Boolean);
      const lastW = lines.length ? lines[lines.length - 1].split(/\s+/).filter(Boolean).length : 0;
      if (lines.length > 1 && lastW === 1) {
        const merged = lines[lines.length - 2] + ' ' + lines[lines.length - 1];
        const l2 = fixW(wrapAt(merged, sz2, Math.round((PANEL.w - 2 * LAY.pad) * 0.94)));
        if (l2.length <= 2) lines = lines.slice(0, -2).concat(l2);
      }
    }
    const norm = _norm;
    const rowAll = norm(tx.join(' ')), jn = norm(joined);
    let labs = (m.labels || []).map(norm).filter(t => t.length > 0 && !jn.includes(t) && !rowAll.includes(t));
    { const seen = {}; labs = labs.filter(t => (seen[t] ? false : (seen[t] = 1))); }
    // NEARDUP: البند المكرر (قريب المعنى من نص الكارت أو من بند قبله) بيتشال، والباقي بيفضل.
    // مشهد من غير rows مابيتلمسش — بنوده هي المحتوى الوحيد.
    if ((m.rows || 0) > 0) {
      const keep = [];
      for (const t of labs) {
        if (_nearDup(t, rowAll) || _nearDup(t, keep.join(' '))) continue;
        keep.push(t);
      }
      labs = keep;
    }
    let labSz = Math.min(sz2 || 30, 30);
    let step = 46;
    let nP = lines.length, nL = labs.length;
    const capH = PANEL.h - 2 * LAY.pad - 28;
    for (const c of [[46, 30], [42, 28], [38, 26], [34, 24], [30, 22]]) {
      step = c[0]; labSz = Math.min(c[1], sz2 || 30);
      nL = labs.length;
      let bh = (nP > 1 ? (nP - 1) * step : 0) + (nP && nL ? 46 : 0) + (nL > 1 ? (nL - 1) * step : 0);
      while (bh > capH && nL > 0) { nL--; labs = labs.slice(0, nL); m.cut = (m.cut || 0) + 1;
        bh = (nP > 1 ? (nP - 1) * step : 0) + (nP && nL ? 46 : 0) + (nL > 1 ? (nL - 1) * step : 0); }
      if (bh <= capH) break;
    }
    nL = labs.length;
    if (nP || nL) {
      const blockH = (nP > 1 ? (nP - 1) * step : 0) + (nP && nL ? 46 : 0) + (nL > 1 ? (nL - 1) * step : 0);
      let mw = nP ? Math.max.apply(null, lines.map(t => measure(ctx, t, sz2, 700, AR))) : 0;
      if (nL) mw = Math.max(mw, Math.max.apply(null, labs.map(t => measure(ctx, '• ' + t, labSz, 700, AR))));
      const PAD2 = 44;   // HUG_PAD: هامش أضيق للكارت المحضون — نسبة استخدام العرض فوق ٧٠٪
      w = Math.min(PANEL.w, Math.ceil(mw) + 2 * PAD2 + 44);   // +44: عزل الأرقام في txt بيوسّع النص شوية
      // MINW3: ٣ سطور أو أكتر → الكارت ياخد عرض أدنى عشان ما يبانش جزيرة صغيرة.
      // سطر أو اتنين بيفضلوا محضونين على قدهم.
      const nLines = nP + nL;
      if (nLines >= 3) w = Math.min(PANEL.w, Math.max(w, 800));
      x = Math.round((PANEL.x + PANEL.w / 2) - w / 2);
      h = Math.min(PANEL.h, Math.max(LAY.minH, blockH + 2 * LAY.pad + 28));
      y = Math.round((PANEL.y + PANEL.h / 2) - h / 2);
      para = {sz: sz2, lines: lines, labs: labs, labSz: labSz, step: step, blockH: blockH, pad: PAD2};
    }
  }
  const inner = h - 2 * LAY.pad;
  // مقياس واحد للمشهد كله: أصغر مقياس بين العمودين + سقف العرض
  let fit = (w - 2 * LAY.pad) / cw;
  if (m.gap) fit = Math.min(fit, inner / Math.max(1, ch));
  let s = Math.max(1, Math.min(LAY.maxScale, fit));
  return {x: x, y: y, w: w, h: h, s: s, cx: ccx, cy: ccy, gap: m.gap, hasL: m.hasL,
          hasShape: !!m.mb,
          hasDraw: (m.shapes || 0) > 0,
          hasShapeL: !!(m.mb && m.mb.x0 < LAY.splitX),
          gapX: m.gapX, rows: m.rows, statement: m.statement, para: para};
}

function drawPanel(i, p) {
  const L = layoutCard(i);
  if (L.statement) return L;
  card(L.x, L.y, L.w, L.h, seg(p, 0, 0.24), GOLD);
  return L;
}

function _drawDivider(L, gapX, p) {
  ctx.save();
  ctx.globalAlpha = ctx.globalAlpha * seg(p, 0.08, 0.30) * 0.35;
  ctx.beginPath();
  ctx.moveTo(gapX, L.y + 24); ctx.lineTo(gapX, L.y + L.h - 24);
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(214,167,86,0.8)'; ctx.stroke();
  ctx.restore();
}

// SPLIT_SENTENCE: القسمة بين العمودين عند نهاية جملة (ثم فاصلة)، مش في نص عبارة.
// الصفوف القصيرة (قوايم/تسميات) بتفضل على القسمة القديمة k=ceil(n/2).
function _splitIndex(q) {
  const n = q.length, half = Math.ceil(n / 2);
  const txts = q.map(r => String(r[2] || '').replace(/[\u2066\u2069\u200e\u200f]/g, '').trim());
  // SPLIT_PARA (الافتراضي): عمودين بس لو كل صف مش أخير بينتهي بعلامة نهاية.
  // صف واحد مقطوع في نص الجملة = فقرة ملفوفة، فالنص عمود واحد بعرض الكارت ومفيش فاصل.
  const mode = (typeof window !== 'undefined' && window.__SPLITMODE) || 'para';
  if (mode === 'para') {
    const END = /[.!?\u061f\u2026:;\u061b][\)\]\u00bb"']*$/;
    for (let i = 0; i < n - 1; i++) {
      if (q[i][1] !== 'row') return 0;
      if (!END.test(txts[i])) return 0;
    }
    return half;
  }
  const body = txts.slice(0, -1);
  const avg = body.length ? body.reduce((a, t) => a + t.length, 0) / body.length : 0;
  const T = (typeof window !== 'undefined' && window.__SPLITMIN) || 30;
  if (avg < T) return half;                   // مش فقرة ملفوفة
  const pick = (re) => {
    let best = -1;
    for (let k = 1; k < n; k++) {
      if (q[k - 1][1] !== 'row' || q[k][1] !== 'row') continue;
      if (!re.test(txts[k - 1])) continue;
      if (Math.max(k, n - k) > half + 1) continue;     // مش متوازن قوي
      if (best < 0 || Math.abs(k - n / 2) < Math.abs(best - n / 2)) best = k;
    }
    return best;
  };
  const a = pick(/[.!?\u061f\u2026][\)\]\u00bb"']*$/);
  if (a > 0) return a;
  const b = pick(/[\u060c,;\u061b:][\)\]\u00bb"']*$/);
  if (b > 0) return b;
  return 0;                                    // عمود واحد
}

function _drawRowsJustified(L, xr) {
  if (typeof window !== 'undefined') window.__oneCol = false;
  if (L.para) {
    const rr = _ROWQ.filter(r => r[6] === _QI && r[1] === 'row');
    const pd = (L.para && L.para.pad) || LAY.pad;
    const xr2 = L.x + L.w - pd, minX = L.x + pd;
    const al = rr.length ? Math.max.apply(null, rr.map(r => r[4] || 1)) : 1;
    const col = rr.length ? rr[0][3] : null;
    const P = L.para, nP = P.lines.length, nL = P.labs.length;
    let y = L.y + (L.h - P.blockH) / 2;
    P.lines.forEach((ln, k) => row(xr2, Math.round(y + k * P.step), ln, col, al, P.sz, minX));
    if (nP && nL) y += (nP - 1) * P.step + 46;
    // HANGIND: النقطة على محور ثابت يمين الكارت، والنص بعدها على محور تاني —
    // مش «• » جوّه النص (ساعتها كل نقطة بتقعد على محور حسب طول سطرها).
    const bgap = Math.round(measure(ctx, '•  ', P.labSz, 700, AR));
    P.labs.forEach((t, k) => {
      const yy = Math.round(y + k * P.step);
      txt(ctx, '•', xr2, yy, {size: P.labSz, weight: 700, family: AR, color: col || WH, align: 'right', alpha: al});
      row(xr2 - bgap, yy, t, col, al, P.labSz, minX);
    });
    _ROWQ = [];
    if (typeof window !== 'undefined') {
      window.__oneCol = true;
      (window.__CARDTXT || (window.__CARDTXT = []))[_QI] = _norm(P.lines.join(' ') + ' ' + P.labs.join(' '));
    }
    return {twoCol: false, gapX: Math.round(L.x + L.w / 2)};
  }
  const n = _ROWQ.filter(r => r[6] === _QI).length;
  if (!n) return {twoCol: false};
  const q = _ROWQ.filter(r => r[6] === _QI).sort((a, b) => a[0] - b[0]);
  const top = L.y + LAY.pad, avail = L.h - 2 * LAY.pad - 40;
  const gapX = ((n > 2) && !L.hasShape) ? Math.round(L.x + L.w / 2)
    : (L.gap ? L.gapX : Math.round(L.x + L.w / 2));
  // ROWS_TIGHT: مسافة ثابتة بين الصفوف، والمجموعة متوسّطة رأسيًا كوحدة واحدة
  // COLBOUND: كل عمود بياخد حده الشمال صريح من اللّاي أوت — مفيش تخمين من xr
  const paint = (arr, xr2, minX) => {
    const m = arr.length;
    const sz = Math.max(34, ...arr.map(r => r[5] || 34));
    // ROWS_FIT: لحد ٤ صفوف الخطوة زي ما هي؛ فوق كده بنضغط المسافة عشان الكارت يستحمل النص كامل
    const base = Math.round(Math.max(104, sz * 2.2));
    const step = m <= 4 ? base : Math.round(Math.min(base, Math.max(64, avail / Math.max(1, m - 1))));
    const y0 = L.y + (L.h - (m - 1) * step) / 2;
    for (let i = 0; i < m; i++) {
      const [yy, kind, text, color, a, size] = arr[i];
      const y = y0 + i * step;
      if (kind === 'sub') sub(xr2, Math.round(y), text, a, minX);
      else row(xr2, Math.round(y), text, color, a, size, minX);
    }
  };
  // ONECOL_FULL: العمود الواحد بياخد عرض الكارت كامل — الفقرة بتتعاد لفّتها على العرض الكامل
  // (الصفوف اللي جاية من المولّد سطور ملفوفة من نفس الجملة، فجمعها وإعادة لفّها بيرجّع فقرة طبيعية)
  const oneColFull = (arr) => {
    const rows = arr.filter(r => r[1] === 'row');
    const subs = arr.filter(r => r[1] === 'sub');
    const texts = rows.map(r => String(r[2] || ''));
    const avg = texts.length ? texts.reduce((a, t) => a + t.length, 0) / texts.length : 0;
    const xr = L.x + L.w - LAY.pad, minX = L.x + LAY.pad;
    if (texts.length < 2 || avg < 25) { paint(arr, xr, minX); return; }
    const joined = texts.join(' ').replace(/\s+/g, ' ').trim();
    const sz = Math.max(34, ...rows.map(r => r[5] || 34));
    const maxW = Math.max(240, xr - minX - 10);
    const wpx = measure(ctx, joined, sz, 700, AR);
    const lines = Math.max(1, Math.ceil(wpx / maxW));
    const y0 = L.y + (L.h - (lines - 1) * 46) / 2;
    const al = Math.max(...rows.map(r => r[4] || 1));
    row(xr, Math.round(y0), joined, rows[0][3], al, sz, minX);
    subs.forEach(sp => sub(xr, Math.round(y0 + lines * 46 + 6), sp[2], sp[4], minX));
  };
  // ROWS_TWOCOL: أكتر من صفين ومفيش عنصر شمال ولا شكل → نصهم يمين ونصهم شمال والفاصل بينهم
  const twoCol = (n > 2) && !L.hasShapeL && !L.hasDraw && !L.hasL;   // hasL: حبر شمال مقاس بالبكسل (تسميات رسم)
  if (twoCol) {
    // الكارت ياخد اللوحة كلها: العمود الشمال لازم يبقى جوه بادينج الكارت مش على حده
    L.x = PANEL.x; L.w = PANEL.w;
    const k = _splitIndex(q);
    if (k <= 0 || k >= n) {
      // SPLIT_SENTENCE: فقرة جملة واحدة من غير حد وسطي مناسب → عمود واحد على عرض اللوحة، مفيش فاصل
      oneColFull(q);
      if (typeof window !== 'undefined') { window.__oneCol = true; window.__split = {n: n, k: 0, twoCol: false}; }
      _ROWQ = [];
      return {twoCol: false, gapX: gapX};
    }
    paint(q.slice(0, k), L.x + L.w - LAY.pad, LAY.splitX + 10);
    paint(q.slice(k), gapX - LAY.pad, L.x + 10);
    if (typeof window !== 'undefined') window.__split = {n: n, k: k, twoCol: true,
      lastRight: String(q[k - 1][2] || ''), firstLeft: String(q[k][2] || '')};
  } else if (L.hasDraw && !L.hasShapeL) {
    // الصفوف كلها في عمود واحد وشكل في اليمين → الصفوف تتوسّع على عرض اللوحة
    paint(q, gapX - LAY.pad, L.x + LAY.pad);
  } else {
    paint(q, xr, L.hasShapeL ? (xr > LAY.splitX ? LAY.splitX + 10 : L.x + LAY.pad) : L.x + LAY.pad);
  }
  _ROWQ = [];
  // ONECOL_FLAG: الفحص ٨ بيسأل «القالب بيقول عمودين؟» — العلم ده هو الجواب لكل مشهد
  if (typeof window !== 'undefined') window.__oneCol = !twoCol;
  return {twoCol: twoCol, gapX: gapX};
}

function _drawStatement(s, p, t, dur) {
  _ROWQ = []; _COLLECT = true;
  try { s.draw(p, t, dur); } catch (e) { }
  _COLLECT = false;
  const rows = _ROWQ.filter(r => r[1] === 'row').sort((a, b) => a[0] - b[0]);
  const subs = _ROWQ.filter(r => r[1] === 'sub').sort((a, b) => a[0] - b[0]);
  _ROWQ = [];
  const longest = Math.max(0, ...rows.map(r => String(r[2]).length));
  const size = longest <= 34 ? 68 : (longest <= 48 ? 58 : 50);
  const ys = rows.length === 2 ? [440, 620] : [520];
  rows.forEach((r, i) => txt(ctx, r[2], 960, ys[i] || 520,
    {size: size, weight: 700, family: AR, color: r[3] || WH, align: 'center', alpha: r[4]}));
  subs.forEach(r => txt(ctx, r[2], 960, 780,
    {size: 36, weight: 600, family: ARB, color: SOFT, align: 'center', alpha: r[4]}));
}

function drawSceneInPanel(s, i, p, t, dur) {
  const L = drawPanel(i, p);
  if (typeof window !== 'undefined') { (window.__LAY || (window.__LAY = []))[i] = L; }
  if (L.statement) { _drawStatement(s, p, t, dur); return L; }
  _ROWQ = []; _COLLECT = true; _QI = i;
  try {
    ctx.save();
    ctx.translate(L.x + L.w / 2 - L.s * L.cx, L.y + L.h / 2 - L.s * L.cy);
    ctx.scale(L.s, L.s);
    _INSCENE = true;
    s.draw(p, t, dur);
    _INSCENE = false;
    ctx.restore();
  } finally {
    _COLLECT = false; _INSCENE = false;
  }
  const R = _drawRowsJustified(L, L.x + L.w - LAY.pad);
  // الفاصل بس لما له معنى: عمودين صفوف، أو عنصر شمال حقيقي
  if (!L.para && (R.twoCol || (L.gap && L.hasShapeL))) _drawDivider(L, R.gapX || L.gapX, p);
  return L;
}

// ---- source line (footer): per-segment direction, measured, never overflows ----
// السطر بيتقسم لسجلات عربي/لاتيني، وكل سجل بيترسم باتجاهه وموضعه محسوب من اليمين،
// والفاصل بين السجلات بيترسم زي ما هو (مسافة أو شرطة أو قوس) — مش بيتحسب مسافة عمياء.
function srcSegs(s){
  s=String(s||'');
  const isAR=ch=>/[\u0600-\u06FF\u0750-\u077F]/.test(ch);
  const isLAT=ch=>/[A-Za-z0-9]/.test(ch);
  const runs=[]; let cur='', dir=null;
  for(const ch of s){
    const d=isAR(ch)?'rtl':(isLAT(ch)?'ltr':(/[()\[\]\u00a7%\/\-]/.test(ch)&&dir?dir:'n')); // PARENS_GLUE
    if(dir && d!==dir){runs.push({t:cur,dir:dir});cur='';dir=d;}
    if(!dir)dir=d;
    cur+=ch;
  }
  if(cur)runs.push({t:cur,dir:dir});
  // rebuild separators aligned: seps[i] sits between segs[i] and segs[i+1]
  const out=[], sp=[];
  const order=[]; let lastDir=null, sepAcc='';
  for(const r of runs){
    if(r.dir==='n'){sepAcc+=r.t;continue;}
    if(lastDir!==null && r.dir!==lastDir){order.push({t:sepAcc,sep:true});sepAcc='';}
    else if(lastDir!==null){/* same dir merged below */}
    if(order.length && !order[order.length-1].sep && order[order.length-1].dir===r.dir){
      order[order.length-1].t+=sepAcc+r.t; sepAcc='';
    } else {
      if(sepAcc){order.push({t:sepAcc,sep:true});sepAcc='';}
      order.push({t:r.t,dir:r.dir});
    }
    lastDir=r.dir;
  }
  // NEUTRAL_GLUE: neutral في الآخر يتلزق بآخر مجموعة حقيقية (وإلا بيتقسم run لوحده)
  if(sepAcc){
    let k=order.length-1; while(k>=0&&order[k].sep)k--;
    if(k>=0) order[k].t+=sepAcc; else order.push({t:sepAcc,sep:true});
    sepAcc='';
  }
  return order.map(g=>g.sep?({t:g.t,dir:'ltr',sep:true}):({t:'\u2066'+g.t+'\u2069',dir:g.dir||'ltr',sep:false}));
}
function _cleanSrc(s){
  s=String(s||'');
  s=s.replace(/§{2,}/g,'§').replace(/\s*[|]\s*$/,'').replace(/\s{2,}/g,' ').trim();
  const parts=s.split(/\s*·\s*/), seen=new Set(), uniq=[];
  for(const p of parts){ const k=p.trim(); if(!k||seen.has(k)) continue; seen.add(k); uniq.push(k); }
  // NEUTRAL_GLUE: علامات محايدة في الأول/الآخر تتلزق بالمجموعة الحقيقية
  const t=uniq.join(' · ');
  return t;
}

function srcLine(ctx,s,xRight,y,o){
  s=_cleanSrc(s);
  o=o||{};
  const fam=o.family||ARB, weight=o.weight||700, color=o.color||'rgba(246,243,236,0.92)',
        maxW=o.maxW||1600, minSize=o.minSize||15;
  // SRC_ONE: سطر المصدر بيتـرسم كنص واحد باتجاه rtl — نفس مرجع الكروم للـbidi،
  // فالترتيب اللي بيتقري هو ترتيب الخوارزمية نفسها، ومفيش إعادة تجميع ولا لصق مقاطع.
  // SRC_ISO: كل تسلسل لاتيني/أرقام جوه النص العربي بيتعزل LRI..PDI (qa-render فحص ٨)
  // NO_ISOLATION (facdec): صفر عزل — أداة فريق ٦ هي الحكم، والنص المرجعي هو المصدر
  // P0 NUMTOK: التوكن الرقمي اللي فيه فاصل بيتعزل لوحده (U+2066..U+2069).
  // العزل على الأرقام والفواصل بس — العربية اللي حواليهم مش بتتعزل، فترتيبها ما بيتغيّرش.
  const isoRuns=t=>String(t).replace(/\d+(?:[-\/.:\u2013\u2212]\d+)+/g,m=>'\u2066'+m+'\u2069');
  let parts=[{t:isoRuns(_cleanSrc(s)), dir:'rtl', sep:false}];
  let size=o.size||26;
  const fontOf=sz=>`${weight} ${sz}px ${fam},'Noto Sans'`;
  const wOf=(g,sz)=>{ctx.save();ctx.font=fontOf(sz);ctx.direction=g.sep?'ltr':g.dir;const w=ctx.measureText(g.t).width;ctx.restore();return w;};
  const totalOf=sz=>parts.reduce((a,g)=>a+wOf(g,sz),0);
  let total=totalOf(size);
  while(size>minSize && total>maxW){size-=1;total=totalOf(size);}
  // SRC_NO_ELLIPSIS: مفيش «…» ولا قصّ — بنصغّر لحد ما يدخل (بدون أرضية عالية)
  ctx.save();ctx.globalAlpha=ctx.globalAlpha*(o.a==null?1:o.a);ctx.fillStyle=color;ctx.textBaseline='alphabetic';
  let x=xRight;const placed=[];
  for(const g of parts){
    const w=wOf(g,size);
    ctx.save();ctx.font=fontOf(size);ctx.direction=g.sep?'ltr':g.dir;ctx.textAlign='right';
    ctx.fillText(g.t,x,y);ctx.restore();
    placed.push({t:g.t,dir:g.sep?'sep':g.dir,xRight:x,w:w});
    x-=w;
  }
  ctx.restore();
  return {segs:placed,size:size,total:total,left:x};
}
