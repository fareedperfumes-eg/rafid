/* ==========================================================================
   Topic page, three-level shape.
   L1 understand: lesson deck + mind map + short quiz
   L2 compute:    lesson deck + worked example stepped + numerical exam
   L3 decide:     lesson deck + field decision case + interview set
   Each level opens when the one before it is passed at a stated threshold.
   ========================================================================== */
(function () {
  "use strict";
  var App = window.App;
  var Pages = (window.Pages = window.Pages || {});

  var TAGS = {
    concept: { ar: "مفهوم", en: "Concept" },
    calc: { ar: "حساب", en: "Calculation" },
    field: { ar: "ميدان", en: "Field" },
    decision: { ar: "قرار", en: "Decision" }
  };
  /* exam questions carry no tag of their own; tags are editorial, per topic */
  var Q_TAGS = {
    "dsvv101": ["concept", "concept", "field", "concept", "field", "concept", "field", "concept", "concept", "concept"],
    "dsvv102": ["concept", "concept", "calc", "concept", "calc", "concept", "calc", "calc", "concept", "calc"],
    "dsvv103": ["concept", "concept", "calc", "concept", "field", "concept", "field", "concept", "field", "field"],
    "dsvv104": ["concept", "concept", "calc", "concept", "calc", "concept", "calc", "concept", "calc", "concept"],
    "dsvv105": ["calc", "calc", "concept", "calc", "calc", "calc", "concept", "field", "concept", "field"],
    "dsvv106": ["field", "concept", "field", "concept", "field", "concept", "field", "concept", "field", "concept"],
    "dsvv107": ["concept", "concept", "calc", "concept", "calc", "field", "concept", "field", "concept", "field"],
    "dsvv201": ["concept", "concept", "calc", "calc", "concept", "field", "concept", "field", "field", "concept"],
    "dsvv202": ["concept", "concept", "calc", "calc", "field", "field", "field", "concept", "concept", "concept"],
    "dsvv203": ["concept", "concept", "field", "field", "concept", "concept", "concept", "concept", "concept", "concept"],
    "dsvv204": ["concept", "concept", "calc", "calc", "concept", "calc", "concept", "field", "field", "field"],
    "dsvv205": ["concept", "concept", "calc", "concept", "field", "concept", "field", "field", "concept", "concept"],
    "dsvv206": ["concept", "concept", "calc", "field", "concept", "field", "field", "field", "concept", "concept"],
    "dsvv207": ["concept", "concept", "concept", "concept", "calc", "concept", "calc", "calc", "field", "field"],
    "dsvv208": ["field", "concept", "concept", "concept", "concept", "concept", "concept", "field", "field", "concept"],
    "dsvv209": ["calc", "concept", "calc", "concept", "field", "field", "field", "concept", "concept", "concept"],
    "dsvv210": ["concept", "concept", "field", "field", "field", "concept", "concept", "concept", "concept", "concept"],
    "dsvv211": ["field", "concept", "concept", "concept", "concept", "concept", "concept", "field", "field", "concept"],
    "dsvv212": ["field", "concept", "concept", "concept", "concept", "concept", "concept", "field", "field", "concept"],
    "dsvv213": ["calc", "concept", "calc", "field", "field", "field", "concept", "concept", "concept", "concept"],
    "dsvv301": ["concept", "concept", "field", "concept", "concept", "concept", "concept", "concept", "concept", "concept"],
    "dsvv302": ["concept", "concept", "calc", "calc", "field", "field", "field", "concept", "concept", "concept"],
    "dsvv303": ["calc", "field", "concept", "concept", "concept", "concept", "concept", "concept", "calc", "field"],
    "dsvv304": ["concept", "concept", "field", "concept", "concept", "concept", "concept", "concept", "concept", "concept"],
    "dsvv305": ["field", "concept", "concept", "concept", "concept", "concept", "concept", "field", "field", "concept"],
    "dsvv306": ["concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept"],
    "dsvv307": ["concept", "concept", "calc", "concept", "field", "field", "concept", "concept", "concept", "concept"],
    "dsvv308": ["concept", "concept", "field", "concept", "field", "concept", "field", "concept", "concept", "concept"],
    "dsvv309": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "calc", "calc", "field"],
    "dsvv310": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept", "calc", "field"],
    "dsvv401": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept", "calc", "calc"],
    "dsvv402": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept", "field", "concept"],
    "dsvv403": ["concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept"],
    "dsvv404": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept"],
    "dsvv405": ["concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept"],
    "dsvv406": ["concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept"],
    "dsvv407": ["concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept"],
    "dsvv408": ["concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept"],
    "dsvv409": ["concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept"],
    "dwtv101": ["concept", "concept", "calc", "concept", "field", "concept", "field", "concept", "field", "concept"],
    "dwtv102": ["concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept"],
    "dwtv103": ["concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept"],
    "dwtv104": ["concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept"],
    "dwtv105": ["concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept"],
    "dwtv106": ["concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept"],
    "dwtv107": ["concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept"],
    "dwtv108": ["concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept"],
    "dwtv109": ["concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept"],
    "dwtv110": ["concept", "concept", "calc", "concept", "calc", "concept", "calc", "concept", "field", "concept"],
    "dwtv111": ["concept", "concept", "concept", "concept", "field", "field", "concept", "concept", "concept", "concept"],
    "dwtv112": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept"],
    "dwtv113": ["concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept"],
    "dwtv114": ["concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept", "calc", "concept"],
    "dwtv115": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept", "field", "concept"],
    "dwtv116": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept"],
    "dwtv117": ["concept", "concept", "concept", "concept", "field", "concept", "concept", "concept", "concept", "concept"],
    "dwtv201": ["concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept"],
    "dwtv202": ["concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept"],
    "dwtv203": ["concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept", "field", "concept"],
    "dwtv204": ["concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept", "field", "concept"],
    "dwtv205": ["concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept", "field", "concept"],
    "dwtv206": ["concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept", "field", "concept"],
    "dwtv207": ["calc", "concept", "calc", "concept", "field", "concept", "field", "field", "concept", "concept"],
    "dwtv208": ["calc", "concept", "field", "concept", "field", "field", "concept", "concept", "concept", "concept"],
    "dwtv209": ["calc", "concept", "calc", "concept", "field", "concept", "field", "field", "field", "concept"],
    "dwtv210": ["calc", "concept", "field", "concept", "field", "concept", "concept", "concept", "concept", "concept"],
    "dwtv211": ["calc", "concept", "field", "concept", "field", "concept", "concept", "concept", "concept", "concept"],
    "dwtv212": ["field", "concept", "field", "concept", "concept", "concept", "concept", "calc", "concept", "field"],
    "dwtv213": ["calc", "concept", "field", "concept", "field", "concept", "concept", "concept", "concept", "concept"],
    "dwtv214": ["field", "concept", "concept", "calc", "concept", "field", "concept", "field", "field", "concept"],
    "dwtv215": ["field", "concept", "field", "concept", "concept", "concept", "concept", "calc", "concept", "field"],
    "dwtv216": ["field", "field", "concept", "concept", "concept", "concept", "field", "concept", "field", "field"],
    "dwtv217": ["concept", "concept", "calc", "concept", "field", "concept", "concept", "concept", "calc", "concept"],
    "dwtv218": ["concept", "concept", "concept", "concept", "field", "concept", "concept", "concept", "concept", "concept"],
    "dwtv301": ["calc", "concept", "calc", "concept", "field", "concept", "field", "concept", "concept", "concept"],
    "dwtv302": ["calc", "concept", "field", "concept", "field", "field", "concept", "concept", "concept", "concept"],
    "dwtv303": ["calc", "concept", "field", "concept", "field", "concept", "concept", "concept", "concept", "calc"],
    "dwtv304": ["calc", "concept", "field", "concept", "field", "concept", "concept", "concept", "concept", "calc"],
    "dwtv305": ["field", "concept", "concept", "calc", "concept", "field", "concept", "field", "field", "concept"],
    "dwtv306": ["field", "concept", "field", "concept", "concept", "concept", "concept", "calc", "concept", "field"],
    "dwtv307": ["field", "concept", "concept", "calc", "concept", "field", "concept", "field", "field", "concept"],
    "dwtv308": ["field", "concept", "concept", "calc", "concept", "field", "concept", "field", "field", "concept"],
    "dwtv309": ["concept", "concept", "calc", "concept", "field", "concept", "concept", "concept", "calc", "concept"],
    "dwtv310": ["field", "concept", "concept", "calc", "concept", "field", "concept", "field", "field", "concept"],
    "dwtv311": ["concept", "concept", "field", "concept", "concept", "concept", "field", "concept", "concept", "concept"],
    "flvv101": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept", "field", "concept"],
    "flvv102": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept"],
    "flvv103": ["concept", "concept", "concept", "concept", "concept", "concept", "field", "concept", "field", "concept"],
    "flvv104": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept", "field", "concept"],
    "flvv105": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept"],
    "flvv106": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept"],
    "flvv107": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept"],
    "flvv108": ["concept", "concept", "concept", "concept", "concept", "concept", "field", "concept", "field", "field"],
    "flvv109": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept"],
    "flvv110": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept"],
    "flvv111": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept"],
    "flvv112": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept"],
    "flvv113": ["concept", "concept", "concept", "concept", "concept", "concept", "field", "concept", "field", "field"],
    "flvv114": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept"],
    "flvv115": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept"],
    "flvv116": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept"],
    "flvv117": ["concept", "concept", "concept", "concept", "concept", "concept", "field", "concept", "concept", "concept"],
    "gwvv101": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "field", "concept", "field"],
    "gwvv102": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "calc", "calc", "field"],
    "gwvv103": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "calc", "field", "concept"],
    "gwvv104": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "field", "concept", "field"],
    "gwvv105": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "calc", "field", "concept"],
    "gwvv106": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "calc", "calc", "field"],
    "gwvv107": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "calc", "calc", "field"],
    "gwvv108": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "calc", "calc", "field"],
    "gwvv109": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "calc", "calc", "field"],
    "gwvv110": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "calc", "field", "concept"],
    "gwvv111": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "calc", "calc", "field"],
    "gwvv112": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "calc", "calc", "field"],
    "gwvv113": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "calc", "calc", "field"],
    "gwvv114": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "calc", "calc", "field"],
    "gwvv115": ["concept", "concept", "concept", "concept", "concept", "concept", "field", "concept", "field", "concept"],
    "gwvv116": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "calc", "calc", "field"],
    "gwvv201": ["concept", "concept", "concept", "concept", "field", "concept", "field", "field", "concept", "concept"],
    "gwvv202": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "field", "concept", "field"],
    "gwvv203": ["concept", "concept", "concept", "concept", "field", "concept", "concept", "concept", "concept", "concept"],
    "gwvv204": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "field", "concept", "field"],
    "gwvv205": ["concept", "concept", "concept", "concept", "calc", "calc", "field", "field", "field", "concept"],
    "gwvv206": ["concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept"],
    "gwvv207": ["concept", "concept", "concept", "concept", "calc", "field", "field", "concept", "concept", "concept"],
    "gwvv208": ["field", "concept", "concept", "concept", "concept", "concept", "concept", "field", "field", "concept"],
    "gwvv209": ["concept", "concept", "concept", "concept", "concept", "concept", "field", "field", "concept", "concept"],
    "gwvv210": ["concept", "concept", "field", "concept", "concept", "concept", "concept", "concept", "concept", "concept"],
    "gwvv211": ["concept", "concept", "concept", "concept", "calc", "calc", "field", "field", "field", "concept"],
    "gwvv212": ["concept", "concept", "field", "field", "concept", "concept", "concept", "concept", "concept", "concept"],
    "gwvv213": ["concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept"],
    "gwvv214": ["concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept"],
    "gwvv215": ["concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept", "concept"],
    "wsgv101": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept"],
    "wsgv102": ["concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept", "calc", "concept"],
    "wsgv103": ["concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept", "calc", "concept"],
    "wsgv104": ["concept", "concept", "calc", "concept", "calc", "concept", "field", "field", "concept", "concept"],
    "wsgv105": ["concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept", "calc", "concept"],
    "wsgv106": ["concept", "concept", "concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept"],
    "wsgv107": ["concept", "concept", "calc", "concept", "calc", "concept", "field", "concept", "field", "field"],
    "wsgv108": ["concept", "concept", "calc", "concept", "calc", "concept", "calc", "concept", "calc", "concept"],
    "wsgv109": ["concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept", "calc", "concept"],
    "wsgv110": ["concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept", "calc", "concept"],
    "wsgv111": ["concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept", "calc", "concept"],
    "wsgv112": ["concept", "concept", "calc", "concept", "calc", "concept", "calc", "concept", "calc", "concept"],
    "wsgv113": ["concept", "concept", "calc", "concept", "calc", "concept", "calc", "concept", "field", "field"],
    "wsgv114": ["concept", "concept", "concept", "concept", "calc", "concept", "calc", "concept", "calc", "concept"],
    "wsgv115": ["concept", "concept", "calc", "concept", "field", "concept", "concept", "concept", "concept", "concept"],
    "wsgv116": ["calc", "concept", "field", "field", "concept", "concept", "concept", "concept", "concept", "concept"]
  };

  var LEVELS = [
    { n: 1, key: "lvl1", ratio: 0.8 },
    { n: 2, key: "lvl2", ratio: 0.7 },
    { n: 3, key: "lvl3", ratio: null }
  ];

  function lvMeta(n) {
    for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].n === n) return LEVELS[i];
    return LEVELS[0];
  }
  function content(id) {
    return (window.TOPIC_CONTENT && window.TOPIC_CONTENT[id]) || null;
  }
  function levelOf(C, n) {
    var ls = C.levels || [];
    for (var i = 0; i < ls.length; i++) if (ls[i].n === n) return ls[i];
    return null;
  }
  function passNeed(ratio, total) { return Math.ceil(ratio * total); }

  /* ---------------------------------------------------------------- quiz */
  /* In the bank the right answer is stored first in almost every question (all
     six of a chapter quiz in the chapters we checked), so a fixed order let a
     learner pass by always tapping the first option. The order is planned by
     assets/js/opt-shuffle.js from the question key: the same question shows the
     same order on every render and every refresh (so an attempt keeps the order
     the learner is looking at), and the correct position is spread evenly over
     the paper. Each question records the position of its right answer in
     data-a, so the rendered page can be audited. Values stay the stored indexes,
     so grading and the wrong-answer list are untouched. */
  function quizOrder(questions, keyPrefix) {
    var keys = questions.map(function (q, qi) { return keyPrefix + ":" + qi; });
    var plan = window.OPT ? window.OPT.plan(questions.map(function (q, qi) {
      return { key: keys[qi], a: q.answer, n: (q.options || []).length };
    })) : null;
    return questions.map(function (q, qi) {
      var n = (q.options || []).length, out = [], k;
      for (k = 0; k < n; k++) out.push(k);
      return (plan && plan[keys[qi]]) || out;
    });
  }

  function quizHtml(questions, boxId, keyPrefix) {
    var orders = quizOrder(questions, keyPrefix || boxId);
    return '<div class="exam" id="' + boxId + '">' +
      '<div class="exam-top"><span>' + App.esc(App.t("quiz_intro")) + '</span><span class="score"></span></div>' +
      questions.map(function (q, qi) {
        return '<div class="q" data-q="' + qi + '" data-a="' + orders[qi].indexOf(q.answer) + '"><div class="q-head"><span class="q-num">' + (qi + 1) + "</span>" +
          '<span class="q-text">' + App.esc(App.L(q.q)) + "</span></div>" +
          '<ul class="opts">' + orders[qi].map(function (oi) {
            return '<li><label data-oi="' + oi + '"><input type="radio" name="' + boxId + 'q' + qi + '" value="' + oi + '"><span>' + App.esc(App.L(q.options[oi])) + "</span></label></li>";
          }).join("") + "</ul>" +
          '<div class="q-fb"></div></div>';
      }).join("") +
      '<div class="exam-actions">' +
        '<button class="btn" data-act="submit">' + App.esc(App.t("exam_submit")) + "</button>" +
        '<button class="mini-btn" data-act="retry" hidden>' + App.esc(App.t("exam_retry")) + "</button>" +
        '<span class="exam-result"></span></div></div>';
  }

  function bindQuiz(boxId, topicId, n, questions, after) {
    var box = document.getElementById(boxId);
    if (!box) return;
    var submit = box.querySelector('[data-act="submit"]');
    var retry = box.querySelector('[data-act="retry"]');
    var result = box.querySelector(".exam-result");
    var scoreEl = box.querySelector(".exam-top .score");
    var total = questions.length;
    var tags = Q_TAGS[topicId] || [];

    function paintBest() {
      var rec = App.levelRec(topicId, n);
      scoreEl.textContent = rec.best === null || rec.best === undefined ? "" :
        App.t("lvl_best") + ": " + App.ltr(rec.best + " / " + (rec.total || total));
    }
    paintBest();

    box.addEventListener("change", function (e) {
      if (e.target && e.target.type === "radio") {
        var q = e.target.closest(".q");
        Array.prototype.forEach.call(q.querySelectorAll("label"), function (l) { l.classList.remove("sel"); });
        e.target.closest("label").classList.add("sel");
      }
    });

    submit.addEventListener("click", function () {
      var score = 0, unanswered = 0, wrong = [];
      questions.forEach(function (q, qi) {
        var node = box.querySelector('.q[data-q="' + qi + '"]');
        var picked = node.querySelector("input:checked");
        var fb = node.querySelector(".q-fb");
        Array.prototype.forEach.call(node.querySelectorAll("label"), function (l) {
          l.classList.remove("correct", "wrong");
          if (parseInt(l.getAttribute("data-oi"), 10) === q.answer) l.classList.add("correct");
        });
        if (!picked) {
          unanswered++;
          fb.className = "q-fb show no";
          fb.innerHTML = "<b>" + App.esc(App.t("exam_unanswered")) + ".</b> " + App.esc(App.L(q.explain));
          wrong.push({ q: "L" + n + "q" + qi, tag: q.tag || tags[qi] || "concept", lvl: n });
          return;
        }
        var chosen = parseInt(picked.value, 10);
        if (chosen === q.answer) {
          score++;
          fb.className = "q-fb show ok";
          fb.innerHTML = "<b>" + App.esc(App.t("exam_correct")) + ".</b> " + App.esc(App.L(q.explain));
        } else {
          node.querySelector('label[data-oi="' + chosen + '"]').classList.add("wrong");
          fb.className = "q-fb show no";
          fb.innerHTML = "<b>" + App.esc(App.t("exam_wrong")) + ".</b> " + App.esc(App.L(q.explain));
          wrong.push({ q: "L" + n + "q" + qi, tag: q.tag || tags[qi] || "concept", lvl: n });
        }
      });

      var rec = App.saveScore(topicId, n, score, total, wrong);
      var need = passNeed(lvMeta(n).ratio || 0.7, total);
      result.innerHTML = '<b>' + App.ltr(score + " / " + total) + "</b> · " +
        (rec.passed ? '<span style="color:var(--ok)">' + App.esc(App.t("lvl_passed")) + "</span>"
          : '<span style="color:var(--warn)">' + App.esc(App.t("lvl_need_n").replace("{n}", need).replace("{t}", total)) + "</span>") +
        (unanswered ? " · " + unanswered + " " + App.esc(App.t("exam_unanswered")) : "");
      submit.hidden = true;
      retry.hidden = false;
      paintBest();
      if (after) after();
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

  /* ------------------------------------------------------- worked example */
  function exampleSlides(ex) {
    var slides = [{
      title: App.L(ex.title), kicker: App.t("example_kicker"), kind: "lead",
      body: [App.L(ex.lead)], visual: null
    }];
    slides.push({
      title: App.t("example_given"), kicker: App.t("example_kicker"), kind: "table", body: [],
      visual: {
        type: "table",
        table: {
          caption: { ar: "المعطيات", en: "Given" },
          head: [{ ar: "البند", en: "Item" }, { ar: "القيمة", en: "Value" }],
          rows: ex.given.map(function (g) { return [App.L(g.k), g.v]; })
        }
      }
    });
    (ex.steps || []).forEach(function (s) {
      slides.push({
        title: App.L(s.h), kicker: App.t("example_kicker"), kind: "formula", body: [],
        visual: { type: "formula", lines: s.calc, cap: s.note ? App.L(s.note) : "" }
      });
    });
    if (ex.sensitivity) {
      slides.push({
        title: App.L(ex.sensitivity.title), kicker: App.t("example_kicker"), kind: "table", body: [],
        visual: { type: "table", table: { caption: { ar: "الحساسية", en: "Sensitivity" }, head: ex.sensitivity.head, rows: ex.sensitivity.rows, numeric: [1, 2] } }
      });
    }
    slides.push({
      title: App.t("example_verdict"), kicker: App.t("example_kicker"), kind: "lead", body: [App.L(ex.verdict)], visual: null
    });
    return slides;
  }

  /* ------------------------------------------------------------ decision */
  function decisionHtml(d) {
    var ar = App.lang === "ar";
    return '<div class="case"><div class="case-head">◆ ' + App.esc(App.L(d.title)) + "</div>" +
      '<div class="case-body"><p>' + App.esc(App.L(d.scenario)) + "</p>" +
      "<h4>" + App.esc(ar ? "الأدوار في الغرفة" : "The roles in the room") + "</h4><ul>" +
        d.roles.map(function (r) { return "<li>" + App.esc(App.L(r)) + "</li>"; }).join("") + "</ul>" +
      "<h4>" + App.esc(ar ? "خطوات القرار" : "How to work it") + "</h4><ol>" +
        d.steps.map(function (s) { return "<li>" + App.esc(App.L(s)) + "</li>"; }).join("") + "</ol>" +
      "<h4>" + App.esc(ar ? "ما يجب أن يظهر في مذكرة القرار" : "What the decision note must contain") + "</h4><ul>" +
        d.record.map(function (s) { return "<li>" + App.esc(App.L(s)) + "</li>"; }).join("") + "</ul>" +
      '<div class="case-good"><b>' + App.esc(ar ? "المعيار" : "The test") + ":</b> " + App.esc(App.L(d.good)) + "</div>" +
      "</div></div>";
  }

  function noteBox(topicId) {
    var ar = App.lang === "ar";
    var saved = "";
    try { saved = localStorage.getItem("rafid.note." + topicId) || ""; } catch (e) {}
    return '<div style="margin-top:18px">' +
      "<h4 style=\"font-size:14px;margin:0 0 8px\">" + App.esc(ar ? "قرارك أنت" : "Your decision") + "</h4>" +
      '<p style="font-size:13.5px;color:var(--ink-3);margin:0 0 10px">' +
        App.esc(ar ? "اكتب القرار كما ستدافع عنه: أي المقاطع، وبأي أرقام، وما أجّلته ولماذا. يبقى في هذا المتصفح." :
          "Write the decision as you would defend it: which reaches, with what numbers, and what you deferred and why. It stays in this browser.") + "</p>" +
      '<textarea id="decNote" rows="5" style="width:100%;font-family:inherit;font-size:14.5px;line-height:1.7;padding:12px;border:1px solid var(--line-2);border-radius:8px;background:#fff;resize:vertical">' +
        App.esc(saved) + "</textarea>" +
      '<div style="display:flex;gap:12px;align-items:center;margin-top:10px;flex-wrap:wrap">' +
        '<button class="btn" id="decSave">' + App.esc(App.t("lvl3_submit")) + "</button>" +
        '<span id="decHint" style="font-size:12.5px;color:var(--ink-3)"></span>' +
      "</div></div>";
  }

  /* ------------------------------------------------------------ helpers */
  function blockIntro(html) { return '<p class="block-intro">' + html + "</p>"; }

  /* ---------------------------------------------------------- نقطة تفتيش */
  /* نوعان، والاتنين بيتسجلوا في نفس المكان (rafid.cp.v1):
     mcq    — المفتاح «tid:n»، القيم: ok / no / skip
     reveal — المفتاح «tid:n:r»، القيم: ok / part / no / skip
     ترتيب الاختيارات جاي من assets/js/opt-shuffle.js، في مكان واحد مع الامتحان. */
  var CP_KEY = "rafid.cp.v1";
  function cpAll() { try { return JSON.parse(window.localStorage.getItem(CP_KEY) || "{}") || {}; } catch (e) { return {}; } }
  function cpKey(tid, n, suf) { return tid + ":" + n + (suf || ""); }
  function cpGet(tid, n, suf) { return cpAll()[cpKey(tid, n, suf)] || ""; }
  function cpSet(tid, n, v, suf) {
    var a = cpAll(); a[cpKey(tid, n, suf)] = v;
    try { window.localStorage.setItem(CP_KEY, JSON.stringify(a)); } catch (e) {}
  }
  function cpOf(tid, n) {
    var cp = (window.CHECKPOINTS || {})[cpKey(tid, n)] || null;
    return cp && cp.type === "mcq" ? cp : null;
  }
  function cpOfR(tid, n) {
    var cp = (window.CHECKPOINTS || {})[cpKey(tid, n, ":r")] || null;
    return cp && cp.type === "reveal" ? cp : null;
  }
  function cpTotal(tid) {
    var all = window.CHECKPOINTS || {}, k = 0;
    for (var key in all) if (all.hasOwnProperty(key) && key.indexOf(tid + ":") === 0) k++;
    return k;
  }
  function cpDone(tid) {
    var st = cpAll(), k = 0, all = window.CHECKPOINTS || {};
    for (var key in all) if (all.hasOwnProperty(key) && key.indexOf(tid + ":") === 0 && st[key] && st[key] !== "skip") k++;
    return k;
  }
  function cpState(tid) {
    return "نقاط التفتيش: " + cpDone(tid) + " من " + cpTotal(tid);
  }
  /* ترتيب عرض واحد لكل نقاط التفتيش على المنصة: ثابت من الـid، ومتوازن على
     كل مكان للإجابة الصح. بيتحسب مرة واحدة ويفضل نفسه في إعادة الرسم. */
  var cpPlan = null;
  function cpOrder(tid, n, cp) {
    if (!cpPlan) {
      var all = window.CHECKPOINTS || {}, e = [];
      for (var k in all) if (all.hasOwnProperty(k) && all[k] && all[k].type === "mcq") {
        e.push({ key: k, a: all[k].a, n: (all[k].o || []).length });
      }
      cpPlan = (window.OPT && window.OPT.plan) ? window.OPT.plan(e) : {};
    }
    var o = cpPlan[cpKey(tid, n)];
    if (o && o.length === (cp.o || []).length) return o;
    var id = [], i;
    for (i = 0; i < (cp.o || []).length; i++) id.push(i);
    return id;
  }
  function checkpointSection(tid, n) {
    var cp = cpOf(tid, n), out = "";
    if (cp) {
      var order = cpOrder(tid, n, cp);
      var opts = order.map(function (oi) {
        return '<li><label data-oi="' + oi + '"><input type="radio" name="cp' + n + '" value="' + oi + '">' +
          "<span>" + App.esc(cp.o[oi]) + "</span></label></li>";
      }).join("");
      out += '<section class="block cp" id="cpBlock" data-topic="' + App.esc(tid) + '" data-level="' + n + '" data-answer="' + cp.a + '">' +
        '<div class="block-head"><h2>نقطة تفتيش</h2>' +
          '<span class="count" id="cpCount">' + App.esc(cpState(tid)) + "</span></div>" +
        '<p class="block-intro">سؤال واحد على فكرة المستوى اللي قريته. لو مش متأكد، تقدر تتخطاه، والتخطي بيتسجل.</p>' +
        '<div class="cp-q">' + App.esc(cp.q) + "</div>" +
        '<ul class="opts">' + opts + "</ul>" +
        '<div class="q-fb" id="cpFb"></div>' +
        '<button class="btn ghost sm" id="cpSkip" type="button">تخطّي النقطة</button>' +
        "</section>";
    }
    var rv = cpOfR(tid, n);
    if (rv) {
      out += '<section class="block cp cp-reveal" id="cpRBlock" data-topic="' + App.esc(tid) + '" data-level="' + n + '">' +
        '<div class="block-head"><h2>فكّر ثم اكشف</h2>' +
          '<span class="count">' + App.esc(cpState(tid)) + "</span></div>" +
        '<p class="block-intro">سؤال مفتوح على نفس فكرة المستوى. اكتب إجابتك الأول، بعدها اكشف الإجابة النموذجية وقيّم نفسك: صح، أو ناقص، أو غلط.</p>' +
        '<div class="cp-q">' + App.esc(rv.q) + "</div>" +
        '<textarea class="cp-in" id="cpRIn" rows="5" placeholder="اكتب إجابتك هنا قبل الكشف"></textarea>' +
        '<button class="btn sm" id="cpReveal" type="button">اكشف الإجابة النموذجية</button>' +
        '<div class="cp-model" id="cpModel" hidden><h4>الإجابة النموذجية</h4><p>' + App.esc(rv.n) + "</p></div>" +
        '<div class="cp-grade" id="cpGrade" hidden><span>قيّم نفسك:</span>' +
          '<button class="mini-btn ok" data-cpg="ok" type="button">صح</button>' +
          '<button class="mini-btn" data-cpg="part" type="button">ناقص</button>' +
          '<button class="mini-btn no" data-cpg="no" type="button">غلط</button></div>' +
        '<div class="q-fb" id="cpRFb"></div>' +
        '<button class="btn ghost sm" id="cpRSkip" type="button">تخطّي السؤال</button>' +
        "</section>";
    }
    return out;
  }
  function cpPaint(tid, n, choice) {
    var cp = cpOf(tid, n); if (!cp) return;
    var box = document.getElementById("cpBlock"); if (!box) return;
    var fb = document.getElementById("cpFb");
    var ok = choice === cp.a;
    fb.className = "q-fb show " + (ok ? "ok" : "no");
    fb.innerHTML = "<b>" + (ok ? "صح. " : "مش دقيق. ") + "</b>" + App.esc(cp.x);
    Array.prototype.forEach.call(box.querySelectorAll("label"), function (l) {
      var oi = +l.getAttribute("data-oi");
      l.classList.remove("sel");
      if (oi === cp.a) l.classList.add("correct");
      else if (oi === choice) l.classList.add("wrong");
    });
    var c = document.getElementById("cpCount");
    if (c) c.textContent = cpState(tid);
    var sk = document.getElementById("cpSkip"); if (sk) sk.style.display = "none";
  }
  function cpRPaint(tid, n, state) {
    var fb = document.getElementById("cpRFb"); if (!fb) return;
    var txt = {
      ok: ["ok", "صح. ", "الإجابة النموذجية اتقفلت عليك، والدرجة محسوبة لك."],
      part: ["", "ناقص. ", "فيها جزء صح وجزء ناقص. راجع النقط اللي فاتتك في الإجابة النموذجية."],
      no: ["no", "غلط. ", "ارجع للمستوى قبل ما تكمل، السؤال ده على فكرته الأساسية."],
      skip: ["", "متخطى. ", "السؤال محسوب متخطى مش متجاوب، وتقدر ترجع له في أي وقت."]
    }[state] || null;
    if (!txt) return;
    fb.className = "q-fb show " + txt[0];
    fb.innerHTML = "<b>" + txt[1] + "</b>" + txt[2];
    var c = document.querySelector("#cpRBlock .count");
    if (c) c.textContent = cpState(tid);
  }
  function cpBind() {
    if (cpBind.done) return; cpBind.done = true;
    document.addEventListener("change", function (e) {
      var box = e.target && e.target.closest ? e.target.closest("#cpBlock") : null;
      if (!box || !e.target.type || e.target.type !== "radio") return;
      var tid = box.getAttribute("data-topic"), n = +box.getAttribute("data-level");
      var choice = +e.target.value;
      cpSet(tid, n, choice === +box.getAttribute("data-answer") ? "ok" : "no");
      cpPaint(tid, n, choice);
    });
    document.addEventListener("click", function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.id === "cpSkip") {
        var box = document.getElementById("cpBlock"); if (!box) return;
        var tid = box.getAttribute("data-topic"), n = +box.getAttribute("data-level");
        cpSet(tid, n, "skip");
        var fb = document.getElementById("cpFb");
        fb.className = "q-fb show";
        fb.innerHTML = "<b>متخطى.</b> النقطة دي محسوبة متخطاة مش متجاوبة، وتقدر ترجع لها في أي وقت.";
        t.style.display = "none";
        var c = document.getElementById("cpCount"); if (c) c.textContent = cpState(tid);
        return;
      }
      if (t.id === "cpReveal") {
        var model = document.getElementById("cpModel"), grade = document.getElementById("cpGrade");
        if (model) model.hidden = false;
        if (grade) grade.hidden = false;
        t.style.display = "none";
        return;
      }
      if (t.id === "cpRSkip") {
        var rb = document.getElementById("cpRBlock"); if (!rb) return;
        cpSet(rb.getAttribute("data-topic"), +rb.getAttribute("data-level"), "skip", ":r");
        cpRPaint(rb.getAttribute("data-topic"), +rb.getAttribute("data-level"), "skip");
        t.style.display = "none";
        return;
      }
      if (t.hasAttribute && t.hasAttribute("data-cpg")) {
        var rbb = document.getElementById("cpRBlock"); if (!rbb) return;
        var rtid = rbb.getAttribute("data-topic"), rn = +rbb.getAttribute("data-level");
        cpSet(rtid, rn, t.getAttribute("data-cpg"), ":r");
        cpRPaint(rtid, rn, t.getAttribute("data-cpg"));
        var sk = document.getElementById("cpRSkip"); if (sk) sk.style.display = "none";
      }
    });
  }

  function refCard(r) {
    return '<div class="ref-card"><div><h3><a href="reference.html?id=' + r.id + '">' + App.esc(App.L(r.title)) + "</a></h3>" +
      '<div class="by">' + App.esc(App.L(r.author)) + " · " + App.esc(r.year) + "</div></div>" +
      '<span class="kind">' + App.esc(App.L(r.type)) + "</span></div>";
  }

  function volCard(v) {
    var ar = App.lang === "ar";
    return '<div class="ref-card"><div><h3><a href="volume.html?id=' + v.id + '">' + App.esc(App.L(v.title)) + "</a></h3>" +
      '<div class="by">' + v.pages + " " + App.esc(ar ? "صفحة" : "pages") + "</div></div>" +
      '<span class="kind">' + App.esc(App.L(v.series)) + "</span></div>";
  }

  function shelfStrip(trackId) {
    var rows = App.shelfForTrack(trackId, 6);
    if (!rows.length) return "";
    var ar = App.lang === "ar";
    return '<h3 style="font-size:15px;margin:30px 0 6px">' + App.esc(ar ? "من رفّك" : "From your shelf") + "</h3>" +
      '<p style="font-size:13px;color:var(--ink-3);margin:0 0 12px">' +
        App.esc(ar ? "كتب في مكتبتك الشخصية تغطي هذا التخصص. الفهرس يعرض بياناتها فقط، والملفات ليست على الموقع."
          : "Books in your personal library that cover this specialty. The index shows their data only; the files are not on the site.") + "</p>" +
      '<div class="ref-list">' + rows.map(function (b) {
        return '<div class="ref-card"><div><h3 style="font-size:14.5px">' + App.esc(b.t) + "</h3>" +
          '<div class="by">' + App.esc(b.sp) + (b.p !== null ? " · " + App.fmt(b.p) + " " + App.esc(ar ? "صفحة" : "pages") : "") +
          " · " + App.esc((ar ? "الرف " : "shelf ") + (b.sh ? b.sh + " " : "") + b.sn) + "</div></div>" +
          '<span class="kind">' + App.esc(ar ? "غير متاح للتنزيل" : "not downloadable") + "</span></div>";
      }).join("") + "</div>" +
      '<a class="link" style="display:inline-block;margin-top:10px" href="shelf.html?spec=' + encodeURIComponent(rows[0].sp) + '">' +
        App.esc(ar ? "كل كتب هذا التخصص في الفهرس" : "Every book in this specialty") + " →</a>";
  }

  /* A locked level is not a wall: it says what it holds, so the student knows
     what they are asking for. The numbers come from the chapter file, and the
     minutes are the topic's own figure, labelled as such rather than split. */
  function insideLine(topicId, n) {
    var ar = App.lang === "ar";
    var C = content(topicId);
    var lv = C && C.levels ? C.levels.filter(function (x) { return x.n === n; })[0] : null;
    var blocks = (lv && lv.lesson && lv.lesson.blocks) || [];
    var heads = blocks.filter(function (b) { return b && b.t === "h"; });
    var first = heads.length ? App.L(heads[0]) : "";
    var parts = [];
    if (blocks.length) parts.push(App.fmt(blocks.length) + " " + (ar ? "قسمًا" : "sections"));
    if (C && C.minutes) parts.push(App.fmt(C.minutes) + " " + (ar ? "دقيقة للموضوع كله" : "minutes for the whole chapter"));
    var line = parts.join(" · ");
    if (first) line += (line ? " · " : "") + "«" + first + "»";
    return line ? '<span class="lockinfo">' + App.esc(line) + "</span>" : "";
  }

  function levelCards(topicId, active) {
    var ar = App.lang === "ar";
    return '<div class="levels" id="levelCards">' + LEVELS.map(function (L) {
      var open = App.levelOpen(topicId, L.n);
      var rec = App.levelRec(topicId, L.n);
      var passed = rec.passed;
      var cls = "lvl" + (L.n === active ? " on" : "") + (!open ? " locked" : "");
      var freeChip = "";
      var state = passed ? '<span class="st pass">✓ ' + App.esc(App.t("lvl_done")) + "</span>"
        : open ? '<span class="st open">' + App.esc(App.t("lvl_open")) + "</span>"
          : '<span class="st lock">🔒 ' + App.esc(App.t("lvl_locked")) + "</span>";
      var scoreLine = "";
      if (L.n === 3) {
        scoreLine = rec.passed ? "" : "";
      } else if (rec.best !== null && rec.best !== undefined) {
        var pct = Math.round((rec.best / (rec.total || 1)) * 100);
        scoreLine = '<div class="mini-bar"><i style="width:' + pct + '%"></i></div>';
      }
      return '<button class="' + cls + '" data-lvl="' + L.n + '"' + (open ? "" : " disabled") + '>' +
        '<span class="ln">' + App.esc(ar ? "المستوى " + (L.n === 1 ? "الأول" : L.n === 2 ? "الثاني" : "الثالث") : "Level " + L.n) + "</span>" +
        "<h3>" + App.esc(App.t(L.key + "_t")) + "</h3>" +
        "<p>" + App.esc(App.t(L.key + "_s")) + "</p>" +
        (rec.best !== null && rec.best !== undefined && L.n !== 3
          ? '<p style="color:var(--ink-2);font-weight:600">' + App.esc(App.t("lvl_best")) + ": " + App.ltr(rec.best + " / " + (rec.total || "?")) + "</p>" : "") +
        scoreLine + state + freeChip + insideLine(topicId, L.n) + "</button>";
    }).join("") + "</div>";
  }

  function lockedPanel(topicId, n) {
    var prev = n - 1;
    var need = prev === 1 ? App.t("lvl1_need") : App.t("lvl2_need");
    return '<div class="locked-panel"><h3>' + App.esc(App.t("lvl_locked_t")) + "</h3>" +
      "<p>" + App.esc(need) + "</p>" +
      '<button class="btn" data-goto="' + prev + '">' + App.esc(App.t("lvl_go_prev")) + "</button></div>";
  }

  function passBanner(topicId, n, C) {
    var next = n + 1;
    if (n >= 3) {
      return '<div class="next-box" style="margin-top:22px"><div><h3>' + App.esc(App.t("lvl_all_done_t")) + "</h3>" +
        "<p>" + App.esc(App.t("lvl_all_done_b")) + "</p></div>" +
        '<a class="btn" href="board.html">' + App.esc(App.t("nav_board")) + "</a></div>";
    }
    var nextLvl = levelOf(C, next);
    return '<div class="next-box" style="margin-top:22px"><div><h3>' + App.esc(App.t("lvl_next_t")) + "</h3>" +
      "<p>" + App.esc(App.t("lvl_next_b").replace("{t}", App.t(lvMeta(next).key + "_t"))) + "</p></div>" +
      '<button class="btn" data-goto="' + next + '">' + App.esc(App.t("lvl_next_cta")) + "</button></div>";
  }

  /* ================================================================ page */
  Pages.topic = {
    render: function () {
      var gate = window.__rafidGate;
      if (gate && gate.allowed === false && window.RafidContentGate) return window.RafidContentGate.lockPage(gate);
      var id = App.qs("topic") || "cl-seepage";
      var t = App.topic(id);
      if (!t) {
        return '<div class="page-head"><div class="wrap"><h1>404</h1><p class="lede"><a href="tracks.html">' +
          App.esc(App.t("tracks_all")) + "</a></p></div></div>";
      }
      var tr = App.track(t.track);
      var C = content(id);
      var pct = App.topicPercent(id);
      var refs = App.refsFor(id);
      var vols = App.volumesForTopic(id);

      var crumbs = '<div class="wrap"><nav class="crumbs"><a href="index.html">' + App.esc(App.t("crumbs_home")) + "</a>" +
        '<span class="sep">/</span><a href="tracks.html">' + App.esc(App.t("crumbs_tracks")) + "</a>" +
        '<span class="sep">/</span><a href="track.html?track=' + tr.id + '">' + App.esc(App.L(tr.title)) + "</a>" +
        '<span class="sep">/</span><span class="here">' + App.esc(App.L(t.title)) + "</span></nav></div>";

      var head = '<div class="page-head"><div class="wrap">' +
        '<div style="font-size:12.5px;font-weight:600;color:var(--brand);margin-bottom:6px">' + App.esc(App.L(tr.title)) + "</div>" +
        "<h1>" + App.esc(App.L(t.title)) + "</h1>" +
        '<p class="lede">' + App.esc(App.L(t.summary)) + "</p>" +
        (C && C.source ? '<p class="src-stamp">' + App.esc(
          (App.lang === "ar" ? "المحتوى من الحزمة " : "Content from bundle ") + App.ltr(C.source.file) +
          (App.lang === "ar" ? " · نسخة " : " · version ") + App.ltr(C.source.hash)) + "</p>" : "") +
        '<div class="head-meta">' +
          (App.isDraft(id)
            ? '<span class="chip outline">' + App.esc(App.t("draft_chip")) + "</span>"
            : t.status === "built"
              ? '<span class="chip built dot">' + App.esc(App.t("status_built")) + "</span>"
              : '<span class="chip outline">' + App.esc(App.t("status_outline")) + "</span>") +
          "<span><b>" + t.min + "</b> " + App.esc(App.t("read_min")) + "</span>" +
          (refs.length ? "<span><b>" + refs.length + "</b> " + App.esc(App.t(refs.length === 1 ? "ref_one" : "refs_count")) + "</span>" : "") +
          (App.isDraft(id) ? "" : '<span id="headProg" style="min-width:150px;display:inline-flex;align-items:center;gap:9px">' + App.bar(pct) + "<b>" + pct + "%</b></span>") +
        "</div></div></div>";

      /* no prose yet: say so on the chapter itself and offer nothing to study */
      if (App.isDraft(id)) {
        return crumbs + head + '<div class="wrap" style="padding-bottom:70px;max-width:820px">' +
          '<div class="panel sand" id="draftState" style="margin-top:26px">' +
          '<h3>' + App.esc(App.t("draft_title")) + "</h3>" +
          "<p>" + App.esc(App.t("draft_body")) + "</p>" +
          '<p class="src-stamp">' + App.esc(App.t("draft_note")) + "</p>" +
          '<a class="btn ghost" href="track.html?track=' + tr.id + '">' +
          App.esc(App.t("crumbs_tracks")) + "</a></div></div>";
      }

      /* not written yet: keep the outline page, no fake sections */
      if (!C || t.status !== "built") {
        var outline = (t.outline || []).map(function (o) { return "<li>" + App.esc(App.L(o)) + "</li>"; }).join("");
        return crumbs + head + '<div class="wrap" style="padding-bottom:70px;max-width:820px">' +
          '<div class="panel sand" style="margin-top:26px"><h3>' + App.esc(App.t("not_built_title")) + "</h3>" +
          "<p>" + App.esc(App.t("not_built_body")) + "</p>" +
          "<h3 style=\"font-size:14px;margin-top:18px\">" + App.esc(App.t("outline_has")) + "</h3>" +
          '<ul style="color:var(--ink-2);font-size:15px;line-height:1.9">' + outline + "</ul>" +
          '<a class="btn" href="topic.html?topic=cl-seepage">' + App.esc(App.t("not_built_cta")) + "</a></div></div>";
      }

      var want = parseInt(App.qs("level"), 10) || 1;
      if (want < 1 || want > 3) want = 1;
      var activeLvl = App.levelOpen(id, want) ? want : 1;

      var lv = levelOf(C, activeLvl);
      var kicker = App.t(lvMeta(activeLvl).key + "_t");
      var goal = lv && lv.goal ? App.L(lv.goal) : "";
      var passedNow = App.levelPassed(id, activeLvl);

      var body = '<div class="wrap" style="padding-bottom:70px;max-width:1080px">' +
        levelCards(id, activeLvl) +

        '<section class="block" id="levelBlock">' +
          '<div class="block-head"><h2>' + App.esc(App.t("lvl_goal")) + "</h2>" +
            '<span class="count">' + App.esc(kicker) + "</span></div>" +
          blockIntro(App.esc(goal)) +
          '<div class="deck" id="deckL' + activeLvl + '"></div>' +
        "</section>" + checkpointSection(id, activeLvl);

      /* level-specific parts */
      if (activeLvl === 1) {
        body += '<section class="block"><div class="block-head"><h2>' + App.esc(App.t("sec_map")) + "</h2></div>" +
          blockIntro(App.esc(App.t("map_intro"))) +
          '<div class="mindmap" id="mapBox"></div>' +
          '<div class="mm-legend"><span>' + App.esc(App.t("map_legend")) + "</span></div></section>";

        body += '<section class="block"><div class="block-head"><h2>' + App.esc(App.t("sec_quiz")) + "</h2>" +
          '<span class="count">' + lv.quiz.length + " · " + App.esc(App.t("lvl1_rule")) + "</span></div>" +
          blockIntro(App.esc(App.t("quiz_intro"))) +
          quizHtml(lv.quiz, "quizL1", id) +
          '<div id="passL1">' + (passedNow ? passBanner(id, 1, C) : "") + "</div></section>";
      }

      if (activeLvl === 2) {
        body += '<section class="block"><div class="block-head"><h2>' + App.esc(App.t("sec_example")) + "</h2>" +
          '<span class="count">' + App.esc(App.t("example_count")) + "</span></div>" +
          '<div class="deck" id="deckEx"></div></section>';

        body += '<section class="block"><div class="block-head"><h2>' + App.esc(App.t("sec_exam")) + "</h2>" +
          '<span class="count">' + lv.exam.questions.length + " · " + App.esc(App.t("lvl2_rule")) + "</span></div>" +
          blockIntro(App.esc(App.t("exam_intro"))) +
          quizHtml(lv.exam.questions, "examL2", id + ":L2") +
          '<div id="passL2">' + (passedNow ? passBanner(id, 2, C) : "") + "</div></section>";
      }

      if (activeLvl === 3) {
        body += '<section class="block"><div class="block-head"><h2>' + App.esc(App.t("sec_case")) + "</h2>" +
          '<span class="count">' + App.esc(App.t("lvl3_rule")) + "</span></div>" +
          decisionHtml(lv.decision) + noteBox(id) +
          '<div id="passL3">' + (passedNow ? passBanner(id, 3, C) : "") + "</div></section>";

        body += '<section class="block"><div class="block-head"><h2>' + App.esc(App.t("sec_interview")) + "</h2>" +
          '<span class="count">' + lv.interview.length + "</span></div>" +
          blockIntro(App.esc(App.t("interview_intro"))) +
          lv.interview.map(function (q, i) {
            var paras = App.L(q.a).split("\n\n").map(function (p) { return "<p>" + App.esc(p) + "</p>"; }).join("");
            return '<details class="qa" data-i="' + i + '"><summary><span class="qn">' + (i + 1) + "</span>" +
              "<span>" + App.esc(App.L(q.q)) + '</span><span class="car">▾</span></summary>' +
              '<div class="qa-body">' + paras + "</div></details>";
          }).join("") + "</section>";
      }

      /* bank, references, related */
      body += '<section class="block"><div class="block-head"><h2>' + App.esc(App.t("sec_bank")) + "</h2>" +
        '<span class="count">' + C.bank.length + "</span></div>" +
        blockIntro(App.esc(App.t("bank_intro"))) +
        '<div class="bank-tools" id="bankTools">' +
          '<button class="filter on" data-tag="all">' + App.esc(App.t("bank_all")) + "</button>" +
          Object.keys(TAGS).map(function (k) {
            return '<button class="filter" data-tag="' + k + '">' + App.esc(App.L(TAGS[k])) + "</button>";
          }).join("") + "</div>" +
        '<div class="bank" id="bankList">' + C.bank.map(function (q, i) {
          return '<div class="bq" data-tag="' + q.tag + '" data-i="' + i + '">' +
            '<div class="bq-top"><span class="tag">' + App.esc(App.L(TAGS[q.tag] || TAGS.concept)) + "</span><p>" + App.esc(App.L(q.q)) + "</p></div>" +
            '<div class="reveal"><button class="mini-btn" data-act="reveal">' + App.esc(App.t("bank_show")) + "</button>" +
              '<button class="mini-btn" data-act="mark" style="margin-inline-start:6px">' + App.esc(App.t("bank_mark")) + "</button></div>" +
            '<div class="ans"><b>' + App.esc(App.t("bank_answer")) + ":</b> " + App.esc(App.L(q.a)) + "</div></div>";
        }).join("") + "</div></section>";

      var related = (C.related || []).map(App.topic).filter(Boolean);
      body += '<section class="block"><div class="block-head"><h2>' + App.esc(App.t("sec_refs")) + "</h2>" +
        '<span class="count">' + (refs.length + vols.length) + "</span></div>" +
        blockIntro(App.esc(App.t("refs_intro"))) +
        '<div class="ref-list">' + vols.map(volCard).join("") + refs.map(refCard).join("") + "</div>" +
        shelfStrip(tr.id) +
        (related.length
          ? '<h3 style="font-size:15px;margin:30px 0 10px">' + App.esc(App.lang === "ar" ? "موضوعات مرتبطة" : "Related topics") + "</h3>" +
            '<div class="tag-row">' + related.map(function (r) {
              return '<a class="chip outline" style="border:1px solid var(--line);padding:5px 11px;font-weight:500" href="topic.html?topic=' + r.id + '">' +
                App.esc(App.L(r.title)) + "</a>";
            }).join("") + "</div>"
          : "") + "</section></div>";

      return crumbs + head + body;
    },

    after: function () {
      var gate = window.__rafidGate;
      if (gate && gate.allowed === false && window.RafidContentGate) { window.RafidContentGate.wire(gate); return; }
      var id = App.qs("topic") || "cl-seepage";
      var t = App.topic(id);
      var C = content(id);
      if (!t || !C || t.status !== "built") return;
      var want = parseInt(App.qs("level"), 10) || 1;
      if (want < 1 || want > 3) want = 1;
      var activeLvl = App.levelOpen(id, want) ? want : 1;
      var lv = levelOf(C, activeLvl);

      /* deck for the level lesson */
      var deckEl = document.getElementById("deckL" + activeLvl);
      if (deckEl && window.Deck) {
        var slides = window.Deck.buildSlides(lv.lesson, activeLvl, {
          kicker: App.t(lvMeta(activeLvl).key + "_t")
        });
        window.Deck.create(deckEl, slides, {});
      }
      /* نقطة التفتيش: تُربط مرة واحدة، وبتعيد رسم نفسها لو الطالب جاوب قبل كده */
      cpBind();
      var cpSt = cpGet(id, activeLvl);
      if (cpSt === "ok" || cpSt === "no") {
        var cpBox = document.getElementById("cpBlock");
        if (cpBox) {
          var ans = +cpBox.getAttribute("data-answer");
          var cpData = cpOf(id, activeLvl);
          var wrong = (ans + 1) % (cpData && cpData.o ? cpData.o.length : 3);
          cpPaint(id, activeLvl, cpSt === "ok" ? ans : wrong);
        }
      }
      /* فكّر ثم اكشف: لو الطالب كشف وقيّم قبل كده، الصفحة ترجع بحالها */
      var cpRSt = cpGet(id, activeLvl, ":r");
      if (cpRSt) {
        var rModel = document.getElementById("cpModel"), rGrade = document.getElementById("cpGrade");
        var rBtn = document.getElementById("cpReveal");
        if (rModel) rModel.hidden = false;
        if (rGrade) rGrade.hidden = (cpRSt === "skip");
        if (rBtn) rBtn.style.display = "none";
        if (cpRSt !== "skip") cpRPaint(id, activeLvl, cpRSt);
        else {
          var rfb = document.getElementById("cpRFb");
          if (rfb) { rfb.className = "q-fb show"; rfb.innerHTML = "<b>متخطى.</b> السؤال محسوب متخطى مش متجاوب، وتقدر ترجع له في أي وقت."; }
          var rsk = document.getElementById("cpRSkip"); if (rsk) rsk.style.display = "none";
        }
      }

      /* worked example deck */
      var exEl = document.getElementById("deckEx");
      if (exEl && window.Deck && lv.example) {
        window.Deck.create(exEl, exampleSlides(lv.example), {});
      }

      /* mind map */
      var mapBox = document.getElementById("mapBox");
      if (mapBox && window.MindMap && lv.map) mapBox.innerHTML = window.MindMap.render(lv.map);

      /* quizzes */
      function paintHead() {
        var pct = App.topicPercent(id);
        var bar = document.querySelector("#headProg .bar i");
        if (bar) bar.style.width = pct + "%";
        var val = document.querySelector("#headProg b");
        if (val) val.textContent = pct + "%";
      }
      function afterPass(n) {
        paintHead();
        var holder = document.getElementById("passL" + n);
        if (holder) holder.innerHTML = App.levelPassed(id, n) ? passBanner(id, n, C) : "";
        var cards = document.getElementById("levelCards");
        if (cards) cards.outerHTML = levelCards(id, activeLvl);
        bindLevelNav();
      }

      if (activeLvl === 1 && lv.quiz) bindQuiz("quizL1", id, 1, lv.quiz, function () { afterPass(1); });
      if (activeLvl === 2 && lv.exam) bindQuiz("examL2", id, 2, lv.exam.questions, function () { afterPass(2); });

      /* level 3: note + completion */
      var save = document.getElementById("decSave");
      if (save) {
        var note = document.getElementById("decNote");
        var hint = document.getElementById("decHint");
        function checkNote() {
          var ok = (note.value || "").trim().length >= 20;
          save.disabled = !ok;
          hint.textContent = ok ? "" : App.t("lvl3_hint");
        }
        checkNote();
        note.addEventListener("input", function () {
          checkNote();
          try { localStorage.setItem("rafid.note." + id, note.value); } catch (e) {}
        });
        save.addEventListener("click", function () {
          try { localStorage.setItem("rafid.note." + id, note.value); } catch (e) {}
          App.markLevel3(id);
          save.textContent = "✓ " + App.t("lvl_done");
          save.disabled = true;
          afterPass(3);
        });
      }

      /* interview tracking */
      Array.prototype.forEach.call(document.querySelectorAll(".qa"), function (d) {
        d.addEventListener("toggle", function () {
          if (!d.open) return;
          var i = parseInt(d.getAttribute("data-i"), 10);
          var cur = (App.pget(id).interview || []).slice();
          if (cur.indexOf(i) === -1) { cur.push(i); App.pset(id, { interview: cur }); }
        });
      });

      /* bank */
      var list = document.getElementById("bankList");
      if (list) {
        function paintBank() {
          var done = App.pget(id).bank || [];
          Array.prototype.forEach.call(list.querySelectorAll(".bq"), function (node) {
            var i = parseInt(node.getAttribute("data-i"), 10);
            var mark = node.querySelector('[data-act="mark"]');
            var on = done.indexOf(i) !== -1;
            mark.textContent = on ? "✓ " + App.t("bank_marked") : App.t("bank_mark");
            mark.className = "mini-btn" + (on ? " done" : "");
          });
        }
        paintBank();
        list.addEventListener("click", function (e) {
          var btn = e.target.closest("button");
          if (!btn) return;
          var node = btn.closest(".bq");
          var i = parseInt(node.getAttribute("data-i"), 10);
          if (btn.getAttribute("data-act") === "reveal") {
            var open = node.classList.toggle("open");
            btn.textContent = open ? App.t("bank_hide") : App.t("bank_show");
          } else {
            var done = (App.pget(id).bank || []).slice();
            var at = done.indexOf(i);
            if (at === -1) done.push(i); else done.splice(at, 1);
            App.pset(id, { bank: done });
            paintBank();
          }
        });
        var tools = document.getElementById("bankTools");
        if (tools) tools.addEventListener("click", function (e) {
          var b = e.target.closest(".filter");
          if (!b) return;
          Array.prototype.forEach.call(tools.querySelectorAll(".filter"), function (f) { f.classList.remove("on"); });
          b.classList.add("on");
          var tag = b.getAttribute("data-tag");
          Array.prototype.forEach.call(list.querySelectorAll(".bq"), function (n) {
            n.hidden = !(tag === "all" || n.getAttribute("data-tag") === tag);
          });
        });
      }

      /* level navigation */
      function bindLevelNav() {
        Array.prototype.forEach.call(document.querySelectorAll("[data-goto]"), function (b) {
          b.addEventListener("click", function () {
            window.location.href = "topic.html?topic=" + id + "&level=" + b.getAttribute("data-goto");
          });
        });
        Array.prototype.forEach.call(document.querySelectorAll("#levelCards .lvl"), function (b) {
          b.addEventListener("click", function () {
            window.location.href = "topic.html?topic=" + id + "&level=" + b.getAttribute("data-lvl");
          });
        });
      }
      bindLevelNav();
      paintHead();
    }
  };

  /* The studio previews a chapter with the same markup a learner gets. */
  App.topicParts = { quizHtml: quizHtml, exampleSlides: exampleSlides, decisionHtml: decisionHtml };
})();
