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
  function esc(s) { return App.esc(s); }
  function missing() { return '<span class="c-miss">' + esc(ar() ? "غير مذكور في ملف المنهج" : "not stated in the curriculum file") + "</span>"; }
  function byN(n) { var hit = null; C().series.forEach(function (s) { if (s.n === n) hit = s; }); return hit; }
  function seriesHref(n) { return "curriculum-series.html?n=" + encodeURIComponent(n); }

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
            '<span class="c-lv">' + (s.level ? App.ltr(s.level) : esc(ar() ? "المستوى غير مذكور" : "level not stated")) + "</span></a></li>";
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
      var gap = [];
      if (!s.level) gap.push(ar() ? "المستوى" : "level");
      if (!s.hours) gap.push(ar() ? "المدة" : "duration");
      if (!s.projects) gap.push(ar() ? "المشروعات" : "projects");
      if (!s.goal) gap.push(ar() ? "الهدف" : "goal");
      var gapLine = gap.length
        ? '<p class="c-gap">' + esc(ar() ? "ناقص في ملف المنهج: " : "Missing from the curriculum file: ") + esc(gap.join(" · ")) + "</p>"
        : "";
      var nav = '<div class="ep-nav">' +
        (prev ? '<a class="btn ghost sm" href="' + seriesHref(prev.n) + '">' + esc(ar() ? "السلسلة السابقة" : "Previous") + "</a>" : "<span></span>") +
        (next ? '<a class="btn sm" href="' + seriesHref(next.n) + '">' + esc(ar() ? "السلسلة التالية" : "Next") + "</a>" : "") + "</div>";
      return '<div class="wrap cur">' +
        '<p class="kicker"><a href="curriculum.html">' + esc(ar() ? "المنهج" : "Curriculum") + "</a> · " +
        esc(ar() ? "سلسلة " : "series ") + App.ltr(s.n) + "</p>" +
        "<h1>" + esc(s.ar) + "</h1>" +
        '<p class="c-en big">' + esc(s.en || "") + "</p>" +
        '<p class="c-meta">' + (s.level ? '<span class="chip">' + App.ltr(s.level) + "</span>" : '<span class="chip outline">' + esc(ar() ? "المستوى غير مذكور" : "level not stated") + "</span>") +
        (s.hours ? '<span class="chip outline">' + esc(s.hours) + "</span>" : "") +
        (s.units && s.units.length ? '<span class="chip outline">' + App.ltr(String(s.units.length)) + " " + esc(ar() ? "وحدة" : "units") + "</span>" : "") + "</p>" +
        gapLine + fields + nav + "</div>";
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
        var inLvl = c.series.filter(function (s) { return (s.level || "").indexOf(l.code) === 0; });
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
})();
