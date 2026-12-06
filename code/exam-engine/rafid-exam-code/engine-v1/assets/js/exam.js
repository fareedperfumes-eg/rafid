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
  var B = window.BANK_INDEX || { items: [], topics: [], count: 0 };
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
    for (var i = 0; i < B.topics.length; i++) if (B.topics[i].id === id) return App.L(B.topics[i].title);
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
    var perTopic = {}, perTrack = {};
    I.items.forEach(function (it) {
      perTopic[it.t] = (perTopic[it.t] || 0) + 1;
      perTrack[it.tr] = (perTrack[it.tr] || 0) + 1;
    });

    out.push({
      id: "all", kind: "mock", n: 30, min: 45,
      title: { ar: "الامتحان الشامل", en: "Full mock exam" },
      sub: { ar: "30 سؤالًا من كل الفصول، 45 دقيقة", en: "30 questions from every chapter, 45 minutes" }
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
      if (pool < 8) return;
      var n = Math.min(15, pool);
      var path = pathOf(lid);
      var where = path ? (path.id === "core" ? "" : " · " + path.ar) : "";
      out.push({
        id: "lv:" + lid, kind: "level", key: lid, n: n, min: 20,
        title: { ar: "امتحان " + lv.ar, en: lv.en + " exam" },
        sub: {
          ar: n + " سؤالًا من فصول هذا المستوى" + where + "، 20 دقيقة",
          en: n + " questions from this level's chapters" + (path && path.id !== "core" ? " · " + path.en : "") + ", 20 minutes"
        }
      });
    });

    Object.keys(perTrack).sort().forEach(function (tr) {
      if (perTrack[tr] < 20) return;
      out.push({
        id: "tr:" + tr, kind: "track", key: tr, n: 20, min: 25,
        title: { ar: "امتحان مسار " + trackTitle(tr), en: trackTitle(tr) + " track exam" },
        sub: { ar: "20 سؤالًا من كل فصول المسار، 25 دقيقة", en: "20 questions across the track, 25 minutes" }
      });
    });

    Object.keys(perTopic).sort().forEach(function (t) {
      var n = perTopic[t];
      if (!n) return;
      out.push({
        id: "ch:" + t, kind: "chapter", key: t, n: n, min: Math.max(5, Math.round(n * 1.2)),
        title: { ar: topicTitle(t), en: topicTitle(t) },
        sub: { ar: n + " أسئلة على هذا الفصل", en: n + " questions on this chapter" }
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
    if (spec.kind === "chapter") return I.items.filter(function (i) { return i.t === spec.key; });
    if (spec.kind === "track") return I.items.filter(function (i) { return i.tr === spec.key; });
    if (spec.kind === "level") {
      var lv = SPINE.levels[spec.key] || { topics: [] };
      var set = {};
      (lv.topics || []).forEach(function (t) { set[t] = 1; });
      return I.items.filter(function (i) { return set[i.t]; });
    }
    return I.items.slice();
  }

  function pick(spec, seed) {
    var p = poolOf(spec).slice();
    if (!p.length) return [];
    var rnd = mulberry(seed || Date.now() % 100000);
    shuffle(p, rnd);
    /* One question per wording first. Many chapters phrase their quiz as the
       same prompt six times with different options; a paper should not ask the
       same thing six times when the pool has more to offer. */
    var seen = {}, first = [], rest = [];
    p.forEach(function (it) {
      var k = norm(it.q);
      if (seen[k]) rest.push(it); else { seen[k] = 1; first.push(it); }
    });
    return first.concat(rest).slice(0, Math.min(spec.n, p.length));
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
      if (d.n !== n) return null;
      if (Date.now() - (d.at || 0) > 24 * 3600 * 1000) { sdel(draftKey(id)); return null; }
      return d;
    } catch (e) { return null; }
  }

  function saveDraft() {
    if (!S || S.finished) return;
    var left = S.deadline ? Math.max(0, Math.round((S.deadline - Date.now()) / 1000)) : 0;
    sset(draftKey(S.spec.id), JSON.stringify({
      at: Date.now(), n: S.items.length, answers: S.answers, flags: S.flags, left: left
    }));
  }

  function startExam(spec, opts) {
    opts = opts || {};
    var seed = opts.seed || (Date.now() % 100000);
    var items;
    if (opts.items && opts.items.length) items = opts.items;
    else if (opts.wrongIds && opts.wrongIds.length) {
      items = opts.wrongIds.map(byId).filter(Boolean);
      if (!items.length) items = pick(spec, seed);
    } else items = pick(spec, seed);

    S = {
      spec: spec, items: items, answers: {}, flags: {},
      mode: opts.mode || "exam",
      seed: seed,
      startedAt: Date.now(),
      deadline: (opts.mode === "practice" || !spec.min) ? 0 : Date.now() + spec.min * 60000,
      timer: null, finished: false, restored: false, wrongOnly: !!opts.wrongOnly
    };

    if (S.mode !== "practice") {
      var d = loadDraft(spec.id, items.length);
      if (d) {
        S.answers = d.answers || {};
        S.flags = d.flags || {};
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
    if (item.k === "q") return T("اختيار من متعدد", "Multiple choice");
    if (item.k === "b") return T("سؤال مفتوح", "Open question");
    return T("مقابلة", "Interview");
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
    return S.items.filter(function (it, i) { return S.answers[it.i] !== undefined; }).length;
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

    var body = '<div class="wrap"><div class="ex-list">' + S.items.map(function (it, i) { return questionHtml(it, i); }).join("") + "</div>" +
      '<div class="ex-foot"><button class="btn" id="exSubmit2">' + (practice ? T("أنهِ التدريب", "Finish practice") : T("سلّم الامتحان", "Submit")) + "</button>" +
      '<span class="ex-hint">' + T("النجاح من ٧٠٪. التصحيح آلي، وكل سؤال معه شرحه.", "70% to pass. Marking is automatic and every question carries its explanation.") + "</span></div></div>";

    return head + nav + body;
  }

  function questionHtml(it, i) {
    var picked = S.answers[it.i];
    var practice = S.mode === "practice";
    var open = it.k !== "q";
    var inner;

    if (!open) {
      inner = '<ul class="opts ex-opts">' + it.o.map(function (o, oi) {
        var cls = picked === oi ? " sel" : "";
        if (practice && picked !== undefined) {
          cls = oi === it.a ? " correct" : (picked === oi ? " wrong" : "");
        }
        return '<li><label class="' + cls.trim() + '" data-oi="' + oi + '">' +
          '<input type="radio" name="q' + i + '" value="' + oi + '"' + (picked === oi ? " checked" : "") +
          (practice && picked !== undefined ? " disabled" : "") + "><span>" + esc(o) + "</span></label></li>";
      }).join("") + "</ul>";
    } else {
      inner = '<div class="ex-open"><button class="mini-btn" data-act="reveal" data-i="' + i + '">' +
        T("اعرض الإجابة النموذجية", "Show the model answer") + "</button>" +
        '<div class="ex-answer" hidden><div class="ex-answer-body">' + esc(A(it)) + "</div>" +
        (it.h ? '<p class="ex-hint-line"><b>' + T("ما يبحث عنه المصحح", "What the marker looks for") + ":</b> " + esc(it.h) + "</p>" : "") +
        '<div class="ex-self" data-i="' + i + '">' + T("قيّم إجابتك", "Mark yourself") + ": " +
        '<button class="mini-btn ok" data-self="1" data-i="' + i + '">' + T("أجبت صحيحًا", "I answered it") + "</button>" +
        '<button class="mini-btn no" data-self="0" data-i="' + i + '">' + T("أخطأت", "I missed it") + "</button>" +
        "</div></div></div>";
    }

    var fb = "";
    if (practice && !open && picked !== undefined) {
      var ok = picked === it.a;
      fb = '<div class="q-fb show ' + (ok ? "ok" : "no") + '"><b>' +
        (ok ? T("صحيح", "Correct") : T("خطأ", "Not correct")) + ".</b> " + esc(X(it)) +
        ' <a href="' + topicHref(it.t) + '">' + T("الفصل", "Chapter") + ": " + esc(it.tt) + "</a></div>";
    }

    return '<article class="ex-q" id="exq' + i + '" data-i="' + i + '">' +
      '<div class="ex-q-head"><span class="q-num">' + (i + 1) + "</span>" +
      '<div><div class="ex-q-meta"><a href="' + topicHref(it.t) + '">' + esc(it.tt) + "</a>" +
      '<span class="ex-dot">·</span><span>' + esc(tagLabel(it.g)) + "</span>" +
      '<span class="ex-dot">·</span><span>' + esc(kindLabel(it)) + "</span></div>" +
      '<p class="q-text">' + esc(Q(it)) + "</p></div>" +
      '<button class="ex-flag" data-flag="' + i + '" aria-pressed="' + (S.flags[it.i] ? "true" : "false") + '" title="' +
      T("علّم للمراجعة", "Flag for review") + '">⚑</button></div>' +
      inner + fb + "</article>";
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

  function askSubmit() {
    var left = S.items.length - answeredCount();
    if (left > 0 && !window.confirm(T(
      "باقي " + left + " سؤالًا بلا إجابة. تسلّم الآن؟",
      left + " questions are still unanswered. Submit anyway?"
    ))) return;
    finish(false);
  }

  /* -------------------------------------------------------------- marking */
  function grade() {
    var rows = [], correct = 0, byTag = {}, byTopic = {};
    S.items.forEach(function (it) {
      var picked = S.answers[it.i];
      var ok;
      if (it.k === "q") ok = picked === it.a;
      else ok = picked === "ok";
      var answered = picked !== undefined;
      if (ok) correct++;
      rows.push({ item: it, picked: picked, ok: ok, answered: answered });
      var tg = it.g || "concept";
      byTag[tg] = byTag[tg] || { total: 0, wrong: 0 };
      byTag[tg].total++;
      if (!ok) byTag[tg].wrong++;
      byTopic[it.t] = byTopic[it.t] || { total: 0, wrong: 0, title: it.tt };
      byTopic[it.t].total++;
      if (!ok) byTopic[it.t].wrong++;
    });
    var total = S.items.length;
    var pct = total ? Math.round((correct / total) * 100) : 0;
    return {
      exam: S.spec.id, title: S.spec.title, kind: S.spec.kind,
      at: Date.now(), ms: Date.now() - S.startedAt,
      score: correct, total: total, pct: pct, passed: pct >= PASS,
      mode: S.mode,
      rows: rows, byTag: byTag, byTopic: byTopic,
      wrongIds: rows.filter(function (r) { return !r.ok; }).map(function (r) { return r.item.i; })
    };
  }

  function recordAttempt(res) {
    var rec = {
      exam: res.exam, title: res.title, at: res.at, ms: res.ms,
      score: res.score, total: res.total, pct: res.pct, passed: res.passed,
      mode: res.mode, wrongIds: res.wrongIds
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
    if (S.mode !== "practice") recordAttempt(res);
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
      '<div class="ex-score-big"><span class="ex-pct">' + ltr(res.pct) + "%</span>" +
      '<span class="ex-frac">' + ltr(res.score + " / " + res.total) + "</span></div>" +
      '<div class="ex-result-side">' +
      '<span class="ex-verdict ' + (res.passed ? "pass" : "fail") + '">' +
      (res.passed ? T("ناجح", "Passed") : T("لم تصل إلى ٧٠٪", "Below 70%")) + "</span>" +
      "<p>" + T("الوقت المستغرق", "Time taken") + ": <b>" + ltr(mmss(res.ms / 1000)) + "</b>" +
      (best ? " · " + T("أفضل نتيجة", "Best") + ": <b>" + ltr(best.pct + "%") + "</b>" : "") +
      (auto ? " · " + T("سُلّم تلقائيًا لانتهاء الوقت", "submitted automatically when time ran out") : "") + "</p>" +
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
        : '<div class="ex-analyse ex-allright"><h2>' + T("لا أخطاء", "No mistakes") + "</h2><p>" +
          T("كل سؤال صحيح. ارفع الصعوبة: امتحان مسار أو الامتحان الشامل.", "Every answer was right. Raise the bar: a track exam or the full mock.") + "</p></div>") +
      "</div></section>";

    var actions = '<section class="section tight"><div class="wrap"><div class="ex-actions">' +
      '<button class="btn" data-act="again">' + T("أعد الامتحان", "Retake the exam") + "</button>" +
      (res.wrongIds.length ? '<button class="btn ghost" data-act="wrong">' +
        T("تدرّب على أخطائي", "Practise my mistakes") + " (" + ltr(res.wrongIds.length) + ")" + "</button>" : "") +
      '<a class="btn ghost" href="exams.html">' + T("كل الامتحانات", "All exams") + "</a>" +
      '<a class="btn ghost" href="board.html">' + T("لوحة التقدم", "Progress board") + "</a>" +
      "</div></div></section>";

    var review = '<section class="section tight"><div class="wrap"><h2>' + T("مراجعة الأسئلة", "Question review") + "</h2>" +
      '<div class="ex-review">' + res.rows.map(function (r, i) {
        var it = r.item;
        var yourAns = r.picked === undefined
          ? T("لم تجب", "not answered")
          : (it.k === "q" ? opt(it, r.picked) : (r.picked === "ok" ? T("أجبت صحيحًا", "marked as answered") : T("أخطأت", "marked as missed")));
        return '<details class="ex-rv' + (r.ok ? " ok" : " no") + '"' + (r.ok ? "" : " open") + ">" +
          "<summary><span class=\"q-num\">" + (i + 1) + "</span>" +
          '<span class="ex-rv-q">' + esc(Q(it)) + "</span>" +
          '<span class="ex-rv-mark">' + (r.ok ? "✓" : "✕") + "</span></summary>" +
          '<div class="ex-rv-body">' +
          (it.k === "q"
            ? '<p class="ex-rv-line"><b>' + T("إجابتك", "Your answer") + ":</b> " + esc(yourAns) + "</p>" +
              '<p class="ex-rv-line"><b>' + T("الصحيحة", "Correct") + ":</b> " + esc(opt(it, it.a)) + "</p>"
            : '<p class="ex-rv-line"><b>' + T("إجابتك", "Your answer") + ":</b> " + esc(yourAns) + "</p>") +
          (it.k === "q" ? '<p class="ex-rv-exp">' + esc(X(it)) + "</p>" : '<div class="ex-rv-exp">' + esc(A(it)) + "</div>") +
          '<p class="ex-rv-src"><a href="' + topicHref(it.t) + '">' + T("الفصل", "Chapter") + ": " + esc(it.tt) + "</a></p>" +
          "</div></details>";
      }).join("") + "</div></div></section>";

    return head + scoreCard + actions + review;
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
      "</div></div>" +
      '<div class="ex-card-act"><button class="btn sm" data-start="' + esc(spec.id) + '">' +
      T("ابدأ", "Start") + "</button></div></article>";
  }

  function catalogueHtml() {
    var all = specs();
    var mock = all.filter(function (s) { return s.kind === "mock"; });
    var levels = all.filter(function (s) { return s.kind === "level"; });
    var tracks = all.filter(function (s) { return s.kind === "track"; });
    var chapters = all.filter(function (s) { return s.kind === "chapter"; });
    var mcq = I.count || I.items.length;
    var chaptersWith = chapters.length;

    var head = '<div class="page-head"><div class="wrap"><h1>' + T("الامتحانات", "Exams") + "</h1>" +
      '<p class="lede">' + T(
        "امتحانات على الفصول والمسارات والمستويات، وتصحيح آلي، وتحليل يقول لك أي فصل تعيده. النجاح من ٧٠٪.",
        "Exams on chapters, tracks and levels, marked automatically, with an analysis that names the chapter to revisit. 70% to pass."
      ) + "</p>" +
      '<p class="local-note">' + T(
        "وضع محلي: النتائج وسجل المحاولات محفوظة في هذا المتصفح فقط، بلا حساب ولا خادم.",
        "Local mode: results and attempt history live in this browser only. No account, no server."
      ) + "</p></div></div>";

    var stats = '<div class="wrap"><div class="ex-stats">' +
      '<div class="ex-stat"><b>' + ltr(App.fmt(mcq)) + "</b><span>" + T("سؤال اختيار من متعدد", "multiple-choice questions") + "</span></div>" +
      '<div class="ex-stat"><b>' + ltr(App.fmt(chaptersWith)) + "</b><span>" + T("فصل عليه امتحان", "chapters with an exam") + "</span></div>" +
      '<div class="ex-stat"><b>' + ltr(App.fmt(store.attempts.length)) + "</b><span>" + T("محاولة مسجّلة على هذا الجهاز", "attempts on this device") + "</span></div>" +
      "</div></div>";

    var hist = "";
    if (store.attempts.length) {
      hist = '<section class="section tight"><div class="wrap"><h2>' + T("سجل المحاولات", "Attempt history") + "</h2>" +
        '<div class="ex-table-wrap"><table class="ex-table"><thead><tr><th>' + T("الامتحان", "Exam") + "</th><th>" +
        T("التاريخ", "Date") + "</th><th>" + T("النتيجة", "Score") + "</th><th>" + T("الوقت", "Time") + "</th><th></th></tr></thead><tbody>" +
        store.attempts.slice(0, 12).map(function (a) {
          return "<tr><td>" + esc(App.L(a.title)) + "</td><td>" + ltr(fmtDate(a.at)) + "</td><td>" +
            ltr(a.pct + "%") + " <span class=\"ex-mini " + (a.passed ? "pass" : "fail") + '">' +
            (a.passed ? T("ناجح", "pass") : T("راسب", "fail")) + "</span></td><td>" + ltr(mmss(a.ms / 1000)) + "</td><td>" +
            '<button class="mini-btn" data-retry="' + esc(a.exam) + '">' + T("أعد", "retry") + "</button></td></tr>";
        }).join("") + "</tbody></table></div>" +
        '<button class="mini-btn" id="exClear">' + T("امسح السجل على هذا الجهاز", "Clear this device's history") + "</button>" +
        "</div></section>";
    }

    var mockSec = '<section class="section tight"><div class="wrap"><h2>' + T("الامتحان الشامل", "Full mock") + "</h2>" +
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

    return head + stats + hist + mockSec + levelSec + trackSec + chapterSec;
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
    /* practice marks as you go: repaint this card only, so the page does not jump */
    if (S.mode === "practice") card.outerHTML = questionHtml(it, i);
  }

  function findBankItem(id) {
    var list = bankItems();
    for (var i = 0; i < list.length; i++) if (list[i].i === id) return list[i];
    return null;
  }

  document.addEventListener("change", function (e) {
    if (e.target && e.target.type === "radio" && e.target.closest(".ex-q")) answerRadio(e.target);
  });

  document.addEventListener("input", function (e) {
    if (e.target && e.target.id === "exSearch") filterChapters();
  });

  document.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;

    /* catalogue */
    if (b.id === "exClear") {
      if (!window.confirm(T("امسح كل سجل المحاولات على هذا الجهاز؟", "Clear every attempt recorded on this device?"))) return;
      store.attempts = [];
      saveStore();
      document.getElementById("main").innerHTML = catalogueHtml();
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
      var list = filtered(f).filter(function (it) { return it.k === "q" || it.n; });
      if (!list.length) return;
      var items = shuffle(list.slice(), mulberry(Date.now() % 100000)).slice(0, 15);
      startExam({ id: "drill", kind: "drill", n: items.length, min: 0,
        title: { ar: "تدريب", en: "Practice" },
        sub: { ar: items.length + " سؤالًا من نتائج البحث", en: items.length + " questions from your search" } },
        { mode: "practice", items: items });
      return;
    }
  });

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
    if (BANK_ALL) return BANK_ALL;
    var rank = { q: 0, b: 1, i: 2 };
    BANK_ALL = (B.items || []).concat(I.items || []);
    BANK_ALL.sort(function (a, b) {
      if (a.tr !== b.tr) return String(a.tr).localeCompare(String(b.tr));
      if (a.tt !== b.tt) return String(a.tt).localeCompare(String(b.tt), "ar");
      if (a.k !== b.k) return rank[a.k] - rank[b.k];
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

  function bankCard(it) {
    var isMcq = it.k === "q";
    var body;
    if (isMcq) {
      body = '<ul class="ex-opt-static">' + it.o.map(function (o, oi) {
        return '<li data-oi="' + oi + '">' + esc(o) + "</li>";
      }).join("") + "</ul>" +
        '<div class="ex-reveal" hidden><p class="ex-rv-line"><b>' + T("الإجابة", "Answer") + ":</b> " + esc(opt(it, it.a)) + "</p>" +
        (X(it) ? '<p class="ex-rv-exp">' + esc(X(it)) + "</p>" : "") + "</div>";
    } else {
      body = '<div class="ex-reveal" hidden>' +
        (it.h ? '<p class="ex-hint-line"><b>' + T("ما يبحث عنه المصحح", "What the marker looks for") + ":</b> " + esc(it.h) + "</p>" : "") +
        '<div class="ex-answer-body">' + esc(A(it)) + "</div></div>";
    }
    return '<article class="ex-bank-card" data-i="' + esc(it.i) + '">' +
      '<div class="ex-bank-meta"><a href="' + topicHref(it.t) + '">' + esc(it.tt) + "</a>" +
      '<span class="ex-dot">·</span><span>' + esc(tagLabel(it.g)) + "</span>" +
      '<span class="ex-dot">·</span><span>' + esc(kindLabel(it)) + "</span></div>" +
      '<p class="ex-bank-q">' + esc(Q(it)) + "</p>" + body +
      '<button class="mini-btn" data-reveal="' + esc(it.i) + '">' +
      (isMcq ? T("اعرض الإجابة والشرح", "Show the answer and explanation") : T("اعرض الإجابة النموذجية", "Show the model answer")) + "</button>" +
      "</article>";
  }

  Pages.bank = {
    render: function () {
      var f = filtersFromUrl();
      var list = filtered(f);
      var total = bankItems().length;
      var mcq = I.items.length, open = (B.items || []).length;
      var pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
      if (f.page > pages) f.page = pages;
      var slice = list.slice((f.page - 1) * PER_PAGE, f.page * PER_PAGE);

      var tracks = {};
      bankItems().forEach(function (it) { if (it.tr) tracks[it.tr] = 1; });
      var topics = (B.topics || []).slice().sort(function (a, b) { return String(a.title.ar).localeCompare(String(b.title.ar), "ar"); });

      var head = '<div class="page-head"><div class="wrap"><h1>' + T("بنك الأسئلة", "Question bank") + "</h1>" +
        '<p class="lede">' + T(
          "كل سؤال كتبناه على المنصة، بمصدره وفصله وشرح إجابته: " + App.fmt(total) + " سؤالًا على " + App.fmt(topics.length) + " فصلًا. ابحث، صفِّ، ثم تدرّب على ما تختاره.",
          "Every question we wrote, with its chapter and explanation: " + App.fmt(total) + " items across " + App.fmt(topics.length) + " chapters. Search, filter, then drill what you pick."
        ) + "</p></div></div>";

      var stats = '<div class="wrap"><div class="ex-stats">' +
        '<div class="ex-stat"><b>' + ltr(App.fmt(mcq)) + "</b><span>" + T("اختيار من متعدد", "multiple choice") + "</span></div>" +
        '<div class="ex-stat"><b>' + ltr(App.fmt(open)) + "</b><span>" + T("سؤال مفتوح ومقابلة", "open and interview") + "</span></div>" +
        '<div class="ex-stat"><b>' + ltr(App.fmt(topics.length)) + "</b><span>" + T("فصل", "chapters") + "</span></div>" +
        "</div></div>";

      var form = '<form class="ex-bank-form" action="bank.html" method="get">' +
        '<input type="search" name="q" value="' + esc(f.q) + '" placeholder="' + T("ابحث في الأسئلة والإجابات", "Search questions and answers") + '" aria-label="' + T("بحث", "Search") + '">' +
        '<select name="kind" aria-label="' + T("نوع السؤال", "Question type") + '">' +
        [["", T("كل الأنواع", "All types")], ["q", T("اختيار من متعدد", "Multiple choice")], ["b", T("سؤال مفتوح", "Open question")], ["i", T("مقابلة", "Interview")]].map(function (o) {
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

      return head + stats + '<section class="section tight"><div class="wrap">' + form + countLine +
        '<div id="exDrillBox"></div>' + listHtml + "</div></section>";
    },
    after: function () {}
  };

  /* --------------------------------------------------------------- boot */
  /* Answers survive a refresh: keep the draft in step with the tab. */
  window.addEventListener("beforeunload", function () { saveDraft(); });

  /* Expose the pieces the test page exercises. */
  window.ExamEngine = {
    specs: specs, specById: specById, poolOf: poolOf, pick: pick,
    grade: grade, store: store, norm: norm, matches: matches, filtered: filtered,
    attemptsOf: attemptsOf, bestOf: bestOf, startExam: startExam, finish: finish,
    session: function () { return S; }, mmss: mmss, PASS: PASS
  };
})();
