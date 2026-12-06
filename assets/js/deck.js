/* ==========================================================================
   Deck: a lesson as a slide sequence. One idea per slide, stepped reveals.
   Keyboard, swipe, contents, progress. Respects prefers-reduced-motion.
   ========================================================================== */
(function () {
  "use strict";
  var App = window.App;

  function esc(s) {
    return String(s === undefined || s === null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* ---------- build slides from lesson blocks ---------- */
  function splitParagraph(text, max) {
    if (text.length <= max) return [text];
    var parts = text.split(/(?<=[.!؟])\s+/);
    var out = [], cur = "";
    parts.forEach(function (s) {
      if ((cur + " " + s).trim().length > max && cur) { out.push(cur.trim()); cur = s; }
      else cur = (cur ? cur + " " : "") + s;
    });
    if (cur.trim()) out.push(cur.trim());
    return out;
  }


  /* ---------- does the chapter explain a term? ---------- */
  var STOP = { "من":1,"في":1,"على":1,"إلى":1,"الى":1,"لا":1,"ما":1,"ثم":1,"أو":1,"او":1,"هذا":1,"هذه":1,"ذلك":1,"التي":1,"الذي":1,"بين":1,"بعد":1,"قبل":1,"عند":1,"حيث":1,"كل":1,"هو":1,"هي":1,"مع":1,"عن":1,"كما":1,"لكن":1,"ولا":1,"وما":1,"إذا":1,"اذا":1,"أن":1,"ان":1,"قد":1,"كان":1,"يتم":1,"حتى":1,"أي":1,"اي":1,"هما":1,"نحو":1,"غير":1,"بها":1,"به":1,"لها":1,"له":1,"وفي":1,"وعلى":1 };
  function words(s) {
    return String(s || "").replace(/<[^>]+>/g, " ")
      .replace(/[^\u0600-\u06FF\s]/g, " ").split(/\s+/)
      .filter(function (w) { return w.length >= 4 && !STOP[w]; });
  }
  function explainedTerms(lesson, level, items) {
    var corpus = [];
    if (lesson && lesson.intro) corpus.push(App.L(lesson.intro));
    ((lesson && lesson.blocks) || []).forEach(function (b) {
      if (!b || b.t === "h" || b.t === "h3" || b.t === "ul" || b.t === "ol") return;
      if (b.ar) corpus.push(App.L(b));
      if (b.lines) corpus = corpus.concat(b.lines);
      if (b.cap) corpus.push(App.L(b.cap));
      if (b.title) corpus.push(App.L(b.title));
    });
    var ex = level && level.example;
    if (ex) {
      if (ex.title) corpus.push(App.L(ex.title));
      if (ex.lead) corpus.push(App.L(ex.lead));
      if (ex.verdict) corpus.push(App.L(ex.verdict));
      (ex.steps || []).forEach(function (st) {
        (st.calc || []).forEach(function (c) { corpus.push(c); });
        if (st.note) corpus.push(App.L(st.note));
      });
    }
    var set = {};
    words(corpus.join(" ")).forEach(function (w) { set[w] = 1; });
    var empty = 0;
    items.forEach(function (it) {
      var tk = words(App.L(it)).filter(function (w, i, a) { return a.indexOf(w) === i; });
      if (!tk.length) return;
      var hits = tk.filter(function (w) { return set[w]; }).length;
      if (hits < Math.ceil(tk.length / 2)) empty++;
    });
    return empty;
  }

  function buildSlides(lesson, level, opts) {
    opts = opts || {};
    var slides = [];
    var cur = null;

    function push(s) { slides.push(s); cur = s; }

    function start(title, kicker) {
      push({ title: title, kicker: kicker || "", body: [], visual: null, kind: "text" });
    }

    /* An intro object with no text used to open the deck with a blank slide:
       an episode whose placeholder paragraph was removed showed an empty first
       page. Only start a lead slide when there is something on it. */
    if (lesson && lesson.intro && String(App.L(lesson.intro) || "").trim()) {
      start("", opts.kicker || "");
      cur.body.push(App.L(lesson.intro));
      cur.kind = "lead";
    }

    (lesson && lesson.blocks ? lesson.blocks : []).forEach(function (b) {
      if (b.t === "h") {
        start(App.L(b), opts.kicker || "");
        return;
      }
      if (b.t === "h3") {
        start(App.L(b), cur && cur.title ? cur.title : (opts.kicker || ""));
        return;
      }
      if (!cur) start("", opts.kicker || "");

      if (b.t === "p") {
        var pieces = splitParagraph(App.L(b), 260);
        pieces.forEach(function (piece, i) {
          if (i > 0) {
            push({ title: cur.title, kicker: cur.kicker, body: [], visual: null, kind: "text", cont: true });
          }
          cur.body.push(piece);
        });
        return;
      }
      if (b.t === "ul" || b.t === "ol") {
        var items = b.items.map(App.L);
        var note = "";
        if (b.t === "ul" && items.length > 2 && cur && /^(مصطلحات الفصل|The chapter.s terms)$/.test(cur.title)) {
          var empty = explainedTerms(lesson, level, b.items);
          if (empty > 0) {
            note = App.lang === "ar"
              ? empty + " من " + items.length + " مصطلحات بلا شرح مكتوب على الموقع بعد"
              : empty + " of " + items.length + " terms have no written explanation on the site yet";
          }
        }
        push({
          title: cur.title, kicker: cur.kicker, body: [], kind: "list",
          visual: { type: b.t, items: items, note: note }
        });
        return;
      }
      if (b.t === "formula") {
        push({
          title: cur.title, kicker: cur.kicker, body: [], kind: "formula",
          visual: { type: "formula", lines: b.lines, cap: b.cap ? App.L(b.cap) : "", noteKind: b.noteKind || "" }
        });
        return;
      }
      if (b.t === "table") {
        push({
          title: cur.title, kicker: cur.kicker, body: [], kind: "table",
          visual: { type: "table", table: b }
        });
        return;
      }
      if (b.t === "figure") {
        push({
          title: cur.title, kicker: cur.kicker, body: [], kind: "figure",
          visual: { type: "figure", svg: b.svg, cap: App.L(b.caption) }
        });
        return;
      }
      if (b.t === "callout") {
        push({
          title: cur.title, kicker: cur.kicker, body: [], kind: "callout",
          visual: { type: "callout", kind2: b.kind || "", label: App.L(b.title), text: App.L(b) }
        });
        return;
      }
    });

    return slides;
  }

  /* ---------- visual renderers ---------- */
  function visualHtml(v) {
    if (!v) return "";
    if (v.type === "ul" || v.type === "ol") {
      var tag = v.type === "ul" ? "ul" : "ol";
      return "<" + tag + ' class="slide-list">' + v.items.map(function (it, i) {
        return '<li class="rv" style="--i:' + i + '">' + it + "</li>";
      }).join("") + "</" + tag + ">" +
        (v.note ? '<p class="slide-note rv"><span class="chip outline">' + esc(v.note) + "</span></p>" : "");
    }
    if (v.type === "formula") {
      var srcLabel = "";
      if (v.cap && v.noteKind === "ours") {
        srcLabel = '<span class="cap-src rv">' + esc(App.lang === "ar" ? "· شرح من صياغتنا" : "· our gloss") + "</span>";
      }
      return '<div class="slide-formula">' + v.lines.map(function (l, i) {
        return '<div class="fx rv" style="--i:' + i + '">' + App.math(l) + "</div>";
      }).join("") + srcLabel + (v.cap ? '<span class="cap rv" style="--i:' + v.lines.length + '">' + esc(v.cap) + "</span>" : "") + "</div>";
    }
    if (v.type === "table") {
      var t = v.table;
      return '<div class="slide-table"><table class="data-table"><caption>' + App.L(t.caption) + "</caption><thead><tr>" +
        t.head.map(function (h, i) {
          return "<th" + (t.numeric && t.numeric.indexOf(i) !== -1 ? ' class="num"' : "") + ">" + App.L(h) + "</th>";
        }).join("") + "</tr></thead><tbody>" +
        t.rows.map(function (r, ri) {
          return '<tr class="rv" style="--i:' + Math.min(ri, 6) + '">' + r.map(function (c, i) {
            return "<td" + (t.numeric && t.numeric.indexOf(i) !== -1 ? ' class="num"' : "") + ">" + App.L(c) + "</td>";
          }).join("") + "</tr>";
        }).join("") + "</tbody></table></div>";
    }
    if (v.type === "figure") {
      return '<figure class="slide-figure draw">' + v.svg + (v.cap ? "<figcaption>" + esc(v.cap) + "</figcaption>" : "") + "</figure>";
    }
    if (v.type === "callout") {
      return '<div class="callout ' + v.kind2 + ' rv" style="--i:0"><span class="ct">' + esc(v.label) + "</span>" + v.text + "</div>";
    }
    return "";
  }

  function slideHtml(s, i, total) {
    var body = (s.body || []).map(function (p, pi) {
      return '<p class="slide-p rv" style="--i:' + pi + '">' + p + "</p>";
    }).join("");
    return '<section class="slide slide-' + s.kind + '" data-i="' + i + '" data-title="' + esc(s.title || (s.kind === "lead" ? "مقدمة" : "")) + '"' +
      ' aria-hidden="true" role="group" aria-label="' + esc((s.title || "") + " " + (i + 1) + "/" + total) + '">' +
      (s.kicker ? '<div class="slide-kicker">' + esc(s.kicker) + "</div>" : "") +
      (s.title ? '<h2 class="slide-h">' + esc(s.title) + "</h2>" : "") +
      body + visualHtml(s.visual) +
      "</section>";
  }

  /* ---------- controller ---------- */
  function Deck(root, slides, options) {
    this.root = root;
    this.slides = slides;
    this.opts = options || {};
    this.idx = 0;
    this.render();
    this.bind();
    this.show(0, true);
  }

  Deck.prototype.render = function () {
    var total = this.slides.length;
    this.root.innerHTML =
      '<div class="deck-top">' +
        '<span class="deck-count"><b>1</b> / ' + total + "</span>" +
        '<div class="deck-prog" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>' +
        '<button class="mini-btn deck-toc-btn" type="button">' + (App.lang === "ar" ? "المحتويات" : "Contents") + "</button>" +
      "</div>" +
      '<div class="deck-stage">' + this.slides.map(function (s, i) { return slideHtml(s, i, total); }).join("") + "</div>" +
      '<div class="deck-bottom">' +
        '<button class="btn ghost deck-prev" type="button">' + (App.lang === "ar" ? "السابق" : "Previous") + "</button>" +
        '<span class="deck-hint">' + (App.lang === "ar" ? "الأسهم أو السحب للتنقل" : "Arrow keys or swipe") + "</span>" +
        '<button class="btn deck-next" type="button">' + (App.lang === "ar" ? "التالي" : "Next") + "</button>" +
      "</div>" +
      '<div class="deck-toc" hidden><div class="deck-toc-in"></div></div>';

    var toc = this.root.querySelector(".deck-toc-in");
    toc.innerHTML = this.slides.map(function (s, i) {
      var label = s.title || (s.kind === "lead" ? (App.lang === "ar" ? "مقدمة" : "Introduction") : (App.lang === "ar" ? "شريحة" : "Slide"));
      return '<button type="button" class="deck-toc-item" data-jump="' + i + '"><span>' + (i + 1) + "</span>" + esc(label) + "</button>";
    }).join("");
  };

  Deck.prototype.bind = function () {
    var self = this;
    this.root.querySelector(".deck-next").addEventListener("click", function () { self.show(self.idx + 1); });
    this.root.querySelector(".deck-prev").addEventListener("click", function () { self.show(self.idx - 1); });
    this.root.querySelector(".deck-toc-btn").addEventListener("click", function () {
      var p = self.root.querySelector(".deck-toc");
      p.hidden = !p.hidden;
    });
    this.root.querySelector(".deck-toc").addEventListener("click", function (e) {
      var b = e.target.closest("[data-jump]");
      if (!b) return;
      self.show(parseInt(b.getAttribute("data-jump"), 10));
      self.root.querySelector(".deck-toc").hidden = true;
    });

    this.root.setAttribute("tabindex", "0");
    this.root.addEventListener("keydown", function (e) {
      var rtl = App.lang === "ar";
      if (e.key === "ArrowLeft") { e.preventDefault(); self.show(self.idx + (rtl ? 1 : -1)); }
      else if (e.key === "ArrowRight") { e.preventDefault(); self.show(self.idx + (rtl ? -1 : 1)); }
      else if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") { e.preventDefault(); self.show(self.idx + 1); }
      else if (e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); self.show(self.idx - 1); }
      else if (e.key === "Home") { e.preventDefault(); self.show(0); }
      else if (e.key === "End") { e.preventDefault(); self.show(self.slides.length - 1); }
    });

    var x0 = null, y0 = null;
    this.root.addEventListener("touchstart", function (e) {
      if (!e.touches.length) return;
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
    }, { passive: true });
    this.root.addEventListener("touchend", function (e) {
      if (x0 === null || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - x0;
      var dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        var rtl = App.lang === "ar";
        if ((dx < 0 && !rtl) || (dx > 0 && rtl)) self.show(self.idx + 1);
        else self.show(self.idx - 1);
      }
      x0 = null; y0 = null;
    }, { passive: true });
  };

  Deck.prototype.show = function (i, silent) {
    var total = this.slides.length;
    this.idx = Math.max(0, Math.min(total - 1, i));
    var nodes = this.root.querySelectorAll(".slide");
    for (var k = 0; k < nodes.length; k++) {
      var on = k === this.idx;
      nodes[k].classList.toggle("is-active", on);
      nodes[k].setAttribute("aria-hidden", on ? "false" : "true");
      if (on && !silent) {
        /* restart entry animations */
        nodes[k].classList.remove("anim");
        void nodes[k].offsetWidth;
        nodes[k].classList.add("anim");
      }
    }
    var count = this.root.querySelector(".deck-count b");
    if (count) count.textContent = this.idx + 1;
    var prog = this.root.querySelector(".deck-prog");
    if (prog) {
      var pct = total > 1 ? Math.round((this.idx / (total - 1)) * 100) : 100;
      prog.querySelector("i").style.width = pct + "%";
      prog.setAttribute("aria-valuenow", pct);
    }
    this.root.querySelector(".deck-prev").disabled = this.idx === 0;
    this.root.querySelector(".deck-next").disabled = this.idx === total - 1;
    if (this.opts.onChange) this.opts.onChange(this.idx, total);
  };

  window.Deck = {
    buildSlides: buildSlides,
    create: function (root, slides, options) { return new Deck(root, slides, options); }
  };
})();
