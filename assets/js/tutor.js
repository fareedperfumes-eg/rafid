/* ==========================================================================
   Tutor: the local-mode "اسأل المهندس" surface.

   There is no language model on this device and none is called. An answer is
   the platform's own text: the passages that match the question, the
   chapter's equations as written, the worked example linked to that chapter,
   and the lesson link. When nothing in the index matches, it says so and
   names the nearest chapters instead of writing something plausible.

   Everything below runs on data/tutor-index.js, built by
   tools/build-tutor-index.js from the chapter files themselves.
   ========================================================================== */
(function (root) {
  "use strict";

  var Tutor = {};

  /* ---------------------------------------------------------------- text */

  var DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u200B-\u200F\u202A-\u202E]/g;
  var WORD = /[\u0621-\u064A\u0660-\u0669\u06F0-\u06F9A-Za-z0-9]+/g;

  /* Arabic normalisation: diacritics and tatweel off, alef/ya/ta-marbuta/
     hamza unified, Arabic-Indic digits to ASCII, case folded. */
  function normalise(s) {
    s = String(s == null ? "" : s).replace(/<[^>]*>/g, " ");
    s = s.replace(DIACRITICS, "");
    s = s.replace(/[أإآٱ]/g, "ا").replace(/[ىی]/g, "ي").replace(/ة/g, "ه")
         .replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ء/g, "");
    s = s.replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
         .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
    return s.toLowerCase();
  }

  var STOP_LIST = ("من في على عن الى إلى هو هي هم هما ما ماذا كيف لماذا متى اين أين هل ثم او أو و التي الذي الذين هذا هذه هؤلاء ذلك تلك كان كانت تكون يكون بين بعد قبل كل مع عند لا لم لن ان أن إن قد كما حيث اي أي بعض غير سوف هنا هناك نحن انت أنت انا أنا كانوا اذا إذا لكن حتي حتى وهو وهي ولا وما فيه فيها به بها له لها منه منها اليه عليه عليها ذلك أيضا كذلك اى ى الى الى " +
    "the a an of in on for to is are was were be been what how why when which who whom and or with by at from that this these those it its do does did can could should would i you we they he she as if not no there their our your my me us them").split(" ");

  var STOP = {};
  STOP_LIST.forEach(function (w) { if (w) STOP[normalise(w)] = 1; });

  var PREFIX = ["وال", "بال", "كال", "فال", "ال", "لل", "و", "ف", "ب", "ك", "ل"];
  var SUFFIX = ["ها", "هم", "هن", "كم", "نا", "ات", "ون", "ين", "ان", "ية", "ه", "ي"];

  /* A light stemmer: enough to join الفواقد/فواقد and القناة/قناة, and no more. */
  function stem(w) {
    if (w.length < 4 || /^[0-9]+$/.test(w)) return w;
    for (var i = 0; i < PREFIX.length; i++) {
      var p = PREFIX[i];
      if (w.length - p.length >= 3 && w.slice(0, p.length) === p) { w = w.slice(p.length); break; }
    }
    for (var j = 0; j < SUFFIX.length; j++) {
      var s = SUFFIX[j];
      if (w.length - s.length >= 3 && w.slice(-s.length) === s) { w = w.slice(0, w.length - s.length); break; }
    }
    return w;
  }

  function tokens(text) {
    var m = normalise(text).match(WORD) || [];
    var out = [];
    for (var i = 0; i < m.length; i++) {
      var w = m[i];
      if (w.length < 2) continue;
      if (/^[0-9]+$/.test(w)) continue;   /* numbers are data, not topic */
      if (STOP[w]) continue;
      var s = stem(w);
      if (s.length < 2 || STOP[s]) continue;
      out.push(s);
    }
    return out;
  }

  /* the question's own words, normalised but not stemmed: what the page
     shows the learner it searched for */
  function words(text) {
    var m = normalise(text).match(WORD) || [];
    var out = [];
    for (var i = 0; i < m.length; i++) {
      var w = m[i];
      if (w.length < 2 || /^[0-9]+$/.test(w) || STOP[w]) continue;
      if (out.indexOf(w) === -1) out.push(w);
    }
    return out;
  }

  function uniq(list) {
    var seen = {}, out = [];
    list.forEach(function (x) { if (!seen[x]) { seen[x] = 1; out.push(x); } });
    return out;
  }

  /* ---------------------------------------------------------------- index */

  var K1 = 1.2, B = 0.45, BI_W = 0.9;

  function idf(df, N) { return Math.log(1 + (N - df + 0.5) / (df + 0.5)); }

  function bigramsOf(toks) {
    var out = {};
    for (var i = 1; i < toks.length; i++) out[toks[i - 1] + " " + toks[i]] = 1;
    return out;
  }
  function bigramsOfList(toks) {
    var out = [];
    for (var i = 1; i < toks.length; i++) out.push(toks[i - 1] + " " + toks[i]);
    return uniq(out);
  }

  Tutor.load = function (data) {
    Tutor.data = data;
    var byId = {};
    data.chapters.forEach(function (c) {
      byId[c.id] = c;
      var tt = uniq(tokens((c.titleAr || "") + " " + (c.titleEn || "")));
      c._titleSet = {};
      tt.forEach(function (t) { c._titleSet[t] = 1; });
      c._titleBi = bigramsOf(tt);
    });
    Tutor.chapter = function (id) { return byId[id] || null; };

    var df = {}, biDf = {}, docs = [], total = 0;
    data.passages.forEach(function (p) {
      var ch = byId[p.c] || {};
      /* the chapter title twice: a title hit is a strong signal */
      var txt = (ch.titleAr || "") + " " + (ch.titleAr || "") + " " + (ch.titleEn || "") + " " +
        (p.t || "") + " " + (p.x || "") + " " + (p.y || "") + " " + (p.kw || "");
      var toks = tokens(txt);
      var tf = {};
      toks.forEach(function (t) { tf[t] = (tf[t] || 0) + 1; });
      Object.keys(tf).forEach(function (t) { df[t] = (df[t] || 0) + 1; });
      var bi = bigramsOf(toks);
      Object.keys(bi).forEach(function (k) { biDf[k] = (biDf[k] || 0) + 1; });
      total += toks.length;
      docs.push({ p: p, ch: ch, tf: tf, bi: bi, len: toks.length });
    });
    Tutor.stats = { docs: docs, df: df, biDf: biDf, N: docs.length, avgdl: docs.length ? total / docs.length : 1 };

    var libDocs = [], libDf = {}, libTotal = 0;
    (data.library || []).forEach(function (item, i) {
      var toks = tokens((item.t || "") + " " + (item.sp || "") + " " + (item.ty || "") + " " + (item.tr || []).join(" "));
      var tf = {};
      toks.forEach(function (t) { tf[t] = (tf[t] || 0) + 1; });
      Object.keys(tf).forEach(function (t) { libDf[t] = (libDf[t] || 0) + 1; });
      libTotal += toks.length;
      libDocs.push({ item: item, i: i, tf: tf, bi: bigramsOf(toks), len: toks.length });
    });
    Tutor.libStats = { docs: libDocs, df: libDf, biDf: {}, N: libDocs.length, avgdl: libDocs.length ? libTotal / libDocs.length : 1 };
    return Tutor;
  };

  /* BM25 over words plus a phrase term for adjacent pairs, so "العمق الحرج"
     and "التناضح العكسي" count for more than the two words apart. */
  function bm25(qtoks, qbi, doc, stats) {
    var s = 0, norm = K1 * (1 - B + B * doc.len / (stats.avgdl || 1));
    for (var i = 0; i < qtoks.length; i++) {
      var t = qtoks[i], tf = doc.tf[t];
      if (!tf) continue;
      s += idf(stats.df[t] || 0, stats.N) * (tf * (K1 + 1)) / (tf + norm);
    }
    if (qbi && doc.bi) {
      for (var j = 0; j < qbi.length; j++) {
        if (!doc.bi[qbi[j]]) continue;
        s += BI_W * idf((stats.biDf || {})[qbi[j]] || 0, stats.N) * (K1 + 1) / (1 + norm);
      }
    }
    return s;
  }

  function hasLongProse(doc, min) {
    var list = blocks(doc.p.x || "");
    for (var i = 0; i < list.length; i++) if (list[i].c === "p" && list[i].s.length >= min) return true;
    return false;
  }

  function coverage(qtoks, doc) {
    if (!qtoks.length) return 0;
    var hit = 0;
    for (var i = 0; i < qtoks.length; i++) if (doc.tf[qtoks[i]]) hit++;
    return hit / qtoks.length;
  }

  /* A question whose words the platform never uses is not answered from the
     platform. Unknown share is measured over the question's own words. */
  function unknownShare(qtoks, stats) {
    if (!qtoks.length) return 0;
    var unknown = 0;
    for (var i = 0; i < qtoks.length; i++) if (!stats.df[qtoks[i]]) unknown++;
    return unknown / qtoks.length;
  }

  /* ------------------------------------------------------------ passages */

  /* The blocks of a passage, kept in the chapter's own order. Each line is
     "kind:text": h heading, p paragraph, f formula, l list item, c callout,
     r table row. */
  function blocks(txt) {
    return String(txt || "").split("\n").map(function (line) {
      var i = line.indexOf(":");
      var kind = (i > 0 && i <= 2) ? line.slice(0, i) : "p";
      var body = (i > 0 && i <= 2) ? line.slice(i + 1) : line;
      return { c: kind, s: body.trim() };
    }).filter(function (b) { return b.s; });
  }

  /* The two or three blocks that carry the answer, quoted as written. A
     heading or an equation is context, not an answer: paragraphs and list
     items are preferred and the rest only fills in when there is nothing
     else. */
  function bestBlocks(txt, qtoks, qbi, stats, max) {
    var list = blocks(txt);
    if (list.length <= max) return list;
    var scored = list.map(function (b, i) {
      var toks = tokens(b.s), tf = {};
      toks.forEach(function (t) { tf[t] = (tf[t] || 0) + 1; });
      var sc = bm25(qtoks, qbi, { tf: tf, bi: bigramsOf(toks), len: toks.length }, stats);
      if (b.c === "h") sc *= 0.35;
      if (b.c === "f") sc *= 0.6;
      if (b.s.length < 60) sc *= 0.5;   /* a term is not an explanation */
      return { i: i, b: b, score: sc };
    });
    var content = scored.filter(function (x) { return x.b.c === "p" || x.b.c === "l" || x.b.c === "c" || x.b.c === "r"; });
    var pool = content.length ? content : scored;
    pool.sort(function (a, b) { return b.score - a.score || a.i - b.i; });
    var pick = pool.slice(0, max).sort(function (a, b) { return a.i - b.i; });
    return pick.map(function (x) { return x.b; });
  }

  /* ------------------------------------------------------------- answers */

  /* ------------------------------------------------------- query expansion
     An English question has to reach Arabic passages. data/search-terms.js is
     the platform's own Arabic/English glossary (it already backs the search
     page); the tutor ignored it, so "critical depth" came back as "not on the
     platform" while «العمق الحرج» found the chapter. Each glossary row whose
     form appears in the question adds its other forms to the query. A Latin
     form that matched is dropped, because it cannot occur in an Arabic
     passage and would only count as an unknown word (MAX_UNKNOWN would end the
     search before it started). */
  var GLOSS = null;
  function glossary() {
    if (GLOSS) return GLOSS;
    GLOSS = (window.SEARCH_TERMS || []).map(function (row) {
      return row.map(function (t) { return normalise(t).replace(/\s+/g, " ").trim(); })
        .filter(function (t) { return t.length > 1; });
    }).filter(function (row) { return row.length > 1; });
    return GLOSS;
  }
  /* only forms the index actually uses are added: a synonym the platform never
     writes would count as an unknown word and could end the search */
  function inIndex(term) {
    var st = Tutor.stats;
    if (!st || !st.df) return true;
    var tk = tokens(term);
    if (!tk.length) return false;
    for (var i = 0; i < tk.length; i++) if (!st.df[tk[i]]) return false;
    return true;
  }
  function expandQuery(query) {
    var rows = glossary();
    if (!rows.length) return query;
    var qn = " " + normalise(query).replace(/\s+/g, " ").trim() + " ", add = [], drop = [];
    rows.forEach(function (row) {
      var hit = -1, i;
      for (i = 0; i < row.length; i++) if (qn.indexOf(" " + row[i] + " ") >= 0) { hit = i; break; }
      if (hit < 0) return;
      if (/[a-z]/.test(row[hit])) drop.push(row[hit]);
      row.forEach(function (t, j) { if (j !== hit && !/[a-z]/.test(t) && inIndex(t)) add.push(t); });
    });
    if (!add.length) return query;
    var keep = normalise(query);
    drop.forEach(function (d) { keep = keep.split(d).join(" "); });
    return keep + " " + add.join(" ");
  }
  Tutor.expandQuery = expandQuery;

  var MIN_SCORE = 2.0;      /* below this nothing in the index is an answer */
  var MIN_COVER = 0.5;      /* the best passage must hold half the question */
  var MAX_UNKNOWN = 0.34;   /* words the platform never uses end the search */

  Tutor.ask = function (query, opts) {
    opts = opts || {};
    var lang = opts.lang === "en" ? "en" : "ar";
    var res = {
      q: String(query || ""),
      lang: lang,
      mode: "none",
      meta: Tutor.data ? Tutor.data.meta : null,
      calc: matchCalc(query),
      library: []
    };
    var expanded = expandQuery(query);
    var qt = uniq(tokens(expanded));
    var qbi = bigramsOfList(tokens(expanded));
    res.tokens = qt;
    res.words = words(query);
    if (!qt.length) { res.mode = "empty"; return res; }

    var stats = Tutor.stats;
    res.unknown = unknownShare(qt, stats);
    var scored = stats.docs.map(function (doc) {
      var sc = bm25(qt, qbi, doc, stats);
      /* a computational question is answered by the lesson that carries the
         equation first; the chapter's own example stays linked below it */
      if (res.calc && doc.p.k === "example") sc *= 0.75;
      /* a worked example is the chapter's illustration, not its explanation:
         it leads only when the question is a calculation */
      else if (!res.calc && doc.p.k === "example") sc *= 0.7;
      /* a chapter summary is one line of metadata; it can match but it should
         not outrank the lesson that explains the thing */
      if (doc.p.k === "chapter") sc *= 0.55;
      /* a passage that argues a point in prose answers better than a list of
         captions with the same words */
      if (hasLongProse(doc, 300)) sc *= 1.15;
      return { doc: doc, score: sc, cover: coverage(qt, doc) };
    });

    /* rank the chapters, not only the passages: a title that carries the
       question's own phrase is evidence about the whole chapter */
    var byCh = {};
    scored.forEach(function (x) {
      var id = x.doc.ch.id;
      var c = byCh[id] || (byCh[id] = { ch: x.doc.ch, best: x });
      if (x.score > c.best.score) c.best = x;
    });
    var chapters = Object.keys(byCh).map(function (id) {
      var c = byCh[id], ch = c.ch, bonus = 0;
      qt.forEach(function (t) { if (ch._titleSet && ch._titleSet[t]) bonus += 1.0 * idf(stats.df[t] || 1, stats.N); });
      qbi.forEach(function (k) { if (ch._titleBi && ch._titleBi[k]) bonus += 5.0 * idf((stats.biDf || {})[k] || 1, stats.N); });
      if (res.calc && res.calc.chapter === ch.id) bonus += 8;   /* the chapter that teaches the equation */
      /* a title that carries the question is a hint, not an answer: it can
         lift a chapter but never carry it on its own */
      if (bonus > 12) bonus = 12;
      c.titleBonus = bonus;
      c.score = c.best.score + bonus;
      c.cover = c.best.cover;
      return c;
    }).sort(function (a, b) { return b.score - a.score; });

    /* when the question is a calculation, the chapter that teaches the
       equation leads: always when the question fills the calculator, and
       when it is close to the top of the ranking otherwise */
    if (res.calc && chapters.length) {
      var ci = -1;
      for (var k = 0; k < chapters.length; k++) if (chapters[k].ch.id === res.calc.chapter) { ci = k; break; }
      if (ci > 0 && (res.calc.ready || chapters[ci].score >= 0.8 * chapters[0].score)) {
        chapters.unshift(chapters.splice(ci, 1)[0]);
      } else if (ci === -1 && res.calc.ready) {
        var mine = scored.filter(function (x) { return x.doc.ch.id === res.calc.chapter; });
        if (mine.length) {
          mine.sort(function (a, b) { return b.score - a.score; });
          chapters.unshift({ ch: mine[0].doc.ch, best: mine[0], score: mine[0].score, cover: mine[0].cover, titleBonus: 0 });
        }
      }
    }

    res.best = chapters[0] ? chapters[0].best : null;
    res.ranked = chapters.slice(0, 5).map(function (c) {
      return { id: c.ch.id, ch: c.ch.ch, title: c.ch.titleAr, score: c.score, cover: c.cover, passage: c.best.doc.p };
    });

    /* the library shelf: titles only, shown beside the answer, never as one */
    res.library = Tutor.libStats.docs.map(function (doc) {
      return { item: doc.item, score: bm25(qt, [], doc, Tutor.libStats), cover: coverage(qt, doc) };
    }).filter(function (x) { return x.cover >= 0.5 && x.score > 0; })
      .sort(function (a, b) { return b.score - a.score; })
      .slice(0, 3).map(function (x) { return x.item; });

    /* a matched calculator is itself evidence: the question is computational
       and the chapter that teaches the equation can answer it with fewer of
       the question's filler words */
    var coverFloor = (res.calc && chapters[0] && res.calc.chapter === chapters[0].ch.id) ? 0.3 : MIN_COVER;

    /* a calculator the question fills completely answers on its own: the
       chapter that teaches the equation is the source, whatever the wording */
    var calcReady = !!(res.calc && res.calc.ready && chapters.length);

    if (!calcReady && (!chapters.length || !res.best || res.best.score < MIN_SCORE ||
        res.best.cover < coverFloor || res.unknown >= MAX_UNKNOWN)) {
      res.mode = "none";
      res.reason = res.unknown >= MAX_UNKNOWN ? "unknown"
        : (res.best && res.best.cover < coverFloor ? "cover" : "score");
      res.nearest = chapters.slice(0, 3).filter(function (c) { return c.best.score > 0; }).map(function (c) {
        return {
          chapter: c.ch, passage: c.best.doc.p, score: c.best.score, cover: c.best.cover,
          excerpt: (bestBlocks(text(c.best.doc, lang), qt, qbi, stats, 1)[0] || { s: "" }).s
        };
      });
      return res;
    }

    var win = chapters[0];

    /* inside the winning chapter, prefer a passage that actually carries
       prose: a level that is only headings cannot answer anything */
    function hasProse(doc) {
      return blocks(text(doc, lang)).some(function (b) {
        return (b.c === "p" || b.c === "l" || b.c === "c" || b.c === "r") && b.s.length >= 80;
      });
    }
    if (!hasProse(win.best.doc)) {
      var alt = scored.filter(function (x) { return x.doc.ch.id === win.ch.id; })
        .sort(function (a, b) { return b.score - a.score; })
        .filter(function (x) { return hasProse(x.doc); })[0];
      if (alt) win = { ch: win.ch, best: alt };
    }

    res.chapter = win.ch;
    res.passage = win.best.doc.p;
    res.score = win.best.score;
    res.cover = win.best.cover;
    res.answer = bestBlocks(text(win.best.doc, lang), qt, qbi, stats, 3);
    res.answerFull = blocks(text(win.best.doc, lang));
    res.formulas = rankFormulas(win.ch, qt, qbi);
    res.example = win.ch.exLevel
      ? { title: win.ch.exTitle, href: win.ch.href + "&level=" + win.ch.exLevel, level: win.ch.exLevel }
      : null;
    res.others = chapters.slice(1).filter(function (c) {
      return c.best.cover >= 0.34 && c.best.score > 0;
    }).slice(0, 4).map(function (c) {
      return {
        chapter: c.ch, passage: c.best.doc.p, score: c.best.score, cover: c.best.cover,
        excerpt: bestBlocks(text(c.best.doc, lang), qt, qbi, stats, 2).map(function (b) { return b.s; }).join(" ")
      };
    });
    res.mode = "answer";
    return res;
  };

  function text(doc, lang) {
    if (lang === "en") return doc.p.y || doc.p.x || "";
    return doc.p.x || doc.p.y || "";
  }
  Tutor.textOf = function (passage, lang) { return text({ p: passage }, lang); };

  /* The chapter's own equations, the ones whose captions match the question
     first, then the rest, capped at four. */
  function rankFormulas(ch, qt, qbi) {
    var list = (ch && ch.e) || [];
    var scored = list.map(function (f, i) {
      var toks = tokens(f.lines.join(" ") + " " + (f.ar || "") + " " + (f.en || "")), tf = {};
      toks.forEach(function (t) { tf[t] = (tf[t] || 0) + 1; });
      return { f: f, i: i, score: bm25(qt, qbi, { tf: tf, bi: bigramsOf(toks), len: toks.length }, Tutor.stats) };
    });
    scored.sort(function (a, b) { return b.score - a.score || a.i - b.i; });
    var withHit = scored.filter(function (x) { return x.score > 0; });
    var take = (withHit.length ? withHit : scored).slice(0, 4);
    return take.sort(function (a, b) { return a.i - b.i; }).map(function (x) { return x.f; });
  }

  /* ---------------------------------------------------------- calculators */

  var UNITS = {
    "m": { dim: "L", f: 1 }, "م": { dim: "L", f: 1 }, "متر": { dim: "L", f: 1 },
    "mm": { dim: "L", f: 0.001 }, "مم": { dim: "L", f: 0.001 }, "ملم": { dim: "L", f: 0.001 },
    "cm": { dim: "L", f: 0.01 }, "سم": { dim: "L", f: 0.01 },
    "km": { dim: "L", f: 1000 }, "كم": { dim: "L", f: 1000 },
    "m2": { dim: "A", f: 1 }, "m²": { dim: "A", f: 1 }, "م2": { dim: "A", f: 1 }, "م²": { dim: "A", f: 1 },
    "m3/s": { dim: "Q", f: 1 }, "m³/s": { dim: "Q", f: 1 }, "م3/ث": { dim: "Q", f: 1 }, "م³/ث": { dim: "Q", f: 1 },
    "l/s": { dim: "Q", f: 0.001 }, "ل/ث": { dim: "Q", f: 0.001 }, "لتر/ث": { dim: "Q", f: 0.001 },
    "m/s": { dim: "V", f: 1 }, "م/ث": { dim: "V", f: 1 },
    "m/day": { dim: "K", f: 1 }, "م/يوم": { dim: "K", f: 1 },
    "day": { dim: "T", f: 1 }, "يوم": { dim: "T", f: 1 }, "أيام": { dim: "T", f: 1 }, "ايام": { dim: "T", f: 1 },
    "hour": { dim: "T", f: 1 / 24 }, "ساعه": { dim: "T", f: 1 / 24 }, "ساعة": { dim: "T", f: 1 / 24 }
  };
  var DIM_OF_UNIT = { "m": "L", "m/m": "S", "-": "-", "m²": "A", "m³/s": "Q", "m/s": "V", "m/s²": "G", "m/day": "K", "day": "T", "m²/s": "NU" };

  function num(s) { return parseFloat(String(s).replace(",", ".")); }

  /* ---------------------------------------------------------------------
     Reading a question the way a person writes it.

     Every number is read with the words around it: the symbol in front of it
     (b, y1, Q, Δh, A_w), else the nearest name for it in Arabic or English
     (عرض، سرعة، مساحة المقطع، discharge), else the unit that follows it
     (m², m³/s, m/s). That is how "ماسورة بتضيق من 0.5 لـ 0.25 متر مربع
     والمياه بسرعة 2 متر في الثانية" yields two areas and one velocity,
     and why a calculator is chosen by the quantities a question states
     rather than by the words it happens to use.
     --------------------------------------------------------------------- */

  /* normalisation for reading numbers: keeps Δ, ₁, ₂ and the Arabic decimal
     mark meaningful, all of which normalise() leaves alone or folds away */
  function qnorm(s) {
    return normalise(String(s == null ? "" : s))
      .replace(/[\u0394\u2206]/g, "\u03b4")
      .replace(/\u2081/g, "1").replace(/\u2082/g, "2")
      .replace(/\u066b/g, ".");
  }

  /* a symbol in front of a number says what the number is */
  var SYMKIND = {
    b: "WIDTH", y: "DEPTH", y1: "DEPTH", y2: "DEPTH", z: "SIDE",
    n: "ROUGH", s: "SLOPE", q: "DIS", q1: "DIS", q2: "DIS",
    v: "VEL", v1: "VEL", v2: "VEL",
    a: "AREA", a1: "AREA", a2: "AREA", aw: "AREA", a_w: "AREA",
    a_water: "AREA", aw_water: "AREA",
    d: "DIAM", l: "LEN", c: "CCOEF", k: "PERM",
    dh: "HEAD", "\u03b4h": "HEAD", dt: "TIME", "\u03b4t": "TIME",
    "\u03b5": "ABS", eps: "ABS", "\u03bd": "NU", nu: "NU", g: "GRAV"
  };

  /* the names a question uses for each kind of quantity (already normalised:
     ة is ه and ى is ي) */
  var KINDS = {
    WIDTH: ["عرض", "اتساع", "width"],
    DEPTH: ["عمق", "منسوب الماء", "ارتفاع الماء", "depth"],
    AREA: ["مساحه", "مقطع", "area", "section"],
    VEL: ["سرعه", "velocity", "speed"],
    DIS: ["تصرف", "تدفق", "discharge", "flow"],
    DIAM: ["قطر", "diameter"],
    LEN: ["طول", "مسافه", "length", "distance"],
    SLOPE: ["ميل", "slope", "gradient"],
    ROUGH: ["خشونه", "roughness"],
    SIDE: ["ميل جوانب", "ميل الجوانب", "ميل الجانب", "ميل الجانبين", "side slope"],
    CCOEF: ["معامل هازن", "hazen"],
    PERM: ["موصليه", "توصيليه", "permeability", "conductivity"],
    HEAD: ["فرق المنسوب", "هبوط", "انخفاض", "head", "drop"],
    TIME: ["زمن", "مده", "time"],
    ABS: ["خشونه مطلقه", "absolute roughness"],
    NU: ["لزوجه", "viscosity"],
    GRAV: ["جاذبيه", "gravity"]
  };

  /* the unit right after a number, longest form first */
  var UNIT_RES = [
    [/^[\s]*(?:م\s*(?:تر)?\s*(?:في|\/)\s*(?:اليوم|يوم)|m\s*\/\s*day)/, "m/day", "K"],
    [/^[\s]*(?:م\s*(?:تر)?\s*(?:مكعب|³|3)\s*(?:في|\/)\s*(?:الثانيه|ثانيه|ث|s|sec|second)|m\s*(?:³|3)\s*\/\s*s)/, "m³/s", "Q"],
    [/^[\s]*(?:لتر|ل)\s*(?:في|\/)\s*(?:الثانيه|ث)|^[\s]*(?:l\/s|lt\/s)/, "l/s", "Q"],
    [/^[\s]*(?:م\s*(?:تر)?\s*(?:في|\/)\s*(?:الثانيه|ثانيه|ث)|m\s*\/\s*s|mps)/, "m/s", "V"],
    [/^[\s]*(?:م\s*(?:تر)?\s*(?:مربع|²|2)|m\s*(?:²|2)|sq\.?\s*m)/, "m²", "A"],
    [/^[\s]*(?:مليمتر|مم|mm)(?![a-z])/, "mm", "L"],
    [/^[\s]*(?:سنتيمتر|سم|cm)(?![a-z])/, "cm", "L"],
    [/^[\s]*(?:كيلومتر|كم|km)(?![a-z])/, "km", "L"],
    [/^[\s]*(?:م\s*تر|م|m)(?![a-z\u0621-\u064a²³2-9])/, "m", "L"],
    [/^[\s]*(?:ساعه|ساعات|hour|hours|hr)(?![a-z])/, "hour", "T"],
    [/^[\s]*(?:يوم|ايام|day|days)(?![a-z])/, "day", "T"]
  ];

  /* a unit that can only mean one kind of quantity; a bare metre cannot */
  var DIMKIND = { Q: "DIS", V: "VEL", A: "AREA", T: "TIME", K: "PERM" };

  function readUnit(after) {
    for (var i = 0; i < UNIT_RES.length; i++) {
      var m = UNIT_RES[i][0].exec(after);
      if (m) return { unit: UNIT_RES[i][1], dim: UNIT_RES[i][2] };
    }
    return null;
  }

  var NUMBER_RE = /[0-9]+(?:[.,][0-9]+)?/g;
  var SYM_RE = /([\u03b5\u03b4\u03bd][a-z]?|[a-z][a-z0-9_]{0,10})\s*(?:=|:|هو|هي|يساوي|يساوى|تبلغ|يبلغ|قدره|قدرها)?\s*$/;
  var SLOT1_RE = /(?:الاول|الاولي|الاولى|قبل|first|upstream)/;
  var SLOT2_RE = /(?:الثاني|الثانيه|الثانى|بعد|second|downstream)/;

  /* every number in the question, with what it is about */
  function readQuantities(query) {
    var s = " " + qnorm(query) + " ";
    var out = [], m;
    NUMBER_RE.lastIndex = 0;
    while ((m = NUMBER_RE.exec(s))) {
      var prev = s.charAt(m.index - 1);
      /* a digit inside a name (A1, m3, V2) is part of the name, not a value */
      if (/[a-z0-9_\u0621-\u064a]/.test(prev)) continue;
      var val = num(m[0]);
      if (!isFinite(val)) continue;
      var before = s.slice(Math.max(0, m.index - 70), m.index);
      var after = s.slice(m.index + m[0].length, m.index + m[0].length + 26);
      var u = readUnit(after);
      var unit = u ? u.unit : "", dim = u ? u.dim : null;
      var sym = null, kind = null, slot = 0;

      var sm = SYM_RE.exec(before);
      /* an English article in front of a number is not a symbol */
      if (sm && SYMKIND[sm[1]] && !/^(?:a|an|the|at|in|of|to|by|is|as|on|or|per|and|from|into|with)$/.test(sm[1])) {
        sym = sm[1]; kind = SYMKIND[sym];
      }

      /* the name nearest the number, carrying its own article and possessive:
         موصليتها، خشونته، ميل جوانبها are the same names as موصلية، خشونة، ميل جوانب */
      var at = -1, wlen = 0;
      Object.keys(KINDS).forEach(function (k) {
        KINDS[k].forEach(function (w) {
          var body = w.split(" ").join("\\s*(?:ال)?\\s*").replace(/ه$/, "(?:ه|ت)");
          var re = new RegExp("(?:^|[^\\u0621-\\u064a])(?:وال|بال|كال|فال|ال|لل|و|ف|ب|ك|ل)?" + body + "(?:ه|ها|هم|هما|هن|ات|ين|ي|ك)?", "g");
          var mm, last = -1;
          while ((mm = re.exec(before))) {
            last = mm.index + mm[0].length;
            if (mm.index === re.lastIndex) re.lastIndex++;
          }
          /* at the same place the longer name wins, so "ميل جوانب" is a side
             slope and not a slope */
          if (!sym && last >= 0 && (last > at || (last === at && w.length > wlen))) { at = last; kind = k; wlen = w.length; }
        });
      });
      /* a name found only far back belongs to an earlier number */
      if (at >= 0 && before.length - at > 45) { at = -1; if (!dim) kind = null; }
      /* a decisive unit (m², m³/s, m/s, day) names the quantity better than a
         word left over from an earlier number */
      /* a decisive unit (m², m³/s, m/s, day) says what the number is, even
         when a word nearby belongs to another quantity */
      if (!sym && dim && DIMKIND[dim]) kind = DIMKIND[dim];

      if (sym && /1$/.test(sym)) slot = 1;
      else if (sym && /2$/.test(sym)) slot = 2;
      if (!slot) {
        var tail = before.slice(-28);
        if (SLOT1_RE.test(tail)) slot = 1;
        else if (SLOT2_RE.test(tail)) slot = 2;
      }
      out.push({ sym: sym, kind: kind, value: val, unit: unit, dim: dim, slot: slot, pos: m.index });
    }
    /* "من 0.5 إلى 0.25 متر مربع": a unit written once covers the numbers
       listed before it */
    out.forEach(function (x, i) {
      if (x.unit || x.kind) return;
      var next = out[i + 1];
      if (next && next.unit && next.dim && DIMKIND[next.dim] && next.pos - x.pos < 26) {
        x.unit = next.unit;
        x.dim = next.dim;
        x.kind = DIMKIND[next.dim];
      }
    });
    return out;
  }

  /* which kind of quantity each calculator field holds, and the unit it must
     carry when a name alone would be ambiguous (a roughness in millimetres is
     the pipe's absolute roughness, not Manning's n) */
  var FIELDKIND = {
    b: [["WIDTH"]], y: [["DEPTH"]], y1: [["DEPTH"]], y2: [["DEPTH"]], z: [["SIDE"]],
    n: [["ROUGH"]], s: [["SLOPE"]], q: [["DIS"]], d: [["DIAM"]], l: [["LEN"]],
    eps: [["ABS"], ["ROUGH", "L"]], nu: [["NU"]], g: [["GRAV"]], c: [["CCOEF"]],
    a1: [["AREA"]], a2: [["AREA"]], v1: [["VEL"]], v2: [["VEL"]],
    k: [["PERM"]], dh: [["HEAD"]], a: [["AREA"]], aw_water: [["AREA"]], aw: [["AREA"]], dt: [["TIME"]]
  };

  function fieldWants(f) {
    return FIELDKIND[String(f.k).toLowerCase()] || null;
  }

  function convert(value, fromUnit, toUnit) {
    if (!fromUnit) return { value: value, note: "" };
    var u = UNITS[fromUnit];
    var t = UNITS[toUnit];
    if (!u || !t || u.dim !== t.dim || u.f === t.f) return { value: value, note: "" };
    var v = value * u.f / t.f;
    return { value: v, note: fromUnit + " → " + toUnit };
  }

  /* the quantities a question states, handed to the fields that want them:
     first by the name the question used, then by what the quantity is */
  function calcValues(calc, qs) {
    var pick = {}, used = {}, values = {}, notes = [];
    calc.fields.forEach(function (f) {
      var want = [f.k].concat(f.aliases || []).map(function (x) { return qnorm(x); });
      for (var i = 0; i < qs.length; i++) {
        if (used[i] || !qs[i].sym) continue;
        if (want.indexOf(qs[i].sym) !== -1) { used[i] = 1; pick[f.k] = qs[i]; return; }
      }
    });
    calc.fields.forEach(function (f) {
      if (pick[f.k]) return;
      var wants = fieldWants(f);
      if (!wants) return;
      var slot = /1$/.test(f.k) ? 1 : (/2$/.test(f.k) ? 2 : 0);
      for (var w = 0; w < wants.length; w++) {
        for (var i = 0; i < qs.length; i++) {
          if (used[i] || qs[i].kind !== wants[w][0]) continue;
          if (wants[w][1] && qs[i].dim && qs[i].dim !== wants[w][1]) continue;
          if (wants[w][1] && !qs[i].dim) continue;
          if (slot && qs[i].slot && qs[i].slot !== slot) continue;
          used[i] = 1; pick[f.k] = qs[i]; return;
        }
      }
    });
    calc.fields.forEach(function (f) {
      var x = pick[f.k];
      if (!x) return;
      var conv = convert(x.value, x.unit, f.unit);
      values[f.k] = conv.value;
      if (conv.note) notes.push(conv.note);
    });
    return { values: values, notes: notes };
  }

  /* the calculator a question needs: the one whose every field the question
     fills. A calculator that is only partly filled is still offered, so the
     equation and its fields are on screen for the learner to complete. */
  function matchCalc(query) {
    if (!Tutor.data || !Tutor.data.calcs) return null;
    var qn = qnorm(query);
    var qs = readQuantities(query);
    var best = null, bestScore = -1, partial = null, partialScore = -1;
    Tutor.data.calcs.forEach(function (c) {
      var parsed = calcValues(c, qs);
      var filled = Object.keys(parsed.values).length;
      var ready = c.fields.every(function (f) {
        return parsed.values[f.k] !== undefined || f.def !== undefined;
      });
      var hits = 0, asks = 0;
      (c.keys || []).forEach(function (k) { if (qn.indexOf(qnorm(k)) !== -1) hits++; });
      (c.asks || []).forEach(function (k) { if (qn.indexOf(qnorm(k)) !== -1) asks++; });
      var rec = {
        id: c.id, ar: c.ar, en: c.en, chapter: c.chapter, ch: c.ch, titleAr: c.titleAr,
        href: c.href, formula: c.formula, captions: c.captions, fields: c.fields,
        values: parsed.values, notes: parsed.notes, filled: filled, ready: ready
      };
      var score = filled * 6 + hits * 2 + asks * 4;
      if (ready) {
        if (score > bestScore) { best = rec; bestScore = score; }
      } else if (filled >= 2 && (hits || asks) && score > partialScore) {
        partial = rec; partialScore = score;
      }
    });
    return best || partial;
  }

  function fnum(x, d) {
    if (!isFinite(x)) return "—";
    var a = Math.abs(x);
    if (a !== 0 && (a >= 1e6 || a < 1e-4)) return x.toExponential(3);
    var s = x.toFixed(d === undefined ? 4 : d);
    return s.replace(/\.?0+$/, "") || "0";
  }
  Tutor.fnum = fnum;

  /* Each computation implements the formula lines the chapter prints. */
  var RUN = {
    "manning-q": function (v) {
      if (!(v.b > 0 && v.y > 0 && v.n > 0 && v.S > 0 && v.z >= 0)) return { error: "manning" };
      var A = v.b * v.y + v.z * v.y * v.y;
      var P = v.b + 2 * v.y * Math.sqrt(1 + v.z * v.z);
      var R = A / P;
      var Q = (1 / v.n) * A * Math.pow(R, 2 / 3) * Math.sqrt(v.S);
      return {
        rows: [
          { eq: "A = b y + z y²", sub: fnum(v.b) + " × " + fnum(v.y) + " + " + fnum(v.z) + " × " + fnum(v.y) + "²", val: A, unit: "m²" },
          { eq: "P = b + 2 y √(1 + z²)", sub: fnum(v.b) + " + 2 × " + fnum(v.y) + " × √(1 + " + fnum(v.z) + "²)", val: P, unit: "m" },
          { eq: "R = A / P", sub: fnum(A) + " ÷ " + fnum(P), val: R, unit: "m" },
          { eq: "Q = (1/n) A R^(2/3) S^(1/2)", sub: "(1/" + fnum(v.n) + ") × " + fnum(A) + " × " + fnum(R) + "^(2/3) × " + fnum(v.S) + "^(1/2)", val: Q, unit: "m³/s" }
        ],
        out: { label: "التصرف Q", value: Q, unit: "m³/s" }
      };
    },

    "manning-y": function (v) {
      if (!(v.Q > 0 && v.b > 0 && v.n > 0 && v.S > 0 && v.z >= 0)) return { error: "manning" };
      function qOf(y) {
        var A = v.b * y + v.z * y * y, P = v.b + 2 * y * Math.sqrt(1 + v.z * v.z);
        return (1 / v.n) * A * Math.pow(A / P, 2 / 3) * Math.sqrt(v.S);
      }
      var lo = 1e-4, hi = 1;
      while (qOf(hi) < v.Q && hi < 100) hi *= 2;
      if (qOf(hi) < v.Q) return { error: "range" };
      for (var i = 0; i < 80; i++) {
        var mid = (lo + hi) / 2;
        if (qOf(mid) < v.Q) lo = mid; else hi = mid;
      }
      var y = (lo + hi) / 2;
      var A = v.b * y + v.z * y * y, P = v.b + 2 * y * Math.sqrt(1 + v.z * v.z);
      return {
        rows: [
          { eq: "حل عددي للمعادلة نفسها في y", sub: "بين 0 و" + fnum(hi, 2) + " م، 80 خطوة تنصيف", val: y, unit: "m" },
          { eq: "A = b y + z y²", sub: fnum(v.b) + " × " + fnum(y) + " + " + fnum(v.z) + " × " + fnum(y) + "²", val: A, unit: "m²" },
          { eq: "P = b + 2 y √(1 + z²)", sub: fnum(v.b) + " + 2 × " + fnum(y) + " × √(1 + " + fnum(v.z) + "²)", val: P, unit: "m" },
          { eq: "R = A / P", sub: fnum(A) + " ÷ " + fnum(P), val: A / P, unit: "m" },
          { eq: "Q = (1/n) A R^(2/3) S^(1/2)", sub: "تحقق: " + fnum(qOf(y)), val: qOf(y), unit: "m³/s" }
        ],
        out: { label: "العمق الطبيعي y", value: y, unit: "m" }
      };
    },

    "darcy-hf": function (v) {
      var D = v.D / 1000, eps = v.eps / 1000;
      if (!(v.Q > 0 && D > 0 && v.L > 0 && v.nu > 0 && v.g > 0)) return { error: "darcy" };
      var A = Math.PI * D * D / 4, V = v.Q / A, Re = V * D / v.nu;
      var f = 0.25 / Math.pow(Math.log10(eps / (3.7 * D) + 5.74 / Math.pow(Math.max(Re, 1e3), 0.9)), 2);
      var hf = f * (v.L / D) * V * V / (2 * v.g);
      return {
        rows: [
          { eq: "V = Q / A، A = πD²/4", sub: fnum(v.Q, 4) + " ÷ " + fnum(A, 5) + " (D = " + fnum(D, 3) + " م)", val: V, unit: "m/s" },
          { eq: "Re = V D / ν", sub: fnum(V, 3) + " × " + fnum(D, 3) + " ÷ " + fnum(v.nu, 7), val: Re, unit: "-" },
          { eq: "f = 0.25 / [ log10 ( ε/(3.7D) + 5.74/Re^(0.9) ) ]²", sub: "ε = " + fnum(eps, 5) + " م", val: f, unit: "-" },
          { eq: "hf = f (L/D) (V²/2g)", sub: fnum(f, 4) + " × (" + fnum(v.L) + "/" + fnum(D, 3) + ") × " + fnum(V, 3) + "²/(2×" + fnum(v.g, 2) + ")", val: hf, unit: "m" },
          { eq: "i = hf / L", sub: fnum(hf) + " ÷ " + fnum(v.L), val: hf / v.L, unit: "m/m" }
        ],
        out: { label: "فقد الاحتكاك hf", value: hf, unit: "m" },
        note: Re < 4000 ? "Re أقل من 4000: المعادلة المضطربة خارج نطاقها، والنتيجة إرشادية فقط." : ""
      };
    },

    "hw-hf": function (v) {
      var D = v.D / 1000;
      if (!(v.Q > 0 && D > 0 && v.L > 0 && v.C > 0)) return { error: "hw" };
      var A = Math.PI * D * D / 4, V = v.Q / A, R = D / 4;
      var S = Math.pow(V / (0.849 * v.C * Math.pow(R, 0.63)), 1 / 0.54);
      var hf = S * v.L;
      return {
        rows: [
          { eq: "V = Q / A، A = πD²/4", sub: fnum(v.Q, 4) + " ÷ " + fnum(A, 5), val: V, unit: "m/s" },
          { eq: "R = D / 4 (أنبوب ممتلئ)", sub: fnum(D, 3) + " ÷ 4", val: R, unit: "m" },
          { eq: "V = 0.849 C R^(0.63) S^(0.54)  ⇒  S", sub: "S = (V ÷ (0.849 × C × R^0.63))^(1/0.54)", val: S, unit: "m/m" },
          { eq: "hf = S × L", sub: fnum(S, 6) + " × " + fnum(v.L), val: hf, unit: "m" }
        ],
        out: { label: "فقد الاحتكاك hf", value: hf, unit: "m" }
      };
    },

    "continuity": function (v) {
      if (!(v.A1 > 0 && v.V1 > 0 && v.A2 > 0)) return { error: "cont" };
      var Q = v.A1 * v.V1, V2 = Q / v.A2;
      return {
        rows: [
          { eq: "Q = A₁ V₁", sub: fnum(v.A1) + " × " + fnum(v.V1), val: Q, unit: "m³/s" },
          { eq: "Q = A₁ V₁ = A₂ V₂  ⇒  V₂ = Q / A₂", sub: fnum(Q, 4) + " ÷ " + fnum(v.A2), val: V2, unit: "m/s" }
        ],
        out: { label: "السرعة V₂", value: V2, unit: "m/s" }
      };
    },

    "jump": function (v) {
      if (!(v.b > 0 && v.y1 > 0 && v.V1 > 0 && v.g > 0)) return { error: "jump" };
      var A = v.b * v.y1, T = v.b, D = A / T;
      var Fr = v.V1 / Math.sqrt(v.g * D);
      var ratio = 0.5 * (Math.sqrt(1 + 8 * Fr * Fr) - 1);
      var y2 = ratio * v.y1;
      return {
        rows: [
          { eq: "D = A / T", sub: fnum(A) + " ÷ " + fnum(T), val: D, unit: "m" },
          { eq: "Fr = V / √(g D)", sub: fnum(v.V1) + " ÷ √(" + fnum(v.g, 2) + " × " + fnum(D) + ")", val: Fr, unit: "-" },
          { eq: "y₂/y₁ = 0.5 ( √(1 + 8 Fr₁²) − 1 )", sub: "Fr₁ = " + fnum(Fr, 3), val: ratio, unit: "-" },
          { eq: "y₂ = (y₂/y₁) × y₁", sub: fnum(ratio, 4) + " × " + fnum(v.y1), val: y2, unit: "m" }
        ],
        out: { label: "العمق المترافق y₂", value: y2, unit: "m" }
      };
    },

    "seepage-pond": function (v) {
      if (!(v.Aw_water > 0 && v.dh > 0 && v.dt > 0 && v.Aw > 0)) return { error: "pond" };
      var q = (v.Aw_water * v.dh) / (v.dt * v.Aw);
      return {
        rows: [
          { eq: "q_s = (A_water × Δh) / (Δt × A_w)", sub: "(" + fnum(v.Aw_water) + " × " + fnum(v.dh) + ") ÷ (" + fnum(v.dt) + " × " + fnum(v.Aw) + ")", val: q, unit: "m³/m²/day" }
        ],
        out: { label: "معدل التسرب q_s", value: q, unit: "m³/m²/day" },
        note: "اطرح التبخر المقاس في الفترة نفسها، وإلا حسبته تسربًا (نص الفصل)."
      };
    },

    "gw-darcy": function (v) {
      if (!(v.K > 0 && v.dh > 0 && v.L > 0 && v.A > 0)) return { error: "gw" };
      var i = v.dh / v.L, Q = v.K * i * v.A;
      return {
        rows: [
          { eq: "i = Δh / L", sub: fnum(v.dh) + " ÷ " + fnum(v.L), val: i, unit: "-" },
          { eq: "Q = K · i · A", sub: fnum(v.K) + " × " + fnum(i, 6) + " × " + fnum(v.A), val: Q, unit: "m³/day" },
          { eq: "Q بالثانية", sub: fnum(Q, 4) + " ÷ 86,400", val: Q / 86400, unit: "m³/s" }
        ],
        out: { label: "التصرف Q", value: Q, unit: "m³/day" }
      };
    }
  };

  Tutor.compute = function (calcId, values) {
    var fn = RUN[calcId];
    if (!fn) return { error: "unknown" };
    /* the calculator's own declared defaults (g, ν) fill any field the
       question did not state, exactly as the form shows them */
    var calc = null;
    ((Tutor.data && Tutor.data.calcs) || []).forEach(function (c) { if (c.id === calcId) calc = c; });
    var v = {};
    if (calc) {
      calc.fields.forEach(function (f) {
        v[f.k] = values[f.k] !== undefined && isFinite(values[f.k]) ? values[f.k] : f.def;
      });
    } else {
      v = values;
    }
    var res = fn(v);
    if (res && res.error) return res;
    res.calcId = calcId;
    return res;
  };

  /* --------------------------------------------------------------- export */


