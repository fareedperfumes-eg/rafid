/* Run: node --test code/app/achievement/tests/certificate.test.js
   The point of these tests is the refusal: a paper with a gap must not be
   buildable, and the refusal must name what is missing. */
"use strict";
var test = require("node:test");
var assert = require("node:assert");
var C = require("../certificate.js");

var AT = "2026-12-04T18:20:00.000Z";
var NOW = "2026-12-06T11:00:00.000Z";

var student = {
  name: "فريد صالح أحمد",
  university: "جامعة القاهرة",
  faculty: "كلية الهندسة",
  studyYear: 4,
  specialty: "الري والهيدروليكا",
  email: "fareed@example.com"
};
var level = {
  id: "CL1",
  ar: "المستوى الأول · فواقد التسرب وجدوى التبطين",
  en: "Level 1 · Seepage loss and whether lining pays",
  sub: { ar: "حساب الفقد من مقطع القناة", en: "Computing the loss from the section" }
};
var pass = { passed: true, best: 83, correct: 10, total: 12, tries: 1, at: AT };
/* every chapter of the level, all finished: the state the level check passing
   is supposed to imply. A paper stands for a finished level. */
var done = [
  { id: "seepage", title: "فواقد التسرب", complete: true },
  { id: "lining", title: "جدوى التبطين", complete: true },
  { id: "sections", title: "القطاعات", complete: true }
];

function build(patch, lvl, rec, chapters) {
  return C.build({
    user: Object.assign({}, student, patch || {}),
    level: lvl === undefined ? level : lvl,
    rec: rec === undefined ? pass : rec,
    chapters: chapters === undefined ? done : chapters,
    now: NOW,
    lang: "ar"
  });
}

test("a passed level with a full identity builds a paper", function () {
  var r = build();
  assert.equal(r.ok, true);
  assert.equal(r.cert.name, student.name);
  assert.equal(r.cert.levelId, "CL1");
  assert.equal(r.cert.best, 83);
  assert.equal(r.cert.correct, 10);
  assert.equal(r.cert.total, 12);
});

test("no passed record means no paper", function () {
  var r = build({}, level, null);
  assert.equal(r.ok, false);
  assert.ok(r.missing.indexOf("result") !== -1);
});

test("a failed attempt means no paper", function () {
  var r = build({}, level, { passed: false, best: 41, at: AT });
  assert.equal(r.ok, false);
  assert.ok(r.missing.indexOf("result") !== -1);
});

test("a pass without a score means no paper", function () {
  var r = build({}, level, { passed: true, at: AT });
  assert.equal(r.ok, false);
  assert.ok(r.missing.indexOf("score") !== -1);
});

test("a pass without a date means no paper", function () {
  var r = build({}, level, { passed: true, best: 83 });
  assert.equal(r.ok, false);
  assert.ok(r.missing.indexOf("passedAt") !== -1);
});

test("no name on the account means no paper", function () {
  var r = build({ name: "  " });
  assert.equal(r.ok, false);
  assert.ok(r.missing.indexOf("name") !== -1);
});

test("no university means no paper, and the refusal says so", function () {
  var r = build({ university: "" });
  assert.equal(r.ok, false);
  assert.ok(r.missing.indexOf("university") !== -1);
  assert.ok(r.message.indexOf("الجامعة") !== -1, r.message);
});

test("no faculty means no paper", function () {
  var r = build({ faculty: "" });
  assert.equal(r.ok, false);
  assert.ok(r.missing.indexOf("faculty") !== -1);
});

test("no study year means no paper", function () {
  var r = build({ studyYear: null });
  assert.equal(r.ok, false);
  assert.ok(r.missing.indexOf("studyYear") !== -1);
});

test("the refusal lists every gap at once, not one at a time", function () {
  var r = build({ university: "", faculty: "", studyYear: "" });
  assert.equal(r.ok, false);
  assert.deepEqual(r.missing.slice().sort(), ["faculty", "studyYear", "university"]);
});

test("a missing specialty is not a blocker and prints as غير مذكور", function () {
  var r = build({ specialty: "" });
  assert.equal(r.ok, true);
  var row = C.lines(r.cert, "ar").filter(function (l) { return l.k === "specialty"; })[0];
  assert.equal(row.value, "غير مذكور");
});

test("the paper carries the real score, not a rounded-up one", function () {
  var r = build({}, level, { passed: true, best: 71, correct: 9, total: 12, at: AT });
  var row = C.lines(r.cert, "ar").filter(function (l) { return l.k === "score"; })[0];
  assert.equal(row.value, "٧١٪ · ٩ من ١٢");
  var en = C.lines(r.cert, "en").filter(function (l) { return l.k === "score"; })[0];
  assert.equal(en.value, "71% · 9/12");
});

