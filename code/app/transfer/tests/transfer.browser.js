/* Drives account.html in two separate browsers: one device makes a transfer
   code, another device reads it. Proves the code is not readable text, that a
   wrong phrase opens nothing, that a cancel changes nothing, and that an import
   replaces what the second device had.

   Needs a running site and a Chrome:
     python3 -m http.server 8767 --directory . &
     node code/app/transfer/tests/transfer.browser.js http://127.0.0.1:8767 /path/to/puppeteer-core
*/
"use strict";
var puppeteer = require(process.argv[3] || "puppeteer-core");
var base = (process.argv[2] || "http://127.0.0.1:8767").replace(/\/$/, "");
var pass = 0, fail = 0;
function ok(cond, name, detail) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (detail ? " :: " + detail : "")); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var ARGS = ["--no-sandbox", "--disable-dev-shm-usage"];

async function register(p, name, email) {
  await p.goto(base + "/account.html", { waitUntil: "domcontentloaded", timeout: 60000 });
  await sleep(500);
  await p.click('[data-go="register"]');
  await sleep(300);
  await p.type("#rName", name);
  await p.type("#rBirth", "1993");
  await p.type("#rPhone", "01123456789");
  await p.type("#rEmail", email);
  await p.type("#rUni", "جامعة القاهرة");
  await p.type("#rFac", "كلية الهندسة");
  await p.select("#rYear", "4");
  await p.type("#rPass", "Water2026x");
  await p.click("#doRegister");
  await sleep(1800);
}

var BIG = {
  v: 2,
  topics: {
    "cl-seepage": { levels: {
      "1": { best: 9, total: 10, passed: true, tries: 1, at: "2026-12-02T09:00:00.000Z" },
      "2": { best: 8, total: 10, passed: true, tries: 1, at: "2026-12-03T09:00:00.000Z" },
      "3": { passed: true, at: "2026-12-04T09:00:00.000Z" } }, wrong: [], bank: [], interview: [], decision: true }
  }
};
var SMALL = {
  v: 2,
  topics: {
    "ir-et": { levels: { "1": { best: 8, total: 10, passed: true, tries: 1, at: "2026-12-01T09:00:00.000Z" } },
      wrong: [], bank: [], interview: [], decision: false }
  }
};

