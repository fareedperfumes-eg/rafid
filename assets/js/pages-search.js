/* ==========================================================================
   صفحة البحث الموحّد — تحل مكان Pages.search القديمة في pages-refs.js
   (تُحمَّل بعدها، فتفوز عند أول رسم).
   الفهرس يُبنى مرة واحدة عند تحميل الصفحة، والبحث بعده يجمع قوائم معرّفات
   ويتقاطعها: لا يمرّ على كل وثيقة في كل ضغطة.
   ========================================================================== */
(function () {
  "use strict";

  var App = window.App;
  var Pages = (window.Pages = window.Pages || {});
  var S = window.RafidSearch;
  /* The index is 2 MB of JSON: it is fetched on the first sign that the learner
     wants to search, not with the page. Reading it through a function keeps the
     rest of the file working whether or not it has arrived yet. */
  var SERIES_MERGED = false;
  function mergeSeriesDocs() {
    if (SERIES_MERGED) return;
    var D = window.SEARCH_UNIFIED;
    if (!D || !D.docs || !window.SERIES_SEARCH_DOCS) return;
    window.SERIES_SEARCH_DOCS().forEach(function (d) { D.docs.push(d); });
    D.count = D.docs.length;
    if (D.types && !D.types.lesson) D.types.lesson = { ar: "درس", en: "Lesson" };
    SERIES_MERGED = true;
  }
  function data() {
    mergeSeriesDocs();
    return window.SEARCH_UNIFIED || { docs: [], types: {}, count: 0 };
  }
  /* The index is fetched lazily by the page loader; merge as soon as it lands. */
  if (typeof window.rafidEnsureSearchData === "function") {
    var _ensure = window.rafidEnsureSearchData;
    window.rafidEnsureSearchData = function (cb) {
      _ensure(function () { mergeSeriesDocs(); if (cb) cb(); });
    };
  }
  function hasData() { return !!window.SEARCH_UNIFIED; }

  var T = function (ar, en) { return App.lang === "ar" ? ar : en; };
  var esc = App.esc;

  var GLOSSARY = null;
  var INDEX = null;
  var BUILD_MS = 0;
  var state = { q: "", ty: "", shown: {}, lastTook: 0, lastTotal: 0 };
  var OPEN_PER_GROUP = 5;
  var MORE_PER_GROUP = 40;

  var GROUP_ORDER = ["lesson", "project", "library", "volume", "reference", "question", "track", "level"];

  function typeLabel(k) {
    var t = (data().types || {})[k];
    return t ? (t[App.lang] || t.ar) : k;
  }

  /* --------------------------------------------------------------- الفهرس */
  function ensureGlossary() {
    if (GLOSSARY) return GLOSSARY;
    GLOSSARY = S.buildGlossary(window.SEARCH_TERMS || []);
    return GLOSSARY;
  }

  function ensureIndex() {
    if (INDEX) return INDEX;
    var t0 = (window.performance && performance.now) ? performance.now() : Date.now();
    var D = data();
    INDEX = S.buildIndex(D.docs || [], { count: D.count, types: D.types, built: D.built });
    BUILD_MS = ((window.performance && performance.now) ? performance.now() : Date.now()) - t0;
    return INDEX;
  }

  /* لقطة قصيرة من نص الدرس: ملخّص الموضوع الأصلي، لا نص مطبَّع */
  var SUMMARY = {};
  (window.TOPICS || []).forEach(function (t) {
    SUMMARY[t.id] = (t.summary && (t.summary[App.lang] || t.summary.ar)) || "";
  });

  function snippetFor(doc) {
    if (doc.ty !== "lesson" && doc.ty !== "project") return "";
    var m = /[?&]topic=([^&]+)/.exec(doc.u);
    if (!m) return "";
    var s = SUMMARY[decodeURIComponent(m[1])] || "";
    return s.length > 150 ? s.slice(0, 150).replace(/\s+\S*$/, "") + "…" : s;
  }

  /* --------------------------------------------------------------- البحث */
  function run(q) {
    var ix = ensureIndex();
    var res = S.search(ix, q, { limit: 400, glossary: ensureGlossary() });
    /* a chapter with no prose stays out of search until it is written */
    res.hits = (res.hits || []).filter(function (h) { return !isDraftDoc(ix && ix.docs ? ix.docs[h.i] : null); });
    state.lastTook = res.took;
    state.lastTotal = res.total || 0;
    return res;
  }

  function group(hits) {
    var out = {}, order = [];
    hits.forEach(function (h) {
      var d = ix_doc(h.i);
      if (!d) return;
      if (state.ty && d.ty !== state.ty) return;
      if (!out[d.ty]) { out[d.ty] = { rows: [], best: 0 }; order.push(d.ty); }
      out[d.ty].rows.push({ d: d, s: h.s });
      if (h.s > out[d.ty].best) out[d.ty].best = h.s;
    });
    order.sort(function (a, b) {
      var d = out[b].best - out[a].best;
      if (d !== 0) return d;
      return GROUP_ORDER.indexOf(a) - GROUP_ORDER.indexOf(b);
    });
    return { map: out, order: order };
  }

  function ix_doc(i) { return INDEX ? INDEX.docs[i] : null; }

  /* a chapter with no prose is out of search until it is written */
  function isDraftDoc(d) {
    if (!d || !d.u) return false;
    var m = /topic\.html\?topic=([^&]+)/.exec(d.u);
    return !!(m && window.TOPIC_DRAFT && window.TOPIC_DRAFT[decodeURIComponent(m[1])]);
  }

  /* --------------------------------------------------------------- العرض */
  function row(d, terms) {
    var snip = snippetFor(d);
    return '<div class="topic-row sr-row">' +
      '<span class="mini-chip sr-chip">' + esc(typeLabel(d.ty)) + "</span>" +
      "<div>" +
        '<h3><a href="' + esc(d.u) + '">' + S.highlight(d.t, terms) + "</a></h3>" +
        (snip ? "<p>" + esc(snip) + "</p>" : "") +
        (d.c ? '<span class="sr-crumb">' + esc(d.c) + "</span>" : "") +
      "</div>" +
      "</div>";
  }

  function groupsHtml(res) {
    var g = group(res.hits), html = "", total = 0;
    g.order.forEach(function (ty) {
      total += g.map[ty].rows.length;
    });
    if (!total) return "";

    html += '<p class="sr-summary">' +
      T("<b>" + App.fmt(total) + "</b> نتيجة", "<b>" + App.fmt(total) + "</b> results") +
      (res.loose ? " · " + T("لا نتيجة تجمع كل الكلمات، هذه أقربها", "no result holds every word; these are the closest") : "") +
      ' <span class="sr-time">' + App.ltr(Math.round(res.took) + " ms") + "</span></p>";

    g.order.forEach(function (ty) {
      var rows = g.map[ty].rows;
      if (!rows.length) return;
      var open = state.shown[ty] ? MORE_PER_GROUP : OPEN_PER_GROUP;
      var slice = rows.slice(0, open);
      html += '<section class="sr-group">' +
        '<div class="block-head"><h2>' + esc(typeLabel(ty)) + "</h2>" +
          '<span class="count">' + App.fmt(rows.length) + "</span>" +
          (rows.length > open ? '<span class="spacer"></span><button class="filter" data-more="' + esc(ty) + '">' +
            esc(T("كل " + typeLabel(ty), "All " + typeLabel(ty))) + "</button>" : "") +
        "</div>" +
        '<div class="topic-list">' + slice.map(function (r) { return row(r.d, res.terms); }).join("") + "</div>" +
        "</section>";
    });
    return html;
  }

  function coverageHtml() {
    var counts = {};
    (data().docs || []).forEach(function (d) { counts[d[2]] = (counts[d[2]] || 0) + 1; });
    var chips = GROUP_ORDER.filter(function (k) { return counts[k]; }).map(function (k) {
      return '<span class="sr-cov"><b>' + App.fmt(counts[k]) + "</b> " + esc(typeLabel(k)) + "</span>";
    }).join("");
    return '<div class="sr-cover"><p class="sr-cover-line">' +
      T("يبحث في كل ما على المنصة: الدروس، بنك الأسئلة، المكتبة الهندسية، المشروعات، المسارات، المستويات، والمراجع.",
        "Searches everything on the platform: lessons, question bank, engineering library, projects, tracks, levels and references.") +
      "</p><div class=\"sr-cov-row\">" + chips + "</div></div>";
  }

  /* لا نتيجة: نقترح أقرب الكلمات فعلًا في الفهرس (بادئة أول حرفين/ثلاثة)
     ثم كلمات شائعة. لا نخترع نتيجة ولا نعرض وثائق لا تخصّ الكلمة. */
  function nearHtml(q) {
    var ix = INDEX, n = S.normalize ? S.normalize(q) : q, first = n.split(" ")[0] || "";
    var pre = first.slice(0, first.length >= 4 ? 3 : 2), near = [], i;
    if (ix && ix.keys && pre.length >= 2) {
      for (i = 0; i < ix.keys.length && near.length < 6; i++) {
        var k = ix.keys[i];
        if (k.length > pre.length && k.indexOf(pre) === 0) near.push(k);
      }
    }
    var common = ["مياه", "سيول", "تحلية", "هيدرولوجيا", "تبطين", "مانينغ"];
    var chips = (near.length ? near : common).map(function (w) {
      return '<button class="filter" data-q="' + esc(w) + '">' + esc(w) + "</button>";
    }).join("");
    return '<p class="sr-empty-hint">' + esc(T(near.length ? "أقرب كلمات في الفهرس:" : "كلمات موجودة بالفعل:")) + "</p>" +
      '<div class="sr-suggest">' + chips + "</div>";
  }

  function suggestHtml() {
    var words = ["سيول", "التبطين", "مانينغ", "تحلية", "seepage", "جفاف"];
    return '<div class="sr-suggest"><span>' + esc(T("جرّب:", "Try:")) + "</span>" +
      words.map(function (w) {
        return '<button class="filter" data-q="' + esc(w) + '">' + esc(w) + "</button>";
      }).join("") + "</div>";
  }

  Pages.search = {
    render: function () {
      var q = App.qs("q") || "";
      state.q = q;
      state.ty = App.qs("ty") || "";
      return '<div class="page-head"><div class="wrap">' +
          "<h1>" + esc(T("البحث", "Search")) + "</h1>" +
          '<p class="lede">' + esc(T("بحث واحد على المنصة كلها، عربي وإنجليزي. اكتب كلمة عربية أو مصطلحها الإنجليزي، والأرقام العربية تُطابق اللاتينية.",
            "One search across the whole platform, Arabic and English. Type an Arabic word or its English term; Arabic-Indic digits match Latin ones.")) + "</p>" +
        "</div></div>" +
        '<div class="wrap" style="padding-bottom:60px;max-width:1000px">' +
          '<div class="sr-field">' +
            '<div class="sr-box">' +
              '<input id="srQ" type="search" autocomplete="off" spellcheck="false" value="' + esc(q) + '" ' +
                'placeholder="' + esc(T("اكتب: سيول، تبطين، مانينغ، seepage، تحلية…", "Type: seepage, lining, manning, floods…")) + '" ' +
                'aria-label="' + esc(T("ابحث في المنصة", "Search the platform")) + '" ' +
                'title="' + esc(T("اختصار: / ينقل المؤشر إلى خانة البحث", "Shortcut: / focuses the search box")) + '">' +
            "</div>" +
          "</div>" +
          '<div class="bank-tools" id="srChips" style="margin-top:14px">' +
            '<button class="filter on" data-ty="">' + esc(T("كل الأنواع", "All types")) + "</button>" +
            GROUP_ORDER.map(function (k) {
              return '<button class="filter" data-ty="' + k + '">' + esc(typeLabel(k)) + "</button>";
            }).join("") +
          "</div>" +
          '<div id="srOut" aria-live="polite">' + (q ? "" : coverageHtml()) + "</div>" +
          (q ? "" : suggestHtml()) +
          '<p class="sr-note">' + esc(T("الفهرس بيانات لا ملفات: النتيجة تفتح صفحة الدرس أو السؤال أو صف الكتاب على المنصة، لا نسخة كتاب.",
            "The index is metadata, not files: a result opens the lesson, the question, or the book's row on the platform, never a copy of a book.")) + "</p>" +
        "</div>";
    },

    after: function () {
      var input = document.getElementById("srQ");
      var out = document.getElementById("srOut");
      var chips = document.getElementById("srChips");
      if (!input || !out) return;

      var LOADING = T("بيدوّر… بنجهّز الفهرس", "Loading the search index…");
      function loadingState() {
        out.innerHTML = '<div class="sr-empty"><p class="sr-loading">' + esc(LOADING) + "</p></div>";
      }
      function want() {
        if (hasData()) { ensureIndex(); return; }
        if (window.rafidEnsureSearchData) window.rafidEnsureSearchData(function () {
          INDEX = null; GLOSSARY = null;
          if (window.rafidSearchRepaint) window.rafidSearchRepaint();
        });
      }
      window.rafidSearchRepaint = function () { ensureIndex(); paint(); };
      if (hasData()) ensureIndex(); else if (App.qs("q")) { loadingState(); want(); }

      function paint() {
        var q = input.value.trim();
        state.q = q;
        if (!q) {
          out.innerHTML = coverageHtml();
          var sg = document.querySelector(".sr-suggest");
          if (sg) sg.style.display = "";
          return;
        }
        var sg2 = document.querySelector(".sr-suggest");
        if (sg2) sg2.style.display = "none";
        var res = run(q);
        var html = groupsHtml(res);
        out.innerHTML = html || '<div class="sr-empty"><p>' +
          esc(T("لا نتيجة لـ «" + q + "».", "Nothing for “" + q + "”.")) + "</p>" +
          '<p class="sr-empty-hint">' +
          esc(T("جرّب كلمة أقصر، أو جذرها بلا «ال»، أو المصطلح الإنجليزي. البحث يغطي " + App.fmt(data().count || 0) + " وثيقة.",
            "Try a shorter word, its stem without the article, or the English term. The search covers " + App.fmt(data().count || 0) + " documents.")) +
          "</p>" + nearHtml(q) + "</div>";
        writeUrl(q);
      }

      /* A real gesture, not the page's own autofocus: nothing is fetched until the
         learner reaches for the box. The state shows in the same tick as the tap. */
      input.addEventListener("pointerdown", function () {
        if (!hasData()) { loadingState(); want(); }
      });
      input.addEventListener("keydown", function () {
        if (!hasData()) { loadingState(); want(); }
      });
      var timer;
      input.addEventListener("input", function () {
        if (!hasData()) { loadingState(); want(); return; }
        clearTimeout(timer);
        timer = setTimeout(paint, 70);
      });
      input.addEventListener("keydown", function (e) {
        if (e.key === "Escape") { input.value = ""; paint(); }
        if (e.key === "Enter") {
          var first = out.querySelector(".sr-row h3 a");
          if (first) window.location.href = first.getAttribute("href");
        }
      });

      out.addEventListener("click", function (e) {
        var more = e.target.closest("[data-more]");
        if (more) { state.shown[more.getAttribute("data-more")] = true; paint(); return; }
        var sug = e.target.closest("[data-q]");
        if (sug) { input.value = sug.getAttribute("data-q"); paint(); input.focus(); }
      });

      chips.addEventListener("click", function (e) {
        var b = e.target.closest("[data-ty]");
        if (!b) return;
        state.ty = b.getAttribute("data-ty");
        Array.prototype.forEach.call(chips.querySelectorAll(".filter"), function (x) { x.classList.remove("on"); });
        b.classList.add("on");
        paint();
      });

      document.addEventListener("keydown", function (e) {
        if (e.key === "/" && document.activeElement !== input) { e.preventDefault(); input.focus(); }
      });

      if (App.qs("q")) { if (hasData()) paint(); } else { input.focus(); }
      state.shown = {};

      /* وضع القياس: ?bench=1 يكتب الأزمنة في الصفحة نفسها */
      if (App.qs("bench")) bench(input, out);
    }
  };

  var urlTimer;
  function writeUrl(q) {
    clearTimeout(urlTimer);
    urlTimer = setTimeout(function () {
      var p = new URLSearchParams();
      if (q) p.set("q", q);
      if (state.ty) p.set("ty", state.ty);
      var qs = p.toString();
      history.replaceState(null, "", qs ? "?" + qs : location.pathname);
    }, 120);
  }

  /* ------------------------------------------------------------- القياس */
  var BENCH_WORDS = ["سيول", "seepage", "التبطين", "manning", "تحلية", "جفاف"];

  function bench(input, out) {
    var rows = [], i;
    var ix = ensureIndex();
    rows.push("build: " + BUILD_MS.toFixed(1) + " ms · docs: " + ix.n);

    for (i = 0; i < BENCH_WORDS.length; i++) {
      var w = BENCH_WORDS[i];
      var r = S.search(ix, w, { limit: 400, glossary: ensureGlossary() });
      var byType = {};
      r.hits.forEach(function (h) { var d = ix.docs[h.i]; byType[d.ty] = (byType[d.ty] || 0) + 1; });
      rows.push(w + ": total " + (r.total || 0) + " · " + r.took.toFixed(1) + " ms · " + JSON.stringify(byType));
    }

    /* 10 آلاف وثيقة: نضاعف الفهرس مرتين ونقيس على النسخة الكبيرة */
    var big = [];
    for (var k = 0; k < 3; k++) {
      for (i = 0; i < ix.docs.length; i++) {
        var d = ix.docs[i];
        big.push([d.t, d.u + (k ? "&dup=" + k : ""), d.ty, d.c, d.an, d.en]);
      }
    }
    var t0 = (window.performance && performance.now) ? performance.now() : Date.now();
    var ixBig = S.buildIndex(big, {});
    var buildBig = ((window.performance && performance.now) ? performance.now() : Date.now()) - t0;
    rows.push("synthetic: " + ixBig.n + " docs · build " + buildBig.toFixed(1) + " ms");
    for (i = 0; i < BENCH_WORDS.length; i++) {
      var r2 = S.search(ixBig, BENCH_WORDS[i], { limit: 400, glossary: ensureGlossary() });
      rows.push("  " + BENCH_WORDS[i] + " @ " + ixBig.n + ": " + (r2.total || 0) + " · " + r2.took.toFixed(1) + " ms");
    }

    var pre = document.createElement("pre");
    pre.id = "srBench";
    pre.style.cssText = "direction:ltr;text-align:left;font-size:12px;background:#fff;border:1px solid #ddd6c7;padding:10px;white-space:pre-wrap;margin-top:20px";
    pre.textContent = rows.join("\n");
    out.appendChild(pre);
  }
})();
