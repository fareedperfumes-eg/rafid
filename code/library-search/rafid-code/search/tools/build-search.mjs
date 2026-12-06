#!/usr/bin/env node
/* ==========================================================================
   build-search.mjs — يبني فهرس البحث الموحّد لموقع رافد.

   يقرأ ملفات البيانات كما هي في المتصفح (نفس window.*)، ويجمع منها:
   الدروس، بنك الأسئلة والامتحانات والت drills، المكتبة الهندسية، المراجع،
   مجلداتنا، المسارات، المستويات، والمشروعات (حالات القرار).

   التطبيع والتقطيع من assets/js/search-core.js نفسه — ملف واحد يستخدمه
   المولّد والمتصفح، فلا يختلف الاثنان.

   الاستخدام:
     node tools/build-search.mjs                 # يكتب data/search-unified.js
     node tools/build-search.mjs --stats out.json
     node tools/build-search.mjs --no-questions  # فهرس بلا بنك الأسئلة (أخف)
     node tools/build-search.mjs --library-index path/to/library-index.json
   ========================================================================== */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const core = require(path.join(ROOT, "assets/js/search-core.js"));
const { normalize } = core;

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const opt = (name, def) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};

/* ------------------------------------------------------------- تحميل البيانات */
const sandbox = { window: {}, console, performance: { now: () => Date.now() } };
sandbox.window.window = sandbox.window;
vm.createContext(sandbox);

function run(file) {
  const p = path.join(ROOT, file);
  if (!fs.existsSync(p)) return false;
  try {
    vm.runInContext(fs.readFileSync(p, "utf8"), sandbox, { filename: file });
    return true;
  } catch (e) {
    console.warn("  ! " + file + ": " + e.message);
    return false;
  }
}

const base = [
  "data/brand.js", "data/levels.js", "data/spine.js",
  "data/curriculum-a.js", "data/curriculum-b.js", "data/curriculum-gen.js",
  "data/references.js", "data/bundles.js", "data/library.js", "data/shelf.js"
];
base.forEach(run);

const topicFiles = fs.readdirSync(path.join(ROOT, "data"))
  .filter((f) => /^topic-.*\.js$/.test(f)).sort();
topicFiles.forEach((f) => run("data/" + f));
run("data/topic-status.js");

if (!flag("--no-questions")) {
  run("data/exam-index.js");
  run("data/bank-index.js");
  run("data/drills.js");
}

const W = sandbox.window;
const TOPICS = W.TOPICS || [];
const TRACKS = W.TRACKS || [];
const SPINE = W.SPINE || { levels: {} };
const CONTENT = W.TOPIC_CONTENT || {};
const SHELF = W.SHELF || [];
const REFS = W.REFS || [];
const VOLUMES = W.VOLUMES || [];
const BANK = W.BANK_INDEX || { items: [], topics: [] };
const EXAM = W.EXAM_INDEX || { items: [] };
const DRILLS = W.DRILLS || [];

/* --------------------------------------------------------------- أدوات نص */
function collect(obj, lang, out, depth = 0) {
  if (out.length > 400 || depth > 12 || obj === null || obj === undefined) return out;
  if (typeof obj === "string") return out;
  if (Array.isArray(obj)) {
    for (const v of obj) collect(v, lang, out, depth + 1);
    return out;
  }
  if (typeof obj === "object") {
    for (const k of Object.keys(obj)) {
      if (k === lang && typeof obj[k] === "string") out.push(obj[k]);
      else if (typeof obj[k] === "object") collect(obj[k], lang, out, depth + 1);
    }
  }
  return out;
}

