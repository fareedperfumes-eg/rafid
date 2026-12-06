/* ==========================================================================
   الامتحانات وبنك الأسئلة · Exams and the question bank

   Reads data/exam-index.js (multiple choice) and, on the bank page,
   data/bank-index.js (open questions and interview items). Both are generated
   from the chapter files by tools/build-exam-index.js.

   What this gives the platform:
     - a searchable, filterable bank over every question we wrote;
     - chapter, track, level and full mock exams, auto-marked, 70% to pass;
     - a timer, a question map, flags, and answers restored after a refresh;
     - error analysis by chapter and by question type, with links to the
       chapter that teaches each one;
     - practice drills with instant feedback, including "practise my mistakes";
     - attempt history, per device, in localStorage, stated plainly.

   No server. Nothing here pretends to be an account or a synced result.
   ========================================================================== */
(function () {
  "use strict";

  var App = window.App;
  var Pages = (window.Pages = window.Pages || {});
  var I = window.EXAM_INDEX || { items: [], count: 0 };
  /* The bank index is 1.6 MB. It is fetched after the page has painted, so the
     shell and the filters are usable first; read through a function so nothing
     captures an empty index at parse time. */
  function B() { return window.BANK_INDEX || { items: [], topics: [], count: 0 }; }
  var SPINE = window.SPINE || { pass: 70, levels: {} };
  var PASS = 70;
  var KEY = "rafid.exams.v1";
  var DRAFT = "rafid.exams.draft.";
  var MAX_ATTEMPTS = 200;

  function T(ar, en) { return App.lang === "ar" ? ar : en; }
  function esc(s) { return App.esc(s); }
  function ltr(s) { return App.ltr(String(s)); }
  function Q(item) { return (App.lang === "en" && item.e) ? item.e : item.q; }
  function A(item) { return (App.lang === "en" && item.m) ? item.m : (item.n || ""); }
  function X(item) { return (App.lang === "en" && item.y) ? item.y : item.x || ""; }
  function opt(item, i) { return item.o && item.o[i] != null ? item.o[i] : ""; }

  function topicTitle(id) {
    var t = App.topic(id);
    if (t) return App.L(t.title);
    var bt = B().topics; for (var i = 0; i < bt.length; i++) if (bt[i].id === id) return App.L(bt[i].title);
    return id;
  }
  function topicHref(id, lvl) { return "topic.html?topic=" + encodeURIComponent(id) + "&level=" + (lvl || 1); }

  /* ------------------------------------------------------------- storage */
  function sget(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  function sdel(k) { try { window.localStorage.removeItem(k); } catch (e) {} }

  var store = (function () {
    var raw = sget(KEY);
    if (!raw) return { v: 1, attempts: [] };
    try {
      var o = JSON.parse(raw);
      if (!o || typeof o !== "object") return { v: 1, attempts: [] };
      if (!Array.isArray(o.attempts)) o.attempts = [];
      return o;
    } catch (e) { return { v: 1, attempts: [] }; }
  })();
  function saveStore() {
    if (store.attempts.length > MAX_ATTEMPTS) store.attempts = store.attempts.slice(0, MAX_ATTEMPTS);
    sset(KEY, JSON.stringify(store));
  }
  function attemptsOf(examId) {
    return store.attempts.filter(function (a) { return a.exam === examId; });
  }
  function bestOf(examId) {
    var list = attemptsOf(examId), best = null;
    list.forEach(function (a) { if (!best || a.pct > best.pct) best = a; });
    return best;
  }

  /* --------------------------------------------------------------- random */
  function mulberry(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(list, rnd) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var tmp = list[i]; list[i] = list[j]; list[j] = tmp;
    }
    return list;
  }
  function byId(id) {
    for (var i = 0; i < I.items.length; i++) if (I.items[i].i === id) return I.items[i];
    return null;
  }
  function OPEN() { return window.BANK_INDEX || { items: [] }; }

  /* ------------------------------------------ أسئلة الفهرس والملاحة
     «الشكل مطبوع في أي فصل»، «أي عبارة تجدها في فصل … دون غيره»، «المصطلح «…»
     — دي بتتحل بالبحث في الفهرس، مش بفهم الهندسة. 701 من 936 سؤال اختيار في
     البنك من الصنف ده. مش بتدخل أي ورقة، ومفيش padding بيها: الورقة اللي
     الفصل بتاعها مالوش أسئلة نظيفة بتقول إن تغطيتها ناقصة بدل ما تتملى. */
  var INDEX_Q = /في أي فصل|في أنهي فصل|في انهي فصل|أي مما يلي يرد في فصل|أي العبارات التالية تخص فصل|الشكل مطبوع في|مطبوع في|ينتمي إلى أي فصل|يتبع أي فصل|المصطلح «|لوحة «|المثال المحلول «|تجدها في فصل|دون غيره|MKCH|S1Z|المعادلة \(|الشكل \(\d|الجدول \(\d|الفصل \d|^أي تعبير يطابق|^أي صيغة|^أي معادلة تطابق|ماذا يقول الشرح/;
  var STOPW = {};
  "من في على عن الي الى مع هذا هذه ذلك التي الذي كل بعض بين عند بعد قبل هو هي ما لا ان او ثم قد كان يكون حتى حيث كما لكن غير التالي التالية عبارات تخص فصل".split(" ").forEach(function (w) { STOPW[w] = 1; });
  function toks(s) { return norm(s).split(/\s+/).filter(function (w) { return w.length >= 3 && !STOPW[w]; }); }
  /* الإجابة مكتوبة جوه نص السؤال نفسه؟ السؤال بيجاوب نفسه، مش بيقيس حاجة. */
  function leaksAnswer(it) {
    var opts = it.o || [], right = opts[it.a];
    if (!right) return false;
    var qt = {}, at = toks(it.q), i;
    toks(it.q).forEach(function (w) { qt[w] = 1; });
    var r = toks(right);
    if (!r.length) return false;
    var hit = 0;
    for (i = 0; i < r.length; i++) if (qt[r[i]]) hit++;
    return hit >= Math.max(2, Math.ceil(r.length * 0.6));
  }
  function isIndex(it) { return it.k === "q" && (INDEX_Q.test(it.q) || leaksAnswer(it)); }
  var CLEAN = null;
  function draftTopic(id) {
    return !!(window.TOPIC_DRAFT && window.TOPIC_DRAFT[id]);
  }
  function cleanPool() {
    /* a chapter with no prose has no business in a paper */
    if (!CLEAN) CLEAN = I.items.filter(function (it) { return !isIndex(it) && !draftTopic(it.t); });
    return CLEAN;
  }
  function optPlanFor(items) {
    if (!window.OPT) return null;
    return window.OPT.plan(items.map(function (it) {
      return { key: it.i, a: it.a, n: (it.o || []).length };
    }));
  }

  /* --------------------------------------------------------------- search */
  /* Same folding the site search uses, so «التبطين» finds «تبطين». */
  function norm(s) {
    return String(s || "")
      .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/[ىي]/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/[ؤئ]/g, "ء")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  /* ---------------------------------------------------------- exam specs */
  function trackTitle(id) {
    var t = App.track(id);
    return t ? App.L(t.title) : id;
  }

  function specs() {
    var out = [];
    var perTopic = {}, perTrack = {}, totTopic = {};
    cleanPool().forEach(function (it) {
      perTopic[it.t] = (perTopic[it.t] || 0) + 1;
      perTrack[it.tr] = (perTrack[it.tr] || 0) + 1;
    });
    I.items.forEach(function (it) { totTopic[it.t] = (totTopic[it.t] || 0) + 1; });
    var cleanN = cleanPool().length;

    var mockEssay = Math.min(4, openAvail({ kind: "mock" }));
    out.push({
      id: "all", kind: "mock", n: Math.min(30, cleanN), min: 45, essay: mockEssay,
      title: { ar: "الامتحان الشامل", en: "Full mock exam" },
      sub: {
        ar: Math.min(30, cleanN) + " سؤالًا من كل الفصول" + (mockEssay ? "، " + mockEssay + " أسئلة مقالية" : "") + "، 45 دقيقة",
        en: Math.min(30, cleanN) + " questions from every chapter" + (mockEssay ? ", " + mockEssay + " written questions" : "") + ", 45 minutes"
      },
      cov: { clean: cleanN, total: I.items.length, short: false }
    });

    /* Each level belongs to a path; without the path's name, three different
       levels all read "المستوى الأول". */
    function pathOf(lid) {
      var list = SPINE.specialties || [];
      for (var i = 0; i < list.length; i++) if ((list[i].levels || []).indexOf(lid) !== -1) return list[i];
      return null;
    }
    Object.keys(SPINE.levels || {}).forEach(function (lid) {
      var lv = SPINE.levels[lid];
      var pool = 0;
      (lv.topics || []).forEach(function (t) { pool += perTopic[t] || 0; });
      if (pool < 4) return;
      var n = Math.min(15, pool);
      var path = pathOf(lid);
      var where = path ? (path.id === "core" ? "" : " · " + path.ar) : "";
      var lvEssay = Math.min(3, openAvail({ kind: "level", key: lid }));
      out.push({
        id: "lv:" + lid, kind: "level", key: lid, n: n, min: 20, essay: lvEssay,
        title: { ar: "امتحان " + lv.ar, en: lv.en + " exam" },
        sub: {
          ar: n + " سؤالًا من فصول هذا المستوى" + where + "، 20 دقيقة",
          en: n + " questions from this level's chapters" + (path && path.id !== "core" ? " · " + path.en : "") + ", 20 minutes"
        },
        cov: { clean: pool, total: pool, short: false }
      });
    });

    Object.keys(perTrack).sort().forEach(function (tr) {
      if (perTrack[tr] < 10) return;
      var trEssay = Math.min(3, openAvail({ kind: "track", key: tr }));
      out.push({
        id: "tr:" + tr, kind: "track", key: tr, n: Math.min(20, perTrack[tr]), min: 25, essay: trEssay,
        title: { ar: "امتحان مسار " + trackTitle(tr), en: trackTitle(tr) + " track exam" },
        sub: { ar: Math.min(20, perTrack[tr]) + " سؤالًا من كل فصول المسار، 25 دقيقة", en: Math.min(20, perTrack[tr]) + " questions across the track, 25 minutes" },
        cov: { clean: perTrack[tr], total: perTrack[tr], short: false }
      });
    });

    /* كل فصل له ورقة، حتى اللي ماعندهوش سؤال اختيار نظيف: الورقة بتاعة الفصل
       ده بتصير مقالية، والورقة بتقول تغطيتها ناقصة. مفيش ملء بأسئلة فهرس. */
    Object.keys(totTopic).sort().forEach(function (t) {
      var n = perTopic[t] || 0;
      var tot = totTopic[t] || 0;
      var chEssay = Math.min(3, openAvail({ kind: "chapter", key: t }));
      out.push({
        id: "ch:" + t, kind: "chapter", key: t, n: n, min: Math.max(6, Math.round((n + chEssay) * 1.2)), essay: chEssay,
        title: { ar: topicTitle(t), en: topicTitle(t) },
        sub: {
          ar: n + (n === 1 ? " سؤال اختيار نظيف" : " أسئلة اختيار نظيفة") + (chEssay ? " · " + chEssay + " أسئلة مقالية" : " · مفيش سؤال مقالي مطابق"),
          en: n + " clean multiple-choice questions" + (chEssay ? " · " + chEssay + " written questions" : " · no matching written question")
        },
        cov: { clean: n, total: tot, short: n < 2 }
      });
    });
    return out;
  }

  function specById(id) {
    var list = specs();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function poolOf(spec) {
    var C = cleanPool();
    if (spec.kind === "chapter") return C.filter(function (i) { return i.t === spec.key; });
    if (spec.kind === "track") return C.filter(function (i) { return i.tr === spec.key; });
    if (spec.kind === "level") {
      var lv = SPINE.levels[spec.key] || { topics: [] };
      var set = {};
      (lv.topics || []).forEach(function (t) { set[t] = 1; });
      return C.filter(function (i) { return set[i.t]; });
    }
    return C.slice();
  }

  /* ------------------------------------------------ المسار المقالي
     السؤال المفتوح من بنك الفصول (3,901 سؤال) مش محتاج اختيارات، فجودته في
     السؤال نفسه. بيدخل الورقة في الآخر، بيتقيّم ذاتيًا بعد كشف الإجابة
     النموذجية، وعلامته مش بتتحسب في نسبة الاختيار: الطالب مش بيصحح لنفسه.
     ده اللي بيملا الفصول اللي ماعندهاش سؤال اختيار نظيف. */
  function topicsOf(spec) {
    if (spec.kind === "chapter") { var a = {}; a[spec.key] = 1; return a; }
    if (spec.kind === "level") {
      var b = {};
      ((SPINE.levels[spec.key] || {}).topics || []).forEach(function (t) { b[t] = 1; });
      return b;
    }
    if (spec.kind === "track") {
      var c = {};
      I.items.forEach(function (it) { if (it.tr === spec.key) c[it.t] = 1; });
      return c;
    }
    return null;
  }
  /* السؤال المفتوح لازم يكون سؤال فعلًا: مش «أي العبارات تجدها في فصل»، ومش
     قالب «ما حدود X ووحداتها»، وإجابته النموذجية إجابة مش إحالة للمجلد.
     البنك المفتوح 3,901 سؤال، اللي بيعدّي الشرط ده 121. */
  var OPEN_BADQ = /أي العبارات التالية تخص|تخص فصل|من مادة فصل|وما وحدة كل حد فيها|ما حدود .*وحداتها|^أي تعبير يطابق|ماذا يقول الشرح|^مراجعة:|في أي فصل|أي مما يلي|المصطلح «|لوحة «|المثال المحلول «|تجدها في فصل|أين يظهر|ماذا تقرأ في اللوحة|يرد في أي|مطبوع/;
  var OPEN_BADA = /من مصطلحات هذا الفصل|في المجلد|كما ورد|كما وردت|منقول|في المستند|هذا الفصل/;
  function usableOpen(it) {
    return !OPEN_BADQ.test(it.q) && !OPEN_BADA.test(it.n || "") && (it.n || "").length >= 80;
  }
  /* العدد من data/essay-count.js: صفحات الامتحانات مش بتحمّل بنك الأسئلة كله
     (1.6 ميجا) عشان تعرف هل الفصل عنده سؤال مقالي. البنك بيتحمّل وقت البدء. */
  function essayCounts() { return window.ESSAY_COUNT || {}; }
  function openAvail(spec) {
    var c = essayCounts(), set = topicsOf(spec), n = 0;
    if (!set) { for (var k in c) if (c.hasOwnProperty(k)) n += c[k]; return n; }
    for (var t in set) if (set.hasOwnProperty(t)) n += (c[t] || 0);
    return n;
  }
  var bankWaiters = null;
  function ensureBank(cb) {
    if (window.BANK_INDEX) { cb(); return; }
    if (bankWaiters) { bankWaiters.push(cb); return; }
    bankWaiters = [cb];
    var s = document.createElement("script");
    s.src = "data/bank-index.js";
    var done = function () {
      var q = bankWaiters; bankWaiters = null;
      (q || []).forEach(function (f) { try { f(); } catch (e) {} });
    };
    s.onload = done; s.onerror = done;
    document.head.appendChild(s);
  }
  function openPick(spec, seed) {
    var want = Math.min(spec.essay || 0, openAvail(spec));
    if (!want) return [];
    var set = topicsOf(spec);
    var list = OPEN().items.filter(function (it) { return (!set || set[it.t]) && usableOpen(it); });
    if (!list.length) return [];
    list = shuffle(list.slice(), mulberry((seed || 1) + 7717));
    /* واحد لكل فصل الأول، عشان الورقة ماتسألش نفس الفصل تلات مرات */
    var seen = {}, first = [], rest = [];
    list.forEach(function (it) { if (seen[it.t]) rest.push(it); else { seen[it.t] = 1; first.push(it); } });
    return first.concat(rest).slice(0, want).map(function (it) {
      return {
        i: "o:" + it.i, t: it.t, tt: topicTitle(it.t), k: it.k,
        g: it.k === "i" ? "interview" : "concept",
        q: it.q, e: it.e || "", n: it.n || "", m: it.m || "", x: "", o: null, a: null
      };
    });
  }

  function pick(spec, seed) {
    var p = poolOf(spec).slice();
    if (!p.length) return [];
    var rnd = mulberry(seed || Date.now() % 100000);
    shuffle(p, rnd);
    var n = Math.min(spec.n, p.length);

    /* A paper of thirty multiple-choice questions would never show the numeric
       problems, the cases or the essays we wrote. Papers of six or more reserve
       up to a quarter of their slots for the other kinds, one per kind first. */
    var byKind = {}, others = [], base = [];
    p.forEach(function (it) {
      if (it.k === "q" || it.k === "b" || it.k === "i") base.push(it);
      else { (byKind[it.k] = byKind[it.k] || []).push(it); others.push(it); }
    });

    var chosen = [];
    if (n >= 6 && others.length) {
      var quota = Math.min(others.length, Math.min(6, Math.max(1, Math.round(n * 0.25))));
      var kinds = Object.keys(byKind);
      shuffle(kinds, rnd);
      var guard = 0;
      while (chosen.length < quota && guard < quota * kinds.length + 8) {
        var kk = kinds[guard % kinds.length];
        var pool = byKind[kk];
        if (pool && pool.length) chosen.push(pool.shift());
        guard++;
      }
    }

    /* The rest: one question per wording first. Many chapters phrase their quiz
       as the same prompt six times with different options; a paper should not
       ask the same thing six times when the pool has more to offer. */
    var seen = {}, first = [], rest = [];
    base.concat(others).forEach(function (it) {
      if (chosen.indexOf(it) !== -1) return;
      var key = norm(it.q);
      if (seen[key]) rest.push(it); else { seen[key] = 1; first.push(it); }
    });

    var out = chosen.concat(first, rest).slice(0, n);
    /* Spread the kinds through the paper instead of stacking them at the top. */
    return shuffle(out, mulberry((seed || 1) ^ 0x9e3779b9));
  }

  /* ------------------------------------------------------------- sessions */
  var S = null;

  function draftKey(id) { return DRAFT + id; }

  function loadDraft(id, n) {
    var raw = sget(draftKey(id));
    if (!raw) return null;
    try {
      var d = JSON.parse(raw);
      if (!d || !d.answers || typeof d.answers !== "object") return null;
      if (n != null && d.n !== n) return null;
      if (Date.now() - (d.at || 0) > 24 * 3600 * 1000) { sdel(draftKey(id)); return null; }
      return d;
    } catch (e) { return null; }
  }

  function saveDraft() {
    if (!S || S.finished) return;
    var left = S.deadline ? Math.max(0, Math.round((S.deadline - Date.now()) / 1000)) : 0;
    sset(draftKey(S.spec.id), JSON.stringify({
      at: Date.now(), n: S.items.length, seed: S.seed,
      ids: S.items.map(function (it) { return it.i; }),
      answers: S.answers, flags: S.flags, left: left
    }));
  }

  function paper(spec, seed) { return pick(spec, seed).concat(openPick(spec, seed)); }

  /* فصل ماعندهوش ولا سؤال اختيار نظيف ولا سؤال مفتوح صالح: مفيش ورقة، والصفحة
     بتقول ليه بدل ما تفتح ورقة فاضية. */
  function emptyPaper(spec) {
    var main = document.getElementById("main");
    if (!main) return;
    var cov = spec.cov || { clean: 0, total: 0 };
    main.innerHTML = '<div class="page-head"><div class="wrap"><h1>' + esc(App.L(spec.title)) + "</h1>" +
      '<p class="lede">' + T("مفيش ورقة على الفصل ده.", "There is no paper for this chapter.") + "</p></div></div>" +
      '<section class="section tight"><div class="wrap"><div class="ex-cov">' +
      "<b>" + T("ليه؟", "Why?") + "</b> " +
      T("الفصل فيه", "The chapter holds") + " " + ltr(cov.total) + " " +
      T("سؤالًا في البنك، وكلهم أسئلة فهرس أو أسئلة بتجاوب نفسها أو نقل حرفي من المجلد: بيسألوا الشكل مطبوع فين أو أي عبارة في أي فصل، مش بيختبروا فهم. مفيش سؤال مفتوح مطابق للفصل ده كمان. فمفيش ورقة بتقيس حاجة، ومش هنملاها بأسئلة ملاحة.",
        "questions in the bank, and every one of them is an index question, a question that answers itself, or a verbatim lift from the volume: they ask where a figure is printed or which wording sits in which chapter, they do not test understanding. There is no matching open question for this chapter either. So there is no paper that measures anything, and we are not padding one with index questions.") +
      "</div>" +
      '<div class="ex-actions" style="margin-top:16px">' +
      '<a class="btn" href="' + topicHref(spec.key) + '">' + T("اقرأ الفصل", "Read the chapter") + "</a>" +
      '<a class="btn ghost" href="exams.html">' + T("كل الامتحانات", "All exams") + "</a></div>" +
      "</div></section>";
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function startExam(spec, opts) {
    opts = opts || {};
    /* الورقة اللي فيها جزء مقالي محتاجة بنك الأسئلة المفتوح. بنجيبه وقت البدء
       بس، وبعدين بنكمل من نفس النقطة. */
    if (!opts._bankReady && !window.BANK_INDEX && !(opts.items && opts.items.length) && (spec.essay || 0) > 0) {
      var main0 = document.getElementById("main");
      if (main0) main0.innerHTML = '<div class="page-head"><div class="wrap"><h1>' + T("بنجهّز الورقة", "Preparing the paper") + "</h1>" +
        '<p class="lede">' + T("بنحمّل أسئلة الجزء المقالي…", "Loading the written-part questions…") + "</p></div></div>";
      var o2 = {};
      for (var kk in opts) if (opts.hasOwnProperty(kk)) o2[kk] = opts[kk];
      o2._bankReady = true;
      ensureBank(function () { startExam(spec, o2); });
      return;
    }
    /* A draft carries the draw it belongs to. Rebuilding from that seed keeps the
       same paper under the same answers; without it a refresh redrew the paper and
       laid the old answers onto different questions. */
    var draft = opts.mode === "practice" ? null : loadDraft(spec.id, null);
    var seed = opts.seed || (draft && draft.seed) || (Date.now() % 100000);
    var items;
    if (opts.items && opts.items.length) items = opts.items;
    else if (opts.wrongIds && opts.wrongIds.length) {
      items = opts.wrongIds.map(byId).filter(Boolean);
      if (!items.length) items = paper(spec, seed);
    } else items = paper(spec, seed);

    if (!items.length) { emptyPaper(spec); return; }

    S = {
      spec: spec, items: items, answers: {}, flags: {},
      optPlan: optPlanFor(items),
      mode: opts.mode || "exam",
      seed: seed,
      startedAt: Date.now(),
      deadline: (opts.mode === "practice" || !spec.min) ? 0 : Date.now() + spec.min * 60000,
      timer: null, finished: false, restored: false, wrongOnly: !!opts.wrongOnly, checked: {}
    };

    if (S.mode !== "practice") {
      var d = loadDraft(spec.id, items.length);
      if (d) {
        /* keep only answers whose question is on this paper */
        var live = {}, keep = {}, keepFlags = {};
        S.items.forEach(function (it) { live[it.i] = 1; });
        Object.keys(d.answers || {}).forEach(function (k) { if (live[k]) keep[k] = d.answers[k]; });
        Object.keys(d.flags || {}).forEach(function (k) { if (live[k]) keepFlags[k] = d.flags[k]; });
        S.answers = keep;
        S.flags = keepFlags;
        if (S.deadline && d.left > 0) S.deadline = Date.now() + d.left * 1000;
        S.restored = true;
      }
    }
    paintRunner();
  }

  /* --------------------------------------------------------------- runner */
  function mmss(sec) {
    sec = Math.max(0, Math.round(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }

  function kindLabel(item) {
    var map = {
      q: T("اختيار من متعدد", "Multiple choice"),
      tf: T("صح / خطأ", "True / false"),
      num: T("مسألة عددية", "Numerical"),
      fill: T("أكمل الفراغ", "Fill in the blanks"),
      match: T("توصيل", "Matching"),
      label: T("تسمية رسم", "Diagram labelling"),
      case: T("حالة هندسية", "Engineering case"),
      rub: T("مقالي يُراجع يدويًا", "Essay, marked by hand"),
      b: T("سؤال مفتوح", "Open question"),
      i: T("مقابلة", "Interview")
    };
    return map[item.k] || item.k;
  }
  function tagLabel(tag) {
    var map = {
      concept: T("مفهوم", "Concept"),
      calc: T("حساب", "Calculation"),
      field: T("ميدان", "Field"),
      decision: T("قرار", "Decision"),
      interview: T("مقابلة", "Interview")
    };
    return map[tag] || tag;
  }

  function answeredCount() {
    return S.items.filter(function (it) { return answered(it, S.answers[it.i]); }).length;
  }

  function runnerHtml() {
    var spec = S.spec;
    var practice = S.mode === "practice";
    var left = S.deadline ? (S.deadline - Date.now()) / 1000 : 0;

    var head = '<div class="ex-run-head"><div class="wrap"><div class="ex-run-top">' +
      '<div><h1>' + esc(App.L(spec.title)) + "</h1>" +
      '<p class="ex-run-sub">' + esc(App.L(spec.sub)) +
      (S.wrongOnly ? " · " + T("على أخطائك فقط", "your mistakes only") : "") + "</p></div>" +
      (practice
        ? '<div class="ex-practice-chip">' + T("تدريب: تصحيح فوري بعد كل سؤال", "Practice: marked as you go") + "</div>"
        : '<div class="ex-timer" id="exTimer" role="timer">' + ltr(mmss(left)) + "</div>") +
      "</div>" +
      '<div class="ex-run-meta">' +
      '<span class="ex-count" id="exCount" aria-live="polite">' + T("أجبت", "Answered") + " " +
      ltr(answeredCount()) + " / " + ltr(S.items.length) + "</span>" +
      (S.restored ? '<span class="ex-restored">' + T("استُعيدت إجاباتك المحفوظة على هذا الجهاز", "Your saved answers were restored") + "</span>" : "") +
      '<button class="btn sm" id="exSubmit">' + (practice ? T("أنهِ التدريب", "Finish practice") : T("سلّم الامتحان", "Submit")) + "</button>" +
      "</div></div></div>";

    var nav = '<div class="wrap"><div class="ex-nav" id="exNav" aria-label="' + T("خريطة الأسئلة", "Question map") + '">' +
      S.items.map(function (it, i) {
        var cls = "ex-n" + (S.answers[it.i] !== undefined ? " done" : "") + (S.flags[it.i] ? " flag" : "");
        return '<button class="' + cls + '" data-go="' + i + '" title="' + T("سؤال", "Question") + " " + (i + 1) + '">' + (i + 1) + "</button>";
      }).join("") + "</div></div>";

    var seenEssay = false;
    var body = '<div class="wrap"><div class="ex-list">' + S.items.map(function (it, i) {
      var head = "";
      if (!seenEssay && (it.k === "b" || it.k === "i")) {
        seenEssay = true;
        head = '<div class="ex-essay-head"><h2>' + T("الجزء المقالي", "Written part") + "</h2><p>" +
          T("اكتب إجابتك، ثم اكشف الإجابة النموذجية وقيّم نفسك. علامة الجزء ده بتتسجل لوحدها ومش بتدخل نسبة الاختيار.",
            "Write your answer, then reveal the model answer and mark yourself. These marks are recorded on their own and do not count toward the multiple-choice percentage.") + "</p></div>";
      }
      return head + questionHtml(it, i);
    }).join("") + "</div>" +
      '<div class="ex-foot"><button class="btn" id="exSubmit2">' + (practice ? T("أنهِ التدريب", "Finish practice") : T("سلّم الامتحان", "Submit")) + "</button>" +
      '<span class="ex-hint">' + T("النجاح من ٧٠٪. التصحيح آلي، وكل سؤال معه شرحه.", "70% to pass. Marking is automatic and every question carries its explanation.") + "</span></div></div>";

    return head + nav + body;
  }

  /* --------------------------------------------- kinds beyond multiple choice
     tf, num, fill, match, label and case are marked in the browser. rub — an
     essay marked against criteria — and the rubric parts of a case are never
     auto-marked: the attempt stays pending until each criterion is marked, and
     its percentage comes from the auto-marked part only until then. */
  function weightOf(it) { return it.mk || 1; }

  function plur(n, one, two, few, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return few;
    return many || one;
  }

  function num(s) {
    return String(s == null ? "" : s).trim()
      .replace(/[٠-٩]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 0x660 + 48); })
      .replace(/[۰-۹]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 0x6f0 + 48); })
      .replace(/[,\s]/g, "").replace(/[−–]/g, "-");
  }
  function isNum(v) { return v !== "" && isFinite(parseFloat(v)); }

  function seedOf(s) {
    var h = 7;
    s = String(s || "");
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003;
    return h;
  }
  /* The right-hand list of a matching item and the label list of a diagram are
     shown shuffled, but from a seed taken from the item id: a repaint, a
     practice check or a restored draft never reshuffles under the learner. */
  function order(n, seed) {
    var idx = [], i;
    for (i = 0; i < n; i++) idx.push(i);
    var rnd = mulberry(seed);
    for (i = n - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    return idx;
  }

  function answered(it, v) {
    if (v === undefined || v === null) return false;
    if (it.k === "q" || it.k === "tf") return typeof v === "number";
    if (it.k === "num") return num(v) !== "";
    if (it.k === "fill") return (v || []).some(function (x) { return String(x == null ? "" : x).trim() !== ""; });
    if (it.k === "match" || it.k === "label") return (v || []).some(function (x) { return x !== undefined && x !== null && x !== ""; });
    if (it.k === "rub") return String((v && v.text) || "").trim() !== "";
    if (it.k === "case") {
      return ((v && v.parts) || []).some(function (x) {
        if (!x) return false;
        return String(x.v == null ? "" : x.v).trim() !== "" || String(x.text || "").trim() !== "";
      });
    }
    return true;                       /* b / i: the self-mark is the answer */
  }

  /* --------------------------------------------------------- the drawings */
  /* Each figure is drawn here and the numbered markers are placed from the
     item's own target coordinates, so a label in the data can never drift from
     the point it names. */
  var FIG = {
    trapezoid: function () {
      var s = '<svg viewBox="0 0 600 280" role="img" aria-label="' + T("مقطع قناة شبه منحرفة", "Trapezoidal channel section") + '">';
      s += '<rect width="600" height="280" fill="#fcfbf8"/>';
      s += '<path d="M140 70 L230 240 L370 240 L460 70 Z" fill="#dfeef0" stroke="#0d5c63" stroke-width="2"/>';
      s += '<path d="M120 70 H480" stroke="#0d5c63" stroke-width="1.2" stroke-dasharray="6 4"/>';
      s += '<path d="M60 240 H540" stroke="#c9c1af" stroke-width="1"/>';
      s += '<path d="M214 70 V240" stroke="#41535d" stroke-width="1" marker-start="url(#ah)" marker-end="url(#ah)"/>';
      s += '<path d="M140 48 H460" stroke="#41535d" stroke-width="1" marker-start="url(#ah)" marker-end="url(#ah)"/>';
      s += '<path d="M408 96 L446 96" stroke="#41535d" stroke-width="1"/>';
      s += '<text x="128" y="62" font-size="12" fill="#6b7a83">' + T("سطح الماء", "water surface") + "</text>";
      return s + "</svg>";
    },
    pump: function () {
      var s = '<svg viewBox="0 0 600 280" role="img" aria-label="' + T("منحنى المضخة ومنحنى المنظومة", "Pump curve and system curve") + '">';
      s += '<rect width="600" height="280" fill="#fcfbf8"/>';
      s += '<path d="M60 240 V30" stroke="#c9c1af" stroke-width="1"/><path d="M60 240 H560" stroke="#c9c1af" stroke-width="1"/>';
      s += '<text x="40" y="36" font-size="11" fill="#6b7a83">H</text><text x="548" y="258" font-size="11" fill="#6b7a83">Q</text>';
      var px = [], sx = [], x, u;
      for (x = 90; x <= 430; x += 10) { px.push([x, 60 + 0.35 * (x - 90)]); u = x - 90; sx.push([x, 214 - 0.0014235 * u * u]); }
      s += '<path d="' + px.map(function (q, i) { return (i ? "L" : "M") + q[0] + " " + q[1].toFixed(1); }).join("") + '" fill="none" stroke="#0d5c63" stroke-width="2"/>';
      s += '<path d="' + sx.map(function (q, i) { return (i ? "L" : "M") + q[0] + " " + q[1].toFixed(1); }).join("") + '" fill="none" stroke="#a95a2b" stroke-width="2"/>';
      s += '<path d="M62 214 H92" stroke="#41535d" stroke-width="1.5"/>';
      var ix = 291.8, iy = 60 + 0.35 * (ix - 90);
      s += '<circle cx="' + ix + '" cy="' + iy.toFixed(1) + '" r="5" fill="#17242c"/>';
      return s + "</svg>";
    },
    filter: function () {
      var s = '<svg viewBox="0 0 600 280" role="img" aria-label="' + T("مقطع مرشح سريع بالجاذبية", "Rapid gravity filter section") + '">';
      s += '<rect width="600" height="280" fill="#fcfbf8"/>';
      s += '<rect x="150" y="30" width="300" height="215" fill="none" stroke="#41535d" stroke-width="2"/>';
      s += '<rect x="150" y="30" width="300" height="42" fill="#e8f1f4"/>';
      s += '<rect x="150" y="72" width="300" height="52" fill="#3d3d3d"/>';
      s += '<rect x="150" y="124" width="300" height="62" fill="#d9c08a"/>';
      s += '<rect x="150" y="186" width="300" height="40" fill="#b9b3a5"/>';
      s += '<rect x="150" y="226" width="300" height="19" fill="#7c8b91"/>';
      s += '<path d="M120 30 H150" stroke="#0d5c63" stroke-width="1"/><text x="36" y="34" font-size="11" fill="#6b7a83">' + T("الماء", "water") + "</text>";
      return s + "</svg>";
    }
  };

  function figureHtml(it) {
    var draw = FIG[it.dg] || FIG.trapezoid;
    var svg = draw();
    var marks = (it.tg || []).map(function (t, j) {
      return '<g><circle cx="' + t.x + '" cy="' + t.y + '" r="15" fill="#0d5c63"/>' +
        '<text x="' + t.x + '" y="' + (t.y + 5) + '" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">' + (j + 1) + "</text></g>";
    }).join("");
    return svg.replace("</svg>", '<defs><marker id="ah" markerWidth="7" markerHeight="7" refX="3.5" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7z" fill="#41535d"/></marker></defs>' + marks + "</svg>");
  }

  /* ------------------------------------------------------------ rendering */
  function inputVal(v) { return v === undefined || v === null ? "" : String(v); }

  function inlineBlanks(it) { return it.k === "fill" && Q(it).split(/_{3,}/).length > 1; }

  function promptHtml(it, i, picked) {
    var text = Q(it);
    if (it.k !== "fill") return esc(text);
    var parts = text.split(/_{3,}/);
    if (parts.length < 2) return esc(text);          /* no marker: the fields go below */
    var vals = picked || [], out = "";
    for (var j = 0; j < parts.length; j++) {
      out += esc(parts[j]);
      if (j < parts.length - 1) {
        out += '<input class="ex-blank" type="text" autocomplete="off" data-i="' + i + '" data-b="' + j +
          '" value="' + esc(inputVal(vals[j])) + '" aria-label="' + T("فراغ", "Blank") + " " + (j + 1) + '">';
      }
    }
    return out;
  }

  /* Option order is shuffled per attempt and per item: the bank stores most
     answers in the first position, so a fixed order let a learner pass by always
     picking the first option. Values stay the original indexes, so grading, saved
     drafts and the wrong-answer list are unaffected; only the display order moves.
     Deterministic from the attempt seed, so re-rendering inside one attempt keeps
     the order the learner is looking at. */
  function optionOrder(it) {
    var n = it.o ? it.o.length : 0, out = [], k;
    for (k = 0; k < n; k++) out.push(k);
    if (it.k !== "q" || n < 3) return out;            /* true/false keeps its order */
    /* الترتيب جاي من assets/js/opt-shuffle.js: واحد لكل المنصة، ومتوازن على
       كل مكان للإجابة الصح. الترتيب محسوب من الـid، فالرسم وإعادة الرسم
       واستعادة المسودة كلهم بيشوفوا نفس الترتيب. */
    if (S && S.optPlan && S.optPlan[it.i]) return S.optPlan[it.i].slice();
    if (window.OPT) return window.OPT.perm(n, window.OPT.hash(it.i));
    var str = String(S && S.seed) + "|" + it.i, h = 2166136261;
    for (k = 0; k < str.length; k++) { h ^= str.charCodeAt(k); h = Math.imul(h, 16777619); }
    for (k = n - 1; k > 0; k--) {
      h ^= h << 13; h ^= h >>> 17; h ^= h << 5;
      var j = Math.abs(h) % (k + 1), t = out[k];
      out[k] = out[j]; out[j] = t;
    }
    return out;
  }

  function innerHtml(it, i, picked) {
    var locked = S.mode === "practice" && S.checked && S.checked[it.i];
    var dis = locked ? " disabled" : "";

    if (it.k === "q" || it.k === "tf") {
      return '<ul class="opts ex-opts">' + optionOrder(it).map(function (oi) {
        var o = it.o[oi];
        var cls = picked === oi ? " sel" : "";
        if (locked) cls = oi === it.a ? " correct" : (picked === oi ? " wrong" : "");
        return '<li><label class="' + cls.trim() + '" data-oi="' + oi + '">' +
          '<input type="radio" name="q' + i + '" value="' + oi + '"' + (picked === oi ? " checked" : "") + dis + "><span>" + esc(o) + "</span></label></li>";
      }).join("") + "</ul>";
    }

    if (it.k === "num") {
      return '<div class="ex-num"><label class="ex-num-l"><input class="ex-num-in" type="text" inputmode="decimal" autocomplete="off" data-i="' + i +
        '" value="' + esc(inputVal(picked)) + '" aria-label="' + T("إجابتك", "Your answer") + '"' + dis + ">" +
        (it.u ? '<span class="ex-unit">' + esc(it.u) + "</span>" : "") + "</label>" +
        '<span class="ex-hint">' + T("اكتب الرقم فقط؛ الوحدة مكتوبة بجانب الحقل.", "Write the number only; the unit is beside the field.") + "</span></div>";
    }

    if (it.k === "fill") {
      if (inlineBlanks(it)) return "";                /* the fields sit inside the question itself */
      var vals = picked || [];
      return '<div class="ex-fill">' + it.bl.map(function (b, j) {
        return '<label class="ex-fill-row"><span>' + T("الفراغ", "Blank") + " " + (j + 1) + "</span>" +
          '<input class="ex-blank" type="text" autocomplete="off" data-i="' + i + '" data-b="' + j + '" value="' + esc(inputVal(vals[j])) + '"' + dis + ">" +
          (b.h ? '<em class="ex-hint">' + esc(b.h) + "</em>" : "") + "</label>";
      }).join("") + "</div>";
    }

    if (it.k === "match") {
      var ord = order(it.p.length, seedOf(it.i)), mv = picked || [];
      return '<div class="ex-match">' + it.p.map(function (pr, j) {
        return '<div class="ex-mrow"><span class="ex-ml">' + esc(pr[0]) + "</span>" +
          '<select class="ex-msel" data-i="' + i + '" data-m="' + j + '" aria-label="' + T("اختر المقابل", "Choose the match") + '"' + dis + ">" +
          '<option value="">' + T("اختر", "Choose") + "</option>" +
          ord.map(function (oi) { return '<option value="' + oi + '"' + (mv[j] === oi ? " selected" : "") + ">" + esc(it.p[oi][1]) + "</option>"; }).join("") +
          "</select></div>";
      }).join("") + "</div>";
    }

    if (it.k === "label") {
      var ord2 = order(it.tg.length, seedOf(it.i)), lv = picked || [];
      return '<div class="ex-fig">' + figureHtml(it) + "</div>" +
        '<div class="ex-labels">' + it.tg.map(function (t, j) {
          return '<div class="ex-lrow"><span class="ex-lnum">' + (j + 1) + "</span>" +
            '<select class="ex-lsel" data-i="' + i + '" data-l="' + j + '" aria-label="' + T("اختر التسمية", "Choose the label") + '"' + dis + ">" +
            '<option value="">' + T("اختر التسمية", "Choose the label") + "</option>" +
            ord2.map(function (oi) { return '<option value="' + oi + '"' + (lv[j] === oi ? " selected" : "") + ">" + esc(it.tg[oi].l) + "</option>"; }).join("") +
            "</select></div>";
        }).join("") + "</div>";
    }

    if (it.k === "case") {
      var cv = (picked && picked.parts) || [];
      return '<div class="ex-case">' + it.pt.map(function (pt, j) {
        var pv = cv[j] || {};
        /* A part with no expected value cannot be marked by a machine, so it
           takes a written box and goes to the review queue. */
        var written = pt.k === "rub" || pt.v === undefined || pt.v === null;
        var body = written
          ? '<textarea class="ex-rub" rows="5" data-i="' + i + '" data-p="' + j + '" placeholder="' + T("اكتب إجابتك", "Write your answer") + '"' + dis + ">" + esc(pv.text || "") + "</textarea>" +
            '<p class="ex-hint">' + T("هذا الجزء يُصحَّح يدويًا على المعايير.", "This part is marked by hand on the criteria.") + "</p>"
          : '<div class="ex-num"><input class="ex-num-in" type="text" inputmode="decimal" autocomplete="off" data-i="' + i + '" data-p="' + j +
            '" value="' + esc(inputVal(pv.v)) + '"' + dis + ">" + (pt.u ? '<span class="ex-unit">' + esc(pt.u) + "</span>" : "") + "</div>";
        return '<div class="ex-part"><h4 class="ex-part-h">' + T("الجزء", "Part") + " " + (j + 1) +
          ' <span class="ex-part-m">' + ltr(pt.mk) + " " + (App.lang === "ar" ? plur(Number(pt.mk), "درجة", "درجتان", "درجات", "درجة") : "marks") + "</span></h4>" +
          '<p class="ex-part-q">' + esc(pt.q) + "</p>" + body + "</div>";
      }).join("") + "</div>";
    }

    if (it.k === "rub") {
      return '<div class="ex-rubwrap"><textarea class="ex-rub" rows="7" data-i="' + i + '" placeholder="' +
        T("اكتب إجابتك هنا", "Write your answer here") + '"' + dis + ">" + esc((picked && picked.text) || "") + "</textarea>" +
        '<div class="ex-rubric"><h4>' + T("ما تُقيَّم عليه الإجابة", "What the answer is marked against") + "</h4><ul>" +
        it.rb.map(function (r) { return "<li>" + esc(r.ar) + ' <span class="ex-rm">' + ltr(r.m) + "</span></li>"; }).join("") + "</ul>" +
        '<p class="ex-hint">' + T("المقالة لا تُصحَّح آليًا: تبقى النتيجة معلّقة حتى تُراجع على المعايير.", "An essay is not marked automatically: the result stays pending until it is marked against the criteria.") + "</p></div></div>";
    }

    /* b / i: the chapter bank and interview items, self-marked after the reveal */
    return '<div class="ex-open"><button class="mini-btn" data-act="reveal" data-i="' + i + '">' +
      T("اعرض الإجابة النموذجية", "Show the model answer") + "</button>" +
      '<div class="ex-answer" hidden><div class="ex-answer-body">' + esc(A(it)) + "</div>" +
      (it.h ? '<p class="ex-hint-line"><b>' + T("ما يبحث عنه المصحح", "What the marker looks for") + ":</b> " + esc(it.h) + "</p>" : "") +
      '<div class="ex-self" data-i="' + i + '">' + T("قيّم إجابتك", "Mark yourself") + ": " +
      '<button class="mini-btn ok" data-self="1" data-i="' + i + '">' + T("أجبت صحيحًا", "I answered it") + "</button>" +
      '<button class="mini-btn no" data-self="0" data-i="' + i + '">' + T("أخطأت", "I missed it") + "</button>" +
      "</div></div></div>";
  }

  function feedbackHtml(it, i, picked) {
    if (S.mode !== "practice" || !S.checked || !S.checked[it.i]) return "";
    var m = markItem(it, picked);
    if (m.pending.length) {
      return '<div class="q-fb show"><b>' + T("بانتظار مراجعة يدوية", "Pending manual review") + ".</b> " + esc(X(it)) + "</div>";
    }
    var head = m.ok ? '<b>' + T("صحيح", "Correct") + ".</b> " : '<b>' + T("غير صحيح", "Not correct") + ".</b> ";
    var right = "";
    if (it.k === "num") right = T("الإجابة", "Answer") + ": " + ltr(it.v) + (it.u ? " " + esc(it.u) : "") + ". ";
    else if (it.k === "fill") right = T("المقبول", "Accepted") + ": " + it.bl.map(function (b) { return esc((b.accept || [])[0] || ""); }).join(" / ") + ". ";
    else if (it.k === "match") right = T("التوصيل الصحيح مبيّن أعلى السؤال.", "The correct pairing is shown above the question.");
    else if (it.k === "label") right = T("التسميات الصحيحة: ", "Correct labels: ") + it.tg.map(function (t) { return esc(t.l); }).join(" · ") + ". ";
    return '<div class="q-fb show ' + (m.ok ? "ok" : "no") + '">' + head + right + esc(X(it)) +
      ' <a href="' + topicHref(it.t) + '">' + T("الفصل", "Chapter") + ": " + esc(it.tt) + "</a></div>";
  }

  function questionHtml(it, i) {
    var picked = S.answers[it.i];
    var practice = S.mode === "practice";
    var selfMark = it.k !== "q" && it.k !== "tf" && it.k !== "num" && it.k !== "fill" && it.k !== "match" && it.k !== "label" && it.k !== "case" && it.k !== "rub";
    /* practice marks a chosen option the moment it is chosen: a drill that needs a
       second click per question is an exam with another name. Typed, matched and
       multi-part answers keep the check button. */
    var autoCheck = it.k === "q" || it.k === "tf";
    var checkable = practice && !selfMark && !autoCheck && !(S.checked && S.checked[it.i]);

    return '<article class="ex-q" id="exq' + i + '" data-i="' + i + '">' +
      '<div class="ex-q-head"><span class="q-num">' + (i + 1) + "</span>" +
      '<div><div class="ex-q-meta"><a href="' + topicHref(it.t) + '">' + esc(it.tt) + "</a>" +
      '<span class="ex-dot">·</span><span>' + esc(tagLabel(it.g)) + "</span>" +
      '<span class="ex-dot">·</span><span>' + esc(kindLabel(it)) + "</span></div>" +
      '<p class="q-text">' + promptHtml(it, i, picked) + "</p></div>" +
      '<button class="ex-flag" data-flag="' + i + '" aria-pressed="' + (S.flags[it.i] ? "true" : "false") + '" title="' +
      T("علّم للمراجعة", "Flag for review") + '">⚑</button></div>' +
      innerHtml(it, i, picked) +
      (checkable ? '<div class="ex-checkrow"><button class="btn sm" data-check="' + i + '">' +
        T("تحقق من إجابتي", "Check my answer") + "</button></div>" : "") +
      feedbackHtml(it, i, picked) + "</article>";
  }

  function paintRunner() {
    var main = document.getElementById("main");
    main.innerHTML = runnerHtml();
    if (S.deadline) startTimer();
  }

  function startTimer() {
    var el = document.getElementById("exTimer");
    if (!el) return;
    function tick() {
      var left = (S.deadline - Date.now()) / 1000;
      el.textContent = mmss(left);
      el.classList.toggle("low", left <= 60);
      if (left <= 0) { finish(true); }
    }
    tick();
    S.timer = window.setInterval(tick, 1000);
  }
  function stopTimer() { if (S && S.timer) { window.clearInterval(S.timer); S.timer = null; } }

  function paintCount() {
    var c = document.getElementById("exCount");
    if (c) c.textContent = T("أجبت", "Answered") + " " + ltr(answeredCount()) + " / " + ltr(S.items.length);
  }
  function paintNav() {
    var nav = document.getElementById("exNav");
    if (!nav) return;
    Array.prototype.forEach.call(nav.querySelectorAll("button"), function (b, i) {
      var it = S.items[i];
      b.className = "ex-n" + (S.answers[it.i] !== undefined ? " done" : "") + (S.flags[it.i] ? " flag" : "");
    });
  }

  /* A window.confirm blocks the whole page until someone clicks it, and a
     client that drives the page without handling dialogs simply hangs on it.
     The two questions below are drawn in the page instead. */
  function askInline(text, yesLabel, onYes) {
    var main = document.getElementById("main");
    if (!main) return;
    var host = document.getElementById("exAsk");
    if (!host) {
      host = document.createElement("div");
      host.id = "exAsk";
      host.className = "ex-ask";
      host.setAttribute("role", "alertdialog");
      main.insertBefore(host, main.firstChild);
    }
    host.innerHTML = "<p>" + esc(text) + "</p>" +
      '<div class="ex-ask-act"><button class="btn sm" data-ask="yes">' + esc(yesLabel) + "</button>" +
      '<button class="btn sm ghost" data-ask="no">' + T("رجوع", "Back") + "</button></div>";
    host.hidden = false;
    host.__onYes = onYes;
    var y = host.querySelector('[data-ask="yes"]');
    if (y && y.focus) y.focus();
  }

  function closeAsk() {
    var h = document.getElementById("exAsk");
    if (h) { h.hidden = true; h.__onYes = null; }
  }

  function askSubmit() {
    var left = S.items.length - answeredCount();
    if (!left) { finish(false); return; }
    var msg = App.lang === "ar"
      ? "باقي " + left + " " + plur(left, "سؤال واحد", "سؤالان", "أسئلة", "سؤالًا") + " بلا إجابة. تسلّم الآن؟"
      : "Still " + left + (left === 1 ? " question is" : " questions are") + " unanswered. Submit anyway?";
    askInline(msg, T("سلّم على أي حال", "Submit anyway"), function () { finish(false); });
  }

  /* -------------------------------------------------------------- marking */
  /* -------------------------------------------------------------- marking */
  /* One marker for every kind. Auto-marked kinds return their own score; a
     rubric item (or a rubric part of a case) returns a pending entry instead,
     carrying the text and the criteria so the review queue can mark it later. */
  function markItem(it, v) {
    var w = weightOf(it);
    var m = { w: w, autoW: 0, won: 0, ok: false, pending: [], detail: [] };

    if (it.k === "q" || it.k === "tf") {
      m.autoW = w;
      m.ok = v === it.a;
      m.won = m.ok ? w : 0;
    } else if (it.k === "num") {
      m.autoW = w;
      var g = num(v);
      m.ok = isNum(g) && Math.abs(parseFloat(g) - it.v) <= (it.tol || 0) + 1e-9;
      m.won = m.ok ? w : 0;
      m.detail = [{ ok: m.ok, given: g, right: it.v }];
    } else if (it.k === "fill") {
      m.autoW = w;
      var fv = v || [], per = w / it.bl.length;
      it.bl.forEach(function (b, j) {
        var given = String(fv[j] == null ? "" : fv[j]);
        var ok = given.trim() !== "" && (b.accept || []).some(function (a) { return norm(a) === norm(given); });
        if (ok) m.won += per;
        m.detail.push({ ok: ok, given: given, right: (b.accept || [])[0] || "" });
      });
      m.ok = m.detail.every(function (d) { return d.ok; });
    } else if (it.k === "match") {
      m.autoW = w;
      var mv = v || [], perm = w / it.p.length;
      it.p.forEach(function (pr, j) {
        var ok = mv[j] === j;              /* the right list is shown shuffled; the index is the identity */
        if (ok) m.won += perm;
        m.detail.push({ ok: ok, given: mv[j], right: j });
      });
      m.ok = m.detail.every(function (d) { return d.ok; });
    } else if (it.k === "label") {
      m.autoW = w;
      var lv = v || [], perl = w / it.tg.length;
      it.tg.forEach(function (t, j) {
        var ok = lv[j] === j;
        if (ok) m.won += perl;
        m.detail.push({ ok: ok, given: lv[j], right: j });
      });
      m.ok = m.detail.every(function (d) { return d.ok; });
    } else if (it.k === "rub") {
      m.pending.push({ key: it.i, prompt: Q(it), text: (v && v.text) || "", rubric: it.rb, marks: w });
    } else if (it.k === "case") {
      var cv = (v && v.parts) || [];
      it.pt.forEach(function (pt, j) {
        var pv = cv[j] || {};
        if (pt.k === "rub") {
          m.pending.push({ key: it.i + "#" + j, prompt: pt.q, text: pv.text || "", rubric: pt.rb, marks: pt.mk });
        } else if (pt.v === undefined || pt.v === null) {
          /* No expected value, so no machine can mark it. It joins the review
             queue with its marks instead of being scored wrong. */
          m.pending.push({
            key: it.i + "#" + j, prompt: pt.q, text: pv.text || "",
            rubric: [{ ar: "إجابة صحيحة ومكتملة لهذا الجزء", en: "A correct and complete answer to this part", m: pt.mk }],
            marks: pt.mk
          });
        } else {
          m.autoW += pt.mk;
          var pg = num(pv.v);
          var ok2 = isNum(pg) && Math.abs(parseFloat(pg) - pt.v) <= (pt.tol || 0) + 1e-9;
          if (ok2) m.won += pt.mk;
          m.detail.push({ part: j, ok: ok2, given: pg, right: pt.v });
        }
      });
      m.ok = !m.pending.length && m.detail.every(function (d) { return d.ok; });
    } else {
      /* b / i: تقييم ذاتي بعد كشف الإجابة النموذجية. بيتسجل، ومش بيدخل
         نسبة الاختيار: الطالب مش بيصحح لنفسه درجة نجاح. */
      m.self = true;
      m.w = 1;
      m.autoW = 0;
      m.ok = v === "ok";
      m.won = m.ok ? 1 : 0;
    }
    m.won = Math.round(m.won * 100) / 100;
    m.autoW = Math.round(m.autoW * 100) / 100;
    return m;
  }

  function grade() {
    var rows = [], won = 0, autoW = 0, selfWon = 0, selfW = 0, pending = [], byTag = {}, byTopic = {};
    S.items.forEach(function (it) {
      var v = S.answers[it.i];
      var m = markItem(it, v);
      rows.push({
        item: it, picked: v, ok: m.ok, answered: answered(it, v),
        weight: m.w, won: m.won, autoW: m.autoW, detail: m.detail, pending: m.pending.length > 0,
        self: !!m.self
      });
      if (m.pending.length) pending = pending.concat(m.pending);
      if (m.self) { selfWon += m.won; selfW += m.w; }
      else { won += m.won; autoW += m.autoW; }

      /* A pending part is never counted as a weakness: it has not been marked
         yet, so the analysis covers the auto-marked part only. */
      if (m.autoW > 0) {
        var tg = it.g || "concept";
        byTag[tg] = byTag[tg] || { total: 0, wrong: 0 };
        byTag[tg].total++;
        if (m.won < m.autoW) byTag[tg].wrong++;
        byTopic[it.t] = byTopic[it.t] || { total: 0, wrong: 0, title: it.tt };
        byTopic[it.t].total++;
        if (m.won < m.autoW) byTopic[it.t].wrong++;
      }
    });

    var pct = autoW ? Math.round((won / autoW) * 100) : 0;
    var pendingMarks = pending.reduce(function (s, p) { return s + p.marks; }, 0);
    return {
      exam: S.spec.id, title: S.spec.title, kind: S.spec.kind,
      at: Date.now(), ms: Date.now() - S.startedAt,
      score: Math.round(won * 100) / 100, total: Math.round(autoW * 100) / 100, pct: pct,
      passed: (pending.length || !autoW) ? null : pct >= PASS,
      state: pending.length ? "pending" : (autoW ? "done" : "self"),
      mode: S.mode,
      rows: rows, byTag: byTag, byTopic: byTopic,
      pending: pending, pendingMarks: Math.round(pendingMarks * 100) / 100,
      autoWon: Math.round(won * 100) / 100, autoW: Math.round(autoW * 100) / 100,
      selfWon: Math.round(selfWon * 100) / 100, selfW: selfW,
      cov: S.spec.cov || null,
      essayN: rows.filter(function (r) { return r.self; }).length,
      wrongIds: rows.filter(function (r) { return !r.ok && !r.pending && !r.self; }).map(function (r) { return r.item.i; })
    };
  }

  function recordAttempt(res) {
    var rec = {
      id: "at" + res.at.toString(36) + Math.floor(Math.random() * 1000).toString(36),
      exam: res.exam, title: res.title, at: res.at, ms: res.ms,
      score: res.score, total: res.total, pct: res.pct, passed: res.passed,
      mode: res.mode, wrongIds: res.wrongIds,
      state: res.state, pending: res.pending, pendingMarks: res.pendingMarks,
      autoWon: res.autoWon, autoW: res.autoW
    };
    store.attempts.unshift(rec);
    saveStore();
    sdel(draftKey(res.exam));
    return rec;
  }

  function finish(auto) {
    if (!S || S.finished) return;
    S.finished = true;
    stopTimer();
    var res = grade();
    LAST = res;
    if (S.mode !== "practice") res.recId = recordAttempt(res).id;
    var main = document.getElementById("main");
    main.innerHTML = resultHtml(res, auto);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function bars(obj, label) {
    var keys = Object.keys(obj).filter(function (k) { return obj[k].total > 0; });
    keys.sort(function (a, b) { return obj[b].wrong - obj[a].wrong; });
    if (!keys.length) return "";
    return '<div class="ex-bars">' + keys.slice(0, 8).map(function (k) {
      var v = obj[k];
      var pctWrong = Math.round((v.wrong / v.total) * 100);
      return '<div class="ex-bar-row"><span class="ex-bar-label">' + esc(label === "tag" ? tagLabel(k) : (v.title || topicTitle(k))) + "</span>" +
        '<span class="ex-bar-track"><i style="width:' + pctWrong + '%"></i></span>' +
        '<span class="ex-bar-val">' + ltr(v.wrong + " / " + v.total) + "</span></div>";
    }).join("") + "</div>";
  }

  function resultHtml(res, auto) {
    var best = bestOf(res.exam);
    var weakTopics = Object.keys(res.byTopic)
      .filter(function (k) { return res.byTopic[k].wrong > 0; })
      .sort(function (a, b) { return res.byTopic[b].wrong - res.byTopic[a].wrong; });

    var head = '<div class="ex-run-head"><div class="wrap"><h1>' + esc(App.L(res.title)) + "</h1>" +
      '<p class="ex-run-sub">' + T("النتيجة والتحليل", "Result and analysis") + "</p></div></div>";

    var scoreCard = '<section class="section tight"><div class="wrap"><div class="ex-result-card">' +
      '<div class="ex-score-big"><span class="ex-pct">' + (res.autoW ? ltr(res.pct) + "%" : "—") + "</span>" +
      '<span class="ex-frac">' + (res.autoW ? ltr(res.score + " / " + res.total) : T("ورقة مقالية", "written paper")) + "</span></div>" +
      '<div class="ex-result-side">' +
      (res.state === "pending"
        ? '<span class="ex-verdict pending">' + T("بانتظار المراجعة اليدوية", "Pending manual review") + "</span>"
        : res.state === "self"
          ? '<span class="ex-verdict pending">' + T("تقييم ذاتي", "Self-marked") + "</span>"
          : '<span class="ex-verdict ' + (res.passed ? "pass" : "fail") + '">' +
            (res.passed ? T("ناجح", "Passed") : T("لم تصل إلى ٧٠٪", "Below 70%")) + "</span>") +
      "<p>" + T("الوقت المستغرق", "Time taken") + ": <b>" + ltr(mmss(res.ms / 1000)) + "</b>" +
      (best ? " · " + T("أفضل نتيجة", "Best") + ": <b>" + ltr(best.pct + "%") + "</b>" : "") +
      (auto ? " · " + T("سُلّم تلقائيًا لانتهاء الوقت", "submitted automatically when time ran out") : "") + "</p>" +
      (res.state === "pending"
        ? '<p class="ex-pending-note"><b>' + T("النتيجة معلّقة حتى المراجعة اليدوية.", "The result is pending manual review.") + "</b> " +
          T("النسبة أعلاه من الجزء المصحح آليًا فقط", "The percentage above covers the auto-marked part only") +
          " (" + ltr(res.autoWon + " / " + res.autoW) + "). " +
          T("ما زال", "Still") + " " + ltr(res.pendingMarks) + " " + (App.lang === "ar"
            ? plur(res.pendingMarks, "درجة بانتظار التصحيح على المعايير.", "درجتان بانتظار التصحيح على المعايير.", "درجات بانتظار التصحيح على المعايير.", "درجة بانتظار التصحيح على المعايير.")
            : T("marks await marking against the criteria.", "marks await marking against the criteria.")) + "</p>"
        : "") +
      (res.selfW
        ? '<p class="ex-self-note"><b>' + T("الجزء المقالي", "Written part") + ":</b> " + ltr(res.selfWon + " / " + res.selfW) +
          " · " + T("تقييم ذاتي، مش داخل النسبة.", "self-marked, not part of the percentage.") + "</p>"
        : "") +
      '<p class="ex-hint">' + T("محفوظ على هذا الجهاز فقط. سجّل الشاشة أو اطبع الصفحة إن أردت الاحتفاظ بها.", "Stored on this device only. Screenshot or print this page if you want to keep it.") + "</p>" +
      "</div></div>" +

      (weakTopics.length
        ? '<div class="ex-analyse"><h2>' + T("أين أخطأت", "Where you lost marks") + "</h2>" +
          bars(res.byTopic, "topic") +
          '<div class="ex-weak-list">' + weakTopics.slice(0, 8).map(function (k) {
            return '<a class="ex-weak" href="' + topicHref(k) + '"><span>' + esc(topicTitle(k)) + "</span>" +
              '<span class="ex-weak-n">' + ltr(res.byTopic[k].wrong + " / " + res.byTopic[k].total) + "</span></a>";
          }).join("") + "</div>" +
          "<p>" + T("هذه هي الفصول التي تحتاج إعادتها قبل المحاولة التالية.", "These are the chapters to revisit before the next attempt.") + "</p>" +
          '<h2 style="margin-top:26px">' + T("حسب نوع السؤال", "By question type") + "</h2>" + bars(res.byTag, "tag") + "</div>"
        : '<div class="ex-analyse ex-allright"><h2>' + (res.state === "pending" ? T("لا أخطاء في الجزء المصحح آليًا", "No mistakes in the auto-marked part") : T("لا أخطاء", "No mistakes")) + "</h2><p>" +
          T("كل سؤال صحيح. ارفع الصعوبة: امتحان مسار أو الامتحان الشامل.", "Every answer was right. Raise the bar: a track exam or the full mock.") + "</p></div>") +
      "</div></section>";

    var actions = '<section class="section tight"><div class="wrap"><div class="ex-actions">' +
      '<button class="btn" data-act="again">' + T("أعد الامتحان", "Retake the exam") + "</button>" +
      (res.wrongIds.length ? '<button class="btn ghost" data-act="wrong">' +
        T("تدرّب على أخطائي", "Practise my mistakes") + "</button>" : "") +
      (res.state === "pending" && res.recId
        ? '<button class="btn" data-review="' + esc(res.recId) + '">' + T("صحّح الأجزاء المكتوبة", "Mark the written parts") + "</button>"
        : "") +
      '<a class="btn ghost" href="exams.html">' + T("كل الامتحانات", "All exams") + "</a>" +
      '<a class="btn ghost" href="board.html">' + T("لوحة التقدم", "Progress board") + "</a>" +
      "</div></div></section>";

    var review = '<section class="section tight"><div class="wrap"><h2>' + T("مراجعة الأسئلة", "Question review") + "</h2>" +
      '<div class="ex-review">' + res.rows.map(function (r, i) {
        var it = r.item;
        var mark = r.pending ? "⋯" : (r.ok ? "✓" : "✕");
        var cls = r.pending ? " pend" : (r.ok ? " ok" : " no");
        return '<details class="ex-rv' + cls + '"' + (r.ok || r.pending ? "" : " open") + ">" +
          '<summary><span class="q-num">' + (i + 1) + "</span>" +
          '<span class="ex-rv-q">' + esc(Q(it)) + "</span>" +
          '<span class="ex-rv-mark">' + mark + "</span></summary>" +
          '<div class="ex-rv-body">' + rvLines(it, r) +
          '<p class="ex-rv-src"><a href="' + topicHref(it.t) + '">' + T("الفصل", "Chapter") + ": " + esc(it.tt) + "</a></p>" +
          "</div></details>";
      }).join("") + "</div></div></section>";

    /* الورقة اللي الفصل بتاعها مالوش أسئلة نظيفة كفاية بتقول الحقيقة في الآخر،
       بدل ما تتملى بأسئلة فهرس تدي إحساس بتغطية مش موجودة. */
    var covNote = "";
    if (res.cov && res.cov.short) {
      covNote = '<section class="section tight"><div class="wrap"><div class="ex-cov">' +
        "<b>" + T("تغطية ناقصة.", "Coverage is short.") + "</b> " +
        T("هذا الفصل فيه", "This chapter has") + " " + ltr(res.cov.clean) + " " +
        T("سؤال اختيار نظيف من", "clean multiple-choice questions out of") + " " + ltr(res.cov.total) + ". " +
        T("الباقي أسئلة فهرس بتسأل الشكل مطبوع فين أو أي عبارة تجدها في فصل، وهي مش بتختبر فهم، فمش بنسحبها في الامتحان. الجزء المقالي هو اللي بيكمّل.",
          "The rest are index questions asking where a figure is printed or which wording appears in a chapter; they do not test understanding, so they are not drawn. The written part is what fills the gap.") +
        "</div></div></section>";
    }

    return head + scoreCard + covNote + actions + review;
  }

  /* ------------------------------------------------------------ catalogue */
  function fmtDate(ts) {
    var d = new Date(ts);
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }

  function levelPassed(lid) {
    try {
      var st = JSON.parse(window.localStorage.getItem("rafid.levels.v1") || "{}");
      return !!(st && st[lid] && st[lid].passed);
    } catch (e) { return false; }
  }

  function examCard(spec) {
    var best = bestOf(spec.id);
    var list = attemptsOf(spec.id);
    var last = list[0];
    return '<article class="ex-card" data-exam="' + esc(spec.id) + '">' +
      '<div class="ex-card-main"><h3>' + esc(App.L(spec.title)) + "</h3>" +
      '<p class="ex-card-sub">' + esc(App.L(spec.sub)) + "</p>" +
      '<div class="ex-card-meta">' +
      (best ? '<span class="mini-chip go">' + T("أفضل", "Best") + ": " + ltr(best.pct + "%") + "</span>"
        : '<span class="mini-chip">' + T("لم تجرّبه", "not tried") + "</span>") +
      (list.length ? '<span class="mini-chip">' + T("محاولات", "attempts") + ": " + ltr(list.length) + "</span>" : "") +
      (last ? '<span class="mini-chip">' + T("آخر محاولة", "last") + ": " + ltr(fmtDate(last.at)) + "</span>" : "") +
      (spec.kind === "level" && levelPassed(spec.key)
        ? '<span class="mini-chip go">' + T("المستوى ناجح", "level passed") + "</span>" : "") +
      ((spec.n || 0) + (spec.essay || 0) === 0
        ? '<span class="mini-chip warn">' + T("مفيش سؤال يصلح للامتحان", "no usable question") + "</span>"
        : spec.cov && spec.cov.short
          ? '<span class="mini-chip warn">' + T("تغطية ناقصة", "short coverage") + ": " + ltr(spec.cov.clean) +
            T(" سؤال نظيف", " clean") + (spec.essay ? " + " + ltr(spec.essay) + T(" مقالي", " written") : "") + "</span>" : "") +
      "</div></div>" +
      '<div class="ex-card-act">' +
      ((spec.n || 0) + (spec.essay || 0) === 0
        ? '<a class="btn sm ghost" href="' + topicHref(spec.key) + '">' + T("اقرأ الفصل", "Read the chapter") + "</a>"
        : '<button class="btn sm" data-start="' + esc(spec.id) + '">' + T("ابدأ", "Start") + "</button>") +
      "</div></article>";
  }

  function catalogueHtml() {
    var all = specs();
    var mock = all.filter(function (s) { return s.kind === "mock"; });
    var levels = all.filter(function (s) { return s.kind === "level"; });
    var tracks = all.filter(function (s) { return s.kind === "track"; });
    var chapters = all.filter(function (s) { return s.kind === "chapter"; });
    var mcq = cleanPool().length;
    var chaptersWith = chapters.filter(function (s) { return (s.n || 0) + (s.essay || 0) > 0; }).length;
    var chaptersWithout = chapters.length - chaptersWith;

    var head = '<div class="page-head"><div class="wrap"><h1>' + T("الامتحانات", "Exams") + "</h1>" +
      '<p class="lede">' + T(
        "امتحانات على الفصول والمسارات والمستويات، وتصحيح آلي، وتحليل يقول لك أي فصل تعيده. النجاح من ٧٠٪.",
        "Exams on chapters, tracks and levels, marked automatically, with an analysis that names the chapter to revisit. 70% to pass."
      ) + "</p>" +
      '<p class="local-note">' + T(
        "وضع محلي: النتائج وسجل المحاولات محفوظة في هذا المتصفح فقط، بلا حساب ولا خادم.",
        "Local mode: results and attempt history live in this browser only. No account, no server."
      ) + "</p>" +
      '<p class="local-note">' + T(
        "الأسئلة اللي بتسأل «الشكل مطبوع في أي فصل» أو «أي عبارة تجدها في فصل» مش بتدخل الامتحان: بتتحل بالبحث في الفهرس، مش بفهم. الفصل اللي أسئلته النظيفة أقل من اثنين بيقول إن تغطيته ناقصة بدل ما تتملى.",
        "Questions that ask where a figure is printed or which wording appears in a chapter are not drawn in exams: they are answered by searching the index, not by understanding. A chapter with fewer than two clean questions says its coverage is short instead of being padded."
      ) + "</p></div></div>";

    var stats = '<div class="wrap"><div class="ex-stats">' +
      '<div class="ex-stat"><b>' + ltr(App.fmt(mcq)) + "</b><span>" + T("سؤالًا نظيفًا في بنك الامتحانات", "clean questions in the exam bank") + "</span></div>" +
      '<div class="ex-stat"><b>' + ltr(App.fmt(chaptersWith)) + "</b><span>" + T("فصل عليه امتحان", "chapters with an exam") + "</span></div>" +
      '<div class="ex-stat"><b>' + ltr(App.fmt(chaptersWithout)) + "</b><span>" + T("فصل مفيش له ورقة تصلح", "chapters with no usable paper") + "</span></div>" +
      '<div class="ex-stat"><b>' + ltr(App.fmt(store.attempts.length)) + "</b><span>" + T("محاولة مسجّلة على هذا الجهاز", "attempts on this device") + "</span></div>" +
      "</div></div>";

    /* the audit line: what the bank actually holds, measured here, with the
       rule and the date, so nobody has to take the number on trust */
    var meta = window.TOPIC_STATUS_META || {};
    var audit = '<div class="wrap"><div class="panel sand" id="bankAudit" style="margin:16px 0 0">' +
      "<h3>" + T("تدقيق البنك", "Bank audit") + "</h3>" +
      "<p>" + T("البنك: " + ltr(App.fmt(I.items.length)) + " سؤال، النظيف " + ltr(App.fmt(mcq)) +
        "، والفصول اللي عليها ورقة " + ltr(App.fmt(chaptersWith)) + " من " + ltr(App.fmt(chapters.length)) + ".",
        "Bank: " + ltr(App.fmt(I.items.length)) + " questions, " + ltr(App.fmt(mcq)) + " clean, " +
        ltr(App.fmt(chaptersWith)) + " of " + ltr(App.fmt(chapters.length)) + " chapters with a paper.") + "</p>" +
      "<p>" + T("البنك ده هو البركة الأصلية. جنبه بنك تاني مولّد من نص الفصول، جوابه حرفيًا من الكتاب: " +
        ltr(App.fmt((window.TEXT_QUESTIONS && window.TEXT_QUESTIONS.meta && window.TEXT_QUESTIONS.meta.count) || 0)) +
        " سؤال من " + ltr(App.fmt((window.TEXT_QUESTIONS && window.TEXT_QUESTIONS.meta && window.TEXT_QUESTIONS.meta.chapters) || 0)) +
        " فصل، ومش مدموج فيه.",
        "That is the original pool. Beside it sits a bank generated from the chapters' own text, every answer literal: " +
        ltr(App.fmt((window.TEXT_QUESTIONS && window.TEXT_QUESTIONS.meta && window.TEXT_QUESTIONS.meta.count) || 0)) +
        " questions from " + ltr(App.fmt((window.TEXT_QUESTIONS && window.TEXT_QUESTIONS.meta && window.TEXT_QUESTIONS.meta.chapters) || 0)) +
        " chapters, not merged into it.") + "</p>" +
      "<p>" + T("منهم " + ltr(App.fmt(meta.draft || 0)) + " فصل لسه بلا نص: معلَّم «قيد الإعداد»، ومش في المسارات ولا في سحب الامتحان ولا في البحث.",
        ltr(App.fmt(meta.draft || 0)) + " of the chapters carry no prose yet: marked in preparation, and out of the tracks, the exam draw and search.") + "</p>" +
      "<p>" + T("من " + ltr(App.fmt(meta.total || 0)) + " فصل: " + ltr(App.fmt(meta.draft || 0)) + " قيد الإعداد. " +
        "ومن الـ" + ltr(App.fmt(meta.ready || 0)) + " الباقيين، " + ltr(App.fmt(meta.prose || 0)) + " فيهم شرح مكتوب بفقرات، و" +
        ltr(App.fmt(meta.boxedOnly || 0)) + " فيهم صندوق تعريف بس.",
        "Of " + ltr(App.fmt(meta.total || 0)) + " chapters: " + ltr(App.fmt(meta.draft || 0)) + " are in preparation. " +
        "Of the remaining " + ltr(App.fmt(meta.ready || 0)) + ", " + ltr(App.fmt(meta.prose || 0)) + " carry written prose and " +
        ltr(App.fmt(meta.boxedOnly || 0)) + " carry a definition box only.") + "</p>" +
      '<p class="src-stamp">' + T("الأرقام دي محسوبة في المتصفح من بيانات المنصة نفسها يوم " + ltr(meta.built_at || "") +
        "، مش تقديرًا. القاعدة: السؤال اللي بيسأل عن مكان الشكل أو نص عبارة، أو اللي جوابه موجود في نص السؤال، مش بيدخل الامتحان.",
        "These numbers are computed in the browser from the site's own data on " + ltr(meta.built_at || "") +
        ", not estimated. Rule: a question about where a figure is printed or which wording appears, or one whose answer sits in its own stem, is not drawn.") + "</p></div></div>";

    var hist = "";
    if (store.attempts.length) {
      hist = '<section class="section tight"><div class="wrap"><h2>' + T("سجل المحاولات", "Attempt history") + "</h2>" +
        '<div class="ex-table-wrap"><table class="ex-table"><thead><tr><th>' + T("الامتحان", "Exam") + "</th><th>" +
        T("التاريخ", "Date") + "</th><th>" + T("النتيجة", "Score") + "</th><th>" + T("الوقت", "Time") + "</th><th></th></tr></thead><tbody>" +
        store.attempts.slice(0, 12).map(function (a) {
          return "<tr><td>" + esc(App.L(a.title)) + "</td><td>" + ltr(fmtDate(a.at)) + "</td><td>" +
            ltr(a.pct + "%") + " " + (a.state === "pending"
              ? '<span class="ex-mini pend">' + T("بانتظار المراجعة", "pending review") + "</span>"
              : '<span class="ex-mini ' + (a.passed ? "pass" : "fail") + '">' + (a.passed ? T("ناجح", "pass") : T("راسب", "fail")) + "</span>") + "</td><td>" + ltr(mmss(a.ms / 1000)) + "</td><td>" +
            '<button class="mini-btn" data-retry="' + esc(a.exam) + '">' + T("أعد", "retry") + "</button></td></tr>";
        }).join("") + "</tbody></table></div>" +
        '<button class="mini-btn" id="exClear">' + T("امسح السجل على هذا الجهاز", "Clear this device's history") + "</button>" +
        "</div></section>";
    }

    var mockSec = queueHtml() + '<section class="section tight"><div class="wrap"><h2>' + T("الامتحان الشامل", "Full mock") + "</h2>" +
      '<div class="ex-grid">' + mock.map(examCard).join("") + "</div></div></section>";

    var levelSec = levels.length ? '<section class="section tight"><div class="wrap"><h2>' + T("امتحانات المستويات", "Level exams") + "</h2>" +
      "<p>" + T("على فصول المستوى نفسه، من بيانات المستويات على الموقع.", "Drawn from the chapters of that level.") + "</p>" +
      '<p class="ex-hint">' + T(
        "هذه امتحانات تدريب على فصول المستوى. فتح المستوى نفسه يظل على صفحة المسار، وشرطه ٧٠٪.",
        "These are practice exams on the level's chapters. Unlocking a level stays on the track page, at 70%."
      ) + "</p>" +
      '<div class="ex-grid">' + levels.map(examCard).join("") + "</div></div></section>" : "";

    var trackSec = tracks.length ? '<section class="section tight"><div class="wrap"><h2>' + T("امتحانات المسارات", "Track exams") + "</h2>" +
      '<div class="ex-grid">' + tracks.map(examCard).join("") + "</div></div></section>" : "";

    var chapterSec = '<section class="section tight"><div class="wrap"><h2>' + T("امتحانات الفصول", "Chapter exams") + "</h2>" +
      '<p>' + T("كل فصل وامتحانه: أسئلة الفصل كلها، والشرح مع كل سؤال بعد التسليم.", "Every chapter and its exam: all of that chapter's questions, each with its explanation after submitting.") + "</p>" +
      '<div class="ex-filterbar">' +
      '<input class="ex-search" id="exSearch" type="search" placeholder="' + T("ابحث باسم الفصل", "Search chapter") + '" aria-label="' + T("ابحث باسم الفصل", "Search chapter") + '">' +
      '<div class="filters" id="exTracks">' +
      ['<button class="filter on" data-track="">' + T("كل المسارات", "All tracks") + "</button>"].concat(
        Object.keys(I.items.reduce(function (m, it) { if (it.tr) m[it.tr] = 1; return m; }, {})).sort().map(function (k) {
          return '<button class="filter" data-track="' + esc(k) + '">' + esc(trackTitle(k)) + "</button>";
        })
      ).join("") + "</div></div>" +
      '<div class="ex-grid ex-grid-tight" id="exChapters">' + chapters.map(examCard).join("") + "</div>" +
      '<p class="ex-hint" id="exEmpty" hidden>' + T("لا فصل بهذا الاسم.", "No chapter by that name.") + "</p>" +
      "</div></section>";

    return head + stats + audit + hist + mockSec + levelSec + trackSec + chapterSec;
  }

  /* ------------------------------------------------------------- binding */
  /* One set of listeners for the whole page: the runner, the result and the
     catalogue all live in the same document, so binding per render would stack
     handlers on every practice answer. */
  var LAST = null;

  function filterChapters() {
    var search = document.getElementById("exSearch");
    var q = norm(search ? search.value : "");
    var onBtn = document.querySelector("#exTracks .filter.on");
    var tr = onBtn ? onBtn.getAttribute("data-track") : "";
    var shown = 0;
    Array.prototype.forEach.call(document.querySelectorAll("#exChapters .ex-card"), function (card) {
      var id = card.getAttribute("data-exam").replace(/^ch:/, "");
      var okTrack = !tr || chapterTrack[id] === tr;
      var okText = !q || norm(card.textContent).indexOf(q) !== -1;
      card.hidden = !(okTrack && okText);
      if (!card.hidden) shown++;
    });
    var empty = document.getElementById("exEmpty");
    if (empty) empty.hidden = shown > 0;
  }

  var chapterTrack = {};
  I.items.forEach(function (it) { chapterTrack[it.t] = it.tr; });

  function answerRadio(input) {
    var card = input.closest(".ex-q");
    if (!card || !S) return;
    var i = parseInt(card.getAttribute("data-i"), 10);
    var it = S.items[i];
    S.answers[it.i] = parseInt(input.value, 10);
    Array.prototype.forEach.call(card.querySelectorAll(".ex-opts label"), function (l) { l.classList.remove("sel"); });
    input.closest("label").classList.add("sel");
    paintCount(); paintNav(); saveDraft();
    /* Practice: a chosen option is marked at once, so the card is rebuilt with its
       feedback in the same gesture. An exam is left alone: the radio already shows
       the choice and the class marks the row, so a selection costs three cheap writes. */
    if (S.mode === "practice" && (it.k === "q" || it.k === "tf") && !(S.checked && S.checked[it.i])) {
      S.checked[it.i] = 1;
      card.outerHTML = questionHtml(it, i);
    }
  }

  /* One place where a typed answer or a chosen pair lands in the session, so a
     draft restore, the answered count and the question map stay in step. */
  function sessionItem(el) {
    var card = el.closest(".ex-q");
    if (!card || !S) return null;
    var i = parseInt(card.getAttribute("data-i"), 10);
    return { i: i, it: S.items[i] };
  }

  function bindText(el) {
    var h = sessionItem(el);
    if (!h || !h.it) return;
    var it = h.it, pi = el.getAttribute("data-p");

    if (el.classList.contains("ex-num-in")) {
      if (it.k === "case") {
        var cv = S.answers[it.i] || { parts: [] };
        if (!cv.parts) cv.parts = [];
        var pj = parseInt(pi, 10);
        cv.parts[pj] = cv.parts[pj] || {};
        cv.parts[pj].v = el.value;
        S.answers[it.i] = cv;
      } else {
        S.answers[it.i] = el.value;
      }
    } else if (el.classList.contains("ex-blank")) {
      var arr = S.answers[it.i] || [];
      arr[parseInt(el.getAttribute("data-b"), 10)] = el.value;
      S.answers[it.i] = arr;
    } else if (el.classList.contains("ex-rub")) {
      if (it.k === "case") {
        var cv2 = S.answers[it.i] || { parts: [] };
        if (!cv2.parts) cv2.parts = [];
        var pj2 = parseInt(pi, 10);
        cv2.parts[pj2] = cv2.parts[pj2] || {};
        cv2.parts[pj2].text = el.value;
        S.answers[it.i] = cv2;
      } else {
        S.answers[it.i] = { text: el.value };
      }
    } else return;

    paintCount(); paintNav(); saveDraft();
  }

  function bindSelect(el) {
    var h = sessionItem(el);
    if (!h || !h.it) return;
    var it = h.it;
    var key = el.classList.contains("ex-msel") ? "data-m" : "data-l";
    var j = parseInt(el.getAttribute(key), 10);
    var arr = S.answers[it.i] || [];
    arr[j] = el.value === "" ? undefined : parseInt(el.value, 10);
    S.answers[it.i] = arr;
    paintCount(); paintNav(); saveDraft();
  }

  function findBankItem(id) {
    var list = bankItems();
    for (var i = 0; i < list.length; i++) if (list[i].i === id) return list[i];
    return null;
  }

  document.addEventListener("change", function (e) {
    if (!e.target) return;
    if (e.target.type === "radio" && e.target.closest(".ex-q")) { answerRadio(e.target); return; }
    if (e.target.closest(".ex-q") && (e.target.classList.contains("ex-msel") || e.target.classList.contains("ex-lsel"))) {
      bindSelect(e.target);
    }
  });

  document.addEventListener("input", function (e) {
    if (!e.target) return;
    if (e.target.id === "exSearch") { filterChapters(); return; }
    if (e.target.closest(".ex-q")) bindText(e.target);
  });

  document.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;

    /* catalogue */
    if (b.id === "exClear") {
      askInline(T("امسح كل سجل المحاولات على هذا الجهاز؟", "Clear every attempt recorded on this device?"),
        T("امسح السجل", "Clear the history"), function () {
          store.attempts = [];
          saveStore();
          document.getElementById("main").innerHTML = catalogueHtml();
        });
      return;
    }
    if (b.hasAttribute("data-start") || b.hasAttribute("data-retry")) {
      var spec = specById(b.getAttribute("data-start") || b.getAttribute("data-retry"));
      if (spec) startExam(spec, {});
      return;
    }
    if (b.classList.contains("filter") && b.hasAttribute("data-track")) {
      Array.prototype.forEach.call(document.querySelectorAll("#exTracks .filter"), function (f) { f.classList.remove("on"); });
      b.classList.add("on");
      filterChapters();
      return;
    }

    /* runner */
    if (b.id === "exSubmit" || b.id === "exSubmit2") { askSubmit(); return; }
    if (b.hasAttribute("data-check")) {
      var ci = parseInt(b.getAttribute("data-check"), 10);
      var cit = S.items[ci];
      if (cit) {
        S.checked[cit.i] = 1;
        var ccard = document.getElementById("exq" + ci);
        if (ccard) ccard.outerHTML = questionHtml(cit, ci);
      }
      return;
    }
    if (b.hasAttribute("data-ask")) {
      var host = document.getElementById("exAsk");
      var yes = b.getAttribute("data-ask") === "yes";
      var run = host && host.__onYes;
      closeAsk();
      if (yes && typeof run === "function") run();
      return;
    }
    if (b.hasAttribute("data-review")) {
      document.getElementById("main").innerHTML = reviewHtml(b.getAttribute("data-review"));
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }
    if (b.hasAttribute("data-mksave")) { applyMarks(b.getAttribute("data-mksave")); return; }
    if (b.hasAttribute("data-go")) {
      var idx = parseInt(b.getAttribute("data-go"), 10);
      var card = document.getElementById("exq" + idx);
      if (card) {
        card.scrollIntoView({ block: "start", behavior: "smooth" });
        card.classList.add("flash");
        setTimeout(function () { card.classList.remove("flash"); }, 900);
      }
      return;
    }
    if (b.hasAttribute("data-flag")) {
      var fi = parseInt(b.getAttribute("data-flag"), 10);
      var fit = S.items[fi];
      if (S.flags[fit.i]) delete S.flags[fit.i]; else S.flags[fit.i] = 1;
      b.setAttribute("aria-pressed", S.flags[fit.i] ? "true" : "false");
      b.classList.toggle("on", !!S.flags[fit.i]);
      paintNav(); saveDraft();
      return;
    }
    if (b.getAttribute("data-act") === "reveal") {
      var card2 = b.closest(".ex-q");
      var ans = card2.querySelector(".ex-answer");
      ans.hidden = !ans.hidden;
      b.textContent = ans.hidden ? T("اعرض الإجابة النموذجية", "Show the model answer") : T("أخفِ الإجابة", "Hide the answer");
      return;
    }
    if (b.hasAttribute("data-self")) {
      var i3 = parseInt(b.getAttribute("data-i"), 10);
      var it3 = S.items[i3];
      S.answers[it3.i] = b.getAttribute("data-self") === "1" ? "ok" : "no";
      var box = b.closest(".ex-self");
      Array.prototype.forEach.call(box.querySelectorAll("button"), function (x) { x.classList.remove("on"); });
      b.classList.add("on");
      paintCount(); paintNav(); saveDraft();
      return;
    }

    /* result */
    if (b.getAttribute("data-act") === "again" && LAST) {
      startExam(specById(LAST.exam) || S.spec, {});
      return;
    }
    if (b.getAttribute("data-act") === "wrong" && LAST) {
      startExam(specById(LAST.exam) || S.spec, { mode: "practice", wrongIds: LAST.wrongIds, wrongOnly: true });
      return;
    }

    /* bank */
    if (b.hasAttribute("data-reveal")) {
      var bcard = b.closest(".ex-bank-card");
      var rev = bcard.querySelector(".ex-reveal");
      rev.hidden = !rev.hidden;
      b.textContent = rev.hidden
        ? (bcard.querySelector(".ex-opt-static") ? T("اعرض الإجابة والشرح", "Show the answer and explanation") : T("اعرض الإجابة النموذجية", "Show the model answer"))
        : T("أخفِ الإجابة", "Hide the answer");
      if (!rev.hidden) {
        var item = findBankItem(b.getAttribute("data-reveal"));
        if (item && item.k === "q") {
          Array.prototype.forEach.call(bcard.querySelectorAll(".ex-opt-static li"), function (li) {
            if (parseInt(li.getAttribute("data-oi"), 10) === item.a) li.classList.add("correct");
          });
        }
      }
      return;
    }
    if (b.id === "exDrill") {
      var f = filtersFromUrl();
      var list = filtered(f).filter(function (it) {
        return it.k === "q" || it.k === "tf" || it.k === "num" || it.k === "fill" ||
          it.k === "match" || it.k === "label" || it.k === "rub" || it.k === "case" || it.n;
      });
      if (!list.length) return;
      var items = shuffle(list.slice(), mulberry(Date.now() % 100000)).slice(0, 15);
      startExam({ id: "drill", kind: "drill", n: items.length, min: 0,
        title: { ar: "تدريب", en: "Practice" },
        sub: { ar: items.length + " سؤالًا من نتائج البحث", en: items.length + " questions from your search" } },
        { mode: "practice", items: items });
      return;
    }
  });

  /* ------------------------------------------------------- manual review */
  /* An attempt with an essay or a written case part is stored as pending. The
     queue below marks each criterion, and only when every criterion has a mark
     does the attempt become a finished result. Nothing here is ever guessed:
     until it is marked the score shows the auto-marked part and says so. */
  function attemptId(a) { return a.id || "at" + a.at.toString(36); }

  function pendingAttempts() {
    return store.attempts.filter(function (a) { return a.state === "pending"; });
  }

  function queueHtml() {
    var list = pendingAttempts();
    if (!list.length) return "";
    return '<section class="section tight"><div class="wrap"><h2>' + T("المراجعة اليدوية", "Manual review") + "</h2>" +
      '<p class="ex-hint">' + T(
        "الامتحانات التي فيها مقال أو جزء مكتوب تبقى معلّقة حتى تُعطى درجة على كل معيار. النسبة قبل ذلك محسوبة من الجزء المصحح آليًا فقط.",
        "An attempt with an essay or a written part stays pending until each criterion is marked. Until then its percentage covers the auto-marked part only."
      ) + "</p>" +
      '<div class="ex-queue">' + list.map(function (a) {
        return '<div class="ex-qcard"><div><b>' + esc(App.L(a.title)) + "</b>" +
          '<span class="ex-hint"> · ' + ltr(fmtDate(a.at)) + " · " + ltr(a.pending.length) + " " +
          T("عنصرًا", "items") + " · " + ltr(a.pendingMarks) + " " +
          (App.lang === "ar" ? plur(a.pendingMarks, "درجة معلّقة", "درجتان معلّقتان", "درجات معلّقة", "درجة معلّقة") : T("marks pending", "marks pending")) + "</span></div>" +
          '<button class="btn sm" data-review="' + esc(attemptId(a)) + '">' + T("راجع الآن", "Review now") + "</button></div>";
      }).join("") + "</div></div></section>";
  }

  function reviewHtml(id) {
    var a = null;
    store.attempts.forEach(function (x) { if (attemptId(x) === id) a = x; });
    if (!a) {
      return '<div class="page-head"><div class="wrap"><h1>404</h1><p class="lede"><a href="exams.html">' +
        T("كل الامتحانات", "All exams") + "</a></p></div></div>";
    }
    var got = a.manual || {};
    var head = '<div class="ex-run-head"><div class="wrap"><h1>' + esc(App.L(a.title)) + "</h1>" +
      '<p class="ex-run-sub">' + T("المراجعة اليدوية", "Manual review") + " · " + ltr(fmtDate(a.at)) + "</p></div></div>";

    var body = '<section class="section tight"><div class="wrap">' +
      '<p class="ex-hint">' + T("الجزء المصحح آليًا", "Auto-marked part") + ": <b>" + ltr(a.autoWon + " / " + a.autoW) + "</b>" +
      " · " + T("معلّق", "pending") + ": <b>" + ltr(a.pendingMarks) + "</b> " +
      (App.lang === "ar" ? plur(a.pendingMarks, "درجة", "درجتان", "درجات", "درجة") : T("marks", "marks")) + "</p>" +
      a.pending.map(function (p, n) {
        var marks = got[n] || [];
        return '<div class="ex-q ex-mkcard"><div class="ex-q-head"><span class="q-num">' + (n + 1) + "</span><div>" +
          '<p class="q-text">' + esc(p.prompt) + "</p></div></div>" +
          '<div class="ex-answer-body">' + esc(p.text || T("لم يكتب إجابة.", "No answer was written.")) + "</div>" +
          '<div class="ex-rubric"><h4>' + T("المعايير", "Criteria") + "</h4>" +
          p.rubric.map(function (r, j) {
            return '<label class="ex-mkrow"><span>' + esc(r.ar) + "</span>" +
              '<input class="ex-mkin" type="number" min="0" max="' + r.m + '" step="0.25" data-mk="' + n + ":" + j + '" value="' +
              (marks[j] === undefined ? "" : marks[j]) + '">' +
              "<em>" + T("من", "of") + " " + ltr(r.m) + "</em></label>";
          }).join("") + "</div></div>";
      }).join("") +
      '<div class="ex-actions"><button class="btn" data-mksave="' + esc(attemptId(a)) + '">' + T("احفظ الدرجات", "Save the marks") + "</button>" +
      '<a class="btn ghost" href="exams.html">' + T("رجوع", "Back") + "</a>" +
      '<span class="ex-hint">' + T("تُحفظ على هذا الجهاز فقط.", "Saved on this device only.") + "</span></div></div></section>";
    return head + body;
  }

  function applyMarks(id) {
    var a = null;
    store.attempts.forEach(function (x) { if (attemptId(x) === id) a = x; });
    if (!a) return;
    var got = a.manual || {};
    var complete = true;
    Array.prototype.forEach.call(document.querySelectorAll(".ex-mkin"), function (inp) {
      var parts = inp.getAttribute("data-mk").split(":");
      var n = parseInt(parts[0], 10), j = parseInt(parts[1], 10);
      got[n] = got[n] || [];
      if (String(inp.value).trim() === "") { got[n][j] = undefined; complete = false; return; }
      var v = parseFloat(inp.value);
      if (!isFinite(v)) { got[n][j] = undefined; complete = false; return; }
      got[n][j] = v;
    });
    a.manual = got;

    /* A criterion left blank keeps the attempt pending; the marks that were
       given are kept, so a half-finished review loses nothing. */
    a.pending.forEach(function (p, n) {
      var crit = got[n] || [];
      for (var j = 0; j < p.rubric.length; j++) if (crit[j] === undefined) complete = false;
    });

    if (complete) {
      var manual = 0;
      a.pending.forEach(function (p, n) {
        var crit = got[n] || [], sum = 0;
        p.rubric.forEach(function (r, j) { sum += (crit[j] || 0); });
        manual += Math.min(sum, p.marks);
      });
      a.manualMarks = Math.round(manual * 100) / 100;
      a.score = Math.round((a.autoWon + a.manualMarks) * 100) / 100;
      a.total = Math.round((a.autoW + a.pendingMarks) * 100) / 100;
      a.pct = a.total ? Math.round((a.score / a.total) * 100) : 0;
      a.passed = a.pct >= PASS;
      a.state = "done";
      a.reviewedAt = Date.now();
    }
    saveStore();
    document.getElementById("main").innerHTML = complete ? catalogueHtml() : reviewHtml(id);
  }

  /* ----------------------------------------------------- answer text back */
  function givenText(it, r) {
    var v = r.picked;
    if (v === undefined || v === null) return T("لم تجب", "not answered");
    if (it.k === "q" || it.k === "tf") return typeof v === "number" ? opt(it, v) : T("لم تجب", "not answered");
    if (it.k === "num") return String(v);
    if (it.k === "fill") return (v || []).map(function (x) { return x || "—"; }).join(" · ");
    if (it.k === "match") return (v || []).map(function (x) { return x === undefined ? "—" : it.p[x][1]; }).join(" · ");
    if (it.k === "label") return (v || []).map(function (x) { return x === undefined ? "—" : it.tg[x].l; }).join(" · ");
    if (it.k === "rub") return (v && v.text) || T("لم يكتب إجابة", "no answer written");
    if (it.k === "case") {
      return ((v && v.parts) || []).map(function (x) {
        if (!x) return "—";
        return x.v !== undefined ? String(x.v) : String(x.text || "");
      }).join(" · ");
    }
    return v === "ok" ? T("أجبت صحيحًا", "marked as answered") : T("أخطأت", "marked as missed");
  }

  function rightText(it) {
    if (it.k === "q" || it.k === "tf") return opt(it, it.a);
    if (it.k === "num") return ltr(it.v) + (it.u ? " " + it.u : "");
    if (it.k === "fill") return it.bl.map(function (b) { return (b.accept || [])[0] || ""; }).join(" · ");
    if (it.k === "match") return it.p.map(function (pr) { return pr[0] + " ← " + pr[1]; }).join(" · ");
    if (it.k === "label") return it.tg.map(function (t, j) { return (j + 1) + ". " + t.l; }).join(" · ");
    if (it.k === "case") {
      return it.pt.map(function (p, j) {
        return T("الجزء", "Part") + " " + (j + 1) + ": " +
          (p.k === "rub" ? T("يُصحّح يدويًا", "marked by hand") : ltr(p.v) + (p.u ? " " + p.u : ""));
      }).join(" · ");
    }
    return "";
  }

  function rvLines(it, r) {
    var out = '<p class="ex-rv-line"><b>' + T("إجابتك", "Your answer") + ":</b> " + esc(givenText(it, r)) + "</p>";
    if (it.k !== "rub" && it.k !== "b" && it.k !== "i") {
      out += '<p class="ex-rv-line"><b>' + T("الصحيحة", "Correct") + ":</b> " + esc(rightText(it)) + "</p>";
    }
    if (r.pending) {
      out += '<p class="ex-rv-line"><b>' + T("بانتظار مراجعة يدوية", "Pending manual review") + ":</b> " +
        T("تُعطى الدرجة على المعايير من صفحة الامتحانات.", "The mark is given against the criteria from the exams page.") + "</p>";
    }
    if (it.s && it.s.length && !r.ok) {
      out += '<div class="ex-rv-exp"><b>' + T("خطوات الحل", "Working") + ":</b> " +
        it.s.map(function (x) { return "<div>" + esc(x) + "</div>"; }).join("") + "</div>";
    }
    out += '<p class="ex-rv-exp">' + esc(X(it)) + "</p>";
    return out;
  }

  /* ---------------------------------------------------------------- pages */
  Pages.exams = {
    render: function () {
      var id = App.qs("exam");
      if (id) {
        var spec = specById(id);
        if (spec) return '<div class="page-head"><div class="wrap"><h1>' + esc(App.L(spec.title)) + "</h1></div></div>";
        return '<div class="page-head"><div class="wrap"><h1>404</h1><p class="lede"><a href="exams.html">' +
          T("كل الامتحانات", "All exams") + "</a></p></div></div>";
      }
      return catalogueHtml();
    },
    after: function () {
      var id = App.qs("exam");
      if (!id) return;
      var spec = specById(id);
      if (spec) startExam(spec, {});
    }
  };

  /* ----------------------------------------------------------- bank page */
  var BANK_ALL = null;
  /* One list, grouped by chapter and then by kind, so a chapter's multiple
     choice questions come before its open ones. Built once. */
  function bankItems() {
    if (BANK_ALL && window.BANK_INDEX) return BANK_ALL;
    var rank = { q: 0, b: 1, i: 2 };
    BANK_ALL = (B().items || []).concat(I.items || []);
    BANK_ALL.sort(function (a, b) {
      if (a.tr !== b.tr) return String(a.tr).localeCompare(String(b.tr));
      if (a.tt !== b.tt) return String(a.tt).localeCompare(String(b.tt), "ar");
      if (a.k !== b.k) return rank[a.k] - rank[b.k];
      /* j is where the question sits in its chapter file, so the list keeps the
         order the chapter was written in now that the id is a hash */
      var aj = a.j === undefined ? 1e6 : a.j, bj = b.j === undefined ? 1e6 : b.j;
      if (aj !== bj) return aj - bj;
      return String(a.i).localeCompare(String(b.i));
    });
    return BANK_ALL;
  }

  function filtersFromUrl() {
    return {
      q: App.qs("q") || "",
      kind: App.qs("kind") || "",
      track: App.qs("track") || "",
      tag: App.qs("tag") || "",
      topic: App.qs("topic") || "",
      page: parseInt(App.qs("page") || "1", 10) || 1
    };
  }

  function matches(it, f) {
    if (f.kind && it.k !== f.kind) return false;
    if (f.track && it.tr !== f.track) return false;
    if (f.tag && it.g !== f.tag) return false;
    if (f.topic && it.t !== f.topic) return false;
    if (f.q) {
      var n = norm(it.q + " " + it.tt + " " + (it.n || "") + " " + (it.x || ""));
      if (n.indexOf(norm(f.q)) === -1) return false;
    }
    return true;
  }

  function filtered(f) {
    return bankItems().filter(function (it) { return matches(it, f); });
  }

  function bankUrl(f, patch) {
    var o = { q: f.q, kind: f.kind, track: f.track, tag: f.tag, topic: f.topic, page: f.page };
    Object.keys(patch || {}).forEach(function (k) { o[k] = patch[k]; });
    var parts = [];
    Object.keys(o).forEach(function (k) { if (o[k] !== "" && o[k] !== undefined && o[k] !== null && !(k === "page" && o[k] === 1)) parts.push(k + "=" + encodeURIComponent(o[k])); });
    return "bank.html" + (parts.length ? "?" + parts.join("&") : "");
  }

  var PER_PAGE = 20;

  function bankAnswer(it) {
    var out = "";
    if (it.n) out += '<div class="ex-answer-body">' + esc(A(it)) + "</div>";
    if (it.h) out += '<p class="ex-hint-line"><b>' + T("ما يبحث عنه المصحح", "What the marker looks for") + ":</b> " + esc(it.h) + "</p>";
    if (it.k === "num") {
      out += '<p class="ex-rv-line"><b>' + T("الإجابة", "Answer") + ":</b> " + ltr(it.v) + (it.u ? " " + esc(it.u) : "") + "</p>";
    } else if (it.k === "fill") {
      out += '<p class="ex-rv-line"><b>' + T("المقبول", "Accepted") + ":</b> " +
        it.bl.map(function (b) { return esc((b.accept || [])[0] || ""); }).join(" · ") + "</p>";
    } else if (it.k === "match") {
      out += it.p.map(function (pr) {
        return '<p class="ex-rv-line">' + esc(pr[0]) + " ← " + esc(pr[1]) + "</p>";
      }).join("");
    } else if (it.k === "label") {
      out += '<div class="ex-fig">' + figureHtml(it) + "</div>" +
        '<p class="ex-rv-line">' + it.tg.map(function (t, j) { return (j + 1) + ". " + esc(t.l); }).join(" · ") + "</p>";
    } else if (it.k === "case") {
      out += it.pt.map(function (p, j) {
        return '<p class="ex-rv-line"><b>' + T("الجزء", "Part") + " " + (j + 1) + ":</b> " +
          (p.k === "rub" ? esc(p.q) : ltr(p.v) + (p.u ? " " + esc(p.u) : "")) + "</p>";
      }).join("");
    }
    if (it.k === "rub" || it.k === "case") {
      var rb = it.rb || (it.pt || []).reduce(function (acc, p) { return acc.concat(p.rb || []); }, []);
      if (rb.length) {
        out += '<div class="ex-rubric"><h4>' + T("المعايير", "Criteria") + "</h4><ul>" +
          rb.map(function (r) { return "<li>" + esc(r.ar) + ' <span class="ex-rm">' + ltr(r.m) + "</span></li>"; }).join("") + "</ul></div>";
      }
    }
    if (it.s && it.s.length) {
      out += '<div class="ex-rv-exp"><b>' + T("خطوات الحل", "Working") + ":</b>" +
        it.s.map(function (x) { return "<div>" + esc(x) + "</div>"; }).join("") + "</div>";
    }
    if (X(it)) out += '<p class="ex-rv-exp">' + esc(X(it)) + "</p>";
    return out;
  }

  function bankCard(it) {
    var hasOpts = it.k === "q" || it.k === "tf";
    var body;
    if (hasOpts) {
      body = '<ul class="ex-opt-static">' + it.o.map(function (o, oi) {
        return '<li data-oi="' + oi + '">' + esc(o) + "</li>";
      }).join("") + "</ul>" +
        '<div class="ex-reveal" hidden><p class="ex-rv-line"><b>' + T("الإجابة", "Answer") + ":</b> " + esc(opt(it, it.a)) + "</p>" +
        (X(it) ? '<p class="ex-rv-exp">' + esc(X(it)) + "</p>" : "") + "</div>";
    } else {
      body = '<div class="ex-reveal" hidden>' + bankAnswer(it) + "</div>";
    }
    return '<article class="ex-bank-card" data-i="' + esc(it.i) + '">' +
      '<div class="ex-bank-meta"><a href="' + topicHref(it.t) + '">' + esc(it.tt) + "</a>" +
      '<span class="ex-dot">·</span><span>' + esc(tagLabel(it.g)) + "</span>" +
      '<span class="ex-dot">·</span><span>' + esc(kindLabel(it)) + "</span></div>" +
      '<p class="ex-bank-q">' + esc(Q(it)) + "</p>" + body +
      '<button class="mini-btn" data-reveal="' + esc(it.i) + '">' +
      (hasOpts ? T("اعرض الإجابة والشرح", "Show the answer and explanation") : T("اعرض الإجابة", "Show the answer")) + "</button>" +
      "</article>";
  }


  /* ---- generated calculator exercises (data/drills.js: window.DRILLS_CALC)
     Twenty per calculator, computed from the chapters' own equations by the
     same function the tutor page runs. They are kept out of every chapter's
     bank on purpose: the chip and the note say where they come from, and each
     one opens its calculator loaded with the numbers it states. */
  function calcDrillsIntro() {
    var D = window.DRILLS_CALC;
    if (!D || !D.items || !D.items.length) return "";
    return "<h2>" + T("تمارين محسوبة من معادلات الفصول", "Exercises computed from the chapters' equations") + "</h2>" +
      '<p class="local-note">' + esc(App.L(D.note)) + "</p>" +
      '<p class="muted">' + T(App.fmt(D.count) + " تمرينًا، " + D.perCalc + " لكل آلة. افتح التمرين لترى الحل بالخطوات، ثم افتح آلته بالأرقام نفسها.",
        App.fmt(D.count) + " exercises, " + D.perCalc + " per calculator. Open one for the worked steps, then open its calculator with the same numbers.") + "</p>";
  }

  /* the items themselves: 160 rows, built only when the learner asks for them
     or scrolls this far, so the bank page carries none of that weight */
  function calcDrillsBody() {
    var D = window.DRILLS_CALC;
    if (!D || !D.items || !D.items.length) return "";
    var groups = {};
    D.items.forEach(function (it) { (groups[it.calc] = groups[it.calc] || []).push(it); });
    var blocks = Object.keys(groups).map(function (id) {
      var list = groups[id];
      return '<h3 style="margin:22px 0 8px">' + esc(App.L(list[0].title)) + "</h3>" +
        list.map(function (it) {
          var steps = (it.steps || []).map(function (st) {
            return "<tr><td>" + esc(st.eq) + '</td><td><span dir="ltr">' + esc(st.sub) + "</span></td>" +
              '<td><span dir="ltr">' + esc(st.val + " " + st.unit) + "</span></td></tr>";
          }).join("");
          return '<details class="panel" style="margin:8px 0">' +
            '<summary style="cursor:pointer"><span class="mini-chip">' + esc(it.label) + "</span> " + esc(it.q) + "</summary>" +
            '<div style="margin-top:10px">' +
              "<p><b>" + esc(it.a) + "</b></p>" +
              '<table style="width:100%;border-collapse:collapse;font-size:13.5px">' + steps + "</table>" +
              '<p style="margin-top:10px">' +
                '<a class="btn sm" href="tutor.html?q=' + encodeURIComponent(it.q) + '">' +
                  T("افتح الآلة الحاسبة", "Open the calculator") + "</a> " +
                '<a class="btn ghost sm" href="' + esc(it.chapterHref) + '">' +
                  T("الفصل " + it.chapter, "chapter " + it.chapter) + "</a>" +
              "</p></div></details>";
        }).join("");
    }).join("");
    return blocks;
  }

  Pages.bank = {
    render: function () {
      if (!window.BANK_INDEX) {
        /* the shell first: the filters and the note are usable while the index
           arrives, and the list fills in without the learner reloading */
        if (window.rafidEnsureBankData) window.rafidEnsureBankData(function () {
          BANK_ALL = null;
          if (window.App && App.boot) App.boot();
        });
        return '<div class="page-head"><div class="wrap"><h1>' + T("بنك الأسئلة", "Question bank") + "</h1>" +
          '<p class="lede">' + T("بنجهّز بنك الأسئلة… الصفحة شغالة، والقائمة تظهر بعد لحظة.",
            "Preparing the question bank… the page is usable; the list follows in a moment.") + "</p></div></div>" +
          '<div class="wrap"><div class="ex-stats"><div class="ex-stat"><b>…</b><span>' +
          T("سؤالًا نظيفًا في بنك الامتحانات", "clean questions in the exam bank") + "</span></div></div></div>";
      }
      var f = filtersFromUrl();
      var list = filtered(f);
      var total = bankItems().length;
      var mcq = I.items.length, open = (B().items || []).length;
      var pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
      if (f.page > pages) f.page = pages;
      var slice = list.slice((f.page - 1) * PER_PAGE, f.page * PER_PAGE);

      var tracks = {};
      bankItems().forEach(function (it) { if (it.tr) tracks[it.tr] = 1; });
      var topics = (B().topics || []).slice().sort(function (a, b) { return String(a.title.ar).localeCompare(String(b.title.ar), "ar"); });

      var head = '<div class="page-head"><div class="wrap"><h1>' + T("بنك الأسئلة", "Question bank") + "</h1>" +
        '<p class="lede">' + T(
          "كل سؤال كتبناه على المنصة، بمصدره وفصله وشرح إجابته: " + App.fmt(total) + " سؤالًا على " + App.fmt(topics.length) + " فصلًا. ابحث، صفِّ، ثم تدرّب على ما تختاره.",
          "Every question we wrote, with its chapter and explanation: " + App.fmt(total) + " items across " + App.fmt(topics.length) + " chapters. Search, filter, then drill what you pick."
        ) + "</p></div></div>";

      var stats = '<div class="wrap"><div class="ex-stats">' +
        '<div class="ex-stat"><b>' + ltr(App.fmt(mcq)) + "</b><span>" + T("سؤالًا في بنك الامتحانات", "questions in the exam bank") + "</span></div>" +
        '<div class="ex-stat"><b>' + ltr(App.fmt(open)) + "</b><span>" + T("سؤال مفتوح ومقابلة", "open and interview") + "</span></div>" +
        '<div class="ex-stat"><b>' + ltr(App.fmt(topics.length)) + "</b><span>" + T("فصل", "chapters") + "</span></div>" +
        "</div></div>";

      var form = '<form class="ex-bank-form" action="bank.html" method="get">' +
        '<input type="search" name="q" value="' + esc(f.q) + '" placeholder="' + T("ابحث في الأسئلة والإجابات", "Search questions and answers") + '" aria-label="' + T("بحث", "Search") + '">' +
        '<select name="kind" aria-label="' + T("نوع السؤال", "Question type") + '">' +
        [["", T("كل الأنواع", "All types")], ["q", T("اختيار من متعدد", "Multiple choice")], ["tf", T("صح / خطأ", "True / false")],
         ["num", T("مسألة عددية", "Numerical")], ["fill", T("أكمل الفراغ", "Fill in the blanks")], ["match", T("توصيل", "Matching")],
         ["label", T("تسمية رسم", "Diagram labelling")], ["case", T("حالة هندسية", "Engineering case")],
         ["rub", T("مقالي", "Essay")], ["b", T("سؤال مفتوح", "Open question")], ["i", T("مقابلة", "Interview")]].map(function (o) {
          return '<option value="' + o[0] + '"' + (f.kind === o[0] ? " selected" : "") + ">" + esc(o[1]) + "</option>";
        }).join("") + "</select>" +
        '<select name="track" aria-label="' + T("المسار", "Track") + '">' +
        [["", T("كل المسارات", "All tracks")]].concat(Object.keys(tracks).sort().map(function (k) { return [k, trackTitle(k)]; })).map(function (o) {
          return '<option value="' + esc(o[0]) + '"' + (f.track === o[0] ? " selected" : "") + ">" + esc(o[1]) + "</option>";
        }).join("") + "</select>" +
        '<select name="tag" aria-label="' + T("نوع المهارة", "Skill") + '">' +
        [["", T("كل المهارات", "All skills")], ["concept", T("مفهوم", "Concept")], ["calc", T("حساب", "Calculation")], ["field", T("ميدان", "Field")], ["decision", T("قرار", "Decision")], ["interview", T("مقابلة", "Interview")]].map(function (o) {
          return '<option value="' + o[0] + '"' + (f.tag === o[0] ? " selected" : "") + ">" + esc(o[1]) + "</option>";
        }).join("") + "</select>" +
        '<select name="topic" aria-label="' + T("الفصل", "Chapter") + '">' +
        [["", T("كل الفصول", "All chapters")]].concat(topics.map(function (t) { return [t.id, App.L(t.title)]; })).map(function (o) {
          return '<option value="' + esc(o[0]) + '"' + (f.topic === o[0] ? " selected" : "") + ">" + esc(o[1]) + "</option>";
        }).join("") + "</select>" +
        '<button class="btn sm" type="submit">' + T("صفِّ", "Filter") + "</button>" +
        (f.q || f.kind || f.track || f.tag || f.topic ? '<a class="mini-btn" href="bank.html">' + T("امسح", "Clear") + "</a>" : "") +
        "</form>";

      var countLine = '<p class="ex-count-line">' + T("النتائج", "Results") + ": <b>" + ltr(App.fmt(list.length)) + "</b>" +
        (list.length > PER_PAGE ? " · " + T("صفحة", "page") + " " + ltr(f.page + " / " + pages) : "") +
        (list.length ? ' <button class="btn sm" id="exDrill">' + T("تدرّب على هذه النتائج", "Drill these results") + "</button>" : "") +
        "</p>";

      var pager = pages > 1 ? '<nav class="ex-pager">' +
        (f.page > 1 ? '<a class="filter" href="' + bankUrl(f, { page: f.page - 1 }) + '">' + T("السابق", "Previous") + "</a>" : "") +
        '<span class="ex-pager-n">' + ltr(f.page + " / " + pages) + "</span>" +
        (f.page < pages ? '<a class="filter" href="' + bankUrl(f, { page: f.page + 1 }) + '">' + T("التالي", "Next") + "</a>" : "") +
        "</nav>" : "";

      var listHtml = slice.length
        ? '<div class="ex-bank-list">' + slice.map(bankCard).join("") + "</div>" + pager
        : '<p class="ex-hint">' + T("لا سؤال يطابق هذا البحث.", "No question matches this search.") + "</p>";

      /* the computed exercises sit on the unfiltered view of the bank, so they
         never mix into a filtered result set or a chapter's own questions */
      var drills = "";
      if (!f.q && !f.kind && !f.track && !f.tag && !f.topic && f.page === 1 && window.DRILLS_CALC && window.DRILLS_CALC.items) {
        drills = '<div id="calc-drills" style="margin-top:40px">' + calcDrillsIntro() +
          '<p><button class="btn" id="calcDrillsShow" type="button">' +
            T("شوف التمارين المولّدة (" + App.fmt(window.DRILLS_CALC.count) + ")",
              "Show the computed exercises (" + App.fmt(window.DRILLS_CALC.count) + ")") +
          "</button></p>" +
          '<div id="calcDrillsBody"></div></div>';
      }

      return head + stats + '<section class="section tight"><div class="wrap">' + form + countLine +
        '<div id="exDrillBox"></div>' + listHtml + drills + "</div></section>";
    },
    after: function () {
      /* the computed exercises are built on demand: on the button, or when the
         learner scrolls near them. The bank page never carries them unseen. */
      var btn = document.getElementById("calcDrillsShow");
      var box = document.getElementById("calcDrillsBody");
      if (!btn || !box) return;
      var load = function () {
        if (box.getAttribute("data-loaded")) return;
        box.setAttribute("data-loaded", "1");
        box.innerHTML = calcDrillsBody();
        if (btn.parentNode) btn.parentNode.removeChild(btn);
      };
      btn.addEventListener("click", load);
      if (window.IntersectionObserver) {
        var io = new window.IntersectionObserver(function (entries) {
          entries.forEach(function (e) { if (e.isIntersecting) { load(); io.disconnect(); } });
        }, { rootMargin: "500px" });
        io.observe(box);
      }
    }
  };

  /* --------------------------------------------------------------- boot */
  /* Answers survive a refresh: keep the draft in step with the tab. */
  window.addEventListener("beforeunload", function () { saveDraft(); });

  /* Expose the pieces the test page exercises. */
  window.ExamEngine = {
    specs: specs, specById: specById, poolOf: poolOf, pick: pick,
    cleanPool: cleanPool, isIndex: isIndex, usableOpen: usableOpen, openPick: openPick,
    grade: grade, store: store, norm: norm, matches: matches, filtered: filtered,
    attemptsOf: attemptsOf, bestOf: bestOf, startExam: startExam, finish: finish,
    session: function () { return S; }, mmss: mmss, PASS: PASS, queue: pendingAttempts
  };
})();
