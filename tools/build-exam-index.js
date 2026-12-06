/* ==========================================================================
   Build the question indexes the bank and exam pages read.

     node tools/build-exam-index.js

   Reads every data/topic-*.js and data/drills.js, and writes:

     data/exam-index.js   every multiple-choice question (level 1 quizzes)
     data/bank-index.js   every open question (the chapter bank) and every
                          interview item (level 3)

   Nothing is invented here: each item is copied out of the chapter file it
   already lives in, with the chapter id kept so a result can link back to the
   chapter that teaches it. Re-run this after adding or editing a chapter.

   Keys, kept short because the file ships to the browser:
     i  item id        "dsvv101:q:3"      topic + source + position
     t  topic id       links to topic.html?topic=...
     k  source         q = level-1 quiz, b = chapter bank, i = interview
     g  tag            concept | calc | field | decision
     q  question (ar)  e  question (en, only when the chapter has one)
     o  options (ar)   a  index of the correct option
     x  explanation (ar)  y  explanation (en)
     n  model answer (ar) m  model answer (en)  h  hint (ar)
   ========================================================================== */
"use strict";

var fs = require("fs");
var path = require("path");
var vm = require("vm");

var ROOT = path.resolve(__dirname, "..");
var DATA = path.join(ROOT, "data");

function loadTopics() {
  var sandbox = { window: {} };
  vm.createContext(sandbox);
  fs.readdirSync(DATA)
    .filter(function (f) { return /^topic-.*\.js$/.test(f); })
    .sort()
    .forEach(function (f) {
      var src = fs.readFileSync(path.join(DATA, f), "utf8");
      try {
        vm.runInContext(src, sandbox, { filename: f });
      } catch (e) {
        console.error("skipped " + f + ": " + e.message);
      }
    });
  return sandbox.window.TOPIC_CONTENT || {};
}

/* Authored drill items (data/drills.js) are written in the same bilingual
   shape as the chapter files but with the extra kinds the exam engine marks
   itself: num, fill, match, label, rub (essay with criteria) and case. */
function loadDrills() {
  var file = path.join(DATA, "drills.js");
  if (!fs.existsSync(file)) return [];
  var sandbox = { window: {} };
  vm.createContext(sandbox);
  try {
    vm.runInContext(fs.readFileSync(file, "utf8"), sandbox, { filename: "drills.js" });
  } catch (e) {
    console.error("skipped drills.js: " + e.message);
    return [];
  }
  return sandbox.window.DRILLS || [];
}

function ar(v) {
  if (!v) return "";
  if (typeof v === "string") return v;
  return v.ar || "";
}
function en(v) {
  if (!v || typeof v === "string") return "";
  return v.en || "";
}
/* Drop a field rather than ship an empty string. */
function put(obj, key, value) {
  if (value !== "" && value !== undefined && value !== null) obj[key] = value;
}

/* An item id is the chapter, the section and a hash of the question's own text,
   never its position in the file: adding or deleting a neighbour must not move
   the id of every question after it, or a saved attempt stops pointing at the
   question it was about. */
function shortHash(str) {
  var h = 0x811c9dc5;
  for (var i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
  }
  return h.toString(36);
}

