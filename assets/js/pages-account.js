/* The account page: registration, sign-in, profile and the student dashboard
   shell. The account logic lives in code/app/auth/auth.js; this file is only
   the screen. Accounts are local to this device until a server adapter exists,
   and the page says so above every form. */
(function () {
  var Pages = (window.Pages = window.Pages || {});
  function esc(s) { return window.App && App.esc ? App.esc(s) : String(s == null ? "" : s); }
  function ar() { return !window.App || App.lang !== "en"; }
  function T(a, b) { return ar() ? a : b; }
  function ltr(s) { return window.App && App.ltr ? App.ltr(String(s)) : String(s); }

  var auth = null, me = null, tab = "login", notice = null;

  function engine() {
    if (!auth) auth = window.RafidAuth.create({ store: window.RafidAuth.localStore("rafid.auth.v1") });
    return auth;
  }

  function localBanner() {
    return '<p class="ac-local">' + esc(T(
      "الحسابات على الجهاز ده بس. مفيش سيرفر بعد، فمفيش جهة ترفض أو تسمح من برّه. الباسورد مخزّن مشفّرًا (PBKDF2) مش نص صريح، لكن أي حد على الجهاز ده يقدر يقرا الملف.",
      "Accounts live on this device only. There is no server yet, so nothing outside this browser can allow or refuse anything. The password is stretched (PBKDF2), never stored in clear, but anyone with this device can read the file.")) + "</p>";
  }

  function field(id, label, type, extra) {
    return '<label class="ac-f"><span>' + esc(label) + "</span><input id=\"" + id + "\" type=\"" + (type || "text") +
      "\" class=\"field\" " + (extra || "") + "></label>";
  }

  function formRegister() {
    return '<div class="panel ac-card"><h2>' + esc(T("إنشاء حساب طالب", "Create a student account")) + "</h2>" +
      localBanner() +
      field("rName", T("الاسم", "Name"), "text", 'autocomplete="name"') +
      field("rAge", T("السن", "Age"), "number", 'inputmode="numeric" min="10" max="100"') +
      field("rEmail", T("الإيميل", "Email"), "email", 'autocomplete="email" dir="ltr"') +
      field("rPass", T("الباسورد", "Password"), "password", 'autocomplete="new-password" dir="ltr"') +
      '<p class="ac-hint">' + esc(T("٨ حروف على الأقل، وفيه حرف ورقم.", "At least 8 characters, with a letter and a digit.")) + "</p>" +
      '<button class="btn" id="doRegister">' + esc(T("أنشئ الحساب", "Create the account")) + "</button>" +
      '<p class="ac-msg" id="rMsg" role="status"></p>' +
      '<p class="ac-alt">' + esc(T("عندك حساب؟", "Already have an account?")) +
      ' <button class="link" data-go="login">' + esc(T("ادخل", "Sign in")) + "</button></p></div>";
  }

  function formLogin() {
    return '<div class="panel ac-card"><h2>' + esc(T("دخول", "Sign in")) + "</h2>" +
      localBanner() +
      field("lEmail", T("الإيميل", "Email"), "email", 'autocomplete="email" dir="ltr"') +
      field("lPass", T("الباسورد", "Password"), "password", 'autocomplete="current-password" dir="ltr"') +
      '<button class="btn" id="doLogin">' + esc(T("ادخل", "Sign in")) + "</button>" +
      '<p class="ac-msg" id="lMsg" role="status"></p>' +
      '<p class="ac-alt">' + esc(T("جديد هنا؟", "New here?")) +
      ' <button class="link" data-go="register">' + esc(T("أنشئ حساب", "Create one")) + "</button></p></div>";
  }

  function progressBlock() {
    var S = window.SPINE || { levels: {}, core: [], specialties: [] };
    if (!window.App || !App.spine) return "";
    var all = Object.keys(S.levels);
    var passed = all.filter(function (id) { return App.spine.passed(id); });
    var open = all.filter(function (id) { return App.spine.state(id) === "open"; });
    var nextId = open.length ? open[0] : null;
    var L = nextId ? S.levels[nextId] : null;
    return '<div class="panel ac-card"><h2>' + esc(T("لوحتي", "My dashboard")) + "</h2>" +
      '<div class="ac-id"><b>' + esc(me.name) + "</b><span>" + ltr(me.email) + "</span><span>" +
      esc(T("السن", "Age")) + " " + ltr(me.age) + "</span></div>" +
      '<div class="dash-row"><span>' + esc(T("مستويات مجتازة", "Levels passed")) + "</span><b>" +
      ltr(passed.length + " / " + all.length) + "</b></div>" +
      '<div class="dash-row"><span>' + esc(T("المستوى المفتوح", "Open level")) + "</span><b>" +
      esc(L ? (ar() ? L.ar : L.en) : T("لا شيء", "none")) + "</b></div>" +
      '<p class="ac-hint">' + esc(T("التقدم ده محفوظ على الجهاز، ومرتبط بالمتصفح مش بالحساب، لحد ما السيرفر يشتغل.",
        "This progress is stored on the device and belongs to the browser, not to the account, until the server exists.")) + "</p>" +
      '<div class="ac-actions">' +
      (nextId ? '<a class="btn sm" href="level.html?lvl=' + nextId + '">' + esc(T("افتح المستوى", "Open the level")) + "</a>" : "") +
      '<button class="btn ghost sm" data-go="profile">' + esc(T("ملفي", "My profile")) + "</button>" +
      '<button class="btn ghost sm" id="doLogout">' + esc(T("خروج", "Sign out")) + "</button></div></div>";
  }

  function formProfile() {
    return '<div class="panel ac-card"><h2>' + esc(T("ملفي", "My profile")) + "</h2>" +
      '<div class="ac-id"><b>' + esc(me.name) + "</b><span>" + ltr(me.email) + "</span><span>" +
      esc(T("الدور", "Role")) + " " + esc(me.role === "admin" ? T("مشرف", "admin") : T("طالب", "student")) + "</span></div>" +
      '<label class="ac-f"><span>' + esc(T("الاسم", "Name")) + '</span><input id="pName" type="text" class="field" value="' + esc(me.name) + '"></label>' +
      '<label class="ac-f"><span>' + esc(T("السن", "Age")) + '</span><input id="pAge" type="number" class="field" value="' + me.age + '"></label>' +
      '<label class="ac-f"><span>' + esc(T("الإيميل", "Email")) + '</span><input id="pEmail" type="email" class="field" dir="ltr" value="' + esc(me.email) + '"></label>' +
      '<button class="btn" id="doSave">' + esc(T("احفظ", "Save")) + "</button>" +
      '<p class="ac-msg" id="pMsg" role="status"></p>' +
      '<hr><h3>' + esc(T("تغيير الباسورد", "Change the password")) + "</h3>" +
      field("cOld", T("الباسورد الحالي", "Current password"), "password", 'dir="ltr"') +
      field("cNew", T("الباسورد الجديد", "New password"), "password", 'dir="ltr"') +
      '<button class="btn ghost" id="doPass">' + esc(T("غيّر", "Change")) + "</button>" +
      '<p class="ac-msg" id="cMsg" role="status"></p>' +
      '<p class="ac-alt"><button class="link" data-go="dash">' + esc(T("رجوع للوحة", "Back to the dashboard")) + "</button></p></div>";
  }

  function say(id, text, ok) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = text || "";
    el.className = "ac-msg" + (ok ? " ok" : text ? " bad" : "");
  }

  Pages.account = {
    render: function () {
      var body;
      if (!me) body = tab === "register" ? formRegister() : formLogin();
      else body = tab === "profile" ? formProfile() : progressBlock();
      return '<div class="wrap ac"><p class="kicker">' + esc(T("الحساب", "Account")) + "</p>" +
        "<h1>" + esc(me ? T("أهلًا، " + me.name, "Hello, " + me.name) : T("حسابك على مورد", "Your Mawrid account")) + "</h1>" +
        (notice ? '<p class="ac-note">' + esc(notice) + "</p>" : "") +
        body + "</div>";
    },
    after: function () {
      function rerender() { if (window.App) App.boot(); }
      function wire(sel, fn) { var el = document.querySelector(sel); if (el) el.addEventListener("click", fn); }

      Array.prototype.forEach.call(document.querySelectorAll("[data-go]"), function (b) {
        b.addEventListener("click", function () {
          tab = b.getAttribute("data-go"); notice = null; rerender();
        });
      });

      wire("#doRegister", async function () {
        say("rMsg", T("جارٍ الإنشاء…", "Creating…"), true);
        try {
          me = await engine().register({
            name: document.getElementById("rName").value,
            age: document.getElementById("rAge").value,
            email: document.getElementById("rEmail").value,
            password: document.getElementById("rPass").value
          });
          tab = "dash"; rerender();
        } catch (e) { say("rMsg", e.message, false); }
      });

      wire("#doLogin", async function () {
        say("lMsg", T("جارٍ الدخول…", "Signing in…"), true);
        try {
          me = await engine().login(
            document.getElementById("lEmail").value,
            document.getElementById("lPass").value
          );
          tab = "dash"; rerender();
        } catch (e) { say("lMsg", e.message, false); }
      });

      wire("#doLogout", async function () { await engine().logout(); me = null; tab = "login"; notice = T("خرجت.", "Signed out."); rerender(); });

      wire("#doSave", async function () {
        try {
          me = await engine().updateProfile({
            name: document.getElementById("pName").value,
            age: document.getElementById("pAge").value,
            email: document.getElementById("pEmail").value
          });
          notice = T("اتحفظ.", "Saved."); rerender();
        } catch (e) { say("pMsg", e.message, false); }
      });

      wire("#doPass", async function () {
        try {
          await engine().changePassword(
            document.getElementById("cOld").value,
            document.getElementById("cNew").value
          );
          say("cMsg", T("اتغيّر. استخدم الجديد في الدخول الجاي.", "Changed. Use the new one next time."), true);
        } catch (e) { say("cMsg", e.message, false); }
      });

      engine().current().then(function (u) {
        if (u && !me) { me = u; rerender(); }
        else if (!u && me) { me = null; rerender(); }
      }).catch(function () {});
    }
  };
})();
