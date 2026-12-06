/* ==========================================================================
   مَجْرَى — motion.js
   A small, dependency-free motion layer. Every helper makes one decision at
   the top: if the user prefers reduced motion, the helper does nothing at all.
   "Nothing" always means the end state is applied, never a shortened
   animation and never a half-finished one.

     - reveal / stagger   -> content is simply visible, no transition is set up
     - countUp            -> the final number is written once
     - drawSvg            -> the path is drawn (dash offset 0) with no animation
     - progress / ring    -> the final value is applied with no transition
     - parallax / tilt    -> never attached
     - marquee / waterline-> handled in CSS, switched off by the media query

   Public surface: window.RafidMotion
   ========================================================================== */
(function (global) {
  "use strict";

  var REDUCE = "(prefers-reduced-motion: reduce)";
  var mq = global.matchMedia ? global.matchMedia(REDUCE) : null;

  function reduced() {
    return !!(mq && mq.matches);
  }

  /* ---------------------------------------------------------------------
     Shared observer: one IntersectionObserver for every reveal, counter,
     ring, progress bar and SVG draw on the page.
     --------------------------------------------------------------------- */
  var queue = []; // { el, run }
  var io = null;

  function ensureObserver() {
    if (io || !("IntersectionObserver" in global)) return io;
    io = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i++) {
          var e = entries[i];
          if (!e.isIntersecting) continue;
          var item = queue.find(function (q) { return q.el === e.target; });
          if (!item) continue;
          io.unobserve(e.target);
          queue = queue.filter(function (q) { return q.el !== e.target; });
          item.run();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.15 }
    );
    return io;
  }

  function whenVisible(el, run) {
    if (reduced() || !("IntersectionObserver" in global)) {
      run();
      return;
    }
    var obs = ensureObserver();
    if (!obs) {
      run();
      return;
    }
    queue.push({ el: el, run: run });
    obs.observe(el);
  }

  /* ---------------------------------------------------------------------
     reveal(root)
     Adds .is-in once a [data-reveal] block enters the viewport.
     Reduced motion: the .js-motion hook is never set, so the CSS hidden
     state never applies and nothing is animated.
     --------------------------------------------------------------------- */
  function reveal(root) {
    root = root || document;
    var items = [].slice.call(root.querySelectorAll("[data-reveal]"));
    if (!items.length) return;
    if (reduced()) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    document.documentElement.classList.add("js-motion");

    // stagger children of a [data-reveal-group]
    [].slice.call(root.querySelectorAll("[data-reveal-group]")).forEach(function (group) {
      var step = parseInt(group.getAttribute("data-reveal-step") || "60", 10);
      [].slice.call(group.querySelectorAll("[data-reveal]")).forEach(function (el, i) {
        el.style.setProperty("--reveal-delay", i * step + "ms");
      });
    });

    var obs = ensureObserver();
    if (!obs) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    items.forEach(function (el) {
      queue.push({ el: el, run: function () { el.classList.add("is-in"); } });
      obs.observe(el);
    });
  }

  /* ---------------------------------------------------------------------
     countUp(el, to, opts)
     Animates a number from 0 (or opts.from) to `to`. The element keeps a
     machine-readable value in data-value so re-renders are idempotent.
     Reduced motion: the final formatted number is written once.
     --------------------------------------------------------------------- */
  function format(value, opts) {
    var digits = typeof opts.decimals === "number" ? opts.decimals : 0;
    var body;
    try {
      body = new Intl.NumberFormat(opts.locale || "en-US", {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
        useGrouping: opts.grouping !== false
      }).format(value);
    } catch (err) {
      body = value.toFixed(digits);
    }
    return (opts.prefix || "") + body + (opts.suffix || "");
  }

  function countUp(el, to, opts) {
    opts = opts || {};
    var from = typeof opts.from === "number" ? opts.from : 0;
    var dur = opts.duration || 900;
    var end = format(to, opts);
    el.setAttribute("data-value", String(to));

    if (reduced()) {
      el.textContent = end;
      return;
    }
    if (el._raf) cancelAnimationFrame(el._raf);
    var start = performance.now();
    var ease = function (t) { return 1 - Math.pow(1 - t, 3); };

    function frame(now) {
      var t = Math.min(1, (now - start) / dur);
      var v = from + (to - from) * ease(t);
      el.textContent = format(v, opts);
      if (t < 1) el._raf = requestAnimationFrame(frame);
      else el.textContent = end;
    }
    el._raf = requestAnimationFrame(frame);
  }

  function autoCount(el) {
    var to = parseFloat(el.getAttribute("data-count") || el.getAttribute("data-to") || "0");
    var opts = {
      decimals: parseInt(el.getAttribute("data-decimals") || "0", 10),
      prefix: el.getAttribute("data-prefix") || "",
      suffix: el.getAttribute("data-suffix") || ""
    };
    var run = function () { countUp(el, to, opts); };
    whenVisible(el, run);
  }

  /* ---------------------------------------------------------------------
     drawSvg(el)
     Draws a stroke path by animating stroke-dashoffset. Paths carry
     pathLength="1" so no getTotalLength() measurement is needed.
     Reduced motion: the path is set to its drawn state immediately.
     --------------------------------------------------------------------- */
  function drawSvg(el, opts) {
    opts = opts || {};
    var paths = el.matches && el.matches("path,line,polyline,polygon,circle")
      ? [el]
      : [].slice.call(el.querySelectorAll("[data-draw], .rf-draw"));
    paths.forEach(function (p) {
      p.style.strokeDasharray = "1";
      if (reduced()) {
        p.style.strokeDashoffset = "0";
        p.style.transition = "none";
        return;
      }
      p.style.strokeDashoffset = "1";
    });
    if (reduced()) return;

    var run = function () {
      paths.forEach(function (p, i) {
        p.style.transition = "stroke-dashoffset " + (opts.duration || 1100) + "ms cubic-bezier(.16,.84,.44,1) " + i * 90 + "ms";
        p.style.strokeDashoffset = "0";
      });
    };
    whenVisible(el, run);
  }

  /* ---------------------------------------------------------------------
     setProgress(el, value) / setRing(el, value)
     value is 0..100. Writes the CSS custom property the component reads.
     Reduced motion: the property is set with the transition disabled.
     --------------------------------------------------------------------- */
  function setProgress(el, value) {
    var v = Math.max(0, Math.min(100, Number(value) || 0));
    if (reduced()) {
      var prev = el.style.transition;
      el.style.transition = "none";
      el.style.setProperty("--value", v + "%");
      el.style.setProperty("--ring-value", String(v));
      // force a style flush so the disabled transition does not leak
      void el.offsetWidth;
      el.style.transition = prev;
      return;
    }
    el.style.setProperty("--value", v + "%");
    el.style.setProperty("--ring-value", String(v));
  }

  function animateProgress(el) {
    var to = parseFloat(el.getAttribute("data-progress") || el.getAttribute("data-ring") || "0");
    var label = el.querySelector("[data-progress-label]");
    var fmt = function (v) { return Math.round(v) + "%"; };
    if (reduced()) {
      setProgress(el, to);
      if (label) label.textContent = fmt(to);
      return;
    }
    el.style.setProperty("--value", "0%");
    el.style.setProperty("--ring-value", "0");
    whenVisible(el, function () {
      requestAnimationFrame(function () {
        setProgress(el, to);
        if (label) label.textContent = fmt(to);
      });
    });
  }

  /* ---------------------------------------------------------------------
     tilt(el)
     A few degrees of pointer-driven rotation on a card. Never attached when
     reduced motion is on, and never attached on touch or coarse pointers.
     --------------------------------------------------------------------- */
  function tilt(el, max) {
    if (reduced()) return;
    if (global.matchMedia && global.matchMedia("(hover: none), (pointer: coarse)").matches) return;
    var deg = max || 4;
    var raf = null;
    function move(ev) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = null;
        var r = el.getBoundingClientRect();
        var px = (ev.clientX - r.left) / r.width - 0.5;
        var py = (ev.clientY - r.top) / r.height - 0.5;
        el.style.transform = "perspective(900px) rotateX(" + (-py * deg) + "deg) rotateY(" + (px * deg) + "deg)";
      });
    }
    function leave() {
      el.style.transform = "";
    }
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el._tiltOff = function () {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.style.transform = "";
    };
  }

  /* ---------------------------------------------------------------------
     parallax(el, factor)
     Scroll-linked offset, throttled to one rAF per scroll event, and only
     for elements on screen. Never attached under reduced motion.
     --------------------------------------------------------------------- */
  var parallaxItems = [];
  var ticking = false;

  function parallax(el, factor) {
    if (reduced()) return;
    parallaxItems.push({ el: el, factor: factor || 0.12 });
    if (parallaxItems.length === 1) global.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var vh = global.innerHeight;
      parallaxItems.forEach(function (item) {
        var r = item.el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var offset = (r.top + r.height / 2 - vh / 2) * -item.factor;
        item.el.style.setProperty("--parallax", offset.toFixed(1) + "px");
      });
    });
  }

  /* ---------------------------------------------------------------------
     Ambient loops (water surface, marquee) are CSS animations. Their only
     job here is to stop consuming frames when the tab is hidden.
     --------------------------------------------------------------------- */
  function pauseWhenHidden() {
    document.addEventListener("visibilitychange", function () {
      document.documentElement.classList.toggle("is-hidden", document.hidden);
    });
  }

  /* ---------------------------------------------------------------------
     Interaction controllers. These are behaviour, not motion, but they live
     here so a page needs exactly one script.
     --------------------------------------------------------------------- */

  /* Tabs. Arrow keys follow the writing direction: in RTL, ArrowLeft is
     "next". Home/End jump to the ends. */
  function initTabs(root) {
    [].slice.call((root || document).querySelectorAll("[data-tabs]")).forEach(function (wrap) {
      if (wrap._tabs) return;
      wrap._tabs = true;
      var tabs = [].slice.call(wrap.querySelectorAll('[role="tab"]'));
      if (!tabs.length) return;
      var rtl = getComputedStyle(wrap).direction === "rtl";

      function select(i) {
        tabs.forEach(function (t, idx) {
          var on = idx === i;
          t.setAttribute("aria-selected", on ? "true" : "false");
          t.tabIndex = on ? 0 : -1;
          var panel = document.getElementById(t.getAttribute("aria-controls"));
          if (panel) panel.hidden = !on;
        });
        tabs[i].focus({ preventScroll: true });
      }
      tabs.forEach(function (t, i) {
        t.addEventListener("click", function () { select(i); });
        t.addEventListener("keydown", function (ev) {
          var next = rtl ? "ArrowLeft" : "ArrowRight";
          var prev = rtl ? "ArrowRight" : "ArrowLeft";
          if (ev.key === next) { ev.preventDefault(); select((i + 1) % tabs.length); }
          else if (ev.key === prev) { ev.preventDefault(); select((i - 1 + tabs.length) % tabs.length); }
          else if (ev.key === "Home") { ev.preventDefault(); select(0); }
          else if (ev.key === "End") { ev.preventDefault(); select(tabs.length - 1); }
        });
      });
    });
  }

  /* Accordion: optional single-open behaviour on [data-acc-single] */
  function initAccordions(root) {
    [].slice.call((root || document).querySelectorAll("[data-acc-single]")).forEach(function (group) {
      group.addEventListener("toggle", function (ev) {
        var item = ev.target;
        if (!item.open) return;
        [].slice.call(group.querySelectorAll("details")).forEach(function (d) {
          if (d !== item) d.open = false;
        });
      }, true);
    });
  }

  /* Mobile navigation drawer */
  function initNav(root) {
    [].slice.call((root || document).querySelectorAll("[data-nav]")).forEach(function (header) {
      var toggle = header.querySelector("[data-nav-toggle]");
      var nav = header.querySelector("[data-nav]") || header.querySelector(".rf-nav");
      var panel = header.querySelector(".rf-nav");
      if (!toggle || !panel || toggle._nav) return;
      toggle._nav = true;
      toggle.setAttribute("aria-expanded", "false");
      toggle.addEventListener("click", function () {
        var open = panel.getAttribute("data-open") === "true";
        panel.setAttribute("data-open", open ? "false" : "true");
        toggle.setAttribute("aria-expanded", open ? "false" : "true");
      });
      panel.addEventListener("click", function (ev) {
        if (ev.target.closest("a")) {
          panel.setAttribute("data-open", "false");
          toggle.setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  /* Modal: <dialog> does the focus trap, ESC and backdrop for us */
  function initModals(root) {
    [].slice.call((root || document).querySelectorAll("[data-modal-open]")).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var dlg = document.getElementById(btn.getAttribute("data-modal-open"));
        if (dlg && dlg.showModal) dlg.showModal();
      });
    });
    [].slice.call((root || document).querySelectorAll("[data-modal-close]")).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var dlg = btn.closest("dialog");
        if (dlg) dlg.close();
      });
    });
    [].slice.call((root || document).querySelectorAll("dialog.rf-modal")).forEach(function (dlg) {
      // click on the backdrop closes
      dlg.addEventListener("click", function (ev) {
        if (ev.target === dlg) dlg.close();
      });
    });
  }

  /* Toast */
  function toast(message, kind, ms) {
    var host = document.querySelector(".rf-toasts");
    if (!host) {
      host = document.createElement("div");
      host.className = "rf-toasts";
      host.setAttribute("role", "status");
      host.setAttribute("aria-live", "polite");
      document.body.appendChild(host);
    }
    var el = document.createElement("div");
    el.className = "rf-toast" + (kind ? " rf-toast--" + kind : "");
    el.innerHTML = '<span class="rf-toast__bar"></span><span></span>';
    el.lastElementChild.textContent = message;
    host.appendChild(el);
    var life = typeof ms === "number" ? ms : 4200;
    var timer = setTimeout(close, life);
    function close() {
      clearTimeout(timer);
      el.setAttribute("data-state", "out");
      setTimeout(function () { el.remove(); }, reduced() ? 0 : 200);
    }
    el.addEventListener("click", close);
    return el;
  }

  /* Theme switch: sets data-theme on <html> and remembers the choice */
  function initTheme() {
    var KEY = "rafid-theme";
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (saved) document.documentElement.setAttribute("data-theme", saved);
    [].slice.call(document.querySelectorAll("[data-theme-toggle]")).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var now = document.documentElement.getAttribute("data-theme");
        if (!now) now = getComputedStyle(document.documentElement).colorScheme === "light" ? "light" : "dark";
        var next = now === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        try { localStorage.setItem(KEY, next); } catch (e) {}
        btn.setAttribute("aria-pressed", next === "light" ? "true" : "false");
      });
    });
  }

  /* ---------------------------------------------------------------------
     init(): wire everything that uses a data attribute
     --------------------------------------------------------------------- */
  function init(root) {
    root = root || document;
    initTheme();
    initNav(root);
    initTabs(root);
    initAccordions(root);
    initModals(root);
    pauseWhenHidden();

    if (reduced()) {
      // Nothing is attached: no observers, no listeners, no loops.
      [].slice.call(root.querySelectorAll("[data-reveal]")).forEach(function (el) {
        el.classList.add("is-in");
      });
      [].slice.call(root.querySelectorAll("[data-count]")).forEach(function (el) {
        var to = parseFloat(el.getAttribute("data-count") || "0");
        el.textContent = format(to, {
          decimals: parseInt(el.getAttribute("data-decimals") || "0", 10),
          prefix: el.getAttribute("data-prefix") || "",
          suffix: el.getAttribute("data-suffix") || ""
        });
      });
      [].slice.call(root.querySelectorAll("[data-ring],[data-progress]")).forEach(function (el) {
        animateProgress(el);
      });
      [].slice.call(root.querySelectorAll("[data-draw-group]")).forEach(function (el) { drawSvg(el); });
      // a bare [data-draw] path outside a group: pin it to its drawn state
      [].slice.call(root.querySelectorAll("[data-draw]")).forEach(function (p) {
        p.style.strokeDasharray = "1";
        p.style.strokeDashoffset = "0";
      });
      return;
    }

    reveal(root);
    [].slice.call(root.querySelectorAll("[data-count]")).forEach(autoCount);
    [].slice.call(root.querySelectorAll("[data-ring],[data-progress]")).forEach(animateProgress);
    [].slice.call(root.querySelectorAll("[data-draw-group]")).forEach(function (el) { drawSvg(el); });
    [].slice.call(root.querySelectorAll("[data-tilt]")).forEach(function (el) { tilt(el, 4); });
    [].slice.call(root.querySelectorAll("[data-parallax]")).forEach(function (el) {
      parallax(el, parseFloat(el.getAttribute("data-parallax")) || 0.12);
    });
  }

  /* Re-run everything (used by the demo page's "replay" buttons) */
  function replay(root) {
    root = root || document;
    [].slice.call(root.querySelectorAll("[data-reveal]")).forEach(function (el) {
      el.classList.remove("is-in");
      el.style.removeProperty("--reveal-delay");
    });
    queue = [];
    if (io) io.disconnect();
    io = null;
    init(root);
  }

  // React to a change of the setting mid-session: finish everything at once.
  if (mq && mq.addEventListener) {
    mq.addEventListener("change", function () {
      if (!reduced()) return;
      [].slice.call(document.querySelectorAll("[data-reveal]")).forEach(function (el) {
        el.classList.add("is-in");
      });
      [].slice.call(document.querySelectorAll("[data-count]")).forEach(function (el) {
        var to = parseFloat(el.getAttribute("data-value") || el.getAttribute("data-count") || "0");
        el.textContent = format(to, {
          decimals: parseInt(el.getAttribute("data-decimals") || "0", 10),
          prefix: el.getAttribute("data-prefix") || "",
          suffix: el.getAttribute("data-suffix") || ""
        });
      });
      [].slice.call(document.querySelectorAll("[data-tilt]")).forEach(function (el) {
        if (el._tiltOff) el._tiltOff();
      });
      parallaxItems = [];
    });
  }

  var RafidMotion = {
    reduced: reduced,
    reveal: reveal,
    countUp: countUp,
    drawSvg: drawSvg,
    setProgress: setProgress,
    tilt: tilt,
    parallax: parallax,
    toast: toast,
    init: init,
    replay: replay
  };

  global.RafidMotion = RafidMotion;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { init(); });
  } else {
    init();
  }
})(window);
