/* Curriculum state: what exists, what is written, what is filmed, and what is
   missing. Reads data/curriculum-state.js, which tools/build-curriculum-state.js
   generates from the spine, the series and the chapter files. */
(function () {
  var Pages = (window.Pages = window.Pages || {});
  function esc(s) { return window.App && App.esc ? App.esc(s) : String(s == null ? "" : s); }
  function num(n) { return window.App && App.ltr ? App.ltr(String(n)) : String(n); }

  function chip(ok, yes, no) {
    return '<span class="chip ' + (ok ? "built" : "draft") + '">' + esc(ok ? yes : no) + "</span>";
  }

  function row(r) {
    var flags = chip(r.page, "موجود", "لا صفحة") + chip(r.written, "مكتوب", "بلا متن") +
      chip(r.filmed, "مصوّر", "بلا فيديو");
    var counts = [];
    if (r.quiz) counts.push(num(r.quiz) + " كويز");
    if (r.cp) counts.push(num(r.cp) + " نقطة تفتيش");
    if (r.bank) counts.push(num(r.bank) + " سؤال بنك");
    return '<li class="cs-row"><a class="cs-t" href="topic.html?topic=' + encodeURIComponent(r.id) + '">' +
      esc(r.title) + '</a><span class="cs-flags">' + flags + "</span>" +
      '<span class="cs-c">' + esc(counts.length ? counts.join(" · ") : "لا تمارين") + "</span></li>";
  }

  function levelBlock(L) {
    return '<section class="cs-lvl"><h3><span class="cs-code">' + esc(L.id) + "</span> " + esc(L.ar) +
      ' <span class="cs-sub">' + esc(L.sub && L.sub.ar ? L.sub.ar : "") + "</span></h3>" +
      '<ul class="cs-list">' + L.topics.map(row).join("") + "</ul></section>";
  }

  Pages.cstate = {
    render: function () {
      var S = window.CURRICULUM_STATE;
      if (!S) return '<div class="wrap"><p>' + esc("ملف الحالة مش متولّد.") + "</p></div>";
      var t = S.totals;
      var byId = {};
      S.levels.forEach(function (L) { byId[L.id] = L; });

      var facts = [
        [num(t.topics), "درس في الخريطة"],
        [num(t.written), "درس مكتوب"],
        [num(t.filmed), "درس مصوّر"],
        [num(t.quiz + t.cp), "تمرين في الدرس"]
      ];

      var tracks = S.tracks.map(function (tr) {
        var lv = (tr.levels || []).filter(function (id) { return byId[id]; });
        if (!lv.length) return "";
        return '<section class="cs-track"><h2>' + esc(tr.ar) +
          ' <span class="cs-sub">' + esc(tr.note || "") + "</span></h2>" +
          lv.map(function (id) { return levelBlock(byId[id]); }).join("") + "</section>";
      }).join("");

      var waiting = S.tracks.filter(function (tr) {
        return !(tr.levels || []).some(function (id) { return byId[id]; });
      });
      var waitingBlock = waiting.length
        ? '<section class="cs-track"><h2>' + esc("مسارات مستنية مصدرها") + " (" + num(waiting.length) + ")" +
          '<span class="cs-sub">' + esc("كل مسار بيتبني لما مجاله من الموسوعة يخلص. مش قبل كده، ومش بعناوين من غير دروس.") + "</span></h2>" +
          '<ul class="cs-list">' + waiting.map(function (tr) {
            return '<li class="cs-row"><span class="cs-t">' + esc(tr.ar) +
              (tr.note ? ' <span class="cs-c">' + esc(tr.note) + "</span>" : "") + "</span></li>";
          }).join("") + "</ul></section>"
        : "";

      var outside = S.outside.length
        ? '<section class="cs-track"><h2>' + esc("دروس مكتوبة خارج الخريطة") + " (" + num(S.outside.length) + ")" +
          '<span class="cs-sub">' + esc("ليها صفحة ومتن، ومش مدرجة تحت أي مستوى. محتاجة مكان في الخريطة.") + "</span></h2>" +
          '<ul class="cs-list">' + S.outside.map(function (r) {
            return '<li class="cs-row"><span class="cs-t">' + esc(r.title) + "</span>" +
              '<span class="cs-flags">' + chip(r.written, "مكتوب", "بلا متن") + chip(r.filmed, "مصوّر", "بلا فيديو") + "</span></li>";
          }).join("") + "</ul>" +
          '<p class="cs-rule">' + esc("المساران اللي المفروض ياخدوهم (تبطين القنوات، والري والصرف) موجودين في قائمة المسارات وفيهم صفر مستويات، فمفيش مكان يحطهم فيه من غير ما نألف مستوى.") + "</p>" +
          "</section>"
        : "";

      return '<div class="wrap cs"><p class="kicker">' + esc("حالة المنهج") + "</p>" +
        "<h1>" + esc("إيه الموجود، وإيه المكتوب، وإيه المصوّر") + "</h1>" +
        '<p class="cs-rule">' + esc("التصنيف ده مبدئي ومستخرج من ملفات المنهج الحالية، وبيتغيّر لما خريطة المنهج النهائية توصل. الأرقام كلها معدودة من الملفات نفسها.") + "</p>" +
        '<div class="facts">' + facts.map(function (f) {
          return '<div class="fact"><b>' + f[0] + "</b><span>" + esc(f[1]) + "</span></div>";
        }).join("") + "</div>" +
        '<p class="cs-built">' + esc("اتولّد في ") + (window.App && App.ltr ? App.ltr(S.built) : S.built) + "</p>" +
        tracks + waitingBlock + outside + "</div>";
    }
  };
})();
