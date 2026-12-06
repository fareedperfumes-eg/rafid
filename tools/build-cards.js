/* ==========================================================================
   Build the flashcard deck the cards page reads.

     node tools/build-cards.js
     node tools/build-cards.js --check

   Reads what the platform already has and writes data/flash-cards.js:

     bank     every question in the exam index and the bank index, front = the
              question, back = the answer with its explanation and chapter.
     terms    every term the lesson text itself defines in bold, front = the
              term, back = that definition.
     map      every branch of a chapter's mind map, front = the branch,
              back = the items under it.
     formula  every formula block, front = the formula, back = what it says.

   Nothing is invented here: every card is copied out of a chapter file or the
   question indexes, and keeps its chapter id so the card can link back.
   Keys are short because the file ships to the browser:
     i id   t topic   tr track   tt chapter title   s set   k kind
     f front   b back   n note (the source line)
   ========================================================================== */
"use strict";

var fs = require("fs");
var path = require("path");
var vm = require("vm");

var ROOT = path.resolve(__dirname, "..");
var DATA = path.join(ROOT, "data");

function loadFile(file, key) {
  var box = { window: {} };
  vm.createContext(box);
  vm.runInContext(fs.readFileSync(file, "utf8"), box, { filename: path.basename(file) });
  return box.window[key] || null;
}

function loadTopics() {
  var box = { window: {} };
  vm.createContext(box);
  fs.readdirSync(DATA)
    .filter(function (f) { return /^topic-.*\.js$/.test(f); })
    .sort()
    .forEach(function (f) {
      try { vm.runInContext(fs.readFileSync(path.join(DATA, f), "utf8"), box, { filename: f }); } catch (e) {}
    });
  return box.window.TOPIC_CONTENT || {};
}

function ar(v) {
  if (!v) return "";
  if (typeof v === "string") return v;
  return v.ar || "";
}
function text(s) { return String(s == null ? "" : s).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(); }
function cut(s, n) { s = String(s || ""); return s.length > n ? s.slice(0, n - 1).trim() + "…" : s; }

