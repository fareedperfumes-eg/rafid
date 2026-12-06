/* ==========================================================================
   Build the retrieval index the tutor page reads.

     node tools/build-tutor-index.js

   Reads every data/topic-*.js (the chapters), the curriculum order in
   data/curriculum-*.js, the library index in library/library-index.json, and
   writes:

     data/tutor-index.js

   Nothing is written here that is not already in the platform: each passage
   is a copy of a chapter's own text (a lesson level, a worked example, or the
   chapter's summary and terms), with the chapter id kept so every answer can
   point back to the chapter that says it. The calculators declared below are
   checked against the chapter's own formula blocks: the build fails if a
   formula line is not found word for word in the chapter it is attributed to.

   Keys, kept short because the file ships to the browser:
     c  chapter id      ch  chapter number (curriculum order)   tch track number
     k  passage kind    l   lesson level (1..3), 0 for example/chapter
     x  text (ar)       y   text (en)
     e  the chapter's equations, verbatim, with their own captions
   ========================================================================== */
"use strict";

var fs = require("fs");
var path = require("path");
var vm = require("vm");

var ROOT = path.resolve(__dirname, "..");
var DATA = path.join(ROOT, "data");

/* ---------- load the site data the same way the pages do ---------- */
function load(names) {
  var sandbox = { window: {} };
  vm.createContext(sandbox);
  names.forEach(function (f) {
    var file = path.join(DATA, f);
    if (!fs.existsSync(file)) return;
    try {
      vm.runInContext(fs.readFileSync(file, "utf8"), sandbox, { filename: f });
    } catch (e) {
      console.error("skipped " + f + ": " + e.message);
    }
  });
  return sandbox;
}

var CTX = load(["brand.js", "levels.js", "curriculum-a.js", "curriculum-b.js", "curriculum-gen.js"]);

fs.readdirSync(DATA)
  .filter(function (f) { return /^topic-.*\.js$/.test(f); })
  .sort()
  .forEach(function (f) {
    try {
      vm.runInContext(fs.readFileSync(path.join(DATA, f), "utf8"), CTX, { filename: f });
    } catch (e) {
      console.error("skipped " + f + ": " + e.message);
    }
  });

var W = CTX.window;

var TOPICS = W.TOPICS || [];
var TC = W.TOPIC_CONTENT || {};
var TRACKS = W.TRACKS || [];

function trackName(id) {
  for (var i = 0; i < TRACKS.length; i++) if (TRACKS[i].id === id) return TRACKS[i].title || {};
  return { ar: "", en: "" };
}

/* ---------- text helpers ---------- */
function clean(s) {
  return String(s == null ? "" : s)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}
function pick(o) {
  if (o == null) return "";
  if (typeof o === "string") return o;
  return o.ar || o.en || "";
}

/* One lesson block as text, in both languages, block order kept. Each line
   carries a one-letter kind so the page can set a heading as a heading and an
   equation as an equation: h heading, p paragraph, f formula, l list item,
   c callout, r table row. */
function blockLines(b) {
  var ar = [], en = [];
  function push(kind, a, e) {
    if (a) ar.push(kind + ":" + clean(a));
    if (e) en.push(kind + ":" + clean(e));
  }
  switch (b.t) {
    case "h": case "h3": push("h", b.ar, b.en); break;
    case "p": push("p", b.ar, b.en); break;
    case "ul": case "ol":
      (b.items || []).forEach(function (it) {
        if (typeof it === "string") push("l", it, "");
        else push("l", it.ar, it.en);
      });
      break;
    case "formula":
      push("f", (b.lines || []).join("  ·  "), (b.lines || []).join("  ·  "));
      if (b.cap) push("p", b.cap.ar, b.cap.en);
      break;
    case "callout":
      push("c", (b.title && b.title.ar ? b.title.ar + ": " : "") + (b.ar || ""),
                (b.title && b.title.en ? b.title.en + ": " : "") + (b.en || ""));
      break;
    case "table":
      (b.rows || []).forEach(function (row) {
        push("r", (row || []).map(function (c) { return typeof c === "string" ? c : (c.ar || ""); }).join(" | "),
                  (row || []).map(function (c) { return typeof c === "string" ? c : (c.en || ""); }).join(" | "));
      });
      if (b.cap) push("p", b.cap.ar, b.cap.en);
      break;
    case "figure":
      break;
    default:
      push("p", b.ar, b.en);
  }
  return { ar: ar, en: en };
}

