/* ==========================================================================
   Achievements, local mode: XP, the six-level spine as a ladder, badges and
   the streak calendar. No leaderboard, because there are no accounts to rank:
   the page says that instead of drawing an empty table.
   ========================================================================== */
(function () {
  "use strict";

  var App = window.App;
  var Pages = (window.Pages = window.Pages || {});

  function T(ar, en) { return App.lang === "en" ? en : ar; }
  function esc(s) { return App.esc(s); }
  function ltr(v) { return '<span class="lm-num">' + esc(v) + "</span>"; }
  /* A date a reader cannot misread: "٣ ديسمبر ٢٠٢٦", not "3/12/26", which is
     12 March to half the world. */
  var MONTHS_AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  var MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function arDigits(v) {
    return String(v).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; });
  }
  function dateShort(ms) {
    if (!ms) return "—";
    var d = new Date(ms);
    if (App.lang === "en") return d.getDate() + " " + MONTHS_EN[d.getMonth()] + " " + d.getFullYear();
    return arDigits(d.getDate()) + " " + MONTHS_AR[d.getMonth()] + " " + arDigits(d.getFullYear());
  }
  function levelName(lv) { return !lv ? "" : (App.lang === "en" ? lv.en : lv.ar); }
  function levelSub(lv) { return (!lv || !lv.sub) ? "" : (App.lang === "en" ? (lv.sub.en || "") : (lv.sub.ar || "")); }

  /* --------------------------------------------------------------- the XP */
  function heroBlock(xp, info) {
    var p = info.span ? Math.min(100, Math.round((info.into / info.span) * 100)) : 100;
    return '<div class="xp-hero">' +
      "<div>" +
        '<div class="xp-total"><b>' + ltr(App.fmt(xp.total)) + "</b><span>" + esc(T("XP", "XP")) + "</span></div>" +
        '<p class="lm-note" style="margin-top:6px">' + esc(T("نقاط من إنجازات مسجّلة لا من زيارات: كل بند في الجدول أدناه مأخوذ من سجل موجود.",
          "Points from recorded achievements, not from visits: every line in the table below comes from a record that exists.")) + "</p>" +
        '<div class="prog-row" style="margin-top:12px">' + App.bar(p) +
          "<span>" + (info.next ? ltr(info.into + " / " + info.span) : esc(T("أعلى مستوى", "top level"))) + "</span></div>" +
        '<p class="xp-to">' + (info.next
          ? esc(T("باقٍ " + App.fmt(info.toNext) + " XP للمستوى " + info.next.id + " · " + levelName(info.next),
                 App.fmt(info.toNext) + " XP to level " + info.next.id + " · " + levelName(info.next)))
          : esc(T("أنت في آخر مستوى في هيكل المنصة.", "You are at the last level of the platform's spine."))) + "</p>" +
      "</div>" +
      '<div class="xp-lvl">' +
        '<span class="n">' + esc(T("مستواك", "YOUR LEVEL")) + "</span>" +
        "<h3>" + esc(info.level ? info.level.id + " · " + levelName(info.level) : "—") + "</h3>" +
        "<p>" + esc(levelSub(info.level)) + "</p>" +
        (info.covered
          ? '<p style="margin-top:8px">' + esc(T("فصول هذا المستوى التي أكملتها", "chapters of this level finished")) +
            ": " + ltr(info.finished + " / " + info.covered) + "</p>"
          : '<p style="margin-top:8px">' + esc(T("هذا المستوى مكانه محفوظ، ولم تُبنَ فصوله بعد.", "This level is a kept shelf; its chapters are not built yet.")) + "</p>") +
      "</div></div>";
  }

  function breakBlock(xp) {
    var rows = xp.parts.map(function (p) {
      return "<tr><td>" + esc(p.label) + "</td><td>" + ltr(p.count + " × " + p.each) + "</td><td>" + ltr(App.fmt(p.total)) + "</td></tr>";
    }).join("");
    return '<div class="panel"><h3>' + esc(T("كيف تُحسب النقاط", "How the points are computed")) + "</h3>" +
      '<table class="xp-break"><tbody>' + rows +
      "<tr><td><b>" + esc(T("المجموع", "Total")) + "</b></td><td></td><td><b>" + ltr(App.fmt(xp.total)) + "</b></td></tr>" +
      "</tbody></table>" +
      '<p class="lm-note">' + esc(T("تُمنح مرة واحدة لكل إنجاز: إعادة الاختبار لا تكرّر نقاطه، وإكمال الدرس نفسه مرتين يُحسب مرة.",
        "Each achievement is paid once: retaking a test does not repeat its points, and finishing the same lesson twice counts once.")) + "</p></div>";
  }

  function ladderBlock(info) {
    var six = window.LEVELS6 || [];
    var D = window.RafidData;
    var lessons = D.lessons();
    var cards = six.map(function (lv, i) {
      var need = D.LADDER[i];
      var state = i < info.index ? "reached" : (i === info.index ? "now" : "");
      if (lv.status === "empty") state += " shelf";
      var covered = 0, finished = 0;
      if (lv.domains && lv.domains.length) {
        D.builtTopics().forEach(function (t) {
          if (lv.domains.indexOf(t.track) === -1) return;
          covered++;
          if (lessons.done[t.id] !== undefined) finished++;
        });
      }
      return '<article class="xp-lv ' + state + '">' +
        (i === info.index ? '<span class="flag">' + esc(T("هنا", "here")) + "</span>" : "") +
        '<span class="id">' + esc(lv.id) + "</span>" +
        "<h4>" + esc(levelName(lv)) + "</h4>" +
        "<p>" + esc(levelSub(lv)) + "</p>" +
        '<div class="need">' + esc(T("من", "from")) + " " + ltr(App.fmt(need)) + " XP" +
          (covered ? " · " + esc(T("أكملت", "finished")) + " " + ltr(finished + " / " + covered) : "") + "</div>" +
        "</article>";
    }).join("");
    return '<section class="block"><div class="block-head"><h2>' + esc(T("المستويات الستة", "The six levels")) + "</h2>" +
      '<span class="count">' + esc(T("هيكل المنصة", "the spine")) + "</span></div>" +
      '<p class="block-intro">' + esc(T("المستوى هنا هو المستوى نفسه في هيكل المنصة: ٠١ التأسيسي إلى ٠٦ البحث المتقدم. XP يحدد أين تقف عليه، والعدد بجانب كل مستوى يقول كم فصلًا من فصوله أكملت، حتى لا يكون الشعار زينة.",
        "The level here is the platform's own spine: 01 Foundation through 06 Advanced Research. XP decides where you stand on it, and the count beside each level says how many of its chapters you finished, so the badge is not decoration.")) + "</p>" +
      '<div class="xp-levels">' + cards + "</div></section>";
  }

  /* ------------------------------------------------------- chapter badges
     One badge per chapter whose three levels are all passed: 1 تفهم, 2 تحسب,
     3 تقرر. The state comes from the progress record the level checks write, so
     a badge cannot be earned by opening a page. Only chapters the student has
     started are listed: the catalogue is 158 chapters, and a wall of empty cards
     is not an achievement page. */
  function chapterBlock() {
    var D = window.RafidData;
    var all = D.builtTopics().map(function (t) {
      var dots = [1, 2, 3].map(function (n) {
        var r = App.levelRec(t.id, n);
        return !!(r && r.passed);
      });
      var done = dots.filter(Boolean).length;
      var dates = [1, 2, 3].map(function (n) { return App.levelRec(t.id, n).at; }).filter(Boolean).sort();
      return { id: t.id, title: D.topicTitle(t.id), track: D.trackTitle(t.track), dots: dots, done: done, full: done === 3, at: dates.length ? dates[dates.length - 1] : null };
    });
    var rows = all.filter(function (r) { return r.done > 0; });
    var rest = all.length - rows.length;
    rows.sort(function (a, b) {
      if (a.full !== b.full) return a.full ? -1 : 1;
      if (a.done !== b.done) return b.done - a.done;
      return a.title.localeCompare(b.title, "ar");
    });
    var earned = rows.filter(function (r) { return r.full; }).length;
    var LABELS = [T("تفهم", "understand"), T("تحسب", "compute"), T("تقرر", "decide")];
    var cards = rows.map(function (r) {
      return '<article class="chb ' + (r.full ? "on" : "") + '">' +
        '<span class="chb-mark" aria-hidden="true">' + (r.full ? "✓" : "◇") + "</span>" +
        "<div><h4>" + esc(r.title) + "</h4>" +
        '<p class="chb-track">' + esc(r.track) + "</p>" +
        '<span class="chb-dots">' + r.dots.map(function (d, i) {
          return '<span class="' + (d ? "d on" : "d") + '"><i aria-hidden="true">' + (d ? "✓" : "·") + "</i>" + esc(LABELS[i]) + "</span>";
        }).join("") + "</span>" +
        (r.full
          ? '<span class="chb-got">' + esc(T("شارة الفصل", "chapter badge")) + (r.at ? " · " + ltr(dateShort(Date.parse(r.at))) : "") + "</span>"
          : '<span class="chb-prog">' + ltr(r.done + " / 3") + " " + esc(T("مستويات", "levels")) + "</span>") +
        "</div></article>";
    }).join("");
    var body = rows.length
      ? '<div class="chb-grid">' + cards + "</div>"
      : '<p class="muted">' + esc(T("لسه ما بدأتش فصل. أول مستوى تخلصه بيظهر هنا كشارة، والفصل بيقفل لما تخلص مستوياته التلاتة.",
          "No chapter started yet. The first level you pass shows up here, and a chapter closes when its three levels are done.")) + "</p>";
    var tail = rest > 0
      ? '<p class="chb-rest">' + esc(T("باقي", "Remaining:")) + " " + ltr(rest) + " " + esc(T("فصل مكتوب لسه ما بدأتهوش.", "written chapters not started yet.")) +
        ' <a href="tracks.html">' + esc(T("اختار مسارك", "Pick your path")) + "</a></p>"
      : "";
    return '<section class="block"><div class="block-head"><h2>' + esc(T("شارات الفصول", "Chapter badges")) + "</h2>" +
      '<span class="count">' + ltr(earned + " / " + rows.length) + "</span></div>" +
      '<p class="block-intro">' + esc(T("شارة لكل فصل تخلص مستوياته التلاتة: تفهم، وتحسب، وتقرر. الحالة دي مأخوذة من سجل تقدمك، مش من زيارة الصفحة.",
        "One badge per chapter whose three levels are done: understand, compute, decide. The state comes from your progress record, not from visiting a page.")) + "</p>" +
      body + tail + "</section>";
  }

  function badgesBlock(badges) {
    var got = badges.filter(function (b) { return b.earned; }).length;
    var cards = badges.map(function (b) {
      return '<article class="bd ' + (b.earned ? "on" : "") + '">' +
        '<span class="ico" aria-hidden="true">' + (b.earned ? "✓" : "◇") + "</span>" +
        "<div><h4>" + esc(b.title) + "</h4><p>" + esc(b.desc) + "</p>" +
        (b.earned
          ? '<span class="got">' + esc(T("نُال في", "earned")) + " " + ltr(dateShort(b.at)) + "</span>"
          : (b.progress
              ? '<span class="prog">' + ltr(b.progress.n + " / " + b.progress.total) + "</span>"
              : '<span class="prog">' + esc(T("لم يُنل بعد", "not yet")) + "</span>")) +
        "</div></article>";
    }).join("");
    return '<section class="block"><div class="block-head"><h2>' + esc(T("الشارات", "Badges")) + "</h2>" +
      '<span class="count">' + ltr(got + " / " + badges.length) + "</span></div>" +
      '<p class="block-intro">' + esc(T("كل شارة حقيقة في سجلك: عدد دروس، أو اختبار مجتاز، أو سلسلة أيام. غير المكسوبة تعرض ما بقي عليها.",
        "Every badge is a fact in your record: a count of lessons, a passed test, a run of days. Locked ones show what remains.")) + "</p>" +
      '<div class="bd-grid">' + cards + "</div></section>";
  }

  /* ------------------------------------------------------------- calendar */
  var DOW = ["أحد", "اثن", "ثلا", "أرب", "خمي", "جمع", "سبت"];
  var DOW_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  var MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function dayKeyOf(d) {
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
  }

  function calendarBlock() {
    var D = window.RafidData;
    var src = D.sources();
    var byDay = src.time.byDay || {};
    var active = D.activityDays();

    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var end = new Date(today.getTime());
    var start = new Date(today.getTime() - 69 * 86400000);
    while (start.getDay() !== 0) start = new Date(start.getTime() - 86400000);

    var cols = [];
    var cur = new Date(start.getTime());
    while (cur <= end) {
      cols.push(new Date(cur.getTime()));
      cur = new Date(cur.getTime() + 7 * 86400000);
    }
    if (cols.length > 10) cols = cols.slice(cols.length - 10);

    var monthsRow = '<div class="cal-months"><span></span>' + cols.map(function (c, i) {
      var prev = i ? cols[i - 1].getMonth() : -1;
      return "<span>" + (c.getMonth() !== prev ? esc((App.lang === "en" ? MONTHS_EN : MONTHS)[c.getMonth()]) : "") + "</span>";
    }).join("") + "</div>";

    var rows = "";
    for (var wd = 0; wd < 7; wd++) {
      rows += '<span class="cal-dow">' + esc((App.lang === "en" ? DOW_EN : DOW)[wd]) + "</span>";
      for (var c = 0; c < cols.length; c++) {
        var d = new Date(cols[c].getTime() + wd * 86400000);
        var k = dayKeyOf(d);
        if (d > end) { rows += '<i class="cal-day future"></i>'; continue; }
        var sec = 0;
        var bucket = byDay[k] || {};
        Object.keys(bucket).forEach(function (x) { sec += bucket[x]; });
        var min = Math.round(sec / 60);
        var cls = min >= 45 ? "l3" : min >= 15 ? "l2" : (min > 0 || active[k] ? "l1" : "");
        var label = k + " · " + (min ? min + " " + T("دقيقة", "min") : T("نشاط بلا وقت مقيس", "activity, no time measured"));
        rows += '<i class="cal-day ' + cls + '" title="' + esc(label) + '"></i>';
      }
    }

    var st = D.streak();
    var totalDays = Object.keys(active).length;
    return '<section class="block"><div class="block-head"><h2>' + esc(T("تقويم السلسلة", "Streak calendar")) + "</h2>" +
      '<span class="count">' + ltr(st.current) + " " + esc(T("يومًا", "days")) + "</span></div>" +
      '<p class="block-intro">' + esc(T("عشرة أسابيع، بتوقيت جهازك. اليوم يُعدّ نشاطًا إذا أكملت درسًا أو قدّمت اختبارًا أو قرأت دقيقة على الأقل.",
        "Ten weeks, in your device's time. A day counts as active if you finished a lesson, took a test, or read for at least a minute.")) + "</p>" +
      '<div class="cal-wrap"><div class="cal-top">' +
        "<div><b>" + esc(T("السلسلة الحالية", "Current streak")) + ": " + ltr(st.current) + "</b> · " +
          esc(T("أطول سلسلة", "longest")) + ": " + ltr(st.longest) + " · " +
          esc(T("أيام النشاط", "active days")) + ": " + ltr(totalDays) + "</div>" +
        "<div>" + (st.today ? '<span class="chip built dot">' + esc(T("نشط اليوم", "active today")) + "</span>"
          : '<span class="chip outline">' + esc(T("لم تنشط اليوم بعد", "not active today yet")) + "</span>") + "</div>" +
      "</div>" + monthsRow +
      '<div class="cal-grid">' + rows + "</div>" +
      '<div class="cal-legend"><span><i style="background:var(--paper-3)"></i>' + esc(T("لا نشاط", "no activity")) + "</span>" +
        '<span><i style="background:#cfe0dc"></i>' + esc(T("أقل من ١٥ دقيقة", "under 15 min")) + "</span>" +
        '<span><i style="background:#8fbcb4"></i>' + esc(T("١٥ إلى ٤٥", "15 to 45")) + "</span>" +
        '<span><i style="background:var(--brand)"></i>' + esc(T("أكثر من ٤٥", "over 45")) + "</span></div>" +
      "</div></section>";
  }

  /* ------------------------------------------------------------------ page */
  Pages.achievements = {
    render: function () {
      var D = window.RafidData;
      var xp = D.xp();
      var info = D.levelInfo();
      var badges = D.badges();

      return '<div class="page-head"><div class="wrap">' +
        '<nav class="crumbs"><a href="index.html">' + esc(App.t("crumbs_home")) + '</a><span class="sep">/</span>' +
        '<a href="dashboard.html">' + esc(T("لوحة الطالب", "Student dashboard")) + '</a><span class="sep">/</span>' +
        '<span class="here">' + esc(T("الإنجازات", "Achievements")) + "</span></nav>" +
        '<div class="lm-head"><h1>' + esc(T("الإنجازات والمستويات", "Achievements and levels")) + "</h1>" +
          '<span class="lm-tag">' + esc(T("وضع محلي", "Local mode")) + "</span></div>" +
        '<p class="lede">' + esc(T("نقاطك ومستواك وشاراتك محسوبة من سجلك على هذا الجهاز، لا من حساب على خادم. لا لوحة صدارة هنا لأنها تحتاج حسابات، ونحن لا نملكها.",
          "Your points, level and badges are computed from your record on this device, not from an account on a server. There is no leaderboard here because that needs accounts, and we do not have them.")) + "</p>" +
        "</div></div>" +

        '<div class="wrap" style="padding-bottom:70px;max-width:1080px">' +
          heroBlock(xp, info) +
          '<div style="margin-top:18px">' + breakBlock(xp) + "</div>" +
          ladderBlock(info) +
          badgesBlock(badges) +
          chapterBlock() +
          calendarBlock() +
          '<div class="panel sand" style="margin-top:20px"><h3>' + esc(T("لماذا لا توجد لوحة صدارة", "Why there is no leaderboard")) + "</h3>" +
            "<p style=\"font-size:14.5px;color:var(--ink-2);margin:0\">" +
              esc(T("لوحة الصدارة تحتاج حسابًا لكل طالب وخادمًا يجمع النتائج، ولا شيء من ذلك مبني. الصفحة تعرض ما يملكه هذا الجهاز فقط: سجلك أنت. أي ترتيب يُرسم الآن سيكون ملفقًا.",
                "A leaderboard needs an account per student and a server that collects the results, and neither is built. This page shows what this device holds: your record. Any ranking drawn now would be fabricated.")) + "</p></div>" +
          '<p class="local-note" style="margin-top:16px">' +
            esc(T("المصادر: سجل الأحداث المحلي، وتقدم الفصول، وامتحانات المستويات، والمشغّل، ومحاولات الامتحانات. مسح بيانات الموقع يمسح النقاط معها.",
              "Sources: the local event log, chapter progress, level checks, the player and exam attempts. Clearing site data erases the points with them.")) + "</p>" +
        "</div>";
    }
  };
})();
