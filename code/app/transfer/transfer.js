/* ==========================================================================
   Rafid progress transfer: a code one device shows and another device reads.

   This is a transfer, not a sync. Nothing is stored anywhere but the two
   devices: there is no server to hold the record and no account that carries it,
   so the code is the whole mechanism. It moves the progress record and the
   level records as they are, and an import replaces what the other device had.

   The code carries the student's name and progress, so it is not printed in
   plain text: the payload is encrypted with AES-GCM under a key derived from a
   short phrase the student types. A short phrase keeps the code from being read
   at a glance and is not a defence against someone guessing hard, and the page
   says so next to the code.

     var made = await RafidTransfer.make({ name: n, levels: l, progress: p }, key);
     if (made.ok) show(made.code);
     var got = await RafidTransfer.read(code, key);
     if (got.ok) RafidTransfer.summary(got.payload);
   ========================================================================== */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.RafidTransfer = api;
})(typeof self !== "undefined" ? self : this, function (root) {
  "use strict";

  var MAGIC = "MRD1";
  var VERSION = 1;
  var ITER = 200000;
  var MIN_KEY = 6;
  var SALT = 16;
  var IV = 12;

  /* the crypto lives in the browser; under node it is on globalThis.crypto or in
     the crypto module, so the same code runs in the tests */
  function webcrypto() {
    if (root && root.crypto && root.crypto.subtle) return root.crypto;
    if (typeof globalThis !== "undefined" && globalThis.crypto && globalThis.crypto.subtle) return globalThis.crypto;
    if (typeof require === "function") {
      try {
        var c = require("crypto");
        if (c && c.webcrypto && c.webcrypto.subtle) return c.webcrypto;
      } catch (e) { /* not node, or no webcrypto: reported below */ }
    }
    return null;
  }

  function rand(n) {
    var c = webcrypto();
    var out = new Uint8Array(n);
    c.getRandomValues(out);
    return out;
  }

  function concat(a, b) {
    var out = new Uint8Array(a.length + b.length);
    out.set(a, 0);
    out.set(b, a.length);
    return out;
  }

  function b64u(bytes) {
    var s = "", i;
    for (i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function unb64u(str) {
    var s = str.replace(/-/g, "+").replace(/_/g, "/"), raw = atob(s), out = new Uint8Array(raw.length), i;
    for (i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }

  function textBytes(str) { return new TextEncoder().encode(str); }
  function bytesText(bytes) { return new TextDecoder().decode(bytes); }

  function keyFrom(phrase, salt) {
    var c = webcrypto();
    return c.subtle.importKey("raw", textBytes(phrase), "PBKDF2", false, ["deriveKey"]).then(function (base) {
      return c.subtle.deriveKey(
        { name: "PBKDF2", salt: salt, iterations: ITER, hash: "SHA-256" },
        base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]
      );
    });
  }

  function cleanKey(key) { return typeof key === "string" ? key.trim() : ""; }

  /* what a payload is allowed to contain: a name, the level records, the
     progress record. Nothing else, so a code cannot smuggle in a password. */
  function valid(p) {
    return !!p && p.v === VERSION &&
      typeof p.name === "string" &&
      p.levels && typeof p.levels === "object" &&
      p.progress && typeof p.progress === "object" &&
      p.progress.topics && typeof p.progress.topics === "object";
  }

  function make(payload, key) {
    var phrase = cleanKey(key);
    if (phrase.length < MIN_KEY) return Promise.resolve({ ok: false, reason: "KEY_SHORT", min: MIN_KEY });
    if (!payload || typeof payload.name !== "string") return Promise.resolve({ ok: false, reason: "NO_PAYLOAD" });
    var c = webcrypto();
    if (!c || !c.subtle) return Promise.resolve({ ok: false, reason: "NO_CRYPTO" });

    var body = {
      v: VERSION,
      at: payload.at || new Date().toISOString(),
      name: payload.name,
      levels: payload.levels || {},
      progress: payload.progress || { v: 2, topics: {} }
    };
    var salt = rand(SALT), iv = rand(IV);
    return keyFrom(phrase, salt).then(function (k) {
      return c.subtle.encrypt({ name: "AES-GCM", iv: iv }, k, textBytes(JSON.stringify(body)));
    }).then(function (ct) {
      var bytes = concat(concat(salt, iv), new Uint8Array(ct));
      return { ok: true, code: MAGIC + "." + b64u(bytes), bytes: bytes.length };
    });
  }

  function read(code, key) {
    var phrase = cleanKey(key);
    var text = typeof code === "string" ? code.replace(/\s+/g, "") : "";
    if (!text) return Promise.resolve({ ok: false, reason: "EMPTY" });
    if (phrase.length < MIN_KEY) return Promise.resolve({ ok: false, reason: "KEY_SHORT", min: MIN_KEY });
    if (text.indexOf(MAGIC + ".") !== 0) return Promise.resolve({ ok: false, reason: "BAD_CODE" });

    var bytes;
    try { bytes = unb64u(text.slice(MAGIC.length + 1)); } catch (e) { return Promise.resolve({ ok: false, reason: "BAD_CODE" }); }
    if (bytes.length <= SALT + IV + 16) return Promise.resolve({ ok: false, reason: "BAD_CODE" });

    var c = webcrypto();
    if (!c || !c.subtle) return Promise.resolve({ ok: false, reason: "NO_CRYPTO" });
    var salt = bytes.slice(0, SALT), iv = bytes.slice(SALT, SALT + IV), ct = bytes.slice(SALT + IV);

    return keyFrom(phrase, salt).then(function (k) {
      return c.subtle.decrypt({ name: "AES-GCM", iv: iv }, k, ct);
    }).then(function (plain) {
      var payload;
      try { payload = JSON.parse(bytesText(new Uint8Array(plain))); } catch (e) { return { ok: false, reason: "BAD_CODE" }; }
      if (!valid(payload)) return { ok: false, reason: "OLD_CODE" };
      return { ok: true, payload: payload };
    }).catch(function () {
      /* a wrong phrase and a damaged code look the same from here: the tag does
         not verify. The page tells the student to check the phrase first. */
      return { ok: false, reason: "BAD_KEY" };
    });
  }

  /* What the other device is about to take on, in the student's terms: the name
     on the code, how many chapters and levels it carries. */
  function summary(payload) {
    var p = (payload && payload.progress) || { topics: {} };
    var topics = p.topics || {};
    var chapters = 0, levels = 0;
    Object.keys(topics).forEach(function (id) {
      var t = topics[id] || {}, lv = t.levels || {}, n = 0;
      [1, 2, 3].forEach(function (k) { if (lv[k] && lv[k].passed) n++; });
      if (n > 0) chapters++;
      levels += n;
    });
    var passedSpine = 0;
    Object.keys((payload && payload.levels) || {}).forEach(function (id) {
      if (payload.levels[id] && payload.levels[id].passed) passedSpine++;
    });
    return { name: (payload && payload.name) || "", at: (payload && payload.at) || null, chapters: chapters, levels: levels, spinePassed: passedSpine };
  }

  return { make: make, read: read, summary: summary, MIN_KEY: MIN_KEY, MAGIC: MAGIC, VERSION: VERSION };
});