test("the pass date comes from the record, not from the day it is printed", function () {
  var r = build();
  assert.equal(r.cert.passedAt, new Date(AT).toISOString());
  assert.equal(r.cert.issuedAt, new Date(NOW).toISOString());
  var row = C.lines(r.cert, "ar").filter(function (l) { return l.k === "date"; })[0];
  assert.equal(row.value, "٤ ديسمبر ٢٠٢٦");
});

test("the paper writes its numbers in the reader's digits, and keeps the reference Latin", function () {
  var ar = C.lines(build().cert, "ar");
  var year = ar.filter(function (l) { return l.k === "year"; })[0];
  var score = ar.filter(function (l) { return l.k === "score"; })[0];
  var serial = ar.filter(function (l) { return l.k === "serial"; })[0];
  assert.equal(year.value, "٤");
  assert.equal(score.value, "٨٣٪ · ١٠ من ١٢");
  assert.ok(/^MRD-2026-CL1-[0-9A-F]{6}$/.test(serial.value), serial.value);
});

test("the date is written as a month name, so no reader takes it for another day", function () {
  var ar = C.lines(build().cert, "ar").filter(function (l) { return l.k === "date"; })[0].value;
  var en = C.lines(build().cert, "en").filter(function (l) { return l.k === "date"; })[0].value;
  assert.equal(ar, "٤ ديسمبر ٢٠٢٦");
  assert.equal(en, "4 December 2026");
  assert.ok(!/\d+\/\d+/.test(ar) && !/\d+\/\d+/.test(en), "no numeric slash date on the paper");
});

test("the reference is stable for the same facts and changes with the score", function () {
  var a = build().cert.serial, b = build().cert.serial;
  var c = build({}, level, { passed: true, best: 84, correct: 10, total: 12, at: AT }).cert.serial;
  assert.equal(a, b);
  assert.notEqual(a, c);
  assert.ok(/^MRD-2026-CL1-[0-9A-F]{6}$/.test(a), a);
});

test("every line on the paper has a value, so nothing prints blank", function () {
  var cert = build().cert;
  C.lines(cert, "ar").forEach(function (l) {
    assert.ok(String(l.value).trim().length > 0, "blank line: " + l.k);
  });
  assert.equal(C.lines(cert, "ar").length, 9);
});

test("the English paper uses the English level name and says not stated", function () {
  var r = C.build({ user: Object.assign({}, student, { specialty: "" }), level: level, rec: pass, chapters: done, now: NOW, lang: "en" });
  assert.equal(r.ok, true);
  assert.equal(r.cert.levelName, level.en);
  var row = C.lines(r.cert, "en").filter(function (l) { return l.k === "specialty"; })[0];
  assert.equal(row.value, "not stated");
});

test("a passed level with one chapter unfinished builds no paper", function () {
  var r = build({}, level, pass, [
    { id: "seepage", title: "فواقد التسرب", complete: true },
    { id: "lining", title: "جدوى التبطين", complete: false },
    { id: "sections", title: "القطاعات", complete: true }
  ]);
  assert.equal(r.ok, false);
  assert.equal(r.reason, "INCOMPLETE");
  assert.deepEqual(r.incomplete, ["lining"]);
  assert.match(r.message, /1 من 3/);
  assert.match(r.message, /جدوى التبطين/);
});

test("a chapter with no completion flag counts as unfinished", function () {
  var r = build({}, level, pass, [{ id: "seepage", title: "فواقد التسرب" }]);
  assert.equal(r.ok, false);
  assert.equal(r.reason, "INCOMPLETE");
});

test("a level with no chapters at all builds no paper", function () {
  var r = build({}, level, pass, []);
  assert.equal(r.ok, false);
  assert.equal(r.reason, "NO_CHAPTERS");
});

test("chapters missing from the input are a refusal, not a pass", function () {
  var r = build({}, level, pass, null);
  assert.equal(r.ok, false);
  assert.equal(r.reason, "NO_CHAPTERS");
});

test("the paper records how many chapters the level holds", function () {
  assert.equal(build().cert.chapters, 3);
});

test("a level object with no id is refused", function () {
  var r = build({}, { ar: "مستوى بلا معرّف" }, pass);
  assert.equal(r.ok, false);
  assert.ok(r.missing.indexOf("level") !== -1);
});

test("the file name carries the level and the reference, never the name", function () {
  var cert = build().cert;
  var f = C.fileName(cert);
  assert.ok(f.indexOf(cert.levelId) !== -1);
  assert.ok(f.indexOf(cert.serial) !== -1);
  assert.ok(f.indexOf("فريد") === -1);
  assert.ok(/\.png$/.test(f));
});
