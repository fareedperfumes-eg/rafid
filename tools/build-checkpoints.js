/* tools/build-checkpoints.js — يبني نقاط التفتيش: سؤال واحد لكل مستوى، مربوط
   بفكرة المستوى بالكلمات المفتاحية. لا يُؤلَّف سؤال: كل سؤال منقول من بنك
   المنصة كما هو. المستوى اللي الثقة فيه واطية يفضل من غير نقطة تفتيش، ويطلع في
   tools/checkpoint-gap.json.
   نوعان:
     mcq    — سؤال اختيار من البنك، بتغذية فورية (صح/غلط + سطر ليه).
     reveal — سؤال مفتوح من بنك الفصول: الطالب يكتب، ثم يكشف الإجابة النموذجية
              ويقيّم نفسه. بيغطي المستويات اللي مالهاش سؤال اختيار نظيف.
   ترتيب الاختيارات مش هنا: assets/js/opt-shuffle.js بيرتبها وقت العرض، في مكان
   واحد لكل المنصة، بتوزيع متوازن. الملف ده بيحفظ ترتيب المصدر زي ما هو.
   التشغيل: node tools/build-checkpoints.js
*/
const fs = require("fs"), vm = require("vm"), path = require("path");
const D = path.join(__dirname, "..", "data");
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(D, "exam-index.js"), "utf8"), ctx);
vm.runInContext(fs.readFileSync(path.join(D, "bank-index.js"), "utf8"), ctx);
for (const f of fs.readdirSync(D).filter(f => /^topic-.*\.js$/.test(f))) {
  vm.runInContext(fs.readFileSync(path.join(D, f), "utf8"), ctx);
}
const EX = ctx.window.EXAM_INDEX.items, T = ctx.window.TOPIC_CONTENT;
const OPEN = ctx.window.BANK_INDEX.items;

const norm = s => (s || "").replace(/[\u064B-\u0652\u0670\u0640]/g, "").replace(/[أإآ]/g, "ا")
  .replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[^\p{L}\p{N} ]/gu, " ").toLowerCase();
const STOP = new Set("من في على عن الي الى مع هذا هذه ذلك التي الذي كل بعض بين عند بعد قبل هو هي ما لا ان او ثم قد كان يكون حتى حيث كما لكن غير التالي التالية عبارات تخص فصل".split(" "));
const toks = s => norm(s).split(/\s+/).filter(w => w.length >= 3 && !STOP.has(w));

/* أسئلة الفهرس/الملاحة: بتسأل الشكل مطبوع فين أو أي عبارة في أي فصل، مش بتختبر
   فهم. مرفوضة دايمًا، في الاختيار والمفتوح. */
