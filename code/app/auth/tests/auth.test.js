/* Run: node --test code/app/auth/tests/  (Node 18+, no packages) */
"use strict";
var test = require("node:test");
var assert = require("node:assert");
var RafidAuth = require("../auth.js");

function fresh(opts) {
  var clock = { t: Date.parse("2026-12-06T09:00:00Z") };
  var store = RafidAuth.memoryStore();
  var auth = RafidAuth.create({
    store: store,
    now: function () { return clock.t; },
    key: "db"
  });
  return { auth: auth, store: store, clock: clock };
}
var ID = { university: "جامعة القاهرة", faculty: "كلية الهندسة", studyYear: 4 };
var good = Object.assign({ name: "فريد صالح", birthYear: 1993, email: "fareed@example.com", phone: "01123456789", password: "Water2026x" }, ID);

test("registers a student and returns the public record", async function () {
  var f = fresh();
  var u = await f.auth.register(good);
  assert.equal(u.name, "فريد صالح");
  assert.equal(u.birthYear, 1993);
  assert.equal(u.phone, "01123456789");
  assert.equal(typeof u.age, "number", "the age is computed, never stored");
  assert.equal(u.email, "fareed@example.com");
  assert.equal(u.role, "admin", "the first account on a device owns it");
  assert.ok(u.id.startsWith("u_"));
  assert.equal(u.hash, undefined, "a hash never leaves the module");
  assert.equal(u.salt, undefined);
});

test("the stored record carries no plain password", async function () {
  var f = fresh();
  await f.auth.register(good);
  var raw = f.store.raw().db;
  assert.equal(raw.indexOf(good.password), -1, "the password appears nowhere in storage");
  var db = JSON.parse(raw);
  assert.equal(db.users.length, 1);
  assert.ok(db.users[0].hash.length > 20);
  assert.ok(db.users[0].salt.length > 10);
});

test("two accounts with the same password get different hashes", async function () {
  var f = fresh();
  await f.auth.register(good);
  await f.auth.register(Object.assign({ name: "سارة", birthYear: 1998, email: "sara@example.com", phone: "01098765432", password: good.password }, ID));
  var db = JSON.parse(f.store.raw().db);
  assert.notEqual(db.users[0].hash, db.users[1].hash, "a shared salt would leak that two people chose the same password");
  assert.notEqual(db.users[0].salt, db.users[1].salt);
});

test("a second account is a student, not an admin", async function () {
  var f = fresh();
  await f.auth.register(good);
  var u = await f.auth.register(Object.assign({ name: "سارة", birthYear: 1998, email: "sara@example.com", phone: "01098765432", password: "Water2026x" }, ID));
  assert.equal(u.role, "student");
});

test("refuses a duplicate email, in any letter case", async function () {
  var f = fresh();
  await f.auth.register(good);
  await assert.rejects(
    f.auth.register(Object.assign({ name: "آخر", birthYear: 1995, email: "FAREED@Example.com", phone: "01234567890", password: "Water2026x" }, ID)),
    function (e) { return e.code === "EMAIL_TAKEN"; }
  );
});

test("rejects a bad name, age, email and password", async function () {
  var f = fresh();
  function c(o) { return Object.assign({ name: "اسم", birthYear: 1993, email: "a@b.co", phone: "01123456789", password: "Water2026x" }, ID, o); }
  var cases = [
    [c({ name: "ف" }), "NAME"],
    [c({ birthYear: 1939 }), "BIRTH_YEAR"],
    [c({ birthYear: 2016 }), "BIRTH_YEAR"],
    [c({ birthYear: 1990.5 }), "BIRTH_YEAR"],
    [c({ email: "a@b" }), "EMAIL"],
    [c({ phone: "01312345678" }), "PHONE"],
    [c({ phone: "0112345678" }), "PHONE"],
    [c({ password: "short1" }), "PASSWORD"],
    [c({ password: "allletters" }), "PASSWORD"],
    [c({ studyYear: 9 }), "STUDY_YEAR"],
    [c({ studyYear: null }), "STUDY_YEAR"],
    [c({ university: "" }), "UNIVERSITY"],
    [c({ university: " " }), "UNIVERSITY"],
    [c({ faculty: "" }), "FACULTY"]
  ];
  for (var i = 0; i < cases.length; i++) {
    await assert.rejects(f.auth.register(cases[i][0]), function (e) { return e.code === cases[i][1]; }, "case " + i);
  }
});

test("signs in with the right password and refuses the wrong one", async function () {
  var f = fresh();
  await f.auth.register(good);
  await f.auth.logout();
  assert.equal(await f.auth.current(), null);
  await assert.rejects(f.auth.login(good.email, "wrong2026x"), function (e) { return e.code === "BAD_CREDENTIALS"; });
  var u = await f.auth.login(good.email, good.password);
  assert.equal(u.email, good.email);
  assert.equal((await f.auth.current()).id, u.id);
});

test("sign-in ignores the letter case of the email", async function () {
  var f = fresh();
  await f.auth.register(good);
  await f.auth.logout();
  var u = await f.auth.login("  FAREED@EXAMPLE.COM ", good.password);
  assert.equal(u.email, "fareed@example.com");
});

test("an unknown email is the same error as a wrong password", async function () {
  var f = fresh();
  await f.auth.register(good);
  await assert.rejects(f.auth.login("nobody@example.com", "Water2026x"), function (e) { return e.code === "BAD_CREDENTIALS"; });
});

