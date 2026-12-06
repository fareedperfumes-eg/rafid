/* Run: node --test code/app/transfer/tests/transfer.test.js

   The point of these tests: a code round-trips the progress and nothing else,
   it does not read as text, a wrong phrase opens nothing, and a damaged code
   is refused instead of half-imported. */
"use strict";
var test = require("node:test");
var assert = require("node:assert");
var T = require("../transfer.js");

var KEY = "maward-2026";
var progress = {
  v: 2,
  topics: {
    "cl-seepage": {
      levels: {
        "1": { best: 9, total: 10, passed: true, tries: 1, at: "2026-12-02T09:00:00.000Z" },
        "2": { best: 8, total: 10, passed: true, tries: 1, at: "2026-12-03T09:00:00.000Z" },
        "3": { passed: true, at: "2026-12-04T09:00:00.000Z" }
      },
      wrong: [], bank: [], interview: [], decision: true
    },
    "ir-et": {
      levels: { "1": { best: 8, total: 10, passed: true, tries: 1, at: "2026-12-02T09:00:00.000Z" } },
      wrong: ["q1"], bank: [], interview: [], decision: false
    }
  }
};
var levels = { CL1: { tries: 1, best: 83, total: 12, correct: 10, passed: true, at: "2026-12-04T18:20:00.000Z" } };

function payload(patch) {
  return Object.assign({ name: "فريد صالح أحمد", levels: levels, progress: progress, at: "2026-12-06T10:00:00.000Z" }, patch || {});
}

test("a code carries the progress and the level record back unchanged", async function () {
  var made = await T.make(payload(), KEY);
  assert.equal(made.ok, true);
  var got = await T.read(made.code, KEY);
  assert.equal(got.ok, true);
  assert.equal(got.payload.name, "فريد صالح أحمد");
  assert.equal(got.payload.levels.CL1.best, 83);
  assert.deepEqual(got.payload.progress.topics["cl-seepage"].levels["3"].passed, true);
  assert.deepEqual(got.payload.progress.topics["ir-et"].wrong, ["q1"]);
});

test("the code does not read as text: no name, no progress keys", async function () {
  var made = await T.make(payload(), KEY);
  var code = made.code;
  assert.ok(code.indexOf(T.MAGIC + ".") === 0, "the code names its format");
  assert.ok(code.indexOf("فريد") === -1, "the name is not in the code");
  assert.ok(code.indexOf("cl-seepage") === -1, "no topic id in the code");
  assert.ok(code.indexOf("rafid") === -1, "no storage key in the code");
  assert.ok(!/[{}"]/.test(code), "the code is not raw JSON");
});

test("the same progress twice gives two different codes", async function () {
  var a = await T.make(payload(), KEY);
  var b = await T.make(payload(), KEY);
  assert.notEqual(a.code, b.code);
  assert.equal((await T.read(a.code, KEY)).ok, true);
  assert.equal((await T.read(b.code, KEY)).ok, true);
});

test("a wrong phrase opens nothing", async function () {
  var made = await T.make(payload(), KEY);
  var got = await T.read(made.code, "not-the-key");
  assert.equal(got.ok, false);
  assert.equal(got.reason, "BAD_KEY");
  assert.equal(got.payload, undefined);
});

test("a short phrase is refused on both sides, and says the minimum", async function () {
  var made = await T.make(payload(), "123");
  assert.equal(made.ok, false);
  assert.equal(made.reason, "KEY_SHORT");
  assert.equal(made.min, T.MIN_KEY);
  var good = await T.make(payload(), KEY);
  var got = await T.read(good.code, "123");
  assert.equal(got.ok, false);
  assert.equal(got.reason, "KEY_SHORT");
});

test("a damaged code is refused, not half-read", async function () {
  var made = await T.make(payload(), KEY);
  var i = made.code.length - 6;
  var flipped = made.code.slice(0, i) + (made.code[i] === "A" ? "B" : "A") + made.code.slice(i + 1);
  var got = await T.read(flipped, KEY);
  assert.equal(got.ok, false);
  assert.ok(got.reason === "BAD_KEY" || got.reason === "BAD_CODE", got.reason);
});

test("an empty code, or one without the format prefix, is refused", async function () {
  assert.equal((await T.read("", KEY)).reason, "EMPTY");
  assert.equal((await T.read("   ", KEY)).reason, "EMPTY");
  assert.equal((await T.read("hello world", KEY)).reason, "BAD_CODE");
  assert.equal((await T.read(T.MAGIC + ".AAAA", KEY)).reason, "BAD_CODE");
});

test("a payload without a progress record is refused", async function () {
  var made = await T.make({ name: "فريد", levels: {}, progress: { v: 2 } }, KEY);
  assert.equal(made.ok, true);
  var got = await T.read(made.code, KEY);
  assert.equal(got.ok, false);
  assert.equal(got.reason, "OLD_CODE");
});

test("whitespace in a pasted code does not break it", async function () {
  var made = await T.make(payload(), KEY);
  var spaced = made.code.replace(/(.{20})/g, "$1\n ");
  var got = await T.read(spaced, KEY);
  assert.equal(got.ok, true);
});

test("the summary counts chapters and levels the way the page says them", async function () {
  var made = await T.make(payload(), KEY);
  var got = await T.read(made.code, KEY);
  var s = T.summary(got.payload);
  assert.equal(s.name, "فريد صالح أحمد");
  assert.equal(s.chapters, 2);
  assert.equal(s.levels, 4);
  assert.equal(s.spinePassed, 1);
});

test("the summary of an empty progress is zero, not an error", function () {
  var s = T.summary({ name: "x", levels: {}, progress: { v: 2, topics: {} } });
  assert.deepEqual({ chapters: s.chapters, levels: s.levels, spinePassed: s.spinePassed }, { chapters: 0, levels: 0, spinePassed: 0 });
});