function build() {
  var E = loadFile(path.join(DATA, "exam-index.js"), "EXAM_INDEX") || { items: [] };
  var B = loadFile(path.join(DATA, "bank-index.js"), "BANK_INDEX") || { items: [], topics: [] };
  var T = loadTopics();

  var titles = {};
  (B.topics || []).forEach(function (t) { titles[t.id] = ar(t.title); });

  var cards = [];
  var stats = { bank: 0, terms: 0, map: 0, formula: 0, skipped: 0 };

  function sourceOf(it) {
    return titles[it.t] || it.tt || it.t;
  }

  /* ---- the question bank: 4,880 items, one card each ---- */
  (E.items || []).concat(B.items || []).forEach(function (it) {
    var front = text(ar(it.q));
    if (!front) { stats.skipped++; return; }
    var back = "", kind = it.k;

    if (it.k === "q" || it.k === "tf") {
      back = it.o && it.o[it.a] ? text(it.o[it.a]) : "";
      if (ar(it.x)) back += (back ? "\n" : "") + text(ar(it.x));
    } else if (it.k === "num") {
      back = it.v + (it.u ? " " + it.u : "");
      if (it.s && it.s.length) back += "\n" + it.s.map(text).join("\n");
    } else if (it.k === "fill") {
      back = (it.bl || []).map(function (b) { return (b.accept || []).map(text)[0] || ""; }).join(" / ");
      if (ar(it.x)) back += "\n" + text(ar(it.x));
    } else if (it.k === "match") {
      back = (it.p || []).map(function (p) { return text(p[0]) + " ← " + text(p[1]); }).join("\n");
    } else if (it.k === "label") {
      back = (it.tg || []).map(function (t, j) { return (j + 1) + ". " + text(t.l); }).join("\n");
    } else if (it.k === "case") {
      back = (it.pt || []).map(function (p, j) {
        return "الجزء " + (j + 1) + ": " + (p.k === "rub" ? text(p.q) : p.v + (p.u ? " " + p.u : ""));
      }).join("\n");
    } else if (it.k === "rub") {
      back = (it.rb || []).map(function (r) { return "• " + text(r.ar) + " (" + r.m + ")"; }).join("\n");
    } else {
      back = text(ar(it.n));
      if (ar(it.h)) back += "\n" + text(ar(it.h));
    }
    if (!back) { stats.skipped++; return; }

    cards.push({
      i: it.i, t: it.t, tr: it.tr || "", tt: sourceOf(it), s: "bank", k: kind,
      f: cut(front, 240), b: cut(back, 520)
    });
    stats.bank++;
  });

  /* ---- the lessons: terms, mind-map branches and formulas ---- */
  Object.keys(T).sort().forEach(function (id) {
    var t = T[id];
    var tt = ar(t.title) || id;
    var tr = t.track || "";

    (t.levels || []).forEach(function (lv, li) {
      var lesson = lv.lesson || {};
      var blocks = lesson.blocks || [];

      /* a term the lesson itself defines in bold, at the start of a sentence */
      blocks.forEach(function (b, bi) {
        var texts = [];
        if (b.t === "p" || b.t === "callout") texts.push({ s: ar(b), pos: bi });
        (b.items || []).forEach(function (it, ii) { texts.push({ s: ar(it), pos: bi + ":" + ii }); });
        texts.forEach(function (x) {
          var m = /^([^<]{0,40})<strong>([^<]{2,50})<\/strong>\s*([:：\-–—])?\s*([\s\S]+)$/.exec(x.s);
          if (!m) return;
          if (text(m[1]).length > 40) return;
          var term = text(m[2]);
          var def = text(m[4]);
          if (term.length < 2 || def.length < 25) return;
          cards.push({
            i: id + ":term:" + li + ":" + x.pos, t: id, tr: tr, tt: tt, s: "terms", k: "term",
            f: term, b: cut(def, 480)
          });
          stats.terms++;
        });
      });

      /* the chapter's mind map: a branch and what sits under it */
      var map = lv.map;
      if (map && map.branches) {
        map.branches.forEach(function (br, bi) {
          var label = text(ar(br.label));
          var kids = (br.children || []).map(function (c) { return "• " + text(ar(c)); }).filter(function (x) { return x.length > 3; });
          if (!label || kids.length < 2) return;
          cards.push({
            i: id + ":map:" + li + ":" + bi, t: id, tr: tr, tt: tt, s: "map", k: "map",
            f: "«" + label + "» — ما الذي يندرج تحته في هذا الفصل؟",
            b: cut(kids.join("\n"), 480)
          });
          stats.map++;
        });
      }

      /* a formula and what it says */
      blocks.forEach(function (b, bi) {
        if (b.t !== "formula" || !b.lines || !b.lines.length) return;
        var cap = text(ar(b.cap));
        if (cap.length < 15) return;
        cards.push({
          i: id + ":formula:" + li + ":" + bi, t: id, tr: tr, tt: tt, s: "formula", k: "formula",
          f: b.lines.map(function (l) { return text(l); }).join("\n"),
          b: cut(cap, 480)
        });
        stats.formula++;
      });
    });
  });

  return { cards: cards, stats: stats, topics: (B.topics || []) };
}

function write(result) {
  var file = path.join(DATA, "flash-cards.js");
  var today = new Date().toISOString().slice(0, 10);
  var s = result.stats;
  var note = s.bank + " question cards and " + (s.terms + s.map + s.formula) +
    " lesson cards (" + s.terms + " defined terms, " + s.map + " mind-map branches, " + s.formula + " formulas) from " +
    result.topics.length + " chapters.";
  var body = "/* Generated by tools/build-cards.js - do not edit by hand.\n" +
    "   " + note + "\n" +
    "   Re-run `node tools/build-cards.js` after changing a chapter file or a question index. */\n" +
    "window.FLASH_CARDS = " + JSON.stringify({
      v: 1, built: today, counts: s, cards: result.cards
    }) + ";\n";
  fs.writeFileSync(file, body, "utf8");
  return { file: file, note: note };
}

var built = build();

if (process.argv.indexOf("--check") !== -1) {
  var shipped = loadFile(path.join(DATA, "flash-cards.js"), "FLASH_CARDS");
  if (!shipped) { console.error("data/flash-cards.js missing\nrun: node tools/build-cards.js"); process.exit(1); }
  if (shipped.counts.bank !== built.stats.bank || shipped.cards.length !== built.cards.length) {
    console.error("stale card deck: shipped " + shipped.cards.length + " cards, sources now hold " + built.cards.length +
      "\nrun: node tools/build-cards.js");
    process.exit(1);
  }
  console.log("card deck is current: " + shipped.cards.length + " cards");
  process.exit(0);
}

var out = write(built);
console.log(out.note);
console.log("cards: " + built.cards.length + " · skipped " + built.stats.skipped);
console.log("file: " + out.file + " (" + Math.round(fs.statSync(out.file).size / 1024) + " KB)");
