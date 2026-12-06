/* ==========================================================================
   MAJRA ACADEMY motion: a quiet, engineering-kind motion language.

   Rules it keeps:
   - it never hides content that the reader came for: reveals are short, they
     end at full opacity, and if the observer is unavailable or the reader asks
     for reduced motion, everything is simply visible;
   - it decorates, it does not carry meaning: nothing important is revealed by
     an animation the reader might never trigger;
   - no parallax on text, no movement that makes a long Arabic paragraph hard
     to read.
   ========================================================================== */
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var targets = [
    ".hero .eyebrow", ".hero h1", ".hero .lede", ".hero .lede-sub", ".hero-cta",
    ".hero-shot", ".hero-idea", ".hero3d-wrap",
    ".sec-head", ".dom", ".step", ".track-card", ".vol-card", ".sim-card",
    ".lv-card", ".sp-card", ".panel", ".facts", ".kpi-row", ".shot", ".b-labs"
  ];

  function mark() {
    var all = document.querySelectorAll(targets.join(","));
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.getAttribute("data-rv")) continue;
      el.setAttribute("data-rv", "");
      /* stagger siblings inside the same group so a grid arrives as a wave */
      var parent = el.parentNode;
      var idx = 0;
      if (parent && parent.children) {
        for (var j = 0; j < parent.children.length; j++) {
          if (parent.children[j] === el) { idx = j; break; }
        }
      }
      el.style.setProperty("--rv-i", Math.min(idx, 8));
    }
  }

  function showAll() {
    var all = document.querySelectorAll("[data-rv]");
    for (var i = 0; i < all.length; i++) all[i].className += " rv-in";
  }

  function run() {
    mark();
    if (reduce || !("IntersectionObserver" in window)) { showAll(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.className += " rv-in";
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    var all = document.querySelectorAll("[data-rv]");
    for (var i = 0; i < all.length; i++) {
      /* anything already on screen when the page opens is shown at once, so the
         first screen is never blank while the observer warms up */
      var r = all[i].getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92) all[i].className += " rv-in";
      else io.observe(all[i]);
    }
    /* a re-render (language switch, route change) must not leave old nodes
       stuck invisible: anything new is picked up and observed again */
    if (window.MutationObserver) {
      var t = 0;
      new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(function () { mark(); }, 60);
      }).observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
  window.addEventListener("load", run);
})();
