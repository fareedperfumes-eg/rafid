/* ==========================================================================
   بنك أسئلة من ملفات المصدر (CII 421 E — Groundwater Hydrology).
   السؤال والاختيارات والتوضيح العربي منقولة حرفيًا؛ الصفحة لا تعيد صياغة سؤال،
   ولا تعرض إجابة نموذجية لم تُنقل. كل سؤال معه حقل «السبب / المعادلة» لأن
   الواجب الأصلي يطلب سببًا لا اختيارًا فقط.
   ========================================================================== */
(function () {
  "use strict";
  var App = window.App;
  var Pages = (window.Pages = window.Pages || {});
  function ar() { return App.lang === "ar"; }
  function esc(s) { return App.esc(s); }
  function S() { return window.SOURCE_BANK || { items: [], review: [], docs: [] }; }
  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; }
  }
  function doc(id) {
    return (S().docs || []).filter(function (x) { return x.id === id; })[0] || { id: id, title: id };
  }
  function ansTag(t) {
    if (t === "calc") return ar() ? "محسوبة من معطيات السؤال" : "computed from the question data";
    if (t === "hint") return ar() ? "من توضيح الملف" : "from the file's own note";
    if (t === "key") return ar() ? "من مفتاح أوراق المراجعة" : "from the exam-prep key";
    return "";
  }

  Pages.sourcebank = {
    render: function () {
      var B = S();
      var items = B.items || [];
      var review = B.review || [];
      var withAns = items.filter(function (x) { return !!(x.ans || x.eq); }).length;

      /* count per classification, computed from the items themselves so the total adds up */
      var byClass = [], idx = {};
      items.forEach(function (q) {
        var key = (q.tt || "") + "\u0000" + (q.t || "");
        if (idx[key] === undefined) { idx[key] = byClass.length; byClass.push({ tt: q.tt, t: q.t, n: 0 }); }
        byClass[idx[key]].n++;
      });
      var classRows = byClass.map(function (c) {
        var label = c.t
          ? '<a href="topic.html?topic=' + esc(c.t) + '">' + esc(c.tt) + "</a>"
          : "<span>" + esc(c.tt) + ' <span class="sb-nolect">' + esc(ar() ? "· لا صفحة محاضرة بعد" : "· no lecture page yet") + "</span></span>";
        return "<tr><td>" + label + "</td><td>" + App.ltr(String(c.n)) + "</td></tr>";
      }).join("");
      var classSum = byClass.reduce(function (a, c) { return a + c.n; }, 0);

      var docRows = (B.docs || []).map(function (d) {
        var n = items.filter(function (x) { return x.doc === d.id; }).length;
        var open = items.filter(function (x) { return x.doc === d.id && x.kind === "open"; }).length;
        return "<tr><td>" + esc(d.title) + "</td><td>" + App.ltr(String(n)) +
          (open ? " (" + esc(ar() ? "منها " : "of which ") + App.ltr(String(open)) + esc(ar() ? " مفتوح" : " open") + ")" : "") + "</td></tr>";
      }).join("");

      var rows = items.map(function (q) {
        var d = doc(q.doc);
        var isOpen = q.kind === "open";
        var opts = isOpen ? "" : '<ul class="sb-opts">' + q.o.map(function (o, oi) {
          return '<li><label class="sb-opt" data-oi="' + oi + '">' +
            '<input type="radio" name="' + esc(q.id) + '" value="' + oi + '">' +
            '<span dir="ltr">' + esc(o) + "</span></label></li>";
        }).join("") + "</ul>";
        var saved = store("srcbank:" + q.id + ":reason") || "";
        var meta = q.t
          ? '<a href="topic.html?topic=' + esc(q.t) + '">' + esc(q.tt) + "</a>"
          : "<span>" + esc(q.tt) + "</span>";
        var label = isOpen ? (ar() ? "سؤال تصميم" : "design step") : (ar() ? "اختيار من متعدد" : "multiple choice");
        return '<li class="sb-q' + (isOpen ? " sb-q-open" : "") + '" data-id="' + esc(q.id) + '" data-a="' + (isOpen ? "" : q.a) + '">' +
          '<div class="sb-head"><span class="sb-n">' + App.ltr(String(q.no)) + "</span>" +
            '<span class="sb-tag">' + esc(d.title) + "</span></div>" +
          '<p class="sb-text" dir="ltr">' + esc(q.q) + "</p>" +
          '<p class="sb-meta">' + meta +
            '<span class="chip outline">' + esc(ar() ? "مستوى " : "level ") + App.ltr(String(q.lvl)) + "</span>" +
            '<span class="chip outline">' + esc(label) + "</span>" +
            (q.bonus ? '<span class="chip outline">' + esc(ar() ? "إثرائي غير محتسب" : "bonus, not graded") + "</span>" : "") +
            (q.ans || q.eq ? '<span class="chip outline">' + esc(ar() ? "معها إجابة نموذجية" : "model answer") + "</span>"
                   : '<span class="chip outline">' + esc(ar() ? "الإجابة النموذجية قيد النقل" : "answer pending") + "</span>") + "</p>" +
          opts +
          '<details class="sb-hint"><summary>' + esc(ar() ? "التوضيح العربي من الملف (تلميح)" : "Arabic note from the file (hint)") + "</summary>" +
            "<p>" + esc(q.hint) + "</p></details>" +
          '<label class="sb-reason-l" for="rs-' + esc(q.id) + '">' + esc(ar() ? "السبب / المعادلة (مطلوب في الواجب الأصلي)" : "Reason / equation") + "</label>" +
          '<textarea class="sb-reason" id="rs-' + esc(q.id) + '" rows="2" dir="auto" placeholder="' +
            esc(ar() ? "سطر واحد أو معادلة" : "one sentence or an equation") + '">' + esc(saved) + "</textarea>" +
          '<div class="sb-act"><button class="btn sm" type="button" data-act="check">' +
            esc(isOpen ? (ar() ? "أظهر الإجابة النموذجية" : "Show the model answer") : (ar() ? "صحّح" : "Check")) + "</button>" +
            '<span class="sb-out" aria-live="polite"></span></div>' +
          '<div class="sb-ans" hidden></div></li>';
      }).join("");

      var rev = review.map(function (r) {
        return '<li><b>' + esc(doc(r.doc).title) + " · " + esc(ar() ? "سؤال " : "Q") + " " + App.ltr(String(r.no)) + "</b> " + esc(r.why) + "</li>";
      }).join("");

      var notes = (B.docs || []).filter(function (d) { return d.note; }).map(function (d) {
        return '<li><b>' + esc(d.title) + "</b> " + esc(d.note) + "</li>";
      }).join("");

      return '<div class="wrap sb"><p class="kicker"><a href="bank.html">' + esc(ar() ? "بنك الأسئلة" : "Question bank") + "</a></p>" +
        "<h1>" + esc(ar() ? "أسئلة من ملفات المصدر" : "Questions from the source files") + "</h1>" +
        '<p class="lead">' + esc(B.source || "") + "</p>" +
        (B.keySource ? '<p class="sb-keysrc">' + esc(B.keySource) + "</p>" : "") +
        '<p class="sb-counts">' + esc(ar() ? "الدفعة الحالية: " : "This batch: ") +
          App.ltr(String(items.length)) + esc(ar() ? " سؤالًا · " : " questions · ") +
          App.ltr(String(withAns)) + esc(ar() ? " معها إجابة نموذجية · " : " with a model answer · ") +
          App.ltr(String(review.length)) + esc(ar() ? " في قائمة المراجعة" : " on the review list") + "</p>" +
        '<p class="c-rule">' + esc(ar()
          ? "نص السؤال والاختيارات والتوضيح العربي منقول حرفيًا من الملف، بالإنجليزية كما كُتب. الاختيارات لا تُخلط هنا: الترتيب هو ترتيب الملف، ومكان الإجابة محفوظ في الصفحة للتدقيق. ملفات الواجبات لا تحتوي مفتاح إجابات، فالإجابة النموذجية إما محسوبة من معطيات السؤال، أو مأخوذة من نص الملف نفسه، أو منقولة من مفتاح أوراق المراجعة، ومكتوب أسفل كل إجابة مصدرها."
          : "Question text, options and the Arabic note are verbatim from the file.") + "</p>" +
        '<h2 class="c-sub">' + esc(ar() ? "التوزيع على المحاضرات" : "By lecture") + "</h2>" +
        '<table class="sb-tab"><thead><tr><th>' + esc(ar() ? "المحاضرة / الوحدة" : "Lecture") + "</th><th>" +
          esc(ar() ? "عدد الأسئلة" : "Questions") + "</th></tr></thead><tbody>" + classRows +
          '<tr class="sb-tot"><td>' + esc(ar() ? "الإجمالي" : "Total") + "</td><td>" + App.ltr(String(classSum)) + "</td></tr></tbody></table>" +
        '<h2 class="c-sub">' + esc(ar() ? "الملفات" : "Files") + "</h2>" +
        '<table class="sb-tab"><thead><tr><th>' + esc(ar() ? "الملف" : "File") + "</th><th>" +
          esc(ar() ? "عدد الأسئلة" : "Questions") + "</th></tr></thead><tbody>" + docRows + "</tbody></table>" +
        (notes ? '<ul class="sb-notes">' + notes + "</ul>" : "") +
        '<ol class="sb-list">' + rows + "</ol>" +
        '<h2 class="c-sub">' + esc(ar() ? "قائمة المراجعة" : "Review list") + "</h2>" +
        (rev ? '<ul class="sb-review">' + rev + "</ul>"
             : '<p class="sb-empty">' + esc(ar() ? "لا شيء: كل سؤال في الدفعة له إجابة نموذجية بمصدرها." : "Nothing pending: every question in this batch has a sourced model answer.") + "</p>") +
        "</div>";
    },
    after: function () {
      var list = document.querySelector(".sb-list");
      if (!list) return;
      list.addEventListener("click", function (e) {
        var btn = e.target.closest('[data-act="check"]');
        if (!btn) return;
        var q = btn.closest(".sb-q");
        var id = q.getAttribute("data-id");
        var a = +q.getAttribute("data-a");
        var isOpen = q.classList.contains("sb-q-open");
        var picked = q.querySelector("input:checked");
        var out = q.querySelector(".sb-out");
        var ansBox = q.querySelector(".sb-ans");
        var reason = q.querySelector(".sb-reason");
        if (reason) store("srcbank:" + id + ":reason", reason.value);
        var item = (S().items || []).filter(function (x) { return x.id === id; })[0] || {};
        var ansHTML = (item.ans || item.eq)
          ? '<p class="sb-ans-t">' + esc(ar() ? "الإجابة النموذجية" : "Model answer") +
            (item.ansTag ? ' <span class="sb-ans-src">' + esc(ansTag(item.ansTag)) + "</span>" : "") + "</p>" +
            (item.eq ? '<p class="sb-eq" dir="ltr">' + esc(item.eq) + "</p>" : "") +
            (item.ans ? "<p>" + esc(item.ans) + "</p>" : "")
          : '<p class="sb-ans-t">' + esc(ar() ? "الإجابة النموذجية قيد النقل" : "Model answer pending") + "</p>" +
            "<p>" + esc(ar() ? "الاختيار الصحيح مثبت، والسبب النموذجي يُنقل من شرح الملف — السؤال في قائمة المراجعة." : "The correct option is fixed; the model reason is being transcribed from the file.") + "</p>";

        if (isOpen) {
          if (!ansBox.hidden) { ansBox.hidden = true; out.textContent = ""; return; }
          ansBox.hidden = false; ansBox.innerHTML = ansHTML; return;
        }
        Array.prototype.forEach.call(q.querySelectorAll(".sb-opt"), function (l) {
          var oi = +l.getAttribute("data-oi");
          l.classList.toggle("is-right", oi === a);
          l.classList.toggle("is-wrong", !!picked && oi === +picked.value && oi !== a);
        });
        if (!picked) { out.textContent = ar() ? "اختر إجابة أولًا." : "Pick an answer first."; return; }
        out.textContent = +picked.value === a ? (ar() ? "إجابة صحيحة" : "Correct") : (ar() ? "إجابة غير صحيحة" : "Not correct");
        out.className = "sb-out " + (+picked.value === a ? "ok" : "no");
        ansBox.hidden = false;
        ansBox.innerHTML = ansHTML;
      });
    }
  };

  /* a way in from the bank page itself: the source batch is a page of its own */
  function linkFromBank() {
    if (!document.body || document.body.getAttribute("data-page") !== "bank") return;
    var main = document.getElementById("main");
    if (!main || main.querySelector(".sb-link")) return;
    var p = document.createElement("p");
    p.className = "sb-link wrap";
    p.innerHTML = '<a class="btn ghost sm" href="bank-source.html">' +
      (ar() ? "أسئلة من ملفات المصدر" : "Questions from the source files") + "</a>";
    main.appendChild(p);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(linkFromBank, 700); });
  else setTimeout(linkFromBank, 700);
})();
