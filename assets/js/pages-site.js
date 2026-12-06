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
  /* a chapter with no prose yet: still listed, marked, not linked */
  function chapterLink(t, lvl) {
    if (App.isDraft(t.id)) return '<span class="draft-title">' + App.esc(App.L(t.title)) + "</span>";
    return '<a href="' + topicHref(t, lvl) + '">' + App.esc(App.L(t.title)) + "</a>";
  }
  function draftChip(t) {
    return App.isDraft(t.id) ? '<span class="chip outline">' + T("قيد الإعداد", "In preparation") + "</span>" : "";
  }

  function courseRow(t) {
    var c = t.counts || {};
    return '<div class="topic-row"><div><h3>' + chapterLink(t) + '</h3>' +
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
          return '<div class="topic-row"><div><h3>' + chapterLink(t) + '</h3>' +
            "<p>" + App.esc(App.L(App.track(t.track).title)) + "</p></div>" +
            '<div class="right">' + (App.isDraft(t.id) ? '<span class="chip outline">' + T("قيد الإعداد", "In preparation") + "</span>" : rec.passed ? '<span class="chip built dot">' + T("أُنجز", "done") + "</span>" : '<span class="chip outline">' + T("لم يبدأ", "not started") + "</span>") + "</div></div>";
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
      /* Each scene loads when its tab is opened, not with the page: six WebGL
         files on first paint is weight nobody asked for, and only one of them
         can be on screen at a time anyway. */
      var scenes = [
        { attr: "data-rafid-hero3d", g: "RafidHero3D", src: "design/hero3d.js" },
        { attr: "data-rafid-pump3d", g: "RafidPump3D", src: "design/pump3d.js" },
        { attr: "data-rafid-dam3d", g: "RafidDam3D", src: "design/dam3d.js" },
        { attr: "data-rafid-drain3d", g: "RafidDrain3D", src: "design/drain3d.js" },
        { attr: "data-rafid-network3d", g: "RafidNetwork3D", src: "design/network3d.js" },
        { attr: "data-rafid-well3d", g: "RafidWell3D", src: "design/well3d.js" }
      ];
      var loading = {};
      function loadScene(src, done) {
        if (loading[src]) { loading[src].push(done); return; }
        loading[src] = [done];
        var el = document.createElement("script");
        el.src = src;
        function finish() {
          var q = loading[src] || [];
          loading[src] = null;
          q.forEach(function (f) { try { f(); } catch (e) {} });
        }
        el.onload = finish;
        el.onerror = finish;
        document.head.appendChild(el);
      }
      var holder = wrap.querySelector("[data-lab3d-stage]");
      var capEl = wrap.querySelector("[data-lab3d-cap]");
      var caps = [
        ["مقطع القناة بمنسوب الماء المحسوب من مانينغ. الأبعاد والتصرف على الرسم.",
         "The channel section at the water level computed from Manning. Dimensions and discharge on the drawing."],
        ["نقطة تشغيل الطلمبة من تقاطع منحنى الطلمبة ومنحنى المنظومة، والرسم من الدالتين نفسيهما.",
         "The duty point where the pump curve meets the system curve, drawn from the same two functions."],
        ["مقطع سد ثقالي: الوش، وعتبة المفيض، والمنحدر الأوجي، والمأخذ، وحوض التهويل.",
         "A gravity dam section: face, spillway crest, ogee profile, outlet and stilling basin."],
        ["مقطع حقل مصروف: مصرفان متوازيان تحت منسوب ماء هابط، على حل هوخودت.",
         "A drained-field section: two parallel drains under a falling water table, on a Hooghoudt solve."],
        ["مقطع شبكة ري مضغوطة: محطة رفع، وخط رئيسي على بروفيل الأرض، وثلاثة مآخذ بمحابس، على حل هيزن-وليامز.",
         "A pressurised network section: pump station, main along the ground profile, three offtakes with valves, on a Hazen-Williams solve."],
        ["مقطع بئر مضخة: مخروط الهبوط في خزان غير محصور، على حل دوبوي.",
         "A pumped well section: the cone of depression in an unconfined aquifer, on a Dupuit solve."]
      ];
      var handle = null, current = -1;
      function show(i) {
        if (i === current) return;
        current = i;
        if (handle && handle.destroy) { try { handle.destroy(); } catch (e) {} }
        handle = null;
        holder.innerHTML = "";
        var sc = scenes[i];
        var host = document.createElement("div");
        host.className = "lab3d-scene";
        host.setAttribute(sc.attr, "");
        holder.appendChild(host);
        function mount() {
          var api = window[sc.g];
          if (!api || !host.parentNode) return;
          /* the design modules auto-mount every [data-rafid-*] they find and
             keep the handle on _rd3d; mounting again stacks a second scene in
             the same box, which is what made the board look half empty. */
          if (host._rd3d) { handle = host._rd3d; return; }
          try { handle = api.mount(host); host._rd3d = handle; } catch (e) {}
        }
        if (window[sc.g]) mount(); else loadScene(sc.src, mount);
        /* مفتاح البئر: السطر بيظهر مع تاب البئر بس */
        var keyEl = wrap.querySelector("[data-lab3d-key]");
        if (keyEl) {
          if (i === 5) {
            keyEl.hidden = false;
            keyEl.innerHTML = App.esc(ar() ? "المفتاح" : "Key") + ": " +
              App.esc(ar() ? "الخط = سطح الماء بعد الضخ، " : "line = water level after pumping, ") +
              '<span class="k-water">' + App.esc(ar() ? "الأزرق" : "blue") + "</span> = " +
              App.esc(ar() ? "الطبقة المشبعة." : "the saturated layer.");
          } else { keyEl.hidden = true; keyEl.innerHTML = ""; }
        }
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
          eq_ar: "A وP وR وT ثم V = Q/A", eq_en: "A, P, R, T, then V = Q/A" },
        { file: "manning-normal-depth.html", ar: "مانينغ: العمق الطبيعي من الميل والخشونة", en: "Manning: normal depth from slope and roughness",
          teaches_ar: "العمق الذي يستقر عليه الماء حين يتساوى الاحتكاك مع مركّبة الوزن، ولماذا يزيد العمق مع الخشونة ويقل مع الميل.",
          teaches_en: "The depth where friction balances the weight component, and why depth rises with roughness and falls with slope.",
          change_ar: "التصرف، والعرض، وميل الجوانب، والميل، ومعامل مانينغ.",
          change_en: "Discharge, bed width, side slope, bed slope, Manning n.",
          eq_ar: "مانينغ، وخصائص المقطع شبه المنحرف، والعمق الحرج", eq_en: "Manning, trapezoidal section properties, critical depth" },
        { file: "specific-energy-jump.html", ar: "الطاقة النوعية والقفزة: العمقان المترافقان", en: "Specific energy and jump: conjugate depths",
          teaches_ar: "منحنى الطاقة النوعية وعمقان يعطيان الطاقة نفسها، والقفزة التي تنقل السريان من فوق الحرج إلى تحته.",
          teaches_en: "The specific energy curve, two depths at one energy, and the jump that moves flow from supercritical to subcritical.",
          change_ar: "التصرف النوعي، والعمق السريع، والماء الخلفي.",
          change_en: "Unit discharge, supercritical depth, tailwater.",
          eq_ar: "E في مقابل y، ورقم فرود، وتوازن الزخم للعمق المترافق", eq_en: "E against y, Froude number, momentum balance for conjugate depth" },
        { file: "channel-design.html", ar: "تصميم القنوات: المقطع الأمثل مقابل تصرف مطلوب", en: "Channel design: best section against a required discharge",
          teaches_ar: "المقطع الذي يمرّر التصرف بأقل محيط مبلول، ومقدار المحيط الذي يوفّره مقابل مقطع عريض عادي.",
          teaches_en: "The section that carries the discharge on the least wetted perimeter, and the perimeter it saves against a plain wide section.",
          change_ar: "التصرف، والميل، والخشونة، وميل الجوانب.",
          change_en: "Discharge, slope, roughness, side slope.",
          eq_ar: "شرط المقطع الأمثل (R = y/2) وخصائصه", eq_en: "Best-section condition (R = y/2) and its properties" },
        { file: "gates-weirs.html", ar: "البوابات والهدارات: العمق في مقابل التصرف", en: "Gates and weirs: depth against discharge",
          teaches_ar: "التصرف من عمق فوق هدار رقيق القمة، ومن فتحة بوابة سفلية، وشكل الستارة المائية في الحالتين.",
          teaches_en: "Discharge from head over a sharp-crested weir and from an undershot gate opening, with the nappe shape in both cases.",
          change_ar: "نوع المنشأ، وعمق الماء أو فتحة البوابة، وعرض القمة.",
          change_en: "Structure type, water depth or gate opening, crest width.",
          eq_ar: "هدار رقيق القمة، وبوابة سفلية", eq_en: "Sharp-crested weir, undershot gate" },
        { file: "pump-curve.html", ar: "منحنى المضخة ومنحنى الشبكة: نقطة التشغيل", en: "Pump and system curves: the operating point",
          teaches_ar: "نقطة التشغيل هي تقاطع منحنيين، وكيف يزيحها الضغط الساكن أو الخشونة أو قطر الأنبوب.",
          teaches_en: "The operating point is where two curves cross, and how static head, roughness or pipe diameter move it.",
          change_ar: "الضغط الساكن، وخشونة الأنبوب، والقطر، وسرعة المضخة.",
          change_en: "Static head, pipe roughness, diameter, pump speed.",
          eq_ar: "منحنى المضخة، ومنحنى الشبكة بالفواقد الكبيرة والصغرى", eq_en: "Pump curve, system curve with major and minor losses" },
        { file: "irrigation-network.html", ar: "شبكات الري: توزيع التصرف عند نقطة تفرّع", en: "Irrigation networks: how discharge splits at a branch",
          teaches_ar: "الفرعان المتوازيان يتقاسمان التصرف حتى يتساوى الفقد فيهما، وكيف يغيّر القطر أو الطول هذه القسمة.",
          teaches_en: "Two parallel branches split the discharge until their losses match, and how diameter or length shifts that split.",
          change_ar: "تصرف الشبكة، وأقطار الفرعين وأطوالهما.",
          change_en: "Network discharge, both branch diameters and lengths.",
          eq_ar: "تساوي الفقد بين فرعين، وثابت هازن-ويليامز لكل فرع", eq_en: "Equal loss across two branches, Hazen-Williams constant per branch" },
        { file: "drawdown-cone.html", ar: "مخروط الهبوط حول بئر مضخة: حل ثايس غير المستقر", en: "Drawdown cone around a pumped well: Theis",
          teaches_ar: "غيّر معدل الضخ ومعامل الخزن والزمن، وشاهد عمق الهبوط عند البئر وامتداد مخروط الهبوط ونصف تأثير البئر.",
          teaches_en: "The drawdown cone a well pulls down over time, and how far its radius of influence reaches.",
          change_ar: "معدل الضخ ومعامل الخزن والزمن",
          change_en: "Pumping rate, storage coefficient, time.",
          eq_ar: "حل ثايس للهبوط حول بئر في خزان محصور، مع دالة البئر W(u)", eq_en: "Theis solution, well function W(u)" },
        { file: "settling-column.html", ar: "عمود الترسيب النوع الثاني: سرعة الترسيب ونسبة الإزالة", en: "Settling column: settling velocity and removal",
          teaches_ar: "غيّر قطر الحبيبة وكثافتها والحمل السطحي ومعامل التلبّد، وشاهد الحبيبات تهبط في العمود وتغيّر نسبة الإزالة عند زمن المكوث.",
          teaches_en: "Particles falling in a column and the share removed at a given detention time.",
          change_ar: "قطر الحبيبة وكثافتها والحمل السطحي ومعامل التلبّد",
          change_en: "Particle diameter, density, surface loading, flocculation factor.",
          eq_ar: "سرعة الترسيب بالحبيبة المفردة (قانون ستوكس) في الماء عند 20 °C", eq_en: "Stokes law for a single particle" },
        { file: "rapid-sand-filter.html", ar: "مرشح الرمل السريع: نمو فقد الضغط خلال دورة التشغيل", en: "Rapid sand filter: head loss over a run",
          teaches_ar: "غيّر معدل الترشيح وعمق الوسيط والعكارة الداخلة، وشاهد كعكة الترسيب تنمو وفقد الضغط يرتفع حتى حدّ الغسيل العكسي.",
          teaches_en: "The cake building on the bed and head loss climbing to the backwash limit.",
          change_ar: "معدل الترشيح وعمق الوسيط والعكارة الداخلة",
          change_en: "Filtration rate, media depth, incoming turbidity.",
          eq_ar: "فقد الضغط في الوسيط النظيف بمعادلة كوزيني-كارمان للوسط الحبيبي", eq_en: "Kozeny-Carman for a clean granular bed" },
        { file: "canal-seepage.html", ar: "تسرّب القنوات: الفقد بين القناة والمصرف بحل دوبوي", en: "Canal seepage: Dupuit loss to a drain",
          teaches_ar: "غيّر نفاذية التربة وعمق الماء والمسافة إلى المصرف، وشاهد سطح الماء الأرضي بين القناة والمصرف ومقدار ما تفقده القناة من تصرفها.",
          teaches_en: "The water table between a canal and a drain, and the discharge the canal loses per metre.",
          change_ar: "نفاذية التربة وعمق الماء والمسافة إلى المصرف",
          change_en: "Soil permeability, water depth, distance to the drain.",
          eq_ar: "حل دوبوي للتدفق المستقر بين خزانين فوق طبقة صمّاء: القناة من جهة والمصرف من جهة أخرى، ولكل متر طول من القناة", eq_en: "Dupuit steady flow between two bodies of water" },
        { file: "flood-routing.html", ar: "توجيه الفيضان بطريقة ماسكينجُم: كم تضعف القمة وكم تتأخر", en: "Flood routing by Muskingum: peak and lag",
          teaches_ar: "غيّر زمن الترحيل ومعامل الترجيح وخطوة الزمن، وشاهد موجة الفيضان تدخل حادة وتخرج أبطأ وأقل ارتفاعاً.",
          teaches_en: "A sharp flood wave entering and leaving lower and later.",
          change_ar: "زمن الترحيل ومعامل الترجيح وخطوة الزمن",
          change_en: "Travel time, weighting factor, time step.",
          eq_ar: "معادلة التخزين في ماسكينجُم: التخزين في المقطع دالة خطية في التصرف الداخل والخارج", eq_en: "Muskingum storage equation" },
        { file: "darcy-permeameter.html", ar: "نفاذية التربة: من التصرف المقاس إلى معامل التوصيل الهيدروليكي", en: "Soil permeability from a constant-head test",
          teaches_ar: "جهاز حمل ثابت على عينة تربة: قِس التصرف وفرق الحمل، واحسب k ثم سرعة دارسي وسرعة التسرّب الحقيقية.",
          teaches_en: "Measured discharge and head difference turned into k, Darcy velocity and seepage velocity.",
          change_ar: "",
          change_en: "Discharge, head difference, sample length and area.",
          eq_ar: "قانون دارسي: التصرف يتناسب طردياً مع التدرّد الهيدروليكي ومساحة المقطع", eq_en: "Darcy law" },
        { file: "ro-membrane.html", ar: "تحلية المياه بالتناضح العكسي: الغشاء والضغط والملوحة", en: "Reverse osmosis: membrane, pressure and salinity",
          teaches_ar: "غيّر الضغط ونسبة الاسترجاع، وشاهد كيف يقاوم الضغط الأسموزي الغشاءَ ويرفع تركيز الراجع.",
          teaches_en: "Osmotic pressure pushing back against the applied pressure, and the concentrate getting saltier.",
          change_ar: "الضغط ونسبة الاسترجاع",
          change_en: "Applied pressure, recovery.",
          eq_ar: "تدفق الماء عبر الغشاء يتناسب مع صافي ضغط الدفع، وهو الضغط المسلّط ناقص الضغط الأسموزي", eq_en: "Water flux against net driving pressure" },
        { file: "gas-transfer.html", ar: "انتقال الغازات في الماء: كيف يقترب التركيز من التشبّع", en: "Gas transfer into water: approaching saturation",
          teaches_ar: "حوض تهوية: غيّر معامل الانتقال k_L a وزمن التشغيل، وشاهد منحنى الاقتراب من التشبّع والكتلة المذابة في الساعة.",
          teaches_en: "An aerated basin whose concentration climbs toward saturation.",
          change_ar: "معامل الانتقال k_L a وزمن التشغيل",
          change_en: "Transfer coefficient k_L a, operating time.",
          eq_ar: "قانون انتقال الكتلة بين الهواء والماء (نموذج الفيلم): معدل الذوبان يتناسب مع النقص عن التشبّع", eq_en: "Film model mass transfer" },
        { file: "soil-compaction.html", ar: "دمك التربة: منحنى الرص ودرجة الدمك والفراغات", en: "Soil compaction: compaction curve and voids",
          teaches_ar: "حرّك المحتوى المائي وشاهد الكثافة الجافة على منحنى الرص، وهل النقطة فوق خط الفراغات الصفرية أم تحته.",
          teaches_en: "Dry density against water content, and whether the point sits above the zero-air-void line.",
          change_ar: "المحتوى المائي",
          change_en: "Water content.",
          eq_ar: "الكثافة الجافة من الوزن النوعي ونسبة الفراغات", eq_en: "Dry density from specific gravity and void ratio" },
        { file: "gvf-backwater.html", ar: "منحنى السطح المائي خلف بوابة: من السريان الهادئ إلى السريع", en: "Backwater profile behind a gate",
          teaches_ar: "حرّك عمق الماء عند البوابة السفلية وشاهد نوع المنحنى (M1 أو M2 أو M3) وقفزة هيدروليكية تتكوّن عندما يصبح العمق عند البوابة أقل من العمق الحرج.",
          teaches_en: "Which profile forms (M1, M2, M3) and where a hydraulic jump appears.",
          change_ar: "عمق الماء عند البوابة السفلية",
          change_en: "Depth at the gate.",
          eq_ar: "معادلة السطح المائي المتدرّج (GVF) لقناة مستطيلة، وهي المعادلة التي يُحلّها النموذج عددياً", eq_en: "Gradually varied flow equation, solved numerically" },
        { file: "msf-stages.html", ar: "التبخير الوميضي متعدد المراحل: عدد المراحل والنتاج والبخار", en: "Multi-stage flash: stages, product and brine",
          teaches_ar: "غيّر عدد المراحل وأعلى حرارة للمحلول الملحي، وشاهد كم ينزل التبريد في كل مرحلة وكم نتاج التقطير يقابله.",
          teaches_en: "How much the brine cools per stage and how much distillate that yields.",
          change_ar: "عدد المراحل وأعلى حرارة للمحلول الملحي",
          change_en: "Number of stages, top brine temperature.",
          eq_ar: "مدى التبخير الكلي موزّع بالتساوي على المراحل", eq_en: "Total flash range split evenly across stages" }
      ];
      var pending = [];
      var scene3d =
        '<section class="section tight"><div class="wrap" data-lab3d>' +
          '<div class="lab3d-tabs" role="group" aria-label="' + App.esc(ar() ? "المشاهد ثلاثية الأبعاد" : "3D scenes") + '">' +
            '<button type="button" class="lab3d-tab on" data-lab3d-tab aria-pressed="true">' + App.esc(ar() ? "مقطع القناة" : "Channel section") + "</button>" +
            '<button type="button" class="lab3d-tab" data-lab3d-tab aria-pressed="false">' + App.esc(ar() ? "محطة الرفع" : "Pumping station") + "</button>" +
            '<button type="button" class="lab3d-tab" data-lab3d-tab aria-pressed="false">' + App.esc(ar() ? "السد والمفيض" : "Dam and spillway") + "</button>" +
            '<button type="button" class="lab3d-tab" data-lab3d-tab aria-pressed="false">' + App.esc(ar() ? "الصرف الحقلي" : "Field drainage") + "</button>" +
            '<button type="button" class="lab3d-tab" data-lab3d-tab aria-pressed="false">' + App.esc(ar() ? "شبكة الري" : "Irrigation network") + "</button>" +
            '<button type="button" class="lab3d-tab" data-lab3d-tab aria-pressed="false">' + App.esc(ar() ? "البئر ومخروط الهبوط" : "Well and cone of depression") + "</button>" +
          "</div>" +
          '<div class="lab3d-stage" data-lab3d-stage></div>' +
          '<p class="hero3d-cap" data-lab3d-cap>' + App.esc(ar()
            ? "مقطع القناة بمنسوب الماء المحسوب من مانينغ. الأبعاد والتصرف على الرسم."
            : "The channel section at the water level computed from Manning. Dimensions and discharge on the drawing.") + "</p>" +
          '<p class="hero3d-cap lab3d-key" data-lab3d-key hidden></p>' +
        "</div></section>";
      return head(T("المختبر التفاعلي", "Interactive lab"),
        T("محاكاة تُغيّر مدخلاتها وترى الأثر فورًا، بوحدات صريحة وافتراضات مكتوبة. كل واحدة ملف مستقل يعمل بلا خادم.", "Simulations you can change and watch. Explicit units, stated assumptions, each a standalone file with no server.")) +
        scene3d +
        '<section class="section tight"><div class="wrap">' +
        '<p class="muted lv6-p" style="margin:0 0 10px"><a class="btn sm" href="sims/index.html">' +
          T("كل المحاكيات الاثنتين والعشرين في صفحة واحدة", "All 22 simulations on one page") + "</a></p>" +
        '<div class="sim-grid">' + built.map(function (s) {
          return '<article class="sim-card built"><span class="mini-chip go">' + T("يعمل الآن", "live") + "</span>" +
            "<h3>" + App.esc(ar() ? s.ar : s.en) + "</h3>" +
            "<p>" + App.esc(ar() ? s.teaches_ar : s.teaches_en) + "</p>" +
            '<p class="sim-change"><b>' + T("ما تغيّره:", "You change:") + "</b> " + App.esc(ar() ? s.change_ar : s.change_en) + "</p>" +
            '<p class="muted">' + T("المعادلات:", "Equations:") + " " + App.esc(ar() ? s.eq_ar : s.eq_en) + "</p>" +
            '<div class="sim-act"><a class="btn sm" href="sims/' + s.file + '">' + T("افتح المحاكاة", "Open the simulation") + "</a></div>" +
            "</article>";
        }).join("") + "</div>" +
        (pending.length ?
          '<h2 class="lv6-h" style="margin-top:28px">' + T("قيد البناء", "Being built") + "</h2>" +
          '<p class="muted lv6-p">' + T("بقية المحاكاات تصل على دفعات. تُعرض هنا بأسمائها وما ستغطيه، ولا تُفتح قبل أن تعمل.", "The rest arrive in batches. Listed by name and coverage; they do not open before they run.") + "</p>" +
          '<div class="sim-grid">' + pending.map(function (s) {
            return '<div class="sim-card"><span class="mini-chip">' + T("قيد البناء", "being built") + "</span>" +
              "<h3>" + App.esc(ar() ? s[1] : s[0]) + "</h3><p>" + App.esc(s[2]) + "</p></div>";
          }).join("") + "</div>" : "") +
        "</div></section>";
    }
  };

  /* ------------------------------------------------------- bank and exams */
  function bankRows(filterFn) {
    return built().filter(filterFn).map(function (t) {
      var c = t.counts || {};
      return '<div class="topic-row"><div><h3>' + chapterLink(t) + '</h3>' +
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
          return '<div class="topic-row"><div><h3>' + chapterLink(t, 1) + '</h3>' +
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
        '<div class="panel" style="margin-top:18px"><h3>' + T("أدوات محلية", "Local tools") + "</h3>" +
          '<p style="color:var(--ink-2);font-size:14px;margin:0 0 12px">' + T("ثلاث واجهات تعمل على سجل هذا الجهاز وحده: تحليلاتك من محاولاتك، وإنجازاتك ومستواك، واستوديو كتابة فصل كامل.",
            "Three surfaces that run on this device's record alone: your analytics from your attempts, your achievements and level, and the studio for writing a whole chapter.") + "</p>" +
          '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
            '<a class="btn ghost sm" href="analytics.html">' + T("لوحة التحليلات", "Analytics") + "</a>" +
            '<a class="btn ghost sm" href="achievements.html">' + T("الإنجازات والمستويات", "Achievements") + "</a>" +
            '<a class="btn ghost sm" href="studio.html">' + T("استوديو المحتوى", "Studio") + "</a>" +
          "</div></div>" +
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
        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">' +
          '<a class="btn ghost sm" href="studio.html">' + T("استوديو: اكتب فصلًا كاملًا", "Studio: write a whole chapter") + "</a></div>" +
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
