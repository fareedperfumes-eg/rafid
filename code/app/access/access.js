/* ==========================================================================
   Access: the progressive-lock state machine.

   Pure. No DOM, no storage, no clock of its own: every command takes a state
   and an `at`, returns a new state and a result. The page and the admin panel
   call it; the server adapter will call the same functions.

   The rules, as stated by the owner:
     - a track does not open before the core is finished;
     - the one exception is a request from the student, approved by an admin;
     - nothing opens automatically, ever, and nothing expires on its own.

   So `canOpen` has exactly three sources of yes: the core is done, an approval
   exists, or the track is the core itself.
   ========================================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.RafidAccess = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var MSG = {
    UNKNOWN_TRACK: "التخصص مش موجود.",
    UNKNOWN_STUDENT: "الطالب مش موجود.",
    UNKNOWN_REQUEST: "الطلب مش موجود.",
    ALREADY_OPEN: "التخصص مفتوح للطالب أصلًا.",
    ALREADY_PENDING: "فيه طلب معلّق لنفس التخصص.",
    ALREADY_DECIDED: "الطلب ده اتحسم قبل كده.",
    NOT_ADMIN: "الحسم للمشرف بس.",
    NOTE_REQUIRED: "الطلب محتاج سطر يقول ليه.",
    BAD_DECISION: "القرار لازم يكون موافقة أو رفض."
  };
  var ERR = {};
  Object.keys(MSG).forEach(function (k) { ERR[k] = k; });

  function err(code) { var e = new Error(MSG[code] || code); e.code = code; return e; }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }

  function emptyState() {
    return { v: 1, requests: [], decisions: {}, grants: {}, seq: 0 };
  }

  /* --------------------------------------------------------------- reading */

  /* progress: { coreDone: bool } — the caller computes it from the spine. */
  function canOpen(state, input) {
    var track = input && input.track;
    var progress = (input && input.progress) || {};
    var studentId = input && input.studentId;
    if (!track) return { open: false, reason: "UNKNOWN_TRACK" };
    if (track.core) return { open: true, reason: "CORE" };
    var g = state.grants[studentId] || {};
    if (g[track.id]) return { open: true, reason: "GRANTED", at: g[track.id].at, by: g[track.id].by };
    if (progress.coreDone) return { open: true, reason: "CORE_DONE" };
    return { open: false, reason: "LOCKED" };
  }

  function pendingFor(state, studentId, trackId) {
    for (var i = 0; i < state.requests.length; i++) {
      var r = state.requests[i];
      if (r.studentId === studentId && r.trackId === trackId && r.status === "pending") return r;
    }
    return null;
  }

  function requestsOf(state, studentId) {
    return state.requests.filter(function (r) { return r.studentId === studentId; });
  }

  /* The chain a request sits in: itself, the one it replaced, and so on back. */
  function historyOf(state, requestId) {
    var out = [], seen = {}, id = requestId;
    while (id && !seen[id]) {
      seen[id] = 1;
      var r = state.requests.filter(function (x) { return x.id === id; })[0];
      if (!r) break;
      out.push(r);
      id = r.replaces;
    }
    return out;
  }

  /* A pending request nobody answered: reported, never auto-decided. */
  function stalePending(state, at, days) {
    var limit = (days || 7) * 24 * 60 * 60 * 1000;
    return state.requests.filter(function (r) {
      return r.status === "pending" && (at - Date.parse(r.at)) >= limit;
    });
  }

  /* -------------------------------------------------------------- commands */

  function request(state, input) {
    var s = clone(state);
    input = input || {};
    var track = input.track;
    if (!track) throw err(ERR.UNKNOWN_TRACK);
    if (!input.studentId) throw err(ERR.UNKNOWN_STUDENT);
    var note = typeof input.note === "string" ? input.note.trim() : "";
    if (note.length < 3) throw err(ERR.NOTE_REQUIRED);

    var now = canOpen(s, { studentId: input.studentId, track: track, progress: input.progress || {} });
    if (now.open) throw err(ERR.ALREADY_OPEN);
    if (pendingFor(s, input.studentId, track.id)) throw err(ERR.ALREADY_PENDING);

    var previous = s.requests.filter(function (r) {
      return r.studentId === input.studentId && r.trackId === track.id;
    }).pop();

    s.seq += 1;
    var req = {
      id: "rq_" + s.seq,
      studentId: input.studentId,
      trackId: track.id,
      trackName: track.name || track.id,
      note: note,
      status: "pending",
      at: new Date(input.at).toISOString(),
      decidedAt: null,
      decidedBy: null,
      reason: "",
      replaces: previous ? previous.id : null
    };
    s.requests.push(req);
    return { state: s, request: req };
  }

  function decide(state, input) {
    var s = clone(state);
    input = input || {};
    if (!input.adminId || input.adminRole !== "admin") throw err(ERR.NOT_ADMIN);
    var req = s.requests.filter(function (r) { return r.id === input.requestId; })[0];
    if (!req) throw err(ERR.UNKNOWN_REQUEST);
    if (req.status !== "pending") throw err(ERR.ALREADY_DECIDED);
    if (input.decision !== "approve" && input.decision !== "reject") throw err(ERR.BAD_DECISION);
    if (input.decision === "approve" && input.trackExists === false) throw err(ERR.UNKNOWN_TRACK);

    req.status = input.decision === "approve" ? "approved" : "rejected";
    req.decidedAt = new Date(input.at).toISOString();
    req.decidedBy = input.adminId;
    req.reason = typeof input.reason === "string" ? input.reason.trim() : "";

    if (req.status === "approved") {
      s.grants[req.studentId] = s.grants[req.studentId] || {};
      s.grants[req.studentId][req.trackId] = {
        at: req.decidedAt, by: input.adminId, requestId: req.id
      };
    }
    s.decisions[req.id] = { decision: req.status, at: req.decidedAt, by: input.adminId };
    return { state: s, request: req };
  }

  /* An admin can also revoke a grant; the request history stays. */
  function revoke(state, input) {
    var s = clone(state);
    input = input || {};
    if (!input.adminId || input.adminRole !== "admin") throw err(ERR.NOT_ADMIN);
    if (s.grants[input.studentId]) delete s.grants[input.studentId][input.trackId];
    return { state: s };
  }

  return {
    emptyState: emptyState,
    canOpen: canOpen,
    request: request,
    decide: decide,
    revoke: revoke,
    pendingFor: pendingFor,
    requestsOf: requestsOf,
    historyOf: historyOf,
    stalePending: stalePending,
    errors: MSG,
    codes: ERR,
    ROLES: { STUDENT: "student", ADMIN: "admin" }
  };
});