(async function () {
  /* ---- device A: make a code ---- */
  var a = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ARGS });
  var pa = await a.newPage();
  var errsA = [];
  pa.on("pageerror", function (e) { errsA.push(e.message); });
  await pa.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await register(pa, "فريد صالح أحمد", "fareed@example.com");
  await pa.evaluate(function (p, l) {
    localStorage.setItem("rafid.progress.v2", JSON.stringify(p));
    localStorage.setItem("rafid.levels.v1", JSON.stringify(l));
  }, BIG, { CL1: { tries: 1, best: 83, total: 12, correct: 10, passed: true, at: "2026-12-04T18:20:00.000Z" } });
  await pa.reload({ waitUntil: "domcontentloaded" });
  await sleep(1000);

  ok(await pa.$("#trMake") !== null, "the transfer card is on the dashboard");
  await pa.type("#trKey", "123");
  await pa.click("#trMake");
  await sleep(400);
  var shortMsg = await pa.$eval("#trMakeMsg", function (e) { return e.innerText; });
  ok(/قصير/.test(shortMsg), "a short phrase is refused before any code exists", shortMsg);
  ok(await pa.$eval("#trOutWrap", function (e) { return e.hidden; }), "no code box for a short phrase");

  await pa.$eval("#trKey", function (e) { e.value = ""; });
  await pa.type("#trKey", "maward-2026");
  await pa.click("#trMake");
  await sleep(700);
  var code = await pa.$eval("#trOut", function (e) { return e.value; });
  ok(/^MRD1\./.test(code), "a code comes out, in its own format", code.slice(0, 12));
  ok(code.length > 60, "the code is long enough to hold a record", String(code.length));
  ok(code.indexOf("فريد") === -1 && code.indexOf("cl-seepage") === -1, "the code does not read as the student's data");
  ok(errsA.length === 0, "no script errors on the device that made it", JSON.stringify(errsA));

  /* ---- device B: read it, refuse a wrong phrase, cancel, then import ---- */
  var b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ARGS });
  var pb = await b.newPage();
  var errsB = [];
  pb.on("pageerror", function (e) { errsB.push(e.message); });
  await pb.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await register(pb, "سارة محمد", "sara@example.com");
  await pb.evaluate(function (p) { localStorage.setItem("rafid.progress.v2", JSON.stringify(p)); }, SMALL);
  await pb.reload({ waitUntil: "domcontentloaded" });
  await sleep(1000);

  await pb.$eval("#trIn", function (e, c) { e.value = c; }, code);
  await pb.type("#trKeyIn", "wrong-phrase");
  await pb.click("#trRead");
  await sleep(600);
  var badMsg = await pb.$eval("#trInMsg", function (e) { return e.innerText; });
  ok(/مش مقروء/.test(badMsg), "a wrong phrase opens nothing", badMsg);
  ok(await pb.$eval("#trConfirm", function (e) { return e.hidden; }), "no import button after a wrong phrase");
  var stillSmall = await pb.evaluate(function () { return JSON.parse(localStorage.getItem("rafid.progress.v2")).topics; });
  ok(Object.keys(stillSmall).join() === "ir-et", "a wrong phrase changes nothing on the device", Object.keys(stillSmall).join());

  await pb.$eval("#trKeyIn", function (e) { e.value = ""; });
  await pb.type("#trKeyIn", "maward-2026");
  await pb.click("#trRead");
  await sleep(700);
  var conf = await pb.$eval("#trConfirm", function (e) { return e.hidden ? "" : e.innerText.replace(/\s+/g, " "); });
  ok(conf.indexOf("فريد صالح أحمد") !== -1, "the confirm step names whose progress it is", conf);
  ok(/هيلغي تقدمك الحالي/.test(conf) && /\(فصل واحد\)/.test(conf), "the confirm step says what it will erase, and how much", conf);
  ok(/بيستبدل، مش بيدمج/.test(conf), "the confirm step says it replaces rather than merges", conf);
  ok(await pb.$("#trApply") !== null && await pb.$("#trCancel") !== null, "both a way forward and a way out");

  await pb.click("#trCancel");
  await sleep(300);
  var afterCancel = await pb.evaluate(function () { return JSON.parse(localStorage.getItem("rafid.progress.v2")).topics; });
  ok(Object.keys(afterCancel).join() === "ir-et", "cancel leaves the device as it was", Object.keys(afterCancel).join());
  ok(await pb.$eval("#trConfirm", function (e) { return e.hidden; }), "cancel closes the confirm step");

  await pb.click("#trRead");
  await sleep(600);
  await pb.click("#trApply");
  await sleep(2200);
  var after = await pb.evaluate(function () { return JSON.parse(localStorage.getItem("rafid.progress.v2")).topics; });
  var keys = Object.keys(after).sort().join();
  ok(keys === "cl-seepage", "the import replaces: the code's chapters are there and the old one is gone", keys);
  ok(after["cl-seepage"] && after["cl-seepage"].levels["3"].passed === true, "the imported chapter carries all three levels");
  var spine = await pb.evaluate(function () { return JSON.parse(localStorage.getItem("rafid.levels.v1") || "null"); });
  ok(spine && spine.CL1 && spine.CL1.passed === true, "the level record came across too", JSON.stringify(spine));
  var sw = await pb.evaluate(function () { return document.documentElement.scrollWidth; });
  ok(sw <= 390, "no sideways scroll at 390", String(sw));
  ok(errsB.length === 0, "no script errors on the device that read it", JSON.stringify(errsB));

  await a.close();
  await b.close();
  console.log("DONE passes=" + pass + " fails=" + fail);
  process.exit(fail ? 1 : 0);
})();