function lessonLines(lesson) {
  var ar = [], en = [];
  var skip = false;   /* the chapter's term list is a glossary, not an answer */
  (lesson.blocks || []).forEach(function (b) {
    if (b.t === "h" || b.t === "h3") skip = /مصطلحات/.test(b.ar || "");
    if (skip) return;
    /* figures are named in the chapter but drawn in the printed volume: the
       caption alone is not an answer, so it is not indexed as one */
    if (b.t === "figure") return;
    if (b.ar && /^لوحة من المجلد/.test(b.ar)) return;
    var t = blockLines(b);
    /* the printed volume's figures are named here but drawn there: the
       placeholder sentence is not lesson text */
    t.ar.forEach(function (x) { if (!/لوحة من المجلد|الرسم في المجلد المطبوع/.test(x)) ar.push(x); });
    t.en.forEach(function (x) { if (!/لوحة من المجلد|الرسم في المجلد المطبوع/.test(x)) en.push(x); });
  });
  return { ar: ar, en: en };
}

/* The chapter's equations: unique lines with the chapter's own caption. */
function chapterFormulas(topic) {
  var seen = {}, out = [];
  topic.levels.forEach(function (L) {
    ((L.lesson && L.lesson.blocks) || []).forEach(function (b) {
      if (b.t !== "formula" || !b.lines || !b.lines.length) return;
      var key = b.lines.join("|");
      if (seen[key]) return;
      seen[key] = 1;
      out.push({
        lines: b.lines.slice(),
        ar: (b.cap && b.cap.ar) || "",
        en: (b.cap && b.cap.en) || ""
      });
    });
  });
  return out;
}

function exampleText(ex) {
  if (!ex) return null;
  var ar = [], en = [];
  function push(kind, a, e) {
    if (a) ar.push(kind + ":" + clean(a));
    if (e) en.push(kind + ":" + clean(e));
  }
  if (ex.title) push("h", ex.title.ar, ex.title.en);
  if (ex.lead) push("p", ex.lead.ar, ex.lead.en);
  (ex.given || []).forEach(function (g) {
    push("l", ((g.k && g.k.ar) || "") + ": " + g.v, ((g.k && g.k.en) || "") + ": " + g.v);
  });
  (ex.steps || []).forEach(function (s) {
    push("p", ((s.h && s.h.ar) || "") + " — " + (s.calc || []).join(" ; ") + (s.note && s.note.ar ? " (" + s.note.ar + ")" : ""),
             ((s.h && s.h.en) || "") + " — " + (s.calc || []).join(" ; ") + (s.note && s.note.en ? " (" + s.note.en + ")" : ""));
  });
  if (ex.sensitivity) {
    var t = ex.sensitivity;
    if (t.title) push("h", t.title.ar, t.title.en);
    (t.rows || []).forEach(function (row) {
      push("r", row.map(function (c) { return typeof c === "string" ? c : (c.ar || ""); }).join(" | "),
                row.map(function (c) { return typeof c === "string" ? c : (c.en || ""); }).join(" | "));
    });
  }
  if (ex.verdict) push("p", ex.verdict.ar, ex.verdict.en);
  return {
    ar: ar.join("\n"),
    en: en.join("\n"),
    given: (ex.given || []).map(function (g) { return { k: pick(g.k), v: g.v }; }),
    steps: (ex.steps || []).map(function (s) { return { h: pick(s.h), calc: s.calc || [], note: pick(s.note) }; })
  };
}

/* ---------- chapters in curriculum order ---------- */
var built = TOPICS.filter(function (t) { return t.status === "built" && TC[t.id]; });
var seen = {};
built = built.filter(function (t) { if (seen[t.id]) return false; seen[t.id] = 1; return true; });
/* any chapter file the curriculum does not list still gets an entry */
Object.keys(TC).forEach(function (id) {
  if (seen[id]) return;
  seen[id] = 1;
  built.push({ id: id, track: TC[id].track || "", status: "built", title: TC[id].title || {} });
});

