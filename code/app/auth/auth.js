/* ==========================================================================
   Rafid accounts: registration, sign-in, session and profile.

   No DOM in this file. It takes a storage adapter and a crypto provider, so
   the same code runs against device storage today and against a server
   adapter when one exists, and the tests run it against memory.

     var auth = RafidAuth.create({ store: RafidAuth.localStore("rafid.auth.v1") });
     await auth.register({ name, age, email, password });
     await auth.login(email, password);
     auth.current();            // the signed-in user, or null

   What this is, honestly: passwords are stretched with PBKDF2-SHA256 and never
   stored in clear, but the database is the device. Without a server there is
   no authority that can refuse a request, and a person with the device can
   read every record. The page says so. The interface is built so the server
   adapter replaces the store, not this file.
   ========================================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.RafidAuth = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var VERSION = 1;
  var ITERATIONS = 210000;      /* OWASP 2023 floor for PBKDF2-SHA256 */
  var SALT_BYTES = 16;
  var SESSION_DAYS = 7;
  var MAX_ATTEMPTS = 8;         /* per email, before a cool-down */
  var COOL_DOWN_MS = 15 * 60 * 1000;
  var MIN_BIRTH_YEAR = 1940;
  var MAX_BIRTH_YEAR = 2015;
  var MIN_PASSWORD = 8;

  /* ------------------------------------------------------------- encoding */
  function b64(bytes) {
    var s = "", i;
    for (i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoaSafe(s);
  }
  function unb64(str) {
    var raw = atobSafe(str), out = new Uint8Array(raw.length), i;
    for (i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }
  function btoaSafe(s) {
    if (typeof btoa === "function") return btoa(s);
    return Buffer.from(s, "binary").toString("base64");
  }
  function atobSafe(s) {
    if (typeof atob === "function") return atob(s);
    return Buffer.from(s, "base64").toString("binary");
  }
  function randomBytes(n) {
    var out = new Uint8Array(n);
    if (typeof crypto !== "undefined" && crypto.getRandomValues) crypto.getRandomValues(out);
    else throw new Error("no secure random source");
    return out;
  }
  /* constant-time comparison of two byte arrays */
  function sameBytes(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    var diff = 0, i;
    for (i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
    return diff === 0;
  }

  /* ---------------------------------------------------------------- crypto */
  function subtle() {
    if (typeof crypto !== "undefined" && crypto.subtle) return crypto.subtle;
    throw new Error("WebCrypto is not available in this browser");
  }
  async function stretch(password, salt, iterations) {
    var enc = new TextEncoder();
    var key = await subtle().importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
    var bits = await subtle().deriveBits(
      { name: "PBKDF2", salt: salt, iterations: iterations, hash: "SHA-256" },
      key, 256
    );
    return new Uint8Array(bits);
  }

  /* ------------------------------------------------------------ validation */
  var ERRORS = {
    NAME: "الاسم لازم حرفين على الأقل.",
    BIRTH_YEAR: "سنة الميلاد لازم تكون بين " + MIN_BIRTH_YEAR + " و" + MAX_BIRTH_YEAR + ".",
    PHONE: "رقم التليفون لازم يكون رقم مصري: 010 أو 011 أو 012 أو 015 وبعده 8 أرقام.",
    STUDY_YEAR: "الفرقة من 1 لـ7.",
    UNIVERSITY: "الجامعة مطلوبة.",
    FACULTY: "الكلية مطلوبة.",
    EMAIL: "الإيميل مش صحيح.",
    PASSWORD: "الباسورد لازم " + MIN_PASSWORD + " حروف على الأقل، وفيه حرف ورقم.",
    EMAIL_TAKEN: "فيه حساب بالإيميل ده.",
    BAD_CREDENTIALS: "الإيميل أو الباسورد غلط.",
    LOCKED_OUT: "محاولات كتير. جرّب بعد ربع ساعة.",
    NOT_SIGNED_IN: "مفيش حد مسجل الدخول.",
    OLD_PASSWORD: "الباسورد الحالي غلط."
  };

  function clean(s) { return typeof s === "string" ? s.trim() : ""; }
  function lower(s) { return clean(s).toLowerCase(); }

  function checkName(name) {
    var n = clean(name);
    if (n.length < 2 || n.length > 80) throw err("NAME", ERRORS.NAME);
    return n;
  }
  function checkBirthYear(year) {
    var n = Number(year);
    if (!Number.isInteger(n) || n < MIN_BIRTH_YEAR || n > MAX_BIRTH_YEAR) throw err("BIRTH_YEAR", ERRORS.BIRTH_YEAR);
    return n;
  }
  /* Egyptian mobile numbers, written either way round. Stored as 01XXXXXXXXX. */
  function checkPhone(phone) {
    var raw = clean(phone).replace(/[\s\-()]/g, "");
    var m = /^(?:\+20|0020|0)?(1[0125]\d{8})$/.exec(raw);
    if (!m) throw err("PHONE", ERRORS.PHONE);
    return "0" + m[1];
  }
  function checkStudyYear(v, required) {
    if (v === undefined || v === null || v === "") {
      if (required) throw err("STUDY_YEAR", ERRORS.STUDY_YEAR);
      return null;
    }
    var n = Number(v);
    if (!Number.isInteger(n) || n < 1 || n > 7) throw err("STUDY_YEAR", ERRORS.STUDY_YEAR);
    return n;
  }
  function optText(v, max) {
    var t = clean(v);
    if (!t) return "";
    return t.slice(0, max || 80);
  }
  /* university and faculty are part of the identity the achievement paper
     prints, so the account cannot be made without them */
  function checkRequired(v, code, message) {
    var t = optText(v, 80);
    if (t.length < 2) throw err(code, message);
    return t;
  }
  /* The age is never stored: it is computed from the birth year on every read,
     so the two can never disagree. */
  function ageFrom(birthYear, at) {
    if (!birthYear) return null;
    var d = new Date(at || Date.now());
    var a = d.getFullYear() - birthYear;
    var m = d.getMonth() + 1;
    return m < 8 ? a - 1 : a;   /* the birthday is not known: the year rolls over in August */
  }
  function checkEmail(email) {
    var e = clean(email);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) || e.length > 254) throw err("EMAIL", ERRORS.EMAIL);
    return e;
  }
  function checkPassword(pw) {
    var p = typeof pw === "string" ? pw : "";
    if (p.length < MIN_PASSWORD || p.length > 200) throw err("PASSWORD", ERRORS.PASSWORD);
    if (!/[A-Za-z\u0600-\u06FF]/.test(p) || !/[0-9]/.test(p)) throw err("PASSWORD", ERRORS.PASSWORD);
    return p;
  }
  function err(code, message) {
    var e = new Error(message || code);
    e.code = code;
    return e;
  }

  /* --------------------------------------------------------------- the API */
  function create(options) {
    options = options || {};
    var store = options.store;
    if (!store || typeof store.read !== "function" || typeof store.write !== "function") {
      throw new Error("create() needs a store with read() and write()");
    }
    var now = options.now || function () { return Date.now(); };
    var key = options.key || "rafid.auth.v" + VERSION;

    async function load() {
      var raw = await store.read(key);
      var db = raw ? JSON.parse(raw) : null;
      if (!db || typeof db !== "object") db = {};
      if (!Array.isArray(db.users)) db.users = [];
      if (!db.session || typeof db.session !== "object") db.session = null;
      if (!db.attempts || typeof db.attempts !== "object") db.attempts = {};
      return db;
    }
    async function save(db) { await store.write(key, JSON.stringify(db)); }

    function publicUser(u) {
      if (!u) return null;
      return {
        id: u.id, name: u.name, email: u.email, role: u.role, createdAt: u.createdAt,
        birthYear: u.birthYear, age: ageFrom(u.birthYear, Date.now()),
        phone: u.phone, university: u.university, faculty: u.faculty,
        studyYear: u.studyYear, specialty: u.specialty,
        emailVerified: false          /* there is no server to verify with yet */
      };
    }
    function findByEmail(db, email) {
      var e = lower(email), i;
      for (i = 0; i < db.users.length; i++) if (db.users[i].emailLower === e) return db.users[i];
      return null;
    }
    function attemptsOf(db, email) {
      var rec = db.attempts[lower(email)];
      if (!rec) return { count: 0, lastAt: 0 };
      return rec;
    }
    function lockedOut(db, email) {
      var rec = attemptsOf(db, email);
      if (rec.count < MAX_ATTEMPTS) return false;
      return (now() - rec.lastAt) < COOL_DOWN_MS;
    }

    async function register(input) {
      input = input || {};
      var name = checkName(input.name);
      var birthYear = checkBirthYear(input.birthYear);
      var phone = checkPhone(input.phone);
      var university = checkRequired(input.university, "UNIVERSITY", ERRORS.UNIVERSITY);
      var faculty = checkRequired(input.faculty, "FACULTY", ERRORS.FACULTY);
      var studyYear = checkStudyYear(input.studyYear, true);
      var email = checkEmail(input.email);
      var password = checkPassword(input.password);
      var db = await load();
      if (findByEmail(db, email)) throw err("EMAIL_TAKEN", ERRORS.EMAIL_TAKEN);

      var salt = randomBytes(SALT_BYTES);
      var hash = await stretch(password, salt, ITERATIONS);
      var user = {
        id: "u_" + b64(randomBytes(9)).replace(/[^A-Za-z0-9]/g, "").slice(0, 12),
        name: name,
        birthYear: birthYear,
        phone: phone,
        university: university,
        faculty: faculty,
        studyYear: studyYear,
        specialty: optText(input.specialty),
        email: email,
        emailLower: lower(email),
        salt: b64(salt),
        hash: b64(hash),
        iterations: ITERATIONS,
        role: db.users.length === 0 ? "admin" : "student",  /* the first account owns the device */
        createdAt: new Date(now()).toISOString()
      };
      db.users.push(user);
      db.session = newSession(user, now());
      await save(db);
      return publicUser(user);
    }

    async function login(email, password) {
      var e = checkEmail(email);
      var db = await load();
      if (lockedOut(db, e)) throw err("LOCKED_OUT", ERRORS.LOCKED_OUT);
      var user = findByEmail(db, e);
      var pw = typeof password === "string" ? password : "";
      var ok = false;
      if (user) {
        var hash = await stretch(pw, unb64(user.salt), user.iterations || ITERATIONS);
        ok = sameBytes(hash, unb64(user.hash));
      }
      if (!ok) {
        var rec = attemptsOf(db, e);
        db.attempts[lower(e)] = { count: (rec.count || 0) + 1, lastAt: now() };
        await save(db);
        throw err("BAD_CREDENTIALS", ERRORS.BAD_CREDENTIALS);
      }
      delete db.attempts[lower(e)];
      db.session = newSession(user, now());
      await save(db);
      return publicUser(user);
    }

    function newSession(user, at) {
      return {
        token: b64(randomBytes(32)),
        userId: user.id,
        startedAt: at,
        expiresAt: at + SESSION_DAYS * 24 * 60 * 60 * 1000
      };
    }

    async function current() {
      var db = await load();
      if (!db.session) return null;
      if (db.session.expiresAt <= now()) { db.session = null; await save(db); return null; }
      var u = db.users.filter(function (x) { return x.id === db.session.userId; })[0];
      return publicUser(u || null);
    }

    async function logout() {
      var db = await load();
      db.session = null;
      await save(db);
      return true;
    }

    async function updateProfile(patch) {
      patch = patch || {};
      var db = await load();
      var me = signedIn(db);
      if (patch.name !== undefined) me.name = checkName(patch.name);
      if (patch.birthYear !== undefined) me.birthYear = checkBirthYear(patch.birthYear);
      if (patch.phone !== undefined) me.phone = checkPhone(patch.phone);
      if (patch.university !== undefined) me.university = checkRequired(patch.university, "UNIVERSITY", ERRORS.UNIVERSITY);
      if (patch.faculty !== undefined) me.faculty = checkRequired(patch.faculty, "FACULTY", ERRORS.FACULTY);
      if (patch.studyYear !== undefined) me.studyYear = checkStudyYear(patch.studyYear, true);
      if (patch.specialty !== undefined) me.specialty = optText(patch.specialty);
      if (patch.email !== undefined) {
        var e = checkEmail(patch.email);
        var other = findByEmail(db, e);
        if (other && other.id !== me.id) throw err("EMAIL_TAKEN", ERRORS.EMAIL_TAKEN);
        me.email = e;
        me.emailLower = lower(e);
      }
      await save(db);
      return publicUser(me);
    }

    async function changePassword(oldPassword, newPassword) {
      var db = await load();
      var me = signedIn(db);
      var hash = await stretch(typeof oldPassword === "string" ? oldPassword : "", unb64(me.salt), me.iterations || ITERATIONS);
      if (!sameBytes(hash, unb64(me.hash))) throw err("OLD_PASSWORD", ERRORS.OLD_PASSWORD);
      var pw = checkPassword(newPassword);
      var salt = randomBytes(SALT_BYTES);
      me.salt = b64(salt);
      me.hash = b64(await stretch(pw, salt, ITERATIONS));
      me.iterations = ITERATIONS;
      await save(db);
      return true;
    }

    /* the account list, for the admin panel; never carries a hash or a salt */
    async function listUsers() {
      var db = await load();
      var me = signedIn(db);
      if (me.role !== "admin") throw err("NOT_ADMIN", "لوحة المشرفين للمشرف بس.");
      return db.users.map(publicUser);
    }

    function signedIn(db) {
      if (!db.session || db.session.expiresAt <= now()) throw err("NOT_SIGNED_IN", ERRORS.NOT_SIGNED_IN);
      var u = db.users.filter(function (x) { return x.id === db.session.userId; })[0];
      if (!u) throw err("NOT_SIGNED_IN", ERRORS.NOT_SIGNED_IN);
      return u;
    }

    return {
      register: register,
      login: login,
      logout: logout,
      current: current,
      updateProfile: updateProfile,
      changePassword: changePassword,
      listUsers: listUsers,
      errors: ERRORS,
      constants: {
        ITERATIONS: ITERATIONS, SESSION_DAYS: SESSION_DAYS, MAX_ATTEMPTS: MAX_ATTEMPTS,
        MIN_BIRTH_YEAR: MIN_BIRTH_YEAR, MAX_BIRTH_YEAR: MAX_BIRTH_YEAR,
        MIN_PASSWORD: MIN_PASSWORD
      }
    };
  }

  /* ------------------------------------------------------------- adapters */
  function memoryStore(seed) {
    var box = seed || {};
    return {
      read: async function (k) { return Object.prototype.hasOwnProperty.call(box, k) ? box[k] : null; },
      write: async function (k, v) { box[k] = v; },
      raw: function () { return box; }
    };
  }
  function localStore(namespace) {
    var ns = namespace || "rafid.auth.v1";
    return {
      read: async function (k) { try { return window.localStorage.getItem(ns + ":" + k); } catch (e) { return null; } },
      write: async function (k, v) { try { window.localStorage.setItem(ns + ":" + k, v); } catch (e) {} }
    };
  }

  return { create: create, memoryStore: memoryStore, localStore: localStore, ageFrom: ageFrom, VERSION: VERSION };
});
