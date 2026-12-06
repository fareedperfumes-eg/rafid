/* ==========================================================================
   Student analytics, local mode.
   Every figure on this page is computed by learn-data.js from what this
   browser stored. Where a source is empty the page says so instead of
   showing a zero that looks like a measurement.
   ========================================================================== */
(function () {
  "use strict";

  var App = window.App;
  var Pages = (window.Pages = window.Pages || {});

  function T(ar, en) { return App.lang === "en" ? en : ar; }
  function esc(s) { return App.esc(s); }
  function ltr(v) { return '<span class="lm-num">' + esc(v) + "</span>"; }

  function pct(n) { return Math.round(n * 100); }

  function minutes(sec) {
    if (!sec) return 0;
    var m = Math.round(sec / 60);
    return m;
  }
  function humanTime(sec) {
    if (sec < 60) return Math.max(1, Math.round(sec)) + " " + T("ثانية", "sec");
    var m = Math.round(sec / 60);
    if (m < 60) return m + " " + T("دقيقة", "min");
    var h = Math.floor(m / 60), r = m % 60;
    return h + " " + T("ساعة", "h") + (r ? " " + r + " " + T("دقيقة", "min") : "");
  }
  function dateShort(ms) {
    if (!ms) return "—";
    var d = new Date(ms);
    var dd = d.getDate(), mm = d.getMonth() + 1;
    return dd + "/" + mm + "/" + String(d.getFullYear()).slice(2);
  }

  function empty(title, body, actions) {
    return '<div class="lm-empty"><b>' + esc(title) + "</b>" + esc(body) +
      (actions ? '<div class="lm-empty-act">' + actions + "</div>" : "") + "</div>";
  }

  /* ------------------------------------------------------------- the chart */
  function scoreChart(series) {
    var pts = [];
    series.chapters.forEach(function (p) { pts.push({ at: p.at, pct: p.pct, kind: "chapter", label: p.label }); });
    series.mocks.forEach(function (p) { pts.push({ at: p.at, pct: p.pct, kind: "mock", label: p.label }); });
    pts = pts.filter(function (p) { return p.at && typeof p.pct === "number"; })
             .sort(function (a, b) { return a.at - b.at; });
    if (!pts.length) return null;

    var W = 760, H = 260, PL = 40, PR = 18, PT = 18, PB = 34;
    var min = pts[0].at, max = pts[pts.length - 1].at;
    if (max - min < 86400000) { min -= 43200000; max += 43200000; }
    function x(ms) { return PL + ((ms - min) / (max - min)) * (W - PL - PR); }
    function y(v) { return H - PB - (v / 100) * (H - PT - PB); }

    var grid = "";
    [0, 25, 50, 75, 100].forEach(function (v) {
      grid += '<line x1="' + PL + '" y1="' + y(v) + '" x2="' + (W - PR) + '" y2="' + y(v) +
        '" stroke="#e7e1d3" stroke-width="1"/>' +
        '<text x="' + (PL - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end" font-size="11" fill="#6b7a83">' + v + "</text>";
    });
    grid += '<line x1="' + PL + '" y1="' + y(70) + '" x2="' + (W - PR) + '" y2="' + y(70) +
      '" stroke="#a95a2b" stroke-width="1" stroke-dasharray="5 4" opacity=".7"/>' +
      '<text x="' + (W - PR) + '" y="' + (y(70) - 6) + '" text-anchor="end" font-size="10.5" fill="#a95a2b">' +
      T("حد النجاح ٧٠", "pass 70") + "</text>";

    function line(kind, color) {
      var list = pts.filter(function (p) { return p.kind === kind; });
      if (!list.length) return "";
      var d = list.map(function (p, i) { return (i ? "L" : "M") + x(p.at).toFixed(1) + " " + y(p.pct).toFixed(1); }).join(" ");
      var dots = list.map(function (p) {
        return '<circle cx="' + x(p.at).toFixed(1) + '" cy="' + y(p.pct).toFixed(1) + '" r="3.2" fill="' + color +
          '"><title>' + esc(p.label + " · " + p.pct + "%") + "</title></circle>";
      }).join("");
      return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2" stroke-linejoin="round"/>' + dots;
    }

    var labels = '<text x="' + PL + '" y="' + (H - 10) + '" font-size="10.5" fill="#6b7a83">' + dateShort(min + 43200000) + "</text>" +
      '<text x="' + (W - PR) + '" y="' + (H - 10) + '" text-anchor="end" font-size="10.5" fill="#6b7a83">' + dateShort(max - 43200000) + "</text>";

    return '<div class="an-chart"><svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' +
      esc(T("نتائج الاختبارات والامتحانات عبر الزمن", "Test and exam scores over time")) + '">' +
      grid + line("chapter", "#0d5c63") + line("mock", "#a95a2b") + labels + "</svg></div>";
  }

  /* ------------------------------------------------------------- sections */
  function kpiBlock(model) {
    var lessons = model.lessons;
    var attempts = model.chapterAttempts.concat(model.mocks.map(function (a) {
      return { at: a.at, pct: a.pct, total: a.total, score: a.score, kind: "mock" };
    }));
    var answered = 0, sum = 0, n = 0;
    attempts.forEach(function (a) {
      if (a.total) answered += a.total;
      if (typeof a.pct === "number") { sum += a.pct; n++; }
      else if (a.total) { sum += Math.round((a.score / a.total) * 100); n++; }
    });
    var avg = n ? Math.round(sum / n) : null;

    return '<div class="an-kpis">' +
      '<div class="an-kpi"><b>' + ltr(lessons.count + " / " + lessons.total) + "</b>" +
        "<span>" + esc(T("دروس مكتملة من إجمالي الفصول المبنيّة", "lessons finished of built chapters")) + "</span></div>" +
      '<div class="an-kpi"><b>' + ltr(answered) + "</b>" +
        "<span>" + esc(T("سؤالًا أجبت عليه في اختبار أو امتحان", "questions answered in tests and exams")) + "</span></div>" +
      '<div class="an-kpi"><b>' + (avg === null ? "—" : ltr(avg + "%")) + "</b>" +
        "<span>" + esc(T("متوسط نتائجك في المحاولات المسجّلة", "average score over recorded attempts")) + "</span>" +
        (avg === null ? '<div class="an-kpi-sub">' + esc(T("لا محاولة بعد", "no attempt yet")) + "</div>" : "") + "</div>" +
      '<div class="an-kpi"><b>' + (model.totalSeconds ? ltr(humanTime(model.totalSeconds)) : "—") + "</b>" +
        "<span>" + esc(T("وقت قراءة مقيس على هذا الجهاز", "reading time measured on this device")) + "</span></div>" +
    "</div>";
  }

  function lessonsBlock(model) {
    var lessons = model.lessons;
    var rows = lessons.byTrack.map(function (r) {
      var p = r.total ? Math.round((r.done / r.total) * 100) : 0;
      return '<div class="an-bar-row"><span class="lbl">' + esc(r.title) + "</span>" +
        App.bar(p, "thin") +
        '<span class="val">' + ltr(r.done + " / " + r.total) + "</span></div>";
    }).join("");

    var overall = lessons.total ? Math.round((lessons.count / lessons.total) * 100) : 0;
    return '<section class="block"><div class="block-head"><h2>' + esc(T("الدروس مقابل الإجمالي", "Lessons against the total")) + "</h2>" +
      '<span class="count">' + ltr(overall + "%") + "</span></div>" +
      '<p class="block-intro">' + esc(T("الدرس يُعدّ مكتملًا عندما تصل إلى آخر شريحة في المشغّل. الإجمالي هو عدد الفصول المبنيّة فقط، لا العناوين المحفوظة.",
        "A lesson counts as finished when you reach its last slide in the player. The total is the built chapters only, not the saved titles.")) + "</p>" +
      (lessons.count === 0
        ? empty(T("لم تُكمل درسًا بعد", "No lesson finished yet"),
            T("افتح أي فصل في المشغّل واقرأه حتى آخر شريحة، ثم عُد إلى هنا: هذا الخط يمتلئ من ذلك السجل وحده.",
              "Open any chapter in the player and read to its last slide, then come back: this line fills from that record alone."),
            '<a class="btn ghost sm" href="tracks.html">' + esc(T("المسارات", "Paths")) + "</a>" +
            '<a class="btn ghost sm" href="player.html?lvl=C1">' + esc(T("افتح المشغّل", "Open the player")) + "</a>")
        : '<div class="prog-row" style="margin-bottom:16px">' + App.bar(overall) +
            "<span>" + ltr(lessons.count + " / " + lessons.total) + "</span></div>" +
          '<div class="an-bars">' + rows + "</div>") +
      "</section>";
  }

  function timeBlock(model) {
    var rows = model.timeByTrack;
    var whole = model.totalSeconds || 0;
    var body = rows.filter(function (r) { return r.seconds > 0; }).map(function (r) {
      var p = whole ? Math.round((r.seconds / whole) * 100) : 0;
      return '<div class="an-bar-row"><span class="lbl">' + esc(r.title) + "</span>" + App.bar(p, "thin") +
        '<span class="val">' + ltr(humanTime(r.seconds)) + "</span></div>";
    }).join("");

    return '<section class="block"><div class="block-head"><h2>' + esc(T("الوقت لكل تخصص", "Time per specialty")) + "</h2>" +
      '<span class="count">' + (model.totalSeconds ? ltr(humanTime(model.totalSeconds)) : "—") + "</span></div>" +
      '<p class="block-intro">' + esc(T("وقت القراءة الفعلي: يُحسب فقط والصفحة ظاهرة أمامك، وتُسقط الفواصل التي تزيد على نصف دقيقة. يُنسَب إلى تخصص الصفحة، والصفحات العامة لها صفّها.",
        "Actual reading time: counted only while the page is visible, and gaps longer than half a minute are dropped. It is attributed to the page's specialty; general pages get their own row.")) + "</p>" +
      (body
        ? '<div class="an-bars">' + body + "</div>"
        : empty(T("لا وقت مقيس بعد", "No time measured yet"),
            T("يبدأ العدّ من اللحظة التي تفتح فيها صفحة درس في هذا الإصدار. لا يوجد رقم قديم يمكن استخراجه، فلا يُعرض رقم.",
              "Counting starts the moment you open a lesson page in this version. There is no older figure to recover, so none is shown."),
            '<a class="btn ghost sm" href="tracks.html">' + esc(T("ابدأ درسًا", "Start a lesson")) + "</a>")) +
      "</section>";
  }

  function scoresBlock(model) {
    var series = model.series;
    var chart = scoreChart(series);
    var all = series.chapters.concat(series.mocks).sort(function (a, b) { return b.at - a.at; });
    var recent = all.slice(0, 6).map(function (a) {
      return "<tr><td>" + ltr(dateShort(a.at)) + "</td>" +
        "<td>" + esc(a.kind === "mock" ? T("امتحان شامل", "Mock exam") : (a.kind === "quiz" ? T("اختبار فصل", "Chapter test") : T("امتحان فصل", "Chapter exam"))) + "</td>" +
        "<td>" + esc(a.label || "") + "</td>" +
        '<td class="num">' + ltr(a.pct + "%") + "</td>" +
        "<td>" + (a.pct >= 70 ? '<span class="chip built dot">' + esc(T("مجتاز", "passed")) + "</span>"
          : '<span class="chip partial dot">' + esc(T("تحت الحد", "below")) + "</span>") + "</td></tr>";
    }).join("");

    return '<section class="block"><div class="block-head"><h2>' + esc(T("النتائج عبر الزمن", "Scores over time")) + "</h2>" +
      '<span class="count">' + ltr(all.length) + "</span></div>" +
      '<p class="block-intro">' + esc(T("كل نقطة محاولة مسجّلة: اختبارات الفصول وامتحاناتها باللون الأول، والامتحانات الشاملة بالثاني. الخط المتقطع هو حد النجاح ٧٠٪.",
        "Every point is a recorded attempt: chapter tests and exams in the first colour, full mock exams in the second. The dashed line is the 70% pass mark.")) + "</p>" +
      (all.length === 0
        ? empty(T("لا محاولة مسجّلة", "No attempt recorded"),
            T("اجتز أو رسب في اختبار فصل ليظهر هنا. الصفحة لا ترسم خطًا من غير نقاط.",
              "Pass or fail a chapter test and it appears here. The page does not draw a line without points."),
            '<a class="btn ghost sm" href="topic.html?topic=wsgv101">' + esc(T("افتح فصلًا", "Open a chapter")) + "</a>")
        : chart +
          (all.length === 1 ? '<p class="lm-note">' + esc(T("نقطة واحدة حتى الآن: يظهر الخط بعد محاولتين.", "One point so far: the line appears after a second attempt.")) + "</p>" : "") +
          '<div class="an-legend"><span><i style="background:#0d5c63"></i>' + esc(T("اختبارات وامتحانات الفصول", "Chapter tests and exams")) + "</span>" +
            '<span><i style="background:#a95a2b"></i>' + esc(T("الامتحانات الشاملة", "Mock exams")) + "</span></div>" +
          '<div class="an-table-wrap"><table class="an-table"><thead><tr><th>' + esc(T("التاريخ", "Date")) + "</th><th>" +
            esc(T("النوع", "Type")) + "</th><th>" + esc(T("الفصل", "Chapter")) + "</th><th>" + esc(T("النتيجة", "Score")) + "</th><th></th></tr></thead><tbody>" +
            recent + "</tbody></table></div>") +
      "</section>";
  }

  function weakBlock(model) {
    var errs = model.errors.filter(function (e) { return e.answered >= 3; });
    var rows = errs.slice(0, 8).map(function (e) {
      var r = pct(e.rate);
      return "<tr><td><a href=\"topic.html?topic=" + esc(e.topic) + '">' + esc(e.title) + "</a></td>" +
        "<td>" + esc(e.trackTitle) + "</td>" +
        '<td class="num">' + ltr(e.answered) + "</td>" +
        '<td class="num">' + ltr(e.wrong) + "</td>" +
        '<td class="num"><span class="an-rate' + (r < 25 ? " low" : "") + '">' + ltr(r + "%") + "</span></td></tr>";
    }).join("");

    return '<section class="block"><div class="block-head"><h2>' + esc(T("أضعف الفصول بنسبة الخطأ", "Weakest chapters by error rate")) + "</h2>" +
      '<span class="count">' + ltr(errs.length) + "</span></div>" +
      '<p class="block-intro">' + esc(T("نسبة الخطأ = إجابات خاطئة ÷ إجابات مسجّلة في محاولات عرفنا فيها عدد الأسئلة والنتيجة معًا. الفصول التي لم تُختبر بعد لا تظهر هنا، وليست ضعفًا.",
        "Error rate = wrong answers ÷ answers recorded in attempts where both the question count and the score are known. Chapters never tested do not appear here, and are not weaknesses.")) + "</p>" +
      (rows
        ? '<div class="an-table-wrap"><table class="an-table"><thead><tr><th>' + esc(T("الفصل", "Chapter")) + "</th><th>" +
          esc(T("التخصص", "Specialty")) + "</th><th>" + esc(T("إجابات", "Answered")) + "</th><th>" + esc(T("خاطئة", "Wrong")) + "</th><th>" +
          esc(T("نسبة الخطأ", "Error rate")) + "</th></tr></thead><tbody>" + rows + "</tbody></table></div>"
        : empty(T("لا نسبة خطأ بعد", "No error rate yet"),
            T("تُحسب من أول محاولة مسجّلة في هذا الإصدار، أو من امتحان شامل. المحاولات القديمة تحفظ أفضل نتيجة فقط، ولا تحفظ عدد الإجابات، فلا تُدخل في النسبة.",
              "It is computed from the first attempt recorded in this version, or from a mock exam. Older attempts keep only the best score and not the question count, so they are left out."),
            '<a class="btn ghost sm" href="exams.html">' + esc(T("بنك الأسئلة والامتحانات", "Bank and exams")) + "</a>")) +
      "</section>";
  }

  function nextBlock(model) {
    var steps = model.next;
    var cards = steps.map(function (s, i) {
      return '<article class="an-next-card"><span class="step-no">' + ltr(i + 1) + " · " + esc(T("التالي", "NEXT")) + "</span>" +
        "<h4>" + esc(s.title) + "</h4>" +
        '<p class="why">' + esc(s.reason) + "</p>" +
        '<a class="btn ghost sm" href="' + esc(s.href) + '">' + esc(s.cta) + "</a></article>";
    }).join("");

    return '<section class="block"><div class="block-head"><h2>' + esc(T("ثلاثة أشياء تدرسها بعد ذلك", "Three things to study next")) + "</h2></div>" +
      '<p class="block-intro">' + esc(T("الترتيب محسوب لا مختار: أولوية للاختبار الذي رسبت فيه، ثم أعلى نسبة خطأ، ثم أول فصل لم تبدأه في المستوى المفتوح. السبب مكتوب مع كل خطوة.",
        "The order is computed, not chosen: a failed test first, then the highest error rate, then the first unstarted chapter in the open level. The reason is written beside each step.")) + "</p>" +
      (cards ? '<div class="an-next">' + cards + "</div>"
        : empty(T("لا شيء متبقٍ في المحتوى المبني", "Nothing left in the built content"),
            T("كل فصل متاح أكملته وكل اختبار مجتاز. أضعف الفصول تحتاج محاولة جديدة لتظهر مرة أخرى.",
              "Every available chapter is finished and every test passed. The weak chapters need a new attempt to appear again."),
            '<a class="btn ghost sm" href="board.html">' + esc(T("لوحة التقييمات", "Assessment board")) + "</a>")) +
      "</section>";
  }

  /* ------------------------------------------------------------------ page */
  Pages.analytics = {
    render: function () {
      var D = window.RafidData;
      var model = {
        lessons: D.lessons(),
        chapterAttempts: D.chapterAttempts(),
        mocks: D.examAttempts(),
        series: D.scoreSeries(),
        errors: D.chapterErrors(),
        timeByTrack: D.timeByTrack(),
        totalSeconds: D.totalSeconds(),
        next: D.nextSteps(3)
      };

      return '<div class="page-head"><div class="wrap">' +
        '<nav class="crumbs"><a href="index.html">' + esc(App.t("crumbs_home")) + '</a><span class="sep">/</span>' +
        '<a href="dashboard.html">' + esc(T("لوحة الطالب", "Student dashboard")) + '</a><span class="sep">/</span>' +
        '<span class="here">' + esc(T("التحليلات", "Analytics")) + "</span></nav>" +
        '<div class="lm-head"><h1>' + esc(T("لوحة التحليلات", "Analytics")) + "</h1>" +
          '<span class="lm-tag">' + esc(T("وضع محلي", "Local mode")) + "</span></div>" +
        '<p class="lede">' + esc(T("كل رقم هنا محسوب من سجلك على هذا الجهاز: الدروس التي أكملتها، والوقت المقيس، ونتائج محاولاتك، وأخطاؤك. لا خادم ولا حساب، ولا رقم يُعرض من غير سجل ينتجه.",
          "Every number here is computed from your record on this device: lessons finished, measured time, attempt scores, and mistakes. No server, no account, and no figure shown without a record that produces it.")) + "</p>" +
        "</div></div>" +

        '<div class="wrap" style="padding-bottom:70px;max-width:1080px">' +
          kpiBlock(model) +
          lessonsBlock(model) +
          timeBlock(model) +
          scoresBlock(model) +
          weakBlock(model) +
          nextBlock(model) +
          '<p class="local-note" style="margin-top:30px">' +
            esc(T("المصادر التي قُرئت: سجل الأحداث المحلي (rafid.events.v1)، ووقت القراءة (rafid.time.v1)، وتقدم الفصول (rafid.progress.v2)، وامتحانات المستويات (rafid.levels.v1)، والمشغّل (rafid.player.v1)، ومحاولات الامتحانات (rafid.exams.v1). مسح بيانات الموقع يمسحها كلها.",
              "Sources read: the local event log (rafid.events.v1), reading time (rafid.time.v1), chapter progress (rafid.progress.v2), level checks (rafid.levels.v1), the player (rafid.player.v1) and exam attempts (rafid.exams.v1). Clearing site data erases them all.")) + "</p>" +
        "</div>";
    }
  };
})();