var trackCount = {};
var chapters = built.map(function (t, i) {
  var c = TC[t.id];
  trackCount[t.track] = (trackCount[t.track] || 0) + 1;
  var tr = trackName(t.track);
  return {
    id: t.id,
    ch: i + 1,
    tch: trackCount[t.track],
    track: t.track || "",
    trackAr: tr.ar || "",
    trackEn: tr.en || "",
    titleAr: (c.title && c.title.ar) || "",
    titleEn: (c.title && c.title.en) || "",
    summaryAr: (c.summary && c.summary.ar) || "",
    summaryEn: (c.summary && c.summary.en) || "",
    href: "topic.html?topic=" + t.id,
    levels: (c.levels || []).map(function (L) { return L.n; }),
    bank: (c.bank || []).length,
    exLevel: (function () {
      for (var i = 0; i < (c.levels || []).length; i++) if (c.levels[i].example) return c.levels[i].n;
      return 0;
    })(),
    exTitle: (function () {
      for (var i = 0; i < (c.levels || []).length; i++) if (c.levels[i].example) return pick(c.levels[i].example.title);
      return "";
    })(),
    e: chapterFormulas(c)
  };
});

/* ---------- passages ---------- */
var passages = [];
chapters.forEach(function (ch) {
  var c = TC[ch.id];
  (c.levels || []).forEach(function (L) {
    var lines = lessonLines(L.lesson || {});
    /* the lesson's own prose only: the goal sentence repeats across chapters
       and would answer everything with "you read chapter X" */
    var ar = lines.ar.filter(Boolean).join("\n");
    var en = lines.en.filter(Boolean).join("\n");
    passages.push({
      p: ch.id + ":L" + L.n,
      c: ch.id,
      k: "lesson",
      l: L.n,
      t: ch.titleAr,
      x: ar,
      y: en
    });
  });

  var ex = null;
  (c.levels || []).forEach(function (L) { if (!ex && L.example) ex = L.example; });
  var ext = exampleText(ex);
  if (ext) {
    passages.push({
      p: ch.id + ":ex",
      c: ch.id,
      k: "example",
      l: 0,
      t: ch.titleAr + " — " + pick(ex.title),
      x: ext.ar,
      y: ext.en,
      example: { given: ext.given, steps: ext.steps }
    });
  }

  var terms = [];
  (c.levels || []).forEach(function (L) {
    ((L.lesson && L.lesson.blocks) || []).forEach(function (b) {
      if (b.t === "h" && /مصطلحات/.test(b.ar || "")) {
        var idx = (L.lesson.blocks || []).indexOf(b);
        var next = (L.lesson.blocks || [])[idx + 1];
        if (next && (next.t === "ul" || next.t === "ol")) {
          (next.items || []).forEach(function (it) { terms.push(clean(pick(it))); });
        }
      }
    });
  });
  var uniqTerms = [];
  terms.forEach(function (t) { if (t && uniqTerms.indexOf(t) === -1) uniqTerms.push(t); });

  passages.push({
    p: ch.id + ":ch",
    c: ch.id,
    k: "chapter",
    l: 0,
    t: ch.titleAr,
    x: [ch.summaryAr].filter(Boolean).join("\n"),
    y: [ch.summaryEn].filter(Boolean).join("\n"),
    kw: uniqTerms.join(" · ")
  });
});

/* ---------- the calculators ----------
   Each one names the chapter it belongs to and the chapter's own formula
   lines, which are checked against the chapter file below. The arithmetic in
   assets/js/tutor.js implements exactly those lines. */
