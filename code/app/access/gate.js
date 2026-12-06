/* ==========================================================================
   The gate: one question a content page asks before it renders anything.

     var open = await RafidGate.guard({ trackId: "groundwater", host: el });
     if (!open) return;          // the host now carries the lock, not the lesson

   It reads the same state machine the admin panel writes (RafidAccess), the
   signed-in student from RafidAuth, and the core progress from the spine. The
   decision is made before a single lesson node is created, so a locked page is
   locked in the DOM, not hidden with CSS.
   ========================================================================== */
(function (root) {
  "use strict";
  var NS = "rafid.access.v1";
  var KEY = "state";

  function store() {
    return {
      read: async function () { try { return localStorage.getItem(NS + ":" + KEY); } catch (e) { return null; } },
      write: async function (v) { try { localStorage.setItem(NS + ":" + KEY, v); } catch (e) {} }
    };
  }
  async function loadState() {
    var raw = await store().read();
    if (!raw) return root.RafidAccess.emptyState();
    try { return JSON.parse(raw); } catch (e) { return root.RafidAccess.emptyState(); }
  }
  async function saveState(s) { await store().write(JSON.stringify(s)); }

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]; }); }

  /* The core is done when every core level is passed in the spine. */
  function coreDone() {
    var S = root.SPINE || { levels: {}, core: [] };
    if (!root.App || !root.App.spine || !S.core || !S.core.length) return false;
    return S.core.every(function (id) { return root.App.spine.passed(id); });
  }

  async function student() {
    if (!root.RafidAuth) return null;
    var auth = root.RafidAuth.create({ store: root.RafidAuth.localStore("rafid.auth.v1") });
    return await auth.current();
  }

  function trackById(id) {
    var S = root.SPINE || { specialties: [] };
    for (var i = 0; i < (S.specialties || []).length; i++) if (S.specialties[i].id === id) return S.specialties[i];
    return null;
  }

  async function check(trackId) {
    var sp = trackById(trackId);
    if (!sp) return { open: false, reason: "UNKNOWN_TRACK" };
    var track = { id: sp.id, name: sp.ar || sp.id, core: sp.id === "core" };
    var me = await student();
    var state = await loadState();
    var progress = { coreDone: coreDone() };
    var verdict = root.RafidAccess.canOpen(state, { studentId: me ? me.id : null, track: track, progress: progress });
    return {
      open: verdict.open, reason: verdict.reason, track: track, student: me,
      pending: me ? root.RafidAccess.pendingFor(state, me.id, track.id) : null
    };
  }

  async function request(trackId, note) {
    var sp = trackById(trackId);
    var me = await student();
    if (!me) throw Object.assign(new Error("لازم تدخل بحسابك الأول."), { code: "NOT_SIGNED_IN" });
    var state = await loadState();
    var out = root.RafidAccess.request(state, {
      studentId: me.id, track: { id: sp.id, name: sp.ar || sp.id, core: false },
      note: note, at: Date.now(), progress: { coreDone: coreDone() }
    });
    await saveState(out.state);
    return out.request;
  }

  function lockPanel(v, trackId) {
    var why = v.reason === "LOCKED"
      ? "التخصص ده مقفول لحد ما تخلص المسار الأساسي، أو يفتحه لك مشرف بطلب."
      : "مش قادر أفتح التخصص ده.";
    var inner = v.pending
      ? '<p class="ac-note">طلبك معلّق من ' + esc(new Date(v.pending.at).toLocaleDateString("ar-EG")) + ' ومستني قرار مشرف.</p>'
      : (v.student
        ? '<label class="ac-f"><span>ليه محتاج التخصص ده؟</span><input id="gNote" class="field" placeholder="سطر واحد"></label>' +
          '<button class="btn" id="gAsk">اطلب فتح التخصص</button><p class="ac-msg" id="gMsg" role="status"></p>'
        : '<p class="ac-hint">سجّل دخول الأول عشان تقدر تقدّم طلب.</p><a class="btn" href="account.html">ادخل أو أنشئ حساب</a>');
    return '<div class="panel ac-card" data-gate="locked"><h2>التخصص مقفول</h2>' +
      '<p class="ac-hint">' + esc(why) + "</p>" + inner + "</div>";
  }

  async function guard(opts) {
    var host = opts.host;
    var v = await check(opts.trackId);
    if (v.open) return true;
    if (host) {
      host.innerHTML = lockPanel(v, opts.trackId);
      var btn = host.querySelector("#gAsk");
      if (btn) btn.addEventListener("click", async function () {
        var msg = host.querySelector("#gMsg");
        try {
          await request(opts.trackId, host.querySelector("#gNote").value);
          await guard(opts);           /* redraw: the panel now reads as pending */
        } catch (e) {
          msg.className = "ac-msg bad"; msg.textContent = e.message;
        }
      });
    }
    return false;
  }

  root.RafidGate = { check: check, guard: guard, request: request, loadState: loadState, saveState: saveState, coreDone: coreDone, NS: NS, KEY: KEY };
})(typeof window !== "undefined" ? window : globalThis);