/* ==========================================================================
   The page. Registered like every other page module: an empty <main>, and
   this renders into it. The answer shown is whatever Tutor.ask returned.
   ========================================================================== */
(function () {
  "use strict";
  var last = null;          /* the last result, kept across a language switch */
  var lastCalc = null;      /* the last calculator result */

  var SAMPLES = [
    { ar: "ما الفرق بين الفواقد الحقيقية والفواقد الظاهرة في شبكة المياه؟", en: "What is the difference between real and apparent losses in a water network?" },
    { ar: "ما هو العمق الحرج في القنوات المفتوحة ولماذا يهم؟", en: "What is critical depth in open channels and why does it matter?" },
    { ar: "قناة شبه منحرفة عرض قاعها 6 م وعمق الماء 1.2 م وميل الجوانب 1.5 ومعامل الخشونة 0.025 والميل 0.0004. ما التصرف؟",
      en: "A trapezoidal channel 6 m wide at the bed, water depth 1.2 m, side slope 1.5, roughness 0.025, slope 0.0004. What is the discharge?" },
    { ar: "فقد الاحتكاك في أنبوب: التصرف 0.03 متر مكعب في الثانية، والقطر 200 مم، والطول 500 متر، والخشونة 0.25 مم. ما الفقد؟",
      en: "Friction loss in a pipe: discharge 0.03 m3/s, diameter 200 mm, length 500 m, roughness 0.25 mm. What is the loss?" },
    { ar: "كيف يعمل التناضح العكسي في تحلية المياه؟", en: "How does reverse osmosis work in desalination?" },
    { ar: "كيف أبرمج متحكم Arduino لقياس منسوب الماء في خزان؟", en: "How do I program an Arduino to measure water level in a tank?" }
  ];

  /* the page's own samples are also the ones tools/tutor-test.js runs */
  Tutor.samples = SAMPLES;

  if (!window.App || !window.Pages) return;
  var App = window.App;
  var Pages = window.Pages;
  function T(a, e) { return App.lang === "ar" ? a : e; }
  function esc(s) { return App.esc(s); }

  function modeBanner() {
    return '<div class="tutor-mode">' +
      '<span class="tm-badge">' + T("وضع محلي", "Local mode") + "</span>" +
      '<span class="tm-badge">' + T("بحث في محتوى المنصة", "Searches the platform") + "</span>" +
      '<span class="tm-badge">' + T("لا نموذج لغوي", "No language model") + "</span>" +
      "<p>" + T("كل إجابة أدناه مقطع من فصل في هذه المنصة، بمعادلاته ومثاله المحلول ورابطه. لا يُكتب نص جديد هنا، ولا تُستنتج إجابة لم تُكتب في فصل. إن لم يكن السؤال في المحتوى، يقول ذلك ويسمّي أقرب الفصول.",
        "Every answer below is a passage from a chapter on this platform, with its equations, its worked example and its link. Nothing new is written here and no answer is inferred that a chapter does not state. When the question is not in the content, the page says so and names the nearest chapters.") + "</p></div>";
  }

  function formulaBlock(formulas, title) {
    if (!formulas || !formulas.length) return "";
    return '<div class="ta-eq"><h3>' + esc(title) + "</h3>" +
      formulas.map(function (f) {
        var cap = App.lang === "ar" ? f.ar : (f.en || f.ar);
        return '<div class="slide-formula"><div class="fx" dir="ltr">' +
          f.lines.map(function (l) { return App.math(l); }).join("<br>") + "</div>" +
          (cap ? '<span class="cap">' + esc(cap) + "</span>" : "") + "</div>";
      }).join("") + "</div>";
  }

  function chapterLine(ch) {
    var tr = App.lang === "ar" ? ch.trackAr : (ch.trackEn || ch.trackAr);
    return '<span class="ta-ch">' + T("الفصل ", "Chapter ") + '<span dir="ltr">' + ch.ch + "</span></span>" +
      '<span class="ta-dot">·</span><span>' + esc(tr) + "</span>" +
      '<span class="ta-dot">·</span><span>' + T("الفصل ", "chapter ") + '<span dir="ltr">' + ch.tch + "</span> " + T("في مساره", "in its track") + "</span>";
  }

  /* One block of a chapter's own text, set by its kind. */
  function blockHTML(b) {
    if (b.c === "h") return '<h4 class="ta-h">' + esc(b.s) + "</h4>";
    if (b.c === "f") return '<div class="ta-f" dir="ltr">' + App.math(b.s) + "</div>";
    if (b.c === "l") return '<p class="ta-li">' + esc(b.s) + "</p>";
    if (b.c === "c") return '<p class="ta-call">' + esc(b.s) + "</p>";
    if (b.c === "r") return '<p class="ta-row">' + esc(b.s) + "</p>";
    return "<p>" + esc(b.s) + "</p>";
  }

  function answerHTML(res) {
    if (!Tutor.data) return '<p class="tutor-err">' + T("فهرس المعلّم لم يُحمَّل.", "The tutor index did not load.") + "</p>";
    if (res.mode === "empty") return '<p class="tutor-hint">' + T("اكتب سؤالًا أولًا.", "Write a question first.") + "</p>";

    if (res.mode === "none") return noneHTML(res);

    var ch = res.chapter;
    var lvl = res.passage.l ? res.passage.l : 1;
    var lessonHref = ch.href + "&level=" + lvl;
    var kind = res.passage.k === "example" ? T("مثال محلول", "worked example")
      : (res.passage.k === "chapter" ? T("ملخص الفصل ومصطلحاته", "chapter summary and terms") : T("درس", "lesson"));

    var body = res.answer.map(blockHTML).join("");

    var shown = {};
    res.answer.forEach(function (b) { shown[b.c + "|" + b.s] = 1; });
    var restBlocks = res.answerFull.filter(function (b) { return !shown[b.c + "|" + b.s]; });
    var rest = restBlocks.length
      ? '<details class="ta-more"><summary>' + T("بقية المقطع كما كُتب", "the rest of the passage as written") + "</summary>" +
        restBlocks.map(blockHTML).join("") + "</details>"
      : "";

    var ex = res.example
      ? '<div class="ta-ex"><h3>' + T("المثال المحلول في الفصل نفسه", "The chapter's own worked example") + "</h3>" +
        '<p><a href="' + esc(res.example.href) + '">' + esc(res.example.title) + "</a></p>" +
        '<p class="muted">' + T("المثال مكتوب بالأرقام والخطوات داخل الفصل، لا هنا. الرابط يفتحه على مستواه.", "The example's numbers and steps live in the chapter, not here. The link opens it at its level.") + "</p></div>"
      : "";

    var others = res.others.length
      ? '<div class="ta-others"><h3>' + T("مقاطع أخرى من المنصة", "Other passages on the platform") + "</h3>" +
        res.others.map(function (o) {
          return '<article class="ta-other"><div class="tao-h"><a href="' + esc(o.chapter.href) + '">' + esc(App.lang === "ar" ? o.chapter.titleAr : (o.chapter.titleEn || o.chapter.titleAr)) + "</a>" +
            ' <span class="chip outline">' + T("فصل", "chapter") + ' <span dir="ltr">' + o.chapter.ch + "</span></span></div>" +
            '<p>' + esc(o.excerpt) + "</p></article>";
        }).join("") + "</div>"
      : "";

    var lib = res.library.length
      ? '<div class="ta-lib"><h3>' + T("من فهرس المكتبة (عناوين، ليست شرحًا)", "From the library index (titles, not explanations)") + "</h3><ul>" +
        res.library.map(function (it) {
          return "<li>" + (it.src ? '<a href="' + esc(it.src) + '" rel="noopener">' + esc(it.t) + "</a>" : esc(it.t)) +
            (it.sp ? ' <span class="muted">— ' + esc(it.sp) + "</span>" : "") + "</li>";
        }).join("") + "</ul></div>"
      : "";

    var why = '<details class="ta-why"><summary>' + T("كيف وصلتُ إلى هذا", "How this was found") + "</summary><p>" +
      T("بحثتُ بالكلمات: ", "Searched for: ") + (res.words || []).map(function (t) { return "<code>" + esc(t) + "</code>"; }).join(" ") +
      "</p><p>" + T("أعلى مقطع: ", "Best passage: ") + esc(res.passage.p) +
      " · " + T("درجة ", "score ") + '<span dir="ltr">' + Tutor.fnum(res.score, 2) + "</span>" +
      " · " + T("تغطية ", "coverage ") + '<span dir="ltr">' + Math.round(res.cover * 100) + "%</span>" +
      ". " + T("المقاطع تُرتَّب بمعيار BM25 على نص الفصول، لا بمعنى مُستنتج.", "Passages are ranked by BM25 over the chapter text, not by inferred meaning.") + "</p></details>";

    return '<div class="tutor-answer">' +
      '<div class="ta-head">' +
        '<div class="ta-meta">' + chapterLine(ch) + '<span class="ta-dot">·</span><span>' + esc(kind) + "</span></div>" +
        "<h2>" + esc(App.lang === "ar" ? ch.titleAr : (ch.titleEn || ch.titleAr)) + "</h2>" +
      "</div>" +
      '<div class="ta-body">' + body + "</div>" +
      rest +
      '<p class="ta-src">' + T("المصدر: ", "Source: ") + '<a href="' + esc(lessonHref) + '">' +
        T("الفصل ", "chapter ") + '<span dir="ltr">' + ch.ch + "</span> — " + esc(ch.titleAr) + " — " + T("المستوى ", "level ") + '<span dir="ltr">' + lvl + "</span></a></p>" +
      formulaBlock(res.formulas, T("معادلات الفصل كما وردت فيه", "The chapter's equations as printed")) +
      ex + lib + others + why +
      '<div class="ta-actions">' +
        '<a class="btn" href="' + esc(lessonHref) + '">' + T("افتح الدرس", "Open the lesson") + "</a>" +
        (res.example ? '<a class="btn ghost" href="' + esc(res.example.href) + '">' + T("المثال المحلول", "Worked example") + "</a>" : "") +
        (ch.bank ? '<a class="btn ghost" href="bank.html?topic=' + esc(ch.id) + '">' + T("بنك الفصل: ", "chapter bank: ") + App.fmt(ch.bank) + T(" سؤالًا", " questions") + "</a>" : "") +
      "</div></div>";
  }

  /* The counts printed under the question box. The full index is 1.3 MB and
     loads on demand, so this page reads them from data/tutor-meta.js, which the
     index build writes from the index's own meta. Before, the page fell back to
     its zero defaults and printed "الفهرس المحلي: 0 فصلًا" while the search page
     counted 155 chapters and 465 lessons. */
  function metaNow() {
    if (Tutor.data && Tutor.data.meta) return Tutor.data.meta;
    if (window.TUTOR_META) return window.TUTOR_META;
    return { chapters: 0, lessons: 0, examples: 0, bank: 0, library: 0 };
  }
  function indexLine(m) {
    return T("الفهرس المحلي: " + App.fmt(m.chapters) + " فصلًا · " + App.fmt(m.lessons) + " درسًا · " + App.fmt(m.examples) +
      " مثالًا محلولًا · " + App.fmt(m.bank) + " سؤالًا في البنك · " + App.fmt(m.library) + " عنوانًا في المكتبة.",
      "Local index: " + App.fmt(m.chapters) + " chapters · " + App.fmt(m.lessons) + " lessons · " + App.fmt(m.examples) +
      " worked examples · " + App.fmt(m.bank) + " bank questions · " + App.fmt(m.library) + " library titles.");
  }
  Tutor.paintIndex = function () {
    var el = document.getElementById("tutorIndex");
    if (!el) return;
    el.innerHTML = indexLine(metaNow());
  };

  function noneHTML(res) {
    var m = metaNow();
    var nearest = (res.nearest || []).map(function (n) {
      return '<article class="ta-other"><div class="tao-h"><a href="' + esc(n.chapter.href) + '">' +
        esc(App.lang === "ar" ? n.chapter.titleAr : (n.chapter.titleEn || n.chapter.titleAr)) + "</a>" +
        ' <span class="chip outline">' + T("فصل", "chapter") + ' <span dir="ltr">' + n.chapter.ch + "</span></span></div>" +
        (n.excerpt ? "<p>" + esc(n.excerpt) + "</p>" : "") + "</article>";
    }).join("");
    return '<div class="tutor-none">' +
      "<h2>" + T("هذا ليس في المنصة.", "This is not on the platform.") + "</h2>" +
      "<p>" + T("بحثتُ في " + App.fmt(m.chapters) + " فصلًا و" + App.fmt(m.lessons) + " درسًا و" + App.fmt(m.examples) +
        " مثالًا محلولًا و" + m.library + " عنوانًا في فهرس المكتبة، ولم أجد مقطعًا يجيب عن هذا السؤال. " +
        "لا أخمّن: لا يوجد نموذج لغوي على هذا الجهاز يكتب إجابة من عنده.",
        "I searched " + m.chapters + " chapters, " + App.fmt(m.lessons) + " lessons, " + m.examples +
        " worked examples and " + m.library + " library titles and found no passage that answers this question. " +
        "I do not guess: there is no language model on this device to write one.") + "</p>" +
      (nearest ? "<h3>" + T("أقرب ما وُجد، للمراجعة فقط", "The nearest passages, for reference only") + "</h3>" + nearest : "") +
      '<p class="ta-src">' + T("أقرب الفصول قد تكون بداية الطريق، لكنها لا تجيب السؤال كما كُتب.", "The nearest chapters may be a starting point, but they do not answer the question as asked.") + "</p>" +
      '<div class="ta-why">' + T("بحثتُ بالكلمات: ", "Searched for: ") +
        (res.words || []).map(function (t) { return "<code>" + esc(t) + "</code>"; }).join(" ") + "</div>" +
      "</div>";
  }

  function calcHTML(res) {
    var c = res.calc;
    if (!c) return "";
    var caps = c.captions || [];
    var form = c.fields.map(function (f) {
      var v = c.values[f.k];
      if (v === undefined && f.def !== undefined) v = f.def;
      return '<label class="tc-field"><span>' + esc(App.lang === "ar" ? f.ar : f.en) +
        ' <i class="unit">' + esc(f.unit) + "</i></span>" +
        '<input type="text" inputmode="decimal" data-k="' + esc(f.k) + '" value="' + (v === undefined ? "" : esc(String(v))) + '"></label>';
    }).join("");
    return '<div class="tutor-calc">' +
      '<div class="tc-head"><span class="tm-badge">' + T("حساب", "Calculation") + "</span>" +
      "<h3>" + esc(App.lang === "ar" ? c.ar : c.en) + "</h3></div>" +
      "<p>" + T("السؤال يطابق معادلة في الفصل " + c.ch + " (" + c.titleAr + "). القيم أدناه من سؤالك حين ذُكرت، والنتيجة تُحسب بالمعادلة نفسها كما هي مكتوبة في الفصل.",
        "The question matches an equation in chapter " + c.ch + " (" + c.titleAr + "). The values below come from your question where it stated them, and the result is computed with the same equation as printed in the chapter.") + "</p>" +
      formulaBlock(c.formula.map(function (l, i) { return { lines: [l], ar: (caps[i] || {}).ar || "", en: (caps[i] || {}).en || "" }; }),
        T("المعادلة من الفصل", "The equation from the chapter")) +
      '<form class="tc-form" id="tcForm">' + form +
        '<button class="btn" type="submit">' + T("احسب", "Compute") + "</button></form>" +
      '<div id="tcOut" class="tc-out"></div>' +
      '<p class="ta-src">' + T("المعادلة والرموز من ", "Equation and symbols from ") +
        '<a href="' + esc(c.href) + '">' + T("الفصل " + c.ch, "chapter " + c.ch) + "</a>. " +
        T("الخطوات تعرض التعويض بالأرقام، لا أكثر.", "The steps show the substitution, nothing more.") + "</p></div>";
  }

  function calcOutHTML(c, out) {
    if (!out) return "";
    if (out.error) {
      var msg = {
        manning: T("تحتاج b وy وn وS أكبر من صفر، وz صفرًا أو أكثر.", "b, y, n and S must be above zero; z may be zero."),
        darcy: T("تحتاج Q وD وL وν وg أكبر من صفر.", "Q, D, L, ν and g must be above zero."),
        hw: T("تحتاج Q وD وL وC أكبر من صفر.", "Q, D, L and C must be above zero."),
        cont: T("تحتاج A₁ وV₁ وA₂ أكبر من صفر.", "A₁, V₁ and A₂ must be above zero."),
        jump: T("تحتاج b وy₁ وV₁ وg أكبر من صفر.", "b, y₁, V₁ and g must be above zero."),
        pond: T("تحتاج A_water وΔh وΔt وA_w أكبر من صفر.", "A_water, Δh, Δt and A_w must be above zero."),
        gw: T("تحتاج K وΔh وL وA أكبر من صفر.", "K, Δh, L and A must be above zero."),
        range: T("لا حل في المدى المحسوب؛ راجع القيم.", "No solution in the searched range; check the values.")
      }[out.error] || T("قيم غير كافية.", "Not enough values.");
      return '<p class="tc-err">' + esc(msg) + "</p>";
    }
    var rows = out.rows.map(function (r) {
      return "<tr><td><span dir=\"ltr\">" + App.math(r.eq) + "</span></td><td><span dir=\"ltr\">" + esc(r.sub) + "</span></td>" +
        '<td class="tc-val"><span dir="ltr">' + esc(Tutor.fnum(r.val, 4)) + "</span> <i>" + esc(r.unit) + "</i></td></tr>";
    }).join("");
    return '<div class="tc-result"><div class="tc-out-main">' + esc(out.out.label) + ": " +
      '<b dir="ltr">' + esc(Tutor.fnum(out.out.value, 4)) + "</b> <i>" + esc(out.out.unit) + "</i></div>" +
      '<table class="tc-table"><thead><tr><th>' + T("المعادلة", "Equation") + "</th><th>" + T("التعويض", "Substitution") +
      "</th><th>" + T("الناتج", "Result") + "</th></tr></thead><tbody>" + rows + "</tbody></table>" +
      (out.note ? '<p class="tc-note">' + esc(out.note) + "</p>" : "") +
      '<p class="ta-src">' + T("المعادلة من ", "Equation from ") + '<a href="' + esc(c.href) + '">' +
      T("الفصل " + c.ch, "chapter " + c.ch) + "</a>. " +
      T("القيم الافتراضية مثل g وν تُكتب في الحقول ويُمكن تغييرها.", "Defaults such as g and ν are shown in the fields and can be changed.") + "</p></div>";
  }

  function resultHTML(res) {
    if (!res) return "";
    var calc = calcHTML(res);
    return calc + (res.mode === "answer" ? answerHTML(res) : (res.mode === "none" ? noneHTML(res) : answerHTML(res)));
  }

  Pages.tutor = {
    render: function () {
      var m = metaNow();
      var q = last ? last.q : "";
      return '<div class="page-head"><div class="wrap">' +
          "<h1>" + T("اسأل المهندس", "Ask the engineer") + "</h1>" +
          '<p class="lede">' + T("سؤال في منهج المنصة، وإجابته من فصولها: المقطع الذي يجيب، ومعادلته، ومثاله المحلول، ورابط درسه.",
            "A question from the platform's curriculum, answered from its chapters: the passage that answers, its equation, its worked example and the link to the lesson.") + "</p>" +
        "</div></div>" +
        '<section class="section tight"><div class="wrap">' +
          modeBanner() +
          '<form class="tutor-form" id="tutorForm">' +
            '<label class="sr-only" for="tutorQ">' + T("سؤالك", "Your question") + "</label>" +
            '<textarea id="tutorQ" rows="2" placeholder="' + T("اكتب سؤالك كما تسأله: ما الفرق بين الفواقد الحقيقية والظاهرة؟", "Ask it as you would ask a person: what is the difference between real and apparent losses?") + '">' + esc(q) + "</textarea>" +
            '<button class="btn" type="submit">' + T("ابحث في المنصة", "Search the platform") + "</button>" +
          "</form>" +
          '<div class="tutor-samples"><span class="ts-l">' + T("أسئلة للتجربة:", "Try one:") + "</span>" +
            SAMPLES.map(function (s, i) {
              return '<button type="button" class="ts-chip" data-i="' + i + '">' + esc(App.lang === "ar" ? s.ar : s.en) + "</button>";
            }).join("") + "</div>" +
          '<div id="tutorOut" class="tutor-out" aria-live="polite">' + resultHTML(last) + "</div>" +
          '<p class="tutor-index" id="tutorIndex">' + indexLine(m) + "</p>" +
          '<p class="tutor-index">' + T("إن لم يجد البحث جوابًا فسجّل سؤالك في ", "If the search finds no answer, write the question on ") +
            '<a href="ask.html">' + T("لوحة الأسئلة", "the question board") + "</a>.</p>" +
        "</div></section>";
    },

    after: function () {
      var form = document.getElementById("tutorForm");
      var input = document.getElementById("tutorQ");
      var out = document.getElementById("tutorOut");

      function run(q) {
        last = Tutor.ask(q, { lang: App.lang });
        lastCalc = null;
        /* loading the index rebuilds the page, so the box is looked up again */
        var box = document.getElementById("tutorOut") || out;
        out = box;
        box.innerHTML = resultHTML(last);
        bindCalc();
        if (last.calc && last.calc.ready) {
          var vals = {};
          last.calc.fields.forEach(function (f) {
            var v = last.calc.values[f.k];
            vals[f.k] = (v === undefined ? f.def : v);
          });
          showCalc(vals);
        }
      }

      Tutor.runQuery = run;

      function showCalc(vals) {
        var box = document.getElementById("tcOut");
        if (!box || !last || !last.calc) return;
        lastCalc = Tutor.compute(last.calc.id, vals);
        box.innerHTML = calcOutHTML(last.calc, lastCalc);
      }

      function bindCalc() {
        var cf = document.getElementById("tcForm");
        if (!cf) return;
        cf.addEventListener("submit", function (e) {
          e.preventDefault();
          var vals = {};
          Array.prototype.forEach.call(cf.querySelectorAll("input[data-k]"), function (inp) {
            var v = parseFloat(String(inp.value).replace(",", "."));
            if (isFinite(v)) vals[inp.getAttribute("data-k")] = v;
          });
          showCalc(vals);
        });
      }

      if (form) form.addEventListener("submit", function (e) {
        e.preventDefault();
        var q = (input.value || "").trim();
        if (!q) { input.focus(); return; }
        if (!Tutor.__loaded) {
          out.innerHTML = '<div class="tutor-wait" role="status">' +
            T("بنجهّز الفهرس… سؤالك هيتنفّذ أول ما يوصل.", "Preparing the index… your question runs as soon as it arrives.") + "</div>";
          window.__tutorPending = q;
          if (window.rafidEnsureTutorData) window.rafidEnsureTutorData(function () { Tutor.__flush(); });
          return;
        }
        run(q);
        if (window.history && history.replaceState) {
          try { history.replaceState(null, "", "tutor.html?q=" + encodeURIComponent(q)); } catch (err) {}
        }
      });

      Array.prototype.forEach.call(document.querySelectorAll(".ts-chip"), function (b) {
        b.addEventListener("click", function () {
          var s = SAMPLES[parseInt(b.getAttribute("data-i"), 10)];
          if (!s) return;
          input.value = App.lang === "ar" ? s.ar : s.en;
          run(input.value);
        });
      });

      bindCalc();
      if (last && last.mode !== "empty" && last.calc && lastCalc) {
        var box = document.getElementById("tcOut");
        if (box) box.innerHTML = calcOutHTML(last.calc, lastCalc);
      }

      function want() {
        if (Tutor.__loaded) return;
        if (window.rafidEnsureTutorData) window.rafidEnsureTutorData(function () { Tutor.__flush(); });
      }
      if (input) {
        input.addEventListener("pointerdown", function () {
          if (Tutor.__loaded) return;
          out.innerHTML = '<div class="tutor-wait" role="status">' + T("بنجهّز الفهرس…", "Preparing the index…") + "</div>";
          want();
        });
      }
      if (!Tutor.__loaded && App.qs("q")) { out.innerHTML = '<div class="tutor-wait" role="status">' + T("بنجهّز الفهرس…", "Preparing the index…") + "</div>"; want(); }

      var q0 = App.qs("q");
      if (q0 && !last) { input.value = q0; run(q0); }
      else if (input && !input.value) input.focus();
    }
  };

  /* The index is 1.3 MB. The page loads without it and asks for it the moment the
     learner reaches for the question box; a question sent before it lands waits in
     one slot and runs the instant it does. A lost question is worse than a wait. */
  Tutor.__loaded = false;
  Tutor.__flush = function () {
    if (!window.TUTOR_INDEX) return false;
    if (!Tutor.__loaded) { Tutor.load(window.TUTOR_INDEX); Tutor.__loaded = true; if (Tutor.paintIndex) Tutor.paintIndex(); }
    if (window.__tutorPending && Tutor.runQuery) {
      var q = window.__tutorPending; window.__tutorPending = null;
      Tutor.runQuery(q);
    }
    return true;
  };
  if (window.TUTOR_INDEX) Tutor.__flush();
})();

  root.Tutor = Tutor;
  if (typeof module === "object" && module.exports) module.exports = Tutor;
})(typeof window !== "undefined" ? window : globalThis);