var CALCS = [
  {
    id: "manning-q",
    chapter: "wsgv106",
    ar: "تصرف قناة مفتوحة بمعادلة مانينغ (مقطع شبه منحرف)",
    en: "Discharge of an open channel by Manning (trapezoidal section)",
    keys: ["تصرف", "مانينغ", "قناة", "تصرف القناة", "ماننج", "discharge", "manning"],
    needs: ["قناة", "مانينغ"],
    asks: ["التصرف", "التدفق", "discharge"],
    formula: ["Q = (1/n) A R^(2/3) S^(1/2)", "R = A / P", "A = b y + z y²", "P = b + 2 y √(1 + z²)"],
    fields: [
      { k: "b", ar: "عرض القاع b", en: "bed width b", unit: "m", aliases: ["b", "عرض القاع", "عرض قاع", "العرض", "قاع"] },
      { k: "y", ar: "عمق الماء y", en: "flow depth y", unit: "m", aliases: ["y", "عمق الماء", "العمق"] },
      { k: "z", ar: "ميل الجوانب z (أفقي لكل 1 رأسي)", en: "side slope z", unit: "-", aliases: ["z", "ميل الجوانب", "ميل جانبي", "الميل الجانبي"] },
      { k: "n", ar: "معامل الخشونة n", en: "roughness n", unit: "-", aliases: ["n", "معامل الخشونة", "الخشونة"] },
      { k: "S", ar: "ميل خط الطاقة S", en: "energy slope S", unit: "m/m", aliases: ["s", "ميل خط الطاقة", "الميل", "ميل القاع"] }
    ]
  },
  {
    id: "manning-y",
    chapter: "wsgv106",
    ar: "العمق الطبيعي في قناة مفتوحة لتصرف معلوم",
    en: "Normal depth in an open channel for a known discharge",
    keys: ["عمق طبيعي", "العمق الطبيعي", "عمق الماء", "قناة", "normal depth"],
    needs: ["عمق"],
    asks: ["العمق الطبيعي", "عمق الماء", "normal depth"],
    formula: ["Q = (1/n) A R^(2/3) S^(1/2)", "R = A / P", "A = b y + z y²", "P = b + 2 y √(1 + z²)"],
    fields: [
      { k: "Q", ar: "التصرف Q", en: "discharge Q", unit: "m³/s", aliases: ["q", "التصرف"] },
      { k: "b", ar: "عرض القاع b", en: "bed width b", unit: "m", aliases: ["b", "عرض القاع", "عرض قاع", "العرض", "قاع"] },
      { k: "z", ar: "ميل الجوانب z", en: "side slope z", unit: "-", aliases: ["z", "ميل الجوانب", "ميل جانبي", "الميل الجانبي"] },
      { k: "n", ar: "معامل الخشونة n", en: "roughness n", unit: "-", aliases: ["n", "معامل الخشونة", "الخشونة"] },
      { k: "S", ar: "ميل خط الطاقة S", en: "energy slope S", unit: "m/m", aliases: ["s", "ميل خط الطاقة", "الميل", "ميل القاع"] }
    ]
  },
  {
    id: "darcy-hf",
    chapter: "wsgv105",
    ar: "فقد الاحتكاك في أنبوب بدارسي-فايسباخ",
    en: "Friction loss in a pipe by Darcy-Weisbach",
    keys: ["فقد", "احتكاك", "دارسي", "فايسباخ", "أنبوب", "هيدروليكي", "friction", "darcy"],
    needs: ["فقد"],
    asks: ["فقد الاحتكاك", "الفقد", "head loss"],
    formula: ["hf = f (L/D) (V²/2g)", "f = 0.25 / [ log10 ( ε/(3.7D) + 5.74/Re^(0.9) ) ]²"],
    fields: [
      { k: "Q", ar: "التصرف Q", en: "discharge Q", unit: "m³/s", aliases: ["q", "التصرف"] },
      { k: "D", ar: "القطر الداخلي D", en: "internal diameter D", unit: "mm", aliases: ["d", "القطر"] },
      { k: "L", ar: "طول الأنبوب L", en: "pipe length L", unit: "m", aliases: ["l", "الطول"] },
      { k: "eps", ar: "الخشونة المطلقة ε", en: "absolute roughness ε", unit: "mm", aliases: ["eps", "ε", "الخشونة"] },
      { k: "nu", ar: "اللزوجة الحركية ν", en: "kinematic viscosity ν", unit: "m²/s", aliases: ["nu", "ν", "اللزوجة"], def: 1.004e-6 },
      { k: "g", ar: "تعجيل الجذب g", en: "gravity g", unit: "m/s²", aliases: ["g"], def: 9.81 }
    ]
  },
  {
    id: "hw-hf",
    chapter: "wsgv105",
    ar: "فقد الاحتكاك في أنبوب بهازن-ويليامز",
    en: "Friction loss in a pipe by Hazen-Williams",
    keys: ["هازن", "ويليامز", "فقد", "أنبوب", "hazen", "williams"],
    needs: ["فقد"],
    asks: ["الفقد", "فقد الضغط", "head loss"],
    formula: ["V = 0.849 C R^(0.63) S^(0.54)"],
    fields: [
      { k: "Q", ar: "التصرف Q", en: "discharge Q", unit: "m³/s", aliases: ["q", "التصرف"] },
      { k: "D", ar: "القطر الداخلي D", en: "internal diameter D", unit: "mm", aliases: ["d", "القطر"] },
      { k: "L", ar: "طول الأنبوب L", en: "pipe length L", unit: "m", aliases: ["l", "الطول"] },
      { k: "C", ar: "معامل هازن-ويليامز C", en: "Hazen-Williams C", unit: "-", aliases: ["c", "المعامل"] }
    ]
  },
  {
    id: "continuity",
    chapter: "wsgv104",
    ar: "الاستمرارية بين مقطعين",
    en: "Continuity between two sections",
    keys: ["استمرارية", "تصرف", "سرعة", "مقطع", "continuity"],
    needs: ["استمرارية"],
    asks: ["السرعة", "الاستمرارية"],
    formula: ["Q = A₁ V₁ = A₂ V₂"],
    fields: [
      { k: "A1", ar: "مساحة المقطع الأول A₁", en: "area A₁", unit: "m²", aliases: ["a1", "a₁", "مساحة المقطع الأول"] },
      { k: "V1", ar: "السرعة الأولى V₁", en: "velocity V₁", unit: "m/s", aliases: ["v1", "v₁", "السرعة الأولى"] },
      { k: "A2", ar: "مساحة المقطع الثاني A₂", en: "area A₂", unit: "m²", aliases: ["a2", "a₂", "مساحة المقطع الثاني"] }
    ]
  },
  {
    id: "jump",
    chapter: "wsgv106",
    ar: "العمق المترافق للقفزة المائية",
    en: "Sequent depth of a hydraulic jump",
    keys: ["قفزة", "مائية", "مترافق", "فرود", "jump", "froude"],
    needs: ["قفزة"],
    asks: ["العمق المترافق", "المترافق", "sequent"],
    formula: ["y₂/y₁ = 0.5 ( √(1 + 8 Fr₁²) − 1 )", "Fr = V / √(g D)"],
    fields: [
      { k: "b", ar: "عرض القناة b", en: "channel width b", unit: "m", aliases: ["b", "العرض", "عرض القناة"] },
      { k: "y1", ar: "العمق قبل القفزة y₁", en: "depth before the jump y₁", unit: "m", aliases: ["y1", "y₁", "العمق قبل القفزة"] },
      { k: "V1", ar: "السرعة قبل القفزة V₁", en: "velocity before the jump V₁", unit: "m/s", aliases: ["v1", "v₁", "السرعة قبل القفزة"] },
      { k: "g", ar: "تعجيل الجذب g", en: "gravity g", unit: "m/s²", aliases: ["g"], def: 9.81 }
    ]
  },
  {
    id: "seepage-pond",
    chapter: "cl-seepage",
    ar: "معدل التسرب من تجربة الحوض",
    en: "Seepage rate from a ponding test",
    keys: ["تسرب", "حوض", "قناة", "seepage", "pond"],
    needs: ["تسرب"],
    asks: ["معدل التسرب", "التسرب", "seepage"],
    formula: ["q_s = (A_water × Δh) / (Δt × A_w)", "P = b + 2y √(1 + m²)", "A_w = P × L"],
    fields: [
      { k: "Aw_water", ar: "مساحة سطح الماء في الحوض A_water", en: "water surface area A_water", unit: "m²", aliases: ["a_water", "مساحة سطح الماء"] },
      { k: "dh", ar: "الهبوط Δh", en: "drop Δh", unit: "m", aliases: ["Δh", "dh", "الهبوط"] },
      { k: "dt", ar: "الزمن Δt", en: "time Δt", unit: "day", aliases: ["Δt", "dt", "الزمن"] },
      { k: "Aw", ar: "المساحة المبللة A_w", en: "wetted area A_w", unit: "m²", aliases: ["a_w", "المساحة المبللة"] }
    ]
  },
  {
    id: "gw-darcy",
    chapter: "gw-darcy",
    ar: "التصرف في الوسط المسامي بقانون دارسي",
    en: "Flow through porous media by Darcy's law",
    keys: ["دارسي", "جوفي", "موصلية", "تدرج", "مياه جوفية", "darcy", "aquifer"],
    needs: ["دارسي"],
    asks: ["التصرف", "discharge"],
    formula: ["Q = K · i · A", "i = Δh / L"],
    fields: [
      { k: "K", ar: "الموصلية الهيدروليكية K", en: "hydraulic conductivity K", unit: "m/day", aliases: ["k", "الموصلية"] },
      { k: "dh", ar: "فرق المنسوب Δh", en: "head difference Δh", unit: "m", aliases: ["Δh", "dh", "فرق المنسوب"] },
      { k: "L", ar: "طول المسار L", en: "path length L", unit: "m", aliases: ["l", "الطول"] },
      { k: "A", ar: "مساحة المقطع A", en: "cross-section area A", unit: "m²", aliases: ["a", "المساحة"] }
    ]
  }
];

