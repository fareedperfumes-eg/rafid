#!/usr/bin/env node
/*
 * scene-kinds.js — تصنيف مشاهد الحلقات من الـhtml المرسوم نفسه (مصدر واحد للأرقام).
 *
 * التعريف الوحيد (استخدمه ومتقيسش بنفسك):
 *   مشهد «فيه رسمة» = جوه draw() بتاع المشهد نفسه اتنادى شكل واحد على الأقل من:
 *                     box · bar · rectFill · arw · dash · line2 · lbl · DRAW.*
 *                     (العدّ محصور جوه draw() — إطار اللوحة اللي بترسمه layout.js
 *                      زي sline و card و divider ميتحسبش، ولا بينضاف لمشهد فاضي.)
 *   مشهد «صفوف بس»  = فيه صف واحد على الأقل (row / sub) ومفيش أي شكل من اللي فوق.
 *   مشهد «بيوعد برسمة ومفيش» (wants-none) = الكابشن فيه كلمة بصرية من قايمة VISUAL
 *                     (رسم · شكل · مخطط · مقارنة · خط بياني · منحنى · خريطة · جدول ·
 *                     سهم · بيان) وصفر أشكال في الـhtml. ده رقم تالت مختلف: «فيه
 *                     رسمة» بيقيس اللي اتنفذ، و«بيوعد» بيقيس اللي النص وعد بيه.
 *   مشهد «فاضي»     = مفيش صف ومفيش شكل.
 *   card() · divider() · dots() · cap() · topBar() مش أشكال — دول إطار اللوحة،
 *   ومش بيتحسبوا. كمان مش بيتحسب eqRow() لوحده من غير شكل: الصف بيفضل صف.
 *
 * ليه render-time مش scene-definition:
 *   المشهد في المولّد ممكن يكون فيه `boxes`/`js` وميتنفذش، أو يتنفذ فيه شكل جوه
 *   شرط. التعريف الوحيد الصح هو اللي بيتنفذ فعلاً على الكانفس.
 *
 * التشغيل:
 *   node tools/video/gen/scene-kinds.js videos/                  # كل html في مجلد
 *   node tools/video/gen/scene-kinds.js videos/hs-s1-e2.html     # ملفات محددة
 *   node tools/video/gen/scene-kinds.js --build                  # يبني كل حلقات
 *                                                                # content/series
 *                                                                # في مجلد مؤقت
 *                                                                # وبعدين يصنّف
 *   --json                                                       # خرج JSON
 *   --jobs N                                                     # صفحات متوازية (افتراضي 4)
 *
 * ملاحظة إجبارية: أي فحص تسريب صفوف/أشكال لازم **يسخّن** الأول — أول استدعاء
 * لـrenderFrame(i) بيبني كاش القياس لكل المشاهد مرة واحدة، فأي عدّ من غير
 * تسخين بيطلع غلط على مشهد 0 في كل حلقة. السكريبت بيسخّن قبل ما يعدّ.
 *
 * الخرج: سطر لكل سلسلة + سطر TOTAL. مش بيتغير أي ملف في الريبو.
 */
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const puppeteer = require('puppeteer-core');

const SHAPES = ['box', 'bar', 'rectFill', 'arw', 'dash', 'line2', 'lbl'];
// نفس قايمة autoscenes.VISUAL: الكلمة اللي في الكابشن معناها إن المشهد المفروض
// يكون فيه شكل/منحنى/مخطط. بتتقري من الكابشن المرسوم نفسه مش من JSON الحلقة.
const VISUAL = ['رسم', 'شكل', 'مخطط', 'مقارنة', 'خط بياني', 'منحنى', 'خريطة', 'جدول', 'سهم', 'بيان'];
const HERE = __dirname;                       // tools/video/gen
const VIDEO_DIR = path.resolve(HERE, '..');   // tools/video
const ROOT = path.resolve(VIDEO_DIR, '..', '..');

const argv = process.argv.slice(2);
const asJson = argv.includes('--json');
const doBuild = argv.includes('--build');
const jobsIx = argv.indexOf('--jobs');
const jobs = jobsIx >= 0 ? Math.max(1, parseInt(argv[jobsIx + 1], 10) || 4) : 4;
const inputs = argv.filter((a, i) => !a.startsWith('--') && !(jobsIx >= 0 && i === jobsIx + 1));

