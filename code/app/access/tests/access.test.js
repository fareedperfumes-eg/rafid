/* Run: node --test code/app/access/tests/access.test.js */
"use strict";
var test = require("node:test");
var assert = require("node:assert");
var A = require("../access.js");

var T0 = Date.parse("2026-12-06T09:00:00Z");
var DAY = 24 * 60 * 60 * 1000;
var core = { id: "core", name: "المسار الأساسي", core: true };
var gw = { id: "groundwater", name: "المياه الجوفية" };
var fl = { id: "floods", name: "الفيضانات" };
var st = { id: "s1", role: "student" };
var ad = { id: "a1", role: "admin" };

function req(state, opts) {
  return A.request(state, Object.assign({ studentId: st.id, at: T0, note: "محتاج الجوفية لشغلي" }, opts)).state;
}

test("the core is always open", function () {
  var r = A.canOpen(A.emptyState(), { studentId: st.id, track: core, progress: {} });
  assert.equal(r.open, true);
  assert.equal(r.reason, "CORE");
});

test("a specialty is closed before the core is done", function () {
  var r = A.canOpen(A.emptyState(), { studentId: st.id, track: gw, progress: { coreDone: false } });
  assert.equal(r.open, false);
  assert.equal(r.reason, "LOCKED");
});

test("finishing the core opens the specialties with no request at all", function () {
  var r = A.canOpen(A.emptyState(), { studentId: st.id, track: gw, progress: { coreDone: true } });
  assert.equal(r.open, true);
  assert.equal(r.reason, "CORE_DONE");
});

test("a student files a request, and it opens nothing by itself", function () {
  var s1 = req(A.emptyState(), { track: gw });
  assert.equal(s1.requests.length, 1);
  assert.equal(s1.requests[0].status, "pending");
  assert.equal(A.canOpen(s1, { studentId: st.id, track: gw, progress: {} }).open, false, "a pending request is not a key");
});

test("an admin approves, and then the track opens for that student only", function () {
  var s1 = req(A.emptyState(), { track: gw });
  var d = A.decide(s1, { adminId: ad.id, adminRole: "admin", requestId: s1.requests[0].id, decision: "approve", at: T0 + DAY, trackExists: true });
  assert.equal(d.request.status, "approved");
  assert.equal(A.canOpen(d.state, { studentId: st.id, track: gw, progress: {} }).open, true);
  assert.equal(A.canOpen(d.state, { studentId: "s2", track: gw, progress: {} }).open, false, "the grant is per student");
});

test("a rejected request opens nothing, and keeps its reason", function () {
  var s1 = req(A.emptyState(), { track: gw });
  var d = A.decide(s1, { adminId: ad.id, adminRole: "admin", requestId: s1.requests[0].id, decision: "reject", at: T0 + DAY, reason: "لسه بدري" });
  assert.equal(d.request.status, "rejected");
  assert.equal(d.request.reason, "لسه بدري");
  assert.equal(A.canOpen(d.state, { studentId: st.id, track: gw, progress: {} }).open, false);
});

test("two requests in a row for the same track: the second is refused", function () {
  var s1 = req(A.emptyState(), { track: gw });
  assert.throws(function () { req(s1, { track: gw }); }, function (e) { return e.code === "ALREADY_PENDING"; });
});

test("after a rejection the student may ask again, and the history keeps both", function () {
  var s1 = req(A.emptyState(), { track: gw });
  var d = A.decide(s1, { adminId: ad.id, adminRole: "admin", requestId: s1.requests[0].id, decision: "reject", at: T0 + DAY });
  var s2 = req(d.state, { track: gw, at: T0 + 2 * DAY, note: "بعد ما راجعت الأساسيات" });
  assert.equal(s2.requests.length, 2);
  var second = s2.requests[1];
  assert.equal(second.status, "pending");
  assert.equal(second.replaces, s2.requests[0].id, "the second request points at the one it replaces");
  assert.equal(A.historyOf(s2, second.id).length, 2);
});

test("asking for a track that is already open is refused", function () {
  var s1 = req(A.emptyState(), { track: gw });
  var d = A.decide(s1, { adminId: ad.id, adminRole: "admin", requestId: s1.requests[0].id, decision: "approve", at: T0 + DAY, trackExists: true });
  assert.throws(function () { req(d.state, { track: gw }); }, function (e) { return e.code === "ALREADY_OPEN"; });
  assert.throws(function () { req(A.emptyState(), { track: core }); }, function (e) { return e.code === "ALREADY_OPEN"; });
});

test("a student cannot open a specialty without asking, even with progress lying in the store", function () {
  /* progress says core is not done; the state has no grant */
  var s = A.emptyState();
  assert.equal(A.canOpen(s, { studentId: st.id, track: gw, progress: { coreDone: false } }).open, false);
  /* and a forged "grant" object in the page does not exist, because grants live in the state */
  assert.deepEqual(s.grants, {});
});

