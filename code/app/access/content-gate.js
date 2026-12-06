/* ==========================================================================
   The gate on content pages.

   A chapter belongs to a track. When that track is closed to the person
   reading, the chapter file is never requested: App.boot() asks here before it
   creates the <script src="data/topic-<id>.js">, so the lesson is absent from
   the DOM, not hidden with CSS. The verdict is left on window.__rafidGate for
   the page to read.

   GATE_MODE is the whole policy, and it is one word:

     "students"              a visitor who is not signed in sees the platform
                             exactly as before. A signed-in student is gated on
                             a specialty track until the core is passed or an
                             admin approves a request.

     "students_and_visitors" everyone is gated, visitors included. It is wired
                             and tested; turning it on is this word.

   The decision about whether the public platform is open belongs to the owner,
   so the default keeps today's behaviour and the other mode waits for one word.
   ========================================================================== */
(function (root) {
  "use strict";

  var GATE_MODE = "students";

  function mode() {
    var asked = root.GATE_MODE;
    return asked === "students_and_visitors" || asked === "students" ? asked : GATE_MODE;
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c];
    });
  }

  function trackOf(topicId) {
    var t = root.App && root.App.topic ? root.App.topic(topicId) : null;
    return t && t.track ? t.track : null;
  }

  /* The core path is the free part of the platform. A specialty that has no
     levels yet has nothing to protect. */
  function isGated(trackId) {
    if (!trackId || trackId === "core") return false;
    var S = root.SPINE || { specialties: [] };
    var sp = (S.specialties || []).filter(function (x) { return x.id === trackId; })[0];
    return !!(sp && sp.status === "built");
  }

  async function check(topicId) {
    var trackId = trackOf(topicId);
    var out = { allowed: true, reason: "OPEN", mode: mode(), topicId: topicId, trackId: trackId };
    if (!isGated(trackId) || !root.RafidGate) return out;

    var v = await root.RafidGate.check(trackId);
    out.verdict = v;
    out.trackId = trackId;
    out.student = v.student || null;

    if (!v.student) {
      out.allowed = out.mode === "students";
      out.reason = out.allowed ? "VISITOR_OPEN" : "VISITOR_LOCKED";
      return out;
    }
    if (v.student.role === "admin") { out.allowed = true; out.reason = "ADMIN"; return out; }
    out.allowed = v.open;
    out.reason = v.open ? v.reason : "LOCKED";
    return out;
  }

  function lockPage(v) {
    var tr = (root.SPINE && (root.SPINE.specialties || []).filter(function (x) { return x.id === v.trackId; })[0]) || null;
    var trackName = tr ? (root.App && root.App.lang === "en" ? tr.en : tr.ar) : v.trackId;
    var why = v.reason === "VISITOR_LOCKED"
      ? "المحتوى ده جوه تخصص مقفول. سجّل دخول بحساب طالب واطلب فتح التخصص."
      : "التخصص ده مقفول لحد ما تخلص المسار الأساسي، أو يفتحه لك مشرف بطلب.";
    var inner;
    if (v.reason === "VISITOR_LOCKED") {
      inner = '<p class="ac-hint">مفيش حساب مسجل على الجهاز ده.</p><a class="btn" href="account.html">ادخل أو أنشئ حساب</a>';
    } else if (v.verdict && v.verdict.pending) {
      inner = '<p class="ac-note">طلبك معلّق ومستني قرار مشرف.</p>' +
        '<p class="ac-hint">هتقدر تقرا فصول التخصص ده أول ما يوافق المشرف.</p>';
    } else {
      inner = '<label class="ac-f"><span>ليه محتاج التخصص ده؟</span><input id="gNote" class="field" placeholder="سطر واحد"></label>' +
        '<button class="btn" id="gAsk">اطلب فتح التخصص</button><p class="ac-msg" id="gMsg" role="status"></p>';
    }
    return '<div class="page-head"><div class="wrap"><h1>' + esc(trackName) + "</h1>" +
      '<p class="lede">الفصل المطلوب جوه تخصص مقفول.</p></div></div>' +
      '<section class="section tight"><div class="wrap"><div class="panel ac-card" data-gate="locked">' +
      "<h2>التخصص مقفول</h2><p class=\"ac-hint\">" + esc(why) + "</p>" + inner +
      '<p class="ac-hint">الفصل نفسه مش موجود في الصفحة دي: ملفه مطلبش أصلًا من السيرفر، مش مخفي بـCSS.</p>' +
      '<p class="ac-alt"><a href="tracks.html">المسارات والمستويات</a></p>' +
      "</div></div></section>";
  }

  function wire(v) {
    var btn = document.getElementById("gAsk");
    if (!btn) return;
    btn.addEventListener("click", async function () {
      var msg = document.getElementById("gMsg");
      var note = document.getElementById("gNote");
      try {
        await root.RafidGate.request(v.trackId, note ? note.value : "");
        if (root.App && root.App.boot) root.App.boot();
      } catch (e) {
        if (msg) { msg.className = "ac-msg bad"; msg.textContent = e.message; }
      }
    });
  }

  /* the one call App.boot() makes: true means "load the chapter file" */
  async function guard(topicId) {
    var v = await check(topicId);
    root.__rafidGate = v;
    return v.allowed;
  }

  root.RafidContentGate = {
    MODE: GATE_MODE, mode: mode, check: check, guard: guard,
    lockPage: lockPage, wire: wire, isGated: isGated, trackOf: trackOf
  };
})(typeof window !== "undefined" ? window : globalThis);
