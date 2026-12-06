/* ==========================================================================
   Instructor studio, local mode.
   One chapter, written in the platform's own shape: a lesson at level one,
   a worked example and a test at level two, a decision case at level three.
   The draft lives in this browser, the preview is rendered by the same
   components the learner sees, and the export is a file the repo can take.
   It publishes nothing: there is no server to publish to.
   ========================================================================== */
(function () {
  "use strict";

  var App = window.App;
  var Pages = (window.Pages = window.Pages || {});

  var KEY = "rafid.studio.v1";
  var ID_RE = /^[a-z][a-z0-9-]{2,30}$/;

  function T(ar, en) { return App.lang === "en" ? en : ar; }
  function esc(s) { return App.esc(s); }
  function ltr(v) { return '<span class="lm-num">' + esc(v) + "</span>"; }

  /* --------------------------------------------------------------- storage */
  function sget(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }

  function blank() {
    return {
      id: "",
      track: (window.TRACKS && window.TRACKS[0] && window.TRACKS[0].id) || "water-science",
      title: "", summary: "", minutes: 15,
      goal1: "", goal2: "", goal3: "",
      intro: "",
      blocks: [
        { t: "h", text: "" },
        { t: "p", text: "" },
        { t: "formula", lines: [], cap: "" }
      ],
      intro2: "",
      intro3: "",
      example: {
        title: "", lead: "",
        given: [{ k: "", v: "" }],
        steps: [{ h: "", calc: [], note: "" }],
        verdict: ""
      },
      quiz: [
        { target: "quiz", q: "", options: ["", "", ""], answer: 0, tag: "concept", explain: "" },
        { target: "exam", q: "", options: ["", "", ""], answer: 0, tag: "concept", explain: "" }
      ],
      decision: { title: "", scenario: "", roles: [], steps: [], record: [], good: "" },
      updated: null
    };
  }

  function loadAll() {
    var o = null;
    try { o = JSON.parse(sget(KEY) || "null"); } catch (e) { o = null; }
    if (!o || typeof o !== "object" || !o.drafts) o = { v: 1, drafts: {}, current: null };
    return o;
  }
  function saveAll(o) { sset(KEY, JSON.stringify(o)); }

  var db = loadAll();
  var draft = db.current && db.drafts[db.current] ? db.drafts[db.current] : null;
  if (!draft) {
    draft = blank();
    draft.key = "d1";
    db.drafts[draft.key] = draft;
    db.current = draft.key;
  }
  draft.key = draft.key || db.current || "d1";
  if (!draft.blocks) draft.blocks = [];
  if (!draft.example) draft.example = blank().example;
  if (!draft.quiz) draft.quiz = [];
  if (!draft.decision) draft.decision = blank().decision;

  var saveTimer = null;
  function persist(now) {
    draft.updated = Date.now();
    db.drafts[draft.key] = draft;
    db.current = draft.key;
    if (now) { saveAll(db); return; }
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(function () { saveAll(db); }, 350);
  }

  /* ------------------------------------------------------------ path set */
  function get(path) {
    var parts = path.split("."), cur = draft, i;
    for (i = 0; i < parts.length; i++) {
      if (cur === null || cur === undefined) return "";
      cur = cur[parts[i]];
    }
    return cur;
  }
  function set(path, value) {
    var parts = path.split("."), cur = draft, i;
    for (i = 0; i < parts.length - 1; i++) {
      var k = parts[i];
      if (cur[k] === null || cur[k] === undefined) cur[k] = /^\d+$/.test(parts[i + 1]) ? [] : {};
      cur = cur[k];
    }
    cur[parts[parts.length - 1]] = value;
  }

  /* --------------------------------------------------------- the content */
  function blockToContent(b) {
    if (b.t === "h") return { t: "h", ar: b.text || "", en: "" };
    if (b.t === "p") return { t: "p", ar: b.text || "", en: "" };
    if (b.t === "ul") return { t: "ul", items: (b.items || []).filter(function (x) { return x; }).map(function (x) { return { ar: x, en: "" }; }) };
    if (b.t === "formula") return { t: "formula", lines: (b.lines || []).filter(function (x) { return x; }), cap: { ar: b.cap || "", en: "" }, noteKind: "ours" };
    return { t: "p", ar: "", en: "" };
  }

  function quizItems(target) {
    return draft.quiz.filter(function (q) { return (q.target || "quiz") === target; });
  }

  function content() {
    var quiz = quizItems("quiz").map(function (q) {
      return {
        kind: "studio", q: { ar: q.q || "", en: "" },
        options: (q.options || []).filter(function (o) { return o; }).map(function (o) { return { ar: o, en: "" }; }),
        answer: q.answer || 0, tag: q.tag || "concept",
        explain: { ar: q.explain || "", en: "" }
      };
    });
    var exam = quizItems("exam").map(function (q) {
      return {
        kind: "studio", q: { ar: q.q || "", en: "" },
        options: (q.options || []).filter(function (o) { return o; }).map(function (o) { return { ar: o, en: "" }; }),
        answer: q.answer || 0, tag: q.tag || "concept",
        explain: { ar: q.explain || "", en: "" }
      };
    });
    var bank = quiz.concat(exam).map(function (q) {
      return { tag: q.tag, q: q.q, a: q.options[q.answer] || { ar: "", en: "" } };
    });
    var formulas = draft.blocks.filter(function (b) { return b.t === "formula"; }).length;

    return {
      id: draft.id || "untitled",
      track: draft.track,
      title: { ar: draft.title || "", en: "" },
      summary: { ar: draft.summary || "", en: "" },
      minutes: Number(draft.minutes) || 0,
      levels: [
        {
          n: 1, kind: "understand",
          goal: { ar: draft.goal1 || "", en: "" },
          lesson: { intro: { ar: draft.intro || "", en: "" }, blocks: draft.blocks.map(blockToContent) },
          quiz: quiz
        },
        {
          n: 2, kind: "compute",
          goal: { ar: draft.goal2 || "", en: "" },
          lesson: { intro: { ar: draft.intro2 || "", en: "" }, blocks: [] },
          example: {
            title: { ar: draft.example.title || "", en: "" },
            lead: { ar: draft.example.lead || "", en: "" },
            given: (draft.example.given || []).filter(function (g) { return g.k || g.v; })
              .map(function (g) { return { k: { ar: g.k || "", en: "" }, v: g.v || "" }; }),
            steps: (draft.example.steps || []).filter(function (s) { return s.h || (s.calc || []).length; })
              .map(function (s) {
                return { h: { ar: s.h || "", en: "" }, calc: (s.calc || []).filter(function (x) { return x; }), note: s.note || "" };
              }),
            verdict: { ar: draft.example.verdict || "", en: "" }
          },
          exam: { intro: { ar: "", en: "" }, questions: exam }
        },
        {
          n: 3, kind: "decide",
          goal: { ar: draft.goal3 || "", en: "" },
          lesson: { intro: { ar: draft.intro3 || "", en: "" }, blocks: [] },
          decision: {
            title: { ar: draft.decision.title || "", en: "" },
            scenario: { ar: draft.decision.scenario || "", en: "" },
            roles: (draft.decision.roles || []).filter(function (x) { return x; }).map(function (x) { return { ar: x, en: "" }; }),
            steps: (draft.decision.steps || []).filter(function (x) { return x; }).map(function (x) { return { ar: x, en: "" }; }),
            record: (draft.decision.record || []).filter(function (x) { return x; }).map(function (x) { return { ar: x, en: "" }; }),
            good: { ar: draft.decision.good || "", en: "" }
          },
          interview: []
        }
      ],
      counts: { terms: 0, formulas: formulas, examples: 1, figures: 0 },
      bank: bank,
      related: [],
      source: { file: "topic-" + (draft.id || "untitled") + ".js", hash: "", kind: "instructor studio" }
    };
  }

  function hash12(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    var out = (h >>> 0).toString(16);
    while (out.length < 8) out = "0" + out;
    return out + (s.length % 4096).toString(16);
  }

  /* ---------------------------------------------------------- validation */
  function validate() {
    var out = [];
    function need(ok, msg) { out.push({ ok: !!ok, msg: msg }); }
    var existing = {};
    (window.TOPICS || []).forEach(function (t) { existing[t.id] = true; });

    need(ID_RE.test(draft.id || ""), T("المعرّف: حروف لاتينية صغيرة وأرقام وشرطات، ٣ أحرف على الأقل.", "Identifier: lowercase latin, digits and dashes, at least three characters."));
    need(!existing[draft.id], T("المعرّف غير مستخدم في المنهج الحالي.", "The identifier is not already used in the curriculum."));
    need(!!(App.track(draft.track)), T("التخصص موجود في المنهج.", "The specialty exists in the curriculum."));
    need(!!(draft.title || "").trim(), T("عنوان الفصل مكتوب.", "The chapter title is written."));
    need(!!(draft.summary || "").trim(), T("ملخص الفصل مكتوب.", "The chapter summary is written."));
    need(Number(draft.minutes) > 0, T("زمن القراءة بالدقائق أكبر من صفر.", "Reading minutes is above zero."));
    need(!!(draft.goal1 || "").trim(), T("هدف المستوى الأول مكتوب.", "Level one's goal is written."));
    need(!!(draft.intro || "").trim(), T("مقدمة الدرس مكتوبة.", "The lesson introduction is written."));
    need(draft.blocks.filter(function (b) {
      return (b.t === "h" || b.t === "p") ? !!b.text : (b.t === "ul" ? (b.items || []).length : (b.lines || []).length);
    }).length >= 2, T("الدرس فيه قسمان على الأقل (عنوان وفقرة، أو معادلة).", "The lesson has at least two sections (a heading and a paragraph, or a formula)."));
    need(!!(draft.example.title || "").trim() && !!(draft.example.lead || "").trim(), T("المثال المحلول: عنوان ومعطيات مكتوبة.", "Worked example: a title and the given data."));
    need((draft.example.given || []).filter(function (g) { return g.k && g.v; }).length >= 1, T("المثال فيه سطر معطيات واحد على الأقل بقيمة.", "The example has at least one given row with a value."));
    need((draft.example.steps || []).filter(function (s) { return s.h && (s.calc || []).length; }).length >= 1, T("المثال فيه خطوة واحدة على الأقل بعنوان وسطر حساب.", "The example has at least one step with a heading and a calculation line."));
    need(!!(draft.example.verdict || "").trim(), T("نتيجة المثال مكتوبة.", "The example's verdict is written."));
    need(quizItems("quiz").length >= 1, T("سؤال واحد على الأقل في اختبار المستوى الأول.", "At least one question in level one's test."));
    need(quizItems("exam").length >= 1, T("سؤال واحد على الأقل في امتحان المستوى الثاني.", "At least one question in level two's exam."));
    draft.quiz.forEach(function (q, i) {
      var label = T("سؤال " + (i + 1), "Question " + (i + 1));
      var opts = (q.options || []).filter(function (o) { return (o || "").trim(); });
      need(!!(q.q || "").trim(), label + ": " + T("نص السؤال مكتوب.", "the question text is written."));
      need(opts.length >= 2, label + ": " + T("خياران على الأقل.", "at least two options."));
      need(!!(q.options[q.answer] || "").trim(), label + ": " + T("الخيار الصحيح غير فارغ.", "the correct option is not empty."));
      need(!!(q.explain || "").trim(), label + ": " + T("شرح الإجابة مكتوب (المنصة تشرح كل إجابة).", "the explanation is written (the platform explains every answer)."));
    });
    need(!!(draft.decision.title || "").trim() && !!(draft.decision.scenario || "").trim(), T("حالة القرار: عنوان وسياق مكتوبان.", "Decision case: a title and a scenario."));
    need((draft.decision.roles || []).filter(function (x) { return x; }).length >= 2, T("حالة القرار: دوران على الأقل.", "Decision case: at least two roles."));
    need((draft.decision.steps || []).filter(function (x) { return x; }).length >= 1, T("حالة القرار: خطوة واحدة على الأقل.", "Decision case: at least one step."));
    need((draft.decision.record || []).filter(function (x) { return x; }).length >= 1, T("حالة القرار: ما يجب أن تظهره المذكرة.", "Decision case: what the note must contain."));
    need(!!(draft.decision.good || "").trim(), T("حالة القرار: معيار القرار مكتوب.", "Decision case: the test of a good decision."));
    return out;
  }

  function exports() {
    var c = content();
    var json = JSON.stringify(c, null, 1);
    c.source.hash = hash12(json);
    json = JSON.stringify(c, null, 1);
    var js = "/* " + (c.title.ar || "") + " — written in the instructor studio, local mode. */\n" +
      "window.TOPIC_CONTENT = window.TOPIC_CONTENT || {};\n\n" +
      "window.TOPIC_CONTENT[" + JSON.stringify(c.id) + "] = " + json + ";\n";
    var entry = {
      id: c.id, track: c.track, level: 1, status: "built", min: c.minutes,
      title: c.title, summary: c.summary, outline: []
    };
    return {
      content: c,
      json: json,
      js: js,
      entry: "window.TOPICS.push(" + JSON.stringify(entry, null, 2) + ");"
    };
  }

  /* ------------------------------------------------------------- preview */
  var tab = "lesson";
  var deckIdx = { lesson: 0, example: 0 };
  var deckRef = { lesson: null, example: null };

  function previewPane() {
    var P = App.topicParts || {};
    var c = content();
    if (tab === "lesson") {
      return '<div class="block-head" style="margin-top:0"><h2>' + esc(T("هدف المستوى", "Level goal")) + "</h2>" +
        '<span class="count">' + esc(T("المستوى الأول", "Level 1")) + "</span></div>" +
        '<p class="block-intro">' + esc(c.levels[0].goal.ar || T("لم يُكتب الهدف بعد.", "No goal written yet.")) + "</p>" +
        '<div class="deck" id="pvDeck"></div>';
    }
    if (tab === "example") {
      return '<div class="block-head" style="margin-top:0"><h2>' + esc(T("المثال المحلول", "Worked example")) + "</h2>" +
        '<span class="count">' + esc(T("المستوى الثاني", "Level 2")) + "</span></div>" +
        '<div class="deck" id="pvEx"></div>';
    }
    if (tab === "quiz") {
      var q = c.levels[0].quiz;
      var ex = c.levels[1].exam.questions;
      var html = '<div class="block-head" style="margin-top:0"><h2>' + esc(T("اختبار المستوى الأول", "Level one test")) + "</h2>" +
        '<span class="count">' + q.length + " · " + esc(T("النجاح ٨٠٪", "pass 80%")) + "</span></div>";
      html += q.length && P.quizHtml
        ? P.quizHtml(q, "pvQuiz")
        : '<div class="lm-empty">' + esc(T("لا سؤال في هذا المستوى بعد.", "No question at this level yet.")) + "</div>";
      html += '<div class="block-head" style="margin-top:28px"><h2>' + esc(T("امتحان المستوى الثاني", "Level two exam")) + "</h2>" +
        '<span class="count">' + ex.length + " · " + esc(T("النجاح ٧٠٪", "pass 70%")) + "</span></div>";
      html += ex.length && P.quizHtml
        ? P.quizHtml(ex, "pvExam")
        : '<div class="lm-empty">' + esc(T("لا سؤال في هذا المستوى بعد.", "No question at this level yet.")) + "</div>";
      return html;
    }
    /* decision */
    var d = c.levels[2].decision;
    var ready = d.title.ar && d.scenario.ar && d.roles.length;
    return '<div class="block-head" style="margin-top:0"><h2>' + esc(T("حالة القرار", "Decision case")) + "</h2>" +
      '<span class="count">' + esc(T("المستوى الثالث", "Level 3")) + "</span></div>" +
      (ready && P.decisionHtml ? P.decisionHtml(d)
        : '<div class="lm-empty">' + esc(T("لم تُكتب حالة القرار بعد: العنوان والسياق والأدوار.", "The decision case is not written yet: title, scenario and roles.")) + "</div>");
  }

  function bindPreviewQuiz(boxId, items) {
    var box = document.getElementById(boxId);
    if (!box || !items.length) return;
    var submit = box.querySelector('[data-act="submit"]');
    var retry = box.querySelector('[data-act="retry"]');
    var result = box.querySelector(".exam-result");
    var total = items.length;

    box.addEventListener("change", function (e) {
      if (!e.target || e.target.type !== "radio") return;
      var q = e.target.closest(".q");
      Array.prototype.forEach.call(q.querySelectorAll("label"), function (l) { l.classList.remove("sel"); });
      e.target.closest("label").classList.add("sel");
    });

    submit.addEventListener("click", function () {
      var score = 0;
      items.forEach(function (q, qi) {
        var node = box.querySelector('.q[data-q="' + qi + '"]');
        var picked = node.querySelector("input:checked");
        var fb = node.querySelector(".q-fb");
        Array.prototype.forEach.call(node.querySelectorAll("label"), function (l) {
          l.classList.remove("correct", "wrong");
          if (parseInt(l.getAttribute("data-oi"), 10) === q.answer) l.classList.add("correct");
        });
        var chosen = picked ? parseInt(picked.value, 10) : -1;
        if (chosen === q.answer) {
          score++;
          fb.className = "q-fb show ok";
          fb.innerHTML = "<b>" + esc(T("إجابة صحيحة", "Correct")) + ".</b> " + esc(q.explain ? App.L(q.explain) : "");
        } else {
          if (chosen >= 0) node.querySelector('label[data-oi="' + chosen + '"]').classList.add("wrong");
          fb.className = "q-fb show no";
          fb.innerHTML = "<b>" + esc(T("غير صحيحة", "Not correct")) + ".</b> " + esc(q.explain ? App.L(q.explain) : "");
        }
      });
      result.innerHTML = '<b>' + ltr(score + " / " + total) + "</b> · " +
        esc(T("معاينة فقط: لا يُسجَّل شيء في تقدمك.", "Preview only: nothing is written to your progress."));
      submit.hidden = true;
      retry.hidden = false;
    });

    retry.addEventListener("click", function () {
      Array.prototype.forEach.call(box.querySelectorAll("input[type=radio]"), function (i) { i.checked = false; });
      Array.prototype.forEach.call(box.querySelectorAll("label"), function (l) { l.classList.remove("sel", "correct", "wrong"); });
      Array.prototype.forEach.call(box.querySelectorAll(".q-fb"), function (f) { f.className = "q-fb"; f.innerHTML = ""; });
      result.textContent = "";
      submit.hidden = false;
      retry.hidden = true;
    });
  }

  function paintPreview() {
    var pane = document.getElementById("stPane");
    if (!pane) return;
    pane.innerHTML = previewPane();
    var c = content();
    if (tab === "lesson" && window.Deck) {
      var el = document.getElementById("pvDeck");
      var slides = window.Deck.buildSlides(c.levels[0].lesson, 1, { kicker: T("المستوى الأول", "Level 1") });
      if (el && slides.length) {
        deckRef.lesson = window.Deck.create(el, slides, {
          onChange: function (i) { deckIdx.lesson = i; }
        });
        if (deckIdx.lesson) deckRef.lesson.show(Math.min(deckIdx.lesson, slides.length - 1));
      }
    }
    if (tab === "example" && window.Deck) {
      var exEl = document.getElementById("pvEx");
      var exSlides = App.topicParts && App.topicParts.exampleSlides ? App.topicParts.exampleSlides(c.levels[1].example) : [];
      if (exEl && exSlides.length) {
        deckRef.example = window.Deck.create(exEl, exSlides, {
          onChange: function (i) { deckIdx.example = i; }
        });
        if (deckIdx.example) deckRef.example.show(Math.min(deckIdx.example, exSlides.length - 1));
      }
    }
    if (tab === "quiz") {
      bindPreviewQuiz("pvQuiz", c.levels[0].quiz);
      bindPreviewQuiz("pvExam", c.levels[1].exam.questions);
    }
  }

  /* -------------------------------------------------------------- editor */
  function field(label, path, opts) {
    opts = opts || {};
    var v = get(path);
    var attrs = 'data-f="' + path + '"' + (opts.list ? ' data-list="1"' : "");
    var body;
    if (opts.rows) {
      body = '<textarea class="st-field" rows="' + opts.rows + '" ' + attrs +
        ' placeholder="' + esc(opts.ph || "") + '">' + esc(opts.list ? (v || []).join("\n") : (v || "")) + "</textarea>";
    } else {
      body = '<input class="st-field" type="' + (opts.type || "text") + '" ' + attrs +
        (opts.type === "number" ? ' min="1" max="600"' : "") +
        ' value="' + esc(v || "") + '" placeholder="' + esc(opts.ph || "") + '">';
    }
    return '<label class="st-lbl">' + esc(label) + "</label>" + body;
  }

  function blockEditor(b, i) {
    var label = { h: T("عنوان قسم", "Section heading"), p: T("فقرة", "Paragraph"), ul: T("قائمة", "List"), formula: T("معادلة", "Equation") }[b.t] || b.t;
    var inner = "";
    if (b.t === "h" || b.t === "p") {
      inner = '<textarea class="st-field" rows="' + (b.t === "h" ? 1 : 3) + '" data-f="blocks.' + i + '.text" placeholder="' +
        esc(b.t === "h" ? T("عنوان القسم", "Section heading") : T("الفقرة كما ستُقرأ", "The paragraph as it will be read")) + '">' +
        esc(b.text || "") + "</textarea>";
    } else if (b.t === "ul") {
      inner = '<textarea class="st-field" rows="3" data-f="blocks.' + i + '.items" data-list="1" placeholder="' +
        esc(T("بند في كل سطر", "One item per line")) + '">' + esc((b.items || []).join("\n")) + "</textarea>";
    } else {
      inner = '<textarea class="st-field" rows="2" data-f="blocks.' + i + '.lines" data-list="1" placeholder="' +
        esc(T("سطر معادلة لكل سطر، مثل Q = (1/n) A R^(2/3) S^(1/2)", "One equation line each, e.g. Q = (1/n) A R^(2/3) S^(1/2)")) + '">' +
        esc((b.lines || []).join("\n")) + "</textarea>" +
        '<input class="st-field" type="text" data-f="blocks.' + i + '.cap" value="' + esc(b.cap || "") + '" placeholder="' +
        esc(T("شرح المعادلة: كل حد ومعناه", "The equation's caption: each term and its meaning")) + '">';
    }
    return '<div class="st-blk"><div class="st-blk-top"><span class="st-blk-type">' + esc(label) + "</span>" +
      '<span class="st-blk-acts">' +
        '<button type="button" class="st-icon-btn" data-act="blk-up" data-i="' + i + '" aria-label="' + esc(T("أعلى", "Up")) + '">↑</button>' +
        '<button type="button" class="st-icon-btn" data-act="blk-down" data-i="' + i + '" aria-label="' + esc(T("أسفل", "Down")) + '">↓</button>' +
        '<button type="button" class="st-icon-btn" data-act="blk-del" data-i="' + i + '" aria-label="' + esc(T("احذف", "Delete")) + '">×</button>' +
      "</span></div>" + inner + "</div>";
  }

  function editorHtml() {
    var tracks = (window.TRACKS || []).map(function (tr) {
      return '<option value="' + esc(tr.id) + '"' + (tr.id === draft.track ? " selected" : "") + ">" + esc(App.L(tr.title)) + "</option>";
    }).join("");

    var blocks = draft.blocks.map(blockEditor).join("");

    var given = (draft.example.given || []).map(function (g, i) {
      return '<div style="display:flex;gap:6px;align-items:flex-start">' +
        '<input class="st-field" type="text" data-f="example.given.' + i + '.k" value="' + esc(g.k || "") + '" placeholder="' + esc(T("البند", "Item")) + '">' +
        '<input class="st-field" type="text" data-f="example.given.' + i + '.v" value="' + esc(g.v || "") + '" placeholder="' + esc(T("القيمة", "Value")) + '">' +
        '<button type="button" class="st-icon-btn" data-act="given-del" data-i="' + i + '" aria-label="' + esc(T("احذف", "Delete")) + '">×</button></div>';
    }).join("");

    var steps = (draft.example.steps || []).map(function (s, i) {
      return '<div class="st-blk"><div class="st-blk-top"><span class="st-blk-type">' + esc(T("خطوة", "Step")) + " " + (i + 1) + "</span>" +
        '<span class="st-blk-acts"><button type="button" class="st-icon-btn" data-act="step-del" data-i="' + i + '" aria-label="' + esc(T("احذف", "Delete")) + '">×</button></span></div>' +
        '<input class="st-field" type="text" data-f="example.steps.' + i + '.h" value="' + esc(s.h || "") + '" placeholder="' + esc(T("عنوان الخطوة", "Step heading")) + '">' +
        '<textarea class="st-field" rows="2" data-f="example.steps.' + i + '.calc" data-list="1" placeholder="' +
        esc(T("سطر الحساب كما سيُعرض", "The calculation line as shown")) + '">' + esc((s.calc || []).join("\n")) + "</textarea>" +
        '<input class="st-field" type="text" data-f="example.steps.' + i + '.note" value="' + esc(s.note || "") + '" placeholder="' + esc(T("ملاحظة (اختياري)", "Note (optional)")) + '">' +
        "</div>";
    }).join("");

    var quiz = draft.quiz.map(function (q, i) {
      var opts = (q.options || []).map(function (o, j) {
        return '<div style="display:flex;gap:6px;align-items:center">' +
          '<input type="radio" name="ans' + i + '" data-act="answer" data-i="' + i + '" data-j="' + j + '"' + (q.answer === j ? " checked" : "") + ">" +
          '<input class="st-field" type="text" data-f="quiz.' + i + '.options.' + j + '" value="' + esc(o || "") + '" placeholder="' +
          esc(T("الخيار " + (j + 1), "Option " + (j + 1))) + '">' +
          (q.options.length > 2 ? '<button type="button" class="st-icon-btn" data-act="opt-del" data-i="' + i + '" data-j="' + j + '" aria-label="' + esc(T("احذف", "Delete")) + '">×</button>' : "") +
          "</div>";
      }).join("");
      return '<div class="st-blk"><div class="st-blk-top"><span class="st-blk-type">' + esc(T("سؤال", "Question")) + " " + (i + 1) + "</span>" +
        '<span class="st-blk-acts">' +
          '<select class="st-field" style="margin:0;width:auto;padding:4px 8px;font-size:12px" data-f="quiz.' + i + '.target">' +
            '<option value="quiz"' + ((q.target || "quiz") === "quiz" ? " selected" : "") + ">" + esc(T("اختبار المستوى ١", "Level 1 test")) + "</option>" +
            '<option value="exam"' + (q.target === "exam" ? " selected" : "") + ">" + esc(T("امتحان المستوى ٢", "Level 2 exam")) + "</option>" +
          "</select>" +
          '<button type="button" class="st-icon-btn" data-act="q-del" data-i="' + i + '" aria-label="' + esc(T("احذف", "Delete")) + '">×</button></span></div>' +
        '<textarea class="st-field" rows="2" data-f="quiz.' + i + '.q" placeholder="' + esc(T("نص السؤال", "The question")) + '">' + esc(q.q || "") + "</textarea>" +
        opts +
        '<button type="button" class="mini-btn" style="margin-top:6px" data-act="opt-add" data-i="' + i + '">' + esc(T("أضف خيارًا", "Add option")) + "</button>" +
        '<input class="st-field" type="text" data-f="quiz.' + i + '.explain" value="' + esc(q.explain || "") + '" placeholder="' +
        esc(T("شرح الإجابة الصحيحة", "Why the answer is right")) + '">' +
        '<select class="st-field" data-f="quiz.' + i + '.tag">' +
          ["concept", "calc", "field", "decision"].map(function (t) {
            var lbl = { concept: T("مفهوم", "Concept"), calc: T("حساب", "Calculation"), field: T("ميدان", "Field"), decision: T("قرار", "Decision") }[t];
            return '<option value="' + t + '"' + (q.tag === t ? " selected" : "") + ">" + esc(lbl) + "</option>";
          }).join("") +
        "</select></div>";
    }).join("");

    var drafts = Object.keys(db.drafts).map(function (k) {
      var d = db.drafts[k];
      return '<div class="st-draft' + (k === draft.key ? " on" : "") + '">' +
        '<div><div class="nm">' + esc(d.title || T("بلا عنوان", "Untitled")) + "</div>" +
        '<div class="meta">' + esc(d.id || "—") + " · " + esc(d.updated ? new Date(d.updated).toLocaleDateString() : "—") + "</div></div>" +
        '<div style="display:flex;gap:6px">' +
          '<button class="mini-btn" data-act="open" data-key="' + esc(k) + '">' + esc(T("افتح", "Open")) + "</button>" +
          '<button class="mini-btn" data-act="del" data-key="' + esc(k) + '">' + esc(T("احذف", "Delete")) + "</button>" +
        "</div></div>";
    }).join("");

    var checks = validate();
    var bad = checks.filter(function (c) { return !c.ok; }).length;
    var checkList = checks.map(function (c) {
      return '<li class="' + (c.ok ? "ok" : "bad") + '"><span class="mark">' + (c.ok ? "✓" : "·") + "</span><span>" + esc(c.msg) + "</span></li>";
    }).join("");

    return '<div class="panel"><h3>' + esc(T("مسوداتك", "Your drafts")) + "</h3>" +
        '<div class="st-drafts">' + drafts + "</div>" +
        '<button class="btn ghost sm" style="margin-top:10px" data-act="new">' + esc(T("مسودة جديدة", "New draft")) + "</button></div>" +

      '<div class="panel" style="margin-top:16px"><h3>' + esc(T("بيانات الفصل", "Chapter identity")) + "</h3>" +
        field(T("المعرّف (كما سيكون اسم الملف)", "Identifier (the file name)"), "id", { ph: "studio-chapter" }) +
        '<label class="st-lbl">' + esc(T("التخصص", "Specialty")) + '</label><select class="st-field" data-f="track">' + tracks + "</select>" +
        field(T("العنوان", "Title"), "title", { ph: T("عنوان الفصل", "Chapter title") }) +
        field(T("الملخص", "Summary"), "summary", { rows: 2 }) +
        field(T("زمن القراءة بالدقائق", "Reading minutes"), "minutes", { type: "number" }) +
      "</div>" +

      '<div class="panel" style="margin-top:16px"><h3>' + esc(T("المستوى الأول · الدرس", "Level one · the lesson")) + "</h3>" +
        field(T("هدف المستوى", "Level goal"), "goal1", { rows: 2, ph: T("ماذا يتقنه القارئ بعد هذا المستوى", "What the reader can do after it") }) +
        field(T("مقدمة الدرس", "Lesson introduction"), "intro", { rows: 3 }) +
        '<label class="st-lbl">' + esc(T("أقسام الدرس", "Lesson sections")) + "</label>" + blocks +
        '<div class="st-add">' +
          ["h", "p", "ul", "formula"].map(function (t) {
            var lbl = { h: T("عنوان", "Heading"), p: T("فقرة", "Paragraph"), ul: T("قائمة", "List"), formula: T("معادلة", "Equation") }[t];
            return '<button class="mini-btn" data-act="blk-add" data-t="' + t + '">+ ' + esc(lbl) + "</button>";
          }).join("") +
        "</div></div>" +

      '<div class="panel" style="margin-top:16px"><h3>' + esc(T("المستوى الثاني · المثال المحلول", "Level two · worked example")) + "</h3>" +
        field(T("مقدمة المستوى الثاني", "Level two introduction"), "intro2", { rows: 2, ph: T("المعادلات ثم المثال بخطواته", "The equations, then the example step by step") }) +
        field(T("هدف المستوى", "Level goal"), "goal2", { rows: 2 }) +
        field(T("عنوان المثال", "Example title"), "example.title") +
        field(T("المعطيات", "The given data"), "example.lead", { rows: 2 }) +
        '<label class="st-lbl">' + esc(T("جدول المعطيات", "Given table")) + "</label>" + given +
        '<button class="mini-btn" style="margin-top:6px" data-act="given-add">' + esc(T("أضف سطرًا", "Add a row")) + "</button>" +
        '<label class="st-lbl" style="margin-top:14px">' + esc(T("الخطوات", "The steps")) + "</label>" + steps +
        '<button class="mini-btn" style="margin-top:6px" data-act="step-add">' + esc(T("أضف خطوة", "Add a step")) + "</button>" +
        field(T("النتيجة", "The verdict"), "example.verdict", { rows: 2 }) +
      "</div>" +

      '<div class="panel" style="margin-top:16px"><h3>' + esc(T("الأسئلة", "Questions")) + "</h3>" +
        '<p class="lm-note" style="margin-top:0">' + esc(T("المنصة تعرض اختبارًا في المستوى الأول وامتحانًا في الثاني. حدّد لكل سؤال أين يقف، والدائرة هي الإجابة الصحيحة.",
          "The platform shows a test at level one and an exam at level two. Mark where each question sits; the radio is the right answer.")) + "</p>" +
        quiz +
        '<div class="st-add"><button class="mini-btn" data-act="q-add">+ ' + esc(T("أضف سؤالًا", "Add a question")) + "</button></div></div>" +

      '<div class="panel" style="margin-top:16px"><h3>' + esc(T("المستوى الثالث · حالة القرار", "Level three · decision case")) + "</h3>" +
        field(T("مقدمة المستوى الثالث", "Level three introduction"), "intro3", { rows: 2 }) +
        field(T("هدف المستوى", "Level goal"), "goal3", { rows: 2 }) +
        field(T("عنوان الحالة", "Case title"), "decision.title") +
        field(T("السياق", "Scenario"), "decision.scenario", { rows: 3 }) +
        field(T("الأدوار (دور في كل سطر)", "Roles (one per line)"), "decision.roles", { rows: 3, list: true }) +
        field(T("خطوات العمل (خطوة في كل سطر)", "Working steps (one per line)"), "decision.steps", { rows: 4, list: true }) +
        field(T("ما يجب أن تظهره المذكرة (بند في كل سطر)", "What the note must contain (one per line)"), "decision.record", { rows: 3, list: true }) +
        field(T("معيار القرار الجيد", "The test of a good decision"), "decision.good", { rows: 2 }) +
      "</div>" +

      '<div class="panel" style="margin-top:16px"><h3>' + esc(T("التصدير", "Export")) + "</h3>" +
        '<p class="lm-note" style="margin-top:0">' + esc(T("التصدير ملف يُضاف إلى المستودع؛ لا نشر ولا رفع. ما لم يمرّ الفحص أدناه يبقى زر التنزيل مقفلًا.",
          "Export is a file to add to the repository; nothing is published or uploaded. Until the checks below pass, the download stays locked.")) + "</p>" +
        '<ul class="st-check">' + checkList + "</ul>" +
        '<div class="st-dl">' +
          '<button class="btn' + (bad ? " ghost" : "") + '" data-act="dl-js"' + (bad ? " disabled" : "") + ">" + esc(T("نزّل ملف الفصل .js", "Download the chapter .js")) + "</button>" +
          '<button class="btn ghost" data-act="dl-json"' + (bad ? " disabled" : "") + ">" + esc(T("نزّل JSON", "Download JSON")) + "</button>" +
        "</div>" +
        '<div class="st-install" id="stInstall" style="margin-top:14px">' + installHtml() + "</div></div>";
  }

  function installHtml() {
    return "<b>" + esc(T("كيف يُضاف", "How it is added")) + "</b><br>" +
      esc(T("١) ضع الملف في المجلد", "1) Put the file in")) + ' <code>data/topic-' + esc(draft.id || "<id>") + ".js</code><br>" +
      esc(T("٢) أضف صفًّا للمنهج في", "2) Add a curriculum row in")) + ' <code>data/curriculum-a.js</code>:<br>' +
      '<code style="display:block;white-space:pre-wrap;margin-top:6px">' + esc(exports().entry) + "</code>" +
      esc(T("٣) افتح", "3) Open")) + ' <code>topic.html?topic=' + esc(draft.id || "<id>") + "</code> " +
      esc(T("وتأكد أن المستويات الثلاثة تفتح.", "and check that all three levels open."));
  }

  /* --------------------------------------------------------------- render */
  Pages.studio = {
    render: function () {
      return '<div class="page-head"><div class="wrap">' +
        '<nav class="crumbs"><a href="index.html">' + esc(App.t("crumbs_home")) + '</a><span class="sep">/</span>' +
        '<a href="admin.html">' + esc(T("الإدارة", "Admin")) + '</a><span class="sep">/</span>' +
        '<span class="here">' + esc(T("الاستوديو", "Studio")) + "</span></nav>" +
        '<div class="lm-head"><h1>' + esc(T("استوديو المحتوى", "Instructor studio")) + "</h1>" +
          '<span class="lm-tag">' + esc(T("وضع محلي", "Local mode")) + "</span></div>" +
        '<p class="lede">' + esc(T("تكتب فصلًا بالشكل نفسه الذي تُبنى به بقية الفصول: درس، ثم مثال محلول، ثم اختبار، ثم حالة قرار. تحفظه في هذا المتصفح، وتعاينه بالمكوّنات التي يراها المتعلم، وتنزّله ملفًا يُضاف إلى المستودع. لا يرفع ولا ينشر شيئًا.",
          "Write a chapter in the shape the rest of the chapters are built in: a lesson, a worked example, a test, a decision case. It is saved in this browser, previewed with the very components the learner sees, and downloaded as a file for the repository. It uploads and publishes nothing.")) + "</p>" +
        "</div></div>" +

        '<div class="wrap" style="padding-bottom:70px;max-width:1240px">' +
          '<div class="st-grid">' +
            '<div class="st-main" id="stEditor">' + editorHtml() + "</div>" +
            '<aside class="st-side"><div class="panel">' +
              "<h3>" + esc(T("المعاينة كما يراها المتعلم", "Preview, as the learner sees it")) + "</h3>" +
              '<div class="st-tabs" id="stTabs">' +
                [["lesson", T("الدرس", "Lesson")], ["example", T("المثال", "Example")],
                 ["quiz", T("الاختبار", "Test")], ["decision", T("القرار", "Decision")]]
                  .map(function (x) {
                    return '<button class="st-tab' + (tab === x[0] ? " on" : "") + '" data-tab="' + x[0] + '">' + esc(x[1]) + "</button>";
                  }).join("") +
              "</div>" +
              '<div class="st-pane" id="stPane"></div>' +
            "</div></aside>" +
          "</div>" +
        "</div>";
    },

    after: function () {
      var editor = document.getElementById("stEditor");
      var tabs = document.getElementById("stTabs");

      function repaint() {
        if (editor) editor.innerHTML = editorHtml();
        paintPreview();
      }

      /* typing: update the draft, keep the caret, refresh the preview late */
      var previewTimer = null;
      if (editor) {
        editor.addEventListener("input", function (e) {
          var el = e.target;
          var path = el.getAttribute && el.getAttribute("data-f");
          if (!path) return;
          var v = el.value;
          if (el.getAttribute("data-list")) {
            v = v.split("\n").map(function (x) { return x.replace(/\s+$/, ""); });
            if (v.length && v[v.length - 1] === "") v.pop();
          }
          set(path, v);
          persist();
          /* the checks and the export live in the same column: refresh the
             panel titles only when the structure changes, not on each keystroke */
          window.clearTimeout(previewTimer);
          previewTimer = window.setTimeout(function () {
            paintPreview();
            var checkList = document.querySelector(".st-check");
            if (checkList) checkList.innerHTML = validate().map(function (c) {
              return '<li class="' + (c.ok ? "ok" : "bad") + '"><span class="mark">' + (c.ok ? "✓" : "·") + "</span><span>" + esc(c.msg) + "</span></li>";
            }).join("");
            var install = document.getElementById("stInstall");
            if (install) install.innerHTML = installHtml();
            var bad = validate().filter(function (c) { return !c.ok; }).length;
            Array.prototype.forEach.call(document.querySelectorAll('[data-act="dl-js"],[data-act="dl-json"]'), function (b) {
              b.disabled = !!bad;
              b.className = b.getAttribute("data-act") === "dl-js" ? ("btn" + (bad ? " ghost" : "")) : "btn ghost";
            });
          }, 500);
        });

        editor.addEventListener("change", function (e) {
          var el = e.target;
          if (el.getAttribute && el.getAttribute("data-act") === "answer") {
            set("quiz." + el.getAttribute("data-i") + ".answer", parseInt(el.getAttribute("data-j"), 10));
            persist();
            paintPreview();
            return;
          }
          var path = el.getAttribute && el.getAttribute("data-f");
          if (path && el.tagName === "SELECT") {
            set(path, el.value);
            persist(true);
            repaint();
          }
        });

        editor.addEventListener("click", function (e) {
          var b = e.target.closest("[data-act]");
          if (!b || b.tagName === "INPUT") return;
          var act = b.getAttribute("data-act");
          var i = parseInt(b.getAttribute("data-i"), 10);

          if (act === "blk-add") {
            var t = b.getAttribute("data-t");
            draft.blocks.push(t === "ul" ? { t: "ul", items: [] } : t === "formula" ? { t: "formula", lines: [], cap: "" } : { t: t, text: "" });
          } else if (act === "blk-del") draft.blocks.splice(i, 1);
          else if (act === "blk-up" && i > 0) { var x = draft.blocks[i - 1]; draft.blocks[i - 1] = draft.blocks[i]; draft.blocks[i] = x; }
          else if (act === "blk-down" && i < draft.blocks.length - 1) { var y = draft.blocks[i + 1]; draft.blocks[i + 1] = draft.blocks[i]; draft.blocks[i] = y; }
          else if (act === "given-add") draft.example.given.push({ k: "", v: "" });
          else if (act === "given-del") draft.example.given.splice(i, 1);
          else if (act === "step-add") draft.example.steps.push({ h: "", calc: [], note: "" });
          else if (act === "step-del") draft.example.steps.splice(i, 1);
          else if (act === "q-add") draft.quiz.push({ target: "quiz", q: "", options: ["", "", ""], answer: 0, tag: "concept", explain: "" });
          else if (act === "q-del") draft.quiz.splice(i, 1);
          else if (act === "opt-add") draft.quiz[i].options.push("");
          else if (act === "opt-del") {
            var j = parseInt(b.getAttribute("data-j"), 10);
            draft.quiz[i].options.splice(j, 1);
            if (draft.quiz[i].answer >= draft.quiz[i].options.length) draft.quiz[i].answer = 0;
          } else if (act === "new") {
            var nd = blank();
            nd.key = "d" + (Object.keys(db.drafts).length + 1) + "-" + Date.now().toString(36).slice(-4);
            db.drafts[nd.key] = nd;
            db.current = nd.key;
            draft = nd;
            saveAll(db);
            window.location.reload();
            return;
          } else if (act === "open") {
            var key = b.getAttribute("data-key");
            if (db.drafts[key]) { db.current = key; draft = db.drafts[key]; saveAll(db); window.location.reload(); }
            return;
          } else if (act === "del") {
            var dk = b.getAttribute("data-key");
            if (window.confirm(T("تحذف هذه المسودة من هذا المتصفح؟", "Delete this draft from this browser?"))) {
              delete db.drafts[dk];
              if (db.current === dk) {
                var keys = Object.keys(db.drafts);
                db.current = keys[0] || null;
              }
              saveAll(db);
              window.location.reload();
            }
            return;
          } else if (act === "dl-js" || act === "dl-json") {
            if (validate().filter(function (c) { return !c.ok; }).length) return;
            var out = exports();
            download(act === "dl-js" ? "topic-" + out.content.id + ".js" : out.content.id + ".json",
              act === "dl-js" ? out.js : out.json,
              act === "dl-js" ? "text/javascript;charset=utf-8" : "application/json;charset=utf-8");
            return;
          } else return;

          persist(true);
          repaint();
        });
      }

      if (tabs) {
        tabs.addEventListener("click", function (e) {
          var b = e.target.closest("[data-tab]");
          if (!b) return;
          tab = b.getAttribute("data-tab");
          Array.prototype.forEach.call(tabs.querySelectorAll(".st-tab"), function (x) { x.classList.remove("on"); });
          b.classList.add("on");
          paintPreview();
        });
      }

      paintPreview();
    }
  };

  function download(name, text, mime) {
    var blob = new Blob([text], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
      if (a.parentNode) a.parentNode.removeChild(a);
    }, 1500);
  }
})();
