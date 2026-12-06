/* ==========================================================================
   dedupe-topics.js — remove the chapter questions that are exact copies.

   A duplicate is the same question twice: the same Arabic stem and the same
   options for a level-1 quiz item, or the same stem and the same model answer
   for a bank item or an interview item. tools/build-exam-index.js already drops
   them, so they never reach the engine; this removes them from the chapter file
   itself, so a chapter stops claiming questions it does not have.

     node tools/dedupe-topics.js            report only
     node tools/dedupe-topics.js --write    remove the copies from data/topic-*.js

   A copy that sits in a different chapter is never removed here: the same
   question can serve two chapters, and that is a decision, not a duplicate.
   Those are listed under CROSS so they can be looked at one by one.
   ========================================================================== */
"use strict";

var fs = require("fs");
var path = require("path");
var vm = require("vm");

var ROOT = path.resolve(__dirname, "..");
var DATA = path.join(ROOT, "data");
var WRITE = process.argv.indexOf("--write") !== -1;

/* ---- a JSON-ish scanner, enough to find one value's exact text ---------- */
function scanValue(t, i) {
  var ch = t[i];
  if (ch === '"') {
    i++;
    var esc = false;
    for (; i < t.length; i++) {
      var c = t[i];
      if (esc) { esc = false; continue; }
      if (c === "\\") { esc = true; continue; }
      if (c === '"') return i + 1;
    }
    return i;
  }
  if (ch === "{" || ch === "[") {
    var open = ch, close = ch === "{" ? "}" : "]", depth = 0, inStr = false, es = false;
    for (; i < t.length; i++) {
      var c2 = t[i];
      if (inStr) { if (es) { es = false; continue; } if (c2 === "\\") { es = true; continue; } if (c2 === '"') inStr = false; continue; }
      if (c2 === '"') { inStr = true; continue; }
      if (c2 === open) depth++;
      else if (c2 === close) { depth--; if (depth === 0) return i + 1; }
    }
    return i;
  }
  for (; i < t.length; i++) { var c3 = t[i]; if (c3 === "," || c3 === "}" || c3 === "]" || c3 === "\n") return i; }
  return i;
}
function members(t, start) {
  var out = [], i = start + 1;
  while (i < t.length) {
    while (i < t.length && /[\s,]/.test(t[i])) i++;
    if (t[i] !== '"') break;
    var ke = scanValue(t, i);
    var key = JSON.parse(t.slice(i, ke));
    i = ke;
    while (i < t.length && /[\s:]/.test(t[i])) i++;
    var vs = i, ve = scanValue(t, i);
    i = ve;
    out.push({ key: key, start: vs, end: ve });
  }
  return out;
}
function elems(t, start) {
  var out = [], i = start + 1;
  while (i < t.length) {
    while (i < t.length && /[\s,]/.test(t[i])) i++;
    if (t[i] === "]") break;
    var s = i, e = scanValue(t, i);
    i = e;
    out.push({ start: s, end: e });
  }
  return out;
}
function pick(list, key) {
  for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i];
  return null;
}

function load(file) {
  var sb = { window: {} };
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(file, "utf8"), sb, { filename: path.basename(file) });
  return sb.window.TOPIC_CONTENT || {};
}
function ar(v) { if (!v) return ""; return typeof v === "string" ? v : (v.ar || ""); }

function keyOf(section, q) {
  var stem = ar(q.q);
  if (section === "quiz") return "q|" + stem + "|" + (q.options || []).map(ar).join("~");
  if (section === "bank") return "b|" + stem + "|" + ar(q.a).slice(0, 120);
  return "i|" + stem + "|" + ar(q.a).slice(0, 120);
}

var files = fs.readdirSync(DATA).filter(function (f) { return /^topic-.*\.js$/.test(f); }).sort();
var seen = {};
var report = { removed: {}, cross: [], total: 0, written: 0 };

