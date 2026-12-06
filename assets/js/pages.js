/* ==========================================================================
   Pages: home, tracks, track, approach.
   ========================================================================== */
(function () {
  "use strict";
  var App = window.App;
  function ar2() { return App.lang === "ar"; }
  var Pages = (window.Pages = window.Pages || {});

  function crumbs(items) {
    var parts = ['<a href="index.html">' + App.esc(App.t("crumbs_home")) + "</a>"];
    items.forEach(function (it) {
      parts.push('<span class="sep">/</span>');
      parts.push(it.href ? '<a href="' + it.href + '">' + App.esc(it.label) + "</a>" : '<span class="here">' + App.esc(it.label) + "</span>");
    });
    return '<div class="wrap"><nav class="crumbs">' + parts.join("") + "</nav></div>";
  }

  function heroFigure() {
    return '' +
      '<svg viewBox="0 0 520 300" role="img" aria-label="Canal section diagram">' +
        '<defs><pattern id="hg" width="8" height="8" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">' +
          '<line x1="0" y1="0" x2="0" y2="8" stroke="#c9c1af" stroke-width="1"/></pattern></defs>' +
        '<line x1="30" y1="70" x2="490" y2="70" stroke="#ddd6c7" stroke-width="1" stroke-dasharray="4 5"/>' +
        '<polygon points="80,70 180,190 340,190 440,70" fill="#f5f2ea" stroke="#0d5c63" stroke-width="2.2"/>' +
        '<polygon points="113,100 407,100 340,190 180,190" fill="#dcebe9"/>' +
        '<line x1="113" y1="100" x2="407" y2="100" stroke="#0d5c63" stroke-width="1.6" stroke-dasharray="7 4"/>' +
        '<polygon points="80,70 180,190 340,190 440,70" fill="url(#hg)" opacity=".5"/>' +
        '<line x1="180" y1="190" x2="340" y2="190" stroke="#0d5c63" stroke-width="3"/>' +
        '<g stroke="#41535d" stroke-width="1" fill="#41535d" font-family="Plex Arabic, sans-serif" font-size="11.5">' +
          '<line x1="180" y1="214" x2="340" y2="214"/><line x1="180" y1="209" x2="180" y2="219"/><line x1="340" y1="209" x2="340" y2="219"/>' +
          '<text x="260" y="232" text-anchor="middle">b</text>' +
          '<line x1="260" y1="100" x2="260" y2="190"/><line x1="255" y1="100" x2="265" y2="100"/><line x1="255" y1="190" x2="265" y2="190"/>' +
          '<text x="272" y="150" text-anchor="start">y</text>' +
          '<text x="96" y="58" text-anchor="middle">1.5 : 1</text>' +
          '<text x="424" y="58" text-anchor="middle">1.5 : 1</text>' +
        "</g>" +
        '<g stroke="#ddd6c7" stroke-width="1">' +
          '<line x1="40" y1="40" x2="40" y2="260"/><line x1="480" y1="40" x2="480" y2="260"/>' +
        "</g>" +
        '<g font-family="Plex Arabic, sans-serif" font-size="11" fill="#6b7a83">' +
          '<text x="260" y="285" text-anchor="middle">' + (App.lang === "ar" ? "مقطع قناة: المقطع المبلل هو ما تُحسب عليه الفواقد" : "Canal section: losses act on the wetted perimeter") + "</text>" +
        "</g>" +
      "</svg>";
  }

  function trackCard(tr) {
    var ts = App.topicsOf(tr.id);
    var built = ts.filter(function (t) { return t.status === "built"; }).length;
    var pct = App.trackPercent(tr.id);
    var chip = built === ts.length && ts.length > 0
      ? '<span class="chip built dot">' + App.esc(App.t("built_badge")) + "</span>"
      : (built > 0 ? '<span class="chip partial dot">' + App.esc(App.t("status_built")) + "</span>"
                   : '<span class="chip outline">' + App.esc(App.t("outline_badge")) + "</span>");
    return '' +
      '<article class="track-card">' +
        '<div class="tc-top"><h3><a href="track.html?track=' + tr.id + '">' + App.esc(App.L(tr.title)) +
          '</a><span class="en">' + App.esc(tr.title.en) + "</span></h3>" + App.icon(tr.icon) + "</div>" +
        "<p>" + App.esc(App.L(tr.short)) + "</p>" +
        '<div class="tc-meta"><span><b>' + tr.levels.length + "</b> " + App.esc(App.t("levels_n")) + "</span>" +
        "<span><b>" + ts.length + "</b> " + App.esc(App.t("topics_n")) + "</span>" + chip + "</div>" +
        (pct > 0 ? '<div class="prog-row" style="margin-top:10px">' + App.bar(pct, "thin") + "<span>" + pct + "%</span></div>" : "") +
      "</article>";
  }

  /* ---------------------------------------------------------------- home */

  /* The first screen teaches one idea from the material, worked, before any catalogue. */
  function ideaBlock() {
    var ar = App.lang === "ar";
    return '<section class="section tight"><div class="wrap">' +
      '<div class="idea">' +
        '<div class="idea-head">' +
          '<span class="eyebrow">' + App.esc(ar ? "فكرة واحدة من المادة، محلولة" : "One idea from the material, worked") + "</span>" +
          "<h2>" + App.esc(ar ? "الماء لا يختار سرعته. المقطع هو الذي يختارها." : "Water does not choose its speed. The section does.") + "</h2>" +
        "</div>" +
        '<div class="idea-grid">' +
          '<div class="idea-math">' +
            '<div class="slide-formula" style="margin:0">' +
              '<div class="fx">' + App.math("Q = (1/n) · A · R^(2/3) · S^(1/2)") + "</div>" +
              '<span class="cap">' + App.esc(ar ? "معادلة مانينغ، من المجلد G0، الفصل السادس" : "Manning, from volume G0, chapter 6") + "</span>" +
            "</div>" + scaleLine +
            '<ol class="idea-steps">' +
              "<li>" + App.esc(ar ? "ترعة عرضها 5 أمتار وميلها الجانبي 1.5، والماء فيها بعمق 1.8 متر." : "A channel 5 m wide, side slope 1.5, water 1.8 m deep.") + "</li>" +
              "<li>" + App.esc(ar ? "المقطع المبلل A = 13.86 مترًا مربعًا، والمحيط المبلل P = 11.49 مترًا، ونصف القطر الهيدروليكي R = 1.206 متر." : "Wetted area 13.86 m², wetted perimeter 11.49 m, hydraulic radius 1.206 m.") + "</li>" +
              "<li>" + App.esc(ar ? "بخشونة n = 0.022 وميل S = 0.0002، يخرج التصرف Q = 10.10 متر مكعب في الثانية." : "With n = 0.022 and S = 0.0002, the discharge is 10.10 m³/s.") + "</li>" +
            "</ol>" +
          "</div>" +
          '<div class="idea-side">' +
            "<h3>" + App.esc(ar ? "لماذا تبدأ من هنا؟" : "Why start here?") + "</h3>" +
            "<p>" + App.esc(ar ? "لأن كل حد في المعادلة يقيس شيئًا مختلفًا: الخشونة تقاوم، والمقطع يمرر، والميل يدفع. من يفهم الثلاثة يحسب ترعة، ومن يحفظ الرقم لا يحسب شيئًا." : "Each term measures something different: roughness resists, the section passes, the slope drives.") + "</p>" +
            "<p>" + App.esc(ar ? "هذه هي طريقة مَجْرَى في كل فصل: فكرة واحدة، ثم مثال محلول من المجلد بخطواته، ثم امتحان، ثم قرار مكتوب." : "That is how every Rafid chapter works: one idea, the volume's worked example step by step, an exam, then a written decision.") + "</p>" +
            '<a class="btn" href="topic.html?topic=wsgv106">' + App.esc(ar ? "افتح الفصل كاملًا" : "Open the chapter") + App.icon("arrow", "") + "</a>" +
          "</div>" +
        "</div>" +
      "</div>" +
    "</div></section>";
  }


  /* The hero teaches one idea from the material: equation, three real numbers, result. */
  function heroIdea() {
    var ar = App.lang === "ar";
    return '<div class="hero-idea">' +
      '<div class="slide-formula" style="margin:0 0 12px">' +
        '<div class="fx">' + App.math("Q = (1/n) \u00b7 A \u00b7 R^(2/3) \u00b7 S^(1/2)") + "</div>" +
        '<span class="cap">' + App.esc(ar ? "\u0645\u0639\u0627\u062f\u0644\u0629 \u0645\u0627\u0646\u064a\u0646\u063a \u00b7 \u0627\u0644\u0645\u062c\u0644\u062f G0\u060c \u0627\u0644\u0641\u0635\u0644 \u0627\u0644\u0633\u0627\u062f\u0633" : "Manning \u00b7 volume G0, chapter 6") + "</span>" +
      "</div>" +
      '<ul class="hero-nums">' +
        "<li>" + App.esc(ar ? "\u062a\u0631\u0639\u0629 \u0639\u0631\u0636\u0647\u0627 " : "width ") + App.ltr("5 m") + App.esc(ar ? "\u060c \u0648\u0645\u064a\u0644 \u062c\u0627\u0646\u0628\u064a " : ", side slope ") + App.ltr("1.5") + App.esc(ar ? "\u060c \u0648\u0639\u0645\u0642 \u0645\u0627\u0621 " : ", depth ") + App.ltr("1.8 m") + "</li>" +
        "<li>" + App.esc(ar ? "\u0627\u0644\u0645\u0642\u0637\u0639 " : "area ") + App.ltr("A = 13.86 m\u00b2") + App.esc(ar ? "\u060c \u0648\u0627\u0644\u0645\u062d\u064a\u0637 " : ", perimeter ") + App.ltr("P = 11.49 m") + App.esc(ar ? "\u060c \u0648\u0646\u0635\u0641 \u0627\u0644\u0642\u0637\u0631 " : ", radius ") + App.ltr("R = 1.206 m") + "</li>" +
        "<li>" + App.esc(ar ? "\u0628\u062e\u0634\u0648\u0646\u0629 " : "roughness ") + App.ltr("n = 0.022") + App.esc(ar ? " \u0648\u0645\u064a\u0644 " : ", slope ") + App.ltr("S = 0.0002") + "</li>" +
      "</ul>" +
      '<div class="hero-result"><span>' + App.esc(ar ? "\u0627\u0644\u062a\u0635\u0631\u0641" : "discharge") + "</span><b>" + App.ltr("Q = 10.10 m\u00b3/s") + "</b></div>" +
      '<a class="link" href="topic.html?topic=wsgv106">' + App.esc(ar ? "\u0627\u0641\u062a\u062d \u0627\u0644\u0641\u0635\u0644 \u0643\u0627\u0645\u0644\u064b\u0627 \u2190" : "Open the chapter \u2192") + "</a>" +
    "</div>";
  }

  /* ------------------------------------------------------------- home bits */

  /* The hero photograph: the canal and its weir, the picture the whole identity
     is read from. It is the first thing a visitor sees, so it is a real
     engineering subject, not a texture. */
  function heroShot() {
    if (!window.MAJRA ACADEMY_COVERS) return "";
    var ar = App.lang === "ar";
    var c = window.MAJRA ACADEMY_COVERS;
    return '<div class="hero-shot ticks">' +
      c.img("hero-canal-gate", ar
        ? "صورة جوية لقناة مبطنة وقنطرة تحكم تصرف الماء منها إلى المصب"
        : "Aerial of a lined canal and the barrage that releases its water downstream", "", "(max-width:1000px) 100vw, 46vw") +
      '<span class="shot-corner">' + App.esc(ar ? "قناة · قنطرة تحكم" : "canal · barrage") + "</span>" +
      '<span class="shot-label"><i></i>' + App.esc(ar ? "تبطين القنوات · المنشآت المائية" : "canal lining · hydraulic structures") + "</span>" +
      "</div>";
  }

  /* The domain map: every domain the platform teaches, named in Arabic and in
     English, then the four stages the work passes through. This is the map of
     the field before it is a list of lessons. */
  function domainMap() {
    var ar = App.lang === "ar";
    var rows = window.TRACKS.map(function (tr, i) {
      var n = (i + 1 < 10 ? "0" : "") + (i + 1);
      var cv = window.MAJRA ACADEMY_COVERS && window.MAJRA ACADEMY_COVERS.coverFor(tr.id, App.lang);
      return '<a class="dom" href="track.html?track=' + tr.id + '">' +
        '<span class="dom-th">' + (cv ? '<img src="' + window.MAJRA ACADEMY_COVERS.dir + cv.file +
          '-480.webp" alt="" loading="lazy" decoding="async">' : "") + "</span>" +
        '<span class="dom-n">' + n + "</span>" +
        '<span class="dom-t"><span class="dom-ar">' + App.esc(App.L(tr.title)) + "</span>" +
        '<span class="dom-en">' + App.esc(tr.title.en) + "</span></span>" +
        '<span class="dom-go" aria-hidden="true">→</span></a>';
    }).join("");
    return '<section class="section"><div class="wrap">' +
      '<div class="sec-head"><div><h2>' + App.esc(ar ? "خريطة المنظومة" : "The system map") + "</h2>" +
      "<p>" + App.esc(ar
        ? "المجال كله قبل الدروس: تسعة تخصصات، وكل واحد منها يمر بأربع مراحل."
        : "The whole field before the lessons: nine domains, each running through four stages.") + "</p></div></div>" +
      '<div class="dom-grid">' + rows + "</div>" +
      '<div class="dom-bar"><span>' + App.esc(ar ? "المراحل" : "stages") + "</span><span>" +
        App.esc(ar ? "التصميم" : "Design") + ' <b>·</b> ' + App.esc(ar ? "التنفيذ" : "Construction") + ' <b>·</b> ' +
        App.esc(ar ? "التشغيل" : "Operation") + ' <b>·</b> ' + App.esc(ar ? "الصيانة" : "Maintenance") + "</span></div>" +
      "</div></section>";
  }

  /* A wide photograph between sections: the field itself, once, at full width. */
  function fieldBand() {
    if (!window.MAJRA ACADEMY_COVERS) return "";
    var ar = App.lang === "ar";
    return '<section class="section tight"><div class="wrap">' +
      '<div class="shot r21-9 ticks">' + window.MAJRA ACADEMY_COVERS.img("spillway", ar
        ? "تصريف مياه الفيضان من سد عبر مفيض خرساني"
        : "Flood water discharging from a dam over a concrete spillway", "", "100vw") +
      "</div>" +
      '<p class="shot-cap">' + App.esc(ar
        ? "مفيض سد أثناء التصريف · من صور المرجع البصري للمنصة"
        : "A dam spillway discharging · from the platform's visual reference set") + "</p>" +
      "</div></section>";
  }

  Pages.home = {
    after: function () {
      var el = document.querySelector("[data-rafid-hero3d]");
      if (!el || !window.RafidHero3D || el.getAttribute("data-rh3d")) return;
      try { el._rh3d = window.RafidHero3D.mount(el); } catch (e) {}
    },
    render: function () {
      var builtTopic = App.topic("cl-seepage");
      var st = App.overall();
      var facts = [
        [window.TRACKS.length, App.t("facts_tracks")],
        [window.TOPICS.length, App.t("facts_topics")],
        [window.TOPICS.filter(function (t) { return t.status === "built"; }).length, App.t("facts_built")],
        [window.REFS.length, App.t("facts_refs")]
      ];
      return '' +
        '<section class="hero"><div class="wrap hero-in">' +
          "<div>" +
            '<span class="eyebrow">' + App.esc(App.t("hero_eyebrow")) + "</span>" +
            "<h1>" + App.esc(App.t("hero_title")) + ' <span class="thin">' + App.esc(App.t("hero_title_2")) + "</span></h1>" +
            '<p class="lede">' + App.esc(App.t("hero_lede")) + "</p>" +
            '<p class="lede-sub">' + App.esc(App.t("hero_lede_2")) + "</p>" +
            '<div class="hero-cta">' +
              '<a class="btn" href="topic.html?topic=cl-seepage">' + App.esc(App.t("cta_start")) + App.icon("arrow", "") + "</a>" +
              '<a class="btn ghost" href="tracks.html">' + App.esc(App.t("cta_tracks")) + "</a>" +
            "</div>" +
          "</div>" +
          '<div class="hero-fig">' + heroShot() + heroIdea() + "</div>" +
        "</div>" +
        '<div class="wrap hero3d-wrap"><div class="hero3d" data-rafid-hero3d aria-label="' +
          App.esc(ar2() ? "مقطع القناة ثلاثي الأبعاد" : "The channel section in three dimensions") + '"></div>' +
          '<p class="hero3d-cap">' + App.esc(ar2()
            ? "مقطع القناة بمنسوب الماء نفسه المحسوب من مانينغ. الأبعاد والتصرف على الرسم."
            : "The channel section at the water level computed from Manning. Dimensions and discharge on the drawing.") + "</p></div>" +
        "</section>" +

        '<section class="section tight"><div class="wrap">' +
          '<div class="facts">' + facts.map(function (f) {
            return '<div class="fact"><b>' + f[0] + "</b><span>" + App.esc(f[1]) + "</span></div>";
          }).join("") + "</div>" +
          '<p style="font-size:12.5px;color:var(--ink-3);margin:10px 2px 0">' + App.esc(App.t("built_note")) + "</p>" +
        "</div></section>" +

        domainMap() +

        '<section class="section"><div class="wrap">' +
          '<div class="sec-head"><div><h2>' + App.esc(App.t("how_title")) + "</h2><p>" + App.esc(App.t("how_sub")) + "</p></div></div>" +
          '<div class="steps">' +
            [1, 2, 3, 4].map(function (i) {
              return '<div class="step"><h3>' + App.esc(App.t("how_" + i + "_t")) + "</h3><p>" + App.esc(App.t("how_" + i + "_b")) + "</p></div>";
            }).join("") +
          "</div>" +
        "</div></section>" +

  /* The laboratory: the platform's own interactive work, and the honest line
     about what a browser can and cannot claim. */
  function labsBand() {
    var ar = App.lang === "ar";
    return '<section class="section"><div class="wrap"><div class="b-labs">' +
      '<div class="shot r4-3 ticks">' + window.MAJRA ACADEMY_COVERS.img("flume", ar
        ? "قناة اختبار هيدروليكية في معمل: مقياس تصرف ومانومترات"
        : "A hydraulic test flume in a laboratory, with a discharge meter and manometers", "", "(max-width:900px) 100vw, 50vw") + "</div>" +
      '<div class="b-labs-body">' +
        '<span class="kicker">' + App.esc(ar ? "المختبر" : "laboratory") + "</span>" +
        "<h2>" + App.esc(ar ? "المختبر التفاعلي: نفس المعادلات، بيدك" : "The interactive lab: the same equations, in your hands") + "</h2>" +
        "<p>" + App.esc(ar
          ? "مقاطع قنوات تحسب العمق الطبيعي والتصرف، ومنشآت تُختبر، ومحاكيات تعليمية. الحساب يجري في المتصفح بالمعادلات نفسها المكتوبة في الدروس، وكل رقم على الشاشة يمكنك إعادة حسابه بالقلم."
          : "Channel sections that solve normal depth and discharge, structures you can test, and teaching simulators. The arithmetic runs in the browser on the same equations written in the lessons, and every number on screen can be re-derived by hand.") + "</p>" +
        '<div class="lab-acts">' +
          '<a class="btn sm" href="lab.html">' + App.esc(ar ? "افتح المختبر" : "Open the lab") + "</a>" +
          '<a class="btn ghost sm" href="sims/">' + App.esc(ar ? "فهرس المحاكيات" : "Simulator index") + "</a>" +
        "</div>" +
      "</div></div></div></section>";
  }

        labsBand() +

        '<section class="section" style="background:var(--paper-2);border-block:1px solid var(--line)"><div class="wrap">' +
          '<div class="sec-head"><div><h2>' + App.esc(App.t("tracks_title")) + "</h2><p>" + App.esc(App.t("tracks_sub")) + "</p></div>" +
            '<a class="link" href="tracks.html">' + App.esc(App.t("tracks_all")) + " →</a></div>" +
          '<div class="grid-tracks">' + window.TRACKS.map(trackCard).join("") + "</div>" +
        "</div></section>" +

        '<section class="section"><div class="wrap">' +
          '<div class="two-col">' +
            '<div class="panel sand">' +
              "<h3>" + App.esc(App.t("about_lib_title")) + "</h3>" +
              "<p>" + App.esc(App.t("about_lib_body")) + "</p>" +
              '<a class="btn ghost" href="approach.html">' + App.esc(App.t("about_lib_cta")) + "</a>" +
            "</div>" +
            '<div class="panel">' +
              "<h3>" + App.esc(App.t("progress_title")) + "</h3>" +
              "<p style=\"font-size:14px;color:var(--ink-3)\">" + App.esc(App.t("progress_sub")) + "</p>" +
              (st.passed + st.started === 0
                ? '<p style="font-size:14px;color:var(--ink-2)">' + App.esc(App.t("progress_empty")) + "</p>"
                : '<div class="prog-row" style="margin-bottom:14px">' + App.bar(st.percent) + "<span>" + st.percent + "%</span></div>") +
              '<div class="facts" style="grid-template-columns:repeat(3,1fr)">' +
                '<div class="fact" style="padding:12px 14px"><b style="font-size:20px">' + st.passed + "</b><span>" + App.esc(App.t("progress_levels")) + "</span></div>" +
                '<div class="fact" style="padding:12px 14px"><b style="font-size:20px">' + st.started + "</b><span>" + App.esc(App.t("progress_topics")) + "</span></div>" +
                '<div class="fact" style="padding:12px 14px"><b style="font-size:20px">' + st.wrong + "</b><span>" + App.esc(App.t("progress_wrong")) + "</span></div>" +
              "</div>" +
              '<a class="btn ghost" style="margin-top:12px" href="board.html">' + App.esc(App.t("nav_board")) + "</a>" +
            "</div>" +
          "</div>" +
        "</div></section>" +

        fieldBand() +

        '<section class="section tight"><div class="wrap">' +
          '<div class="panel ticks" style="display:flex;gap:24px;align-items:center;justify-content:space-between;flex-wrap:wrap">' +
            '<div style="max-width:64ch"><span class="chip built dot" style="margin-bottom:8px">' + App.esc(App.t("status_built")) + "</span>" +
              "<h3 style=\"margin-top:8px\">" + App.esc(App.L(builtTopic.title)) + "</h3>" +
              '<p style="margin:0;font-size:14.5px;color:var(--ink-2)">' + App.esc(App.L(builtTopic.summary)) + "</p></div>" +
            '<a class="btn" href="topic.html?topic=cl-seepage">' + App.esc(App.t("open_topic")) + App.icon("arrow", "") + "</a>" +
          "</div>" +
        "</div></section>";
    }
  };

  /* -------------------------------------------------------------- tracks */
  Pages.tracks = {
    render: function () {
      return '<div class="page-head"><div class="wrap">' +
        '<h1>' + App.esc(App.t("tracks_title")) + "</h1>" +
        '<p class="lede">' + App.esc(App.t("tracks_sub")) + "</p>" +
        "</div></div>" +
        '<section class="section"><div class="wrap">' +
        '<div class="grid-tracks">' + window.TRACKS.map(trackCard).join("") + "</div>" +
        "</div></section>" +
        (Pages.levels ? Pages.levels.body() : "");
    }
  };

  /* --------------------------------------------------------------- track */
  Pages.track = {
    render: function () {
      var id = App.qs("track");
      var tr = App.track(id);
      if (!tr) {
        return '<div class="page-head"><div class="wrap"><h1>404</h1><p class="lede">' +
          '<a href="tracks.html">' + App.esc(App.t("tracks_all")) + "</a></p></div></div>";
      }
      var ts = App.topicsOf(tr.id);
      var built = ts.filter(function (t) { return t.status === "built" && !App.isDraft(t.id); }).length;
      var pct = App.trackPercent(tr.id);
      var idx = 0;
      var levels = tr.levels.map(function (lv, li) {
        var topics = lv.topics.map(function (tid) { return App.topic(tid); }).filter(Boolean);
        return '<section class="level">' +
          '<div class="level-head"><span class="lv">' + App.esc(App.t("stage")) + " " + (li + 1) + "</span><h2>" + App.esc(App.L(lv.title)) + "</h2></div>" +
          '<p class="level-sub">' + topics.length + " " + App.esc(App.t("topics_n")) + "</p>" +
          '<div class="topic-list">' + topics.map(function (t) {
            idx++;
            var dots = App.topicDots(t.id).map(function (on) { return '<i class="' + (on ? "on" : "") + '"></i>'; }).join("");
            var draft = App.isDraft(t.id);
            var chip = draft
              ? '<span class="chip outline">' + App.esc(App.t("draft_chip")) + "</span>"
              : t.status === "built"
                ? '<span class="chip built dot">' + App.esc(App.t("status_built")) + "</span>"
                : '<span class="chip outline">' + App.esc(App.t("status_outline")) + "</span>";
            return '<div class="topic-row' + (t.status === "built" && !draft ? "" : " stub") + '">' +
              '<span class="idx">' + (idx < 10 ? "0" : "") + idx + "</span>" +
              "<div><h3>" + (draft ? App.esc(App.L(t.title)) : '<a href="topic.html?topic=' + t.id + '">' + App.esc(App.L(t.title)) + "</a>") +
              "</h3><p>" + App.esc(App.L(t.summary)) + "</p></div>" +
              '<div class="right">' +
                (function () {
                  var c = t.counts || (window.TOPIC_CONTENT && window.TOPIC_CONTENT[t.id] && window.TOPIC_CONTENT[t.id].counts) || null;
                  var bits = [];
                  if (c && c.examples) bits.push(App.lang === "ar" ? "مثال محلول" : "worked example");
                  if (c && c.formulas) bits.push(App.lang === "ar" ? "معادلات" : "equations");
                  bits.push(App.lang === "ar" ? "امتحان" : "exam");
                  return bits.map(function (b) { return '<span class="mini-chip">' + App.esc(b) + "</span>"; }).join("");
                })() +
                chip + '<span class="dots" title="' + App.esc(App.t("topic_progress")) + '">' + dots + "</span></div>" +
            "</div>";
          }).join("") + "</div></section>";
      }).join("");

      var C = window.TOPIC_CONTENT || {};
      var sums = { examples: 0, formulas: 0, figures: 0 };
      ts.forEach(function (t) {
        var c = t.counts || (C[t.id] && C[t.id].counts);
        if (!c) return;
        sums.examples += c.examples || 0;
        sums.formulas += c.formulas || 0;
        sums.figures += c.figures || 0;
      });
      var scaleLine = '<p class="scale-line">' + [
        [built, App.lang === "ar" ? "فصلًا مبنيًا" : "built chapters"],
        [sums.examples, App.lang === "ar" ? "مثالًا محلولًا" : "worked examples"],
        [sums.formulas, App.lang === "ar" ? "معادلة مرقّمة" : "numbered equations"],
        [sums.figures, App.lang === "ar" ? "لوحة من المجلد" : "plates from the volume"]
      ].map(function (x) { return "<span><b>" + x[0] + "</b> " + App.esc(x[1]) + "</span>"; }).join("") + "</p>";

      return crumbs([{ label: App.t("crumbs_tracks"), href: "tracks.html" }, { label: App.L(tr.title) }]) +
        '<div class="page-head" style="border-bottom:0"><div class="wrap">' +
          "<h1>" + App.esc(App.L(tr.title)) + "</h1>" +
          '<p class="lede">' + App.esc(App.L(tr.desc)) + "</p>" +
          '<div class="head-meta">' +
            "<span><b>" + tr.levels.length + "</b> " + App.esc(App.t("levels_n")) + "</span>" +
            "<span><b>" + ts.length + "</b> " + App.esc(App.t("topics_n")) + "</span>" +
            "<span><b>" + built + "</b> " + App.esc(App.t("status_built")) + "</span>" +
            '<span style="min-width:160px;display:inline-flex;align-items:center;gap:10px">' + App.bar(pct) + "<b>" + pct + "%</b></span>" +
          "</div>" +
        "</div></div>" +
        '<div class="wrap">' + levels + "</div>";
    }
  };

  /* ------------------------------------------------------------- approach */
  Pages.about = {
    render: function () {
      var ar = App.lang === "ar";
      var S = window.SPINE || { levels: {}, core: [], specialties: [] };
      var lv = Object.keys(S.levels);
      var chapters = lv.reduce(function (a, id) { return a + (S.levels[id].topics || []).length; }, 0);
      var questions = lv.reduce(function (a, id) { return a + (S.levels[id].questions || 0); }, 0);
      var builtSp = S.specialties.filter(function (x) { return x.status === "built" && x.id !== "core"; }).length;
      var shelves = S.specialties.filter(function (x) { return x.status === "shelf"; }).length;
      var body = ar ? [
        ["ما هذه المنصة", "منصة تعليمية لشعبة الري والهيدروليكا: مسار أساسي من ثلاثة مستويات يشترك فيها كل طالب، ثم تخصص تختاره، ثم ثلاثة مستويات فيه. كل مستوى وحدة: فصول، وأسئلة، وشرح لكل إجابة، وامتحان مستوى بحد نجاح واحد. المحتوى الآن: " + chapters + " فصلًا مبنيًا في " + builtSp + " تخصصات، و" + questions + " سؤالًا، و" + shelves + " تخصصات مكانها ظاهر ولم تُبنَ بعد."],
        ["كيف تُبنى الوحدة", "كل فصل يفتح بدرس مكتوب، ثم مثال محلول خطوة بخطوة، ثم اختبار قصير بشرح لكل إجابة، ثم امتحان فصل. وامتحان المستوى في آخره يسحب أسئلته من فصول المستوى نفسه. النجاح 70٪، وتحت الحد ترى نتيجتك والأسئلة التي أخطأت فيها وما تراجعه، ثم تعيد المحاولة."],
        ["كيف بُني المحتوى", "الدروس مكتوبة لهذه المنصة. لا يُنقل نص من أي كتاب. حين يعتمد الدرس على مرجع، يُذكر في آخره ويُربط بصفحة مرجع مستقلة تحمل بيانات النشر ورابط الحصول عليه. الأرقام في الأمثلة محسوبة بالكامل وتُعرض خطوة بخطوة حتى يمكن مراجعتها، وكل فصل يحمل بصمة نسخة المادة التي جاء منها."],
        ["الحقوق", "الكتب التي بُنيت عليها المنصة ليست ملكنا ولا تُستضاف هنا. لا يوجد في هذا الموقع ملف كتاب واحد. المراجع تُذكر كبيانات: عنوان ومؤلف وسنة وناشر ورابط إلى مصدره. من يريد الكتاب يحصل عليه من الناشر أو الجهة المانحة أو المكتبة."],
        ["ما لا يعمل بلا خادم", "الموقع ساكن بلا خادم، وهذا قرار. التقدّم والنتائج ومحاولاتك محفوظة في هذا المتصفح وحده: لا حساب، ولا مزامنة بين الأجهزة، ومسح بيانات الموقع يمسحها. ما يحتاج خادمًا فعلًا ولم يُبنَ: التسجيل مع استعادة كلمة السر، وقاعدة بيانات للحسابات والأدوار، وواجهات آمنة، واستضافة فيديو محمي، ومحاضرات مباشرة، ومدفوعات، ونسخ احتياطي، ومراقبة أخطاء، ومعلّم آلي حقيقي. هذه تُعرض الآن كوضع محلي موسوم، ولا تُدَّعى."],
        ["ما هو مخطط وما هو مبني", "خمسة تخصصات بمحتوى حقيقي، وأربعة عشر مستوى فيها فصول مكتوبة. التخصصات التي لم تُبنَ تظهر كأماكن محفوظة مع ما ستغطيه، ولا تُفتح كدروس. لا يُعرض فصل كامل حتى يُكتب بنفس الصيغة."],
        ["ما لا تجده هنا", "لا أرقام مستخدمين، ولا شهادات، ولا إحصاءات تسويقية، ولا صور من مخزون. الصور الوحيدة رسوم خطية مرسومة في الصفحة، وخريطة ذهنية تُرسم ببرنامج التصفح، ومحاكاات تفاعلية ملفاتها مستقلة."]
      ] : [
        ["What this platform is", "A teaching platform for the Irrigation and Hydraulics Section: a core path of three levels every student takes, then a specialty you choose, then three levels inside it. A level is a unit: chapters, questions, an explanation for every answer, and a level check with one pass mark. Content today: " + chapters + " built chapters across " + builtSp + " specialties, " + questions + " questions, and " + shelves + " specialties kept as visible shelves."],
        ["How a unit is built", "Every chapter opens with a written lesson, a worked example step by step, a short test with an explanation per answer, then a chapter exam. The level check at the end draws from that level's own chapters. Pass mark 70%: below it you see your score, the questions you missed and what to review, then try again."],
        ["How the content was made", "The lessons are written for this platform. No text is copied from any book. Where a lesson rests on a reference, it is listed at the end and linked to its own page with publication data and a way to obtain it. Every number is computed in full and shown step by step, and each chapter carries the bundle version it came from."],
        ["Rights", "The books behind the platform are not ours and are not hosted here. There is not one book file on this site. References are cited as data: title, author, year, publisher, and a link to the source."],
        ["What needs a server", "The site is static, by decision. Progress, scores and attempts live in this browser only: no account, no sync across devices, and clearing site data erases them. What genuinely needs a server and is not built: registration with password recovery, a database for accounts and roles, secure APIs, protected video hosting, live lectures, payments, backups, error monitoring, a real AI tutor. These appear as labelled local mode and are not claimed."],
        ["Built versus outlined", "Five specialties hold real content, fourteen levels with written chapters. Specialties not built appear as shelves with what they will cover and do not open as lessons."],
        ["What you will not find", "No user counts, no testimonials, no marketing statistics, no stock photography. The only images are line drawings rendered in the page, a mind map drawn by the browser, and standalone simulation files."]
      ];
      return '<div class="page-head"><div class="wrap">' +
        "<h1>" + App.esc(App.t("about_title")) + "</h1>" +
        '<p class="lede">' + App.esc(App.t("about_lede")) + "</p></div></div>" +
        '<section class="section"><div class="wrap" style="max-width:820px">' +
          body.map(function (b) {
            return '<div style="margin-bottom:34px"><h2 style="font-size:19px;margin-bottom:8px">' + App.esc(b[0]) + "</h2>" +
              '<p style="color:var(--ink-2);font-size:16px;line-height:1.85">' + App.esc(b[1]) + "</p></div>";
          }).join("") +
          '<div class="panel sand"><h3>' + App.esc(App.t("refs_all_title")) + "</h3>" +
            "<p style=\"font-size:14.5px\">" + App.esc(App.t("refs_all_sub")) + "</p>" +
            '<a class="btn ghost" href="references.html">' + App.esc(App.t("nav_refs")) + "</a></div>" +
        "</div></section>";
    }
  };
})();
