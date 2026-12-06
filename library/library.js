/* ==========================================================================
   مَجْرَى · المكتبة الهندسية — وحدة مستقلة، بلا أي مكتبة خارجية.
   تقرأ الفهرس من window.RAFID_LIBRARY (library-index.js) أو من
   library-index.json عبر fetch، وتعمل من القرص مباشرة بلا سيرفر.
   ========================================================================== */
(function () {
  "use strict";

  /* --------------------------------------------------------------- إعدادات */
  var CONFIG = {
    siteBase: "../",          // جذر الموقع، لروابط المسارات لاحقًا
    pageSize: 36,             // عدد النتائج في كل دفعة
    showDriveCopies: false,   // true = يجلب library-index.local.json ويظهر نسخ Drive
    storeKey: "rafid_lib_lang"
  };

  /* ------------------------------------------------------------ نصوص الواجهة */
  var UI = {
    ar: {
      h1: "المكتبة الهندسية",
      lede: "كل ما في المكتبة في مكان واحد: كتب ومراجع وأكواد ومواصفات وشيتات ورسومات ومشروعات وبرامج. ابحث بالعربية أو الإنجليزية، وصفِّ بالتخصص والنوع والحقوق. الفهرس بيانات الكتب، لا ملفاتها.",
      search_ph: "ابحث: الكود المصري للخرسانة، سيول، شيتات، water, pump",
      lbl_spec: "التخصص", lbl_lic: "الحقوق", lbl_sort: "الترتيب",
      sort_az: "أبجدي", sort_sp: "التخصص", sort_mb: "الأكبر حجمًا", sort_p: "الأكثر صفحات",
      all_types: "كل الأنواع", all_specs: "كل التخصصات", all_lic: "كل الحقوق",
      reset: "مسح الفلاتر",
      count_one: "عمل واحد", count_many: "عملًا", count_of: "من",
      more: "المزيد", more_left: "باقٍ",
      empty_p: "لا نتيجة بهذا البحث.", empty_hint: "جرّب كلمة أقصر، أو امسح التصفية، أو ابحث باسم المؤلف أو الكود مثل «101» أو «ECP».",
      src: "صفحة المصدر", page: "صفحة الوصف", drive: "نسختي في Drive", none: "بلا رابط عام",
      pages: "صفحة", mb: "MB", parts: "أجزاء", part1: "ملف واحد",
      nav_home: "الرئيسية", nav_tracks: "المسارات", nav_library: "المكتبة الهندسية", nav_search: "البحث",
      brand_sub: "شعبة الري والهيدروليكا",
      foot_note: "الفهرس مولَّد من فهرس مكتبتك نفسه ومن قائمة ملفات مجلد Drive، ويُعاد توليده بأمر واحد عند إضافة ملفات (انظر README).",
      foot_p: "شعبة الري والهيدروليكا. المحتوى المكتوب لهذه المنصة، والكتب تُذكر كمراجع لا تُنسخ.",
      foot_rights: "الفهرس بيانات لا ملفات · الحقوق محفوظة لأصحابها",
      stat_items: "عملًا في الفهرس", stat_specs: "تخصصًا", stat_types: "نوعًا", stat_nofile: "صفحة بلا ملف",
      notice: "<b>لا ملفات على الموقع.</b> هذا فهرس: عنوان، وتخصص، ونوع، وعدد صفحات، ورابط صفحة العمل عند مصدره. الكتب نفسها في مكتبتك الشخصية ولا يستضيفها الموقع ولا يشير إلى نسخة منها. حيث الحقوق غير واضحة، مكتوب ذلك على الصف نفسه.",
      hydra_missing: "<b>ما لا تحويه المكتبة:</b> لا يوجد فيها كتاب هيدروليكا نظري (مانينغ، دارسي، منحنيات المضخات، القناة المفتوحة). تغطيتها للمياه هي الشبكات والصرف والسيول والهيدرولوجيا وتنفيذ الأعمال. الهيدروليكا النظرية في مجلدات المنصة ودروسها، لا هنا."
    },
    en: {
      h1: "Engineering library",
      lede: "Everything the library holds in one place: books, references, codes, specifications, sheets, drawings, projects and software. Search in Arabic or English and filter by specialty, type and rights. This is the index of the books, not the books.",
      search_ph: "Search: concrete code, floods, sheets, water, pump",
      lbl_spec: "Specialty", lbl_lic: "Rights", lbl_sort: "Sort",
      sort_az: "A–Z", sort_sp: "Specialty", sort_mb: "Largest", sort_p: "Most pages",
      all_types: "All types", all_specs: "All specialties", all_lic: "All rights",
      reset: "Clear filters",
      count_one: "item", count_many: "items", count_of: "of",
      more: "Load more", more_left: "left",
      empty_p: "Nothing matches that search.", empty_hint: "Try a shorter word, clear the filters, or search an author or a code number such as 101 or ECP.",
      src: "Source page", page: "Description page", drive: "My Drive copy", none: "No public link",
      pages: "pages", mb: "MB", parts: "parts", part1: "one file",
      nav_home: "Home", nav_tracks: "Tracks", nav_library: "Library", nav_search: "Search",
      brand_sub: "Irrigation & Hydraulics Section",
      foot_note: "The index is generated from your own catalogue and a listing of the Drive folder; one command regenerates it when files are added (see README).",
      foot_p: "Irrigation & Hydraulics Section. The written content belongs to this platform; books are cited as references, never copied.",
      foot_rights: "An index, not files · rights remain with their owners",
      stat_items: "items indexed", stat_specs: "specialties", stat_types: "types", stat_nofile: "pages with no file",
      notice: "<b>No files here.</b> This is an index: title, specialty, type, page count, and a link to the item's page at its source. The books themselves sit in your personal library; the site neither hosts them nor links to a copy. Where the rights are unclear, the row says so.",
      hydra_missing: "<b>What the library does not hold:</b> it has no theoretical hydraulics text (Manning, Darcy, pump curves, open channel). Its water coverage is networks, drainage, stormwater, hydrology and site work. The theory lives in the platform's own volumes and lessons, not here."
    }
  };

  var lang = "ar";
  var D = null;              // بيانات الفهرس
  var ITEMS = [];            // العناصر مع حقل بحث محسوب
  var state = { q: "", ty: "", sp: "", lic: "", sort: "az", shown: 0 };
  var filtered = [];
  var T = UI.ar;

  /* ------------------------------------------------------------ أدوات نصية */
  var DIACRITIC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/;

  function norm(s) {
    s = String(s == null ? "" : s).normalize ? String(s).normalize("NFKC") : String(s);
    s = s.replace(/[٠-٩]/g, function (d) { return "0123456789"["٠١٢٣٤٥٦٧٨٩".indexOf(d)]; });
    s = s.replace(DIACRITIC, "");
    s = s.replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ة/g, "ه");
    s = s.toLowerCase().replace(/[^\w\u0600-\u06FF]+/g, " ");
    return s.replace(/\s+/g, " ").trim();
  }

  /* تطبيع مع خريطة للفهرسة: يسمح بتظليل الكلمة في العنوان الأصلي */
  function normMap(s) {
    var out = "", map = [], i, ch, c;
    for (i = 0; i < s.length; i++) {
      ch = s.charAt(i);
      if (DIACRITIC.test(ch)) continue;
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

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* درجة الكلمة: 4 كلمة تامة، 3 بداية كلمة، 1 داخل الكلمة، 0 لا شيء */
  function wordScore(text, term) {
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

  /* جذور خفيفة: «مضخات» تجد «مضخة»، و«السيول» تجد «سيول» */
  function variants(t) {
    var v = [t];
    if (t.indexOf("ال") === 0 && t.length > 4) v.push(t.slice(2));
    if (/(ات|ين|ون)$/.test(t) && t.length > 4) v.push(t.replace(/(ات|ين|ون)$/, ""));
    if (/ه$/.test(t) && t.length > 3) v.push(t.slice(0, -1));
    return v;
  }

  function terms(q) {
    var n = norm(q).split(" ");
    var out = [];
    for (var i = 0; i < n.length; i++) if (n[i].length > 1) out.push(n[i]);
    return out;
  }

  function score(it, ts) {
    var total = 0;
    for (var i = 0; i < ts.length; i++) {
      var vs = variants(ts[i]), best = 0;
      for (var j = 0; j < vs.length; j++) {
        var a = wordScore(it.tn, vs[j]) * 2 + wordScore(it.n, vs[j]);
        if (a > best) best = a;
      }
      if (!best) return 0;
      total += best;
    }
    return total;
  }

  /* تظليل الكلمات في العنوان مع الحفاظ على الحروف الأصلية */
  function highlight(title, ts) {
    if (!ts || !ts.length) return esc(title);
    var m = normMap(title), ranges = [], i, k, pats = [];
    for (i = 0; i < ts.length; i++) {
      var vs = variants(ts[i]);
      for (k = 0; k < vs.length; k++) if (vs[k].length >= 3) pats.push(vs[k]);
    }
    for (i = 0; i < pats.length; i++) {
      var t = pats[i], at = m.n.indexOf(t);
      while (at >= 0) {
        var s0 = m.map[at], s1 = m.map[Math.min(at + t.length - 1, m.map.length - 1)] + 1;
        ranges.push([s0, s1]);
        at = m.n.indexOf(t, at + t.length);
      }
    }
    if (!ranges.length) return esc(title);
    ranges.sort(function (a, b) { return a[0] - b[0]; });
    var merged = [ranges[0]];
    for (k = 1; k < ranges.length; k++) {
      var last = merged[merged.length - 1];
      if (ranges[k][0] <= last[1]) last[1] = Math.max(last[1], ranges[k][1]);
      else merged.push(ranges[k]);
    }
    var html = "", pos = 0;
    for (k = 0; k < merged.length; k++) {
      html += esc(title.slice(pos, merged[k][0])) + "<mark>" + esc(title.slice(merged[k][0], merged[k][1])) + "</mark>";
      pos = merged[k][1];
    }
    return html + esc(title.slice(pos));
  }

  /* -------------------------------------------------------------- التحميل */
  function load() {
    if (window.RAFID_LIBRARY && window.RAFID_LIBRARY.items) return Promise.resolve(window.RAFID_LIBRARY);
    return fetch("library-index.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error("index " + r.status); return r.json(); });
  }

  function loadLocal(base) {
    if (!CONFIG.showDriveCopies) return Promise.resolve(base);
    return fetch("library-index.local.json", { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (local) {
        if (!local) return base;
        var byId = {};
        for (var i = 0; i < local.items.length; i++) byId[local.items[i].i] = local.items[i];
        for (var j = 0; j < base.items.length; j++) {
          var l = byId[base.items[j].i];
          if (l) { base.items[j].d = l.d; base.items[j].files = l.files; }
        }
        return base;
      })
      .catch(function () { return base; });
  }

  /* ------------------------------------------------------------ الفلترة */
  function applyFilters() {
    var ts = terms(state.q);
    var out = [], i, it, sc;
    for (i = 0; i < ITEMS.length; i++) {
      it = ITEMS[i];
      if (state.ty && it.ty !== state.ty) continue;
      if (state.sp && it.sp !== state.sp) continue;
      if (state.lic && it.lic !== state.lic) continue;
      if (ts.length) {
        sc = score(it, ts);
        if (!sc) continue;
        it._sc = sc;
      } else it._sc = 0;
      out.push(it);
    }
    var dir = lang === "ar" ? "ar" : "en";
    out.sort(function (a, b) {
      if (ts.length && b._sc !== a._sc) return b._sc - a._sc;
      if (state.sort === "mb") return (b.mb || 0) - (a.mb || 0);
      if (state.sort === "p") return (b.p || 0) - (a.p || 0);
      if (state.sort === "sp") {
        var c = a.sp.localeCompare(b.sp, dir);
        return c !== 0 ? c : a.t.localeCompare(b.t, dir);
      }
      return a.t.localeCompare(b.t, dir);
    });
    filtered = out;
    state.shown = 0;
  }

  /* --------------------------------------------------------------- العرض */
  function typeLabel(k) {
    var t = D.types[k];
    return t ? t[lang] || t.ar : k;
  }
  function specLabel(s) {
    var o = D.specs[s];
    return lang === "en" && o && o.en ? o.en : s;
  }
  function licLabel(k) {
    var o = D.licences[k];
    return o ? o[lang] || o.ar : "";
  }

  function card(it) {
    var ts = terms(state.q);
    var meta = [];
    meta.push('<span class="tag">' + esc(specLabel(it.sp)) + "</span>");
    meta.push('<span class="ty">' + esc(typeLabel(it.ty)) + "</span>");
    if (it.au) meta.push("<span>" + esc(it.au) + "</span>");
    if (it.p) meta.push("<span>" + fmt(it.p) + " " + T.pages + "</span>");
    if (it.mb) meta.push("<span>" + it.mb + " " + T.mb + "</span>");
    if (it.parts > 1) meta.push("<span>" + it.parts + " " + T.parts + "</span>");

    var act = "";
    if (CONFIG.showDriveCopies && it.d && it.d.length) {
      act += '<a class="btn ghost" href="https://drive.google.com/file/d/' + esc(it.d[0]) + '/view" target="_blank" rel="noopener">' + esc(T.drive) + "</a>";
    }
    if (it.src) {
      act += '<a class="btn ghost" href="' + esc(it.src) + '" target="_blank" rel="noopener">' +
        esc(it.lic === "none" ? T.page : T.src) + " ↗</a>";
      if (it.host) act += '<span class="lc-host">' + esc(it.host) + "</span>";
    } else if (!(CONFIG.showDriveCopies && it.d && it.d.length)) {
      act += '<span class="lc-none">' + esc(T.none) + "</span>";
    }

    var note = it.note || licLabel(it.lic);
    var warn = it.lic === "unclear" || it.lic === "commercial";

    return '<article class="lib-card">' +
      "<div>" +
        '<h3 class="lc-title">' + highlight(it.t, ts) + "</h3>" +
        '<div class="lc-meta">' + meta.join('<span class="sep">·</span>') + "</div>" +
        '<p class="lc-note' + (warn ? " warn" : "") + '">' + esc(note) + "</p>" +
      "</div>" +
      '<div class="lc-act">' + act + "</div>" +
      "</article>";
  }

  function paintList(append) {
    var list = document.getElementById("list");
    var from = append ? state.shown : 0;
    var to = Math.min(state.shown + CONFIG.pageSize, filtered.length);
    var html = "";
    for (var i = from; i < to; i++) html += card(filtered[i]);
    if (append) list.insertAdjacentHTML("beforeend", html);
    else list.innerHTML = html;
    state.shown = to;
    var more = document.getElementById("more");
    var left = filtered.length - to;
    more.hidden = left <= 0;
    more.textContent = T.more + (left > 0 ? " (" + fmt(left) + " " + T.more_left + ")" : "");
  }

  function paintCount() {
    var n = filtered.length, total = ITEMS.length;
    var word = n === 1 ? T.count_one : T.count_many;
    document.getElementById("count").innerHTML =
      "<b>" + fmt(n) + "</b> " + word + " " + T.count_of + " " + fmt(total);
    document.getElementById("empty").hidden = n !== 0;
    var any = state.q || state.ty || state.sp || state.lic;
    document.getElementById("reset").hidden = !any;
    document.getElementById("clearQ").hidden = !state.q;
  }

  function paintChips() {
    var counts = {}, i;
    var ts = terms(state.q);
    for (i = 0; i < ITEMS.length; i++) {
      var it = ITEMS[i];
      if (state.sp && it.sp !== state.sp) continue;
      if (state.lic && it.lic !== state.lic) continue;
      if (ts.length && !score(it, ts)) continue;
      counts[it.ty] = (counts[it.ty] || 0) + 1;
    }
    var keys = Object.keys(D.types).filter(function (k) { return counts[k]; });
    keys.sort(function (a, b) { return counts[b] - counts[a]; });
    var html = '<button class="filter' + (state.ty ? "" : " on") + '" data-ty="">' + esc(T.all_types) +
      '<span class="n">' + fmt(ITEMS.length) + "</span></button>";
    for (i = 0; i < keys.length; i++) {
      var k = keys[i];
      html += '<button class="filter' + (state.ty === k ? " on" : "") + '" data-ty="' + esc(k) + '">' +
        esc(typeLabel(k)) + '<span class="n">' + fmt(counts[k]) + "</span></button>";
    }
    document.getElementById("typeChips").innerHTML = html;
  }

  function paintStats() {
    var specs = {}, types = {}, nofile = 0, i;
    for (i = 0; i < ITEMS.length; i++) {
      specs[ITEMS[i].sp] = 1;
      types[ITEMS[i].ty] = 1;
      if (ITEMS[i].lic === "none") nofile++;
    }
    var cells = [
      [fmt(ITEMS.length), T.stat_items],
      [fmt(Object.keys(specs).length), T.stat_specs],
      [fmt(Object.keys(types).length), T.stat_types],
      [fmt(nofile), T.stat_nofile]
    ];
    document.getElementById("facts").innerHTML = cells.map(function (c) {
      return '<div class="fact"><b>' + c[0] + "</b><span>" + esc(c[1]) + "</span></div>";
    }).join("");
  }

  function paintSelects() {
    var sp = document.getElementById("sp");
    var counts = {}, i;
    for (i = 0; i < ITEMS.length; i++) counts[ITEMS[i].sp] = (counts[ITEMS[i].sp] || 0) + 1;
    var names = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
    sp.innerHTML = '<option value="">' + esc(T.all_specs) + "</option>" + names.map(function (n) {
      return '<option value="' + esc(n) + '">' + esc(specLabel(n)) + " (" + fmt(counts[n]) + ")</option>";
    }).join("");
    sp.value = state.sp;

    var lic = document.getElementById("lic");
    var lk = ["free", "unclear", "commercial", "none", "unknown"];
    lic.innerHTML = '<option value="">' + esc(T.all_lic) + "</option>" + lk.map(function (k) {
      var c = 0;
      for (var j = 0; j < ITEMS.length; j++) if (ITEMS[j].lic === k) c++;
      return '<option value="' + k + '">' + esc(licLabel(k)) + " (" + fmt(c) + ")</option>";
    }).join("");
    lic.value = state.lic;
  }

  function renderAll() {
    applyFilters();
    paintChips();
    paintCount();
    paintList(false);
  }

  /* ------------------------------------------------------- حالة العنوان */
  function readUrl() {
    var p = new URLSearchParams(window.location.search);
    state.q = p.get("q") || "";
    state.ty = p.get("ty") || "";
    state.sp = p.get("sp") || "";
    state.lic = p.get("lic") || "";
    state.sort = p.get("sort") || "az";
    var lg = p.get("lang");
    if (lg === "en" || lg === "ar") lang = lg;
    document.getElementById("q").value = state.q;
    document.getElementById("sort").value = state.sort;
  }

  var urlTimer;
  function writeUrl() {
    clearTimeout(urlTimer);
    urlTimer = setTimeout(function () {
      var p = new URLSearchParams();
      if (state.q) p.set("q", state.q);
      if (state.ty) p.set("ty", state.ty);
      if (state.sp) p.set("sp", state.sp);
      if (state.lic) p.set("lic", state.lic);
      if (state.sort !== "az") p.set("sort", state.sort);
      var qs = p.toString();
      history.replaceState(null, "", qs ? "?" + qs : window.location.pathname);
    }, 150);
  }

  /* ------------------------------------------------------------- اللغة */
  function applyLang(next) {
    lang = next;
    T = UI[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.getElementById("langTxt").textContent = lang === "ar" ? "English" : "العربية";
    document.getElementById("langBtn").setAttribute("aria-label", lang === "ar" ? "Switch to English" : "التبديل إلى العربية");
    var nodes = document.querySelectorAll("[data-ui]");
    for (var i = 0; i < nodes.length; i++) {
      var k = nodes[i].getAttribute("data-ui");
      if (T[k]) nodes[i].innerHTML = T[k];
    }
    var ph = document.querySelector("[data-ui-ph]");
    if (ph) ph.setAttribute("placeholder", T.search_ph);
    document.getElementById("sort").innerHTML =
      '<option value="az">' + esc(T.sort_az) + '</option>' +
      '<option value="sp">' + esc(T.sort_sp) + '</option>' +
      '<option value="mb">' + esc(T.sort_mb) + '</option>' +
      '<option value="p">' + esc(T.sort_p) + "</option>";
    document.getElementById("sort").value = state.sort;
    var hn = document.getElementById("hydraNote");
    if (hn) hn.innerHTML = T.hydra_missing;
    try { localStorage.setItem(CONFIG.storeKey, lang); } catch (e) {}
    paintSelects();
    paintStats();
    renderAll();
  }

  /* -------------------------------------------------------------- الربط */
  function wire() {
    var q = document.getElementById("q");
    var timer;
    q.addEventListener("input", function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        state.q = q.value.trim();
        renderAll();
        writeUrl();
      }, 120);
    });
    q.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { q.value = ""; state.q = ""; renderAll(); writeUrl(); }
    });

    document.getElementById("clearQ").addEventListener("click", function () {
      q.value = ""; state.q = ""; renderAll(); writeUrl(); q.focus();
    });

    document.getElementById("typeChips").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-ty]");
      if (!b) return;
      state.ty = b.getAttribute("data-ty");
      renderAll(); writeUrl();
    });

    document.getElementById("sp").addEventListener("change", function () {
      state.sp = this.value; renderAll(); writeUrl();
    });
    document.getElementById("lic").addEventListener("change", function () {
      state.lic = this.value; renderAll(); writeUrl();
    });
    document.getElementById("sort").addEventListener("change", function () {
      state.sort = this.value; applyFilters(); paintCount(); paintList(false); writeUrl();
    });
    document.getElementById("reset").addEventListener("click", function () {
      state.q = ""; state.ty = ""; state.sp = ""; state.lic = "";
      document.getElementById("q").value = "";
      renderAll(); writeUrl();
    });
    document.getElementById("more").addEventListener("click", function () { paintList(true); });
    document.getElementById("langBtn").addEventListener("click", function () {
      applyLang(lang === "ar" ? "en" : "ar");
    });
  }

  /* --------------------------------------------------------------- البدء */
  function boot(data) {
    D = data;
    ITEMS = data.items.map(function (it) {
      var o = {};
      for (var k in it) o[k] = it[k];
      o.tn = norm(o.t);
      o._sc = 0;
      return o;
    });
    try { lang = localStorage.getItem(CONFIG.storeKey) === "en" ? "en" : "ar"; } catch (e) { lang = "ar"; }
    T = UI[lang];
    wire();
    paintSelects();
    readUrl();
    applyLang(lang);
    // تنبيه أمين: إن كانت المكتبة بلا مرجع هيدروليكا نظري
    var hasTheory = ITEMS.some(function (it) {
      return /هيدروليك|مانينغ|ماننج|دارسي|منحنى المضخ|القناة المفتوحة|open channel/i.test(it.t);
    });
    var hn = document.getElementById("hydraNote");
    if (hasTheory) { if (hn && hn.parentNode) hn.parentNode.removeChild(hn); }
    else if (hn) { hn.innerHTML = T.hydra_missing; }
  }

  function fail(err) {
    document.getElementById("list").innerHTML =
      '<div class="empty"><p>تعذّر تحميل الفهرس (library-index.json).</p>' +
      '<p class="empty-hint">' + esc(String(err && err.message ? err.message : err)) + "</p></div>";
  }

  document.addEventListener("DOMContentLoaded", function () {
    load().then(loadLocal).then(boot).catch(fail);
  });
})();