test("eight wrong tries lock the account for fifteen minutes", async function () {
  var f = fresh();
  await f.auth.register(good);
  await f.auth.logout();
  for (var i = 0; i < 8; i++) {
    await assert.rejects(f.auth.login(good.email, "wrong2026x"), function (e) { return e.code === "BAD_CREDENTIALS"; });
  }
  await assert.rejects(f.auth.login(good.email, good.password), function (e) { return e.code === "LOCKED_OUT"; });
  f.clock.t += 15 * 60 * 1000 + 1;
  var u = await f.auth.login(good.email, good.password);
  assert.equal(u.email, good.email);
});

test("the session survives a reload of the same store", async function () {
  var f = fresh();
  await f.auth.register(good);
  var again = RafidAuth.create({ store: f.store, now: function () { return f.clock.t; }, key: "db" });
  var u = await again.current();
  assert.ok(u, "a second instance over the same storage sees the session");
  assert.equal(u.email, good.email);
});

test("the session expires after seven days", async function () {
  var f = fresh();
  await f.auth.register(good);
  f.clock.t += 7 * 24 * 60 * 60 * 1000 - 1000;
  assert.ok(await f.auth.current(), "still valid one second before");
  f.clock.t += 2000;
  assert.equal(await f.auth.current(), null);
});

test("logout ends the session", async function () {
  var f = fresh();
  await f.auth.register(good);
  await f.auth.logout();
  assert.equal(await f.auth.current(), null);
  await assert.rejects(f.auth.updateProfile({ name: "غيره" }), function (e) { return e.code === "NOT_SIGNED_IN"; });
});

test("the profile can be edited, and a taken email is refused", async function () {
  var f = fresh();
  await f.auth.register(good);
  await f.auth.register(Object.assign({ name: "سارة", birthYear: 1998, email: "sara@example.com", phone: "01098765432", password: "Water2026x" }, ID));
  await f.auth.logout();
  await f.auth.login(good.email, good.password);
  var u = await f.auth.updateProfile({ name: "فريد صلاح", birthYear: 1992, university: "جامعة القاهرة", faculty: "الهندسة", studyYear: 4, specialty: "ري وهيدروليكا" });
  assert.equal(u.name, "فريد صلاح");
  assert.equal(u.birthYear, 1992);
  assert.equal(u.university, "جامعة القاهرة");
  assert.equal(u.studyYear, 4);
  await assert.rejects(f.auth.updateProfile({ email: "sara@example.com" }), function (e) { return e.code === "EMAIL_TAKEN"; });
  var v = await f.auth.updateProfile({ email: "new@example.com" });
  assert.equal(v.email, "new@example.com");
});

test("changing the password needs the old one, and the new one works", async function () {
  var f = fresh();
  await f.auth.register(good);
  await assert.rejects(f.auth.changePassword("wrong2026x", "River2027y"), function (e) { return e.code === "OLD_PASSWORD"; });
  await f.auth.changePassword(good.password, "River2027y");
  await f.auth.logout();
  await assert.rejects(f.auth.login(good.email, good.password), function (e) { return e.code === "BAD_CREDENTIALS"; });
  var u = await f.auth.login(good.email, "River2027y");
  assert.equal(u.email, good.email);
});

test("only an admin lists the users, and the list carries no secrets", async function () {
  var f = fresh();
  await f.auth.register(good);                                   /* first: admin */
  await f.auth.register(Object.assign({ name: "سارة", birthYear: 1998, email: "sara@example.com", phone: "01098765432", password: "Water2026x" }, ID));
  await f.auth.logout();
  await f.auth.login(good.email, good.password);   /* back as the admin */
  var list = await f.auth.listUsers();
  assert.equal(list.length, 2);
  assert.deepEqual(Object.keys(list[0]).sort(), ["age", "birthYear", "createdAt", "email", "emailVerified", "faculty", "id", "name", "phone", "role", "specialty", "studyYear", "university"]);
  await f.auth.logout();
  await f.auth.login("sara@example.com", "Water2026x");
  await assert.rejects(f.auth.listUsers(), function (e) { return e.code === "NOT_ADMIN"; });
});

test("the iteration count is the one the constant promises", async function () {
  var f = fresh();
  var u = await f.auth.register(good);
  var db = JSON.parse(f.store.raw().db);
  assert.equal(db.users[0].iterations, RafidAuth.create({ store: f.store }).constants.ITERATIONS);
  assert.ok(db.users[0].iterations >= 200000);
  assert.ok(u);
});

test("the age is computed from the birth year, and rolls over in August", function () {
  assert.equal(RafidAuth.ageFrom(1993, Date.parse("2026-12-06T09:00:00Z")), 33);
  assert.equal(RafidAuth.ageFrom(1993, Date.parse("2026-03-01T09:00:00Z")), 32);
  assert.equal(RafidAuth.ageFrom(null), null);
});

test("specialty is optional, the identity fields are carried, and the email starts unverified", async function () {
  var f = fresh();
  var u = await f.auth.register(good);
  assert.equal(u.specialty, "", "an undeclared specialty stays empty, it is not filled in");
  assert.equal(u.university, "جامعة القاهرة");
  assert.equal(u.faculty, "كلية الهندسة");
  assert.equal(u.studyYear, 4);
  assert.equal(u.emailVerified, false, "there is no server to verify the email with");
});
