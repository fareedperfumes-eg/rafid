/* Drives account.html in a real browser: registers a student with the full
   identity, checks the dashboard, proves the achievement paper refuses to exist
   before a real result and then really downloads a PNG once one exists, and
   proves a wrong password and a duplicate email are refused on screen.

   Needs a running site and a Chrome:
     python3 -m http.server 8767 --directory . &
     node code/app/auth/tests/browser.js http://127.0.0.1:8767 /path/to/puppeteer-core
*/
"use strict";
var puppeteer = require(process.argv[3] || "puppeteer-core");
var fs = require("fs");
var path = require("path");
var os = require("os");
var base = (process.argv[2] || "http://127.0.0.1:8767").replace(/\/$/, "");
var pass = 0, fail = 0;
function ok(cond, name, detail) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (detail ? " :: " + detail : "")); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

(async function () {
  var dl = fs.mkdtempSync(path.join(os.tmpdir(), "rafid-dl-"));
  var b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  var p = await b.newPage();
  var errors = [];
  p.on("pageerror", function (e) { errors.push(e.message); });
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  var client = await p.createCDPSession();
  await client.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: dl });

  await p.goto(base + "/account.html", { waitUntil: "networkidle0", timeout: 60000 });
  await sleep(400);

  ok(await p.$("#lEmail") !== null, "the sign-in form is the first screen");
  ok(await p.$("#doRegister") === null, "no register button until asked for");
  await p.click('[data-go="register"]');
  await sleep(300);

  var ids = ["rName", "rBirth", "rPhone", "rEmail", "rUni", "rFac", "rYear", "rSpec", "rPass"];
  var present = [];
  for (var i = 0; i < ids.length; i++) present.push(await p.$("#" + ids[i]) !== null);
  ok(present.every(Boolean), "the register form asks for the nine fields the voice notes named", JSON.stringify(present));
  var html = await p.content();
  ok(html.indexOf("غير متحقق") !== -1, "the email field says it is unverified, with no fake verify button");

  await p.type("#rName", "فريد صالح أحمد");
  await p.type("#rBirth", "1993");
  await p.type("#rPhone", "01123456789");
  await p.type("#rEmail", "fareed@example.com");
  await p.type("#rUni", "جامعة القاهرة");
  await p.type("#rFac", "كلية الهندسة");
  await p.select("#rYear", "4");
  await p.type("#rSpec", "الري والهيدروليكا");
  await p.type("#rPass", "Water2026x");
  await p.click("#doRegister");
  await sleep(1800);

  var h1 = await p.$eval("h1", function (e) { return e.innerText; });
  ok(h1.indexOf("فريد صالح") !== -1, "the dashboard greets the student by name", h1);
  var rows = await p.$$eval(".dash-row", function (els) { return els.map(function (e) { return e.innerText.replace(/\s+/g, " "); }); });
  var joined = rows.join(" | ");
  ok(joined.indexOf("جامعة القاهرة") !== -1, "the dashboard shows the university from the account", joined);
  ok(joined.indexOf("كلية الهندسة") !== -1, "the dashboard shows the faculty", joined);
  ok(rows.length >= 4, "the dashboard shows identity rows and the level counters", JSON.stringify(rows));
  var body = await p.content();
  ok(body.indexOf("غير متحقق") !== -1, "the email is marked unverified on the dashboard too");
  ok(body.indexOf("مفيش شهادة قبل نتيجة حقيقية") !== -1, "no paper is offered before a real result");

  /* a real pass record, written the way the level check writes it, but with the
     level's chapter still unfinished: the paper must not exist */
  await p.evaluate(function () {
    localStorage.setItem("rafid.levels.v1", JSON.stringify({
      CL1: { tries: 1, last: 83, best: 83, total: 12, correct: 10, passed: true, at: "2026-12-04T18:20:00.000Z" }
    }));
  });
  await p.reload({ waitUntil: "networkidle0" });
  await sleep(1200);
  var incMsg = await p.$eval(".ac-card .ac-msg.bad", function (e) { return e.innerText.replace(/\s+/g, " "); }).catch(function () { return ""; });
  ok(/ناقص 1 من 1/.test(incMsg), "a passed check with an unfinished chapter builds no paper", incMsg);
  ok(await p.$("#doCert") === null, "and the export button is not on the page at all");
  var chs = await p.$$eval(".cert-chs li", function (els) { return els.map(function (e) { return e.innerText.replace(/\s+/g, " "); }); });
  ok(chs.length === 1 && /لم يكتمل/.test(chs[0]), "the card names the chapter that is not finished", JSON.stringify(chs));
  var downloads0 = fs.readdirSync(dl).length;
  ok(downloads0 === 0, "nothing was written to the device", JSON.stringify(fs.readdirSync(dl)));

  /* now the chapter's three levels are done too: the level is finished */
  await p.evaluate(function () {
    localStorage.setItem("rafid.progress.v2", JSON.stringify({
      v: 2,
      topics: {
        "cl-seepage": {
          levels: {
            "1": { best: 9, total: 10, passed: true, tries: 1, at: "2026-12-02T09:00:00.000Z" },
            "2": { best: 8, total: 10, passed: true, tries: 1, at: "2026-12-03T09:00:00.000Z" },
            "3": { passed: true, at: "2026-12-04T09:00:00.000Z" }
          },
          wrong: [], bank: [], interview: [], decision: true
        }
      }
    }));
  });
  await p.reload({ waitUntil: "networkidle0" });
  await sleep(1200);
  ok(await p.$("#doCert") !== null, "a finished level brings the export button back");
  var rows2 = await p.$$eval(".dash-row", function (els) { return els.map(function (e) { return e.innerText.replace(/\s+/g, " "); }); });
  var j2 = rows2.join(" | ");
  ok(j2.indexOf("٨٣٪ · ١٠ من ١٢") !== -1, "the paper preview carries the recorded score in Arabic digits", j2);
  ok(/MRD-2026-CL1-[0-9A-F]{6}/.test(j2), "the paper carries a reference built from the record", j2);
  ok(j2.indexOf("٤ ديسمبر ٢٠٢٦") !== -1, "the paper carries the date of the pass, written as a month name", j2);
  ok(j2.indexOf("غير مذكور") === -1, "nothing on the paper reads as missing", j2);

  await p.click("#doCert");
  await sleep(2500);
  var files = fs.readdirSync(dl).filter(function (f) { return /\.png$/.test(f); });
  ok(files.length === 1, "pressing the button writes one PNG to the device", JSON.stringify(fs.readdirSync(dl)));
  if (files.length) {
    var buf = fs.readFileSync(path.join(dl, files[0]));
    var isPng = buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    var w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
    ok(isPng, "the downloaded file is a real PNG", files[0]);
    ok(w === 1600 && h === 1130, "the PNG is the full paper at 1600x1130", w + "x" + h);
    ok(buf.length > 40000, "the PNG carries the drawn text, not a blank sheet", buf.length + " bytes");
    ok(/^mawrid-CL1-MRD-2026-CL1-[0-9A-F]{6}\.png$/.test(files[0]), "the file name carries the level and the reference", files[0]);
    fs.copyFileSync(path.join(dl, files[0]), "/tmp/cert-downloaded.png");
  }
  var msg = await p.$eval("#certMsg", function (e) { return e.innerText; }).catch(function () { return ""; });
  ok(msg.indexOf("اتنزلت") !== -1, "the page says the file landed", msg);

  /* the print path: the browser writes the PDF, from the HTML paper, as text */
  ok(await p.$("#doPrint") !== null, "the print / save-as-PDF button is there beside the image");
  var pdfPath = path.join(dl, "cert-print.pdf");
  await p.pdf({ path: pdfPath, format: "A4", landscape: true, printBackground: true });
  var pdf = fs.readFileSync(pdfPath);
  ok(pdf.slice(0, 5).toString() === "%PDF-", "the print path writes a real PDF", pdfPath);
  var latin = pdf.toString("latin1");
  ok(latin.indexOf("/Font") !== -1, "the PDF carries an embedded font, so its content is text");
  ok(!/\/Subtype\s*\/Image/.test(latin), "the PDF holds no image object, so the paper is not a picture in a wrapper");
  ok(pdf.length > 4000 && pdf.length < 400000, "and the file is a real page, not an empty one", pdf.length + " bytes");
  var sheet = await p.$eval("#certPrint", function (e) { return e.innerText.replace(/\s+/g, " "); });
  ok(sheet.indexOf("فريد صالح أحمد") !== -1 && sheet.indexOf("MRD-2026-CL1-") !== -1,
    "the printable sheet carries the same name and reference as the image", sheet.slice(0, 120));
  ok(sheet.indexOf("٤ ديسمبر ٢٠٢٦") !== -1 && sheet.indexOf("4/12/2026") === -1,
    "the sheet writes the date the same way the image does, as a month name", sheet.slice(-160));
  fs.copyFileSync(pdfPath, "/tmp/cert-print.pdf");

  await p.reload({ waitUntil: "networkidle0" });
  await sleep(900);
  var h1b = await p.$eval("h1", function (e) { return e.innerText; });
  ok(h1b.indexOf("فريد صالح") !== -1, "the session survives a reload", h1b);

  await p.click("#doLogout");
  await sleep(800);
  ok(await p.$("#lEmail") !== null, "signing out returns to the sign-in form");

  await p.type("#lEmail", "fareed@example.com");
  await p.type("#lPass", "wrong2026x");
  await p.click("#doLogin");
  await sleep(1200);
  var lmsg = await p.$eval("#lMsg", function (e) { return e.innerText; });
  ok(lmsg.indexOf("غلط") !== -1, "a wrong password is refused on screen", lmsg);

  await p.click('[data-go="register"]');
  await sleep(300);
  await p.type("#rName", "شخص تاني");
  await p.type("#rBirth", "1998");
  await p.type("#rPhone", "01098765432");
  await p.type("#rEmail", "fareed@example.com");
  await p.type("#rUni", "جامعة عين شمس");
  await p.type("#rFac", "كلية الهندسة");
  await p.select("#rYear", "2");
  await p.type("#rPass", "Water2026x");
  await p.click("#doRegister");
  await sleep(1500);
  var rmsg = await p.$eval("#rMsg", function (e) { return e.innerText; });
  ok(rmsg.indexOf("حساب بالإيميل") !== -1, "a duplicate email is refused on screen", rmsg);

  await p.click('[data-go="login"]');
  await sleep(300);
  await p.type("#lEmail", "fareed@example.com");
  await p.type("#lPass", "Water2026x");
  await p.click("#doLogin");
  await sleep(1600);
  await p.click('[data-go="profile"]');
  await sleep(600);
  ok(await p.$("#pUni") !== null && await p.$("#pYear") !== null, "the profile carries the identity fields");
  await p.$eval("#pName", function (e) { e.value = "فريد صلاح"; });
  await p.click("#doSave");
  await sleep(1400);
  var h1c = await p.$eval("h1", function (e) { return e.innerText; });
  ok(h1c.indexOf("فريد صلاح") !== -1, "editing the profile changes the name on the page", h1c);

  var raw = await p.evaluate(function () { return window.localStorage.getItem("rafid.auth.v1:rafid.auth.v1"); });
  ok(!!raw && raw.indexOf("Water2026x") === -1, "the stored record holds no plain password");
  ok(!!raw && raw.indexOf("01123456789") !== -1, "the phone is stored normalized");

  var overflow = await p.evaluate(function () { return document.documentElement.scrollWidth - window.innerWidth; });
  ok(overflow <= 0, "no sideways scroll at 390", String(overflow));
  ok(errors.length === 0, "no script errors", errors.join(" | "));

  console.log("DONE passes=" + pass + " fails=" + fail);
  await b.close();
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("THREW " + e.message); process.exit(2); });
