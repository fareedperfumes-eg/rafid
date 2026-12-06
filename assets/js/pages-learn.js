/* ==========================================================================
   Assessment board, our library (volumes) and the personal shelf index.
   ========================================================================== */
(function () {
  "use strict";
  var App = window.App;
  var Pages = (window.Pages = window.Pages || {});

  function T(ar, en) { return App.lang === "ar" ? ar : en; }
  function n(x) { return x === null || x === undefined ? T("غير معروف", "unknown") : App.fmt(x); }

  /* shelf helpers */
  App.shelfForTrack = function (trackId, limit) {
    var specs = (window.SHELF_SPECIALTIES || []).filter(function (s) {
      return (s.tracks || []).indexOf(trackId) !== -1;
    }).map(function (s) { return s.name; });
    var out = (window.SHELF || []).filter(function (b) { return specs.indexOf(b.sp) !== -1; });
    return limit ? out.slice(0, limit) : out;
  };
  App.shelfCount = function () { return (window.SHELF || []).length; };
  App.shelfSpecs = function () { return window.SHELF_SPECIALTIES || []; };

  /* ============================================================== board */
  Pages.board = {
    render: function () {
      var st = App.overall();
      var built = window.TOPICS.filter(function (t) { return t.status === "built"; });

      var stats = [
        [App.ltr(st.passed + " / " + (st.builtTotal * 3)), T("مستويات متاحة", "levels available")],
        [st.started, T("موضوعات بدأتها", "topics started")],
        [st.wrong, T("إجابات خاطئة مسجلة", "wrong answers recorded")],
        [App.ltr(st.builtDone + " / " + st.builtTotal), T("موضوعات مكتملة", "topics completed")]
      ];

      /* next step: the first open level that is not passed */
      var next = null;
      built.forEach(function (t) {
        if (next) return;
        for (var k = 1; k <= 3; k++) {
          if (!App.levelOpen(t.id, k) || App.levelPassed(t.id, k)) continue;
          var rec = App.levelRec(t.id, k);
          next = { t: t, n: k, rec: rec };
          break;
        }
      });

      var nextBox;
      if (next) {
        var lvName = App.t("lvl" + next.n + "_t");
        var detail = "";
        if (next.n === 3) {
          detail = T("اكتب قرارك في حالة القرار ثم أنهِ المستوى.", "Write your decision on the case, then close the level.");
        } else if (next.rec.best !== null && next.rec.best !== undefined) {
          var need = Math.ceil((next.n === 1 ? 0.8 : 0.7) * (next.rec.total || 10));
          detail = T("أفضل نتيجة لك " + next.rec.best + " من " + next.rec.total + "، والحد " + need + ".",
            "Your best is " + next.rec.best + " of " + next.rec.total + "; the pass mark is " + need + ".");
        } else {
          detail = T("لم تبدأ هذا المستوى بعد.", "You have not started this level yet.");
        }
        nextBox = '<div class="next-box"><div><h3>' + App.esc(T("خطوتك التالية", "Your next step")) + " · " +
          App.esc(App.L(next.t.title)) + " · " + App.esc(lvName) + "</h3>" +
          "<p>" + App.esc(detail) + "</p></div>" +
          '<a class="btn" href="topic.html?topic=' + next.t.id + "&level=" + next.n + '">' +
          App.esc(T("افتح المستوى", "Open the level")) + "</a></div>";
      } else {
        nextBox = '<div class="next-box"><div><h3>' + App.esc(T("لا شيء مفتوح الآن", "Nothing open right now")) + "</h3>" +
          "<p>" + App.esc(T("كل مستوى متاح في الموضوعات المبنية اجتزته. الموضوعات الأخرى لم تُكتب بعد.",
            "Every available level in the built topics is passed. The remaining topics are not written yet.")) + "</p></div>" +
          '<a class="btn ghost" href="tracks.html">' + App.esc(App.t("nav_tracks")) + "</a></div>";
      }

      /* per track */
      var trackRows = window.TRACKS.map(function (tr) {
        var ts = App.topicsOf(tr.id);
        var builtTs = ts.filter(function (t) { return t.status === "built"; });
        var passed = 0, possible = builtTs.length * 3;
        builtTs.forEach(function (t) { passed += App.topicDots(t.id).filter(Boolean).length; });
        var pct = possible ? Math.round((passed / possible) * 100) : 0;
        var done = builtTs.length > 0 && builtTs.every(function (t) { return App.topicComplete(t.id); });
        var chip = done
          ? '<span class="chip built dot">' + App.esc(T("مكتمل", "complete")) + "</span>"
          : builtTs.length
            ? '<span class="chip outline">' + App.ltr(passed + " / " + possible) + "</span>"
            : '<span class="chip outline">' + App.esc(T("غير مبني", "not built")) + "</span>";
        return '<div class="track-row"><div><h3><a href="track.html?track=' + tr.id + '">' + App.esc(App.L(tr.title)) + "</a></h3>" +
          '<div class="sub">' + builtTs.length + " " + App.esc(T("موضوعًا مبنيًا من", "built topics of")) + " " + ts.length + "</div></div>" +
          '<div style="display:flex;align-items:center;gap:8px;min-width:150px">' + App.bar(pct, "thin") + "<b style=\"font-size:12px\">" + pct + "%</b></div>" +
          "<div>" + chip + "</div></div>";
      }).join("");

      /* built topics, level by level */
      var topicTable = built.map(function (t) {
        var cells = [1, 2, 3].map(function (k) {
          var rec = App.levelRec(t.id, k);
          var open = App.levelOpen(t.id, k);
          var cls = rec.passed ? "cell pass" : (rec.best !== null && rec.best !== undefined ? "cell fail" : "cell");
          var txt = k === 3 ? (rec.passed ? "✓" : (open ? "—" : "🔒"))
            : (rec.best !== null && rec.best !== undefined ? rec.best + "/" + rec.total : (open ? "—" : "🔒"));
          return '<a class="' + cls + '" href="topic.html?topic=' + t.id + "&level=" + k + '" style="text-decoration:none">' + txt + "</a>";
        }).join("");
        return '<div class="topic-score"><a href="topic.html?topic=' + t.id + '" style="font-weight:600">' + App.esc(App.L(t.title)) + "</a>" + cells + "</div>";
      }).join("");

      /* weak concepts */
      var weak = App.weakTags();
      var weakBox = weak.length
        ? '<div class="weak">' + weak.map(function (w) {
            var label = { concept: T("مفهوم", "Concept"), calc: T("حساب", "Calculation"), field: T("ميدان", "Field"), decision: T("قرار", "Decision") }[w.tag] || w.tag;
            var topics = Object.keys(w.topics).map(function (id) {
              var t = App.topic(id);
              return t ? '<a href="topic.html?topic=' + id + '">' + App.esc(App.L(t.title)) + "</a>" : "";
            }).filter(Boolean).join(" · ");
            return '<div class="weak-row"><span class="tag">' + App.esc(label) + "</span>" +
              "<span>" + w.n + " " + App.esc(T("إجابة خاطئة", "wrong answers")) + "</span>" + topics + "</div>";
          }).join("") + "</div>"
        : '<p style="color:var(--ink-3);font-size:14px">' + App.esc(T("لا إجابات خاطئة مسجلة بعد. تُسجَّل أول مرة تصحّح فيها امتحانًا.",
            "No wrong answers recorded yet. They are recorded the first time you score a test.")) + "</p>";

      /* capabilities for completed tracks */
      var caps = window.TRACKS.map(function (tr) {
        var builtTs = App.topicsOf(tr.id).filter(function (t) { return t.status === "built"; });
        if (!builtTs.length || !builtTs.every(function (t) { return App.topicComplete(t.id); })) return "";
        var C = window.TOPIC_CONTENT || {};
        var goals = [];
        builtTs.forEach(function (t) {
          var c = C[t.id];
          if (!c) return;
          (c.levels || []).forEach(function (lv) { if (lv.goal) goals.push(App.L(lv.goal)); });
        });
        return '<div class="panel" style="margin-top:16px"><h3>' + App.esc(App.L(tr.title)) + " · " +
          App.esc(T("ما تستطيع أن تفعله الآن", "What you can do now")) + "</h3>" +
          '<ul style="color:var(--ink-2);font-size:15px;line-height:1.9;margin:8px 0 0;padding-inline-start:1.2em">' +
          goals.map(function (g) { return "<li>" + App.esc(g) + "</li>"; }).join("") + "</ul></div>";
      }).join("");

      return '<div class="page-head"><div class="wrap">' +
        "<h1>" + App.esc(T("لوحة التقييمات", "Assessment board")) + "</h1>" +
        '<p class="lede">' + App.esc(T("كل رقم هنا محسوب من إجاباتك المحفوظة في هذا المتصفح: المستويات التي اجتزتها، وأفضل نتيجة في كل مستوى، والأسئلة التي أخطأت فيها مجمّعة بالمفهوم.",
          "Every number here is computed from the answers stored in this browser: the levels you passed, your best score in each, and the questions you got wrong grouped by concept.")) + "</p></div></div>" +
        '<div class="wrap" style="padding-bottom:70px;max-width:1000px">' +
          '<div class="dash-grid">' + stats.map(function (s) {
            return '<div class="dash-stat"><b>' + s[0] + "</b><span>" + App.esc(s[1]) + "</span></div>";
          }).join("") + "</div>" +
          nextBox +
          '<section class="block" style="margin-top:34px"><div class="block-head"><h2>' + App.esc(T("المسارات", "Tracks")) + "</h2></div>" +
            trackRows + "</section>" +
          '<section class="block"><div class="block-head"><h2>' + App.esc(T("الموضوعات المبنيّة، مستوى بمستوى", "Built topics, level by level")) + "</h2>" +
            '<span class="count">' + built.length + "</span></div>" +
            '<div class="topic-score" style="border-bottom:1px solid var(--line);font-size:12px;color:var(--ink-3);font-weight:600">' +
              "<span>" + App.esc(T("الموضوع", "Topic")) + "</span><span class=\"cell\" style=\"background:none\">L1</span><span class=\"cell\" style=\"background:none\">L2</span><span class=\"cell\" style=\"background:none\">L3</span></div>" +
            topicTable + "</section>" +
          '<section class="block"><div class="block-head"><h2>' + App.esc(T("نقاط الضعف", "Weak areas")) + "</h2>" +
            '<span class="count">' + weak.length + "</span></div>" +
            '<p class="block-intro">' + App.esc(T("مجموعة بالمفهوم لا بالسؤال: ما تكرر خطؤك فيه يظهر هنا أولًا.",
              "Grouped by concept rather than by question: what you keep getting wrong appears first.")) + "</p>" +
            weakBox + "</section>" +
          (caps ? '<section class="block"><div class="block-head"><h2>' + App.esc(T("ما أتممته", "What you have completed")) + "</h2></div>" +
            '<p class="block-intro">' + App.esc(T("عند إتمام كل مستويات مسار، تُجمع أهداف مستوياته في قائمة قدرات.",
              "When every level of a track is done, its level goals are collected into a list of capabilities.")) + "</p>" + caps + "</section>" : "") +
          '<div style="margin-top:40px;padding-top:20px;border-top:1px solid var(--line);display:flex;gap:12px;align-items:center;flex-wrap:wrap">' +
            '<button class="mini-btn" id="resetProg">' + App.esc(T("امسح سجل التقدم", "Clear the progress record")) + "</button>" +
            '<span style="font-size:12.5px;color:var(--ink-3)">' + App.esc(T("محفوظ في هذا المتصفح فقط. المسح لا يمكن التراجع عنه.",
              "Stored in this browser only. Clearing cannot be undone.")) + "</span></div>" +
        "</div>";
    },
    after: function () {
      var b = document.getElementById("resetProg");
      if (!b) return;
      b.addEventListener("click", function () {
        if (window.confirm(T("هل تمسح كل سجل التقدم في هذا المتصفح؟", "Clear the whole progress record in this browser?"))) {
          App.resetProgress();
          App.render();
        }
      });
    }
  };

  /* ============================================================ library */
  Pages.library = {
    render: function () {
      var vols = window.VOLUMES || [];
      var totalPages = vols.reduce(function (a, v) { return a + (v.pages || 0); }, 0);
      var shelf = App.shelfCount();
      var specs = App.shelfSpecs().length;

      return '<div class="page-head"><div class="wrap">' +
        "<h1>" + App.esc(T("المكتبة", "Library")) + "</h1>" +
        '<p class="lede">' + App.esc(T("شيئان مختلفان في صفحة واحدة: المجلدات التي نكتبها للمنصة، وفهرس مكتبتك الهندسية. الأول محتوانا، والثاني بيانات كتبك لا ملفاتها.",
          "Two different things on one page: the volumes we write for the platform, and the index of your engineering library. The first is our content; the second is the data of your books, not the files.")) + "</p></div></div>" +
        '<div class="wrap" style="padding-bottom:70px;max-width:1000px">' +
          '<div class="dash-grid">' +
            '<div class="dash-stat"><b>' + vols.length + "</b><span>" + App.esc(T("مجلدًا نكتبه", "volumes we write")) + "</span></div>" +
            '<div class="dash-stat"><b>' + App.fmt(totalPages) + "</b><span>" + App.esc(T("صفحة في الخطة", "pages planned")) + "</span></div>" +
            '<div class="dash-stat"><b>' + shelf + "</b><span>" + App.esc(T("كتابًا في فهرسك", "books in your index")) + "</span></div>" +
            '<div class="dash-stat"><b>' + specs + "</b><span>" + App.esc(T("تخصصًا", "specialties")) + "</span></div>" +
          "</div>" +

          '<section class="block"><div class="block-head"><h2>' + App.esc(T("مجلداتنا", "Our volumes")) + "</h2>" +
            '<span class="count">' + vols.length + "</span></div>" +
            '<p class="block-intro">' + App.esc(T("كل مجلد كائن مستقل: عنوان، ورقم مجلد، وعدد صفحات، وتغطية، والموضوعات التي يغذّيها. هذه هي الكتب التي يجوز استضافتها وتنزيلها لأنها من كتابتنا.",
              "Each volume is its own object: title, volume number, page count, coverage, and the topics it feeds. These are the books that may be hosted and downloaded, because we write them.")) + "</p>" +
            '<div class="vol-grid">' + vols.map(function (v) {
              return '<div class="vol-card"><div class="top"><div>' +
                '<span class="series">' + App.esc(App.L(v.series)) + (v.n ? " · " + App.esc(T("المجلد " + v.n, "Volume " + v.n)) : "") + "</span>" +
                "<h3><a href=\"volume.html?id=" + v.id + '">' + App.esc(App.L(v.title)) + "</a></h3></div>" +
                (v.chapterCount ? '<span class="chip outline">' + v.chapterCount + " " + App.esc(T("فصلًا", "ch.")) + "</span>" : "") +
                "</div>" +
                "<p>" + App.esc(App.L(v.summary)) + "</p>" +
                '<div class="vol-meta"><span><b>' + v.pages + "</b> " + App.esc(T("صفحة", "pages")) + "</span>" +
                  "<span>" + App.esc(T("الفصول", "Chapters")) + ": <b>" + (v.chapters.length || "—") + "</b></span>" +
                  "<span>" + App.esc(v.track ? App.L(App.track(v.track).title) : T("كل المسارات", "all tracks")) + "</span></div>" +
                '<div style="display:flex;gap:8px;align-items:center;margin-top:4px">' +
                  '<a class="btn ghost" style="font-size:13px;padding:6px 12px" href="volume.html?id=' + v.id + '">' + App.esc(T("صفحة المجلد", "Volume page")) + "</a>" +
                  (v.file
                    ? '<a class="file-btn" href="' + App.esc(v.file) + '" download>' + App.esc(T("تنزيل", "Download")) + "</a>"
                    : '<span class="file-btn off">' + App.esc(T("الملف غير مرفوع بعد", "file not uploaded yet")) + "</span>") +
                "</div></div>";
            }).join("") + "</div></section>" +

          '<section class="block"><div class="block-head"><h2>' + App.esc(T("فهرس مكتبتك", "Your library index")) + "</h2>" +
            '<span class="count">' + shelf + "</span></div>" +
            '<div class="panel sand"><h3>' + App.esc(T("فهرس لا مكتبة تنزيل", "An index, not a download shelf")) + "</h3>" +
              "<p style=\"font-size:14.5px\">" + App.esc(T("كل ملف في مكتبتك له صف هنا: العنوان، والتخصص، وعدد الصفحات، والرف الذي يقف عليه. الملفات نفسها ليست على الموقع ولا يوجد رابط لأي نسخة منها، لأن كثيرًا منها نسخ ممسوحة من ناشرين تحمل حقوق طبع.",
                "Every file in your library has a row here: title, specialty, page count, and the shelf it stands on. The files themselves are not on the site and there is no link to any copy, because many are publisher scans carrying all rights reserved.")) + "</p>" +
              '<a class="btn" href="shelf.html">' + App.esc(T("افتح الفهرس", "Open the index")) + "</a></div>" +
          "</section>" +
        "</div>";
    }
  };

  /* ============================================================= volume */
  Pages.volume = {
    render: function () {
      var v = App.volume(App.qs("id"));
      if (!v) {
        return '<div class="page-head"><div class="wrap"><h1>404</h1><p class="lede"><a href="library.html">' +
          App.esc(T("المكتبة", "Library")) + "</a></p></div></div>";
      }
      var tr = v.track ? App.track(v.track) : null;
      var topics = (v.topics || []).map(App.topic).filter(Boolean);
      var meta = [
        [T("السلسلة", "Series"), App.L(v.series)],
        [T("رقم المجلد", "Volume number"), v.n ? String(v.n) + (v.of ? " / " + v.of : "") : T("مجلد جامع", "collected")],
        [T("الصفحات", "Pages"), String(v.pages)],
        [T("الفصول", "Chapters"), v.chapterCount ? String(v.chapterCount) : T("غير معروف", "unknown")],
        [T("المسار", "Track"), tr ? App.L(tr.title) : T("كل المسارات", "all tracks")],
        [T("الحالة", "Status"), v.file ? T("جاهز", "ready") : T("قيد الكتابة", "in progress")]
      ];

      return '<div class="wrap"><nav class="crumbs"><a href="index.html">' + App.esc(App.t("crumbs_home")) + "</a>" +
        '<span class="sep">/</span><a href="library.html">' + App.esc(T("المكتبة", "Library")) + "</a>" +
        '<span class="sep">/</span><span class="here">' + App.esc(App.L(v.title)) + "</span></nav></div>" +
        '<div class="wrap" style="max-width:860px;padding-bottom:70px">' +
          '<div class="page-head" style="border-bottom:0;padding-bottom:6px">' +
            '<span class="chip outline" style="margin-bottom:10px">' + App.esc(App.L(v.series)) + "</span>" +
            "<h1>" + App.esc(App.L(v.title)) + "</h1>" +
            '<p class="lede" style="font-family:var(--sans);font-size:14px;color:var(--ink-3)">' +
              App.esc(T("مجلد من كتابتنا. يجوز استضافته وتنزيله.", "A volume we write. It may be hosted and downloaded.")) + "</p></div>" +
          '<dl class="meta-grid">' + meta.map(function (m) {
            return "<div><dt>" + App.esc(m[0]) + "</dt><dd>" + App.esc(m[1]) + "</dd></div>";
          }).join("") + "</dl>" +

          '<h2 style="font-size:17px;margin:28px 0 8px">' + App.esc(T("ماذا يغطي", "What it covers")) + "</h2>" +
          '<p style="color:var(--ink-2);font-size:16px;line-height:1.85">' + App.esc(App.L(v.summary)) + "</p>" +

          '<h2 style="font-size:17px;margin:28px 0 8px">' + App.esc(T("الفصول", "Chapters")) + "</h2>" +
          (v.chapters && v.chapters.length
            ? '<div class="chapters">' + v.chapters.map(function (c, i) {
                return "<div>" + (i + 1) + ". " + App.esc(typeof c === "string" ? c : App.L(c)) + "</div>";
              }).join("") + "</div>"
            : '<div class="chapters"><div class="empty">' + App.esc(T("لم تُفهرس الفصول بعد. تُنقل أسماؤها من فهرس الكتاب نفسه عند وصول ملف المجلد، ولا تُخمَّن.",
                "The chapter list is not indexed yet. Titles are transcribed from the book's own contents page when the volume file arrives, and are never guessed.")) + "</div></div>") +

          '<h2 style="font-size:17px;margin:28px 0 8px">' + App.esc(T("الموضوعات التي يغذّيها", "Topics it feeds")) + "</h2>" +
          (topics.length
            ? '<div class="tag-row">' + topics.map(function (t) {
                return '<a class="chip outline" style="border:1px solid var(--line);padding:5px 11px" href="topic.html?topic=' + t.id + '">' +
                  App.esc(App.L(t.title)) + "</a>";
              }).join("") + "</div>"
            : '<p style="color:var(--ink-3);font-size:14.5px">' + App.esc(T("يُبنى الربط بالموضوعات من قائمة الفصول، بعد فهرستها.",
                "Topic links are built from the chapter list, once it is indexed.")) + "</p>") +

          '<div style="margin-top:32px;padding:20px;border:1px solid var(--line);border-radius:10px;background:var(--paper-2);display:flex;gap:16px;align-items:center;justify-content:space-between;flex-wrap:wrap">' +
            "<div><b>" + App.esc(T("الملف", "The file")) + "</b>" +
              '<p style="margin:4px 0 0;font-size:13.5px;color:var(--ink-3)">' +
                App.esc(v.file ? T("متاح للتنزيل.", "Available to download.") : T("يُرفع مع بقية ملفات المنصة عند النشر.", "Uploaded with the rest of the platform at publish time.")) + "</p></div>" +
            (v.file ? '<a class="file-btn" href="' + App.esc(v.file) + '" download>' + App.esc(T("تنزيل", "Download")) + "</a>"
              : '<span class="file-btn off">' + App.esc(T("غير مرفوع بعد", "not uploaded yet")) + "</span>") +
          "</div>" +
        "</div>";
    }
  };

  /* ============================================================== shelf */
  Pages.shelf = {
    render: function () {
      var rows = window.SHELF || [];
      var specs = App.shelfSpecs();
      var cur = App.qs("spec");
      var withPages = rows.filter(function (r) { return r.p !== null; }).length;

      return '<div class="page-head"><div class="wrap">' +
        "<h1>" + App.esc(T("فهرس مكتبتك الهندسية", "Your engineering library index")) + "</h1>" +
        '<p class="lede">' + App.esc(T(rows.length + " ملفًا على " + specs.length + " تخصصًا. الفهرس يعرض ما في المكتبة وأين يقف على الرف، ولا يستضيف أي ملف ولا يشير إلى نسخة منه.",
          rows.length + " files across " + specs.length + " specialties. The index shows what the library holds and where it stands on the shelf; it hosts no file and points at no copy.")) + "</p></div></div>" +
        '<div class="wrap" style="padding-bottom:70px;max-width:1040px">' +
          '<div class="notice"><b>' + App.esc(T("لا ملفات هنا.", "No files here.")) + "</b> " +
            App.esc(T("هذه كتبك في مكتبتك الشخصية، وكثير منها نسخ ممسوحة من ناشرين تحمل ISBN وحقوق طبع. الموقع لا ينشرها ولا يربط بها. الفهرس بيانات فقط: عنوان وتخصص وصفحات ورف.",
              "These are your books in your personal library, and many are publisher scans carrying ISBN and all rights reserved. The site neither publishes them nor links to them. The index is metadata only: title, specialty, pages, shelf.")) + "</div>" +

          '<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin:22px 0 14px">' +
            '<input id="shelfQ" type="search" placeholder="' + App.esc(T("ابحث بعنوان الكتاب", "Search by title")) + '" ' +
              'style="flex:1;min-width:240px;padding:11px 14px;border:1px solid var(--line-2);border-radius:8px;font-family:inherit;font-size:15px;background:#fff">' +
            '<span id="shelfCount" style="font-size:13px;color:var(--ink-3);font-variant-numeric:tabular-nums"></span>' +
          "</div>" +

          '<div class="bank-tools" id="shelfSpecs">' +
            '<button class="filter on" data-spec="">' + App.esc(T("كل التخصصات", "All specialties")) + "</button>" +
            specs.map(function (s) {
              return '<button class="filter" data-spec="' + App.esc(s.name) + '">' + App.esc(s.name) + " · " + s.n + "</button>";
            }).join("") + "</div>" +

          '<div id="shelfList" style="margin-top:6px">' + rows.map(function (r) {
            return '<div class="shelf-row" data-spec="' + App.esc(r.sp) + '" data-title="' + App.esc(r.t.toLowerCase()) + '">' +
              '<div class="sh-top"><span class="sh-n">' + r.i + "</span>" +
                "<div><h3>" + App.esc(r.t) + "</h3>" +
                '<div class="sh-meta">' +
                  '<span class="tag">' + App.esc(r.sp) + "</span>" +
                  "<span>" + App.esc(r.ty) + "</span>" +
                  (r.au ? "<span>" + App.esc(r.au) + "</span>" : "") +
                  "<span>" + (r.p !== null ? App.fmt(r.p) + " " + App.esc(T("صفحة", "pages")) : App.esc(T("الصفحات: غير معروف", "pages: unknown"))) + "</span>" +
                  (r.mb !== null ? "<span>" + r.mb + " MB</span>" : "") +
                  "<span>" + App.esc(T("الرف", "Shelf")) + ": " + App.esc((r.sh ? r.sh + " · " : "") + r.sn) + "</span>" +
                "</div></div></div>" +
              '<div class="sh-note">' + App.esc(r.note) + " · " + App.esc(T("في مكتبتك الشخصية، غير متاح للتنزيل من المنصة.",
                "In your personal library, not downloadable from the platform.")) + "</div></div>";
          }).join("") + "</div>" +
          '<p id="shelfEmpty" style="display:none;color:var(--ink-3);font-size:14.5px;padding:24px 0">' +
            App.esc(T("لا نتيجة بهذا العنوان.", "No title matches that search.")) + "</p>" +
        "</div>";
    },
    after: function () {
      var q = document.getElementById("shelfQ");
      var list = document.getElementById("shelfList");
      var countEl = document.getElementById("shelfCount");
      var empty = document.getElementById("shelfEmpty");
      var tools = document.getElementById("shelfSpecs");
      if (!q || !list) return;
      var spec = App.qs("spec") || "";
      var rows = Array.prototype.slice.call(list.querySelectorAll(".shelf-row"));

      function apply() {
        var term = (q.value || "").trim().toLowerCase();
        var shown = 0;
        rows.forEach(function (r) {
          var okSpec = !spec || r.getAttribute("data-spec") === spec;
          var okTerm = !term || r.getAttribute("data-title").indexOf(term) !== -1;
          var on = okSpec && okTerm;
          r.style.display = on ? "" : "none";
          if (on) shown++;
        });
        countEl.textContent = App.ltr(shown + " / " + rows.length);
        empty.style.display = shown ? "none" : "block";
      }
      q.addEventListener("input", apply);
      if (tools) {
        Array.prototype.forEach.call(tools.querySelectorAll(".filter"), function (b) {
          if (b.getAttribute("data-spec") === spec) {
            Array.prototype.forEach.call(tools.querySelectorAll(".filter"), function (x) { x.classList.remove("on"); });
            b.classList.add("on");
          }
          b.addEventListener("click", function () {
            Array.prototype.forEach.call(tools.querySelectorAll(".filter"), function (x) { x.classList.remove("on"); });
            b.classList.add("on");
            spec = b.getAttribute("data-spec");
            apply();
          });
        });
      }
      apply();
    }
  };
})();
