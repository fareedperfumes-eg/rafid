/* ==========================================================================
   MAJRA ACADEMY covers: the photograph that belongs to each domain.

   One map, used everywhere a domain is shown, so a picture never appears in
   the wrong place and never has to be repeated to fill a slot. Each entry says
   what the picture actually shows, in both languages, because that sentence is
   the alt text a screen reader reads and the caption a reader trusts.

   The images are static files under assets/media/img/, cut to the card's aspect
   ratio with object-fit, never stretched.
   ========================================================================== */
(function () {
  "use strict";

  var DIR = "assets/media/img/";

  var COVERS = {
    "surveying": {
      file: "aerial-scheme",
      ar: "صورة جوية لمأخذ مياه ساحلي وشبكة أقنية تغذي مساحات زراعية، وعليها خطوط كنتورية",
      en: "Aerial of a coastal water intake and the canal grid feeding farmland, with contour lines drawn over it"
    },
    "shop-drawing": {
      file: "section-drawing", diagram: true,
      ar: "مقطع هندسي لقناة مبطنة بالمناسيب والأبعاد وطبقات البطانة",
      en: "Engineering section of a lined canal with levels, dimensions and lining layers"
    },
    "design": {
      file: "pipe-gallery",
      ar: "صالة مواسير ومحابس في محطة مياه، بخطوطها الزرقاء ولوحات التشغيل",
      en: "A pipe and valve gallery in a water plant, with its blue lines and instrument panels"
    },
    "canal-lining": {
      file: "lining-panels",
      ar: "تركيب ألواح البطانة الخرسانية على ميول ترعة أثناء التنفيذ",
      en: "Concrete lining panels being laid on a canal side slope during construction"
    },
    "floods": {
      file: "spillway",
      ar: "تصريف مياه الفيضان من سد عبر مفيض خرساني",
      en: "Flood water discharging from a dam over a concrete spillway"
    },
    "groundwater": {
      file: "aquifer-block", diagram: true,
      ar: "مقطع ثلاثي الأبعاد للخزان الجوفي يبين سطح الماء والطبقة الحاملة والسريان",
      en: "Three-dimensional aquifer block showing the water table, the aquifer and the flow paths"
    },
    "irrigation": {
      file: "canal-desert",
      ar: "ترعة تروي حقولًا وسط الصحراء، تراها من الجو",
      en: "An irrigation canal watering fields in the desert, seen from the air"
    },
    "desalination": {
      file: "desal-plant",
      ar: "صورة جوية لمحطة تحلية كبيرة بأحواضها وخطوطها",
      en: "Aerial of a large desalination plant with its basins and process lines"
    },
    "drinking-water": {
      file: "wwtp",
      ar: "صورة جوية لمحطة معالجة: أحواض الترسيب الدائرية ووحدات المعالجة",
      en: "Aerial of a treatment plant: circular settling tanks and process units"
    }
  };

  /* a single <img> with a webp source set and a jpg fallback, sized to its box */
  function img(file, alt, cls, sizes) {
    var src = DIR + file;
    return '<img src="' + src + '.jpg" srcset="' + src + '-480.webp 480w, ' + src +
      '-960.webp 960w" sizes="' + (sizes || "(max-width:720px) 100vw, 33vw") +
      '" alt="' + esc(alt) + '" loading="lazy" decoding="async"' + (cls ? ' class="' + cls + '"' : "") + ">";
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function coverFor(trackId, lang) {
    var c = COVERS[trackId];
    if (!c) return null;
    return { file: c.file, alt: lang === "en" ? c.en : c.ar, diagram: !!c.diagram };
  }

  /* decorate every rendered track card with its photograph */
  function decorate() {
    var lang = (window.App && window.App.lang) || "ar";
    var cards = document.querySelectorAll(".track-card");
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (card.getAttribute("data-cover") === "1") continue;
      var a = card.querySelector('a[href*="track.html?track="]');
      if (!a) continue;
      var id = (a.getAttribute("href").split("track=")[1] || "").split("&")[0];
      var c = coverFor(id, lang);
      if (!c) continue;
      var wrap = document.createElement("a");
      wrap.className = "tc-cover" + (c.diagram ? " diagram" : "");
      wrap.href = a.getAttribute("href");
      wrap.setAttribute("aria-hidden", "true");
      wrap.tabIndex = -1;
      wrap.innerHTML = img(c.file, c.alt, "", "(max-width:720px) 100vw, 33vw");
      card.insertBefore(wrap, card.firstChild);
      card.className += " has-cover";
      card.setAttribute("data-cover", "1");
    }
  }

  window.MAJRA ACADEMY_COVERS = { map: COVERS, img: img, coverFor: coverFor, decorate: decorate, dir: DIR };

  /* the page renders its cards after boot, and again when the language
     changes, so the decorator follows the DOM instead of guessing a moment */
  function watch() {
    decorate();
    var main = document.getElementById("main") || document.body;
    if (!main || !window.MutationObserver) return;
    var pending = 0;
    new MutationObserver(function () {
      if (pending) return;
      pending = setTimeout(function () { pending = 0; decorate(); }, 30);
    }).observe(main, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch);
  else watch();
  window.addEventListener("load", decorate);
})();