function build() {
  var T = loadTopics();
  var ids = Object.keys(T).sort();
  var mcq = [];
  var open = [];
  var seen = {};
  var stats = { topics: 0, mcq: 0, bank: 0, interview: 0, drill: 0, drillSkipped: 0, noAnswer: 0, duplicate: 0 };
  var dupList = [];

  function topicRecord(t) {
    return {
      id: t.id,
      track: t.track || "",
      title: { ar: ar(t.title), en: en(t.title) }
    };
  }

  function noteDup(id, section, stem, first) {
    stats.duplicate++;
    dupList.push({ id: id, section: section, first: first.id, firstSection: first.section, stem: stem });
  }

  ids.forEach(function (id) {
    var t = T[id];
    if (!t) return;
    stats.topics++;
    var tr = topicRecord(t);
    (t.levels || []).forEach(function (lv) {
      /* level 1: multiple choice, auto-marked */
      (lv.quiz || []).forEach(function (q, qi) {
        var stem = ar(q.q);
        if (!stem || !Array.isArray(q.options) || !q.options.length) return;
        if (typeof q.answer !== "number" || q.answer < 0 || q.answer >= q.options.length) { stats.noAnswer++; return; }
        var key = "q|" + stem + "|" + q.options.map(function (o) { return ar(o); }).join("~");
        if (seen[key]) { noteDup(id, "quiz", stem, seen[key]); return; }
        seen[key] = { id: id, section: "quiz" };
        var rec = { i: id + ":q:" + shortHash(key), j: qi, t: id, k: "q", g: q.tag || "concept", q: stem };
        put(rec, "e", en(q.q));
        rec.o = q.options.map(function (o) { return ar(o); });
        rec.a = q.answer;
        put(rec, "x", ar(q.explain));
        put(rec, "y", en(q.explain));
        rec.tr = tr.track;
        rec.tt = tr.title.ar;
        mcq.push(rec);
        stats.mcq++;
      });
      /* level 3: interview items, open answer */
      (lv.interview || []).forEach(function (q, qi) {
        var stem = ar(q.q);
        if (!stem || !ar(q.a)) return;
        var key = "i|" + stem + "|" + ar(q.a).slice(0, 120);
        if (seen[key]) { noteDup(id, "interview", stem, seen[key]); return; }
        seen[key] = { id: id, section: "interview" };
        var rec = { i: id + ":i:" + shortHash(key), j: qi, t: id, k: "i", g: q.tag || "interview", q: stem };
        put(rec, "e", en(q.q));
        put(rec, "n", ar(q.a));
        put(rec, "m", en(q.a));
        put(rec, "h", ar(q.hint));
        rec.tr = tr.track;
        rec.tt = tr.title.ar;
        open.push(rec);
        stats.interview++;
      });
    });
    /* the chapter bank: open questions with a model answer */
    (t.bank || []).forEach(function (q, qi) {
      var stem = ar(q.q);
      if (!stem || !ar(q.a)) return;
      var key = "b|" + stem + "|" + ar(q.a).slice(0, 120);
      if (seen[key]) { noteDup(id, "bank", stem, seen[key]); return; }
      seen[key] = { id: id, section: "bank" };
      var rec = { i: id + ":b:" + shortHash(key), j: qi, t: id, k: "b", g: q.tag || "concept", q: stem };
      put(rec, "e", en(q.q));
      put(rec, "n", ar(q.a));
      put(rec, "m", en(q.a));
      rec.tr = tr.track;
      rec.tt = tr.title.ar;
      open.push(rec);
      stats.bank++;
    });
  });

  /* Authored drills join the multiple-choice index so they sit in the same
     bank and the same exams. Each one names a real chapter id, so `t`/`tt`
     still point at the chapter that teaches it. */
  var drills = loadDrills();
  drills.forEach(function (q, qi) {
    var id = q.topic;
    var t = T[id];
    if (!t) { stats.drillSkipped++; return; }
    var stem = ar(q.q);
    if (!stem) { stats.drillSkipped++; return; }
    var tr = topicRecord(t);
    var kind = q.kind || "quiz";
    var rec = { i: id + ":d:" + shortHash(stem + "|" + JSON.stringify(q.options || q.value || q.blanks || q.pairs || q.targets || "")), j: qi, t: id, k: kind === "quiz" ? "q" : kind, g: q.tag || "concept", q: stem };
    put(rec, "e", en(q.q));
    put(rec, "x", ar(q.explain));
    put(rec, "y", en(q.explain));
    put(rec, "d", q.d);
    rec.tr = tr.track;
    rec.tt = tr.title.ar;

    if (kind === "quiz") {
      if (!Array.isArray(q.options) || typeof q.answer !== "number") { stats.drillSkipped++; return; }
      rec.o = q.options.map(ar);
      rec.a = q.answer;
    } else if (kind === "tf") {
      rec.o = ["صح", "خطأ"];
      rec.a = q.answer ? 0 : 1;
    } else if (kind === "num") {
      rec.v = q.value;
      put(rec, "tol", q.tol);
      put(rec, "u", ar(q.unit));
      if (Array.isArray(q.solution) && q.solution.length) rec.s = q.solution.map(ar);
    } else if (kind === "fill") {
      rec.bl = (q.blanks || []).map(function (b) {
        var o = { accept: (b.accept || []).map(ar) };
        put(o, "h", ar(b.hint));
        return o;
      });
      if (!rec.bl.length) { stats.drillSkipped++; return; }
    } else if (kind === "match") {
      rec.p = (q.pairs || []).map(function (pr) { return [ar(pr[0]), ar(pr[1])]; });
      if (rec.p.length < 2) { stats.drillSkipped++; return; }
    } else if (kind === "label") {
      rec.dg = q.diagram;
      rec.tg = (q.targets || []).map(function (x) { return { x: x.x, y: x.y, l: ar(x.label) }; });
      if (rec.tg.length < 2) { stats.drillSkipped++; return; }
    } else if (kind === "rub") {
      rec.mk = q.marks || 5;
      rec.rb = (q.rubric || []).map(function (r) { var o = { ar: ar(r), m: r.marks }; put(o, "en", en(r)); return o; });
      if (!rec.rb.length) { stats.drillSkipped++; return; }
    } else if (kind === "case") {
      rec.mk = q.marks || 6;
      rec.pt = (q.parts || []).map(function (pt) {
        var o = { k: pt.kind === "rub" ? "rub" : "num", mk: pt.marks, q: ar(pt.prompt) };
        put(o, "e", en(pt.prompt));
        if (o.k === "rub") o.rb = (pt.rubric || []).map(function (r) { return { ar: ar(r), m: r.marks }; });
        else { o.v = pt.value; put(o, "tol", pt.tol); put(o, "u", ar(pt.unit)); if (pt.solution) o.s = pt.solution.map(ar); }
        return o;
      });
      if (rec.pt.length < 2) { stats.drillSkipped++; return; }
    } else { stats.drillSkipped++; return; }

    mcq.push(rec);
    stats.drill++;
  });

  return { mcq: mcq, open: open, stats: stats, dups: dupList, topics: ids.map(function (id) { return topicRecord(T[id]); }) };
}

