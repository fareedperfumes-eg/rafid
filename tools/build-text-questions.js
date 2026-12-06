/* Questions generated from a chapter's own text.
   Every answer is a phrase that exists literally in the chapter, so it cannot
   be wrong; the worst case is an easy question. Nothing here is merged into
   the original exam pool: it lands in data/text-questions.js as its own bank,
   and every item records the chapter, level and paragraph it came from.
   Run: node tools/build-text-questions.js [chapterId] [--show N] */
const fs = require("fs"), vm = require("vm"), path = require("path");
const D = path.join(__dirname, "..", "data");
const args = process.argv.slice(2);
const only = args.find(a => !a.startsWith("--"));
const showN = Number((args.find(a => a.startsWith("--show=")) || "").split("=")[1] || 0);

const W = { window: {} };
vm.createContext(W);
for (const f of fs.readdirSync(D).filter(f => /^topic-.*\.js$/.test(f)).sort()) {
  vm.runInContext(fs.readFileSync(path.join(D, f), "utf8"), W, { filename: f });
}
vm.runInContext(fs.readFileSync(path.join(D, "topic-status.js"), "utf8"), W);
const T = W.window.TOPIC_CONTENT, DRAFT = W.window.TOPIC_DRAFT || {};

const clean = s => String(s || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const norm = s => clean(s).replace(/[إأآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
const count = (hay, needle) => {
  if (!needle) return 0;
  const h = norm(hay), n = norm(needle);
  let i = 0, c = 0;
  while ((i = h.indexOf(n, i)) !== -1) { c++; i += n.length; }
  return c;
};

function chapterBlocks(t) {
  const out = [];
  let lastHeading = "";
  (t.levels || []).forEach(l => {
    ((l.lesson || {}).blocks || []).forEach((b, bi) => {
      if (b.t === "h" || b.t === "h3") lastHeading = clean(b.ar || "");
      if (b.t === "p" || b.t === "callout") {
        clean(b.ar || "").split(/(?<=[.!؟])\s+/).forEach((s, si) => {
          if (s.length >= 40) out.push({ kind: "sentence", text: s, level: l.n, block: bi, sentence: si });
        });
      } else if (b.t === "ul") {
        (b.items || []).forEach((it, ii) => {
          const line = clean(it.ar || "");
          const m = /^(.{12,90}?):\s*(.{15,})$/.exec(line);
          if (m) out.push({ kind: "rule", head: m[1], tail: m[2].replace(/[.؟]$/, ""), level: l.n, block: bi, item: ii });
        });
      } else if (b.t === "formula") {
        const lines = (b.lines || []).filter(x => String(x).indexOf("=") > 0);
        if (lines.length) out.push({ kind: "formula", lines, cap: clean((b.cap && b.cap.ar) || ""), level: l.n, block: bi, heading: lastHeading });
      }
    });
  });
  return out;
}

/* the sentence pool doubles as the ground truth the answers are checked against */
const chapterText = t => chapterBlocks(t).map(b =>
  b.kind === "sentence" ? b.text
  : b.kind === "rule" ? (b.head + " " + b.tail)
  : (b.lines.join(" ") + " " + b.cap)).join(" ");

const DEF = /^(.{3,60}?)\s+(?:هو|هي|يُعرف بأنه|يُعرف بـ|يُسمى|تعني|يعني)\s+(.{25,})$/;
const COND = /(إذا|عند|عندما|في الأيام|في الصيف)/;
const NUM = /(\d[\d,\.]*)\s*(%|م³\/يوم|م3\/يوم|م\/يوم|م³\/ث|م3\/ث|م³|م3|مم|متر|سنة|سنوات|يوم|ساعة)/;

function build(t, id) {
  const blocks = chapterBlocks(t);
  const text = chapterText(t);
  const items = [];
  const defs = [], nums = [], forms = [], rules = [];
  blocks.forEach(b => {
    if (b.kind === "sentence") {
      const m = DEF.exec(b.text);
      if (m) {
        const term = m[1].replace(/^[«"']|[»"']$/g, "").trim();
        const deictic = /^(هذا|هذه|ذلك|تلك|هو|هي|هم|كل|بعض|هؤلاء)\b/.test(term) || /\b(الذي|التي|الذين)\b/.test(term);
        const pred = m[2].replace(/[.؟]$/, "").trim();
        if (!deictic && term.length <= 40 && pred.length <= 90) defs.push({ term, pred, b });
      }
      const n = NUM.exec(b.text);
      if (n) nums.push({ num: n[0], value: n[1], unit: n[2], b });
    } else if (b.kind === "rule") {
      rules.push(b);
    } else {
      forms.push(b);
    }
  });

  const pick = (cands, answer) => {
    /* distractors of the same kind and the same size, with one longer and one
       shorter than the answer, so its length never gives it away */
    const a = clean(answer).length;
    const list = cands.map(clean)
      .filter(c => c && c.length <= 90 && Math.abs(c.length - a) <= Math.max(15, a * 0.9) &&
        c !== clean(answer) && c.indexOf(clean(answer)) === -1 && clean(answer).indexOf(c) === -1)
      .sort((x, y) => Math.abs(x.length - a) - Math.abs(y.length - a));
    const longer = list.filter(x => x.length > a), shorter = list.filter(x => x.length < a);
    if (!longer.length || !shorter.length) return [];
    const out = [longer[0], shorter[0]];
    list.forEach(x => { if (out.length < 3 && out.indexOf(x) === -1) out.push(x); });
    return out;
  };
  const accepted = [];                              /* wrong-option sets already used in this chapter */
  const push = (q, correct, wrongs, src) => {
    const answer = clean(correct);
    if (!answer || answer.length < 3) return;
    const stem = clean(q);
    if (count(stem, answer) > 0) return;            /* the answer is in the stem */
    if (count(text, answer) < 1) return;            /* the answer is not in the chapter */
    const wrongOpts = pick(wrongs, answer);
    if (wrongOpts.length < 2) return;
    /* a three-word answer against long options is a giveaway, not a question */
    const shortestWrong = Math.min.apply(null, wrongOpts.map(w => w.length));
    if (answer.length < shortestWrong / 3) return;
    /* two questions in one chapter sharing more than one wrong option teach
       nothing: answer one, strike out the others */
    for (let k = 0; k < accepted.length; k++) {
      const shared = wrongOpts.filter(w => accepted[k].indexOf(w) !== -1).length;
      if (shared > 1) return;
    }
    const opts = [answer].concat(wrongOpts);
    const uniq = [];
    opts.forEach(o => { if (uniq.indexOf(o) === -1) uniq.push(o); });
    if (uniq.length < 3) return;
    accepted.push(wrongOpts);
    items.push({ q: stem, o: uniq.slice(0, 3), a: 0, src });
  };

  /* 1) definitions: the predicate is the answer, other definitions are the wrong options */
  defs.forEach((d, i) => {
    if (count(text, d.pred) !== 1) return;          /* appears twice: ambiguous */
    const wrongs = defs.filter((_, j) => j !== i).map(x => x.pred);
    push("ما الذي يصف " + d.term + "؟", d.pred, wrongs.slice(0, 4), { ch: id, level: d.b.level, block: d.b.block, sentence: d.b.sentence, kind: "definition" });
  });

  /* 2) a number with a unit: the stem keeps the condition, drops the value */
  nums.forEach((n, i) => {
    if (count(text, n.value) !== 1) return;
    if (!COND.test(n.b.text)) return;
    const stem = n.b.text.replace(n.num, "…").replace(/[.؟]$/, "").replace(/[،,]\s*$/, "");
    if (stem.length < 30) return;
    const wrongs = nums.filter((_, j) => j !== i).map(x => x.num);
    push(stem + "؟", n.num, wrongs.slice(0, 4), { ch: id, level: n.b.level, block: n.b.block, sentence: n.b.sentence, kind: "number" });
  });

  /* 3) formulas: the section heading names the method, the formula is the answer */
  forms.forEach((f, i) => {
    const line = f.lines[0];
    if (count(text, line) !== 1) return;
    /* ask about the expression, not its heading: the left-hand symbol is the
       question, the right-hand side is the answer, both read off the line */
    const m = /^\s*([A-Za-z_][A-Za-z_0-9]*)\s*=\s*(.+)$/.exec(line);
    if (!m) return;
    const rhs = m[2].trim();
    if (rhs.length < 3) return;
    /* the same symbol defined twice in one chapter makes the stem ambiguous */
    const sameLhs = forms.filter(x => (/^\s*([A-Za-z_][A-Za-z_0-9]*)\s*=/.exec(x.lines[0]) || [])[1] === m[1]);
    if (sameLhs.length > 1) return;
    const wrongs = forms.map(x => (/=\s*(.+)$/.exec(x.lines[0]) || [])[1] || "")
      .map(x => x.trim())
      .filter((x, j) => x && x !== rhs && forms[j] !== f);
    push("الكمية " + m[1] + " بتتساوي إيه؟", rhs, wrongs.slice(0, 4), { ch: id, level: f.level, block: f.block, kind: "formula" });
  });

  /* 4) what the prose actually does: names the common mistake, the order, and
     where the method stops working */
  blocks.forEach(b => {
    if (b.kind !== "sentence") return;
    let m = /الخطأ الشائع[^.]{0,40}?هو\s+(.+)$/.exec(b.text);
    if (m) {
      const ans = m[1].replace(/[.؟]$/, "").trim();
      const wrongs = blocks.filter(x => x.kind === "sentence" && /الصحيح|الشرط/.test(x.text))
        .map(x => x.text.replace(/[.؟]$/, "")).slice(0, 3);
      push("ما الخطأ الشائع في هذا الموضوع؟", ans, wrongs, { ch: id, level: b.level, block: b.block, sentence: b.sentence, kind: "mistake" });
      return;
    }
    m = /الترتيب الصحيح[^:]{0,20}:\s*(.+)$/.exec(b.text);
    if (m) {
      const ans = m[1].replace(/[.؟]$/, "").trim();
      const wrongs = blocks.filter(x => x.kind === "sentence" && /نبدأ|يبدأ/.test(x.text))
        .map(x => x.text.replace(/[.؟]$/, "")).slice(0, 3);
      push("ما الترتيب الصحيح للعمل؟", ans, wrongs, { ch: id, level: b.level, block: b.block, sentence: b.sentence, kind: "order" });
    }
  });
  rules.forEach((r, i) => {
    if (!/لا تصلح|لا تحسب|لا تعطي|حدود/.test(r.tail)) return;
    const wrongs = rules.filter((_, j) => j !== i).map(x => x.tail);
    push(r.head + "، إمتى الطريقة مش بتنفع؟", r.tail, wrongs.slice(0, 4), { ch: id, level: r.level, block: r.block, kind: "limit" });
  });

  /* 5) decision rules written as "condition: decision" in the chapter's lists */
  rules.forEach((r, i) => {
    if (count(text, r.tail) !== 1) return;
    const wrongs = rules.filter((_, j) => j !== i).map(x => x.tail);
    push(r.head + "، فما القرار؟", r.tail, wrongs.slice(0, 4), { ch: id, level: r.level, block: r.block, kind: "rule" });
  });

  return items;
}

const chapters = only ? [only] : Object.keys(T).filter(id => !DRAFT[id]).sort();
const bank = [];
chapters.forEach(id => {
  const t = T[id];
  if (!t) return;
  build(t, id).forEach((it, i) => bank.push(Object.assign({ i: id + "-t" + (i + 1), t: id, tr: t.track }, it)));
});

const meta = {
  built_at: new Date().toISOString().slice(0, 10),
  rule_ar: "كل جواب موجود حرفيًا في نص الفصل، والسؤال بيترفض لو الجواب مش في النص، أو موجود في نص السؤال، أو متكرر في الفصل أكتر من مرة بشكل يخلي الغموض.",
  rule_en: "Every answer exists literally in the chapter text. A question is rejected if its answer is absent from the chapter, present in its own stem, or repeated in the chapter in a way that makes it ambiguous.",
  bank: "مولّد من النص",
  chapters: chapters.length,
  count: bank.length
};

const file = path.join(D, "text-questions.js");
fs.writeFileSync(file, "/* مولّد من نص الفصول — لا يُدمج في بنك الامتحان. " + meta.count + " سؤال من " + meta.chapters + " فصل، يوم " + meta.built_at + " */\n" +
  "window.TEXT_QUESTIONS = " + JSON.stringify({ meta, items: bank }) + ";\n", "utf8");
console.log(JSON.stringify(meta));
if (showN) bank.slice(0, showN).forEach((it, k) => {
  console.log("\n" + (k + 1) + ") " + it.q);
  it.o.forEach((o, j) => console.log("   " + (j === it.a ? "*" : "-") + " " + o));
  console.log("   src: " + it.src.ch + " L" + it.src.level + " b" + it.src.block + " · " + it.src.kind);
});
