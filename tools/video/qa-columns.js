// qa-columns.js <ep> [<ep> ...] — بوابة العمود المتكدس.
// القاعدة: عمود واخد أقل من 15% من ارتفاع اللوحة والتاني 60% أو أكتر = فشل.
// (كانت 40% لحد 9 ديسمبر — كانت بتفشل أعمدة نصها مليان: 37-39% مقابل 95-99%.)
// بتقيس اللي اترسم فعلًا: renderFrame لكل مشهد على 95%، وبعدين بكسلات الكانفس.
// المناطق: نص اللوحة الشمال (90..960) واليمين (985..1830)، والارتفاع 250..790 (540 بكسل).
const puppeteer = require('puppeteer-core');
const TOP = 250, BOT = 790, H = BOT - TOP;
const L = [90, TOP, 960, BOT], R = [985, TOP, 1830, BOT];
const LOW = 0.15, HIGH = 0.60, INK = 90;

(async () => {
  const eps = process.argv.slice(2).filter(a => !a.startsWith('--'));
  const json = process.argv.includes('--json');
  if (!eps.length) { console.log('usage: node qa-columns.js <ep> [...]'); process.exit(2); }
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const p = await b.newPage(); await p.setViewport({ width: 1920, height: 1080 });
  let totalBad = 0, report = {};
  for (const ep of eps) {
    await p.goto('file://' + `${__dirname}/videos/${ep}.html`, { waitUntil: 'networkidle0' });
    await p.evaluate(async () => { await document.fonts.ready; });
    const res = await p.evaluate((TOP, BOT, H, L, R, LOW, HIGH, INK) => {
      const cv = document.querySelector('canvas');
      const ctx2 = cv.getContext('2d');
      const cov = (box) => {
        const [x0, y0, x1, y1] = box;
        const d = ctx2.getImageData(x0, y0, x1 - x0, y1 - y0).data;
        const w = x1 - x0; let first = -1, last = -1;
        for (let y = 0; y < y1 - y0; y++) {
          let hit = false;
          for (let x = 0; x < w; x += 4) {
            const i = (y * w + x) * 4;
            if (Math.max(d[i], d[i + 1], d[i + 2]) > INK) { hit = true; break; }
          }
          if (hit) { if (first < 0) first = y; last = y; }
        }
        return first < 0 ? 0 : (last - first + 1) / H;
      };
      const out = [];
      for (let si = 0; si < SCENES.length; si++) {
        window.renderFrame(si, (SCENES[si].dur || 6) * 0.95);
        const a = cov(L), c = cov(R);
        const bad = (a < LOW && c >= HIGH) || (c < LOW && a >= HIGH);
        out.push({ s: si + 1, l: +a.toFixed(3), r: +c.toFixed(3), bad });
      }
      return out;
    }, TOP, BOT, H, L, R, LOW, HIGH, INK);
    const bad = res.filter(x => x.bad);
    report[ep] = bad;
    totalBad += bad.length;
    if (!json) {
      console.log(`${ep}: ${res.length} مشهد · فشل ${bad.length}`);
      for (const x of bad) console.log(`   مشهد ${x.s}: شمال ${(x.l * 100).toFixed(0)}% · يمين ${(x.r * 100).toFixed(0)}%`);
    }
  }
  await b.close();
  if (json) console.log(JSON.stringify(report, null, 1));
  console.log(totalBad ? `FAIL — ${totalBad} مشهد بعمود متكدس` : 'PASS — مفيش عمود متكدس');
  process.exit(totalBad ? 1 : 0);
})();
