/* ==========================================================================
   Course player: one lesson at a time, with resume, notes tied to the slide,
   bookmarks, chapter markers and next/previous across a level's chapters.
   Everything is stored in this browser; the page says so.
   ========================================================================== */
(function () {
  "use strict";
  var App = window.App;
  var Pages = (window.Pages = window.Pages || {});
  var KEY = "rafid.player.v1";
  var S = window.SPINE || { levels: {}, core: [] };

  function T(ar, en) { return App.lang === "ar" ? ar : en; }
  function esc(s) { return App.esc(s); }
  function ltr(n) { return '<span dir="ltr">' + n + "</span>"; }

  function sget(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }

  var st = (function () {
    var raw = sget(KEY);
    if (!raw) return { last: null, history: [], notes: {}, marks: {}, done: {} };
    try {
      var o = JSON.parse(raw);
      o.notes = o.notes || {}; o.marks = o.marks || {}; o.done = o.done || {}; o.history = o.history || [];
      return o;
    } catch (e) { return { last: null, history: [], notes: {}, marks: {}, done: {} }; }
  })();
  function save() { sset(KEY, JSON.stringify(st)); }

  function levelOf(id) { return S.levels[id] || null; }
  function topicsOf(lvl) { var L = levelOf(lvl); return L ? (L.topics || []).slice() : []; }
  function titleOf(tid) { var t = App.topic(tid); return t ? App.L(t.title) : tid; }
  function summaryOf(tid) { var t = App.topic(tid); return t && t.summary ? App.L(t.summary) : ""; }

  function loadTopic(tid, cb) {
    if (window.TOPIC_CONTENT && window.TOPIC_CONTENT[tid]) return cb();
    var sc = document.createElement("script");
    sc.src = "data/topic-" + tid + ".js";
    sc.onload = sc.onerror = function () { cb(); };
    document.head.appendChild(sc);
  }

  function slidesFor(tid) {
    var c = window.TOPIC_CONTENT && window.TOPIC_CONTENT[tid];
    if (!c || !window.Deck) return [];
    var lv = (c.levels || [])[0];
    if (!lv || !lv.lesson) return [];
    return window.Deck.buildSlides(lv.lesson, 1, { title: App.L(c.title) });
  }

  function markVisited(tid, slide, total, lvl) {
    st.last = { topic: tid, slide: slide, lvl: lvl || (st.last && st.last.lvl) || "", at: new Date().toISOString() };
    st.history = (st.history || []).filter(function (h) { return h.topic !== tid; });
    st.history.unshift({ topic: tid, slide: slide, at: st.last.at });
    st.history = st.history.slice(0, 40);
    if (total && slide >= total - 1) st.done[tid] = { at: st.last.at, total: total };
    if (window.RafidEvents) {
      if (slide === 0) window.RafidEvents.lesson({ kind: "lesson_open", topic: tid, level: lvl, slide: slide, total: total });
      if (total && slide >= total - 1) window.RafidEvents.lesson({ kind: "lesson_done", topic: tid, level: lvl, slide: slide, total: total });
    }
    save();
  }

  /* --------------------------------------------------------------- render */
  var deck = null, cur = { lvl: "", topic: "" };

  function noteList(tid) {
    var list = (st.notes[tid] || []);
    if (!list.length) return '<p class="muted">' + esc(T("لا ملاحظات على هذا الدرس بعد.", "No notes on this lesson yet.")) + "</p>";
    return '<ol class="pl-notes">' + list.map(function (n, i) {
      return '<li><button type="button" class="pl-jump" data-slide="' + n.slide + '">' + esc(T("شريحة", "slide")) + " " + ltr(n.slide + 1) + "</button>" +
        "<span>" + esc(n.text) + "</span>" +
        '<button type="button" class="pl-del" data-note="' + i + '" aria-label="' + esc(T("احذف", "Delete")) + '">×</button></li>';
    }).join("") + "</ol>";
  }

  function bookmarkList(tid) {
    var list = st.marks[tid] || [];
    if (!list.length) return '<p class="muted">' + esc(T("لا علامات مرجعية.", "No bookmarks.")) + "</p>";
    return '<div class="pl-marks">' + list.slice().sort(function (a, b) { return a - b; }).map(function (i) {
      return '<button type="button" class="pl-jump mini-chip" data-slide="' + i + '">' + ltr(i + 1) + "</button>";
    }).join("") + "</div>";
  }

  function lessonList(lvl, active) {
    var ts = topicsOf(lvl);
    return '<ol class="pl-lessons">' + ts.map(function (tid, i) {
      var d = st.done[tid];
      var n = (st.notes[tid] || []).length;
      return '<li class="' + (tid === active ? "on" : "") + (d ? " done" : "") + '">' +
        '<a href="player.html?lvl=' + lvl + "&t=" + tid + '"><span class="pl-n">' + ltr(i + 1) + "</span>" +
        "<b>" + esc(titleOf(tid)) + "</b>" +
        '<span class="pl-meta">' + (d ? esc(T("أُكمل", "finished")) : esc(T("لم يُكمل", "unfinished"))) +
        (n ? " · " + ltr(n) + " " + esc(T("ملاحظة", "notes")) : "") + "</span></a></li>";
    }).join("") + "</ol>";
  }

  Pages.player = {
    render: function () {
      var lvl = App.qs("lvl") || (S.core && S.core[0]) || "";
      var L = levelOf(lvl);
      if (!L) {
        return '<div class="page-head"><div class="wrap"><h1>404</h1><p class="lede"><a href="tracks.html">' +
          esc(T("المسارات", "Paths")) + "</a></p></div></div>";
      }
      var ts = topicsOf(lvl);
      var tid = App.qs("t") || (st.last && ts.indexOf(st.last.topic) !== -1 ? st.last.topic : ts[0]);
      cur = { lvl: lvl, topic: tid };
      var i = ts.indexOf(tid);
      var prev = i > 0 ? ts[i - 1] : null;
      var next = i >= 0 && i < ts.length - 1 ? ts[i + 1] : null;
      var resumeSlide = st.last && st.last.topic === tid ? st.last.slide : 0;

      return '<div class="page-head"><div class="wrap">' +
        '<nav class="crumbs"><a href="index.html">' + esc(App.t("crumbs_home")) + '</a><span class="sep">/</span>' +
        '<a href="level.html?lvl=' + lvl + '">' + esc(App.lang === "ar" ? L.ar : L.en) + '</a><span class="sep">/</span>' +
        '<span class="here">' + esc(T("المشغّل", "Player")) + "</span></nav>" +
        "<h1>" + esc(titleOf(tid)) + "</h1>" +
        '<p class="lede">' + esc(T("درس داخل المستوى، بملاحظات وعلامات مرجعية ومتابعة من حيث توقفت.", "A lesson inside the level, with notes, bookmarks and resume where you stopped.")) + "</p>" +
        '<div class="lv-hero"><span>' + ltr(i + 1) + " / " + ltr(ts.length) + " " + esc(T("دروس المستوى", "level lessons")) + "</span>" +
        '<span class="local-note inline">' + esc(T("يُحفظ على هذا الجهاز فقط.", "Saved on this device only.")) + "</span></div>" +
        "</div></div>" +
        '<section class="section tight"><div class="wrap"><div class="pl-grid">' +
          '<div class="pl-main">' +
            '<div class="deck" id="plDeck"></div>' +
            '<div class="pl-nav">' +
              (prev ? '<a class="btn ghost sm" href="player.html?lvl=' + lvl + "&t=" + prev + '">' + esc(T("الدرس السابق", "Previous lesson")) + "</a>" : '<span></span>') +
              '<button class="mini-btn" id="plMark" type="button">' + esc(T("علامة مرجعية على هذه الشريحة", "Bookmark this slide")) + "</button>" +
              (next ? '<a class="btn sm" href="player.html?lvl=' + lvl + "&t=" + next + '">' + esc(T("الدرس التالي", "Next lesson")) + "</a>"
                     : '<a class="btn sm" href="level.html?lvl=' + lvl + '">' + esc(T("امتحان المستوى", "Level check")) + "</a>") +
            "</div>" +
            '<div class="panel pl-notes-box"><h3>' + esc(T("ملاحظاتك على هذا الدرس", "Your notes on this lesson")) + "</h3>" +
              '<div class="pl-note-form"><textarea id="plNote" rows="2" placeholder="' + esc(T("اكتب ملاحظة تُربط بالشريحة الحالية", "Write a note, tied to the current slide")) + '"></textarea>' +
              '<button class="btn sm" id="plAddNote" type="button">' + esc(T("أضف ملاحظة", "Add note")) + "</button></div>" +
              '<div id="plNotes">' + noteList(tid) + "</div>" +
              '<p class="muted">' + esc(T("كل ملاحظة تحمل رقم الشريحة، والضغط عليها يعيدك إليها.", "Every note carries its slide number; press it to jump back.")) + "</p>" +
            "</div>" +
          "</div>" +
          '<aside class="pl-side">' +
            '<div class="panel"><h3>' + esc(T("دروس المستوى", "Lessons in this level")) + "</h3>" +
              lessonList(lvl, tid) + "</div>" +
            '<div class="panel"><h3>' + esc(T("العلامات المرجعية", "Bookmarks")) + '</h3><div id="plMarks">' + bookmarkList(tid) + "</div></div>" +
            '<div class="panel"><h3>' + esc(T("ما في هذا الدرس", "What this lesson holds")) + "</h3>" +
              '<p class="muted">' + esc(summaryOf(tid)) + "</p>" +
              '<a class="mini-btn" href="topic.html?topic=' + tid + '">' + esc(T("الدرس الكامل والامتحان", "Full chapter and exam")) + "</a></div>" +
          "</aside>" +
        "</div></div></section>";
    },

    after: function () {
      var lvl = cur.lvl, tid = cur.topic;
      if (!lvl || !tid) return;
      var root = document.getElementById("plDeck");
      if (!root) return;

      loadTopic(tid, function () {
        var slides = slidesFor(tid);
        if (!slides.length) {
          root.innerHTML = '<div class="panel"><p class="muted">' +
            esc(T("لا شرائح لهذا الدرس بعد.", "This lesson has no slides yet.")) + "</p></div>";
          return;
        }
        var startAt = st.last && st.last.topic === tid ? st.last.slide : 0;
        deck = window.Deck.create(root, slides, {
          onChange: function (idx, total) { markVisited(tid, idx, total, lvl); }
        });
        if (startAt > 0 && startAt < slides.length) deck.show(startAt);

        document.getElementById("plMark").addEventListener("click", function () {
          var list = st.marks[tid] || [];
          var at = deck.idx;
          if (list.indexOf(at) === -1) list.push(at);
          st.marks[tid] = list;
          save();
          document.getElementById("plMarks").innerHTML = bookmarkList(tid);
        });

        document.getElementById("plAddNote").addEventListener("click", function () {
          var box = document.getElementById("plNote");
          var text = (box.value || "").trim();
          if (!text) return;
          var list = st.notes[tid] || [];
          list.push({ slide: deck.idx, text: text, at: new Date().toISOString() });
          st.notes[tid] = list;
          save();
          box.value = "";
          document.getElementById("plNotes").innerHTML = noteList(tid);
        });

        document.getElementById("plNotes").addEventListener("click", function (e) {
          var jump = e.target.closest(".pl-jump");
          if (jump) { deck.show(parseInt(jump.getAttribute("data-slide"), 10)); return; }
          var del = e.target.closest(".pl-del");
          if (del) {
            var idx = parseInt(del.getAttribute("data-note"), 10);
            var list = st.notes[tid] || [];
            list.splice(idx, 1);
            st.notes[tid] = list;
            save();
            document.getElementById("plNotes").innerHTML = noteList(tid);
          }
        });

        document.getElementById("plMarks").addEventListener("click", function (e) {
          var jump = e.target.closest(".pl-jump");
          if (jump) deck.show(parseInt(jump.getAttribute("data-slide"), 10));
        });
      });
    }
  };

  /* what the dashboard and the level page show: where to continue */
  App.player = {
    state: function () { return st; },
    last: function () {
      if (!st.last) return null;
      var L = levelOf(st.last.lvl || "");
      return {
        topic: st.last.topic,
        slide: st.last.slide,
        title: titleOf(st.last.topic),
        level: st.last.lvl,
        href: "player.html?lvl=" + (st.last.lvl || (S.core && S.core[0])) + "&t=" + st.last.topic
      };
    },
    notesCount: function (tid) { return (st.notes[tid] || []).length; },
    doneCount: function () { return Object.keys(st.done || {}).length; },
    reset: function () { st = { last: null, history: [], notes: {}, marks: {}, done: {} }; save(); }
  };
})();
