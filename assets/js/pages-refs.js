/* ==========================================================================
   Reference library and search.
   ========================================================================== */
(function () {
  "use strict";
  var App = window.App;
  var Pages = (window.Pages = window.Pages || {});

  function refCardFull(r) {
    var topics = App.topicsCiting(r.id).length;
    return '<div class="ref-card"><div>' +
      '<h3><a href="reference.html?id=' + r.id + '">' + App.esc(App.L(r.title)) + "</a></h3>" +
      '<div class="by">' + App.esc(App.L(r.author)) + " · " + App.esc(r.year) + " · " + App.esc(App.L(r.publisher)) + "</div>" +
      "</div><div style=\"display:flex;gap:12px;align-items:center\">" +
      (topics ? '<span class="by" style="font-size:12.5px">' + topics + " " + App.esc(App.lang === "ar" ? "موضوع" : "topics") + "</span>" : "") +
      '<span class="kind">' + App.esc(App.L(r.type)) + "</span></div></div>";
  }

  Pages.references = {
    render: function () {
      return '<div class="page-head"><div class="wrap">' +
        "<h1>" + App.esc(App.t("refs_all_title")) + "</h1>" +
        '<p class="lede">' + App.esc(App.t("refs_all_sub")) + "</p></div></div>" +
        '<section class="section"><div class="wrap" style="max-width:900px">' +
          '<div class="notice"><b>' + App.esc(App.lang === "ar" ? "لا ملفات كتب هنا." : "No book files here.") + "</b> " +
            App.esc(App.t("refs_notice")) + "</div>" +
          '<div class="ref-list">' + window.REFS.map(refCardFull).join("") + "</div>" +
        "</div></section>";
    }
  };

  Pages.reference = {
    render: function () {
      var id = App.qs("id");
      var r = App.ref(id);
      if (!r) {
        return '<div class="page-head"><div class="wrap"><h1>404</h1><p class="lede"><a href="references.html">' +
          App.esc(App.t("refs_back")) + "</a></p></div></div>";
      }
      var topics = App.topicsCiting(r.id);
      var meta = [
        [App.t("refs_author"), App.L(r.author)],
        [App.t("refs_year"), r.year],
        [App.t("refs_publisher"), App.L(r.publisher)],
        [App.t("refs_type"), App.L(r.type)]
      ];
      return '<div class="wrap"><nav class="crumbs"><a href="index.html">' + App.esc(App.t("crumbs_home")) + "</a>" +
        '<span class="sep">/</span><a href="references.html">' + App.esc(App.t("refs_back")) + "</a>" +
        '<span class="sep">/</span><span class="here">' + App.esc(App.L(r.title)) + "</span></nav></div>" +
        '<div class="ref-page"><div class="wrap" style="max-width:860px;padding-bottom:70px">' +
          '<div class="page-head" style="border-bottom:0;padding-bottom:6px">' +
            '<span class="chip outline" style="margin-bottom:10px">' + App.esc(App.L(r.type)) + "</span>" +
            "<h1>" + App.esc(App.L(r.title)) + "</h1>" +
            '<p class="lede" style="font-family:var(--sans);font-size:14px;color:var(--ink-3);direction:ltr;text-align:start">' +
              App.esc(r.origTitle) + "</p></div>" +
          '<dl class="meta-grid">' + meta.map(function (m) {
            return "<div><dt>" + App.esc(m[0]) + "</dt><dd>" + App.esc(m[1]) + "</dd></div>";
          }).join("") + "</dl>" +
          '<h2 style="font-size:17px;margin:26px 0 8px">' + App.esc(App.lang === "ar" ? "ماذا يغطي" : "What it covers") + "</h2>" +
          '<p style="color:var(--ink-2);font-size:16px;line-height:1.85">' + App.esc(App.L(r.covers)) + "</p>" +
          '<h2 style="font-size:17px;margin:26px 0 10px">' + App.esc(App.t("refs_get")) + "</h2>" +
          '<ul class="get-links">' + r.links.map(function (l) {
            return '<li><a href="' + App.esc(l.url) + '" target="_blank" rel="noopener noreferrer">' +
              "<span>" + App.esc(App.L(l.label)) + (l.free ? ' <span class="chip built" style="font-size:10.5px;padding:0 6px">' +
                App.esc(App.lang === "ar" ? "مجاني" : "free") + "</span>" : "") + "</span>" +
              '<span class="host">' + App.esc(l.host) + " ↗</span></a></li>";
          }).join("") + "</ul>" +
          '<div class="notice"><b>' + App.esc(App.t("refs_rights")) + ":</b> " + App.esc(App.L(r.rightsNote)) + "</div>" +
          '<h2 style="font-size:17px;margin:26px 0 10px">' + App.esc(App.t("refs_topics")) + "</h2>" +
          (topics.length
            ? '<div class="tag-row">' + topics.map(function (t) {
                return '<a class="chip outline" style="border:1px solid var(--line);padding:5px 11px;font-weight:500" href="topic.html?topic=' + t.id + '">' +
                  App.esc(App.L(t.title)) + "</a>";
              }).join("") + "</div>"
            : '<p style="color:var(--ink-3);font-size:14px">' + App.esc(App.t("refs_none")) + "</p>") +
          '<p style="margin-top:34px"><a href="references.html">← ' + App.esc(App.t("refs_back")) + "</a></p>" +
        "</div></div>";
    }
  };

  /* ------------------------------------------------------------- search */
  function norm(s) {
    return String(s || "")
      .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .replace(/ة/g, "ه")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  var INDEX = null;
  function buildIndex() {
    if (INDEX) return INDEX;
    var docs = [];
    function add(type, title, text, href, where) {
      var body = text || "";
      docs.push({ type: type, title: title, text: body, href: href, where: where || "", n: norm(title + " " + body) });
    }
    window.TRACKS.forEach(function (tr) {
      add("track", App.L(tr.title), App.L(tr.desc) + " " + App.L(tr.short), "track.html?track=" + tr.id, "");
    });
    window.TOPICS.forEach(function (t) {
      add("topic", App.L(t.title), App.L(t.summary) + " " + (t.outline || []).map(App.L).join(" "),
        "topic.html?topic=" + t.id, App.L(App.track(t.track).title));
    });
    var IDX = window.SEARCH_INDEX;
    if (IDX && IDX.length) {
      IDX.forEach(function (row) {
        var topic = App.topic(row.id);
        if (!topic) return;
        var trk = App.track(row.track);
        add("lesson", row.t, row.txt, "topic.html?topic=" + row.id, trk ? App.L(trk.title) : "");
      });
      return;
    }
    var CONTENT = window.TOPIC_CONTENT || {};
    Object.keys(CONTENT).forEach(function (tid) {
      var topic = App.topic(tid);
      if (!topic) return;
      var where = App.L(topic.title);
      var href = "topic.html?topic=" + tid;
      (CONTENT[tid].levels || []).forEach(function (lv) {
        var cur = { h: lv.goal ? App.L(lv.goal) : App.lang === "ar" ? "مقدمة" : "Introduction", txt: "" };
        var lesson = lv.lesson || {};
        if (lesson.intro) cur.txt = App.L(lesson.intro);
        function flush() {
          if (cur.txt.trim()) add("lesson", cur.h, cur.txt, href + "&level=" + lv.n, where);
        }
        (lesson.blocks || []).forEach(function (b) {
          if (b.t === "h" || b.t === "h3") { flush(); cur = { h: App.L(b), txt: "" }; return; }
          if (b.t === "ul" || b.t === "ol") { cur.txt += " " + b.items.map(App.L).join(" "); return; }
          if (b.t === "table") { cur.txt += " " + b.rows.map(function (r) { return r.map(App.L).join(" "); }).join(" "); return; }
          if (b.t === "formula") { cur.txt += " " + b.lines.join(" "); return; }
          if (b.t === "figure") return;
          cur.txt += " " + (b.ar || b.en || "");
        });
        flush();
        var qs = []
          .concat(lv.quiz || [])
          .concat((lv.exam && lv.exam.questions) || [])
          .concat(lv.interview || []);
        qs.forEach(function (q) {
          add("question", App.L(q.q), (q.options ? q.options.map(App.L).join(" ") : "") + " " + App.L(q.explain || q.a || q.hint),
            href + "&level=" + lv.n, where);
        });
      });
      (CONTENT[tid].bank || []).forEach(function (q) {
        add("question", App.L(q.q), App.L(q.a), href, where);
      });
    });
    (window.VOLUMES || []).forEach(function (v) {
      add("ref", App.L(v.title), App.L(v.summary) + " " + App.L(v.series), "volume.html?id=" + v.id, App.L(v.series));
    });
    (window.SHELF || []).forEach(function (b) {
      add("shelf", b.t, b.sp + " " + b.ty + " " + (b.au || ""), "shelf.html?spec=" + encodeURIComponent(b.sp), App.lang === "ar" ? "مكتبتك" : "your library");
    });
    window.REFS.forEach(function (r) {
      add("ref", App.L(r.title), App.L(r.covers) + " " + App.L(r.author), "reference.html?id=" + r.id, App.L(r.type));
    });
    INDEX = docs;
    return INDEX;
  }

  function snippet(text, terms) {
    var n = norm(text);
    var pos = -1;
    for (var i = 0; i < terms.length; i++) {
      var p = n.indexOf(terms[i]);
      if (p !== -1 && (pos === -1 || p < pos)) pos = p;
    }
    if (pos === -1) return App.esc(text.slice(0, 170)) + (text.length > 170 ? "…" : "");
    var start = Math.max(0, pos - 60), end = Math.min(text.length, pos + 130);
    var raw = (start > 0 ? "…" : "") + text.slice(start, end) + (end < text.length ? "…" : "");
    var out = App.esc(raw);
    terms.forEach(function (tm) {
      if (tm.length < 2) return;
      var re = new RegExp("(" + tm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi");
      out = out.replace(re, "<mark>$1</mark>");
    });
    return out;
  }

  var TYPE_LABEL = {
    track: { ar: "مسار", en: "Track" },
    topic: { ar: "موضوع", en: "Topic" },
    lesson: { ar: "داخل الدرس", en: "Inside the lesson" },
    question: { ar: "سؤال", en: "Question" },
    ref: { ar: "مرجع", en: "Reference" },
    shelf: { ar: "من مكتبتك", en: "From your library" }
  };

  function search(q) {
    var terms = norm(q).split(" ").filter(function (t) { return t.length > 1; });
    if (!terms.length) return [];
    var docs = buildIndex();
    var out = [];
    docs.forEach(function (d) {
      var score = 0;
      var titleN = norm(d.title);
      terms.forEach(function (tm) {
        if (titleN.indexOf(tm) !== -1) score += 6;
        var c = d.n.split(tm).length - 1;
        if (c) score += Math.min(c, 6);
      });
      var all = terms.every(function (tm) { return d.n.indexOf(tm) !== -1; });
      if (all && score > 0) out.push({ d: d, score: score });
    });
    out.sort(function (a, b) { return b.score - a.score; });
    return out.slice(0, 40);
  }

  Pages.search = {
    render: function () {
      var q = App.qs("q");
      return '<div class="page-head"><div class="wrap">' +
        "<h1>" + App.esc(App.t("search_title")) + "</h1>" +
        '<p class="lede">' + App.esc(App.t("search_sub")) + "</p>" +
        '<div class="search-box" style="max-width:640px">' +
          '<input id="q" type="search" placeholder="' + App.esc(App.t("search_ph")) + '" value="' + App.esc(q) + '" autocomplete="off" aria-label="' + App.esc(App.t("search_title")) + '">' +
        "</div>" +
        '<p style="font-size:12.5px;color:var(--ink-3);margin:0">' + App.esc(App.t("search_hint")) + "</p>" +
        "</div></div>" +
        '<div class="wrap"><div id="out" class="results"></div></div>';
    },
    after: function () {
      var input = document.getElementById("q");
      var out = document.getElementById("out");
      function paint() {
        var q = input.value.trim();
        if (q.length < 2) { out.innerHTML = '<div class="empty">' + App.esc(App.t("search_hint")) + "</div>"; return; }
        var res = search(q);
        var terms = norm(q).split(" ").filter(Boolean);
        if (!res.length) { out.innerHTML = '<div class="empty">' + App.esc(App.t("search_none")) + "</div>"; return; }
        out.innerHTML = '<p style="font-size:13px;color:var(--ink-3);margin:0 0 6px">' + res.length + " " + App.esc(App.t("search_n")) + "</p>" +
          res.map(function (r) {
            return '<div class="res"><div class="rt">' + App.esc(App.L(TYPE_LABEL[r.d.type])) +
              (r.d.where ? " · " + App.esc(r.d.where) : "") + "</div>" +
              '<h3><a href="' + r.d.href + '">' + App.esc(r.d.title) + "</a></h3>" +
              "<p>" + snippet(r.d.text, terms) + "</p></div>";
          }).join("");
      }
      var timer;
      input.addEventListener("input", function () {
        clearTimeout(timer);
        timer = setTimeout(paint, 120);
      });
      paint();
      if (!App.qs("q")) input.focus();
    }
  };
})();
