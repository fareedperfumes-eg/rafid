/* Proves the gate is real: a locked track has no lesson node in the DOM, a
   student's request opens nothing, an admin approval opens it, and a student
   cannot decide.

     python3 -m http.server 8767 --directory . &
     node code/app/access/tests/gate.browser.js http://127.0.0.1:8767 /path/to/puppeteer-core
*/
"use strict";
var puppeteer = require(process.argv[3] || "puppeteer-core");
var base = (process.argv[2] || "http://127.0.0.1:8767").replace(/\/$/, "");
var pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("PASS " + name); } else { fail++; console.log("FAIL " + name + (d ? " :: " + d : "")); } }
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

(async function () {
  var b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  var p = await b.newPage();
  var errors = [];
  p.on("pageerror", function (e) { errors.push(e.message); });
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

  /* the account page shows the dashboard while a session exists, so every
     helper starts by ending the session in the stored record, not by guessing
     which screen is on. */
  async function signOutSilently() {
    await p.goto(base + "/account.html", { waitUntil: "networkidle0" });
    await p.evaluate(function () {
      var k = "rafid.auth.v1:rafid.auth.v1";
      var raw = localStorage.getItem(k);
      if (!raw) return;
      try { var db = JSON.parse(raw); db.session = null; localStorage.setItem(k, JSON.stringify(db)); } catch (e) {}
    });
    await p.reload({ waitUntil: "networkidle0" });
    await wait(300);
  }
  async function register(name, email, pw) {
    await signOutSilently();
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
    return await p.$eval("h1", function (e) { return e.innerText; });
  }
  async function login(email, pw) {
    await signOutSilently();
    await p.type("#lEmail", email); await p.type("#lPass", pw);
    await p.click("#doLogin"); await wait(1600);
    return await p.$eval("h1", function (e) { return e.innerText; });
  }
  async function logout() {
    if (await p.$("#doLogout")) { await p.click("#doLogout"); await wait(800); }
  }

  /* 1. a stranger sees the lock, and no lesson exists in the DOM */
  await p.goto(base + "/track-gate.html?track=groundwater", { waitUntil: "networkidle0" });
  await wait(600);
  ok((await p.content()).indexOf("التخصص مقفول") !== -1, "a locked track shows the lock panel");
  ok((await p.$$(".cs-row")).length === 0, "and not one lesson row exists in the DOM", String((await p.$$(".cs-row")).length));

  /* 2. the admin account, then a student account */
  await register("المشرف", "admin@example.com", "Water2026x");
  await register("طالب", "student@example.com", "Water2026x");
  ok((await p.content()).indexOf("طالب") !== -1, "the student account was created");

  /* 3. the student asks, and the track stays shut */
  await p.goto(base + "/track-gate.html?track=groundwater", { waitUntil: "networkidle0" });
  await wait(600);
  ok(await p.$("#gNote") !== null, "a signed-in student gets the request field");
  await p.type("#gNote", "شغلي في بئر ومحتاج الجوفية");
  await p.click("#gAsk"); await wait(1200);
  var afterAsk = await p.content();
  ok(afterAsk.indexOf("معلّق") !== -1, "the request reads as pending on the page");
  ok((await p.$$(".cs-row")).length === 0, "the pending request opened nothing", String((await p.$$(".cs-row")).length));

  /* 4. a student cannot open the admin panel's decisions */
  await p.goto(base + "/admin-requests.html", { waitUntil: "networkidle0" });
  await wait(600);
  ok((await p.content()).indexOf("حسابك طالب، مش مشرف") !== -1, "the admin page refuses a student account");
  ok((await p.$$("[data-approve]")).length === 0, "and offers no approve button at all");

  /* 5. the admin sees the request and approves it */
  await logout();
  await login("admin@example.com", "Water2026x");
  await p.goto(base + "/admin-requests.html", { waitUntil: "networkidle0" });
  await wait(900);
  ok((await p.$$("[data-approve]")).length === 1, "the admin sees exactly one pending request", String((await p.$$("[data-approve]")).length));
  ok((await p.content()).indexOf("شغلي في بئر") !== -1, "with the student's reason");
  await p.screenshot({ path: "/downloads/reports/admin-requests-390.png" });
  await p.click("[data-approve]"); await wait(1500);
  ok((await p.$$("[data-approve]")).length === 0, "after approving, nothing is pending");
  ok((await p.content()).indexOf("اتفتح التخصص للطالب") !== -1, "and the page says the track opened");

  /* 5b. the filter: a status, a search that matches, a search that does not */
  await p.select("#rqStatus", "all"); await wait(700);
  ok((await p.$$("[data-rq]")).length === 1, "the status filter shows the decided request", String((await p.$$("[data-rq]")).length));
  await p.type("#rqSearch", "مفيش حاجة كده"); await wait(800);
  ok((await p.$$("[data-rq]")).length === 0, "a search with no match shows no rows");
  ok((await p.content()).indexOf("مفيش طلبات مطابقة") !== -1, "and says so instead of an empty list");
  await p.$eval("#rqSearch", function (e) { e.value = "طالب"; e.dispatchEvent(new Event("input")); }); await wait(800);
  ok((await p.$$("[data-rq]")).length === 1, "searching the student's name keeps the request", String((await p.$$("[data-rq]")).length));
  await p.screenshot({ path: "/downloads/reports/admin-requests-filter-390.png" });

  /* 6. the student now sees the lessons, as real DOM nodes */
  await logout();
  await login("student@example.com", "Water2026x");
  await p.goto(base + "/track-gate.html?track=groundwater", { waitUntil: "networkidle0" });
  await wait(900);
  var rows = await p.$$(".cs-row");
  ok(rows.length > 0, "the approved student sees the level rows", String(rows.length));
  ok((await p.content()).indexOf("التخصص مقفول") === -1, "and the lock panel is gone");
  await p.screenshot({ path: "/downloads/reports/track-gate-open-390.png" });

  /* 7. another student is still shut out */
  await logout();
  await register("طالب تاني", "other@example.com", "Water2026x");
  await p.goto(base + "/track-gate.html?track=groundwater", { waitUntil: "networkidle0" });
  await wait(700);
  ok((await p.$$(".cs-row")).length === 0, "the grant belongs to one student only");

  ok(errors.length === 0, "no script errors", errors.join(" | "));
  console.log("DONE passes=" + pass + " fails=" + fail);
  await b.close();
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("THREW " + e.message); process.exit(2); });
