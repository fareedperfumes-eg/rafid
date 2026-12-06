/* ==========================================================================
   Rafid achievement paper: the data a certificate carries, and the drawing of
   it on a canvas.

   The rule this file exists to enforce: no paper is produced without a real
   result. build() returns ok:false and names what is missing unless there is
   a passed level record with a score, the student's own name, and the identity
   the paper prints (university, faculty, study year). A missing specialty is
   not a blocker: it prints as "غير مذكور" rather than being guessed.

   Nothing here reaches a server. The file is drawn in the browser from the
   account record and the level record already on the device, and saved to the
   device. The paper says so on its face, so nobody mistakes it for a document
   that can be checked against an issuer.

     var built = RafidCertificate.build({ user: me, level: L, rec: r });
     if (built.ok) RafidCertificate.draw(canvas, built.cert, { lang: "ar" });
   ========================================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.RafidCertificate = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var BRAND = "#0d5c63";
  var INK = "#17242c";
  var INK2 = "#41535d";
  var INK3 = "#6b7a83";
  var PAPER = "#fcfbf8";
  var LINE = "#ddd6c7";

  function clean(s) { return typeof s === "string" ? s.trim() : ""; }
  function has(s) { return clean(s).length > 0; }
  function iso(v) { return typeof v === "string" && !isNaN(Date.parse(v)); }
  /* A date on a paper a stranger will read: "٤ ديسمبر ٢٠٢٦", not "4/12/2026",
     which is 12 April to half the world. */
  var MONTHS_AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  var MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function arDigits(v) {
    return String(v).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; });
  }
  function dayOf(v, ar) {
    var d = new Date(v);
    if (ar) return arDigits(d.getDate()) + " " + MONTHS_AR[d.getMonth()] + " " + arDigits(d.getFullYear());
    return d.getDate() + " " + MONTHS_EN[d.getMonth()] + " " + d.getFullYear();
  }

  /* A stable 6-hex fingerprint of the facts the paper carries: the same result
     always prints the same number, and a different result cannot keep it. It is
     a local reference, not an issuer's serial: there is no server to ask. */
  function fingerprint(str) {
    var h = 2166136261, g = 0x9e3779b9, i;
    for (i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    for (i = 0; i < str.length; i++) { g = Math.imul(g ^ str.charCodeAt(i), 2654435761); }
    return ((h >>> 0).toString(16) + (g >>> 0).toString(16)).toUpperCase().slice(0, 6);
  }

  /* the names of the things a paper needs, so the page can say what to fix.
     A level is certified when its check is passed AND every chapter it holds is
     finished (all three of that chapter's levels), so the paper stands for the
     level, not for one lucky attempt. */
  var NEED = {
    name: "اسم الطالب في الحساب",
    level: "المستوى",
    result: "نتيجة مجتازة مسجّلة لهذا المستوى",
    score: "نسبة النتيجة",
    passedAt: "تاريخ الاجتياز",
    chapters: "فصول المستوى المكتملة",
    university: "الجامعة",
    faculty: "الكلية",
    studyYear: "الفرقة"
  };
  var ORDER = ["name", "level", "result", "score", "passedAt", "chapters", "university", "faculty", "studyYear"];

  function build(input) {
    input = input || {};
    var user = input.user || {};
    var level = input.level || null;
    var rec = input.rec || null;
    var lang = input.lang === "en" ? "en" : "ar";
    var missing = [];

    if (clean(user.name).length < 2) missing.push("name");
    if (!level || !has(level.id)) missing.push("level");
    if (!rec || rec.passed !== true) missing.push("result");
    else {
      if (typeof rec.best !== "number" || rec.best < 0 || rec.best > 100) missing.push("score");
      if (!iso(rec.at)) missing.push("passedAt");
    }
    var chapters = Array.isArray(input.chapters) ? input.chapters : null;
    var unfinished = chapters ? chapters.filter(function (c) { return !c || c.complete !== true; }) : [];
    if (!has(user.university)) missing.push("university");
    if (!has(user.faculty)) missing.push("faculty");
    if (user.studyYear === null || user.studyYear === undefined || user.studyYear === "") missing.push("studyYear");

    if (missing.length) {
      var names = ORDER.filter(function (k) { return missing.indexOf(k) !== -1; }).map(function (k) { return NEED[k]; });
      return {
        ok: false,
        missing: missing,
        message: lang === "ar"
          ? "مش هتتولد شهادة ناقصة. الناقص: " + names.join("، ") + "."
          : "No paper is produced with gaps. Missing: " + names.join(", ") + "."
      };
    }

    /* the level is not finished until its chapters are */
    if (!chapters || !chapters.length) {
      return {
        ok: false, missing: ["chapters"], reason: "NO_CHAPTERS",
        message: lang === "ar"
          ? "المستوى ده مفيهوش فصول مكتوبة، فمفيش إنجاز يتشهد عليه."
          : "This level holds no written chapters, so there is no achievement to certify."
      };
    }
    if (unfinished.length) {
      var titles = unfinished.slice(0, 3).map(function (c) { return clean(c && c.title); }).filter(Boolean);
      return {
        ok: false, missing: ["chapters"], reason: "INCOMPLETE", incomplete: unfinished.map(function (c) { return c && c.id; }),
        message: lang === "ar"
          ? "الشهادة بعد إتمام المستوى: ناقص " + unfinished.length + " من " + chapters.length + " فصل" +
            (titles.length ? " (" + titles.join("، ") + (unfinished.length > titles.length ? " وغيرها" : "") + ")" : "") + "."
          : "The paper follows a finished level: " + unfinished.length + " of " + chapters.length + " chapters are not done" +
            (titles.length ? " (" + titles.join(", ") + (unfinished.length > titles.length ? ", and more" : "") + ")" : "") + "."
      };
    }

    var passedAt = new Date(rec.at);
    var issuedAt = input.now ? new Date(input.now) : new Date();
    var cert = {
      name: clean(user.name),
      university: clean(user.university),
      faculty: clean(user.faculty),
      studyYear: user.studyYear,
      specialty: clean(user.specialty) || null,
      levelId: level.id,
      levelName: clean(lang === "en" ? level.en : level.ar) || level.id,
      levelSub: clean((level.sub && (lang === "en" ? level.sub.en : level.sub.ar)) || ""),
      best: rec.best,
      correct: typeof rec.correct === "number" ? rec.correct : null,
      total: typeof rec.total === "number" ? rec.total : null,
      passedAt: passedAt.toISOString(),
      issuedAt: issuedAt.toISOString(),
      chapters: chapters.length,
      lang: lang
    };
    cert.serial = "MRD-" + passedAt.getFullYear() + "-" + cert.levelId + "-" +
      fingerprint([cert.name, cert.levelId, String(cert.best), cert.passedAt].join("|"));
    return { ok: true, cert: cert };
  }

  /* The lines the paper prints. The on-screen preview and the drawn file read
     from this one list, so the preview cannot promise what the file lacks. */
  function lines(cert, lang) {
    lang = lang || cert.lang || "ar";
    var ar = lang !== "en";
    var out = [
      { k: "student", label: ar ? "الطالب" : "Student", value: cert.name },
      { k: "university", label: ar ? "الجامعة" : "University", value: cert.university },
      { k: "faculty", label: ar ? "الكلية" : "Faculty", value: cert.faculty },
      { k: "year", label: ar ? "الفرقة" : "Study year", value: ar ? arDigits(String(cert.studyYear)) : String(cert.studyYear) },
      { k: "specialty", label: ar ? "التخصص" : "Specialty", value: cert.specialty || (ar ? "غير مذكور" : "not stated") },
      { k: "level", label: ar ? "المستوى المجتاز" : "Level passed", value: cert.levelName },
      {
        k: "score", label: ar ? "النتيجة" : "Score",
        /* the numbers the record holds, written in the reader's digits; the
           reference below stays Latin because it is a code to copy, not a count */
        value: ar
          ? arDigits(cert.best) + "٪" + (cert.correct !== null && cert.total !== null ? " · " + arDigits(cert.correct) + " من " + arDigits(cert.total) : "")
          : cert.best + "%" + (cert.correct !== null && cert.total !== null ? " · " + cert.correct + "/" + cert.total : "")
      },
      { k: "date", label: ar ? "تاريخ الاجتياز" : "Passed on", value: dayOf(cert.passedAt, ar) },
      { k: "serial", label: ar ? "رقم الشهادة" : "Reference", value: cert.serial }
    ];
    return out;
  }

  /* ------------------------------------------------------------- drawing */
  function iso2(s) { return "\u2066" + s + "\u2069"; }   /* keep numbers left-to-right inside Arabic */

  function draw(canvas, cert, opts) {
    opts = opts || {};
    var lang = opts.lang || cert.lang || "ar";
    var ar = lang !== "en";
    var W = 1600, H = 1130, pad = 64;
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("this browser cannot draw the certificate");

    ctx.direction = "rtl";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, W, H);

    /* frame: two rules, the outer one heavier */
    ctx.strokeStyle = BRAND;
    ctx.lineWidth = 6;
    ctx.strokeRect(pad, pad, W - pad * 2, H - pad * 2);
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 2;
    ctx.strokeRect(pad + 16, pad + 16, W - pad * 2 - 32, H - pad * 2 - 32);

    var cx = W / 2;

    ctx.fillStyle = BRAND;
    ctx.font = '600 30px "Plex Arabic", "Noto Sans Arabic", Tahoma, sans-serif';
    ctx.fillText(ar ? "منصة مورد" : "MAWRID", cx, 168);
    ctx.fillStyle = INK3;
    ctx.font = '400 20px "Plex Arabic", "Noto Sans Arabic", Tahoma, sans-serif';
    ctx.fillText(ar ? "حيث تصبح المياه هندسة" : "where water becomes engineering", cx, 202);

    ctx.fillStyle = INK;
    ctx.font = '700 64px "Plex Arabic", "Noto Sans Arabic", Tahoma, sans-serif';
    ctx.fillText(ar ? "شهادة إنجاز" : "Achievement", cx, 300);

    ctx.strokeStyle = LINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 120, 330);
    ctx.lineTo(cx + 120, 330);
    ctx.stroke();

    ctx.fillStyle = INK2;
    ctx.font = '400 24px "Plex Arabic", "Noto Sans Arabic", Tahoma, sans-serif';
    ctx.fillText(ar ? "تشهد منصة مورد أن" : "MAWRID records that", cx, 380);

    ctx.fillStyle = BRAND;
    ctx.font = '700 56px "Plex Arabic", "Noto Sans Arabic", Tahoma, sans-serif';
    ctx.fillText(cert.name, cx, 452);

    ctx.fillStyle = INK;
    ctx.font = '400 26px "Plex Arabic", "Noto Sans Arabic", Tahoma, sans-serif';
    ctx.fillText(ar ? "اجتاز المستوى التالي في مساره التعليمي" : "passed the following level on their path", cx, 500);

    ctx.fillStyle = INK;
    ctx.font = '600 34px "Plex Arabic", "Noto Sans Arabic", Tahoma, sans-serif';
    wrap(ctx, cert.levelName, cx, 552, W - 360, 44);

    ctx.fillStyle = INK3;
    ctx.font = '400 22px "Plex Arabic", "Noto Sans Arabic", Tahoma, sans-serif';
    var scoreLine = ar
      ? "بنتيجة " + arDigits(cert.best) + "٪" +
        (cert.correct !== null && cert.total !== null ? " · " + arDigits(cert.correct) + " من " + arDigits(cert.total) + " سؤالًا" : "")
      : "with " + cert.best + "%" + (cert.correct !== null && cert.total !== null ? " · " + cert.correct + " of " + cert.total : "");
    ctx.fillText(scoreLine, cx, 604);

    /* the identity block: one row per fact, label at the right edge and the
       value beside it, so a long faculty name has the whole width to run into */
    var rows = lines(cert, lang).filter(function (l) {
      return ["university", "faculty", "year", "specialty", "date", "serial"].indexOf(l.k) !== -1;
    });
    var top = 664, rowH = 46;
    var labelX = W - pad - 72, valueX = labelX - 250;
    rows.forEach(function (r, i) {
      var y = top + i * rowH;
      ctx.textAlign = "right";
      ctx.fillStyle = INK3;
      ctx.font = '400 20px "Plex Arabic", "Noto Sans Arabic", Tahoma, sans-serif';
      ctx.fillText(r.label, labelX, y);
      ctx.fillStyle = INK;
      ctx.font = '600 24px "Plex Arabic", "Noto Sans Arabic", Tahoma, sans-serif';
      var val = /^[0-9]/.test(r.value) || /^MRD-/.test(r.value) ? iso2(r.value) : r.value;
      ctx.fillText(val, valueX, y);
    });
    ctx.textAlign = "center";

    /* the honest footer: what this paper is and is not */
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad + 60, H - 190);
    ctx.lineTo(W - pad - 60, H - 190);
    ctx.stroke();

    ctx.fillStyle = INK3;
    ctx.font = '400 18px "Plex Arabic", "Noto Sans Arabic", Tahoma, sans-serif';
    var foot = ar
      ? "صدرت من هذا الجهاز من بيانات حسابك وسجل اجتيازك عليه · لا تصدرها جهة خارجية ولا يمكن التحقق منها عندها"
      : "Issued on this device from your own account and level record · no outside body issued it and none can verify it";
    wrap(ctx, foot, cx, H - 148, W - 260, 26);
    ctx.fillText(ar ? "تاريخ الإصدار " + dayOf(cert.issuedAt, true) : "Issued " + dayOf(cert.issuedAt), cx, H - 100);
    return cert;
  }

  function wrap(ctx, text, cx, y, maxW, lh) {
    var words = String(text).split(" "), line = "", lines = [], i;
    for (i = 0; i < words.length; i++) {
      var test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = words[i]; }
      else line = test;
    }
    if (line) lines.push(line);
    lines.forEach(function (l, k) { ctx.fillText(l, cx, y + k * lh); });
  }

  function fileName(cert) {
    return "mawrid-" + cert.levelId + "-" + cert.serial + ".png";
  }

  return { build: build, lines: lines, draw: draw, fileName: fileName, fingerprint: fingerprint, dayOf: dayOf, NEED: NEED };
});
