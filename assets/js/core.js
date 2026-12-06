/* ==========================================================================
   Core: state, language, progress, shared chrome.
   Classic scripts only, so the site runs from file:// with no server.
   ========================================================================== */
(function () {
  "use strict";

  var App = (window.App = {});
  var LANG_KEY = "rafid.lang";
  var PROG_KEY = "rafid.progress.v2";

  /* Wrap a numeric run so surrounding RTL text cannot reorder it. */
  App.ltr = function (v) { return "\u2066" + v + "\u2069"; };

  /* ---------- storage with a memory fallback ---------- */
  var mem = {};
  function sget(k) {
    try { return window.localStorage.getItem(k); } catch (e) { return mem[k] || null; }
  }
  function sset(k, v) {
    try { window.localStorage.setItem(k, v); } catch (e) { mem[k] = v; }
  }

  var urlLang = (function () {
    var m = /[?&]lang=([a-z]{2})/.exec(window.location.search);
    return m ? m[1] : "";
  })();
  App.lang = (urlLang ? urlLang === "en" : sget(LANG_KEY) === "en") ? "en" : "ar";
  if (urlLang) sset(LANG_KEY, App.lang);

  /* ---------- content lookups ---------- */
  App.track = function (id) {
    for (var i = 0; i < window.TRACKS.length; i++) if (window.TRACKS[i].id === id) return window.TRACKS[i];
    return null;
  };
  App.topic = function (id) {
    for (var i = 0; i < window.TOPICS.length; i++) if (window.TOPICS[i].id === id) return window.TOPICS[i];
    return null;
  };

  /* a chapter with no prose is listed but not studyable; see data/topic-status.js */
  App.isDraft = function (id) {
    return !!(window.TOPIC_DRAFT && window.TOPIC_DRAFT[id]);
  };  App.ref = function (id) {
    for (var i = 0; i < window.REFS.length; i++) if (window.REFS[i].id === id) return window.REFS[i];
    return null;
  };
  App.volume = function (id) {
    var v = window.VOLUMES || [];
    for (var i = 0; i < v.length; i++) if (v[i].id === id) return v[i];
    return null;
  };
  App.volumesOf = function (trackId) {
    return (window.VOLUMES || []).filter(function (v) { return v.track === trackId; });
  };
  App.volumesForTopic = function (topicId) {
    var t = App.topic(topicId);
    if (!t) return [];
    return (window.VOLUMES || []).filter(function (v) {
      if (v.topics && v.topics.indexOf(topicId) !== -1) return true;
      return false;
    });
  };
  App.topicsOf = function (trackId) {
    return window.TOPICS.filter(function (t) { return t.track === trackId; });
  };
  App.refsFor = function (topicId) {
    var ids = (window.TOPIC_REFS && window.TOPIC_REFS[topicId]) || [];
    return ids.map(App.ref).filter(Boolean);
  };
  App.topicsCiting = function (refId) {
    var out = [];
    if (!window.TOPIC_REFS) return out;
    Object.keys(window.TOPIC_REFS).forEach(function (tid) {
      if (window.TOPIC_REFS[tid].indexOf(refId) !== -1) {
        var t = App.topic(tid);
        if (t) out.push(t);
      }
    });
    return out;
  };

  /* ---------- i18n ---------- */
  App.t = function (k) {
    var s = window.UI[App.lang][k];
    return (s === undefined || s === null) ? k : s;
  };
  App.L = function (obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[App.lang] || obj.ar || "";
  };
  App.otherLang = function () { return App.lang === "ar" ? "en" : "ar"; };
  App.dir = function () { return App.lang === "ar" ? "rtl" : "ltr"; };

  App.setLang = function (l) {
    App.lang = (l === "en") ? "en" : "ar";
    sset(LANG_KEY, App.lang);
    App.render();
  };

  /* ---------- progress (v2: levels, scores, wrong answers) ---------- */
  /* Stored shape:
     { v:2, topics: { <topicId>: {
          levels: { "1": {best,total,passed,tries,at}, "2": {...}, "3": {passed,at} },
          wrong: [{q,tag,lvl}],      // questions answered wrong, newest last
          bank: [ids],               // bank questions reviewed
          interview: [indices],      // interview answers opened
          decision: false            // level-3 decision recorded
     } } }
  */
  var PASS_RATIO = { 1: 0.8, 2: 0.7, 3: null };   // stated in the UI
  App.PASS_RATIO = PASS_RATIO;

  function emptyTopic() {
    return { levels: {}, wrong: [], bank: [], interview: [], decision: false };
  }
  function emptyLevel(n) {
    return n === 3 ? { passed: false, at: null } : { best: null, total: null, passed: false, tries: 0, at: null };
  }

  function loadProgress() {
    var raw = sget(PROG_KEY);
    if (!raw) return { v: 2, topics: {} };
    try {
      var p = JSON.parse(raw);
      if (!p || typeof p !== "object") return { v: 2, topics: {} };
      if (!p.topics) p.topics = {};
      p.v = 2;
      return p;
    } catch (e) { return { v: 2, topics: {} }; }
  }

  /* migrate v1 records: a read lesson becomes level 1 opened, a best exam score becomes level 2 */
  (function migrate() {
    var old = sget("rafid.progress.v1");
    if (!old) return;
    if (sget(PROG_KEY)) return;
    try {
      var o = JSON.parse(old), n = { v: 2, topics: {} };
      Object.keys(o.topics || {}).forEach(function (id) {
        var t = o.topics[id], e = emptyTopic();
        if (t.examBest !== null && t.examBest !== undefined) {
          e.levels["2"] = { best: t.examBest, total: 10, passed: t.examBest >= 7, tries: t.examTries || 1, at: null };
          if (t.examBest >= 7) e.levels["1"] = { best: null, total: null, passed: true, tries: 0, at: null };
        }
        if (t.interview) e.interview = [0, 1, 2, 3, 4];
        e.bank = t.bank || [];
        n.topics[id] = e;
      });
      sset(PROG_KEY, JSON.stringify(n));
    } catch (e) {}
  })();

  App.progress = loadProgress();
  App.saveProgress = function () { sset(PROG_KEY, JSON.stringify(App.progress)); };

  App.pget = function (topicId) {
    var t = App.progress.topics[topicId];
    if (!t) { t = emptyTopic(); App.progress.topics[topicId] = t; }
    if (!t.levels) t.levels = {};
    if (!t.wrong) t.wrong = [];
    if (!t.bank) t.bank = [];
    if (!t.interview) t.interview = [];
    return t;
  };
  App.pset = function (topicId, patch) {
    var cur = App.pget(topicId);
    for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) cur[k] = patch[k];
    App.progress.topics[topicId] = cur;
    App.saveProgress();
    return cur;
  };
  App.levelRec = function (topicId, n) {
    var t = App.pget(topicId);
    if (!t.levels[n]) t.levels[n] = emptyLevel(n);
    return t.levels[n];
  };
  App.levelPassed = function (topicId, n) { return !!App.levelRec(topicId, n).passed; };

  /* level 1 is open; each next level opens when the one before it is passed */
  App.levelOpen = function (topicId, n) {
    if (n === 1) return true;
    return App.levelPassed(topicId, n - 1);
  };

  App.saveScore = function (topicId, n, correct, total, wrongList) {
    var rec = App.levelRec(topicId, n);
    var ratio = total ? correct / total : 0;
    rec.total = total;
    rec.tries = (rec.tries || 0) + 1;
    rec.best = rec.best === null || rec.best === undefined ? correct : Math.max(rec.best, correct);
    rec.passed = rec.passed || ratio >= (PASS_RATIO[n] || 0.7);
    rec.at = new Date().toISOString();
    var t = App.pget(topicId);
    (wrongList || []).forEach(function (w) {
      t.wrong = t.wrong.filter(function (x) { return !(x.q === w.q && x.lvl === n); });
      t.wrong.push({ q: w.q, tag: w.tag || "concept", lvl: n });
    });
    App.progress.topics[topicId] = t;
    App.saveProgress();
    /* the local event log keeps the attempt itself, not only the best score */
    if (window.RafidEvents) {
      window.RafidEvents.quiz({ topic: topicId, level: n, score: correct, total: total, passed: rec.passed });
    }
    return rec;
  };
  App.markLevel3 = function (topicId) {
    var t = App.pget(topicId);
    t.decision = true;
    t.levels["3"] = { passed: true, at: new Date().toISOString() };
    App.progress.topics[topicId] = t;
    App.saveProgress();
  };

  App.topicDots = function (topicId) {
    return [1, 2, 3].map(function (n) { return App.levelPassed(topicId, n); });
  };
  App.topicPercent = function (topicId) {
    var n = App.topicDots(topicId).filter(Boolean).length;
    return Math.round((n / 3) * 100);
  };
  App.topicComplete = function (topicId) { return App.topicPercent(topicId) === 100; };

  App.trackPercent = function (trackId) {
    var ts = App.topicsOf(trackId);
    if (!ts.length) return 0;
    var sum = ts.reduce(function (a, t) { return a + App.topicPercent(t.id); }, 0);
    return Math.round(sum / ts.length);
  };

  App.overall = function () {
    var total = window.TOPICS.length * 3;
    var passed = 0, started = 0, wrong = 0, builtDone = 0, builtTotal = 0;
    window.TOPICS.forEach(function (t) {
      var d = App.topicDots(t.id);
      passed += d.filter(Boolean).length;
      if (d.some(Boolean)) started++;
      wrong += App.pget(t.id).wrong.length;
      if (t.status === "built") {
        builtTotal++;
        if (d.every(Boolean)) builtDone++;
      }
    });
    return {
      passed: passed, total: total, started: started, wrong: wrong,
      builtDone: builtDone, builtTotal: builtTotal,
      percent: total ? Math.round((passed / total) * 100) : 0
    };
  };

  /* weakest concepts across every topic the reader has answered */
  App.weakTags = function () {
    var byTag = {};
    window.TOPICS.forEach(function (t) {
      App.pget(t.id).wrong.forEach(function (w) {
        var k = w.tag || "concept";
        if (!byTag[k]) byTag[k] = { tag: k, n: 0, topics: {} };
        byTag[k].n++;
        byTag[k].topics[t.id] = (byTag[k].topics[t.id] || 0) + 1;
      });
    });
    return Object.keys(byTag).map(function (k) { return byTag[k]; })
      .sort(function (a, b) { return b.n - a.n; });
  };

  App.resetProgress = function () {
    App.progress = { v: 2, topics: {} };
    App.saveProgress();
  };

  /* ---------- small helpers ---------- */
  App.esc = function (s) {
    return String(s === undefined || s === null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  };
  App.qs = function (name) {
    var m = new RegExp("[?&]" + name + "=([^&#]*)").exec(window.location.search);
    return m ? decodeURIComponent(m[1].replace(/\+/g, " ")) : "";
  };

  /* Equations: turn the volume's own notation into real superscript and subscript.
     Handles x^{2}, x_{f}, x^(2/3) and x_(f) plus the bare x^2 / x_2 forms. */
  App.math = function (s) {
    var out = App.esc(s);
    out = out.replace(/\^\{([^}]*)\}/g, "<sup>$1</sup>")
             .replace(/_\{([^}]*)\}/g, "<sub>$1</sub>")
             .replace(/\^\(([^)]*)\)/g, "<sup>$1</sup>")
             .replace(/_\(([^)]*)\)/g, "<sub>$1</sub>")
             .replace(/\^([0-9A-Za-z]+)/g, "<sup>$1</sup>")
             .replace(/_([0-9A-Za-z]+)/g, "<sub>$1</sub>");
    return out;
  };
  App.fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); };
  App.bar = function (pct, cls) {
    return '<div class="bar ' + (cls || "") + '" role="progressbar" aria-valuenow="' + pct +
      '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + pct + '%"></i></div>';
  };
  App.numeral = function (n) { return String(n); };

  /* ---------- icons ---------- */
  var ICONS = {
    survey: '<path d="M4 20h16M7 20V9m10 11V9M4 9h16M9 9V4h6v5"/><circle cx="12" cy="6.5" r="0.9" fill="currentColor" stroke="none"/>',
    drawing: '<path d="M4 5h16v11H4zM8 16v3h8v-3M7 9h6M7 12h9"/>',
    design: '<path d="M4 19h16M6 19V8l6-4 6 4v11M10 19v-5h4v5"/>',
    lining: '<path d="M3 6h18M6 6v4c0 5 3 9 6 9s6-4 6-9V6M9 20h6"/>',
    flood: '<path d="M3 15c2-1.4 3.6-1.4 5.6 0s3.6 1.4 5.6 0 3.6-1.4 5.6 0M3 19c2-1.4 3.6-1.4 5.6 0s3.6 1.4 5.6 0 3.6-1.4 5.6 0M6 11V5h8l-1.6 3L14 11z"/>',
    ground: '<path d="M3 8h18M3 8v11M21 8v11M8 12c0 2 1.6 3.6 3.6 3.6S15 14 15 12M12 12v6"/>',
    irrigation: '<path d="M4 20h16M6 20V9h12v11M12 9V5M8 13v3M12 13v3M16 13v3"/>',
    desal: '<path d="M12 3s6 6.4 6 10.4A6 6 0 0 1 6 13.4C6 9.4 12 3 12 3zM9 14h6"/>',
    water: '<path d="M4 8h16M6 8v11h12V8M9 12v3M15 12v3M4 8l2-4h12l2 4"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    book: '<path d="M4 5h7v15H4zM13 5h7v15h-7zM4 9h7M13 9h7"/>'
  };
  App.icon = function (name, cls) {
    return '<svg class="' + (cls || "tc-icon") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICONS[name] || ICONS.water) + "</svg>";
  };

  /* ---------- chrome ---------- */
  App.header = function (active) {
    var ar = App.lang === "ar";
    /* The eleven sections, in the order the brief fixes them. Everything else
       the platform holds stays reachable from the footer, the search box and
       the account chip, so the rail stays on one line at every width. */
    var nav = [
      ["home", "index.html", ar ? "الرئيسية" : "Home"],
      ["start", "start.html", ar ? "ابدأ رحلتك" : "Start your journey"],
      ["tracks", "tracks.html", ar ? "المسارات التعليمية" : "Learning paths"],
      ["courses", "courses.html", ar ? "الكورسات" : "Courses"],
      ["lectures", "lectures.html", ar ? "المحاضرات" : "Lectures"],
      ["lab", "lab.html", ar ? "المختبر التفاعلي" : "Interactive lab"],
      ["bank", "bank.html", ar ? "بنك الأسئلة" : "Question bank"],
      ["exams", "exams.html", ar ? "الامتحانات" : "Exams"],
      ["library", "library/", ar ? "المكتبة الهندسية" : "Engineering library"],
      ["projects", "projects.html", ar ? "المشروعات" : "Projects"],
      ["ask", "tutor.html", ar ? "اسأل المهندس" : "Ask the engineer"]
    ];
    var links = nav.map(function (n) {
      return '<a href="' + n[1] + '"' + (active === n[0] ? ' aria-current="page"' : "") + ">" + App.esc(n[2]) + "</a>";
    }).join("");
    var name = ar ? window.BRAND.ar : window.BRAND.en;
    var sub = ar ? window.BRAND.en : window.BRAND.tagEn;
    return '' +
      '<a class="skip" href="#main">' + App.esc(App.t("skip")) + "</a>" +
      '<header class="site-head"><div class="wrap">' +
        '<div class="utilbar">' +
          '<a class="brand" href="index.html">' +
            '<img class="brand-mark" src="assets/img/majra-mark.png" alt="" width="40" height="40">' +
            '<span class="brand-txt">' +
              '<span class="brand-name">' + App.esc(name) + "</span>" +
              '<span class="brand-sub">' + App.esc(sub) + "</span>" +
            "</span>" +
          "</a>" +
          '<div class="util-tools">' +
            '<form class="searchbox" action="search.html" method="get" role="search">' +
              '<svg class="search-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
                '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
              '<input type="search" name="q" placeholder="' + App.esc(ar ? "ابحث في المسارات والمحاضرات" : "Search tracks and lectures") + '" ' +
                'aria-label="' + App.esc(App.t("nav_search")) + '">' +
            "</form>" +
            '<a class="btn lab-cta" href="lab.html">' + App.esc(ar ? "افتح المختبر" : "Open the lab") + "</a>" +
            '<a class="avatar" href="account.html">' +
              "<i>" + (ar ? "م" : "M") + "</i><b>" + App.esc(ar ? "حسابي" : "My account") + "</b>" +
            "</a>" +
            '<button class="lang-btn" id="langBtn" title="' + App.esc(App.t("lang_title")) + '">' + App.esc(App.t("lang_btn")) + "</button>" +
            '<button class="nav-toggle" id="navBtn" aria-label="menu" aria-expanded="false">☰</button>' +
          "</div>" +
        "</div>" +
        '<nav class="nav" id="nav" aria-label="' + (ar ? "أقسام المنصة" : "Platform sections") + '">' + links + "</nav>" +
      "</div></header>";
  };

  App.footer = function () {
    var y = window.BRAND.established;
    return '' +
      '<footer class="site-foot"><div class="wrap">' +
        '<div class="foot-in">' +
          "<div>" +
            '<div class="brand" style="margin-bottom:10px">' + App.esc(App.lang === "ar" ? window.BRAND.ar : window.BRAND.en) + "</div>" +
            "<p style=\"max-width:38ch;margin:0\">" + App.esc(App.lang === "ar" ? window.BRAND.tagAr : window.BRAND.tagEn) + ". " + App.esc(App.t("foot_note")) + "</p>" +
          "</div>" +
          "<div><h4>" + App.esc(App.t("foot_explore")) + "</h4><ul>" +
            '<li><a href="tracks.html">' + App.esc(App.t("nav_tracks")) + "</a></li>" +
            '<li><a href="board.html">' + App.esc(App.t("nav_board")) + "</a></li>" +
            '<li><a href="track.html?track=canal-lining">' + App.esc(App.lang === "ar" ? "تبطين القنوات" : "Canal lining") + "</a></li>" +
            '<li><a href="search.html">' + App.esc(App.t("nav_search")) + "</a></li>" +
          "</ul></div>" +
          "<div><h4>" + App.esc(App.t("foot_docs")) + "</h4><ul>" +
            '<li><a href="approach.html">' + App.esc(App.t("doc_approach")) + "</a></li>" +
            '<li><a href="library/">' + App.esc(App.t("doc_refs")) + "</a></li>" +
            '<li><a href="references.html">' + App.esc(App.t("nav_refs_ext")) + "</a></li>" +
            '<li><a href="DEPLOY.md">' + App.esc(App.t("doc_deploy")) + "</a></li>" +
          "</ul></div>" +
        "</div>" +
        '<div class="foot-bottom"><span>' + App.esc(App.t("foot_rights")) + "</span><span>© " + y + " " +
          App.esc(App.lang === "ar" ? window.BRAND.ar : window.BRAND.en) + "</span></div>" +
      "</div></footer>";
  };

  /* ---------- render + boot ---------- */
  App.render = function () {
    var html = document.documentElement;
    html.setAttribute("lang", App.lang);
    html.setAttribute("dir", App.dir());
    document.title = App.lang === "ar" ? window.BRAND.siteAr : window.BRAND.siteEn;

    var page = document.body.getAttribute("data-page") || "home";
    var active = document.body.getAttribute("data-nav") || page;
    document.body.insertAdjacentHTML("afterbegin", App.header(active));
    document.body.insertAdjacentHTML("beforeend", App.footer());

    var main = document.getElementById("main");
    var P = window.Pages && window.Pages[page];
    if (P && main) {
      main.innerHTML = P.render();
      if (P.after) P.after();
    }

    var lb = document.getElementById("langBtn");
    if (lb) lb.addEventListener("click", function () { App.setLang(App.otherLang()); });

    var nb = document.getElementById("navBtn");
    if (nb) nb.addEventListener("click", function () {
      var nav = document.getElementById("nav");
      var open = nav.classList.toggle("open");
      nb.setAttribute("aria-expanded", open ? "true" : "false");
    });

    if (window.location.hash) {
      var target = document.getElementById(window.location.hash.slice(1));
      if (target) setTimeout(function () { target.scrollIntoView({ block: "start" }); }, 30);
    }

    var skip = document.querySelector(".skip");
    if (skip) skip.addEventListener("click", function (e) {
      e.preventDefault();
      if (main) { main.setAttribute("tabindex", "-1"); main.focus(); }
    });
  };

  /* Re-rendering on language change rebuilds the whole chrome: remove the old one first. */
  var originalRender = App.render;
  App.render = function () {
    var oldHead = document.querySelector(".site-head");
    var oldFoot = document.querySelector(".site-foot");
    var oldSkip = document.querySelector(".skip");
    if (oldHead) oldHead.remove();
    if (oldFoot) oldFoot.remove();
    if (oldSkip) oldSkip.remove();
    originalRender();
  };

  App.boot = function () {
    function go() {
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", function () { App.render(); });
      } else { App.render(); }
    }
    /* Topic pages load only their own chapter file, so the index stays light.
       The gate answers before the file is asked for: a closed chapter is never
       fetched, so its text cannot be read out of the page or the network. */
    if ((document.body.getAttribute("data-page") || "") === "topic") {
      var id = App.qs("topic") || "cl-seepage";
      function loadTopic() {
        if (window.TOPIC_CONTENT && window.TOPIC_CONTENT[id]) return go();
        var sc = document.createElement("script");
        sc.src = "data/topic-" + id + ".js";
        sc.onload = go;
        sc.onerror = go;
        document.head.appendChild(sc);
      }
      if (window.RafidContentGate) {
        window.RafidContentGate.guard(id).then(function (open) { if (open) loadTopic(); else go(); })
          .catch(function () { loadTopic(); });
        return;
      }
      loadTopic();
      return;
    }
    go();
  };
})();