/* every formula a calculator attributes to a chapter must be in that chapter */
var problems = [];
CALCS.forEach(function (calc) {
  var c = TC[calc.chapter];
  if (!c) { problems.push(calc.id + ": chapter " + calc.chapter + " not found"); return; }
  var all = [];
  chapterFormulas(c).forEach(function (f) { f.lines.forEach(function (l) { all.push(l.replace(/\s+/g, " ").trim()); }); });
  calc.formula.forEach(function (line) {
    var want = line.replace(/\s+/g, " ").trim();
    if (all.indexOf(want) === -1) problems.push(calc.id + ": formula not in " + calc.chapter + ": " + want);
  });
});
if (problems.length) {
  console.error("build stopped, formulas do not match their chapters:\n  " + problems.join("\n  "));
  process.exit(1);
}

CALCS.forEach(function (calc) {
  var c = TC[calc.chapter];
  var chapter = chapters.filter(function (x) { return x.id === calc.chapter; })[0];
  calc.ch = chapter ? chapter.ch : 0;
  calc.titleAr = (c.title && c.title.ar) || "";
  calc.href = "topic.html?topic=" + calc.chapter;
  /* the chapter's own caption for each formula, for the answer panel */
  var caps = {};
  chapterFormulas(c).forEach(function (f) { caps[f.lines.join("|")] = { ar: f.ar, en: f.en }; });
  calc.captions = calc.formula.map(function (l) { return caps[l] || { ar: "", en: "" }; });
});