function write(name, payload, note) {
  var file = path.join(DATA, name);
  var body = "/* Generated by tools/build-exam-index.js - do not edit by hand.\n" +
    "   " + note + "\n" +
    "   Re-run `node tools/build-exam-index.js` after changing any chapter file. */\n" +
    "window." + payload.name + " = " + JSON.stringify(payload.value) + ";\n";
  fs.writeFileSync(file, body, "utf8");
  return file;
}

function dupReport(b, stream) {
  var rows = b.dups || [];
  if (!rows.length) return;
  var byTopic = {};
  rows.forEach(function (r) { (byTopic[r.id] = byTopic[r.id] || []).push(r); });
  stream("duplicates dropped from the index: " + rows.length + " (baseline " + DUP_BASELINE + ")");
  Object.keys(byTopic).sort().forEach(function (id) {
    var list = byTopic[id];
    stream("  " + id + ": " + list.length);
    list.forEach(function (r) {
      stream("    [" + r.section + "] also in " + r.first + " :: " + r.stem.slice(0, 70));
    });
  });
}

/* a copy is dropped from the index, so it has to be visible, never silent.
   DUP_BASELINE is the eleven cross-chapter moves the dedupe pass left in place
   (dwtv105/106/107 -> dwtv104, flvv115/116 -> flvv114, flvv116 -> dwtv116):
   the same question serving two chapters, kept in the one it fits.
   --check fails when the count rises above this line. */
var DUP_BASELINE = 11;

var built = build();
var today = new Date().toISOString().slice(0, 10);

/* `node tools/build-exam-index.js --check` only reports whether the shipped
   indexes still match the chapter files, so a push can refuse a stale index. */
if (process.argv.indexOf("--check") !== -1) {
  function shipped(name, key) {
    var file = path.join(DATA, name);
    if (!fs.existsSync(file)) return null;
    var box = { window: {} };
    vm.createContext(box);
    vm.runInContext(fs.readFileSync(file, "utf8"), box, { filename: name });
    return box.window[key] || null;
  }
  var e = shipped("exam-index.js", "EXAM_INDEX");
  var b = shipped("bank-index.js", "BANK_INDEX");
  var problems = [];
  if (!e) problems.push("data/exam-index.js missing");
  else if (e.count !== built.mcq.length) problems.push("exam-index has " + e.count + " questions, chapters now hold " + built.mcq.length);
  if (!b) problems.push("data/bank-index.js missing");
  else if (b.count !== built.open.length) problems.push("bank-index has " + b.count + " items, chapters now hold " + built.open.length);
  if (built.stats.duplicate > DUP_BASELINE) {
    problems.push("duplicates rose to " + built.stats.duplicate + " (baseline " + DUP_BASELINE +
      "); every copy is dropped from the index, so clean the chapter files: node tools/dedupe-topics.js --write");
  }
  if (problems.length) {
    if (built.stats.duplicate > DUP_BASELINE) dupReport(built, function (line) { console.error(line); });
    console.error("stale question index:\n  " + problems.join("\n  ") + "\nrun: node tools/build-exam-index.js");
    process.exit(1);
  }
  console.log("question index is current: " + e.count + " multiple choice, " + b.count + " open");
  process.exit(0);
}

write("exam-index.js", {
  name: "EXAM_INDEX",
  value: {
    v: 1,
    built: today,
    count: built.mcq.length,
    items: built.mcq
  }
}, built.mcq.length + " exam items from " + built.stats.topics + " chapters (" + built.stats.mcq +
  " chapter questions, " + built.stats.drill + " authored drills).");

write("bank-index.js", {
  name: "BANK_INDEX",
  value: {
    v: 1,
    built: today,
    count: built.open.length,
    topics: built.topics,
    items: built.open
  }
}, built.open.length + " open questions (chapter bank " + built.stats.bank + ", interview " + built.stats.interview + ") from " + built.stats.topics + " chapters.");

dupReport(built, console.log);
console.log(JSON.stringify(built.stats, null, 1));
