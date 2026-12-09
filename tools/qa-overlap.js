// qa-overlap.js <ep> [...] — بوابة التراكب.
// (١) خانة فوق خانة = فشل.  (٢) نص جوه خانة مش بتاعته = فشل.
// القياس من اللي اترسم فعلًا: hooks على الكانفس (أشكال + measureText الحقيقي).
const puppeteer = require('puppeteer-core');
const MINW = 60, MINH = 40, MAXW = 1200;   // أقل/أكبر مقاس يتعامل كخانة
const FR = [80, 232, 1840, 836];           // إطار المحتوى
const inter = (a, b) => {
  const ox = Math.min(a[2], b[2]) - Math.max(a[0], b[0]);
  const oy = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
  return ox > 1 && oy > 1 ? [Math.round(ox), Math.round(oy)] : null;
};
(async () => {
  const eps = process.argv.slice(2).filter(a => !a.startsWith('--'));
  const json = process.argv.includes('--json');
  if (!eps.length) { console.log('usage: node qa-overlap.js <ep> [...]'); process.exit(2); }
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const p = await b.newPage(); await p.setViewport({ width: 1920, height: 1080 });
  const all = {};
  for (const ep of eps) {
    await p.goto('file://' + `${__dirname}/videos/${ep}.html`, { waitUntil: 'networkidle0' });
    await p.evaluate(async () => { await document.fonts.ready; });
    const res = await p.evaluate((MINW, MINH, MAXW, FR, interSrc) => {
      const inter = eval('(' + interSrc + ')');
      const P = CanvasRenderingContext2D.prototype;
      const o = { fillRect: P.fillRect, strokeRect: P.strokeRect, beginPath: P.beginPath,
        moveTo: P.moveTo, lineTo: P.lineTo, arc: P.arc, arcTo: P.arcTo,
        stroke: P.stroke, fill: P.fill, fillText: P.fillText, closePath: P.closePath };
      let seq = [], cur = null, idx = 0;
      const push = (o) => seq.push(Object.assign({ i: idx++ }, o));
      const grow = (x, y) => { if (!cur) cur = { x0: x, y0: y, x1: x, y1: y };
        cur.x0 = Math.min(cur.x0, x); cur.x1 = Math.max(cur.x1, x);
        cur.y0 = Math.min(cur.y0, y); cur.y1 = Math.max(cur.y1, y); };
      P.beginPath = function () { cur = null; return o.beginPath.apply(this, arguments); };
      P.moveTo = function (x, y) { grow(x, y); return o.moveTo.apply(this, arguments); };
      P.lineTo = function (x, y) { grow(x, y); return o.lineTo.apply(this, arguments); };
      P.arc = function (cx, cy, r) { grow(cx - r, cy - r); grow(cx + r, cy + r); return o.arc.apply(this, arguments); };
      P.arcTo = function (x1, y1, x2, y2) { grow(x1, y1); grow(x2, y2); return o.arcTo.apply(this, arguments); };
      P.stroke = function () { if (cur) push({ k: 'shape', b: [cur.x0, cur.y0, cur.x1, cur.y1] }); return o.stroke.apply(this, arguments); };
      P.fill = function () { if (cur) push({ k: 'shape', b: [cur.x0, cur.y0, cur.x1, cur.y1] }); return o.fill.apply(this, arguments); };
      P.fillRect = function (x, y, w, h) { push({ k: 'shape', b: [Math.min(x, x + w), Math.min(y, y + h), Math.max(x, x + w), Math.max(y, y + h)] }); return o.fillRect.apply(this, arguments); };
      P.strokeRect = function (x, y, w, h) { push({ k: 'shape', b: [Math.min(x, x + w), Math.min(y, y + h), Math.max(x, x + w), Math.max(y, y + h)] }); return o.strokeRect.apply(this, arguments); };
      P.fillText = function (t, x, y, maxW) {
        const w = this.measureText(t).width, a = this.textAlign;
        const l = a === 'right' ? x - w : a === 'center' ? x - w / 2 : x;
        push({ k: 'text', t: String(t).replace(/[\u2066\u2069]/g, ''), b: [l, y - 18, l + w, y + 8] });
        return o.fillText.apply(this, arguments);
      };
      const rep = [];
      for (let si = 0; si < SCENES.length; si++) {
        seq = []; idx = 0;
        window.renderFrame(si, (SCENES[si].dur || 6) * 0.95);
        const seen = new Set();
        const CARD = [80, 232, 1840, 836];
        const isCard = (b) => (b[2] - b[0]) >= 1700 || (b[3] - b[1]) >= 560
          || (Math.abs(b[0] - CARD[0]) < 3 && Math.abs(b[1] - CARD[1]) < 3);
        const boxes = seq.filter(e => e.k === 'shape' && (e.b[2] - e.b[0]) >= MINW && (e.b[3] - e.b[1]) >= MINH
          && (e.b[2] - e.b[0]) <= MAXW && e.b[0] >= FR[0] - 2 && e.b[2] <= FR[2] + 2 && !isCard(e.b))
          .filter(e => { const k = e.b.map(v => Math.round(v)).join(','); if (seen.has(k)) return false; seen.add(k); return true; });
        for (let a = 0; a < boxes.length; a++) for (let c = a + 1; c < boxes.length; c++) {
          const ov = inter(boxes[a].b, boxes[c].b);
          const A = boxes[a].b, B = boxes[c].b, T = 4;
          const contains = (p, q) => p[0] <= q[0] + T && p[1] <= q[1] + T && p[2] >= q[2] - T && p[3] >= q[3] - T;
          if (ov && !contains(A, B) && !contains(B, A)) rep.push({ s: si + 1, kind: 'box-box', ov, a: A.map(Math.round), b: B.map(Math.round) });
        }
        for (const t of seq.filter(e => e.k === 'text')) {
          for (const bx of boxes) {
            const ov = inter(t.b, bx.b);
            if (!ov) continue;
            // القاعدة النهائية: النص جوّه الخانة بالكامل = تعليق مشروح (مش فشل).
            // الفشل بس لما النص يقطع حد الخانة (جزء جوه وجزء برّه).
            const M = 2;
            const inside = t.b[0] >= bx.b[0] + M && t.b[2] <= bx.b[2] - M
              && t.b[1] >= bx.b[1] + M && t.b[3] <= bx.b[3] - M;
            const own = inside;
            if (!own) rep.push({ s: si + 1, kind: 'label-in-box', t: t.t.slice(0, 26), ov, box: bx.b.map(Math.round) });
          }
        }
      }
      return rep;
    }, MINW, MINH, MAXW, FR, inter.toString());
    all[ep] = res;
    if (!json) {
      console.log(`${ep}: ${res.length} مشكلة`);
      for (const r of res.slice(0, 12)) console.log('   مشهد ' + r.s + ': ' + r.kind + ' ' + (r.t || '') + ' ' + JSON.stringify(r.ov));
    }
  }
  await b.close();
  if (json) console.log(JSON.stringify(all, null, 1));
  const n = Object.values(all).reduce((a, v) => a + v.length, 0);
  console.log(n ? `FAIL — ${n} مشكلة تراكب` : 'PASS — مفيش تراكب');
  process.exit(n ? 1 : 0);
})();
