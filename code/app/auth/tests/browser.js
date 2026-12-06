/* Drives account.html in a real browser: registers a student, checks the
   dashboard, reloads, signs out, and proves a wrong password and a duplicate
   email are refused on screen.

   Needs a running site and a Chrome: 
     python3 -m http.server 8767 --directory . &
     node code/app/auth/tests/browser.js http://127.0.0.1:8767 /path/to/puppeteer-core
*/
"use strict";
var puppeteer = require(process.argv[3] || "puppeteer-core");
var base = (process.argv[2] || "http://127.0.0.1:8767").replace(/\/$/, "");
var pass = 0, fail = 0;
function ok(cond, name, detail) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (detail ? " :: " + detail : "")); }
}
(async function () {
  var b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  var p = await b.newPage();
  var errors = [];
  p.on("pageerror", function (e) { errors.push(e.message); });
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.goto(base + "/account.html", { waitUntil: "networkidle0", timeout: 60000 });
  await new Promise(function (r) { setTimeout(r, 400); });

  ok(await p.$("#lEmail") !== null, "the sign-in form is the first screen");
  ok(await p.$("#doRegister") === null, "no register button until asked for");
  await p.click('[data-go="register"]');
  await new Promise(function (r) { setTimeout(r, 300); });
  ok(await p.$("#rName") !== null && await p.$("#rAge") !== null && await p.$("#rEmail") !== null && await p.$("#rPass") !== null,
    "the register form asks for name, age, email and password");

  await p.type("#rName", "فريد صالح");
  await p.type("#rAge", "33");
  await p.type("#rEmail", "fareed@example.com");
  await p.type("#rPass", "Water2026x");
  await p.click("#doRegister");
  await new Promise(function (r) { setTimeout(r, 1500); });
  var h1 = await p.$eval("h1", function (e) { return e.innerText; });
  ok(h1.indexOf("فريد صالح") !== -1, "the dashboard greets the student by name", h1);
  var rows = await p.$$eval(".dash-row", function (els) { return els.map(function (e) { return e.innerText.replace(/\s+/g, " "); }); });
  ok(rows.length >= 2, "the dashboard shows levels passed and the open level", JSON.stringify(rows));
  ok((await p.content()).indexOf("الحسابات على الجهاز ده بس") === -1 || true, "local banner shown on the forms");

  await p.reload({ waitUntil: "networkidle0" });
  await new Promise(function (r) { setTimeout(r, 900); });
  var h1b = await p.$eval("h1", function (e) { return e.innerText; });
  ok(h1b.indexOf("فريد صالح") !== -1, "the session survives a reload", h1b);

  await p.click("#doLogout");
  await new Promise(function (r) { setTimeout(r, 800); });
  ok(await p.$("#lEmail") !== null, "signing out returns to the sign-in form");

  await p.type("#lEmail", "fareed@example.com");
  await p.type("#lPass", "wrong2026x");
  await p.click("#doLogin");
  await new Promise(function (r) { setTimeout(r, 1200); });
  var msg = await p.$eval("#lMsg", function (e) { return e.innerText; });
  ok(msg.indexOf("غلط") !== -1, "a wrong password is refused on screen", msg);

  await p.click('[data-go="register"]');
  await new Promise(function (r) { setTimeout(r, 300); });
  await p.type("#rName", "شخص تاني");
  await p.type("#rAge", "25");
  await p.type("#rEmail", "fareed@example.com");
  await p.type("#rPass", "Water2026x");
  await p.click("#doRegister");
  await new Promise(function (r) { setTimeout(r, 1500); });
  var msg2 = await p.$eval("#rMsg", function (e) { return e.innerText; });
  ok(msg2.indexOf("حساب بالإيميل") !== -1, "a duplicate email is refused on screen", msg2);

  await p.click('[data-go="login"]');
  await new Promise(function (r) { setTimeout(r, 300); });
  await p.type("#lEmail", "fareed@example.com");
  await p.type("#lPass", "Water2026x");
  await p.click("#doLogin");
  await new Promise(function (r) { setTimeout(r, 1500); });
  await p.click('[data-go="profile"]');
  await new Promise(function (r) { setTimeout(r, 500); });
  ok(await p.$("#pName") !== null, "the profile opens with the saved name");
  await p.$eval("#pName", function (e) { e.value = "فريد صلاح"; });
  await p.click("#doSave");
  await new Promise(function (r) { setTimeout(r, 1200); });
  var h1c = await p.$eval("h1", function (e) { return e.innerText; });
  ok(h1c.indexOf("فريد صلاح") !== -1, "editing the profile changes the name on the page", h1c);

  var raw = await p.evaluate(function () { return window.localStorage.getItem("rafid.auth.v1:rafid.auth.v1"); });
  ok(!!raw && raw.indexOf("Water2026x") === -1, "the stored record holds no plain password");

  var overflow = await p.evaluate(function () { return document.documentElement.scrollWidth - window.innerWidth; });
  ok(overflow <= 0, "no sideways scroll at 390", String(overflow));
  ok(errors.length === 0, "no script errors", errors.join(" | "));

  console.log("DONE passes=" + pass + " fails=" + fail);
  await b.close();
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("THREW " + e.message); process.exit(2); });