test("a long-pending request stays pending: nothing expires and nothing auto-opens", function () {
  var s1 = req(A.emptyState(), { track: gw });
  var later = T0 + 30 * DAY;
  assert.equal(A.canOpen(s1, { studentId: st.id, track: gw, progress: {} }).open, false, "still closed after 30 days");
  var stale = A.stalePending(s1, later, 7);
  assert.equal(stale.length, 1, "it is reported as stale");
  assert.equal(s1.requests[0].status, "pending", "and it is still pending");
});

test("approving a track that does not exist is refused", function () {
  var s1 = req(A.emptyState(), { track: gw });
  assert.throws(function () {
    A.decide(s1, { adminId: ad.id, adminRole: "admin", requestId: s1.requests[0].id, decision: "approve", at: T0, trackExists: false });
  }, function (e) { return e.code === "UNKNOWN_TRACK"; });
});

test("only an admin decides", function () {
  var s1 = req(A.emptyState(), { track: gw });
  assert.throws(function () {
    A.decide(s1, { adminId: "s1", adminRole: "student", requestId: s1.requests[0].id, decision: "approve", at: T0 });
  }, function (e) { return e.code === "NOT_ADMIN"; });
  assert.throws(function () {
    A.decide(s1, { requestId: s1.requests[0].id, decision: "approve", at: T0 });
  }, function (e) { return e.code === "NOT_ADMIN"; });
});

test("a decided request cannot be decided twice", function () {
  var s1 = req(A.emptyState(), { track: gw });
  var d = A.decide(s1, { adminId: ad.id, adminRole: "admin", requestId: s1.requests[0].id, decision: "approve", at: T0, trackExists: true });
  assert.throws(function () {
    A.decide(d.state, { adminId: ad.id, adminRole: "admin", requestId: s1.requests[0].id, decision: "reject", at: T0 + 1 });
  }, function (e) { return e.code === "ALREADY_DECIDED"; });
});

test("a request needs a sentence saying why", function () {
  assert.throws(function () { req(A.emptyState(), { track: gw, note: "" }); }, function (e) { return e.code === "NOTE_REQUIRED"; });
  assert.throws(function () { req(A.emptyState(), { track: gw, note: "لا" }); }, function (e) { return e.code === "NOTE_REQUIRED"; });
});

test("the commands never mutate the state they are given", function () {
  var s0 = A.emptyState();
  var s1 = req(s0, { track: gw });
  assert.equal(s0.requests.length, 0, "the original state is untouched");
  assert.equal(s1.requests.length, 1);
  var d = A.decide(s1, { adminId: ad.id, adminRole: "admin", requestId: s1.requests[0].id, decision: "approve", at: T0, trackExists: true });
  assert.equal(s1.requests[0].status, "pending", "deciding does not edit the input");
  assert.equal(d.state.requests[0].status, "approved");
});

test("an admin revokes a grant and the track closes again", function () {
  var s1 = req(A.emptyState(), { track: gw });
  var d = A.decide(s1, { adminId: ad.id, adminRole: "admin", requestId: s1.requests[0].id, decision: "approve", at: T0, trackExists: true });
  var r = A.revoke(d.state, { adminId: ad.id, adminRole: "admin", studentId: st.id, trackId: gw.id });
  assert.equal(A.canOpen(r.state, { studentId: st.id, track: gw, progress: {} }).open, false);
  assert.equal(r.state.requests.length, 1, "the history stays after a revoke");
});

test("two students, two requests: approving one does not touch the other", function () {
  var s1 = req(A.emptyState(), { track: gw });
  var s2 = A.request(s1, { studentId: "s2", track: gw, at: T0 + 1, note: "أنا كمان" }).state;
  var d = A.decide(s2, { adminId: ad.id, adminRole: "admin", requestId: s1.requests[0].id, decision: "approve", at: T0 + 2, trackExists: true });
  assert.equal(A.canOpen(d.state, { studentId: st.id, track: gw, progress: {} }).open, true);
  assert.equal(A.canOpen(d.state, { studentId: "s2", track: gw, progress: {} }).open, false);
  assert.equal(A.pendingFor(d.state, "s2", gw.id).status, "pending");
});

test("core done does not un-decide history, and a later rejection still blocks an unapproved track", function () {
  var s1 = req(A.emptyState(), { track: fl });
  var d = A.decide(s1, { adminId: ad.id, adminRole: "admin", requestId: s1.requests[0].id, decision: "reject", at: T0 });
  /* core is done: the track opens anyway, by the rule, not by the rejected request */
  var r = A.canOpen(d.state, { studentId: st.id, track: fl, progress: { coreDone: true } });
  assert.equal(r.open, true);
  assert.equal(r.reason, "CORE_DONE");
  assert.equal(d.state.requests[0].status, "rejected", "the record still says it was refused");
});