// --- بناء الحلقات في مجلد مؤقت (مش في الريبو) --------------------------------
const BUILD_PY = `
import glob, importlib, json, os, sys, tempfile
sys.path.insert(0, os.path.join(os.getcwd(), "tools", "video", "gen"))
import build_ep
out = sys.argv[1]
build_ep.VIDEO_DIR = out
ok = bad = 0
for j in sorted(glob.glob("content/series/*/e*.json")):
    series = os.path.basename(os.path.dirname(j))
    ep = int("".join(ch for ch in os.path.basename(j)[1:].split(".")[0] if ch.isdigit()))
    try:
        importlib.reload(build_ep)
        build_ep.VIDEO_DIR = out
        build_ep.main([series, str(ep)])
        ok += 1
    except SystemExit:
        ok += 1
    except Exception as e:
        bad += 1
        sys.stderr.write("BUILD FAIL %s e%s: %s\\n" % (series, ep, e))
sys.stderr.write("BUILD ok=%d bad=%d\\n" % (ok, bad))
`;

function buildAll() {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'scene-kinds-'));
  execFileSync('python3', ['-c', BUILD_PY, out], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] });
  for (const f of ['engine.js', 'layout.js', 'drawlib.js']) {
    fs.symlinkSync(path.join(VIDEO_DIR, f), path.join(out, f));
  }
  return path.join(out, 'videos');
}

let targets = inputs.slice();
if (doBuild) targets.push(buildAll());
if (!targets.length) {
  console.error('usage: node scene-kinds.js [--json] [--jobs N] [--build] <html|dir> ...');
  process.exit(2);
}

let files = [];
for (const p of targets) {
  const st = fs.statSync(p);
  if (st.isDirectory()) {
    for (const f of fs.readdirSync(p)) {
      if (!f.endsWith('.html')) continue;
      if (/(^_|-)(base|auto|old|new|chk)\b/.test(f)) continue;
      if (!/^[a-z]{2}-s\d+-e\d+\.html$/.test(f)) continue;
      files.push(path.join(p, f));
    }
  } else files.push(p);
}
files = [...new Set(files)].sort();
if (!files.length) {
  console.error('مفيش html مطابق للشكل <series>-e<N>.html');
  process.exit(2);
}

// --- عدّ داخل الصفحة ---------------------------------------------------------
async function classify(page, f) {
  try { await page.goto('file://' + path.resolve(f), { waitUntil: 'load' }); } catch (e) { /* نكمّل على اللي اتحمّل */ }
  await page.evaluate(async () => { await document.fonts.ready; });
  return page.evaluate((SHAPES) => {
    const S = window.SCENES;
    if (!S || typeof window.renderFrame !== 'function') return { error: 'no window.SCENES/renderFrame' };
    // تسخين: أول استدعاء بيرسم القياس لكل المشاهد ويسجّل الـVO — من غير التسخين
    // العدّ بيقع على مشهد 0 في كل حلقة.
    for (let i = 0; i < S.length; i++) { try { window.renderFrame(i, 0.96); } catch (e) { } }
    const out = [];
    const savedDRAW = window.DRAW;
    let inScene = 0;   // 1 بس جوه draw() بتاع المشهد — إطار اللوحة مش بيتحسب
    for (let i = 0; i < S.length; i++) {
      let shapes = 0, rows = 0;
      const saved = {};
      for (const n of SHAPES) {
        if (typeof window[n] !== 'function') continue;
        saved[n] = window[n];
        window[n] = function () { if (inScene > 0) shapes++; return saved[n].apply(null, arguments); };
      }
      if (savedDRAW && typeof savedDRAW === 'object') {
        window.DRAW = new Proxy(savedDRAW, {
          get(t, k) {
            const v = t[k];
            if (typeof v !== 'function') return v;
            return function () { if (inScene > 0) shapes++; return v.apply(t, arguments); };
          },
        });
      }
      const oR = window.row, oS = window.sub;
      window.row = function () { if (inScene > 0) rows++; return oR.apply(null, arguments); };
      window.sub = function () { if (inScene > 0) rows++; return oS.apply(null, arguments); };
      const sc = S[i], oDraw = sc.draw;
      sc.draw = function (p) { inScene++; try { return oDraw.call(sc, p); } finally { inScene--; } };
      try { window.renderFrame(i, 0.96); } catch (e) { }
      sc.draw = oDraw;
      window.row = oR; window.sub = oS;
      for (const n of SHAPES) if (saved[n]) window[n] = saved[n];
      window.DRAW = savedDRAW;
      out.push({ shapes: shapes, rows: rows, caption: String(S[i].caption || '') });
    }
    return { scenes: out };
  }, SHAPES);
}