function clean(s) {
  return String(s || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&[a-z]+;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function textOf(obj, lang, cap) {
  const t = clean(collect(obj, lang, []).join(" "));
  return cap && t.length > cap ? t.slice(0, cap) : t;
}

/* نص الدرس للبحث: المصطلحات أولًا.
   العناوين والأهداف والملخص تحمل المفردات (مانينغ، دارسي، القفزة…)، والمتن
   يطول فيُقطع. نجمع العناوين القصيرة أولًا ثم بقية النص، فنضمن أن المصطلح
   موجود في الفهرس ولو كان في آخر الفصل. */
function lessonText(c, lang, cap) {
  const short = [], long = [];
  (function walk(o) {
    if (!o || typeof o !== "object") return;
    if (Array.isArray(o)) { o.forEach(walk); return; }
    for (const k of Object.keys(o)) {
      if (k === lang && typeof o[k] === "string") {
        (o[k].length <= 140 ? short : long).push(o[k]);
      } else if (typeof o[k] === "object") walk(o[k]);
    }
  })(c);
  const heads = short.join(" ");
  const rest = long.join(" ");
  const merged = clean(heads + " " + rest);
  return merged.length > cap ? merged.slice(0, cap) : merged;
}

function cut(s, n) {
  s = clean(s);
  return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, "") : s;
}

/* --------------------------------------------------------------- الوثائق */
const docs = [];
const counts = {};
function add(ty, title, url, crumb, arBody, enBody) {
  const t = cut(title, 220);
  if (!t) return;
  docs.push([t, url, ty, cut(crumb, 90), arBody || "", enBody || ""]);
  counts[ty] = (counts[ty] || 0) + 1;
}

const trackName = (id) => {
  const tr = TRACKS.find((x) => x.id === id);
  return tr ? (tr.title.ar || tr.title.en || id) : id;
};

const topicById = new Map(TOPICS.map((t) => [t.id, t]));
/* chapters with no prose are not studyable yet; they stay out of search */
const DRAFT = W.TOPIC_DRAFT || {};
const isDraft = (id) => !!DRAFT[id];
const bankTopicTitle = new Map((BANK.topics || []).map((t) => [t.id, t.title]));

/* 1) الدروس: كل موضوع له محتوى مكتوب */
Object.keys(CONTENT).forEach((id) => {
  if (isDraft(id)) return;
  const c = CONTENT[id];
  const t = c.title || (topicById.get(id) || {}).title || { ar: id, en: "" };
  const arBody = lessonText(c, "ar", 1500);
  const enBody = lessonText(c, "en", 700);
  add("lesson", t.ar || t.en, "topic.html?topic=" + encodeURIComponent(id),
    trackName(c.track || (topicById.get(id) || {}).track), arBody, enBody);
});

/* 2) المشروعات: حالات القرار في المستوى الثالث */
Object.keys(CONTENT).forEach((id) => {
  if (isDraft(id)) return;
  const c = CONTENT[id];
  const l3 = (c.levels || []).find((l) => l.decision) || (c.levels || [])[2];
  if (!l3 || !l3.decision) return;
  const t = c.title || {};
  add("project", (t.ar || id) + " — حالة قرار", "topic.html?topic=" + encodeURIComponent(id) + "&level=3",
    "المشروعات · " + trackName(c.track), textOf(l3.decision, "ar", 260), textOf(l3.decision, "en", 120));
});

/* 3) المكتبة الهندسية */
const libArg = opt("--library-index", "");
if (libArg && fs.existsSync(libArg)) {
  const lib = JSON.parse(fs.readFileSync(libArg, "utf8"));
  for (const it of lib.items || []) {
    add("library", it.t, "shelf.html?spec=" + encodeURIComponent(it.sp),
      "المكتبة · " + it.sp + " · " + ((lib.types[it.ty] || {}).ar || it.ty),
      clean([it.au, it.note, it.spEn].filter(Boolean).join(" ")),
      clean([it.spEn, (lib.types[it.ty] || {}).en || ""].filter(Boolean).join(" ")));
  }
} else {
  SHELF.forEach((r) => {
    add("library", r.t, "shelf.html?spec=" + encodeURIComponent(r.sp),
      "المكتبة · " + r.sp + " · " + r.ty,
      clean([r.au, r.note].filter(Boolean).join(" ")), "");
  });
}

/* 4) المراجع الخارجية */
REFS.forEach((r) => {
  add("reference", (r.title || {}).ar || (r.title || {}).en || r.id, "reference.html?id=" + encodeURIComponent(r.id),
    "المراجع · " + (((r.author || {}).ar) || ""),
    clean([(r.covers || {}).ar, (r.author || {}).ar].filter(Boolean).join(" ")),
    clean([(r.title || {}).en, r.origTitle, (r.covers || {}).en].filter(Boolean).join(" ")));
});

/* 5) مجلداتنا */
VOLUMES.forEach((v) => {
  add("volume", (v.title || {}).ar || v.id, "volume.html?id=" + encodeURIComponent(v.id),
    "مجلداتنا · " + ((v.series || {}).ar || ""),
    textOf(v, "ar", 500), textOf(v, "en", 300));
});

/* 6) المسارات */
TRACKS.forEach((tr) => {
  add("track", (tr.title || {}).ar || tr.id, "track.html?track=" + encodeURIComponent(tr.id),
    "المسارات", clean([(tr.short || {}).ar, (tr.desc || {}).ar].filter(Boolean).join(" ")),
    clean([(tr.title || {}).en, (tr.desc || {}).en].filter(Boolean).join(" ")));
});

/* 7) المستويات */
const specName = (lvId) => {
  const s = SPINE.specialties || {};
  for (const k of Object.keys(s)) {
    const sp = s[k];
    if ((sp.levels || []).indexOf(lvId) !== -1) return sp.ar || sp.name || k;
    if (k === lvId) return sp.ar || k;
  }
  return "المستويات";
};
Object.keys(SPINE.levels || {}).forEach((id) => {
  const L = SPINE.levels[id];
  const names = (L.topics || []).map((tid) => {
    const t = topicById.get(tid);
    return t ? (t.title.ar || "") : "";
  }).filter(Boolean);
  add("level", (L.ar || id) + " — " + (L.en || ""), "level.html?lvl=" + encodeURIComponent(id),
    "المستويات · " + specName(id),
    clean([(L.sub || {}).ar, names.join(" ")].join(" ")),
    clean([(L.sub || {}).en, L.en].join(" ")));
});

/* 8) بنك الأسئلة: بنك + امتحانات + تدريبات، بلا تكرار */
if (!flag("--no-questions")) {
  const seen = new Set();
  const topicTitle = (tid) => {
    const bt = bankTopicTitle.get(tid);
    if (bt) return bt.ar || bt.en || tid;
    const t = topicById.get(tid);
    return t ? (t.title.ar || tid) : tid;
  };
  const pushQ = (tid, q, e, body, enBody, url) => {
    const key = normalize(q);
    if (!key || seen.has(key)) return;
    seen.add(key);
    add("question", q, url, topicTitle(tid), body, enBody);
  };
  (BANK.items || []).forEach((it) => {
    pushQ(it.t, it.q || "", it.e || "",
      cut([it.n, it.x].filter(Boolean).join(" "), 160),
      cut([it.e, it.m, it.y].filter(Boolean).join(" "), 200),
      "bank.html?topic=" + encodeURIComponent(it.t));
  });
  (EXAM.items || []).forEach((it) => {
    pushQ(it.t, it.q || "", it.e || "",
      cut([it.x].filter(Boolean).join(" "), 140),
      cut([it.e, it.y].filter(Boolean).join(" "), 180),
      "bank.html?topic=" + encodeURIComponent(it.t));
  });
  DRILLS.forEach((d) => {
    const q = (d.q && (d.q.ar || d.q.en)) || "";
    pushQ(d.topic || d.t || "", q, (d.q && d.q.en) || "",
      cut(((d.explain || {}).ar || ""), 140),
      cut(((d.explain || {}).en || ""), 160),
      "bank.html?topic=" + encodeURIComponent(d.topic || d.t || ""));
  });
}

/* ------------------------------------------------------------------ الكتابة */
docs.sort((a, b) => {
  const order = ["lesson", "project", "library", "volume", "reference", "track", "level", "question"];
  const d = order.indexOf(a[2]) - order.indexOf(b[2]);
  return d !== 0 ? d : a[0].localeCompare(b[0], "ar");
});

/* chapters with no prose are out of search entirely: drop every doc that
   points at one, whatever its type (lesson, question, project, level, ...) */
const draftUrl = /[?&]topic=([^&]+)/;
for (let i = docs.length - 1; i >= 0; i--) {
  const m = draftUrl.exec(docs[i][1] || "");
  if (m && DRAFT[decodeURIComponent(m[1])]) {
    counts[docs[i][2]] = (counts[docs[i][2]] || 1) - 1;
    docs.splice(i, 1);
  }
}

const payload = {
  v: 1,
  built: new Date().toISOString().slice(0, 10),
  count: docs.length,
  types: {
    lesson: { ar: "درس", en: "Lesson" },
    question: { ar: "سؤال", en: "Question" },
    library: { ar: "كتاب في المكتبة", en: "Library item" },
    reference: { ar: "مرجع خارجي", en: "Reference" },
    volume: { ar: "مجلد من كتابتنا", en: "Our volume" },
    track: { ar: "مسار", en: "Track" },
    level: { ar: "مستوى", en: "Level" },
    project: { ar: "مشروع", en: "Project" }
  },
  docs
};

const outFile = path.join(ROOT, "data/search-unified.js");
const head = "/* فهرس البحث الموحّد — مولَّد بـ tools/build-search.mjs، لا يُحرَّر يدويًا.\n" +
  "   " + docs.length + " وثيقة: " + Object.keys(counts).map((k) => k + " " + counts[k]).join("، ") + " */\n";
fs.writeFileSync(outFile, head + "window.SEARCH_UNIFIED = " + JSON.stringify(payload) + ";\n", "utf8");

const bytes = fs.statSync(outFile).size;
console.log("wrote " + path.relative(ROOT, outFile) + " — " + docs.length + " docs, " + Math.round(bytes / 1024) + " KB");
console.log(Object.keys(counts).map((k) => "  " + k + ": " + counts[k]).join("\n"));

const statsFile = opt("--stats", "");
if (statsFile) {
  fs.writeFileSync(statsFile, JSON.stringify({
    built: payload.built, count: docs.length, bytes, counts,
    sources: {
      topicsWithContent: Object.keys(CONTENT).length,
      topics: TOPICS.length, tracks: TRACKS.length, levels: Object.keys(SPINE.levels || {}).length,
      shelf: SHELF.length, refs: REFS.length, volumes: VOLUMES.length,
      bankItems: (BANK.items || []).length, examItems: (EXAM.items || []).length, drills: DRILLS.length
    }
  }, null, 2), "utf8");
  console.log("stats → " + statsFile);
}
