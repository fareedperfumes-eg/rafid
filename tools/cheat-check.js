/* Does the bank give itself away by option length?
   For every question: is the correct option the shortest, the longest, and how
   far apart are the extremes. Run: node tools/cheat-check.js [--json] */
const fs = require("fs"), vm = require("vm"), path = require("path");
const D = path.join(__dirname, "..", "data");
const W = { window: {} };
vm.createContext(W);
["exam-index.js", "text-questions.js"].forEach(f => {
  const p = path.join(D, f);
  if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, "utf8"), W, { filename: f });
});
const len = s => String(s || "").replace(/<[^>]*>/g, "").trim().length;

function measure(items, opts, ans, label) {
  const rows = [];
  items.forEach(it => {
    const o = (opts(it) || []).map(len).filter(n => n > 0);
    const a = ans(it);
    if (!o.length || a === undefined || a === null || a < 0) return;
    const al = o[a];
    if (!al) return;
    const others = o.filter((_, j) => j !== a);
    if (!others.length) return;
    const shortest = others.every(n => al < n);
    const longest = others.every(n => al > n);
    const gap = Math.max(...o) / Math.min(...o);
    rows.push({ al, shortest, longest, gap });
  });
  const n = rows.length;
  const pct = x => n ? Math.round((x / n) * 1000) / 10 : 0;
  const out = {
    bank: label, n,
    correctShortest: rows.filter(r => r.shortest).length, correctShortestPct: pct(rows.filter(r => r.shortest).length),
    correctLongest: rows.filter(r => r.longest).length, correctLongestPct: pct(rows.filter(r => r.longest).length),
    gapOver2: rows.filter(r => r.gap > 2).length, gapOver2Pct: pct(rows.filter(r => r.gap > 2).length)
  };
  return out;
}

const I = W.window.EXAM_INDEX || { items: [] };
const T = (W.window.TEXT_QUESTIONS || { items: [] });

const res = [
  measure(I.items, it => it.o, it => it.a, "البركة الأصلية"),
  measure(T.items, it => it.o, it => it.a, "مولّد من النص")
];
if (process.argv.includes("--json")) console.log(JSON.stringify(res, null, 1));
else res.forEach(r => console.log(r.bank + ": " + r.n + " سؤال · الجواب أقصر " + r.correctShortest + " (" + r.correctShortestPct + "%) · الجواب أطول " + r.correctLongest + " (" + r.correctLongestPct + "%) · فرق أكتر من الضعف " + r.gapOver2 + " (" + r.gapOver2Pct + "%)"));