(async () => {
  const b = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  const per = {};
  const errors = [];
  const perEp = [];
  let next = 0;
  const worker = async () => {
    const page = await b.newPage();
    await page.setViewport({ width: 1920, height: 1080 });
    page.setDefaultNavigationTimeout(8000);
    page.setDefaultTimeout(8000);
    while (next < files.length) {
      const f = files[next++];
      const m = /([a-z]{2}-s\d+)-e(\d+)\.html$/.exec(path.basename(f));
      if (!m) continue;
      const series = m[1];
      let res;
      const t0 = Date.now();
      try { res = await classify(page, f); } catch (e) { res = { error: String(e.message || e).slice(0, 160) }; }
      if (process.env.SK_VERBOSE) process.stderr.write(`${Date.now() - t0}ms ${path.basename(f)}\n`);
      if (res.error) { errors.push({ file: path.basename(f), error: res.error }); continue; }
      const rec = per[series] || (per[series] = { episodes: 0, scenes: 0, drawing: 0, wantsButNone: 0, both: 0, rowsOnly: 0, empty: 0 });
      rec.episodes++;
      const e = { episode: path.basename(f, '.html'), scenes: res.scenes.length, drawing: 0, wantsButNone: 0, both: 0, rowsOnly: 0, empty: 0 };
      for (const k of res.scenes) {
        rec.scenes++;
        const wants = VISUAL.some(w => k.caption.includes(w));
        if (k.shapes > 0) {
          rec.drawing++; e.drawing++;
          if (k.rows > 0) { rec.both++; e.both++; }
        } else {
          if (wants) { rec.wantsButNone++; e.wantsButNone++; }
          if (k.rows > 0) { rec.rowsOnly++; e.rowsOnly++; }
          else { rec.empty++; e.empty++; }
        }
      }
      perEp.push(e);
    }
    await page.close();
  };
  await Promise.all(Array.from({ length: Math.min(jobs, files.length) }, worker));
  await b.close();

  const total = { episodes: 0, scenes: 0, drawing: 0, wantsButNone: 0, both: 0, rowsOnly: 0, empty: 0 };
  for (const k of Object.keys(per)) for (const f of Object.keys(total)) total[f] += (per[k][f] || 0);
  if (asJson) {
    console.log(JSON.stringify({ definition: 'drawing = >=1 call to box|bar|rectFill|arw|dash|line2|lbl|DRAW.* from the scene own draw(); wantsButNone = caption contains a VISUAL word and 0 shapes; both = drawing and >=1 row/sub; rowsOnly = >=1 row/sub and 0 shapes; empty = neither', perSeries: per, perEpisode: perEp.sort((a, b) => a.episode.localeCompare(b.episode)), total: total, errors: errors }, null, 1));
  } else {
    console.log('series      eps  scenes  drawing  wants-none  rows-only');
    for (const k of Object.keys(per).sort()) {
      const r = per[k];
      console.log(`${k.padEnd(11)} ${String(r.episodes).padStart(3)} ${String(r.scenes).padStart(7)} ${String(r.drawing).padStart(8)} ${String(r.wantsButNone).padStart(11)} ${String(r.rowsOnly).padStart(10)}`);
    }
    const t = total;
    console.log(`${'TOTAL'.padEnd(11)} ${String(t.episodes).padStart(3)} ${String(t.scenes).padStart(7)} ${String(t.drawing).padStart(8)} ${String(t.wantsButNone).padStart(11)} ${String(t.rowsOnly).padStart(10)}`);
    if (errors.length) console.log(`\nتحذير: ${errors.length} ملف ما اتصنّفش — أول 5: ` + errors.slice(0, 5).map(e => e.file + ': ' + e.error).join(' | '));
  }
  process.exit(0);
})();
