/* ==========================================================================
   Site sections: the eleven pages, the six-level spine, and the local-mode
   tools (dashboard, admin, community) that stand in for a server.
   ========================================================================== */
(function () {
  "use strict";
  var App = window.App;
  var Pages = (window.Pages = window.Pages || {});
  var ar = function () { return App.lang === "ar"; };
  var T = function (a, e) { return App.esc(ar() ? a : e); };

  function built() {
    return (window.TOPICS || []).filter(function (t) { return t.status === "built"; });
  }
  function topicHref(t, level) {
    return "topic.html?topic=" + t.id + (level ? "&level=" + level : "");
  }
  function levelOf(t) { return (window.LEVELS6 || []).filter(function (l) { return (l.domains || []).indexOf(t.track) !== -1; }); }
  function head(title, sub) {
    return '<div class="page-head"><div class="wrap"><h1>' + title + "</h1>" +
      (sub ? '<p class="lede">' + sub + "</p>" : "") + "</div></div>";
  }
  function localNote(text) {
    return '<p class="local-note">' + T("وضع محلي: يعمل على هذا الجهاز فقط، بلا خادم ولا حساب حقيقي. ", "Local mode: device only, no server and no real account. ") + text + "</p>";
  }
  function store(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); } catch (e) { return fallback; }
  }
  function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }

  /* ------------------------------------------------------- six-level spine */
  function levelCard(lv, i) {
    var topics = built().filter(function (t) { return (lv.domains || []).indexOf(t.track) !== -1; });
    var empty = lv.status === "empty" || topics.length === 0;
    return '<article class="lv6' + (empty ? " empty" : "") + '">' +
      '<div class="lv6-n">' + lv.id + "</div>" +
      "<div><h3>" + App.esc(ar() ? lv.ar : lv.en) + "</h3>" +
      "<p>" + App.esc(App.L(lv.sub)) + "</p>" +
      '<div class="lv6-meta">' +
        (empty
          ? '<span class="mini-chip">' + T("قيد البناء", "being built") + "</span>" +
            '<span class="muted">' + T("لا محتوى بعد في هذا المستوى، والمكان محفوظ له.", "No content yet; the shelf is kept for it.") + "</span>"
          : '<span class="mini-chip">' + topics.length + " " + T("فصلًا", "chapters") + "</span>" +
            topics.slice(0, 3).map(function (t) {
              return '<a class="mini-chip link" href="' + topicHref(t) + '">' + App.esc(App.L(t.title)).slice(0, 42) + "</a>";
            }).join("")) +
      "</div></div></article>";
  }

  Pages.levels = {
    body: function () {
      return '<section class="section tight"><div class="wrap">' +
        '<h2 class="lv6-h">' + T("المستويات الستة", "The six levels") + "</h2>" +
        '<p class="muted lv6-p">' + T("المستوى يقطع التخصصات ولا يساوي التخصص. الخمسة الأولى موزّعة على 01 إلى 03، والثلاثة الباقية أماكن محفوظة تُبنى بعدها.", "A level spans specialties rather than equalling one. Content sits in 01 to 03; the other three are shelves kept for later.") + "</p>" +
        '<div class="lv6-list">' + (window.LEVELS6 || []).map(levelCard).join("") + "</div></div></section>";
    },
    render: function () {
      return head(T("ستة مستويات", "Six levels"),
        T("المستوى هو التدرّج الذي يقطع التخصصات، لا سلّم داخل موضوع واحد. التخصصات الخمسة تقع في المستويات 01 إلى 03، والثلاثة الباقية أماكن محفوظة ستُبنى.", "A level is a tier that spans specialties. The five content specialties sit in 01 to 03; the other three are shelves kept for what comes next.")) +
        Pages.levels.body();
    }
  };

  /* ------------------------------------------------------------ start here */
  Pages.start = {
    render: function () {
      var tracks = (window.TRACKS || []).filter(function (tr) { return App.topicsOf(tr.id).some(function (t) { return t.status === "built"; }); });
      return head(T("ابدأ رحلتك", "Start here"),
        T("اختر من أين تبدأ، ثم اختبر نفسك في عشر دقائق. الترتيب المقترح يبدأ من المستوى التأسيسي.", "Pick where you start, then take a ten-minute check. The recommended path begins at the foundation level.")) +
        '<section class="section tight"><div class="wrap">' +
          '<div class="panel"><h3>' + T("المسار المقترح", "Recommended path") + "</h3>" +
            "<ol class=\"plain-ol\">" +
              "<li>" + T("المستوى التأسيسي: علوم المياه والهيدروليكا، ستة عشر فصلًا.", "Foundation: water science and hydraulics, 16 chapters.") + "</li>" +
              "<li>" + T("ثم تخصص واحد من الخمسة حسب عملك: الفيضانات، أو المياه الجوفية، أو مياه الشرب، أو التحلية.", "Then one specialty that matches your work.") + "</li>" +
              "<li>" + T("ثم بنك الأسئلة والامتحانات على نفس الفصول.", "Then the bank and the exams on the same chapters.") + "</li>" +
            "</ol>" +
            '<a class="btn" href="topic.html?topic=wsgv101">' + T("ابدأ بالفصل الأول", "Start with chapter one") + App.icon("arrow", "") + "</a>" +
          "</div>" +
          '<div class="panel" style="margin-top:16px"><h3>' + T("اختبار تحديد المستوى", "Placement check") + "</h3>" +
            '<p style="color:var(--ink-2);font-size:14.5px">' + T("عشر أسئلة من فصول مختلفة. النتيجة تقترح من أين تبدأ، ولا تمنعك من أي شيء.", "Ten questions across chapters. The result suggests where to start; it blocks nothing.") + "</p>" +
            '<div id="place"></div>' +
          "</div>" +
          '<div class="panel" style="margin-top:16px"><h3>' + T("المسارات المتاحة", "Available paths") + "</h3>" +
            '<div class="grid-tracks">' + tracks.map(function (tr) {
              var n = App.topicsOf(tr.id).filter(function (t) { return t.status === "built"; }).length;
              return '<a class="mini-track" href="track.html?track=' + tr.id + '"><b>' + App.esc(App.L(tr.title)) + "</b><span>" + n + " " + T("فصلًا", "chapters") + "</span></a>";
            }).join("") + "</div></div>" +
        "</div></section>";
    },
    after: function () {
      var box = document.getElementById("place");
      if (!box) return;
      var pool = built();
      var picked = [];
      var seed = 7;
      for (var i = 0; i < 10 && pool.length; i++) {
        seed = (seed * 31 + 17) % pool.length;
        picked.push(pool[seed]);
      }
      var state = store("rafid.place", { done: {}, at: null });
      box.innerHTML = picked.map(function (t, i) {
        return '<label class="place-row"><input type="checkbox" data-t="' + t.id + '"' +
          (state.done[t.id] ? " checked" : "") + "><span>" + App.esc(App.L(t.title)) + "</span></label>";
      }).join("") +
        '<button class="btn" id="placeGo">' + T("احسب الاقتراح", "Suggest a start") + "</button>" +
        '<div id="placeOut" class="place-out"></div>';
      document.getElementById("placeGo").addEventListener("click", function () {
        var done = {};
        var n = 0;
        Array.prototype.forEach.call(box.querySelectorAll("input[data-t]"), function (inp) {
          if (inp.checked) { done[inp.getAttribute("data-t")] = true; n++; }
        });
        save("rafid.place", { done: done, at: new Date().toISOString() });
        var out = document.getElementById("placeOut");
        var msg = n >= 7
          ? T("تعرف هذه المادة. ابدأ من تخصصك مباشرة، أو من المستوى الجامعي.", "You know this material. Start from your specialty.")
          : n >= 3
            ? T("أساسك جزئي. ابدأ من الفصل الأول في المستوى التأسيسي ثم أكمل.", "Partial base. Start at chapter one of the foundation level.")
            : T("ابدأ من البداية: المستوى التأسيسي، الفصل الأول.", "Start at the beginning: foundation level, chapter one.");
        out.innerHTML = "<b>" + n + " / 10</b> · " + msg +
          ' <a class="link" href="topic.html?topic=wsgv101">' + T("افتح الفصل الأول ←", "Open chapter one →") + "</a>";
      });
    }
  };

  /* --------------------------------------------------------------- courses */
  function courseRow(t) {
    var c = t.counts || {};
    return '<div class="topic-row"><div><h3><a href="' + topicHref(t) + '">' + App.esc(App.L(t.title)) + "</a></h3>" +
      "<p>" + App.esc(App.L(t.summary)).slice(0, 150) + "</p></div>" +
      '<div class="right">' +
        '<span class="mini-chip">' + (c.examples || 0) + " " + T("مثال", "examples") + "</span>" +
        '<span class="mini-chip">' + (c.formulas || 0) + " " + T("معادلة", "equations") + "</span>" +
        '<span class="mini-chip">' + (c.figures || 0) + " " + T("لوحة", "plates") + "</span>" +
      "</div></div>";
  }

  Pages.courses = {
    render: function () {
      var byLevel = (window.LEVELS6 || []).filter(function (l) { return l.status !== "empty"; });
      return head(T("الكورسات", "Courses"),
        T("كل فصل من المجلدات الخمسة مقرر قصير: درس، مثال محلول، امتحان، وقرار. الوحدات هي المجلدات.", "Every chapter is a short course: lesson, worked example, exam, decision. Units are the volumes.")) +
        '<section class="section tight"><div class="wrap">' +
        byLevel.map(function (lv) {
          var ts = built().filter(function (t) { return (lv.domains || []).indexOf(t.track) !== -1; });
          if (!ts.length) return "";
          return '<div class="course-block"><h2><span class="lv6-n inline">' + lv.id + "</span>" + App.esc(ar() ? lv.ar : lv.en) + "</h2>" +
            '<div class="topic-list">' + ts.map(courseRow).join("") + "</div></div>";
        }).join("") +
        "</div></section>";
    }
  };

  /* ------------------------------------------------------------- lectures */
  Pages.lectures = {
    render: function () {
      var trackId = App.qs("track");
      var list = built().filter(function (t) { return !trackId || t.track === trackId; });
      var resume = store("rafid.resume", null);
      return head(T("المحاضرات", "Lectures"),
        T("كل درس هنا محاضرة نصية بمخططاتها ومعادلاتها. الفيديو يحتاج استضافة، والمكان محفوظ له.", "Every lesson here is a text lecture with its diagrams and equations. Video needs hosting; the slot is kept.")) +
        '<section class="section tight"><div class="wrap">' +
        (resume ? '<div class="panel"><h3>' + T("أكمل من حيث توقفت", "Resume") + "</h3><p>" + App.esc(resume.title) + "</p>" +
          '<a class="btn" href="' + resume.href + '">' + T("تابع", "Continue") + App.icon("arrow", "") + "</a></div>" : "") +
        '<div class="topic-list" style="margin-top:16px">' +
        list.slice(0, 60).map(function (t) {
          var rec = App.levelRec(t.id, 1);
          return '<div class="topic-row"><div><h3><a href="' + topicHref(t) + '">' + App.esc(App.L(t.title)) + "</a></h3>" +
            "<p>" + App.esc(App.L(App.track(t.track).title)) + "</p></div>" +
            '<div class="right">' + (rec.passed ? '<span class="chip built dot">' + T("أُنجز", "done") + "</span>" : '<span class="chip outline">' + T("لم يبدأ", "not started") + "</span>") + "</div></div>";
        }).join("") + "</div>" +
        (list.length > 60 ? '<p class="muted">' + T("تظهر أول ستين محاضرة هنا؛ استخدم المسارات لتصفية الباقي.", "First sixty shown; filter by path for the rest.") + "</p>" : "") +
        "</div></section>";
    }
  };

  /* ------------------------------------------------------------------ lab */
  Pages.lab = {
    /* One 3D scene at a time. Three WebGL contexts side by side left the wide
       layout with empty canvases, so the lab shows a tab per scene and mounts
       only the chosen one, destroying the previous on a switch. */
    after: function () {
      var wrap = document.querySelector("[data-lab3d]");
      if (!wrap) return;
      var scenes = [
        ["[data-rafid-hero3d]", window.RafidHero3D],
        ["[data-rafid-pump3d]", window.RafidPump3D],
        ["[data-rafid-dam3d]", window.RafidDam3D]
      ];
      var holder = wrap.querySelector("[data-lab3d-stage]");
      var capEl = wrap.querySelector("[data-lab3d-cap]");
      var caps = [
        ["مقطع القناة بمنسوب الماء المحسوب من مانينغ. الأبعاد والتصرف على الرسم.",
         "The channel section at the water level computed from Manning. Dimensions and discharge on the drawing."],
        ["نقطة تشغيل الطلمبة من تقاطع منحنى الطلمبة ومنحنى المنظومة، والرسم من الدالتين نفسيهما.",
         "The duty point where the pump curve meets the system curve, drawn from the same two functions."],
        ["مقطع سد ثقالي: الوش، وعتبة المفيض، والمنحدر الأوجي، والمأخذ، وحوض التهويل.",
         "A gravity dam section: face, spillway crest, ogee profile, outlet and stilling basin."]
      ];
      var handle = null, current = -1;
      function show(i) {
        if (i === current) return;
        current = i;
        if (handle && handle.destroy) { try { handle.destroy(); } catch (e) {} }
        handle = null;
        holder.innerHTML = "";
        var host = document.createElement("div");
        host.className = "lab3d-scene";
        host.setAttribute(scenes[i][0].slice(1, -1), "");
        holder.appendChild(host);
        if (scenes[i][1]) { try { handle = scenes[i][1].mount(host); } catch (e) {} }
        Array.prototype.forEach.call(wrap.querySelectorAll("[data-lab3d-tab]"), function (b, bi) {
          b.setAttribute("aria-pressed", bi === i ? "true" : "false");
          b.classList.toggle("on", bi === i);
        });
        if (capEl && caps[i]) capEl.textContent = App.lang === "ar" ? caps[i][0] : caps[i][1];
      }
      Array.prototype.forEach.call(wrap.querySelectorAll("[data-lab3d-tab]"), function (b, bi) {
        b.addEventListener("click", function () { show(bi); });
      });
      show(0);
    },
    render: function () {
      /* built simulations: each says what it teaches and what you can change before you open it */
      var built = [
        { file: "bernoulli.html", ar: "برنولي: الضغط والسرعة والمنسوب", en: "Bernoulli: pressure, velocity, head",
          teaches_ar: "لماذا ينخفض الضغط حين تضيق المقطع: الطاقة الكلية تبقى، فيتحول جزء من الضغط إلى سرعة.",
          teaches_en: "Why pressure falls where the pipe narrows: total head stays, pressure turns into velocity.",
          change_ar: "التصرف، وقطر المقطعين، وضغط المقطع الأول.",
          change_en: "Flow, both diameters, upstream pressure.",
          eq_ar: "برنولي مع فقد مهمل، والاستمرارية", eq_en: "Bernoulli without losses, plus continuity" },
        { file: "continuity.html", ar: "الاستمرارية: المساحة في مقابل السرعة", en: "Continuity: area against velocity",
          teaches_ar: "التصرف نفسه يمر في مقطع أضيق فيسرع. سرعة أعلى بمساحة أصغر، والحاصل ثابت.",
          teaches_en: "The same discharge through a narrower section moves faster. Q stays constant.",
          change_ar: "التصرف، وعرض المقطعين، وعمق الماء.",
          change_en: "Discharge, both widths, water depth.",
          eq_ar: "Q = A·V على مقطعين", eq_en: "Q = A·V across two sections" },
        { file: "darcy-weisbach.html", ar: "دارسي-فايسباخ: فقد الاحتكاك", en: "Darcy-Weisbach: friction loss",
          teaches_ar: "من أين يأتي فقد الضغط في أنبوب: الاحتكاك والنظام (رينولدز) والخشونة النسبية.",
          teaches_en: "Where pipe head loss comes from: friction, Reynolds number, relative roughness.",
          change_ar: "التصرف، والقطر، والطول، والخشونة المطلقة.",
          change_en: "Flow, diameter, length, absolute roughness.",
          eq_ar: "دارسي-فايسباخ مع معامل احتكاك من الخشونة", eq_en: "Darcy-Weisbach with a roughness-based friction factor" },
        { file: "hazen-williams.html", ar: "هازن-ويليامز في مقابل دارسي-فايسباخ", en: "Hazen-Williams against Darcy-Weisbach",
          teaches_ar: "الطريقتان تعطيان رقمين مختلفين على الأنبوب نفسه. الفرق ليس خطأ، بل افتراضات مختلفة.",
          teaches_en: "Two formulas, two numbers, one pipe. The gap is different assumptions, not an error.",
          change_ar: "التصرف، والقطر، والطول، ومعامل C، والخشونة.",
          change_en: "Flow, diameter, length, C factor, roughness.",
          eq_ar: "المعادلتان على الأنبوب نفسه، والفرق النسبي بينهما", eq_en: "Both formulas on one pipe, with the relative difference" },
        { file: "open-channel-section.html", ar: "مقطع القناة: المساحة والسرعة", en: "Channel section: area and velocity",
          teaches_ar: "كيف يُحسب المقطع المبلل والمحيط المبلول ونصف القطر الهيدروليكي في مقطع شبه منحرف.",
          teaches_en: "How wetted area, wetted perimeter and hydraulic radius come out of a trapezoidal section.",
          change_ar: "التصرف، وعرض القاع، وعمق الماء، وميل الجوانب.",
          change_en: "Discharge, bed width, depth, side slope.",
          eq_ar: "A وP وR وT ثم V = Q/A", eq_en: "A, P, R, T, then V = Q/A" }
      ];
      var pending = [
        ["Manning", "مانينغ", "التصرف من المقطع والخشونة والميل"],
        ["Specific energy and jump", "الطاقة النوعية والقفزة", "العمق الحرج والقفزة المائية"],
        ["Channel design", "تصميم القنوات", "المقطع الأفضل والأبعاد"],
        ["Gates and weirs", "البوابات والهدارات", "التصرف عبر فتحة أو هدار"],
        ["Pumps and curves", "الطلمبات ومنحنياتها", "نقطة التشغيل والكفاءة"],
        ["Irrigation networks", "شبكات الري", "التصرفات والفواقد في الشبكة"]
      ];
      var scene3d =
        '<section class="section tight"><div class="wrap" data-lab3d>' +
          '<div class="lab3d-tabs" role="group" aria-label="' + App.esc(ar() ? "المشاهد ثلاثية الأبعاد" : "3D scenes") + '">' +
            '<button type="button" class="lab3d-tab on" data-lab3d-tab aria-pressed="true">' + App.esc(ar() ? "مقطع القناة" : "Channel section") + "</button>" +
            '<button type="button" class="lab3d-tab" data-lab3d-tab aria-pressed="false">' + App.esc(ar() ? "محطة الرفع" : "Pumping station") + "</button>" +
            '<button type="button" class="lab3d-tab" data-lab3d-tab aria-pressed="false">' + App.esc(ar() ? "السد والمفيض" : "Dam and spillway") + "</button>" +
          "</div>" +
          '<div class="lab3d-stage" data-lab3d-stage></div>' +
          '<p class="hero3d-cap" data-lab3d-cap>' + App.esc(ar()
            ? "مقطع القناة بمنسوب الماء المحسوب من مانينغ. الأبعاد والتصرف على الرسم."
            : "The channel section at the water level computed from Manning. Dimensions and discharge on the drawing.") + "</p>" +
        "</div></section>";
      return head(T("المختبر التفاعلي", "Interactive lab"),
        T("محاكاة تُغيّر مدخلاتها وترى الأثر فورًا، بوحدات صريحة وافتراضات مكتوبة. كل واحدة ملف مستقل يعمل بلا خادم.", "Simulations you can change and watch. Explicit units, stated assumptions, each a standalone file with no server.")) +
        scene3d +
        '<section class="section tight"><div class="wrap">' +
        '<div class="sim-grid">' + built.map(function (s) {
          return '<article class="sim-card built"><span class="mini-chip go">' + T("يعمل الآن", "live") + "</span>" +
            "<h3>" + App.esc(ar() ? s.ar : s.en) + "</h3>" +
            "<p>" + App.esc(ar() ? s.teaches_ar : s.teaches_en) + "</p>" +
            '<p class="sim-change"><b>' + T("ما تغيّره:", "You change:") + "</b> " + App.esc(ar() ? s.change_ar : s.change_en) + "</p>" +
            '<p class="muted">' + T("المعادلات:", "Equations:") + " " + App.esc(ar() ? s.eq_ar : s.eq_en) + "</p>" +
            '<div class="sim-act"><a class="btn sm" href="sims/' + s.file + '">' + T("افتح المحاكاة", "Open the simulation") + "</a></div>" +
            "</article>";
        }).join("") + "</div>" +
        '<h2 class="lv6-h" style="margin-top:28px">' + T("قيد البناء", "Being built") + "</h2>" +
        '<p class="muted lv6-p">' + T("بقية المحاكاات تصل على دفعات. تُعرض هنا بأسمائها وما ستغطيه، ولا تُفتح قبل أن تعمل.", "The rest arrive in batches. Listed by name and coverage; they do not open before they run.") + "</p>" +
        '<div class="sim-grid">' + pending.map(function (s) {
          return '<div class="sim-card"><span class="mini-chip">' + T("قيد البناء", "being built") + "</span>" +
            "<h3>" + App.esc(ar() ? s[1] : s[0]) + "</h3><p>" + App.esc(s[2]) + "</p></div>";
        }).join("") + "</div>" +
        "</div></section>";
    }
  };

  /* ------------------------------------------------------- bank and exams */
  function bankRows(filterFn) {
    return built().filter(filterFn).map(function (t) {
      var c = t.counts || {};
      return '<div class="topic-row"><div><h3><a href="' + topicHref(t) + '">' + App.esc(App.L(t.title)) + "</a></h3>" +
        "<p>" + App.esc(App.L(App.track(t.track).title)) + "</p></div>" +
        '<div class="right"><span class="mini-chip">' + T("أسئلة المستوى الأول", "L1 questions") + "</span>" +
        '<a class="link" href="' + topicHref(t, 1) + '">' + T("افتح", "open") + " ←</a></div></div>";
    }).join("");
  }

  Pages.bank = {
    render: function () {
      var lvl = App.qs("level") || "";
      var list = lvl ? built().filter(function (t) { return String(t.level) === lvl; }) : built();
      return head(T("بنك الأسئلة", "Question bank"),
        T("كل فصل يحمل بنكه: أسئلة مفاهيم وحساب وميدان، مع شرح لكل إجابة. تُعرض داخل الفصل نفسه.", "Every chapter carries its bank with an explanation per answer, shown inside the chapter.")) +
        '<section class="section tight"><div class="wrap">' +
        '<div class="filters">' + [["", T("كل المستويات", "All levels")]].concat((window.LEVELS6 || []).map(function (l) { return [l.id, App.esc(ar() ? l.ar : l.en)]; })).map(function (f) {
          return '<a class="filter' + ((lvl === f[0]) ? " on" : "") + '" href="bank.html' + (f[0] ? "?level=" + f[0] : "") + '">' + f[1] + "</a>";
        }).join("") + "</div>" +
        '<div class="topic-list" style="margin-top:14px">' + list.map(function (t) { return bankRows(function (x) { return x.id === t.id; }); }).join("") + "</div>" +
        "</div></section>";
    }
  };

  Pages.exams = {
    render: function () {
      return head(T("الامتحانات", "Exams"),
        T("امتحان قصير بعد كل درس، وامتحان المستوى الثاني، ومحاولاتك محفوظة على هذا الجهاز.", "A short exam after every lesson and a level-2 exam; attempts are stored on this device.")) +
        '<section class="section tight"><div class="wrap"><div class="topic-list">' +
        built().map(function (t) {
          var r1 = App.levelRec(t.id, 1), r2 = App.levelRec(t.id, 2);
          var f = function (r) { return r && r.best !== null && r.best !== undefined ? App.ltr(r.best + " / " + r.total) : "—"; };
          return '<div class="topic-row"><div><h3><a href="' + topicHref(t, 1) + '">' + App.esc(App.L(t.title)) + "</a></h3>" +
            "<p>" + App.esc(App.L(App.track(t.track).title)) + "</p></div>" +
            '<div class="right"><span class="mini-chip">' + T("مستوى 1", "L1") + ": " + f(r1) + "</span>" +
            '<span class="mini-chip">' + T("مستوى 2", "L2") + ": " + f(r2) + "</span></div></div>";
        }).join("") + "</div></div></section>";
    }
  };

  /* ------------------------------------------------------------- projects */
  Pages.projects = {
    render: function () {
      var withCase = built();
      return head(T("المشروعات والحالات", "Projects and cases"),
        T("كل فصل ينتهي بقرار مكتوب بأدوار محددة: من يقرر، وما يُسجَّل، وما يُرفض. هذا هو الجزء الهندسي الحقيقي.", "Every chapter ends in a written decision with named roles.")) +
        '<section class="section tight"><div class="wrap"><div class="topic-list">' +
        withCase.slice(0, 40).map(function (t) {
          return '<div class="topic-row"><div><h3><a href="' + topicHref(t, 3) + '">' + App.esc(App.L(t.title)) + "</a></h3>" +
            "<p>" + T("حالة قرار وأدوار ومذكرة مطلوبة", "Decision case, roles and a required note") + "</p></div>" +
            '<div class="right"><span class="mini-chip">' + T("مستوى 3", "L3") + "</span></div></div>";
        }).join("") + "</div></div></section>";
    }
  };

  /* ------------------------------------------------------------------ ask */
  Pages.ask = {
    render: function () {
      var qs = store("rafid.ask", []);
      return head(T("اسأل المهندس", "Ask the engineer"),
        T("سؤال وجواب بين المتعلمين. على هذا الجهاز يعمل كوضع محلي: ما تكتبه يبقى عندك.", "Questions and answers between learners. On this device it is local mode: what you write stays with you.")) +
        '<section class="section tight"><div class="wrap">' +
        localNote(T("لا خادم ولا مشاركة بعد.", "No server, no sharing yet.")) +
        '<div class="panel" style="margin-top:14px"><h3>' + T("اكتب سؤالك", "Write a question") + "</h3>" +
          '<input id="askQ" class="field" placeholder="' + T("السؤال", "Question") + '">' +
          '<textarea id="askB" class="field" rows="3" placeholder="' + T("تفاصيل: المعطيات، وما جرّبته", "Details: data and what you tried") + '"></textarea>' +
          '<button class="btn" id="askSave">' + T("احفظ عندي", "Save here") + "</button></div>" +
        '<div id="askList" style="margin-top:16px">' + qs.map(function (q) {
          return '<div class="panel"><b>' + App.esc(q.q) + "</b><p>" + App.esc(q.b) + "</p><span class=\"muted\">" + App.esc(q.at) + "</span></div>";
        }).join("") + "</div>" +
        "</div></section>";
    },
    after: function () {
      var btn = document.getElementById("askSave");
      if (!btn) return;
      btn.addEventListener("click", function () {
        var q = document.getElementById("askQ").value.trim();
        var b = document.getElementById("askB").value.trim();
        if (!q) return;
        var qs = store("rafid.ask", []);
        qs.unshift({ q: q, b: b, at: new Date().toISOString().slice(0, 16).replace("T", " ") });
        save("rafid.ask", qs.slice(0, 50));
        window.location.reload();
      });
    }
  };

  /* ------------------------------------------------------------ dashboard */
  Pages.dashboard = {
    render: function () {
      var st = App.overall();
      var rows = built().map(function (t) {
        return { t: t, pct: App.topicPercent(t.id) };
      }).filter(function (x) { return x.pct > 0; }).sort(function (a, b) { return b.pct - a.pct; });
      var weak = [];
      try {
        var prog = JSON.parse(localStorage.getItem("rafid.progress.v2") || "{}");
        Object.keys(prog).forEach(function (tid) {
          var p = prog[tid];
          if (p && p.wrong && p.wrong.length) weak.push({ id: tid, n: p.wrong.length });
        });
      } catch (e) {}
      weak.sort(function (a, b) { return b.n - a.n; });

      /* the spine: where the student stands, what opens next */
      var S = window.SPINE || { levels: {}, core: [], specialties: [] };
      var all = Object.keys(S.levels);
      var passedIds = all.filter(function (id) { return App.spine.passed(id); });
      var openIds = all.filter(function (id) { return App.spine.state(id) === "open"; });
      var scored = all.filter(function (id) { return App.spine.rec(id); })
        .sort(function (a, b) { return (App.spine.rec(b).at || "").localeCompare(App.spine.rec(a).at || ""); });
      var nextId = openIds.length ? openIds[0] : null;
      var nextL = nextId ? S.levels[nextId] : null;
      var cont = App.player && App.player.last ? App.player.last() : null;
      var continueCard = cont
        ? '<div class="pl-continue"><div><b>' + T("أكمل من حيث توقفت", "Continue where you stopped") + "</b><br>" +
          '<span>' + App.esc(cont.title) + " · " + T("شريحة", "slide") + ' <span dir="ltr">' + (cont.slide + 1) + "</span></span></div>" +
          '<a class="btn sm" href="' + cont.href + '">' + T("افتح الدرس", "Open the lesson") + "</a></div>"
        : '<div class="pl-continue"><div><b>' + T("لم تفتح درسًا بعد", "No lesson opened yet") + "</b><br>" +
          '<span>' + T("المشغّل يبدأ من أول درس في المستوى المفتوح.", "The player starts at the first lesson of the open level.") + "</span></div>" +
          '<a class="btn sm" href="player.html?lvl=' + (nextId || (S.core && S.core[0])) + '">' + T("ابدأ الآن", "Start now") + "</a></div>";
      var spinePanel = continueCard + '<div class="panel" style="margin-top:14px"><h3>' + T("موقعك في المسار", "Where you are") + "</h3>" +
        (nextL
          ? '<p style="font-size:14.5px;color:var(--ink-2)">' + T("المستوى المفتوح الآن:", "Open now:") + " <b>" +
            App.esc(App.lang === "ar" ? nextL.ar : nextL.en) + "</b> · " +
            '<a href="level.html?lvl=' + nextId + '">' + T("افتح المستوى", "Open the level") + "</a></p>"
          : '<p class="muted">' + T("لا مستوى مفتوح. أعد تحميل الصفحة أو ابدأ من المسار الأساسي.", "No open level. Reload or start from the core path.") + "</p>") +
        '<div class="dash-row"><span>' + T("مستويات مجتازة", "Levels passed") + '</span><b><span dir="ltr">' + passedIds.length + " / " + all.length + "</span></b></div>" +
        (scored.length ? scored.slice(0, 6).map(function (id) {
          var r = App.spine.rec(id), L = S.levels[id];
          return '<div class="dash-row"><a href="level.html?lvl=' + id + '">' + App.esc(App.lang === "ar" ? L.ar : L.en) + "</a><b>" +
            '<span dir="ltr">' + (r.best || 0) + "%</span> · " + (r.tries || 1) + " " + T("محاولة", "tries") + "</b></div>";
        }).join("") : '<p class="muted" style="margin:10px 0 0">' + T("لم تؤدِّ امتحان مستوى بعد.", "No level check taken yet.") + "</p>") +
        '<p class="local-note" style="margin-top:12px">' + T("التقدّم والنتائج ومحاولاتك محفوظة في هذا المتصفح وحده. لا حساب ولا مزامنة بين الأجهزة، ومسح بيانات المتصفح يمسحها.", "Progress, scores and attempts are stored in this browser only. No account, no sync across devices, and clearing site data erases them.") + "</p></div>";

      return head(T("لوحة الطالب", "Student dashboard"),
        T("كل رقم هنا محسوب من إجاباتك المحفوظة على هذا الجهاز.", "Every number here is computed from answers stored on this device.")) +
        '<section class="section tight"><div class="wrap">' +
        '<div class="facts">' +
          '<div class="fact"><b>' + passedIds.length + "</b><span>" + T("مستويات مجتازة", "levels passed") + "</span></div>" +
          '<div class="fact"><b>' + openIds.length + "</b><span>" + T("مستويات مفتوحة", "levels open") + "</span></div>" +
          '<div class="fact"><b>' + st.started + "</b><span>" + T("موضوعات بدأتها", "topics started") + "</span></div>" +
          '<div class="fact"><b>' + st.wrong + "</b><span>" + T("إجابات خاطئة", "wrong answers") + "</span></div>" +
        "</div>" +
        '<div style="margin-top:18px">' + spinePanel + "</div>" +
        '<div class="two-col" style="margin-top:18px">' +
          '<div class="panel"><h3>' + T("ما أنجزته", "What you finished") + "</h3>" +
            (rows.length ? rows.slice(0, 8).map(function (x) {
              return '<div class="dash-row"><a href="' + topicHref(x.t) + '">' + App.esc(App.L(x.t.title)) + "</a><b>" + x.pct + "%</b></div>";
            }).join("") : '<p class="muted">' + T("لم تبدأ بعد. ابدأ من الفصل الأول.", "Nothing yet. Start with chapter one.") + "</p>") + "</div>" +
          '<div class="panel"><h3>' + T("نقاط الضعف", "Weak points") + "</h3>" +
            (weak.length ? weak.slice(0, 8).map(function (w) {
              var t = App.topic(w.id);
              return '<div class="dash-row"><a href="' + topicHref(t) + '">' + App.esc(App.L(t.title)) + "</a><b>" + w.n + "</b></div>";
            }).join("") : '<p class="muted">' + T("لا إجابات خاطئة مسجلة.", "No wrong answers recorded.") + "</p>") + "</div>" +
        "</div>" +
        '<div class="panel" style="margin-top:16px"><h3>' + T("خطة الأسبوع", "This week") + "</h3>" +
          '<p style="color:var(--ink-2);font-size:14.5px">' + T("ثلاثة فصول من المستوى المفتوح، ثم امتحان كل فصل. الخطة تُحسب من حالتك: الفصل التالي هو أول فصل لم تبدأه.", "Three chapters from the open level, then an exam each. The plan is computed from your state.") + "</p>" +
          (function () {
            var next = built().filter(function (t) { return App.topicPercent(t.id) === 0; }).slice(0, 3);
            return next.length ? '<ol class="plain-ol">' + next.map(function (t) {
              return '<li><a href="' + topicHref(t) + '">' + App.esc(App.L(t.title)) + "</a></li>";
            }).join("") + "</ol>" : '<p class="muted">' + T("أنهيت الفصول المتاحة.", "You finished the available chapters.") + "</p>";
          })() + "</div>" +
        "</div></section>";
    }
  };

  /* ---------------------------------------------------------------- admin */
  Pages.admin = {
    render: function () {
      var lec = store("rafid.admin.lectures", []);
      var qs = store("rafid.admin.questions", []);
      return head(T("الإدارة", "Admin"),
        T("إضافة درس أو سؤال، وإدارة ما أضفته. كل هذا محلي على جهازك، ويُصدَّر ملفًا.", "Add a lesson or a question and manage what you added. All local, exportable as a file.")) +
        '<section class="section tight"><div class="wrap">' +
        localNote(T("لا صلاحيات ولا مستخدمين حقيقيين بعد؛ هذه الواجهة تعمل على تخزين الجهاز.", "No permissions and no real users yet; this works against device storage.")) +
        '<div class="two-col" style="margin-top:16px">' +
          '<div class="panel"><h3>' + T("أضف درسًا", "Add a lesson") + "</h3>" +
            '<input id="lecT" class="field" placeholder="' + T("عنوان الدرس", "Lesson title") + '">' +
            '<input id="lecC" class="field" placeholder="' + T("الفصل أو التخصص", "Chapter or specialty") + '">' +
            '<button class="btn" id="lecAdd">' + T("أضف", "Add") + "</button>" +
            '<div id="lecList" style="margin-top:12px">' + lec.map(function (x, i) {
              return '<div class="dash-row"><span>' + App.esc(x.t) + ' · ' + App.esc(x.c) + '</span><button class="link" data-del-lec="' + i + '">' + T("احذف", "delete") + "</button></div>";
            }).join("") + "</div></div>" +
          '<div class="panel"><h3>' + T("أضف سؤالًا", "Add a question") + "</h3>" +
            '<input id="qQ" class="field" placeholder="' + T("نص السؤال", "Question") + '">' +
            '<input id="qA" class="field" placeholder="' + T("الإجابة الصحيحة", "Correct answer") + '">' +
            '<button class="btn" id="qAdd">' + T("أضف", "Add") + "</button>" +
            '<div id="qList" style="margin-top:12px">' + qs.map(function (x, i) {
              return '<div class="dash-row"><span>' + App.esc(x.q) + '</span><button class="link" data-del-q="' + i + '">' + T("احذف", "delete") + "</button></div>";
            }).join("") + "</div></div>" +
        "</div>" +
        '<div class="panel" style="margin-top:16px"><h3>' + T("تصدير واستيراد", "Export and import") + "</h3>" +
          '<button class="btn ghost" id="expAll">' + T("صدّر JSON", "Export JSON") + "</button>" +
          '<pre id="expOut" class="code-out"></pre></div>' +
        "</div></section>";
    },
    after: function () {
      function render() { window.location.reload(); }
      var lecAdd = document.getElementById("lecAdd");
      if (lecAdd) lecAdd.addEventListener("click", function () {
        var t = document.getElementById("lecT").value.trim();
        var c = document.getElementById("lecC").value.trim();
        if (!t) return;
        var arr = store("rafid.admin.lectures", []);
        arr.push({ t: t, c: c, at: new Date().toISOString() });
        save("rafid.admin.lectures", arr);
        render();
      });
      var qAdd = document.getElementById("qAdd");
      if (qAdd) qAdd.addEventListener("click", function () {
        var q = document.getElementById("qQ").value.trim();
        var a = document.getElementById("qA").value.trim();
        if (!q) return;
        var arr = store("rafid.admin.questions", []);
        arr.push({ q: q, a: a, at: new Date().toISOString() });
        save("rafid.admin.questions", arr);
        render();
      });
      Array.prototype.forEach.call(document.querySelectorAll("[data-del-lec]"), function (b) {
        b.addEventListener("click", function () {
          var arr = store("rafid.admin.lectures", []);
          arr.splice(parseInt(b.getAttribute("data-del-lec"), 10), 1);
          save("rafid.admin.lectures", arr);
          render();
        });
      });
      Array.prototype.forEach.call(document.querySelectorAll("[data-del-q]"), function (b) {
        b.addEventListener("click", function () {
          var arr = store("rafid.admin.questions", []);
          arr.splice(parseInt(b.getAttribute("data-del-q"), 10), 1);
          save("rafid.admin.questions", arr);
          render();
        });
      });
      var exp = document.getElementById("expAll");
      if (exp) exp.addEventListener("click", function () {
        document.getElementById("expOut").textContent = JSON.stringify({
          lectures: store("rafid.admin.lectures", []),
          questions: store("rafid.admin.questions", []),
          progress: store("rafid.progress.v2", {})
        }, null, 1);
      });
    }
  };
})();
