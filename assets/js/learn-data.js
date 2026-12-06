/* ==========================================================================
   The learner's own record, read once and computed from.
   Every number the analytics and the achievement surfaces show comes out of
   this file, and every value here is derived from what the platform stored on
   this device: the event log, the chapter progress, the level checks, the
   player and the exam attempts. Nothing is invented, and nothing is a guess:
   where a source is missing the model returns null and the page says so.
   ========================================================================== */
(function () {
  "use strict";

  var App = window.App;
  var D = (window.RafidData = {});

  function T(ar, en) { return App && App.lang === "en" ? en : ar; }
  function sget(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function store(k, empty) {
    var o = null;
    try { o = JSON.parse(sget(k) || "null"); } catch (e) { o = null; }
    return (o && typeof o === "object") ? o : empty;
  }
  function at(v) {
    if (!v) return null;
    if (typeof v === "number") return v;
    var t = Date.parse(v);
    return isNaN(t) ? null : t;
  }
  function dayKey(ms) {
    var d = new Date(ms), m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
  }
  function byAt(a, b) { return (a.at || 0) - (b.at || 0); }
  function nthDate(list, n) {
    var sorted = list.filter(function (x) { return x !== null && x !== undefined; }).sort(function (a, b) { return a - b; });
    return sorted.length >= n ? sorted[n - 1] : null;
  }

  /* ---------- the platform's own structures ---------- */
  D.builtTopics = function () {
    return (window.TOPICS || []).filter(function (t) { return t.status === "built"; });
  };
  D.trackTitle = function (id) {
    if (id === "_general") return T("صفحات عامة (بلا تخصص)", "General pages (no specialty)");
    var tr = window.App && App.track ? App.track(id) : null;
    return tr ? App.L(tr.title) : id;
  };
  D.topicTitle = function (id) {
    var t = App && App.topic ? App.topic(id) : null;
    return t ? App.L(t.title) : id;
  };
  D.topicTrack = function (id) {
    var t = App && App.topic ? App.topic(id) : null;
    return t ? t.track : "";
  };

  /* ---------- raw sources ---------- */
  D.sources = function () {
    return {
      events: store("rafid.events.v1", { events: [], days: {} }),
      time: store("rafid.time.v1", { byTrack: {}, byDay: {}, total: 0 }),
      progress: store("rafid.progress.v2", { topics: {} }),
      checks: store("rafid.levels.v1", {}),
      player: store("rafid.player.v1", { done: {}, notes: {}, history: [] }),
      exams: store("rafid.exams.v1", { attempts: [] })
    };
  };

  /* ---------- lessons finished, per specialty ---------- */
  D.lessons = function () {
    var src = D.sources();
    var done = {};
    Object.keys(src.player.done || {}).forEach(function (tid) {
      done[tid] = at((src.player.done[tid] || {}).at);
    });
    (src.events.events || []).forEach(function (e) {
      if (e.t !== "lesson_done" || !e.topic) return;
      var cur = done[e.topic];
      if (cur === undefined || (e.at && cur && e.at < cur)) done[e.topic] = e.at || null;
      else if (cur === undefined) done[e.topic] = e.at || null;
    });

    var built = D.builtTopics();
    var perTrack = {};
    (window.TRACKS || []).forEach(function (tr) {
      perTrack[tr.id] = { track: tr.id, title: D.trackTitle(tr.id), total: 0, done: 0 };
    });
    built.forEach(function (t) {
      var row = perTrack[t.track];
      if (!row) row = perTrack[t.track] = { track: t.track, title: D.trackTitle(t.track), total: 0, done: 0 };
      row.total++;
      if (done[t.id] !== undefined) row.done++;
    });
    var rows = Object.keys(perTrack).map(function (k) { return perTrack[k]; })
      .filter(function (r) { return r.total > 0; })
      .sort(function (a, b) { return b.total - a.total; });

    return {
      done: done,
      count: Object.keys(done).length,
      total: built.length,
      byTrack: rows
    };
  };

  /* ---------- chapter attempts: quiz and chapter exam ---------- */
  D.chapterAttempts = function () {
    var src = D.sources();
    var out = [], seen = {};
    (src.events.events || []).forEach(function (e) {
      if (e.t !== "quiz" || !e.topic) return;
      var lvl = e.level === 2 ? 2 : 1;
      seen[e.topic + "|" + lvl] = true;
      out.push({
        at: e.at || null, kind: lvl === 1 ? "quiz" : "exam", topic: e.topic,
        track: D.topicTrack(e.topic), score: e.score, total: e.total,
        wrong: Math.max(0, (e.total || 0) - (e.score || 0)),
        passed: !!e.passed, source: "event", measured: true
      });
    });
    Object.keys(src.progress.topics || {}).forEach(function (tid) {
      var rec = src.progress.topics[tid] || {};
      Object.keys(rec.levels || {}).forEach(function (n) {
        var L = rec.levels[n];
        if (n === "3" || !L) return;
        if (L.best === null || L.best === undefined || !L.at) return;
        var lvl = n === "1" ? 1 : 2;
        if (seen[tid + "|" + lvl]) return;   /* the event log already has this attempt */
        out.push({
          at: at(L.at), kind: lvl === 1 ? "quiz" : "exam", topic: tid,
          track: D.topicTrack(tid), score: L.best, total: L.total,
          wrong: null, passed: !!L.passed, source: "record", measured: false
        });
      });
    });
    return out.sort(byAt);
  };

  /* ---------- mock exams from the exam engine ---------- */
  D.examAttempts = function () {
    var src = D.sources();
    return (src.exams.attempts || []).map(function (a) {
      return {
        at: at(a.at), kind: "mock", exam: a.exam, title: a.title,
        pct: a.pct, score: a.score, total: a.total, passed: a.passed,
        byTopic: a.byTopic || {}, ms: a.ms
      };
    }).filter(function (a) { return a.at; }).sort(byAt);
  };

  /* ---------- everything on one time axis, for the score chart ---------- */
  D.scoreSeries = function () {
    var chapters = D.chapterAttempts().filter(function (a) { return a.total > 0; })
      .map(function (a) {
        return { at: a.at, pct: Math.round((a.score / a.total) * 100), kind: a.kind,
                 label: D.topicTitle(a.topic) };
      });
    var mocks = D.examAttempts().map(function (a) {
      return { at: a.at, pct: a.pct, kind: "mock", label: App.L(a.title || "") };
    });
    return { chapters: chapters, mocks: mocks };
  };

  /* ---------- weakest chapters by measured error rate ---------- */
  D.chapterErrors = function () {
    var m = {};
    function bump(tid, answered, wrong) {
      if (!tid || !answered) return;
      var e = m[tid] || (m[tid] = { topic: tid, answered: 0, wrong: 0 });
      e.answered += answered;
      e.wrong += wrong || 0;
    }
    (D.sources().events.events || []).forEach(function (e) {
      if (e.t !== "quiz") return;
      bump(e.topic, e.total, Math.max(0, (e.total || 0) - (e.score || 0)));
    });
    D.examAttempts().forEach(function (a) {
      Object.keys(a.byTopic).forEach(function (tid) {
        var x = a.byTopic[tid] || {};
        bump(tid, x.total, x.wrong);
      });
    });
    return Object.keys(m).map(function (k) {
      var e = m[k];
      e.rate = e.answered ? e.wrong / e.answered : 0;
      e.title = D.topicTitle(e.topic);
      e.track = D.topicTrack(e.topic);
      e.trackTitle = D.trackTitle(e.track);
      return e;
    }).sort(function (a, b) {
      if (b.rate !== a.rate) return b.rate - a.rate;
      return b.wrong - a.wrong;
    });
  };

  /* ---------- measured reading time per specialty ---------- */
  D.timeByTrack = function () {
    var t = D.sources().time;
    return Object.keys(t.byTrack || {}).map(function (k) {
      return { track: k, title: D.trackTitle(k), seconds: t.byTrack[k] || 0 };
    }).sort(function (a, b) { return b.seconds - a.seconds; });
  };
  D.totalSeconds = function () { return D.sources().time.total || 0; };

  /* ---------- days with real activity ---------- */
  D.activityDays = function () {
    var src = D.sources(), days = {};
    function mark(ms) { if (ms) days[dayKey(ms)] = true; }
    Object.keys(src.events.days || {}).forEach(function (k) { days[k] = true; });
    Object.keys(src.time.byDay || {}).forEach(function (k) {
      var sum = 0, b = src.time.byDay[k] || {};
      Object.keys(b).forEach(function (x) { sum += b[x]; });
      if (sum >= 60) days[k] = true;
    });
    D.examAttempts().forEach(function (a) { mark(a.at); });
    D.chapterAttempts().forEach(function (a) { mark(a.at); });
    Object.keys(src.progress.topics || {}).forEach(function (tid) {
      var lv = (src.progress.topics[tid] || {}).levels || {};
      Object.keys(lv).forEach(function (n) { if (lv[n]) mark(at(lv[n].at)); });
    });
    Object.keys(src.checks || {}).forEach(function (id) { mark(at((src.checks[id] || {}).at)); });
    Object.keys(src.player.done || {}).forEach(function (tid) { mark(at((src.player.done[tid] || {}).at)); });
    return days;
  };

  D.streak = function () {
    var days = D.activityDays();
    var keys = Object.keys(days).sort();
    if (!keys.length) return { current: 0, longest: 0, today: false, days: days, lastDay: null };
    function ms(k) { var p = k.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]).getTime(); }
    var longest = 1, run = 1;
    for (var i = 1; i < keys.length; i++) {
      if (ms(keys[i]) - ms(keys[i - 1]) === 86400000) run++;
      else run = 1;
      if (run > longest) longest = run;
    }
    var todayK = dayKey(Date.now());
    var yesterdayK = dayKey(Date.now() - 86400000);
    var current = 0;
    var start = days[todayK] ? todayK : (days[yesterdayK] ? yesterdayK : null);
    if (start) {
      var d = ms(start);
      while (days[dayKey(d)]) { current++; d -= 86400000; }
    }
    return { current: current, longest: longest, today: !!days[todayK], days: days, lastDay: keys[keys.length - 1] };
  };

  /* ---------- experience points, all from recorded completions ---------- */
  var XP = {
    lesson: 20,      /* a chapter's lesson reached its last slide */
    quiz: 15,        /* the chapter's short test passed */
    exam: 25,        /* the chapter's exam passed */
    check: 60,       /* a level check passed */
    day: 5           /* each day with real activity */
  };
  D.XP_RULES = XP;

  D.xp = function () {
    var src = D.sources();
    var lessons = D.lessons();

    var quizPass = {}, examPass = {}, checkPass = {}, quizDate = {}, examDate = {}, checkDate = {};
    D.chapterAttempts().forEach(function (a) {
      if (!a.passed) return;
      var bag = a.kind === "quiz" ? quizPass : examPass;
      var dates = a.kind === "quiz" ? quizDate : examDate;
      if (!bag[a.topic]) { bag[a.topic] = true; dates[a.topic] = a.at; }
      else if (a.at && dates[a.topic] && a.at < dates[a.topic]) dates[a.topic] = a.at;
    });
    Object.keys(src.checks || {}).forEach(function (id) {
      var r = src.checks[id] || {};
      if (r.passed) { checkPass[id] = true; checkDate[id] = at(r.at); }
    });
    var days = D.activityDays();
    var dayList = Object.keys(days).sort();

    var parts = [
      { key: "lesson", label: T("دروس أكملتها", "Lessons finished"), count: lessons.count, each: XP.lesson },
      { key: "quiz", label: T("اختبارات فصل مجتازة", "Chapter tests passed"), count: Object.keys(quizPass).length, each: XP.quiz },
      { key: "exam", label: T("امتحانات فصل مجتازة", "Chapter exams passed"), count: Object.keys(examPass).length, each: XP.exam },
      { key: "check", label: T("امتحانات مستوى مجتازة", "Level checks passed"), count: Object.keys(checkPass).length, each: XP.check },
      { key: "day", label: T("أيام نشاط", "Days with activity"), count: dayList.length, each: XP.day }
    ];
    var total = 0;
    parts.forEach(function (p) { p.total = p.count * p.each; total += p.total; });
    return {
      total: total, parts: parts,
      lessons: lessons, quizPass: quizPass, examPass: examPass, checkPass: checkPass,
      quizDate: quizDate, examDate: examDate, checkDate: checkDate, dayList: dayList
    };
  };

  /* ---------- the six-level spine, as a ladder for XP ---------- */
  var LADDER = [0, 250, 700, 1400, 2400, 3800];
  D.LADDER = LADDER;

  D.levelInfo = function () {
    var xp = D.xp().total;
    var six = window.LEVELS6 || [];
    var idx = 0;
    for (var i = 0; i < LADDER.length; i++) if (xp >= LADDER[i]) idx = i;
    var cur = six[idx] || null;
    var next = six[idx + 1] || null;
    var floor = LADDER[idx] || 0;
    var ceil = next ? LADDER[idx + 1] : null;

    /* what the level covers, and how much of it this learner has finished */
    var lessons = D.lessons();
    var covered = 0, finished = 0;
    if (cur && cur.domains && cur.domains.length) {
      D.builtTopics().forEach(function (t) {
        if (cur.domains.indexOf(t.track) === -1) return;
        covered++;
        if (lessons.done[t.id] !== undefined) finished++;
      });
    }
    return {
      index: idx, level: cur, next: next, xp: xp,
      floor: floor, ceil: ceil,
      into: xp - floor,
      span: ceil === null ? null : ceil - floor,
      toNext: ceil === null ? null : Math.max(0, ceil - xp),
      covered: covered, finished: finished
    };
  };

  /* ---------- badges: each one is a fact about the record ---------- */
  D.badges = function () {
    var xp = D.xp();
    var lessons = xp.lessons;
    var src = D.sources();
    var out = [];

    var lessonDates = Object.keys(lessons.done).map(function (k) { return lessons.done[k]; });
    var quizDates = Object.keys(xp.quizPass).map(function (k) { return xp.quizDate[k]; });
    var examDates = Object.keys(xp.examPass).map(function (k) { return xp.examDate[k]; });
    var checkDates = Object.keys(xp.checkPass).map(function (k) { return xp.checkDate[k]; });

    /* chapters whose three levels are all passed */
    var fullDates = [];
    Object.keys(src.progress.topics || {}).forEach(function (tid) {
      var lv = (src.progress.topics[tid] || {}).levels || {};
      var all = [1, 2, 3].every(function (n) { return lv[n] && lv[n].passed; });
      if (all) {
        var d = [1, 2, 3].map(function (n) { return at(lv[n].at); }).filter(Boolean);
        fullDates.push(d.length ? Math.max.apply(null, d) : null);
      }
    });
    /* questions answered, cumulative, for the hundred-question badge */
    var attempts = D.chapterAttempts().concat(D.examAttempts().map(function (a) {
      return { at: a.at, total: a.total, kind: "mock" };
    })).sort(byAt);
    var answered = 0, hundredAt = null;
    attempts.forEach(function (a) {
      answered += a.total || 0;
      if (hundredAt === null && answered >= 100) hundredAt = a.at;
    });

    /* a perfect score */
    var perfectAt = null;
    D.chapterAttempts().forEach(function (a) {
      if (a.total > 0 && a.score === a.total && (perfectAt === null || (a.at && a.at < perfectAt))) perfectAt = a.at;
    });
    D.examAttempts().forEach(function (a) {
      if (a.pct === 100 && (perfectAt === null || (a.at && a.at < perfectAt))) perfectAt = a.at;
    });

    /* streaks, dated when the run reached its length */
    function streakDate(n) {
      var keys = Object.keys(D.activityDays()).sort();
      if (!keys.length) return null;
      function ms(k) { var p = k.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]).getTime(); }
      var run = 1;
      if (n === 1) return ms(keys[0]);
      for (var i = 1; i < keys.length; i++) {
        if (ms(keys[i]) - ms(keys[i - 1]) === 86400000) run++;
        else run = 1;
        if (run >= n) return ms(keys[i]);
      }
      return null;
    }

    function badge(id, title, desc, got, at, progress) {
      out.push({ id: id, title: title, desc: desc, earned: !!got, at: got ? at : null, progress: progress || null });
    }

    badge("first-lesson", T("الدرس الأول", "First lesson"), T("أكملت درسًا واحدًا حتى آخر شريحة.", "You finished one lesson to its last slide."),
      lessonDates.length >= 1, nthDate(lessonDates, 1), { n: Math.min(lessonDates.length, 1), total: 1 });
    badge("five-lessons", T("خمسة دروس", "Five lessons"), T("خمسة دروس مكتملة.", "Five lessons finished."),
      lessonDates.length >= 5, nthDate(lessonDates, 5), { n: Math.min(lessonDates.length, 5), total: 5 });
    badge("twenty-lessons", T("عشرون درسًا", "Twenty lessons"), T("عشرون درسًا مكتملة.", "Twenty lessons finished."),
      lessonDates.length >= 20, nthDate(lessonDates, 20), { n: Math.min(lessonDates.length, 20), total: 20 });
    badge("first-quiz", T("أول اختبار", "First test"), T("اجتزت أول اختبار قصير لفصل.", "You passed a chapter's short test."),
      quizDates.length >= 1, nthDate(quizDates, 1), { n: Math.min(quizDates.length, 1), total: 1 });
    badge("ten-quizzes", T("عشرة اختبارات", "Ten tests"), T("عشرة اختبارات فصل مجتازة.", "Ten chapter tests passed."),
      quizDates.length >= 10, nthDate(quizDates, 10), { n: Math.min(quizDates.length, 10), total: 10 });
    badge("first-exam", T("أول امتحان فصل", "First chapter exam"), T("اجتزت امتحان فصل كاملًا.", "You passed a full chapter exam."),
      examDates.length >= 1, nthDate(examDates, 1), { n: Math.min(examDates.length, 1), total: 1 });
    badge("first-check", T("أول امتحان مستوى", "First level check"), T("اجتزت امتحان مستوى من مستويات المسار.", "You passed a level check."),
      checkDates.length >= 1, nthDate(checkDates, 1), { n: Math.min(checkDates.length, 1), total: 1 });
    badge("three-checks", T("ثلاثة مستويات", "Three levels"), T("ثلاثة امتحانات مستوى مجتازة.", "Three level checks passed."),
      checkDates.length >= 3, nthDate(checkDates, 3), { n: Math.min(checkDates.length, 3), total: 3 });
    badge("chapter-complete", T("فصل كامل", "Chapter complete"), T("فصل اجتزت مستوياته الثلاثة.", "A chapter with all three levels passed."),
      fullDates.length >= 1, nthDate(fullDates, 1), { n: Math.min(fullDates.length, 1), total: 1 });
    badge("five-chapters", T("خمسة فصول كاملة", "Five chapters"), T("خمسة فصول بمستوياتها الثلاثة.", "Five chapters with all three levels."),
      fullDates.length >= 5, nthDate(fullDates, 5), { n: Math.min(fullDates.length, 5), total: 5 });
    badge("perfect", T("بلا خطأ", "No mistakes"), T("محاولة كاملة بلا إجابة خاطئة.", "One attempt with every answer right."),
      !!perfectAt, perfectAt, null);
    badge("streak-3", T("ثلاثة أيام متتابعة", "Three days running"), T("نشاط في ثلاثة أيام متتابعة.", "Activity three days in a row."),
      D.streak().longest >= 3, streakDate(3), { n: Math.min(D.streak().longest, 3), total: 3 });
    badge("streak-7", T("سبعة أيام متتابعة", "Seven days running"), T("أسبوع كامل بلا انقطاع.", "A full week without a gap."),
      D.streak().longest >= 7, streakDate(7), { n: Math.min(D.streak().longest, 7), total: 7 });
    badge("streak-30", T("ثلاثون يومًا", "Thirty days"), T("شهر من النشاط المتتابع.", "A month of daily activity."),
      D.streak().longest >= 30, streakDate(30), { n: Math.min(D.streak().longest, 30), total: 30 });
    badge("hundred-questions", T("مئة سؤال", "One hundred questions"), T("أجبت على مئة سؤال في اختبارات وامتحانات.", "A hundred questions answered in tests and exams."),
      answered >= 100, hundredAt, { n: Math.min(answered, 100), total: 100 });

    return out;
  };

  /* ---------- what to study next, with the reason ---------- */
  D.nextSteps = function (limit) {
    var out = [];
    var lessons = D.lessons();
    var attempts = D.chapterAttempts();
    var src = D.sources();

    function has(pred) { return out.some(pred); }

    /* 1. a chapter test that was failed and not yet passed */
    var byTopicLvl = {};
    attempts.forEach(function (a) {
      var k = a.topic + "|" + a.kind;
      var cur = byTopicLvl[k];
      if (!cur) { byTopicLvl[k] = { topic: a.topic, kind: a.kind, at: a.at, score: a.score, total: a.total, passed: a.passed }; return; }
      if (a.passed) cur.passed = true;
      if (a.at && (!cur.at || a.at > cur.at)) { cur.at = a.at; cur.score = a.score; cur.total = a.total; }
    });
    Object.keys(byTopicLvl).forEach(function (k) {
      var a = byTopicLvl[k];
      if (a.passed || !a.total) return;
      if (out.length >= limit) return;
      var need = Math.ceil((a.kind === "quiz" ? 0.8 : 0.7) * a.total);
      out.push({
        kind: "retry", topic: a.topic, title: D.topicTitle(a.topic),
        href: "topic.html?topic=" + a.topic + "&level=" + (a.kind === "quiz" ? 1 : 2),
        cta: T("أعد المحاولة", "Try again"),
        reason: T("أفضل نتيجة " + a.score + " من " + a.total + "، والحد " + need + ".",
                  "Best is " + a.score + " of " + a.total + "; the pass mark is " + need + ".")
      });
    });

    /* 2. the weakest chapter by measured error rate */
    var errs = D.chapterErrors();
    for (var i = 0; i < errs.length && out.length < limit; i++) {
      var e = errs[i];
      if (e.answered < 3 || e.wrong === 0) continue;
      if (has(function (s) { return s.topic === e.topic; })) continue;
      out.push({
        kind: "weak", topic: e.topic, title: e.title,
        href: "topic.html?topic=" + e.topic + "&level=1",
        cta: T("راجع الفصل", "Review the chapter"),
        reason: T("أعلى نسبة خطأ: " + e.wrong + " من " + e.answered + " إجابة (" + Math.round(e.rate * 100) + "٪).",
                  "Highest error rate: " + e.wrong + " of " + e.answered + " answers (" + Math.round(e.rate * 100) + "%).")
      });
    }

    /* 3. the next chapter in the open level that was never opened */
    var SP = window.SPINE || { levels: {}, core: [] };
    var order = (SP.core || []).concat(Object.keys(SP.levels).filter(function (id) {
      return (SP.core || []).indexOf(id) === -1;
    }));
    for (var j = 0; j < order.length && out.length < limit; j++) {
      var L = SP.levels[order[j]];
      if (!L) continue;
      var locked = App && App.spine && App.spine.state ? App.spine.state(order[j]) === "locked" : false;
      if (locked) continue;
      var ts = L.topics || [];
      for (var k = 0; k < ts.length && out.length < limit; k++) {
        var tid = ts[k];
        if (lessons.done[tid] !== undefined) continue;
        if (has(function (s) { return s.topic === tid; })) continue;
        var started = !!(src.progress.topics[tid]);
        out.push({
          kind: started ? "continue" : "start", topic: tid, title: D.topicTitle(tid),
          href: "player.html?lvl=" + order[j] + "&t=" + tid,
          cta: started ? T("أكمل الدرس", "Continue the lesson") : T("ابدأ الدرس", "Start the lesson"),
          reason: started
            ? T("بدأت هذا الفصل ولم تُكمل درسه. المستوى " + order[j] + " مفتوح.",
                "You started this chapter and did not finish its lesson. Level " + order[j] + " is open.")
            : T("أول فصل لم تبدأه في المستوى " + order[j] + " المفتوح.",
                "The first chapter you have not started in open level " + order[j] + ".")
        });
      }
    }

    /* 4. a level check that is open and not passed */
    if (out.length < limit && App && App.spine) {
      order.forEach(function (id) {
        if (out.length >= limit) return;
        if (App.spine.state(id) !== "open") return;
        var L = SP.levels[id];
        if (!L || !(L.topics || []).length) return;
        var allDone = L.topics.every(function (t) { return lessons.done[t] !== undefined; });
        if (!allDone) return;
        out.push({
          kind: "check", level: id, title: App.lang === "en" ? L.en : L.ar,
          href: "level.html?lvl=" + id, cta: T("امتحان المستوى", "Take the level check"),
          reason: T("أنهيت دروس هذا المستوى ولم تجتز امتحانه بعد.", "You finished this level's lessons and have not passed its check.")
        });
      });
    }

    return out.slice(0, limit);
  };
})();