/* ---------- the library index (titles only; it is a shelf, not a lesson) ---------- */
var library = [];
try {
  var lib = JSON.parse(fs.readFileSync(path.join(ROOT, "library", "library-index.json"), "utf8"));
  library = (lib.items || []).map(function (it) {
    return { t: it.t || "", sp: it.sp || "", ty: it.ty || "", src: it.src || "", tr: it.tr || [] };
  });
} catch (e) {
  console.error("library index not read: " + e.message);
}

/* ---------- counts, taken from the files rather than typed ---------- */
function countFile(file, key) {
  try {
    var sb = { window: {} };
    vm.createContext(sb);
    vm.runInContext(fs.readFileSync(path.join(DATA, file), "utf8"), sb, { filename: file });
    var o = sb.window[key];
    return (o && o.count) || 0;
  } catch (e) { return 0; }
}
var bankCount = countFile("bank-index.js", "BANK_INDEX");
var examCount = countFile("exam-index.js", "EXAM_INDEX");
var lessonCount = passages.filter(function (p) { return p.k === "lesson"; }).length;
var exampleCount = passages.filter(function (p) { return p.k === "example"; }).length;

/* a passage with no prose is not an answer: figure placeholders and empty
   level files would only match on their title */
passages = passages.filter(function (p) { return (p.x || "").length >= 60; });

var out = {
  v: 1,
  built: new Date().toISOString().slice(0, 10),
  meta: {
    chapters: chapters.length,
    lessons: lessonCount,
    examples: exampleCount,
    bank: bankCount + examCount,
    bankOpen: bankCount,
    bankExam: examCount,
    library: library.length,
    passages: passages.length,
    calcs: CALCS.length
  },
  chapters: chapters,
  passages: passages,
  calcs: CALCS,
  library: library
};

var header = "/* Generated by tools/build-tutor-index.js - do not edit by hand.\n" +
  "   " + chapters.length + " chapters, " + lessonCount + " lesson passages, " + exampleCount +
  " worked examples, " + (bankCount + examCount) + " bank items, " + library.length + " library entries.\n" +
  "   Re-run `node tools/build-tutor-index.js` after changing any chapter file. */\n";

fs.writeFileSync(path.join(DATA, "tutor-index.js"), header + "window.TUTOR_INDEX = " + JSON.stringify(out) + ";\n", "utf8");

/* The counts the tutor page prints under the question box. The index is 1.3 MB
   and loads lazily, so the page used to print its zero defaults ("0 فصلًا")
   until the index arrived, and never corrected itself. These counts are the
   index's own meta, in a file small enough to load with the page. */
fs.writeFileSync(path.join(DATA, "tutor-meta.js"),
  "/* Generated by tools/build-tutor-index.js - do not edit by hand.\n" +
  "   The index's own counts, small enough to load with the page. */\n" +
  "window.TUTOR_META = " + JSON.stringify(out.meta) + ";\n", "utf8");

console.log("data/tutor-index.js written");
console.log("  chapters " + chapters.length + " · lessons " + lessonCount + " · examples " + exampleCount +
  " · bank " + (bankCount + examCount) + " · library " + library.length + " · calcs " + CALCS.length);
console.log("  size " + (fs.statSync(path.join(DATA, "tutor-index.js")).size / 1e6).toFixed(2) + " MB");
