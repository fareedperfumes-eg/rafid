/* ==========================================================================
   Local events: what the learner actually did on this device, and for how long.
   This is the write side. learn-data.js reads it back and computes from it.
   Nothing leaves the browser: no account, no server, no beacon, no cookie.
   ========================================================================== */
(function () {
  "use strict";

  var EV_KEY = "rafid.events.v1";
  var TIME_KEY = "rafid.time.v1";
  var MAX_EVENTS = 1500;
  var TICK_MS = 5000;       /* how often the clock is read */
  var FLUSH_SEC = 20;       /* seconds of reading before a write */
  var STEP_CAP = 30;        /* a single step never counts more than this */
  var DAY_MIN_SEC = 60;     /* a day counts as active after a minute of reading */

  function sget(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  function parse(raw, empty) {
    var o = null;
    try { o = raw ? JSON.parse(raw) : null; } catch (e) { o = null; }
    return (o && typeof o === "object") ? o : empty;
  }

  function dayKey(d) {
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
  }

  var log = parse(sget(EV_KEY), {});
  if (!Array.isArray(log.events)) log.events = [];
  if (!log.days || typeof log.days !== "object") log.days = {};
  log.v = 1;

  var time = parse(sget(TIME_KEY), {});
  if (!time.byTrack || typeof time.byTrack !== "object") time.byTrack = {};
  if (!time.byDay || typeof time.byDay !== "object") time.byDay = {};
  if (typeof time.total !== "number") time.total = 0;
  time.v = 1;

  function saveLog() {
    if (log.events.length > MAX_EVENTS) log.events = log.events.slice(-MAX_EVENTS);
    sset(EV_KEY, JSON.stringify(log));
  }
  function saveTime() { sset(TIME_KEY, JSON.stringify(time)); }

  function markDay(at) {
    var k = dayKey(new Date(at));
    log.days[k] = (log.days[k] || 0) + 1;
  }

  function add(ev) {
    ev.at = ev.at || Date.now();
    log.events.push(ev);
    markDay(ev.at);
    saveLog();
  }

  /* ---------- which part of the platform a page belongs to ---------- */
  function qs(name) {
    var m = new RegExp("[?&]" + name + "=([^&#]*)").exec(window.location.search);
    return m ? decodeURIComponent(m[1].replace(/\+/g, " ")) : "";
  }

  function ctx() {
    var page = (document.body && document.body.getAttribute("data-page")) || "";
    var topic = qs("topic") || qs("t");
    var level = qs("lvl") || qs("level");
    var track = "";
    try {
      if (topic && window.App && App.topic) {
        var t = App.topic(topic);
        if (t) track = t.track;
      }
      if (!track && level && window.App && App.spine && App.spine.specialtyOfLevel) {
        var sp = App.spine.specialtyOfLevel(level);
        if (sp) track = sp.id;
      }
    } catch (e) {}
    return { page: page, topic: topic, level: level, track: track };
  }

  /* ---------- reading time: visible tab only, idle gaps dropped ---------- */
  var acc = 0;
  var last = Date.now();
  var seen = {};

  function flush() {
    if (acc >= 1) {
      var c = ctx();
      var key = c.track || "_general";
      var dk = dayKey(new Date());
      time.byTrack[key] = (time.byTrack[key] || 0) + acc;
      if (!time.byDay[dk]) time.byDay[dk] = {};
      time.byDay[dk][key] = (time.byDay[dk][key] || 0) + acc;
      time.total += acc;
      time.updated = Date.now();
      saveTime();

      var daySum = 0, k;
      for (k in time.byDay[dk]) {
        if (Object.prototype.hasOwnProperty.call(time.byDay[dk], k)) daySum += time.byDay[dk][k];
      }
      if (daySum >= DAY_MIN_SEC && !log.days[dk]) { log.days[dk] = 1; saveLog(); }
      acc = 0;
    }
    last = Date.now();
  }

  function tick() {
    if (document.hidden) { last = Date.now(); return; }
    var now = Date.now();
    var d = Math.round((now - last) / 1000);
    if (d > 0) acc += Math.min(STEP_CAP, d);
    last = now;
    if (acc >= FLUSH_SEC) flush();
  }

  if (typeof window.addEventListener === "function") {
    window.setInterval(tick, TICK_MS);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) flush(); else last = Date.now();
    });
    window.addEventListener("pagehide", flush);
    window.addEventListener("beforeunload", flush);
  }

  /* ---------- what the platform's own modules report ---------- */
  var API = {
    /* a chapter quiz (level 1) or chapter exam (level 2) was scored */
    quiz: function (o) {
      if (!o || !o.topic) return;
      add({ t: "quiz", topic: o.topic, level: o.level || null, score: o.score,
            total: o.total, passed: !!o.passed });
    },
    /* a level check was scored */
    check: function (o) {
      if (!o || !o.level) return;
      add({ t: "check", level: o.level, pct: o.pct, correct: o.correct,
            total: o.total, passed: !!o.passed });
    },
    /* the player opened a lesson or reached its last slide */
    lesson: function (o) {
      if (!o || !o.topic) return;
      var k = o.kind + "|" + o.topic;
      if (seen[k]) return;
      seen[k] = true;
      add({ t: o.kind, topic: o.topic, level: o.level || null,
            slide: o.slide, total: o.total });
    },
    /* read side, for the surfaces that compute from this log */
    events: function () { return log.events.slice(); },
    days: function () { return log.days; },
    time: function () { return time; },
    dayKey: dayKey,
    reset: function () {
      log = { v: 1, events: [], days: {} };
      time = { v: 1, byTrack: {}, byDay: {}, total: 0 };
      saveLog(); saveTime();
    }
  };

  window.RafidEvents = API;
})();
