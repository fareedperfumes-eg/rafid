/* Proves the gate on content pages is real: a closed chapter is never fetched,
   so its text is not in the page and not on the network. Also proves the two
   settings of GATE_MODE behave as written.

     python3 -m http.server 8767 --directory . &
     node code/app/access/tests/content-gate.browser.js http://127.0.0.1:8767 /path/to/puppeteer-core
*/
"use strict";
var puppeteer = require(process.argv[3] || "puppeteer-core");
var base = (process.argv[2] || "http://127.0.0.1:8767").replace(/\/$/, "");
var pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("PASS " + name); } else { fail++; console.log("FAIL " + name + (d ? " :: " + d : "")); } }
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

var TOPIC = "gw-darcy";
var TOPIC_FILE = "topic-" + TOPIC + ".js";

(async function () {
  var b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  var p = await b.newPage();
  var errors = [];
  p.on("pageerror", function (e) { errors.push(e.message); });
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  var seen = [];
  p.on("request", function (r) { seen.push(r.url()); });
  function topicRequested() { return seen.some(function (u) { return u.indexOf(TOPIC_FILE) !== -1; }); }
  function reset() { seen = []; }

  async function openTopic() {
    reset();
    await p.goto(base + "/topic.html?topic=" + TOPIC, { waitUntil: "networkidle0" });
    await wait(900);
    return {
      lock: await p.$("[data-gate=locked]") !== null,
      hasContent: await p.evaluate(function (id) { return !!(window.TOPIC_CONTENT && window.TOPIC_CONTENT[id]); }, TOPIC),
      asked: topicRequested(),
      text: (await p.$eval("body", function (e) { return e.innerText; }))
    };
  }
  async function signOutSilently() {
    await p.goto(base + "/account.html", { waitUntil: "networkidle0" });
    await p.evaluate(function () {
      var k = "rafid.auth.v1:rafid.auth.v1";
      var raw = localStorage.getItem(k);
      if (!raw) return;
      try { var db = JSON.parse(raw); db.session = null; localStorage.setItem(k, JSON.stringify(db)); } catch (e) {}
    });
    await wait(200);
  }
  async function register(name, email, pw) {
    await signOutSilently();
    await p.goto(base + "/account.html", { waitUntil: "networkidle0" });
    await p.click('[data-go="register"]'); await wait(300);
    await p.type("#rName", name);
    await p.type("#rBirth", "1993");
    await p.type("#rPhone", "011" + String(Math.floor(10000000 + Math.random() * 89999999)));
    await p.type("#rEmail", email);
    await p.type("#rUni", "جامعة القاهرة");
    await p.type("#rFac", "كلية الهندسة");
    await p.select("#rYear", "4");
    await p.type("#rPass", pw);
    await p.click("#doRegister"); await wait(1800);
  }

  await p.goto(base + "/account.html", { waitUntil: "networkidle0" });
  await p.evaluate(function () { localStorage.clear(); });

  /* 1. the default: a visitor sees the platform exactly as before */
  var v = await openTopic();
  ok((await p.evaluate(function () { return window.RafidContentGate.MODE; })) === "students", "the default mode is students");
  ok(v.asked, "a visitor's chapter file is fetched, as it is today", TOPIC_FILE);
  ok(!v.lock && v.hasContent, "and the visitor reads the lesson");

  /* 2. a signed-in student, core not done: the file is never asked for */
  await register("المشرف", "admin@example.com", "Water2026x");
  await register("طالب", "student@example.com", "Water2026x");
  var s1 = await openTopic();
  ok(s1.lock, "a signed-in student sees the lock page");
  ok(!s1.asked, "and the chapter file is not requested at all", TOPIC_FILE);
  ok(!s1.hasContent, "so the lesson object does not exist in the page");
  ok(s1.text.indexOf("القانون في سطر") === -1, "and its text is not in the page");
  ok(await p.$eval("[data-gate=locked]", function (e) { return e.getAttribute("data-gate-file"); }) === "not-requested",
    "the lock panel marks the chapter file as never requested");
  var panelText = await p.$eval("[data-gate=locked]", function (e) { return e.innerText; });
  ok(panelText.indexOf("CSS") === -1 && panelText.indexOf("ملف") === -1 && panelText.indexOf("السيرفر") === -1,
    "and no developer sentence about files, servers or CSS reaches the student", panelText.slice(0, 160));
  await p.screenshot({ path: "/downloads/reports/content-gate-locked-390.png" });

  /* 3. the student asks, and the request is what the admin sees */
  await p.type("#gNote", "محتاج دارسي لشغل البئر");
  await p.click("#gAsk"); await wait(1400);
  var afterAsk = await openTopic();
  ok(afterAsk.text.indexOf("طلبك معلّق") !== -1, "after asking, the page reads as pending");
  ok(!afterAsk.asked, "and the chapter is still not fetched");

  /* 4. the admin approves */
  await signOutSilently();
  await p.goto(base + "/account.html", { waitUntil: "networkidle0" });
  await p.type("#lEmail", "admin@example.com"); await p.type("#lPass", "Water2026x");
  await p.click("#doLogin"); await wait(1600);
  await p.goto(base + "/admin-requests.html", { waitUntil: "networkidle0" }); await wait(900);
  ok((await p.$$("[data-approve]")).length === 1, "the admin sees the request");
  await p.click("[data-approve]"); await wait(1500);

  /* 5. the student now gets the real chapter, fetched */
  await signOutSilently();
  await p.goto(base + "/account.html", { waitUntil: "networkidle0" });
  await p.type("#lEmail", "student@example.com"); await p.type("#lPass", "Water2026x");
  await p.click("#doLogin"); await wait(1600);
  var s2 = await openTopic();
  ok(!s2.lock, "after approval the lock page is gone");
  ok(s2.asked, "and the chapter file is fetched", TOPIC_FILE);
  ok(s2.hasContent, "and the lesson object exists in the page");
  await p.screenshot({ path: "/downloads/reports/content-gate-open-390.png" });

  /* 6. the other setting of the one switch: visitors are gated too */
  var p2 = await b.newPage();
  var seen2 = [];
  p2.on("request", function (r) { seen2.push(r.url()); });
  await p2.evaluateOnNewDocument(function () { window.GATE_MODE = "students_and_visitors"; });
  await p2.goto(base + "/account.html", { waitUntil: "networkidle0" });
  await p2.evaluate(function () { localStorage.clear(); });
  seen2 = [];
  await p2.goto(base + "/topic.html?topic=" + TOPIC, { waitUntil: "networkidle0" });
  await wait(900);
  var mode2 = await p2.evaluate(function () { return window.RafidContentGate.mode(); });
  ok(mode2 === "students_and_visitors", "the switch reads students_and_visitors when it is set", mode2);
  ok(await p2.$("[data-gate=locked]") !== null, "a visitor is locked under that setting");
  ok(!seen2.some(function (u) { return u.indexOf(TOPIC_FILE) !== -1; }), "and the chapter file is not requested for a visitor either");
  var hasC = await p2.evaluate(function (id) { return !!(window.TOPIC_CONTENT && window.TOPIC_CONTENT[id]); }, TOPIC);
  ok(!hasC, "so the visitor has no lesson object");
  await p2.close();

  /* 7. a topic on the core path is never gated */
  await p.goto(base + "/topic.html?topic=cl-seepage", { waitUntil: "networkidle0" });
  await wait(900);
  ok(await p.$("[data-gate=locked]") === null, "a core chapter stays open to the same student");
  ok((await p.evaluate(function () { return !!(window.TOPIC_CONTENT && window.TOPIC_CONTENT["cl-seepage"]); })), "and its file is fetched");

  ok(errors.length === 0, "no script errors", errors.join(" | "));
  console.log("DONE passes=" + pass + " fails=" + fail);
  await b.close();
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("THREW " + e.message); process.exit(2); });
