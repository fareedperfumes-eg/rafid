/* ==========================================================================
   Spine: a core of three gated levels, then three gated levels per specialty.
   A level opens only when the level before it is passed. One threshold.
   Progress is local to this browser, like the rest of the platform.
   ========================================================================== */
(function () {
  "use strict";
  var App = window.App;
  var Pages = (window.Pages = window.Pages || {});
  var S = window.SPINE || { pass: 70, levels: {}, core: [], specialties: [] };
  var KEY = "rafid.levels.v1";

  function T(ar, en) { return App.lang === "ar" ? ar : en; }
  function esc(s) { return App.esc(s); }
  function num(n) { return '<span dir="ltr">' + n + "</span>"; }

  function sget(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }

  var store = (function () {
    var raw = sget(KEY);
    if (!raw) return {};
    try { var o = JSON.parse(raw); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; }
  })();
  function save() { sset(KEY, JSON.stringify(store)); }

  function level(id) { return S.levels[id] || null; }
  function specialtyOfLevel(id) {
    for (var i = 0; i < S.specialties.length; i++) {
      if ((S.specialties[i].levels || []).indexOf(id) !== -1) return S.specialties[i];
    }
    return null;
  }
  function specialty(id) {
    for (var i = 0; i < S.specialties.length; i++) if (S.specialties[i].id === id) return S.specialties[i];
    return null;
  }
  function prevOf(id) {
    var sp = specialtyOfLevel(id);
    if (!sp) return null;
    var i = sp.levels.indexOf(id);
    if (i > 0) return sp.levels[i - 1];
    /* the first specialty level waits for the last core level */
    return sp.id === "core" ? null : S.core[S.core.length - 1];
  }
  function nextOf(id) {
    var sp = specialtyOfLevel(id);
    if (!sp) return null;
    var i = sp.levels.indexOf(id);
    return i >= 0 && i < sp.levels.length - 1 ? sp.levels[i + 1] : null;
  }
  function rec(id) { return store[id] || null; }
  function passed(id) { var r = rec(id); return !!(r && r.passed); }

  function state(id) {
    if (passed(id)) return "passed";
    var p = prevOf(id);
    if (!p) return "open";
    return passed(p) ? "open" : "locked";
  }

  App.spine = {
    data: S,
    pass: S.pass,
    level: level,
    specialty: specialty,
    specialtyOfLevel: specialtyOfLevel,
    prev: prevOf,
    next: nextOf,
    state: state,
    rec: rec,
    passed: passed,
    store: function () { return store; },
    reset: function () { store = {}; save(); }
  };

  /* ---------- questions: each level draws on its own chapters ---------- */
  function pool(id) {
    var L = level(id), out = [];
    if (!L) return out;
    (L.topics || []).forEach(function (tid) {
      var c = window.TOPIC_CONTENT && window.TOPIC_CONTENT[tid];
      if (!c) return;
      (c.levels || []).forEach(function (lv) {
        var qs = (lv.quiz || []).concat(((lv.exam || {}).questions) || []);
        qs.forEach(function (q) {
          if (!q || !q.q || !q.options || typeof q.answer !== "number") return;
          out.push({ topic: tid, title: c.title, q: q.q, options: q.options, answer: q.answer, explain: q.explain || null });
        });
      });
    });
    return out;
  }
  App.spine.pool = pool;
  App.spine.hasContent = function (id) { var L = level(id); return !!(L && (L.topics || []).length); };

  var CHECK_N = 12;
  App.spine.checkCount = function (id) { return Math.min(CHECK_N, pool(id).length); };

  function sample(id) {
    var all = pool(id).slice();
    for (var i = all.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = all[i]; all[i] = all[j]; all[j] = t;
    }
    return all.slice(0, Math.min(CHECK_N, all.length));
  }

  /* load the chapter files a level needs, then run cb */
  function loadTopics(ids, cb) {
    var missing = (ids || []).filter(function (id) { return !(window.TOPIC_CONTENT && window.TOPIC_CONTENT[id]); });
    if (!missing.length) return cb();
    var left = missing.length;
    missing.forEach(function (id) {
      var sc = document.createElement("script");
      sc.src = "data/topic-" + id + ".js";
      sc.onload = sc.onerror = function () { if (--left === 0) cb(); };
      document.head.appendChild(sc);
    });
  }

  /* ---------- cards ---------- */
  function stateChip(st) {
    if (st === "passed") return '<span class="chip built dot">' + esc(T("مجتاز", "passed")) + "</span>";
    if (st === "open") return '<span class="chip partial dot">' + esc(T("مفتوح", "open")) + "</span>";
    return '<span class="chip outline">' + esc(T("مقفل", "locked")) + "</span>";
  }

  function chaptersHtml(id, st, compact) {
    var L = level(id), ts = L.topics || [];
    if (!ts.length) return "";
    var shown = compact ? ts.slice(0, 4) : ts;
    var rows = shown.map(function (tid, i) {
      var t = App.topic(tid);
      var title = t ? App.L(t.title) : tid;
      var sum = ""; /* chapter summaries in the index are generic; the lesson carries the real opening */
      if (compact) {
        if (st === "locked") return '<li class="ch locked">' + esc(title) + "</li>";
        if (App.isDraft(tid)) return '<li class="ch">' + esc(title) + "</li>";
        return '<li class="ch"><a href="topic.html?topic=' + tid + '">' + esc(title) + "</a></li>";
      }
      var head = '<span class="ch-n">' + (i + 1 < 10 ? "0" : "") + (i + 1) + "</span>";
      if (App.isDraft(tid)) {
        return '<li class="ch-row stub"><div class="ch-t">' + head + "<b>" + esc(title) + "</b>" +
          '<span class="ch-links"><span class="chip outline">' + esc(T("قيد الإعداد", "In preparation")) + "</span></span></div></li>";
      }
      if (st === "locked") {
        return '<li class="ch-row locked"><div class="ch-t">' + head + "<b>" + esc(title) + "</b>" +
          (sum ? '<span class="ch-sum">' + esc(sum) + "</span>" : "") + "</div></li>";
      }
      return '<li class="ch-row"><div class="ch-t">' + head +
        '<a href="topic.html?topic=' + tid + '"><b>' + esc(title) + "</b></a>" +
        (sum ? '<span class="ch-sum">' + esc(sum) + "</span>" : "") +
        '<span class="ch-links"><a href="player.html?lvl=' + id + "&t=" + tid + '">' + esc(T("افتح في المشغّل", "Open in the player")) + "</a>" +
        '<a href="topic.html?topic=' + tid + '">' + esc(T("الدرس والمثال", "Lesson and example")) + "</a>" +
        '<a href="topic.html?topic=' + tid + '#quizL1">' + esc(T("اختبار قصير", "Short test")) + "</a>" +
        '<a href="topic.html?topic=' + tid + '#examL2">' + esc(T("امتحان الفصل", "Chapter exam")) + "</a></span>" +
        "</div></li>";
    }).join("");
    if (compact && ts.length > shown.length) {
      rows += '<li class="ch more">' + esc(T("و" + (ts.length - shown.length) + " فصلًا آخر", "and " + (ts.length - shown.length) + " more")) + "</li>";
    }
    if (compact) return '<ol class="ch-list' + (st === "locked" ? " dim" : "") + '">' + rows + "</ol>";
    return '<ol class="ch-rows' + (st === "locked" ? " dim" : "") + '">' + rows + "</ol>";
  }

  function levelCard(id, opts) {
    opts = opts || {};
    var L = level(id), st = state(id), r = rec(id), sp = specialtyOfLevel(id);
    var idx = sp ? sp.levels.indexOf(id) + 1 : 0;
    var nTopics = (L.topics || []).length;
    var best = r && typeof r.best === "number" ? r.best : null;
    var cta;
    if (!nTopics) {
      cta = '<span class="gate-note">' + esc(T("لا فصول بعد في هذا المستوى", "No chapters yet in this level")) + "</span>";
    } else if (st === "locked") {
      var p = level(prevOf(id));
      cta = '<a class="mini-btn" href="level.html?lvl=' + prevOf(id) + '">' + esc(T("اجتز " + (p ? p.ar : ""), "Pass " + (p ? p.en : ""))) + "</a>" +
            '<span class="gate-note">' + esc(T("يُفتح بعد اجتياز المستوى السابق", "Opens after the previous level is passed")) + "</span>";
    } else {
      cta = '<a class="btn sm" href="level.html?lvl=' + id + '">' +
        esc(st === "passed" ? T("راجع المستوى", "Review the level") : T("افتح المستوى", "Open the level")) + "</a>";
    }
    return '<article class="lv-card ' + st + '">' +
      '<div class="lv-card-top">' +
        '<span class="lv-num">' + (idx < 10 ? "0" : "") + idx + "</span>" +
        "<div class=\"lv-card-h\"><h3>" + esc(App.lang === "ar" ? L.ar : L.en) + "</h3>" +
          '<p>' + esc(App.lang === "ar" ? (L.sub.ar || "") : (L.sub.en || "")) + "</p></div>" +
        stateChip(st) +
      "</div>" +
      '<div class="lv-card-meta">' +
        "<span>" + num(nTopics) + " " + esc(T("فصلًا", "chapters")) + "</span>" +
        "<span>" + num(L.questions) + " " + esc(T("سؤالًا", "questions")) + "</span>" +
        "<span>" + esc(T("النجاح", "pass")) + " " + num(S.pass + "%") + "</span>" +
        (best !== null ? "<span>" + esc(T("أفضل نتيجة", "best")) + " " + num(best + "%") + "</span>" : "") +
      "</div>" +
      (opts.chapters === false ? "" : chaptersHtml(id, st, opts.compact)) +
      '<div class="lv-card-act">' + cta + "</div>" +
    "</article>";
  }

  function specialtyCard(sp) {
    var lv = sp.levels || [], done = lv.filter(passed).length;
    var first = lv[0] || null, fstate = first ? state(first) : null;
    var topics = lv.reduce(function (a, id) { return a + ((level(id).topics || []).length); }, 0);
    if (sp.status === "shelf") {
      return '<article class="sp-card shelf">' +
        "<h3>" + esc(App.lang === "ar" ? sp.ar : sp.en) + "</h3>" +
        '<p class="muted">' + esc(App.lang === "ar" ? sp.note_ar : sp.note_en) + "</p>" +
        '<div class="sp-meta"><span class="chip outline">' + esc(T("مكان محفوظ", "shelf")) + "</span></div>" +
        '<div class="sp-act"><a class="mini-btn" href="track.html?track=' + sp.id + '">' + esc(T("ما سيُبنى", "What will be built")) + "</a></div>" +
        "</article>";
    }
    return '<article class="sp-card">' +
      '<h3><a href="track.html?track=' + sp.id + '">' + esc(App.lang === "ar" ? sp.ar : sp.en) + "</a></h3>" +
      '<p class="muted">' + esc(T("ثلاثة مستويات متتالية", "Three levels in order")) + "</p>" +
      '<div class="sp-meta">' +
        '<span><span dir="ltr">' + done + " / " + lv.length + "</span> " + esc(T("مستويات مجتازة", "levels passed")) + "</span>" +
        "<span>" + num(topics) + " " + esc(T("فصلًا", "chapters")) + "</span>" +
        (first ? stateChip(fstate) : "") +
      "</div>" +
      '<div class="sp-act">' +
        (first ? '<a class="btn sm" href="level.html?lvl=' + first + '">' +
          esc(fstate === "locked" ? T("يفتح بعد الأساسي", "Opens after the core") : T("ابدأ التخصص", "Start the specialty")) + "</a>" : "") +
      "</div>" +
    "</article>";
  }

  /* ---------- pages ---------- */
  Pages.tracks = {
    render: function () {
      var core = S.core.map(function (id) { return levelCard(id, { compact: true }); }).join("");
      var built = S.specialties.filter(function (s) { return s.status === "built" && s.id !== "core"; });
      var shelves = S.specialties.filter(function (s) { return s.status === "shelf"; });
      var coreDone = S.core.filter(passed).length;
      return '<div class="page-head"><div class="wrap">' +
        "<h1>" + esc(T("المسارات التعليمية", "Learning paths")) + "</h1>" +
        '<p class="lede">' + esc(T(
          "المسار الأساسي ثلاثة مستويات يشترك فيها كل طالب، ثم تختار تخصصًا، ثم ثلاثة مستويات فيه. المستوى لا يُفتح قبل اجتياز الذي قبله بنسبة 70٪.",
          "The core path is three levels everyone takes, then you pick a specialty with three levels of its own. A level opens only after the one before it is passed at 70%.")) + "</p>" +
        "</div></div>" +
        '<section class="section tight"><div class="wrap">' +
          '<div class="spine-head"><h2>' + esc(T("المسار الأساسي", "The core path")) + "</h2>" +
            '<span class="spine-count">' + num(coreDone) + " / " + num(S.core.length) + " " + esc(T("مستويات مجتازة", "passed")) + "</span></div>" +
          '<div class="lv-list">' + core + "</div>" +
        "</div></section>" +
        '<section class="section tight"><div class="wrap">' +
          '<h2 class="lv6-h">' + esc(T("اختر تخصصك", "Pick your specialty")) + "</h2>" +
          '<p class="muted lv6-p">' + esc(T("التخصص يُفتح بعد إتمام المسار الأساسي. كل تخصص ثلاثة مستويات: مستوى أول وثانٍ وثالث بالترتيب نفسه.", "A specialty opens once the core path is complete. Each specialty holds three levels in the same order.")) + "</p>" +
          '<div class="sp-grid">' + built.map(specialtyCard).join("") + "</div>" +
        "</div></section>" +
        '<section class="section tight"><div class="wrap">' +
          '<h2 class="lv6-h">' + esc(T("أماكن محفوظة", "Shelves kept")) + "</h2>" +
          '<p class="muted lv6-p">' + esc(T("تخصصات تعمل بها شعبة الري والهيدروليكا، مكانها ظاهر ولم تُبنَ مستوياتها بعد.", "Specialties the Irrigation and Hydraulics Department works in. The place is visible; the levels are not built yet.")) + "</p>" +
          '<div class="sp-grid">' + shelves.map(specialtyCard).join("") + "</div>" +
        "</div></section>";
    }
  };

  Pages.track = {
    render: function () {
      var id = App.qs("track") || "";
      var sp = specialty(id);
      if (!sp) {
        return '<div class="page-head"><div class="wrap"><h1>404</h1><p class="lede"><a href="tracks.html">' +
          esc(T("كل المسارات", "All paths")) + "</a></p></div></div>";
      }
      var head = '<div class="page-head"><div class="wrap">' +
        '<nav class="crumbs"><a href="index.html">' + esc(App.t("crumbs_home")) + '</a><span class="sep">/</span>' +
        '<a href="tracks.html">' + esc(T("المسارات", "Paths")) + '</a><span class="sep">/</span>' +
        '<span class="here">' + esc(App.lang === "ar" ? sp.ar : sp.en) + "</span></nav>" +
        "<h1>" + esc(App.lang === "ar" ? sp.ar : sp.en) + "</h1>" +
        '<p class="lede">' + esc(sp.status === "shelf"
          ? (App.lang === "ar" ? sp.note_ar : sp.note_en)
          : T("ثلاثة مستويات بالترتيب: الأول لا يُفتح إلا بمستوى سابق مجتاز، والثاني بعد الأول، والثالث بعد الثاني. النجاح 70٪.", "Three levels in order: the first needs the previous level passed, the second needs the first, the third needs the second. Pass mark 70%.")) + "</p>" +
        "</div></div>";

      if (sp.status === "shelf") {
        var tr = App.track(sp.id);
        var rows = tr ? App.topicsOf(sp.id).map(function (t) {
          return '<li class="ch">' + esc(App.L(t.title)) + "</li>";
        }).join("") : "";
        return head + '<section class="section tight"><div class="wrap">' +
          '<div class="panel"><h3>' + esc(T("الفصول المكتوبة كعناوين", "Chapters written as titles")) + "</h3>" +
          (rows ? '<ol class="ch-list dim">' + rows + "</ol>" : '<p class="muted">' + esc(T("لا فصول بعد.", "No chapters yet.")) + "</p>") +
          '<p class="muted">' + esc(T("هذه العناوين محفوظة في هيكل المنهج، ودروسها لم تُكتب. لن تُنشر كدروس حتى تُكتب بنفس صيغة بقية المنصة.", "These titles sit in the curriculum structure; their lessons are not written. They will not appear as lessons until they are.")) + "</p>" +
          "</div></div></section>";
      }

      var lv = sp.levels.map(function (lid) { return levelCard(lid, { chapters: true }); }).join("");
      var done = sp.levels.filter(passed).length;
      return head + '<section class="section tight"><div class="wrap">' +
        '<div class="spine-head"><h2>' + esc(T("مستويات التخصص", "The specialty levels")) + "</h2>" +
        '<span class="spine-count">' + num(done) + " / " + num(sp.levels.length) + " " + esc(T("مجتازة", "passed")) + "</span></div>" +
        '<div class="lv-list">' + lv + "</div>" +
        "</div></section>";
    }
  };

  /* ---------- one level: chapters, then the level check ---------- */
  var current = null; /* sampled questions for this page view */

  function checkPanel(id) {
    var L = level(id), st = state(id), r = rec(id);
    var n = Math.min(CHECK_N, L.questions || 0);
    var box = '<div id="checkBox" class="check-box">';

    if (st === "locked") {
      var p = level(prevOf(id));
      return '<div class="panel gate-locked"><h3>' + esc(T("هذا المستوى مقفل", "This level is locked")) + "</h3>" +
        "<p>" + esc(T("يُفتح بعد اجتياز", "It opens after you pass")) + " <b>" + esc(p ? (App.lang === "ar" ? p.ar : p.en) : "") + "</b> " +
        esc(T("بنسبة", "at")) + " " + num(S.pass + "%") + ".</p>" +
        '<a class="btn sm" href="level.html?lvl=' + prevOf(id) + '">' + esc(T("اذهب إلى المستوى السابق", "Go to the previous level")) + "</a></div>";
    }

    if (!n) {
      return '<div class="panel"><h3>' + esc(T("لا أسئلة بعد", "No questions yet")) + "</h3><p class=\"muted\">" +
        esc(T("هذا المستوى بلا فصول مكتوبة، فلا امتحان له.", "This level has no written chapters, so no check.")) + "</p></div>";
    }

    box += '<div class="check-top"><div><h3>' + esc(T("امتحان المستوى", "Level check")) + "</h3>" +
      '<p class="muted">' + esc(T("أسئلة مسحوبة من فصول هذا المستوى. النجاح من", "Questions drawn from this level's chapters. Pass mark")) + " " +
      num(S.pass + "%") + " · " + num(n) + " " + esc(T("أسئلة", "questions")) + "</p></div>" +
      '<span class="check-score" id="checkScore"></span></div>';

    if (r && r.passed) {
      box += '<div class="check-done">' + esc(T("اجتزت هذا المستوى بأفضل نتيجة", "Passed with a best score of")) + " " + num(r.best + "%") +
        " · " + num(r.tries || 1) + " " + esc(T("محاولة", "attempts")) + "</div>";
    }

    box += '<div id="checkBody"></div>' +
      '<div class="check-act"><button class="btn" id="startCheck" type="button">' +
      esc(r && r.passed ? T("أعد الامتحان", "Take the check again") : T("ابدأ الامتحان", "Start the check")) + "</button></div></div>";
    return box;
  }

  /* The chapter questions store the right answer first in almost every item, so a
     fixed order let a learner pass a level check by always picking the first option.
     Each check gets its own order, derived from a seed taken when the questions are
     rendered: the same attempt keeps its order, a retry deals a new one. The value
     on each radio stays the original index, so scoring is unchanged. */
  function shuffleOrder(q, seed) {
    var n = q.options.length, out = [], k;
    for (k = 0; k < n; k++) out.push(k);
    if (n < 3) return out;
    var str = seed + "|" + (q.topic || "") + "|" + String(q.q || "").slice(0, 48), h = 2166136261;
    for (k = 0; k < str.length; k++) { h ^= str.charCodeAt(k); h = Math.imul(h, 16777619); }
    for (k = n - 1; k > 0; k--) {
      h ^= h << 13; h ^= h >>> 17; h ^= h << 5;
      var j = Math.abs(h) % (k + 1), t = out[k];
      out[k] = out[j]; out[j] = t;
    }
    return out;
  }

  function renderQuestions(id) {
    var body = document.getElementById("checkBody");
    if (!body) return;
    current = sample(id);
    /* The order is planned by assets/js/opt-shuffle.js from the question itself,
       not from the clock: a refresh in the middle of an attempt keeps the order
       the learner is looking at, and the right answer is spread over the paper
       instead of landing first. Falls back to the per-attempt seed if OPT is
       missing on the page. */
    var plan = window.OPT ? window.OPT.plan(current.map(function (q) {
      return { key: "lv:" + (q.topic || "") + ":" + String(q.q || "").slice(0, 40), a: q.answer, n: (q.options || []).length };
    })) : null;
    var seed = Date.now() % 100000;
    current.forEach(function (q) {
      var k = "lv:" + (q.topic || "") + ":" + String(q.q || "").slice(0, 40);
      q.__order = (plan && plan[k]) || shuffleOrder(q, seed);
    });
    if (!current.length) {
      body.innerHTML = '<p class="muted">' + esc(T("ملفات الفصول لم تُحمّل بعد. أعد تحميل الصفحة.", "Chapter files did not load. Reload the page.")) + "</p>";
      return;
    }
    body.innerHTML = '<div class="exam" id="lvExam">' +
      '<div class="exam-top"><span>' + esc(T("أجب على كل الأسئلة ثم اضغط «صحّح»", "Answer every question, then press Score")) + "</span>" +
      '<span class="score" id="lvScore"></span></div>' +
      '<div class="exam-body">' + current.map(function (q, i) {
        return '<div class="q" data-i="' + i + '"><div class="q-head"><span class="q-num">' + (i + 1) + "</span>" +
          '<p class="q-text">' + esc(App.L(q.q)) + "</p></div>" +
          '<ul class="opts">' + (q.__order || q.options.map(function (o, k) { return k; })).map(function (k) {
            return '<li><label data-k="' + k + '"><input type="radio" name="q' + i + '" value="' + k + '"><span>' + esc(App.L(q.options[k])) + "</span></label></li>";
          }).join("") + "</ul>" +
          '<div class="q-fb"></div></div>';
      }).join("") + "</div>" +
      '<div class="exam-actions"><button class="btn" id="scoreCheck" type="button">' + esc(T("صحّح", "Score")) + "</button>" +
      '<button class="mini-btn" id="retryCheck" type="button" hidden>' + esc(T("أعد المحاولة", "Try again")) + "</button>" +
      '<span class="exam-result" id="checkResult"></span></div></div>';

    var exam = document.getElementById("lvExam");
    exam.addEventListener("change", function (e) {
      var lab = e.target.closest("label");
      if (!lab) return;
      var q = lab.closest(".q");
      Array.prototype.forEach.call(q.querySelectorAll("label"), function (l) { l.classList.remove("sel"); });
      lab.classList.add("sel");
    });

    document.getElementById("scoreCheck").addEventListener("click", function () { score(id); });
    document.getElementById("retryCheck").addEventListener("click", function () { renderQuestions(id); });
  }

  function score(id) {
    if (!current || !current.length) return;
    var exam = document.getElementById("lvExam");
    var correct = 0, wrong = [];
    current.forEach(function (q, i) {
      var row = exam.querySelector('.q[data-i="' + i + '"]');
      var picked = row.querySelector("input:checked");
      var val = picked ? +picked.value : -1;
      var ok = val === q.answer;
      if (ok) correct++;
      else wrong.push({ topic: q.topic, q: App.L(q.q), answer: App.L(q.options[q.answer]), explain: q.explain ? App.L(q.explain) : "" });
      Array.prototype.forEach.call(row.querySelectorAll("label"), function (l) {
        var k = +l.getAttribute("data-k");
        if (k === q.answer) l.classList.add("correct");
        else if (k === val) l.classList.add("wrong");
      });
      var fb = row.querySelector(".q-fb");
      if (fb) {
        fb.classList.add("show", ok ? "ok" : "no");
        fb.innerHTML = (ok ? "<b>" + esc(T("إجابة صحيحة", "Correct")) + ".</b> "
                          : "<b>" + esc(T("غير صحيحة", "Not correct")) + ".</b> ") +
          esc(q.explain ? App.L(q.explain) : "");
      }
    });

    var total = current.length;
    var pct = Math.round((correct / total) * 100);
    var okAll = pct >= S.pass;
    var r = rec(id) || { tries: 0 };
    r.tries = (r.tries || 0) + 1;
    r.last = pct;
    r.best = typeof r.best === "number" ? Math.max(r.best, pct) : pct;
    r.total = total;
    r.correct = correct;
    r.passed = !!(r.passed || okAll);
    r.at = new Date().toISOString();
    r.wrong = wrong;
    store[id] = r;
    save();
    if (window.RafidEvents) {
      window.RafidEvents.check({ level: id, pct: pct, correct: correct, total: total, passed: okAll });
    }

    document.getElementById("lvScore").textContent = pct + "%";
    document.getElementById("checkResult").textContent =
      (App.lang === "ar" ? "نتيجتك " : "Score ") + pct + "% · " + correct + "/" + total;
    document.getElementById("scoreCheck").hidden = true;
    document.getElementById("retryCheck").hidden = false;

    var banner = document.getElementById("verdict");
    if (banner) {
      var nx = nextOf(id), nl = nx ? level(nx) : null;
      banner.className = "verdict " + (okAll ? "pass" : "fail");
      banner.innerHTML = okAll
        ? "<b>" + esc(T("اجتزت المستوى", "Level passed")) + ".</b> " +
          (nl ? esc(T("المستوى التالي مفتوح الآن:", "The next level is open:")) + " <a href=\"level.html?lvl=" + nx + '">' +
            esc(App.lang === "ar" ? nl.ar : nl.en) + "</a>"
              : esc(T("هذا آخر مستوى في المسار.", "This is the last level in the path.")))
        : "<b>" + esc(T("لم تصل إلى", "Below the pass mark of")) + " " + num(S.pass + "%") + ".</b> " +
          esc(T("راجع الأسئلة الخاطئة أدناه، ثم أعد المحاولة. المستوى التالي يبقى مقفلًا.", "Review the questions you missed below, then try again. The next level stays locked."));
    }
  }

  /* what a level promises, composed from the chapters it actually holds */
  function objectivesPanel(id) {
    var L = level(id), ts = (L.topics || []).map(function (tid) { var t = App.topic(tid); return t ? App.L(t.title) : tid; });
    if (!ts.length) return "";
    var ar = App.lang === "ar";
    var verbs = ar
      ? ["تشرح", "تحسب", "تقرأ", "تفسّر", "تقارن", "تطبّق"]
      : ["explain", "compute", "read", "interpret", "compare", "apply"];
    return '<div class="panel obj-panel"><h3>' + esc(T("ما تتقنه بعد هذا المستوى", "What you can do after this level")) + "</h3>" +
      '<ul class="obj-list">' + ts.map(function (title, i) {
        return "<li>" + esc(verbs[i % verbs.length]) + " <b>" + esc(title) + "</b></li>";
      }).join("") + "</ul>" +
      '<p class="muted">' + esc(T("كل فصل يفتح بدرس ثم مثال محلول ثم اختبار قصير ثم امتحان فصل. امتحان المستوى في آخره يسحب أسئلته من هذه الفصول.", "Every chapter opens with a lesson, a worked example, a short test and a chapter exam. The level check at the end draws from all of them.")) + "</p></div>";
  }

  Pages.level = {
    render: function () {
      var id = App.qs("lvl") || S.core[0];
      var L = level(id);
      if (!L) {
        return '<div class="page-head"><div class="wrap"><h1>404</h1><p class="lede"><a href="tracks.html">' +
          esc(T("المسارات", "Paths")) + "</a></p></div></div>";
      }
      var sp = specialtyOfLevel(id), st = state(id), r = rec(id);
      var idx = sp ? sp.levels.indexOf(id) + 1 : 0;
      return '<div class="page-head"><div class="wrap">' +
        '<nav class="crumbs"><a href="index.html">' + esc(App.t("crumbs_home")) + '</a><span class="sep">/</span>' +
        '<a href="tracks.html">' + esc(T("المسارات", "Paths")) + '</a><span class="sep">/</span>' +
        '<a href="track.html?track=' + (sp ? sp.id : "core") + '">' + esc(sp ? (App.lang === "ar" ? sp.ar : sp.en) : "") + '</a><span class="sep">/</span>' +
        '<span class="here">' + esc(T("المستوى", "Level")) + " " + (idx < 10 ? "0" : "") + idx + "</span></nav>" +
        "<h1>" + esc(App.lang === "ar" ? L.ar : L.en) + "</h1>" +
        '<p class="lede">' + esc(App.lang === "ar" ? L.sub.ar : L.sub.en) + "</p>" +
        '<div class="lv-hero">' +
          "<span>" + num((L.topics || []).length) + " " + esc(T("فصلًا", "chapters")) + "</span>" +
          "<span>" + num(L.questions) + " " + esc(T("سؤالًا", "questions")) + "</span>" +
          "<span>" + esc(T("النجاح", "pass")) + " " + num(S.pass + "%") + "</span>" +
          (r && typeof r.best === "number" ? "<span>" + esc(T("أفضل نتيجة", "best")) + " " + num(r.best + "%") + "</span>" : "") +
          stateChip(st) +
        "</div></div></div>" +
        '<section class="section tight"><div class="wrap"><div class="lv-page-grid">' +
          '<div class="lv-main">' +
            '<div id="verdict" class="verdict' + (st === "passed" ? " pass" : "") + '">' +
              (st === "passed" ? "<b>" + esc(T("اجتزت هذا المستوى.", "This level is passed.")) + "</b> " +
                esc(T("أفضل نتيجة", "best")) + " " + num(r.best + "%") + " · " + num(r.tries || 1) + " " + esc(T("محاولة", "attempts")) : "") +
            "</div>" +
            objectivesPanel(id) +
            '<div class="panel"><h3>' + esc(T("فصول هذا المستوى", "This level's chapters")) + "</h3>" +
              chaptersHtml(id, st === "locked" ? "locked" : "open", false) +
              (st === "locked" ? '<p class="muted">' + esc(T("الفصول تظهر عناوين فقط حتى يُفتح المستوى.", "Titles only until the level opens.")) + "</p>" : "") +
            "</div>" +
            checkPanel(id) +
          "</div>" +
          '<aside class="lv-side"><div class="panel"><h3>' + esc(T("كيف يُفتح المستوى", "How a level opens")) + "</h3>" +
            '<p class="muted">' + esc(T("الحد واحد لكل المستويات:", "One threshold for every level:")) + " " + num(S.pass + "%") +
            ". " + esc(T("تحت الحد ترى نتيجتك والأسئلة التي أخطأت فيها، ثم تعيد المحاولة.", "Below it you see your score and the questions you missed, then try again.")) + "</p>" +
            (sp && sp.id !== "core" ? '<p class="muted">' + esc(T("المستوى الأول في التخصص ينتظر إتمام المسار الأساسي.", "The first specialty level waits for the core path.")) + "</p>" : "") +
          "</div></aside>" +
        "</div></div></section>";
    },
    after: function () {
      var id = App.qs("lvl") || S.core[0];
      var L = level(id);
      if (!L) return;
      var start = document.getElementById("startCheck");
      if (!start) return;
      var begin = function () {
        loadTopics(L.topics, function () { renderQuestions(id); start.parentNode.hidden = true; });
      };
      start.addEventListener("click", begin);
    }
  };

  App.spine.renderLevelCard = levelCard;
})();