const INDEX_Q = /في أي فصل|في أنهي فصل|في انهي فصل|أي مما يلي يرد في فصل|أي مما يلي من مادة فصل|أي العبارات التالية تخص فصل|الشكل مطبوع في|مطبوع في|ينتمي إلى أي فصل|يتبع أي فصل|المصطلح «|لوحة «|المثال المحلول «|تجدها في فصل|دون غيره|MKCH|S1Z|المعادلة \(|الشكل \(\d|الجدول \(\d|الفصل \d|أين يظهر|ماذا تقرأ في اللوحة|يرد في أي|من مادة فصل|الشكل «|الجدول «|^أي تعبير يطابق|^أي صيغة|^أي معادلة تطابق|ماذا يقول الشرح/;
/* سؤال مفتوح مبني من قالب أو إحالة للمجلد: «أي العبارات التالية تخص فصل»،
   «ما حدود X ووحداتها»، «متى تستخدم X وما وحدة كل حد فيها»، وإجابة بتحيل
   للمجلد («من مصطلحات هذا الفصل»، «كما ورد»). مش سؤال يتفكر ويتكشف. */
const RECALL = /أي العبارات التالية تخص|تخص فصل|من مادة فصل|وما وحدة كل حد فيها|ما حدود .*وحداتها|^أي تعبير يطابق|ماذا يقول الشرح|^مراجعة:|في أي فصل|أي مما يلي|المصطلح «|لوحة «|المثال المحلول «|تجدها في فصل|أين يظهر|ماذا تقرأ في اللوحة|يرد في أي|مطبوع/;
const RECALL_A = /من مصطلحات هذا الفصل|في المجلد|كما ورد|كما وردت|منقول|في المستند|هذا الفصل/;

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
const TITLES = new Set(), TITLES_LIST = [];
for (const tid in T) { const t = T[tid].title; if (t && t.ar) { TITLES.add(norm(t.ar).trim()); TITLES_LIST.push(t.ar); } }
function isTitleOptions(q) {
  const opts = (q.o || []).map(o => norm(o).trim());
  return opts.filter(o => TITLES.has(o)).length >= 2;
}
/* سؤال بيقتبس عنوان فصل بين «» هو سؤال ملاحة كذلك */
function quotesTitle(q) {
  const m = String(q || "").match(/«([^»]+)»/g) || [];
  return m.some(x => {
    const inner = x.slice(1, -1);
    return TITLES_LIST.some(t => inner.indexOf(t.slice(0, 18)) >= 0 || t.indexOf(inner.slice(0, 18)) >= 0);
  });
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

const picked = [], reveal = [], gap = [];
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

/* ------------------------------------------------ النوع التاني: فكّر ثم اكشف
   سؤال مفتوح من بنك الفصول للمستويات اللي مالقيتش لها سؤال اختيار نظيف.
   الشروط: مش سؤال ملاحة، إجابته النموذجية إجابة فعلية مش إحالة للمجلد،
   ومطابقته لفكرة المستوى عدّت الحد. */
const openByTopic = {};
OPEN.forEach(it => (openByTopic[it.t] = openByTopic[it.t] || []).push(it));
const usable = it => !INDEX_Q.test(it.q) && !quotesTitle(it.q) &&
  !RECALL.test(it.q) && !RECALL_A.test(it.n || "") && (it.n || "").length >= 80;
const odf = {};
for (const t in openByTopic) {
  const s = new Set();
  openByTopic[t].forEach(q => { if (usable(q)) toks(q.q + " " + (q.n || "")).forEach(w => s.add(w)); });
  s.forEach(w => odf[w] = (odf[w] || 0) + 1);
}
const oN = Object.keys(openByTopic).length;
const oidf = w => Math.log(1 + oN / (1 + (odf[w] || 0)));

let openUsable = 0, openDropped = 0;
OPEN.forEach(it => { if (usable(it)) openUsable++; else openDropped++; });

/* «فكّر ثم اكشف» بيدخل جنب الاختيار، مش بدلًا منه: المستوى اللي عنده سؤال
   مفتوح حقيقي مطابق بياخد الاتنين، لأنهما بيقيسوا حاجتين مختلفتين. */
const usedOpen = new Set();
const covered = new Set(picked.map(p => p.tid + ":" + p.n));
for (const tid in T) {
  for (const L of (T[tid].levels || [])) {
    const lt = new Set(toks(lvlText(L))), gt = new Set(toks(goalText(L)));
    let best = null;
    for (const q of openByTopic[tid] || []) {
      if (usedOpen.has(q.i) || !usable(q)) continue;
      const qt = new Set(toks(q.q));
      let sc = 0, inGoal = 0;
      for (const w of qt) if (lt.has(w)) { sc += oidf(w); if (gt.has(w)) inGoal++; }
      const s2 = sc + inGoal * 3;
      if (!best || s2 > best.s2) best = { q, s2 };
    }
    if (!best || best.s2 < 10) continue;
    usedOpen.add(best.q.i);
    reveal.push({ tid, n: L.n, q: best.q, score: +best.s2.toFixed(1) });
  }
}
const stillGap = gap.filter(g => !covered.has(g.topic + ":" + g.level) && !reveal.some(r => r.tid === g.topic && r.n === g.level));

/* --------------------------------------------------------------- الكتابة */
const out = {};
picked.forEach(p => {
  out[p.tid + ":" + p.n] = {
    type: "mcq", id: p.q.i, q: p.q.q,
    o: p.q.o.slice(), a: p.q.a,          /* ترتيب المصدر: العرض بيرتبه وقت التحميل */
    x: p.q.x || "", score: p.score
  };
});
reveal.forEach(r => {
  out[r.tid + ":" + r.n + ":r"] = {
    type: "reveal", id: r.q.i, q: r.q.q,
    n: r.q.n || "", e: r.q.e || "", m: r.q.m || "",
    score: r.score
  };
});

const body = "/* Generated by tools/build-checkpoints.js - do not edit by hand.\n" +
  "   " + (picked.length + reveal.length) + " checkpoints on " + levels + " levels: " +
  picked.length + " multiple choice, " + reveal.length + " think-then-reveal; " +
  stillGap.length + " levels left without one on purpose. */\n" +
  "window.CHECKPOINTS = " + JSON.stringify(out) + ";\n";
fs.writeFileSync(path.join(D, "checkpoints.js"), body);
fs.writeFileSync(path.join(__dirname, "checkpoint-gap.json"), JSON.stringify(stillGap, null, 1));
console.log("levels=" + levels + " | mcq=" + picked.length + " | reveal=" + reveal.length +
  " | still gap=" + stillGap.length);
console.log("dropped from mcq: index-style=" + droppedIndex + " answer-leak=" + droppedLeak +
  " chapter-title options=" + droppedTitle);
console.log("open bank: usable=" + openUsable + " rejected=" + openDropped);
const topicsWith = new Set(picked.concat(reveal).map(p => p.tid));
console.log("topics covered=" + topicsWith.size + " of " + Object.keys(T).length);
const sample = picked.slice(0, 3).map(p => "  mcq  " + p.tid + " L" + p.n + " | " + p.q.q.slice(0, 55));
const sample2 = reveal.slice(0, 3).map(r => "  reveal " + r.tid + " L" + r.n + " | " + r.q.q.slice(0, 55));
sample.concat(sample2).forEach(s => console.log(s));
