/* ==========================================================================
   مَجْرَى · نواة البحث الموحّد (Rafid unified search core)

   ملف واحد يعمل في مكانين: المتصفح (window.RafidSearch) ومولّد الفهرس في
   Node (module.exports). التطبيع العربي مكتوب هنا مرة واحدة، فيستخدمه
   المولّد والمتصفح معًا، فلا يحدث أن يُفهرَس بنص ويُبحَث بنص آخر.

   الفهرس المقلوب يُبنى مرة واحدة عند التحميل، والبحث بعده يجمع قوائم
   معرّفات ويتقاطعها، لا يمرّ على كل الوثائق.
   ========================================================================== */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.RafidSearch = api;
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this), function () {
  "use strict";

  var DIACRITIC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  var AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
  var FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
  var PREFIX_MAX = 48;          // أقصى عدد كلمات تُوسَّع إليها بادئة
  var MIN_TERM = 2;

  /* ---------------------------------------------------------------- تطبيع */
  function normalize(s) {
    if (s === undefined || s === null) return "";
    s = String(s);
    if (s.normalize) s = s.normalize("NFKC");
    s = s.replace(DIACRITIC, "");
    s = s.replace(/[٠-٩]/g, function (d) { return "0123456789".charAt(AR_DIGITS.indexOf(d)); });
    s = s.replace(/[۰-۹]/g, function (d) { return "0123456789".charAt(FA_DIGITS.indexOf(d)); });
    s = s.replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ة/g, "ه");
    s = s.replace(/گ/g, "ك").replace(/پ/g, "ب").replace(/ڤ/g, "ف").replace(/چ/g, "ج").replace(/ژ/g, "ز");
    s = s.toLowerCase();
    s = s.replace(/[^\w\u0600-\u06FF]+/g, " ");
    return s.replace(/\s+/g, " ").trim();
  }

  function tokenize(s) {
    var n = normalize(s), parts = n ? n.split(" ") : [], out = [], i;
    for (i = 0; i < parts.length; i++) if (parts[i].length >= MIN_TERM) out.push(parts[i]);
    return out;
  }

  /* جذور خفيفة: «مضخات» تجد «مضخة»، و«السيول» تجد «سيول» */
  function variants(t) {
    var v = [t];
    if (t.length > 4 && t.indexOf("ال") === 0) v.push(t.slice(2));
    if (t.length > 4 && /(ات|ين|ون)$/.test(t)) v.push(t.replace(/(ات|ين|ون)$/, ""));
    if (t.length > 3 && /ه$/.test(t)) v.push(t.slice(0, -1));
    var out = [], i;
    for (i = 0; i < v.length; i++) if (v[i].length >= MIN_TERM && out.indexOf(v[i]) === -1) out.push(v[i]);
    return out;
  }

  /* --------------------------------------------------------------- الفهرس */
  /* وثيقة = ["العنوان","الرابط","النوع","السطر التوضيحي","نص عربي","نص إنجليزي"] */
  function buildIndex(docs, meta) {
    var ix = { v: 1, meta: meta || {}, docs: [], post: Object.create(null), keys: null, n: 0 };
    var i, d, tn, cn, an, en, all, seen, t, j;
    for (i = 0; i < docs.length; i++) {
      d = docs[i];
      tn = normalize(d[0]);
      cn = normalize(d[3]);
      an = normalize(d[4]);
      en = normalize(d[5]);
      ix.docs.push({ t: d[0], u: d[1], ty: d[2], c: d[3], tn: tn, cn: cn, an: an, en: en });
      all = tn + " " + cn + " " + an + " " + en;
      seen = Object.create(null);
      var toks = all.split(" ");
      for (j = 0; j < toks.length; j++) {
        t = toks[j];
        if (!t || t.length < MIN_TERM || seen[t]) continue;
        seen[t] = 1;
        if (!ix.post[t]) ix.post[t] = [];
        ix.post[t].push(i);
        /* الجذور الخفيفة تُفهرَس أيضًا، فكلمة «السيول» في النص تجدها «سيول» في البحث */
        var stems = variants(t);
        for (var m = 0; m < stems.length; m++) {
          if (stems[m] === t) continue;
          if (!ix.post[stems[m]]) ix.post[stems[m]] = [];
          ix.post[stems[m]].push(i);
        }
      }
    }
    ix.n = ix.docs.length;
    ix.keys = Object.keys(ix.post).sort();
    return ix;
  }

  /* أول موضع في مصفوفة مفروزة >= الهدف */
  function lowerBound(arr, target) {
    var lo = 0, hi = arr.length;
    while (lo < hi) {
      var mid = (lo + hi) >> 1;
      if (arr[mid] < target) lo = mid + 1; else hi = mid;
    }
    return lo;
  }

  /* قاموس المصطلحات: صف = [إنجليزي، عربي، عربي…] وكل صيغه تُعتبر مترادفة */
  function buildGlossary(rows) {
    var g = Object.create(null), i, j, k, forms, f;
    for (i = 0; i < (rows || []).length; i++) {
      forms = [];
      for (j = 0; j < rows[i].length; j++) {
        f = normalize(rows[i][j]);
        if (f && forms.indexOf(f) === -1) forms.push(f);
      }
      for (j = 0; j < forms.length; j++) {
        if (!g[forms[j]]) g[forms[j]] = [];
        for (k = 0; k < forms.length; k++) if (g[forms[j]].indexOf(forms[k]) === -1) g[forms[j]].push(forms[k]);
      }
    }
    return g;
  }

  function postingsFor(ix, term, expand, extra) {
    var out = [], seen = Object.create(null), i, j, ids;
    var forms = variants(term);
    if (extra) for (i = 0; i < extra.length; i++) if (forms.indexOf(extra[i]) === -1) forms.push(extra[i]);
    for (i = 0; i < forms.length; i++) {
      if (forms[i].indexOf(" ") !== -1) {
        /* صيغة من كلمتين (مثل «شح المياه»): تُطابق متجاورة لا كلمة واحدة */
        ids = phraseIds(ix, forms[i]);
      } else {
        ids = ix.post[forms[i]];
      }
      if (ids) for (j = 0; j < ids.length; j++) if (!seen[ids[j]]) { seen[ids[j]] = 1; out.push(ids[j]); }
    }
    if (expand) {
      var k = lowerBound(ix.keys, term), stop = Math.min(ix.keys.length, k + PREFIX_MAX), key, hit;
      for (i = k; i < stop; i++) {
        key = ix.keys[i];
        if (key.indexOf(term) !== 0) break;
        hit = ix.post[key];
        for (j = 0; j < hit.length; j++) if (!seen[hit[j]]) { seen[hit[j]] = 1; out.push(hit[j]); }
      }
    }
    out.sort(function (a, b) { return a - b; });
    return out;
  }

  function intersect(a, b) {
    var out = [], i = 0, j = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { out.push(a[i]); i++; j++; }
      else if (a[i] < b[j]) i++; else j++;
    }
    return out;
  }

  function union(a, b) {
    var out = [], i = 0, j = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { out.push(a[i]); i++; j++; }
      else if (a[i] < b[j]) out.push(a[i++]);
      else out.push(b[j++]);
    }
    while (i < a.length) out.push(a[i++]);
    while (j < b.length) out.push(b[j++]);
    return out;
  }

  /* درجة الكلمة داخل نص: 4 كلمة تامة، 3 بداية كلمة، 1 داخل الكلمة */
  function wordScore(text, term) {
    if (!text) return 0;
    var i = text.indexOf(term), best = 0;
    while (i >= 0) {
      if (i === 0 || text.charCodeAt(i - 1) === 32) {
        return text.length === term.length ? 4 : 3;
      }
      best = 1;
      i = text.indexOf(term, i + 1);
    }
    return best;
  }

  var TYPE_WEIGHT = {
    lesson: 1.2, project: 1.12, volume: 1.08, library: 1.06, reference: 1.04,
    track: 1.0, level: 0.98, question: 0.92
  };

  function scoreDoc(doc, terms, phrase, extras) {
    var total = 0, i, forms, best, a, w = TYPE_WEIGHT[doc.ty] || 1;
    for (i = 0; i < terms.length; i++) {
      forms = variants(terms[i]);
      if (extras && extras[i]) {
        for (var x = 0; x < extras[i].length; x++) {
          if (forms.indexOf(extras[i][x]) === -1) forms.push(extras[i][x]);
        }
      }
      best = 0;
      for (var j = 0; j < forms.length; j++) {
        a = wordScore(doc.tn, forms[j]) * 5 + wordScore(doc.cn, forms[j]) * 2 +
            wordScore(doc.an, forms[j]) * 1.4 + wordScore(doc.en, forms[j]) * 1.4;
        if (a > best) best = a;
      }
      if (!best) return 0;
      total += best;
    }
    if (phrase && doc.tn.indexOf(phrase) !== -1) total += 14;
    else if (phrase && (doc.an.indexOf(phrase) !== -1 || doc.en.indexOf(phrase) !== -1)) total += 6;
    return total * w;
  }

  function now() {
    return (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
  }

  /* البحث: كل الكلمات مطلوبة؛ وإن لم يوجد تقاطع نعيد اتحادها بعلامة loose */
  /* عبارة من كلمتين فأكثر (مثل «شح المياه»): تقاطع كلماتها ثم التأكد من ورودها
     متجاورة في نص المستند. تُستخدم لتوسيع القاموس فقط، فلا تُثقل البحث العادي. */
  function phraseIds(ix, phrase) {
    var parts = phrase.split(" ").filter(Boolean), i, j, ids, cur = null, out = [], d;
    if (parts.length < 2) return out;
    for (i = 0; i < parts.length; i++) {
      ids = ix.post[parts[i]] || [];
      cur = cur === null ? ids.slice() : intersect(cur, ids);
      if (!cur.length) return out;
    }
    for (j = 0; j < cur.length; j++) {
      d = ix.docs[cur[j]];
      if (d.an.indexOf(phrase) !== -1 || d.en.indexOf(phrase) !== -1 || d.tn.indexOf(phrase) !== -1) out.push(cur[j]);
    }
    return out;
  }

  function search(ix, q, opts) {
    opts = opts || {};
    var t0 = now();
    var terms = tokenize(q);
    var res = { hits: [], terms: terms, took: 0, loose: false, missing: "" };
    if (!ix || !terms.length) { res.took = now() - t0; return res; }

    var gloss = opts.glossary || null;
    /* عبارة كاملة مسجّلة في القاموس («soil mechanics»، «bill of quantities»)
       تُبحث كوحدة واحدة، فلا تسقط لأن كلمة فيها ليست في القاموس */
    var whole = normalize(String(q || "").replace(/\s+/g, " ").trim());
    if (gloss && whole.indexOf(" ") !== -1 && gloss[whole]) { terms = [whole]; res.terms = terms; }
    var sets = [], extras = [], i;
    for (i = 0; i < terms.length; i++) {
      var ex = gloss ? gloss[terms[i]] : null;
      extras.push(ex || null);
      var ids = postingsFor(ix, terms[i], true, ex);
      if (ex) {
        for (var q = 0; q < ex.length; q++) {
          if (ex[q].indexOf(" ") === -1) continue;
          var pid = phraseIds(ix, ex[q]);
          for (var z = 0; z < pid.length; z++) if (ids.indexOf(pid[z]) === -1) ids.push(pid[z]);
        }
        ids.sort(function (a, b) { return a - b; });
      }
      if (!ids.length) { res.missing = terms[i]; res.took = now() - t0; return res; }
      sets.push(ids);
    }
    var cand = sets[0];
    for (i = 1; i < sets.length && cand.length; i++) cand = intersect(cand, sets[i]);

    if (!cand.length && sets.length > 1) {
      res.loose = true;
      cand = sets[0];
      for (i = 1; i < sets.length; i++) cand = union(cand, sets[i]);
    }

    var phrase = terms.join(" ");
    var scored = [], k, doc, s;
    for (k = 0; k < cand.length; k++) {
      doc = ix.docs[cand[k]];
      s = scoreDoc(doc, terms, phrase, extras);
      if (res.loose) s *= 0.6;
      if (s > 0) scored.push({ i: cand[k], s: s });
    }
    scored.sort(function (a, b) { return b.s - a.s || a.i - b.i; });
    res.hits = scored.slice(0, opts.limit || 60);
    res.total = scored.length;
    res.took = now() - t0;
    return res;
  }

  /* -------------------------------------------------------- تظليل العنوان */
  function normMap(s) {
    var out = "", map = [], i, ch, c;
    for (i = 0; i < s.length; i++) {
      ch = s.charAt(i);
      if (/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/.test(ch)) continue;
      if ("أإآٱ".indexOf(ch) >= 0) c = "ا";
      else if (ch === "ى") c = "ي";
      else if (ch === "ؤ") c = "و";
      else if (ch === "ئ") c = "ي";
      else if (ch === "ة") c = "ه";
      else c = ch.toLowerCase();
      out += c; map.push(i);
    }
    return { n: out, map: map };
  }

  function escapeHtml(s) {
    return String(s === undefined || s === null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function highlight(title, terms) {
    if (!terms || !terms.length) return escapeHtml(title);
    var m = normMap(title), pats = [], i, j, forms;
    for (i = 0; i < terms.length; i++) {
      forms = variants(terms[i]);
      for (j = 0; j < forms.length; j++) if (forms[j].length >= 3 && pats.indexOf(forms[j]) === -1) pats.push(forms[j]);
    }
    var ranges = [];
    for (i = 0; i < pats.length; i++) {
      var at = m.n.indexOf(pats[i]);
      while (at >= 0) {
        ranges.push([m.map[at], m.map[Math.min(at + pats[i].length - 1, m.map.length - 1)] + 1]);
        at = m.n.indexOf(pats[i], at + pats[i].length);
      }
    }
    if (!ranges.length) return escapeHtml(title);
    ranges.sort(function (a, b) { return a[0] - b[0]; });
    var merged = [ranges[0]], k;
    for (k = 1; k < ranges.length; k++) {
      var last = merged[merged.length - 1];
      if (ranges[k][0] <= last[1]) last[1] = Math.max(last[1], ranges[k][1]);
      else merged.push(ranges[k]);
    }
    var html = "", pos = 0;
    for (k = 0; k < merged.length; k++) {
      html += escapeHtml(title.slice(pos, merged[k][0])) + "<mark>" + escapeHtml(title.slice(merged[k][0], merged[k][1])) + "</mark>";
      pos = merged[k][1];
    }
    return html + escapeHtml(title.slice(pos));
  }

  return {
    version: "1.0",
    normalize: normalize,
    tokenize: tokenize,
    variants: variants,
    buildIndex: buildIndex,
    buildGlossary: buildGlossary,
    search: search,
    highlight: highlight,
    escapeHtml: escapeHtml
  };
});
