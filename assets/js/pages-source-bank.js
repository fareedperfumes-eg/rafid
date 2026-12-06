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
  function docTitle(id) {
    var d = (S().docs || []).filter(function (x) { return x.id === id; })[0];
    return d ? d.title : id;
  }

  Pages.sourcebank = {
    render: function () {
      var B = S();
      var items = B.items || [];
      var withAns = items.filter(function (x) { return !!x.ans; }).length;
      var review = B.review || [];
      var rows = items.map(function (q) {
        var opts = q.o.map(function (o, oi) {
          return '<li><label class="sb-opt" data-oi="' + oi + '">' +
            '<input type="radio" name="' + q.id + '" value="' + oi + '">' +
            '<span dir="ltr">' + esc(o) + "</span></label></li>";
        }).join("");
        var saved = store("srcbank:" + q.id + ":reason") || "";
        return '<li class="sb-q" data-id="' + esc(q.id) + '" data-a="' + q.a + '">' +
          '<div class="sb-head"><span class="sb-n">' + App.ltr(String(q.no)) + "</span>" +
            '<span class="sb-tag">' + esc(docTitle(q.doc)) + "</span></div>" +
          '<p class="sb-text" dir="ltr">' + esc(q.q) + "</p>" +
          '<p class="sb-meta"><a href="topic.html?topic=' + esc(q.t) + '">' + esc(q.tt) + "</a>" +
            '<span class="chip outline">' + esc(ar() ? "مستوى " : "level ") + App.ltr(String(q.lvl)) + "</span>" +
            (q.ans ? '<span class="chip outline">' + esc(ar() ? "معها إجابة نموذجية" : "model answer") + "</span>"
                   : '<span class="chip outline">' + esc(ar() ? "الإجابة النموذجية قيد النقل" : "answer pending") + "</span>") + "</p>" +
          '<ul class="sb-opts">' + opts + "</ul>" +
          '<details class="sb-hint"><summary>' + esc(ar() ? "التوضيح العربي من الملف (تلميح)" : "Arabic note from the file (hint)") + "</summary>" +
            "<p>" + esc(q.hint) + "</p></details>" +
          '<label class="sb-reason-l" for="rs-' + esc(q.id) + '">' + esc(ar() ? "السبب / المعادلة (مطلوب في الواجب الأصلي)" : "Reason / equation") + "</label>" +
          '<textarea class="sb-reason" id="rs-' + esc(q.id) + '" rows="2" dir="auto" placeholder="' +
            esc(ar() ? "سطر واحد أو معادلة" : "one sentence or an equation") + '">' + esc(saved) + "</textarea>" +
          '<div class="sb-act"><button class="btn sm" type="button" data-act="check">' + esc(ar() ? "صحّح" : "Check") + "</button>" +
            '<span class="sb-out" aria-live="polite"></span></div>' +
          '<div class="sb-ans" hidden></div></li>';
      }).join("");
      var rev = review.map(function (r) {
        return '<li><b>' + esc(ar() ? "سؤال " : "Q") + " " + App.ltr(String(r.no)) + "</b> " + esc(r.why) + "</li>";
      }).join("");
      return '<div class="wrap sb"><p class="kicker"><a href="bank.html">' + esc(ar() ? "بنك الأسئلة" : "Question bank") + "</a></p>" +
        "<h1>" + esc(ar() ? "أسئلة من ملفات المصدر" : "Questions from the source files") + "</h1>" +
        '<p class="lead">' + esc(B.source || "") + "</p>" +
        '<p class="sb-counts">' + esc(ar() ? "الدفعة الحالية: " : "This batch: ") +
          App.ltr(String(items.length)) + esc(ar() ? " سؤالًا · " : " questions · ") +
          App.ltr(String(withAns)) + esc(ar() ? " معها إجابة نموذجية · " : " with a model answer · ") +
          App.ltr(String(review.length)) + esc(ar() ? " في قائمة المراجعة" : " on the review list") + "</p>" +
        '<p class="c-rule">' + esc(ar()
          ? "نص السؤال والاختيارات والتوضيح العربي منقول حرفيًا من الملف، بالإنجليزية كما كُتب. الاختيارات لا تُخلط هنا: الترتيب هو ترتيب الملف، ومكان الإجابة محفوظ في الصفحة للتدقيق."
          : "Question text, options and the Arabic note are verbatim from the file.") + "</p>" +
        '<ol class="sb-list">' + rows + "</ol>" +
        (rev ? '<h2 class="c-sub">' + esc(ar() ? "قائمة المراجعة" : "Review list") + "</h2><ul class=\"sb-review\">" + rev + "</ul>" : "") +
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
        var picked = q.querySelector("input:checked");
        var out = q.querySelector(".sb-out");
        var ansBox = q.querySelector(".sb-ans");
        var reason = q.querySelector(".sb-reason");
        if (reason) store("srcbank:" + id + ":reason", reason.value);
        var item = (S().items || []).filter(function (x) { return x.id === id; })[0] || {};
        Array.prototype.forEach.call(q.querySelectorAll(".sb-opt"), function (l) {
          var oi = +l.getAttribute("data-oi");
          l.classList.toggle("is-right", oi === a);
          l.classList.toggle("is-wrong", !!picked && oi === +picked.value && oi !== a);
        });
        if (!picked) { out.textContent = ar() ? "اختر إجابة أولًا." : "Pick an answer first."; return; }
        out.textContent = +picked.value === a ? (ar() ? "إجابة صحيحة" : "Correct") : (ar() ? "إجابة غير صحيحة" : "Not correct");
        out.className = "sb-out " + (+picked.value === a ? "ok" : "no");
        ansBox.hidden = false;
        ansBox.innerHTML = item.ans
          ? '<p class="sb-ans-t">' + esc(ar() ? "الإجابة النموذجية" : "Model answer") + "</p><p>" + esc(item.ans) + "</p>"
          : '<p class="sb-ans-t">' + esc(ar() ? "الإجابة النموذجية قيد النقل" : "Model answer pending") + "</p>" +
            "<p>" + esc(ar() ? "الاختيار الصحيح مثبت، والسبب النموذجي يُنقل من شرح الملف — السؤال في قائمة المراجعة." : "The correct option is fixed; the model reason is being transcribed from the file.") + "</p>";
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
