/* ==========================================================================
   المنهج: الفهرس، صفحة السلسلة، المستويات، المسارات، المعيار، والخرائط.
   كل نص هنا منقول من ملف المنهج كما وصل. ما ينقص في الملف لا يُخترع:
   الصفحة تقول إنه غير مذكور.
   ========================================================================== */
(function () {
  "use strict";
  var App = window.App;
  var Pages = (window.Pages = window.Pages || {});

  function C() { return window.CURRICULUM || { series: [] }; }
  function ar(t) { return App.lang === "ar"; }
  /* A numeric run in an RTL line reorders: "110–160 ساعة" used to paint as
     "160–110 ساعة", which is a wrong number on a page whose job is numbers.
     Every run of digits with its dashes, dots and commas is isolated as LTR
     before it reaches the page, so a range keeps its order. */
  var RUN = /[A-Za-z0-9\u0660-\u0669][A-Za-z0-9\u0660-\u0669\s.,:/\u2013\u2014-]*[A-Za-z0-9\u0660-\u0669]|[A-Za-z0-9\u0660-\u0669]/g;
  function isoNums(html) {
    return String(html == null ? "" : html).replace(RUN, function (m) {
      return "\u2066" + m + "\u2069";
    });
  }
  function esc(s) { return isoNums(App.esc(s)); }
  function missing() { return '<span class="c-miss">' + esc(ar() ? "غير مذكور في ملف المنهج" : "not stated in the curriculum file") + "</span>"; }
  function byN(n) { var hit = null; C().series.forEach(function (s) { if (s.n === n) hit = s; }); return hit; }
  function seriesHref(n) { return "curriculum-series.html?n=" + encodeURIComponent(n); }

  /* ------------------------------------------------ V1.1 (المستويات والمشروعات)
     data/curriculum-v11.js يحمل ما أُضيف في V1.1: نطاق مستوى لكل سلسلة كانت
     بلا مستوى، ومشروعات منظمة لكل سلسلة كانت بلا مشروعات، والمراجعة وسجل
     التغييرات. كل بند فيه موسوم بمصدره، والصفحة تعرض الوسم مع النص. */
  var ORDER = ["A0", "A1", "B1", "B2", "C1", "C2", "E1"];
  function V() { return window.CURRICULUM_V11 || null; }
  function tagOf(code) {
    var t = (V() && V().tags) || {};
    return '<span class="c-tag c-tag-' + esc(code) + '">' + esc(t[code] || code) + "</span>";
  }
  function v11Level(n) { var v = V(); return (v && v.levels && v.levels[n]) || null; }
  function levelOf(s) { var d = v11Level(s.n); return d ? d.code : (s.level || ""); }
  function v11Projects(n) { var v = V(); return (v && v.projects && v.projects[n]) || []; }
  function lvRange(str) {
    var parts = String(str || "").split(/[–-]/).map(function (x) { return x.trim(); }).filter(Boolean);
    if (!parts.length) return null;
    var lo = ORDER.indexOf(parts[0]), hi = ORDER.indexOf(parts[parts.length - 1]);
    if (lo < 0) return null;
    if (hi < 0) hi = lo;
    return [Math.min(lo, hi), Math.max(lo, hi)];
  }
  function legend() {
    var v = V(); if (!v) return "";
    var t = v.tags || {};
    return '<div class="c-legend">' +
      '<p class="c-legend-t">' + esc(ar() ? "وسم كل معلومة" : "Where each fact comes from") + "</p><ul>" +
      ["src", "derived", "proposal", "review"].map(function (k) {
        return "<li>" + tagOf(k) + "</li>";
      }).join("") + "</ul></div>";
  }

  function groups() {
    var out = [], seen = {};
    C().series.forEach(function (s) {
      var g = s.group || "";
      if (!seen[g]) { seen[g] = []; out.push(g); }
      seen[g].push(s);
    });
    return out.map(function (g) { return { name: g, items: seen[g] }; });
  }

  Pages.curriculum = {
    render: function () {
      var c = C();
      var counts = (c.counts || []).map(function (x) {
        return '<li><b>' + App.ltr(String(x.n)) + "</b><span>" + esc(x.label) + "</span></li>";
      }).join("");
      var layers = (c.layers || []).map(function (l) {
        return '<div class="c-layer"><p class="c-layer-en">' + esc(l.en) + "</p><h3>" + esc(l.ar) + "</h3>" +
          '<p class="c-layer-tags">' + esc(l.tags) + "</p></div>";
      }).join("");
      var gs = groups().map(function (g) {
        var cards = g.items.map(function (s) {
          return '<li class="c-card"><a href="' + seriesHref(s.n) + '">' +
            '<span class="c-n">' + App.ltr(s.n) + "</span>" +
            '<span class="c-t"><b>' + esc(s.ar) + "</b><span class=\"c-en\">" + esc(s.en || "") + "</span></span>" +
            '<span class="c-lv">' + (levelOf(s) ? App.ltr(levelOf(s)) : esc(ar() ? "المستوى غير مذكور" : "level not stated")) +
            (v11Level(s.n) ? ' <i class="c-lv-tag">' + esc(ar() ? "مستخرج" : "derived") + "</i>" : "") + "</span></a></li>";
        }).join("");
        return '<section class="c-group"><h2>' + esc(g.name) + "</h2>" +
          '<p class="c-gcount">' + App.ltr(String(g.items.length)) + " " + esc(ar() ? "سلسلة" : "series") + "</p>" +
          '<ol class="c-list">' + cards + "</ol></section>";
      }).join("");
      return '<div class="wrap cur">' +
        '<p class="kicker">' + esc(ar() ? "المنهج الأكاديمي" : "Academic curriculum") + "</p>" +
        "<h1>" + esc(ar() ? "خريطة السلاسل الأربع والعشرين" : "The 24 series") + "</h1>" +
        '<p class="lead">' + esc(ar() ? "المنهج كما وصل من صاحبه، بلا إضافة. الفهرس مقسّم على المجموعات، ولكل سلسلة صفحة بوحداتها ومتطلباتها." : "The curriculum as delivered.") + "</p>" +
        '<div class="c-counts"><ul>' + counts + "</ul>" +
        (c.indexNote ? '<p class="muted">' + esc(c.indexNote) + "</p>" : "") + "</div>" +
        '<div class="c-layers">' + layers + "</div>" +
        (c.layersNote ? '<p class="c-rule">' + esc(c.layersNote) + "</p>" : "") +
        (V() ? '<div class="c-v11"><p class="c-v11-t">' + esc(V().title) + "</p>" +
          '<p>' + esc(ar()
            ? "النسخة دي بتضيف: نطاق مستوى لكل سلسلة كانت بلا مستوى، ومشروعات منظمة لكل سلسلة كانت بلا مشروعات، وصفحة مراجعة للأربع والعشرين سلسلة. كل بند موسوم بمصدره، ولم يُحذف ولم يُدمج ولم يُعد تسمية أي سلسلة."
            : "This release adds a level for every series that had none, structured projects for every series that had none, and a review of all 24 series. Every fact carries its source tag.") + "</p>" +
          '<div class="c-jump"><a class="btn ghost sm" href="curriculum-review.html">' + esc(ar() ? "مراجعة الـ24 سلسلة" : "Review of the 24") + "</a>" +
          '<a class="btn ghost sm" href="curriculum-release.html">' + esc(ar() ? "الإصدار V1.1" : "Release V1.1") + "</a></div></div>" : "") +
        '<div class="c-jump"><a class="btn ghost sm" href="curriculum-levels.html">' + esc(ar() ? "المستويات" : "Levels") + "</a>" +
        '<a class="btn ghost sm" href="curriculum-paths.html">' + esc(ar() ? "مسارات الطالب" : "Student paths") + "</a>" +
        '<a class="btn ghost sm" href="curriculum-maps.html">' + esc(ar() ? "المتطلبات والتداخل" : "Prerequisites & overlap") + "</a>" +
        '<a class="btn ghost sm" href="curriculum-standard.html">' + esc(ar() ? "معيار اكتمال السلسلة" : "Completion standard") + "</a></div>" +
        gs + "</div>";
    }
  };

  Pages.cseries = {
    render: function () {
      var n = App.qs("n") || "00";
      var s = byN(n) || C().series[0];
      if (!s) return '<div class="wrap"><p>' + esc(ar() ? "السلسلة غير موجودة." : "Series not found.") + "</p></div>";
      var all = C().series, i = all.indexOf(s), prev = all[i - 1], next = all[i + 1];
      var fields = (s.fields || []).map(function (f) {
        var body = "";
        if (f.value) body += "<p>" + esc(f.value) + "</p>";
        if (f.bullets && f.bullets.length) {
          body += '<ol class="c-units">' + f.bullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + "</ol>";
        }
        if (!body) body = "<p>" + missing() + "</p>";
        return '<section class="c-field"><h2>' + esc(f.label) + "</h2>" + body + "</section>";
      }).join("");
      var d = v11Level(s.n), proj = v11Projects(s.n);
      var gap = [];
      if (!levelOf(s)) gap.push(ar() ? "المستوى" : "level");
      if (!s.hours) gap.push(ar() ? "المدة" : "duration");
      if (!s.projects && !proj.length) gap.push(ar() ? "المشروعات" : "projects");
      if (!s.goal) gap.push(ar() ? "الهدف" : "goal");
      var gapLine = gap.length
        ? '<p class="c-gap">' + esc(ar() ? "ناقص في ملف المنهج: " : "Missing from the curriculum file: ") + esc(gap.join(" · ")) + "</p>"
        : "";
      /* المستوى المستخرج في V1.1: النطاق وأساسه، بوسم صريح أنه ليس من الملف */
      var lvBlock = d ? '<section class="c-field c-derived"><h2>' +
        esc(ar() ? "المستوى" : "Level") + " " + tagOf("derived") + "</h2>" +
        '<p class="c-lvlbig">' + App.ltr(d.code) + "</p>" +
        "<p>" + esc(d.why) + "</p>" +
        '<ul class="c-basis">' + (d.basis || []).map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + "</ul>" +
        '<p class="c-note-src">' + esc(ar()
          ? "الملف الأصلي لا يذكر مستوى لهذه السلسلة. النطاق فوق استخراج من متطلباتها ووحداتها ومخرجاتها، ويحتاج مراجعة أكاديمية قبل أن يصبح منقولًا."
          : "The source file states no level for this series. The range above is derived from its prerequisites, units and outcomes and needs academic review.") + "</p></section>" : "";

      /* المشروعات المستخرجة في V1.1، كل مشروع مربوط بوحدات السلسلة نفسها */
      var pjBlock = proj.length ? '<section class="c-field c-derived"><h2>' +
        esc(ar() ? "المشروعات" : "Projects") + " " + tagOf("derived") + "</h2>" +
        '<p class="c-note-src">' + esc(ar()
          ? "مشروعات مستخرجة من وحدات السلسلة المذكورة فوق، لا منقولة من الملف. كل مشروع مكتوب بجانبه الوحدات التي يغطيها."
          : "Projects derived from the series units listed above, not copied from the file.") + "</p>" +
        '<ol class="c-proj">' + proj.map(function (pj, i) {
          return '<li class="c-pj"><h3><span class="c-pj-n">' + App.ltr(String(i + 1)) + "</span>" + esc(pj.name) + "</h3>" +
            '<p class="c-pj-goal">' + esc(pj.goal) + "</p>" +
            '<dl class="c-pj-meta">' +
              "<dt>" + esc(ar() ? "الوحدات المرتبطة" : "Units") + "</dt><dd><ul>" +
                (pj.units || []).map(function (u) { return "<li>" + esc(u) + "</li>"; }).join("") + "</ul></dd>" +
              "<dt>" + esc(ar() ? "المهارات" : "Skills") + "</dt><dd><ul>" +
                (pj.skills || []).map(function (u) { return "<li>" + esc(u) + "</li>"; }).join("") + "</ul></dd>" +
              "<dt>" + esc(ar() ? "المخرجات" : "Outcomes") + "</dt><dd><ul>" +
                (pj.outcomes || []).map(function (u) { return "<li>" + esc(u) + "</li>"; }).join("") + "</ul></dd>" +
              "<dt>" + esc(ar() ? "مستوى الصعوبة" : "Difficulty") + "</dt><dd>" +
                '<span class="chip outline">' + App.ltr(pj.level) + " · " + esc(pj.difficulty) + "</span></dd>" +
            "</dl>" + tagOf(pj.tag) + "</li>";
        }).join("") + "</ol></section>" : "";

      /* سلسلة 23: لا قائمة وحدات في الملف، عندها مشروعات أساسية بدل الوحدات */
      var coreCount = 0;
      (s.fields || []).forEach(function (f) {
        if (/مشروع/.test(f.label) && f.bullets && f.bullets.length) coreCount = f.bullets.length;
      });
      var noUnitsNote = (!s.units || !s.units.length) ? '<p class="c-rule">' + esc(ar()
        ? "السلسلة " + s.n + " ليس لها قائمة وحدات في الملف: عندها " + coreCount + " مشروعًا أساسيًا بدل الوحدات. تُركت كما هي في V1.1، ولم تُضف لها وحدات ولا مشروعات."
        : "Series " + s.n + " has no unit list in the file: it carries " + coreCount + " core projects instead. Left as it is.") + "</p>" : "";

      var nav = '<div class="ep-nav">' +
        (prev ? '<a class="btn ghost sm" href="' + seriesHref(prev.n) + '">' + esc(ar() ? "السلسلة السابقة" : "Previous") + "</a>" : "<span></span>") +
        (next ? '<a class="btn sm" href="' + seriesHref(next.n) + '">' + esc(ar() ? "السلسلة التالية" : "Next") + "</a>" : "") + "</div>";
      return '<div class="wrap cur">' +
        '<p class="kicker"><a href="curriculum.html">' + esc(ar() ? "المنهج" : "Curriculum") + "</a> · " +
        esc(ar() ? "سلسلة " : "series ") + App.ltr(s.n) + "</p>" +
        "<h1>" + esc(s.ar) + "</h1>" +
        '<p class="c-en big">' + esc(s.en || "") + "</p>" +
        '<p class="c-meta">' + (levelOf(s) ? '<span class="chip">' + App.ltr(levelOf(s)) + "</span>" : '<span class="chip outline">' + esc(ar() ? "المستوى غير مذكور" : "level not stated") + "</span>") +
        (s.hours ? '<span class="chip outline">' + App.ltr(s.hours) + "</span>" : "") +
        (s.units && s.units.length ? '<span class="chip outline">' + App.ltr(String(s.units.length)) + " " + esc(ar() ? "وحدة" : "units") + "</span>" : "") + "</p>" +
        gapLine + lvBlock + noUnitsNote + fields + pjBlock + legend() + nav + "</div>";
    }
  };

  Pages.clevels = {
    render: function () {
      var c = C();
      var rows = (c.levels || []).map(function (l) {
        return '<li class="c-lvl"><span class="c-code">' + App.ltr(l.code) + "</span>" +
          '<span class="c-t"><b>' + esc(l.en) + "</b><span class=\"c-nature\">" + esc(l.nature) + "</span></span></li>";
      }).join("");
      var per = (c.levels || []).map(function (l) {
        var inLvl = c.series.filter(function (s) {
          var r = lvRange(levelOf(s)), i = ORDER.indexOf(l.code);
          return !!(r && i >= r[0] && i <= r[1]);
        });
        if (!inLvl.length) return "";
        return '<p class="c-lvluse"><b>' + App.ltr(l.code) + "</b> " +
          inLvl.map(function (s) { return '<a href="' + seriesHref(s.n) + '">' + App.ltr(s.n) + " " + esc(s.ar) + "</a>"; }).join(" · ") + "</p>";
      }).join("");
      return '<div class="wrap cur"><p class="kicker">' + esc(ar() ? "المنهج" : "Curriculum") + "</p>" +
        "<h1>" + esc(ar() ? "مستويات الدراسة السبعة" : "The seven levels") + "</h1>" +
        '<ol class="c-levels">' + rows + "</ol>" +
        (c.levelsNote ? '<p class="c-rule">' + esc(c.levelsNote) + "</p>" : "") +
        '<h2 class="c-sub">' + esc(ar() ? "السلاسل في كل مستوى" : "Series by level") + "</h2>" +
        (per || "<p>" + missing() + "</p>") + "</div>";
    }
  };

  Pages.cpaths = {
    render: function () {
      var c = C();
      var rows = (c.paths || []).map(function (p) {
        return '<li class="c-path"><b>' + esc(p.name) + "</b><span>" + esc(p.order) + "</span></li>";
      }).join("");
      var later = (c.pathsLater || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
      return '<div class="wrap cur"><p class="kicker">' + esc(ar() ? "المنهج" : "Curriculum") + "</p>" +
        "<h1>" + esc(ar() ? "مسارات الطالب" : "Student paths") + "</h1>" +
        (c.pathsIntro ? '<p class="lead">' + esc(c.pathsIntro) + "</p>" : "") +
        '<ol class="c-paths">' + rows + "</ol>" +
        (later ? '<h2 class="c-sub">' + esc(ar() ? "كل مسار سيكون له لاحقًا" : "Each path will later have") + "</h2><ul class=\"c-later\">" + later + "</ul>" : "") +
        "</div>";
    }
  };

  Pages.cmaps = {
    render: function () {
      var c = C();
      var path = (c.prereqPath || []).map(function (p) {
        return '<li class="c-step"><b>' + esc(p.label) + "</b><span>" + esc(p.text) + "</span></li>";
      }).join("");
      var pre = (c.prereqMatrix || []).map(function (r) {
        return '<li class="c-row"><b>' + esc(r.series) + "</b><span>" + esc(r.reqs) + "</span></li>";
      }).join("");
      var ov = (c.overlap || []).map(function (r) {
        return '<li class="c-row c-row3"><b>' + esc(r.topic) + "</b>" +
          '<span class="c-lab">' + esc(ar() ? "مكانه الأساسي" : "primary home") + ": " + esc(r.home) + "</span>" +
          '<span class="c-lab">' + esc(ar() ? "يظهر أيضًا في" : "also appears in") + ": " + esc(r.also) + "</span></li>";
      }).join("");
      return '<div class="wrap cur"><p class="kicker">' + esc(ar() ? "المنهج" : "Curriculum") + "</p>" +
        "<h1>" + esc(ar() ? "المتطلبات السابقة ومنع التكرار" : "Prerequisites and no-repeat") + "</h1>" +
        (c.prereqIntro ? '<p class="lead">' + esc(c.prereqIntro) + "</p>" : "") +
        '<h2 class="c-sub">' + esc(ar() ? "المسار العلمي الأساسي" : "The core scientific path") + "</h2>" +
        '<ol class="c-steps">' + path + "</ol>" +
        '<h2 class="c-sub">' + esc(ar() ? "مصفوفة المتطلبات الأساسية" : "Prerequisite matrix") + "</h2>" +
        '<ul class="c-rows">' + pre + "</ul>" +
        (c.prereqNote ? '<p class="c-rule">' + esc(c.prereqNote) + "</p>" : "") +
        '<h2 class="c-sub">' + esc(c.overlapRule || "Primary Home + Cross Reference") + "</h2>" +
        '<ul class="c-rows">' + ov + "</ul>" +
        (c.overlapNote ? '<p class="c-rule">' + esc(c.overlapNote) + "</p>" : "") + "</div>";
    }
  };

  Pages.cstandard = {
    render: function () {
      var c = C();
      var items = (c.standard || []).map(function (x, i) {
        return '<li><span class="c-i">' + App.ltr(String(i + 1)) + "</span><span>" + esc(x) + "</span></li>";
      }).join("");
      return '<div class="wrap cur"><p class="kicker">' + esc(ar() ? "المنهج" : "Curriculum") + "</p>" +
        "<h1>" + esc(ar() ? "معيار اكتمال السلسلة" : "Series completion standard") + "</h1>" +
        (c.standardIntro ? '<p class="lead">' + esc(c.standardIntro) + "</p>" : "") +
        (c.standardLead ? '<p class="muted">' + esc(c.standardLead) + "</p>" : "") +
        '<p class="c-meta"><span class="chip">' + App.ltr("0 / " + (c.standard || []).length) + "</span></p>" +
        '<ol class="c-std">' + items + "</ol>" +
        (c.standardNote ? '<p class="c-rule">' + esc(c.standardNote) + "</p>" : "") + "</div>";
    }
  };

  /* ------------------------------------------------------ مراجعة V1.1 */
  Pages.creview = {
    render: function () {
      var v = V();
      if (!v) return '<div class="wrap"><p>' + esc(ar() ? "ملف المراجعة لم يُحمّل." : "Review data did not load.") + "</p></div>";
      var r = v.review || {}, ck = v.checks || {};
      var dims = (r.dims || []).map(function (d) {
        return '<section class="c-field"><h2>' + esc(d.title) + "</h2><p>" + esc(d.body) + "</p></section>";
      }).join("");
      var finds = (r.findings || []).map(function (f) {
        return "<li>" + tagOf(f.tag) + " <span>" + esc(f.text) + "</span></li>";
      }).join("");
      var gaps = (r.gaps || []).map(function (g) {
        return '<li class="c-gapitem"><b>' + esc(g.title) + "</b> " + tagOf(g.tag) + "<span>" + esc(g.why) + "</span></li>";
      }).join("");
      var rows = (v.table || []).map(function (t) {
        var s = byN(t.n) || {};
        return '<li class="c-r24"><a href="' + seriesHref(t.n) + '"><span class="c-n">' + App.ltr(t.n) + "</span>" +
          "<b>" + esc(t.ar) + "</b></a>" +
          '<p class="c-r24-meta"><span class="chip">' + App.ltr(t.level) + "</span>" +
          (t.levelTag === "derived" ? tagOf("derived") : tagOf("src")) +
          '<span class="chip outline">' + App.ltr(String(t.units)) + " " + esc(ar() ? "وحدة" : "units") + "</span>" +
          (t.projectsNew ? '<span class="chip outline">' + App.ltr(String(t.projectsNew)) + " " + esc(ar() ? "مشروع مستخرج" : "derived projects") + "</span>" : "") +
          "</p>" +
          '<p class="c-r24-line"><span>' + esc(ar() ? "يشترط: " : "needs: ") + (t.prereq || "—") + "</span>" +
          "<span>" + esc(ar() ? "يشترطه: " : "needed by: ") + (t.successors.length ? t.successors.join(" · ") : "—") + "</span></p></li>";
      }).join("");
      return '<div class="wrap cur"><p class="kicker"><a href="curriculum.html">' + esc(ar() ? "المنهج" : "Curriculum") + "</a> · " + App.ltr(v.v) + "</p>" +
        "<h1>" + esc(ar() ? "مراجعة الأربع والعشرين سلسلة" : "Review of the 24 series") + "</h1>" +
        (r.intro ? '<p class="lead">' + esc(r.intro) + "</p>" : "") +
        legend() +
        '<p class="c-checks">' + esc(ar() ? "محسوب من بيانات المنهج: " : "Computed from the curriculum data: ") +
          App.ltr(String(ck.series)) + " " + esc(ar() ? "سلسلة · " : "series · ") +
          App.ltr(String(ck.units)) + " " + esc(ar() ? "وحدة · " : "units · ") +
          App.ltr(String(ck.withLevel)) + " " + esc(ar() ? "لها مستوى · " : "with a level · ") +
          App.ltr(String(ck.projectsNew)) + " " + esc(ar() ? "مشروعًا مستخرجًا في " : "derived projects in ") + App.ltr(String(ck.projectsNewSeries)) + " " + esc(ar() ? "سلاسل · " : "series · ") +
          esc(ar() ? "مراجع متطلبات مفقودة: " : "missing prerequisite refs: ") + App.ltr(String((ck.missingRefs || []).length)) +
          esc(ar() ? " · مشروعات خارج نطاق سلسلتها: " : " · projects outside their series range: ") + App.ltr(String((ck.fitBad || []).length)) + "</p>" +
        dims +
        '<h2 class="c-sub">' + esc(ar() ? "نتائج المراجعة" : "Findings") + "</h2><ul class=\"c-finds\">" + finds + "</ul>" +
        '<h2 class="c-sub">' + esc(ar() ? "فجوات مقترحة" : "Proposed gaps") + "</h2><ul class=\"c-gaps\">" + gaps + "</ul>" +
        '<h2 class="c-sub">' + esc(ar() ? "السلاسل الأربع والعشرون" : "The 24 series") + "</h2>" +
        '<ol class="c-r24s">' + rows + "</ol></div>";
    }
  };

  /* --------------------------------------------------------- صفحة الإصدار */
  Pages.crelease = {
    render: function () {
      var v = V();
      if (!v) return '<div class="wrap"><p>' + esc(ar() ? "بيانات الإصدار لم تُحمّل." : "Release data did not load.") + "</p></div>";
      var ck = v.checks || {};
      var log = (v.changelog || []).map(function (e) {
        return '<section class="c-rel"><div class="c-rel-h"><span class="c-rel-v">' + App.ltr("V" + e.v) + "</span>" +
          '<span class="c-rel-d">' + App.ltr(e.date) + "</span></div>" +
          '<p class="c-rel-t c-lat" dir="ltr">' + esc(e.title) + "</p>" +
          '<ul class="c-rel-i">' + (e.items || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></section>";
      }).join("");
      return '<div class="wrap cur"><p class="kicker"><a href="curriculum.html">' + esc(ar() ? "المنهج" : "Curriculum") + "</a></p>" +
        "<h1>" + esc(ar() ? "إصدار المنهج" : "Curriculum release") + "</h1>" +
        '<p class="lead c-lat" dir="ltr">' + esc(v.title) + "</p>" +
        '<p class="c-meta"><span class="chip">' + App.ltr("V" + v.v) + "</span>" +
        '<span class="chip outline">' + esc(ar() ? "تاريخ التحديث " : "updated ") + App.ltr(v.updated) + "</span>" +
        '<span class="chip outline">' + App.ltr(String(ck.series)) + " " + esc(ar() ? "سلسلة" : "series") + "</span>" +
        '<span class="chip outline">' + App.ltr(String(ck.units)) + " " + esc(ar() ? "وحدة" : "units") + "</span></p>" +
        legend() + log +
        '<p class="c-rule">' + esc(ar()
          ? "الملف الأصلي لم يُعدّل: curriculum.js كما وصل. الإضافات في ملف منفصل، وكل بند فيها موسوم بمصدره."
          : "The source file is unchanged; additions live in a separate file, each tagged with its source.") + "</p></div>";
    }
  };
})();
