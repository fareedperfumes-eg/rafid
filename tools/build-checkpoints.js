/* tools/build-checkpoints.js — يبني نقاط التفتيش: سؤال واحد من البنك لكل مستوى،
   مربوط بفكرة المستوى بالكلمات المفتاحية. لا يُؤلَّف سؤال. المستوى اللي الثقة فيه
   واطية يفضل من غير نقطة تفتيش، ويطلع في تقرير الفجوة على tools/checkpoint-gap.json.
   التشغيل: node tools/build-checkpoints.js
*/
const fs = require("fs"), vm = require("vm"), path = require("path");
const D = path.join(__dirname, "..", "data");
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(D, "exam-index.js"), "utf8"), ctx);
for (const f of fs.readdirSync(D).filter(f => /^topic-.*\.js$/.test(f))) {
  vm.runInContext(fs.readFileSync(path.join(D, f), "utf8"), ctx);
}
const EX = ctx.window.EXAM_INDEX.items, T = ctx.window.TOPIC_CONTENT;

const norm = s => (s || "").replace(/[\u064B-\u0652\u0670\u0640]/g, "").replace(/[أإآ]/g, "ا")
  .replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[^\p{L}\p{N} ]/gu, " ").toLowerCase();
const STOP = new Set("من في على عن الي الى مع هذا هذه ذلك التي الذي كل بعض بين عند بعد قبل هو هي ما لا ان او ثم قد كان يكون حتى حيث كما لكن غير التالي التالية عبارات تخص فصل".split(" "));
const toks = s => norm(s).split(/\s+/).filter(w => w.length >= 3 && !STOP.has(w));

/* أسئلة الفهرس/الملاحة: بتسأل الشكل مطبوع فين، مش بتختبر فهم. مرفوضة دايمًا. */
const INDEX_Q = /في أي فصل|في أنهي فصل|في انهي فصل|أي مما يلي يرد في فصل|أي العبارات التالية تخص فصل|الشكل مطبوع في|مطبوع في|ينتمي إلى أي فصل|يتبع أي فصل|المصطلح «|لوحة «|المثال المحلول «|تجدها في فصل|دون غيره|MKCH|S1Z|المعادلة \(|الشكل \(\d|الجدول \(\d|الفصل \d/;

const lvlText = L => [(L.goal && L.goal.ar) || "",
  ...((L.lesson && L.lesson.blocks) || []).map(b => (b.ar || "") + " " + ((b.items || []).map(i => i.ar || "").join(" ")))].join(" ");
const goalText = L => (L.goal && L.goal.ar) || "";

/* إجابة السؤال مكتوبة جوه السؤال نفسه؟ (تسريب) */
function leaks(q, answer) {
  const qt = new Set(toks(q)), at = toks(answer);
  if (!at.length) return false;
  const hit = at.filter(w => qt.has(w)).length;
  return hit >= Math.max(2, Math.ceil(at.length * 0.6));
}

/* عناوين الفصول: أي سؤال اختياراته عناوين فصول هو سؤال ملاحة، مش فهم */
const TITLES = new Set();
for (const tid in T) { const t = T[tid].title; if (t && t.ar) TITLES.add(norm(t.ar).trim()); }
function isTitleOptions(q) {
  const opts = (q.o || []).map(o => norm(o).trim());
  return opts.filter(o => TITLES.has(o)).length >= 2;
}

const byTopic = {};
for (const it of EX) (byTopic[it.t] = byTopic[it.t] || []).push(it);
const df = {};
for (const t in byTopic) {
  const s = new Set();
  byTopic[t].forEach(q => toks(q.q + " " + (q.x || "")).forEach(w => s.add(w)));
  s.forEach(w => df[w] = (df[w] || 0) + 1);
}
const N = Object.keys(byTopic).length;
const idf = w => Math.log(1 + N / (1 + (df[w] || 0)));

const picked = [], gap = [];
let levels = 0, droppedIndex = 0, droppedLeak = 0, droppedTitle = 0;
for (const tid in T) {
  const used = new Set();
  for (const L of (T[tid].levels || [])) {
    levels++;
    const lt = new Set(toks(lvlText(L))), gt = new Set(toks(goalText(L)));
    let best = null;
    for (const q of byTopic[tid] || []) {
      if (used.has(q.i)) continue;
      if (!Array.isArray(q.o) || q.o.length < 2 || typeof q.a !== "number") continue;
      if (INDEX_Q.test(q.q)) { droppedIndex++; continue; }
      if (leaks(q.q, (q.o || [])[q.a] || "")) { droppedLeak++; continue; }
      if (isTitleOptions(q)) { droppedTitle++; continue; }
      const qt = new Set(toks(q.q + " " + (q.x || "")));
      let sc = 0, inGoal = 0;
      for (const w of qt) if (lt.has(w)) { sc += idf(w); if (gt.has(w)) inGoal++; }
      const s2 = sc + inGoal * 3;
      /* سؤال «أي تعبير يطابق» تذكّر رموز: يترتب بعد المفاهيمي عند التساوي،
         لكنه مايزالش مؤهل لو كان هو الوحيد اللي عدّى الحد. */
      const rank = /^أي تعبير يطابق|^أي صيغة|^أي معادلة تطابق/.test(q.q) ? s2 * 0.75 : s2;
      if (!best || rank > best.rank) best = { q, s2, rank };
    }
    if (!best || best.s2 < 12) { gap.push({ topic: tid, level: L.n, score: best ? +best.s2.toFixed(1) : 0 }); continue; }
    used.add(best.q.i);
    picked.push({ tid, n: L.n, q: best.q, score: +best.s2.toFixed(1) });
  }
}

/* خلط الاختيارات بشكل ثابت (seed من الـid) مع توزيع متوازن للإجابة الصح */
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let x = seed || 1; return function () { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
picked.sort((a, b) => (a.q.i < b.q.i ? -1 : 1));
const out = {};
const dist = { 0: 0, 1: 0, 2: 0 };
picked.forEach((p, idx) => {
  const opts = p.q.o.slice();
  const correctText = opts[p.q.a];
  const r = rng(hash(p.q.i));
  for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
  /* مكان الإجابة الصح المستهدف: توزيع متساوي بالتبديل الدوري، مش عشوائي */
  const target = idx % opts.length;
  const cur = opts.indexOf(correctText);
  if (cur !== target) { const t = opts[target]; opts[target] = opts[cur]; opts[cur] = t; }
  dist[target]++;
  out[p.tid + ":" + p.n] = { id: p.q.i, q: p.q.q, o: opts, a: target, x: p.q.x || "", score: p.score };
});

const body = "/* Generated by tools/build-checkpoints.js - do not edit by hand.\n" +
  "   " + picked.length + " checkpoints out of " + levels + " levels; " + gap.length + " levels left without one on purpose. */\n" +
  "window.CHECKPOINTS = " + JSON.stringify(out) + ";\n";
fs.writeFileSync(path.join(D, "checkpoints.js"), body);
fs.writeFileSync(path.join(__dirname, "checkpoint-gap.json"), JSON.stringify(gap, null, 1));
console.log("checkpoints=" + picked.length + " of " + levels + " levels | gap=" + gap.length +
  " | dropped index-style=" + droppedIndex + " | dropped answer-leak=" + droppedLeak + " | dropped chapter-title options=" + droppedTitle);
console.log("answer position distribution=" + JSON.stringify(dist));
const sample = picked.slice(0, 5).map(p => p.tid + " L" + p.n + " a=" + out[p.tid + ":" + p.n].a + " | " + p.q.q.slice(0, 60));
sample.forEach(s => console.log("  " + s));