files.forEach(function (file) {
  var full = path.join(DATA, file);
  var T = load(full);
  var ids = Object.keys(T);
  if (ids.length !== 1) { console.log("skip " + file + ": holds " + ids.length + " chapters"); return; }
  var id = ids[0], t = T[id];
  var text = fs.readFileSync(full, "utf8");

  var kills = [];
  /* the same skips the index builder makes, so the two count the same copies */
  function usable(section, q) {
    if (!ar(q.q)) return false;
    if (section === "quiz") {
      return Array.isArray(q.options) && q.options.length > 0 &&
        typeof q.answer === "number" && q.answer >= 0 && q.answer < q.options.length;
    }
    return !!ar(q.a);
  }
  function note(section, level, index, q) {
    if (!usable(section, q)) return;
    var key = keyOf(section, q), stem = ar(q.q);
    if (seen[key]) {
      if (seen[key].id === id) {
        kills.push({ section: section, level: level, index: index });
        report.removed[id] = report.removed[id] || [];
        report.removed[id].push({ section: section, level: level, stem: stem });
        report.total++;
      } else {
        report.cross.push({ id: id, section: section, level: level, stem: stem, firstIn: seen[key].id });
      }
      return;
    }
    seen[key] = { id: id };
  }
  (t.levels || []).forEach(function (lv, li) {
    (lv.quiz || []).forEach(function (q, qi) { note("quiz", li, qi, q); });
    (lv.interview || []).forEach(function (q, qi) { note("interview", li, qi, q); });
  });
  (t.bank || []).forEach(function (q, qi) { note("bank", 0, qi, q); });

  if (!kills.length) return;

  /* find the exact text of each copy and cut it out, last first */
  var at = text.indexOf('window.TOPIC_CONTENT["' + id + '"]');
  if (at === -1) at = text.lastIndexOf("window.TOPIC_CONTENT");
  var objStart = text.indexOf("{", at);
  var top = members(text, objStart);
  var levelsNode = pick(top, "levels"), bankNode = pick(top, "bank");
  var levelEls = levelsNode ? elems(text, levelsNode.start) : [];
  var bankEls = bankNode ? elems(text, bankNode.start) : [];

  var cuts = [];
  kills.forEach(function (k) {
    var el = null;
    if (k.section === "bank") el = bankEls[k.index];
    else {
      var lv = levelEls[k.level];
      if (!lv) return;
      var arr = pick(members(text, lv.start), k.section);
      if (!arr) return;
      el = elems(text, arr.start)[k.index];
    }
    if (!el) { console.log("  ! could not locate " + id + " " + k.section + " #" + k.index); return; }
    cuts.push(el);
  });
  /* the expected chapter: the same object with those entries gone */
  var expected = JSON.parse(JSON.stringify(t));
  var byTag = {};
  kills.forEach(function (k) { var tag = k.section + "#" + k.level; (byTag[tag] = byTag[tag] || []).push(k.index); });
  Object.keys(byTag).forEach(function (tag) {
    var p = tag.split("#"), section = p[0], level = parseInt(p[1], 10);
    var idx = byTag[tag].sort(function (a, b) { return b - a; });
    if (section === "bank") idx.forEach(function (i) { expected.bank.splice(i, 1); });
    else idx.forEach(function (i) { expected.levels[level][section].splice(i, 1); });
  });

  /* preferred cut: the file is exactly JSON.stringify(chapter, null, 1), so write it back the same way */
  var lastM = top[top.length - 1];
  var objEnd = text.indexOf("}", lastM.end);
  var body = text.slice(objStart, objEnd + 1);
  if (body === JSON.stringify(t, null, 1)) {
    text = text.slice(0, objStart) + JSON.stringify(expected, null, 1) + text.slice(objEnd + 1);
  } else {
    /* other formatting: cut the entries out of the text, whole lines at a time */
    console.log("  ~ " + file + ": not standard 1-space JSON, cutting lines by hand");
    cuts.sort(function (a, b) { return b.start - a.start; });
    cuts.forEach(function (c) {
      var start = c.start, end = c.end;
      if (text[end] === ",") end += 1;
      var lineStart = text.lastIndexOf("\n", start) + 1;
      if (text.slice(lineStart, start).trim() === "") {
        var lineEnd = text.indexOf("\n", end);
        if (lineEnd !== -1) end = lineEnd + 1;
        start = lineStart;
        var back = text.slice(0, start).replace(/\s+$/, "");
        if (back.slice(-1) === ",") { start = back.length - 1; end = text.indexOf("\n", end) + 1 || end; }
      } else {
        var before = text.slice(0, start).replace(/\s+$/, "");
        if (text[c.end] !== "," && before.slice(-1) === ",") start = before.length - 1;
        else if (text[end - 1] === "," && text.slice(end).trim()[0] === "]") end = c.end;
      }
      text = text.slice(0, start) + text.slice(end);
    });
  }

  /* prove it: the file now parses to exactly the old chapter minus those entries */
  var tmp = path.join(require("os").tmpdir(), "dedupe-check-" + process.pid + ".js");
  fs.writeFileSync(tmp, text, "utf8");
  var got = load(tmp);
  fs.unlinkSync(tmp);
  if (JSON.stringify(got[id]) !== JSON.stringify(expected)) {
    console.log("  ! " + file + ": the cut did not produce the expected chapter, left alone");
    return;
  }
  if (WRITE) { fs.writeFileSync(full, text, "utf8"); report.written++; }
});

var ids = Object.keys(report.removed).sort();
console.log((WRITE ? "removed" : "would remove") + " " + report.total + " copies from " + ids.length + " chapters" +
  (WRITE ? " (" + report.written + " files written)" : " (dry run: add --write)"));
ids.forEach(function (id) {
  var rows = report.removed[id], by = {};
  rows.forEach(function (r) { by[r.section] = (by[r.section] || 0) + 1; });
  console.log("  " + id + "  " + JSON.stringify(by));
  rows.forEach(function (r) { console.log("      [" + r.section + (r.level ? " L" + (r.level + 1) : "") + "] " + r.stem.slice(0, 64)); });
});
if (report.cross.length) {
  console.log("\nCROSS — the same question in two chapters, left alone:");
  report.cross.forEach(function (c) {
    console.log("  " + c.id + " [" + c.section + (c.level ? " L" + (c.level + 1) : "") + "] copies " + c.firstIn + " :: " + c.stem.slice(0, 60));
  });
}
