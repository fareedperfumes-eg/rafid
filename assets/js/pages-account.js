/* The account page: registration, sign-in, profile, the student dashboard and
   the achievement paper. The account logic lives in code/app/auth/auth.js and
   the paper in code/app/achievement/certificate.js; this file is only the
   screen. Accounts are local to this device until a server adapter exists, and
   the page says so above every form. */
(function () {
  var Pages = (window.Pages = window.Pages || {});
  function esc(s) { return window.App && App.esc ? App.esc(s) : String(s == null ? "" : s); }
  function ar() { return !window.App || App.lang !== "en"; }
  function T(a, b) { return ar() ? a : b; }
  function ltr(s) { return window.App && App.ltr ? App.ltr(String(s)) : String(s); }

  var auth = null, me = null, tab = "login", notice = null, certLevelId = null;

  function engine() {
    if (!auth) auth = window.RafidAuth.create({ store: window.RafidAuth.localStore("rafid.auth.v1") });
    return auth;
  }

  function localBanner() {
    return '<p class="ac-local">' + esc(T(
      "الحسابات على الجهاز ده بس. مفيش سيرفر بعد، فمفيش جهة ترفض أو تسمح من برّه. الباسورد مخزّن مشفّرًا (PBKDF2) مش نص صريح، لكن أي حد على الجهاز ده يقدر يقرا الملف.",
      "Accounts live on this device only. There is no server yet, so nothing outside this browser can allow or refuse anything. The password is stretched (PBKDF2), never stored in clear, but anyone with this device can read the file.")) + "</p>";
  }

  function field(id, label, type, extra, value) {
    return '<label class="ac-f"><span>' + esc(label) + "</span><input id=\"" + id + "\" type=\"" + (type || "text") +
      "\" class=\"field\" " + (extra || "") + (value === undefined ? "" : ' value="' + esc(value) + '"') + "></label>";
  }
  function selectYear(id, value) {
    var opts = ['<option value="">' + esc(T("اختر", "Choose")) + "</option>"];
    for (var i = 1; i <= 7; i++) {
      opts.push('<option value="' + i + '"' + (Number(value) === i ? " selected" : "") + ">" + i + "</option>");
    }
    return '<label class="ac-f"><span>' + esc(T("الفرقة الدراسية", "Study year")) + '</span><select id="' + id +
      '" class="field">' + opts.join("") + "</select></label>";
  }
  function notStated(v) { return v === null || v === undefined || v === "" ? T("غير مذكور", "not stated") : v; }
  function verifiedChip() {
    return '<span class="ac-unv" title="' + esc(T("مفيش سيرفر يبعت رسالة تحقق بعد", "there is no server to send a verification message yet")) +
      '">' + esc(T("غير متحقق", "unverified")) + "</span>";
  }

  function formRegister() {
    return '<div class="panel ac-card"><h2>' + esc(T("إنشاء حساب طالب", "Create a student account")) + "</h2>" +
      localBanner() +
      field("rName", T("الاسم", "Name"), "text", 'autocomplete="name"') +
      field("rBirth", T("سنة الميلاد", "Birth year"), "number", 'inputmode="numeric" min="1940" max="2015" placeholder="1993" dir="ltr"') +
      '<p class="ac-hint">' + esc(T("السن بيتحسب منها، ومش بيتخزن لوحده.", "The age is computed from it and never stored on its own.")) + "</p>" +
      field("rPhone", T("رقم الموبايل", "Mobile number"), "tel", 'inputmode="tel" autocomplete="tel" dir="ltr" placeholder="01xxxxxxxxx"') +
      field("rEmail", T("الإيميل", "Email"), "email", 'autocomplete="email" dir="ltr"') +
      '<p class="ac-hint ac-hint-unv">' + esc(T("الإيميل بيتسجل زي ما كتبته، وحالته «غير متحقق» لحد ما يبقى فيه سيرفر يبعت رسالة تحقق. مفيش زرار تحقق وهمي هنا.",
        "The email is recorded as typed and stays unverified until a server can send a verification message. There is no fake verify button here.")) + "</p>" +
      field("rUni", T("الجامعة", "University"), "text", 'autocomplete="organization"') +
      field("rFac", T("الكلية", "Faculty"), "text") +
      selectYear("rYear", "") +
      field("rSpec", T("التخصص (اختياري)", "Specialty (optional)"), "text") +
      '<p class="ac-hint">' + esc(T("لو فرقتك لسه مخصصتش، سيبه فاضي، وهيظهر «غير مذكور».", "If your year has not declared one yet, leave it empty and it will read \"not stated\".")) + "</p>" +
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

  /* ------------------------------------------------------------- progress */
  function passedLevels() {
    var S = window.SPINE || { levels: {} };
    if (!window.App || !App.spine) return [];
    var out = [];
    Object.keys(S.levels).forEach(function (id) {
      var r = App.spine.rec(id);
      if (r && r.passed) out.push({ id: id, level: S.levels[id], rec: r });
    });
    out.sort(function (a, b) { return Date.parse(b.rec.at || 0) - Date.parse(a.rec.at || 0); });
    return out;
  }

  function identityRows() {
    return '<div class="ac-id"><b>' + esc(me.name) + "</b><span>" + ltr(me.email) + verifiedChip() + "</span>" +
      '<span>' + esc(T("السن", "Age")) + " " + ltr(me.age === null ? "—" : me.age) + "</span></div>" +
      '<div class="dash-row"><span>' + esc(T("الجامعة", "University")) + "</span><b>" + esc(notStated(me.university)) + "</b></div>" +
      '<div class="dash-row"><span>' + esc(T("الكلية", "Faculty")) + "</span><b>" + esc(notStated(me.faculty)) + "</b></div>" +
      '<div class="dash-row"><span>' + esc(T("الفرقة", "Study year")) + "</span><b>" + esc(notStated(me.studyYear)) + "</b></div>" +
      '<div class="dash-row"><span>' + esc(T("التخصص", "Specialty")) + "</span><b>" + esc(notStated(me.specialty)) + "</b></div>";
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
      identityRows() +
      '<div class="dash-row"><span>' + esc(T("مستويات مجتازة", "Levels passed")) + "</span><b>" +
      ltr(passed.length + " / " + all.length) + "</b></div>" +
      '<div class="dash-row"><span>' + esc(T("المستوى المفتوح", "Open level")) + "</span><b>" +
      esc(L ? (ar() ? L.ar : L.en) : T("لا شيء", "none")) + "</b></div>" +
      '<p class="ac-hint">' + esc(T("تقدمك محفوظ على الجهاز ده ومربوط بالتخصص. عايزه على جهاز تاني؟ انقله بكود من كارت «نقل التقدم» تحت.",
        "Your progress is stored on this device and tied to the specialty. Want it on another device? Move it with a code from the transfer card below.")) + "</p>" +
      '<div class="ac-actions">' +
      (nextId ? '<a class="btn sm" href="level.html?lvl=' + nextId + '">' + esc(T("افتح المستوى", "Open the level")) + "</a>" : "") +
      '<button class="btn ghost sm" data-go="profile">' + esc(T("ملفي", "My profile")) + "</button>" +
      '<button class="btn ghost sm" id="doLogout">' + esc(T("خروج", "Sign out")) + "</button></div></div>";
  }

  /* the same formatter the image uses, so the printed sheet and the PNG cannot
     write the same date two ways */
  function dayOf(iso) {
    return window.RafidCertificate.dayOf(iso, ar());
  }

  /* The printable paper is HTML, not the canvas image: the browser's own print
     engine shapes the Arabic, embeds the font and writes real text into the
     PDF, so the file stays sharp at any size and can be selected and searched.
     It is built from the same RafidCertificate.lines() the PNG uses, so the two
     cannot say different things. */
  function printSheet(cert) {
    var L = window.RafidCertificate.lines(cert, ar() ? "ar" : "en");
    function pick(k) { return L.filter(function (x) { return x.k === k; })[0].value; }
    var rows = L.filter(function (x) {
      return ["university", "faculty", "year", "specialty", "date", "serial"].indexOf(x.k) !== -1;
    });
    var score = pick("score");
    return '<div class="cert-sheet" id="certPrint" dir="' + (ar() ? "rtl" : "ltr") + '">' +
      '<div class="cs-frame">' +
        '<p class="cs-brand">' + esc(ar() ? "منصة مَجْرَى" : "MAJRA ACADEMY") + "</p>" +
        '<p class="cs-tag">' + esc(ar() ? "حيث تصبح المياه هندسة" : "where water becomes engineering") + "</p>" +
        '<p class="cs-title">' + esc(ar() ? "شهادة إنجاز" : "Achievement") + "</p>" +
        '<p class="cs-lead">' + esc(ar() ? "تشهد منصة مَجْرَى أن" : "MAJRA ACADEMY records that") + "</p>" +
        '<p class="cs-name">' + esc(cert.name) + "</p>" +
        '<p class="cs-mid">' + esc(ar() ? "اجتاز المستوى التالي في مساره التعليمي" : "passed the following level on their path") + "</p>" +
        '<p class="cs-level">' + esc(cert.levelName) + "</p>" +
        '<p class="cs-score"><span dir="ltr">' + esc(score) + "</span></p>" +
        '<table class="cs-rows">' + rows.map(function (r) {
          var v = /^[0-9]/.test(r.value) || /^MRD-/.test(r.value) ? '<span dir="ltr">' + esc(r.value) + "</span>" : esc(r.value);
          return "<tr><th>" + esc(r.label) + "</th><td>" + v + "</td></tr>";
        }).join("") + "</table>" +
        '<p class="cs-foot">' + esc(ar()
          ? "صدرت من هذا الجهاز من بيانات حسابك وسجل اجتيازك عليه · لا تصدرها جهة خارجية ولا يمكن التحقق منها عندها"
          : "Issued on this device from your own account and level record · no outside body issued it and none can verify it") + "</p>" +
        '<p class="cs-date">' + esc((ar() ? "تاريخ الإصدار " : "Issued ") + dayOf(cert.issuedAt)) + "</p>" +
      "</div></div>";
  }

  /* ---------------------------------------------------- the achievement paper */
  /* Every chapter of the level, and whether its three levels are all passed.
     The paper stands for a finished level, so this list is part of the input,
     not a decoration: an unfinished chapter blocks the paper and is named. */
  function chaptersOf(levelId) {
    var S = window.SPINE || { levels: {} };
    var L = S.levels[levelId];
    var ids = (L && L.topics) || [];
    return ids.map(function (tid) {
      var t = window.App && App.topic ? App.topic(tid) : null;
      return {
        id: tid,
        title: t ? App.L(t.title) : tid,
        complete: !!(window.App && App.topicComplete ? App.topicComplete(tid) : false)
      };
    });
  }

  function chosenCert() {
    var ps = passedLevels();
    if (!ps.length || !window.RafidCertificate) return null;
    var pick = ps.filter(function (x) { return x.id === certLevelId; })[0] || ps[0];
    var chapters = chaptersOf(pick.id);
    return {
      pick: pick, chapters: chapters,
      built: window.RafidCertificate.build({
        user: me, level: pick.level, rec: pick.rec, chapters: chapters, lang: ar() ? "ar" : "en"
      })
    };
  }

  function certBlock() {
    var ps = passedLevels();
    if (!window.RafidCertificate) return "";
    if (!ps.length) {
      return '<div class="panel ac-card"><h2>' + esc(T("شهادة الإنجاز", "Achievement paper")) + "</h2>" +
        '<p class="ac-hint">' + esc(T("مفيش شهادة قبل نتيجة حقيقية. اجتز امتحان مستوى واحد على الأقل، والشهادة تتولد من نتيجته ومن بيانات حسابك.",
          "No paper before a real result. Pass one level check, and the paper is built from that result and your account.")) + "</p>" +
        '<div class="ac-actions"><a class="btn ghost sm" href="tracks.html">' + esc(T("المسارات والمستويات", "Paths and levels")) + "</a></div></div>";
    }
    var chosen = chosenCert();
    var pick = chosen.pick, built = chosen.built;
    var head = '<div class="panel ac-card"><h2>' + esc(T("شهادة الإنجاز", "Achievement paper")) + "</h2>";

    if (!built.ok) {
      var list = (built.reason === "INCOMPLETE" && chosen.chapters.length)
        ? '<ul class="cert-chs">' + chosen.chapters.map(function (c) {
            return '<li class="' + (c.complete ? "done" : "") + '"><span aria-hidden="true">' + (c.complete ? "✓" : "◇") + "</span>" +
              esc(c.title) + (c.complete ? "" : ' <span class="muted">' + esc(T("لم يكتمل", "not finished")) + "</span>") + "</li>";
          }).join("") + "</ul>"
        : "";
      var cta = built.reason === "INCOMPLETE"
        ? '<div class="ac-actions"><a class="btn sm" href="level.html?lvl=' + pick.id + '">' + esc(T("افتح المستوى", "Open the level")) + "</a></div>"
        : '<div class="ac-actions"><button class="btn sm" data-go="profile">' + esc(T("كمّل بياناتي", "Complete my details")) + "</button></div>";
      var why = built.reason === "INCOMPLETE"
        ? T("الشهادة بتطلع على مستوى كامل، والفصل اللي فوق لسه ناقص. كمّله وبعدها الشهادة جاهزة.",
            "The paper stands for a finished level, and the chapter above is not finished. Complete it and the paper is ready.")
        : T("الشهادة اللي بتتولد من غير بيانات ورق ملهوش قيمة، فالتصدير واقف لحد ما تكملها.",
            "A paper built from missing data is worth nothing, so the export stays closed until it is complete.");
      return head + '<p class="ac-msg bad" style="margin:0 0 12px">' + esc(built.message) + "</p>" + list +
        '<p class="ac-hint">' + esc(why) + "</p>" + cta + "</div>";
    }

    var rows = window.RafidCertificate.lines(built.cert, ar() ? "ar" : "en").map(function (l) {
      var v = /^[0-9]/.test(l.value) || /^MRD-/.test(l.value) ? ltr(l.value) : esc(l.value);
      return '<div class="dash-row"><span>' + esc(l.label) + "</span><b>" + v + "</b></div>";
    }).join("");

    var chooser = ps.length > 1
      ? '<label class="ac-f"><span>' + esc(T("المستوى", "Level")) + '</span><select id="certPick" class="field">' +
        ps.map(function (x) {
          return '<option value="' + x.id + '"' + (x.id === pick.id ? " selected" : "") + ">" +
            esc(ar() ? x.level.ar : x.level.en) + "</option>";
        }).join("") + "</select></label>"
      : "";

    return head + chooser + rows +
      '<p class="ac-hint">' + esc(T("الصورة بتتولد هنا على جهازك من بيانات حسابك وسجل اجتيازك، وبتنزل على جهازك. مفيش سيرفر بيصدرها، ومفيش جهة تقدر تتحقق منها برّه، والشهادة نفسها بتقول كده.",
        "The image is drawn here on your device from your account and your pass record, and saved to your device. No server issues it, nothing outside can verify it, and the paper says so on its face.")) + "</p>" +
      '<div class="ac-actions"><button class="btn sm" id="doCert">' + esc(T("نزّل الشهادة (صورة PNG)", "Download the paper (PNG)")) + "</button>" +
      '<button class="btn ghost sm" id="doPrint">' + esc(T("اطبع أو احفظ PDF", "Print or save as PDF")) + "</button>" +
      '<span class="chip outline">' + esc(T("محلي", "local")) + "</span></div>" +
      '<p class="ac-hint">' + esc(T("في نافذة الطباعة اختار «حفظ كـ PDF» في خانة الوجهة. الـPDF بيتكتب من نفس بيانات الشهادة كنص، مش صورة محشورة، فبيفضل واضح لو اتصغّر أو اتبعت.",
        "In the print dialog pick \"Save as PDF\" as the destination. The PDF is written from the same certificate data as text, not a pasted image, so it stays sharp when it is shrunk or forwarded.")) + "</p>" +
      '<p class="ac-msg" id="certMsg" role="status"></p></div>';
  }

  /* ---------------------------------------------------------- transfer
     A transfer, not a sync: the code is the whole mechanism, there is no server
     holding the record. Importing replaces what this device had. */
  var LEVELS_KEY = "rafid.levels.v1";
  var PROG_KEY = "rafid.progress.v2";
  var pendingTransfer = null;

  /* Arabic counts the noun differently at 1, 2, 3-10 and 11+, and "2 فصلين" is
     wrong even when the number is right, so the phrase carries its own number */
  function phrase(n, one, two, few, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return n + " " + few;
    return n + " " + many;
  }
  function chaptersPhrase(n) { return phrase(n, "فصل واحد", "فصلين", "فصول", "فصل"); }
  function levelsPhrase(n) { return phrase(n, "مستوى واحد", "مستويين", "مستويات", "مستوى"); }

  function readStore(key) {
    try { return JSON.parse(localStorage.getItem(key) || "null"); } catch (e) { return null; }
  }

  function transferBlock() {
    if (!window.RafidTransfer) return "";
    var min = window.RafidTransfer.MIN_KEY;
    return '<div class="panel ac-card"><h2>' + esc(T("نقل التقدم", "Move your progress")) + "</h2>" +
      '<p class="ac-hint">' + esc(T("النقل بيستبدل، مش بيدمج. لو حصل تعارض، اللي في الكود هو اللي يفضل.",
        "A move replaces, it does not merge. If the two disagree, the code wins.")) + "</p>" +

      '<div class="tr-part"><h3>' + esc(T("من الجهاز ده لجهاز تاني", "From this device to another")) + "</h3>" +
      '<label class="ac-f"><span>' + esc(T("مفتاح الكود (" + min + " حروف أو أرقام على الأقل)", "Code phrase (" + min + " characters or more)")) + "</span>" +
      '<input id="trKey" class="field" type="text" autocomplete="off" dir="ltr"></label>' +
      '<div class="ac-actions"><button class="btn sm" id="trMake">' + esc(T("طلّع كود", "Make a code")) + "</button></div>" +
      '<p class="ac-msg" id="trMakeMsg" role="status"></p>' +
      '<div id="trOutWrap" hidden><textarea id="trOut" class="field tr-code" rows="4" readonly></textarea>' +
      '<div class="ac-actions"><button class="btn ghost sm" id="trCopy">' + esc(T("انسخ الكود", "Copy the code")) + "</button></div>" +
      '<p class="ac-hint">' + esc(T("الكود ده فيه تقدمك واسمك · ابعته لنفسك بس. المفتاح بيمنع قراءته بالعين، ومش حصانة ضد حد بيحاول بجد.",
        "This code holds your progress and your name, so send it to yourself only. The phrase keeps it from being read at a glance; it is not a defence against someone guessing hard.")) + "</p></div></div>" +

      '<div class="tr-part"><h3>' + esc(T("من جهاز تاني للجهاز ده", "From another device to this one")) + "</h3>" +
      '<label class="ac-f"><span>' + esc(T("الكود", "Code")) + "</span>" +
      '<textarea id="trIn" class="field tr-code" rows="3" placeholder="MRD1…"></textarea></label>' +
      '<label class="ac-f"><span>' + esc(T("المفتاح", "Phrase")) + "</span>" +
      '<input id="trKeyIn" class="field" type="text" autocomplete="off" dir="ltr"></label>' +
      '<div class="ac-actions"><button class="btn ghost sm" id="trRead">' + esc(T("اقرأ الكود", "Read the code")) + "</button></div>" +
      '<p class="ac-msg" id="trInMsg" role="status"></p>' +
      '<div id="trConfirm" hidden></div></div></div>';
  }

  function formProfile() {
    return '<div class="panel ac-card"><h2>' + esc(T("ملفي", "My profile")) + "</h2>" +
      '<div class="ac-id"><b>' + esc(me.name) + "</b><span>" + ltr(me.email) + verifiedChip() + "</span><span>" +
      esc(T("الدور", "Role")) + " " + esc(me.role === "admin" ? T("مشرف", "admin") : T("طالب", "student")) + "</span></div>" +
      field("pName", T("الاسم", "Name"), "text", "", me.name) +
      field("pBirth", T("سنة الميلاد", "Birth year"), "number", 'inputmode="numeric" min="1940" max="2015" dir="ltr"', me.birthYear) +
      field("pPhone", T("رقم الموبايل", "Mobile number"), "tel", 'inputmode="tel" dir="ltr"', me.phone) +
      field("pEmail", T("الإيميل", "Email"), "email", 'dir="ltr"', me.email) +
      '<p class="ac-hint ac-hint-unv">' + esc(T("تغيير الإيميل بيرجّعه «غير متحقق» كمان، لأن مفيش سيرفر يبعت عليه رسالة.",
        "Changing the email leaves it unverified too, because there is no server to send a message from.")) + "</p>" +
      field("pUni", T("الجامعة", "University"), "text", "", me.university || "") +
      field("pFac", T("الكلية", "Faculty"), "text", "", me.faculty || "") +
      selectYear("pYear", me.studyYear) +
      field("pSpec", T("التخصص (اختياري)", "Specialty (optional)"), "text", "", me.specialty || "") +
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
  function val(id) { var el = document.getElementById(id); return el ? el.value : ""; }

  /* The canvas draws with the page's own font, so the font has to be loaded
     before the first line is drawn or the file falls back to Tahoma. */
  async function fontsReady() {
    if (!document.fonts) return;
    try {
      await Promise.all([
        document.fonts.load('400 24px "Plex Arabic"'),
        document.fonts.load('600 34px "Plex Arabic"'),
        document.fonts.load('700 64px "Plex Arabic"')
      ]);
      await document.fonts.ready;
    } catch (e) { /* the drawing still happens, in the fallback face */ }
  }

  /* the same input the card was rendered from, chapters included: the paper is
     rebuilt here rather than trusted from the screen */
  async function exportPaper(pick, chapters) {
    var built = window.RafidCertificate.build({ user: me, level: pick.level, rec: pick.rec, chapters: chapters, lang: ar() ? "ar" : "en" });
    if (!built.ok) { say("certMsg", built.message, false); return; }
    await fontsReady();
    var cv = document.createElement("canvas");
    window.RafidCertificate.draw(cv, built.cert, { lang: ar() ? "ar" : "en" });
    var url = cv.toDataURL("image/png");
    var a = document.createElement("a");
    a.href = url;
    a.download = window.RafidCertificate.fileName(built.cert);
    document.body.appendChild(a);
    a.click();
    a.parentNode.removeChild(a);
    var kb = Math.round((url.length - "data:image/png;base64,".length) * 0.75 / 1024);
    say("certMsg", T("اتنزلت على جهازك · " + kb + " كيلوبايت", "Saved to your device · " + kb + " KB"), true);
    var el = document.getElementById("certMsg");
    if (el) {
      var code = document.createElement("code");
      code.className = "ac-file";
      code.dir = "ltr";
      code.textContent = a.download;
      el.appendChild(document.createElement("br"));
      el.appendChild(code);
    }
    return { file: a.download, bytes: kb * 1024 };
  }

  Pages.account = {
    render: function () {
      var body, sheet = "";
      if (!me) body = tab === "register" ? formRegister() : formLogin();
      else if (tab === "profile") body = formProfile();
      else {
        body = progressBlock() + certBlock() + transferBlock();
        var chosen = chosenCert();
        if (chosen && chosen.built.ok) sheet = printSheet(chosen.built.cert);
      }
      return '<div class="wrap ac"><p class="kicker">' + esc(T("الحساب", "Account")) + "</p>" +
        "<h1>" + esc(me ? T("أهلًا، " + me.name, "Hello, " + me.name) : T("حسابك على مَجْرَى", "Your Majra account")) + "</h1>" +
        (notice ? '<p class="ac-note">' + esc(notice) + "</p>" : "") +
        body + sheet + "</div>";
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
            name: val("rName"),
            birthYear: val("rBirth"),
            phone: val("rPhone"),
            email: val("rEmail"),
            university: val("rUni"),
            faculty: val("rFac"),
            studyYear: val("rYear"),
            specialty: val("rSpec"),
            password: val("rPass")
          });
          tab = "dash"; rerender();
        } catch (e) { say("rMsg", e.message, false); }
      });

      wire("#doLogin", async function () {
        say("lMsg", T("جارٍ الدخول…", "Signing in…"), true);
        try {
          me = await engine().login(val("lEmail"), val("lPass"));
          tab = "dash"; rerender();
        } catch (e) { say("lMsg", e.message, false); }
      });

      wire("#doLogout", async function () { await engine().logout(); me = null; tab = "login"; notice = T("خرجت.", "Signed out."); rerender(); });

      wire("#doSave", async function () {
        try {
          me = await engine().updateProfile({
            name: val("pName"),
            birthYear: val("pBirth"),
            phone: val("pPhone"),
            email: val("pEmail"),
            university: val("pUni"),
            faculty: val("pFac"),
            studyYear: val("pYear"),
            specialty: val("pSpec")
          });
          notice = T("اتحفظ.", "Saved."); rerender();
        } catch (e) { say("pMsg", e.message, false); }
      });

      wire("#doPass", async function () {
        try {
          await engine().changePassword(val("cOld"), val("cNew"));
          say("cMsg", T("اتغيّر. استخدم الجديد في الدخول الجاي.", "Changed. Use the new one next time."), true);
        } catch (e) { say("cMsg", e.message, false); }
      });

      /* ---------------- transfer ---------------- */
      wire("#trMake", async function () {
        var key = (document.getElementById("trKey") || {}).value || "";
        var made = await window.RafidTransfer.make({
          name: me.name, levels: readStore(LEVELS_KEY) || {}, progress: readStore(PROG_KEY) || { v: 2, topics: {} }
        }, key);
        if (!made.ok) {
          say("trMakeMsg", made.reason === "KEY_SHORT"
            ? T("المفتاح قصير: " + window.RafidTransfer.MIN_KEY + " حروف أو أرقام على الأقل.", "The phrase is short: at least " + window.RafidTransfer.MIN_KEY + " characters.")
            : T("مش هينفع أطلّع كود دلوقتي.", "A code cannot be made right now."), false);
          return;
        }
        var wrap = document.getElementById("trOutWrap"), out = document.getElementById("trOut");
        if (out) { out.value = made.code; }
        if (wrap) { wrap.hidden = false; }
        say("trMakeMsg", T("الكود جاهز. انسخه كله وحطه على الجهاز التاني.", "The code is ready. Copy all of it to the other device."), true);
      });

      wire("#trCopy", async function () {
        var out = document.getElementById("trOut");
        if (!out) return;
        try {
          await navigator.clipboard.writeText(out.value);
          say("trMakeMsg", T("اتنسخ.", "Copied."), true);
        } catch (e) {
          out.select();
          say("trMakeMsg", T("اختار الكود وانسخه من الكيبورد.", "Select the code and copy it from the keyboard."), false);
        }
      });

      wire("#trRead", async function () {
        var code = (document.getElementById("trIn") || {}).value || "";
        var key = (document.getElementById("trKeyIn") || {}).value || "";
        pendingTransfer = null;
        var got = await window.RafidTransfer.read(code, key);
        var box = document.getElementById("trConfirm");
        if (!got.ok) {
          var why = got.reason === "EMPTY" ? T("مفيش كود.", "No code there.")
            : got.reason === "KEY_SHORT" ? T("المفتاح قصير.", "The phrase is short.")
            : got.reason === "OLD_CODE" ? T("الكود من نسخة قديمة مش بتتقرا.", "The code is from an older version and cannot be read.")
            : T("الكود مش مقروء. اتأكد إنه كامل وإن المفتاح صح.", "The code does not read. Check that it is complete and the phrase is right.");
          say("trInMsg", why, false);
          if (box) { box.hidden = true; box.innerHTML = ""; }
          return;
        }
        pendingTransfer = got.payload;
        var s = window.RafidTransfer.summary(got.payload);
        var mine = window.RafidTransfer.summary({ progress: readStore(PROG_KEY) || { topics: {} } });
        var head = T("الكود ده فيه تقدم " + s.name + ": " + chaptersPhrase(s.chapters) + " و" + levelsPhrase(s.levels) + ".",
          "This code holds " + s.name + "'s progress: " + s.chapters + " chapters and " + s.levels + " levels.");
        var effect = mine.chapters > 0
          ? T("الاستيراد هيلغي تقدمك الحالي على الجهاز ده (" + chaptersPhrase(mine.chapters) + "). النقل بيستبدل، مش بيدمج.",
              "Importing will replace this device's progress (" + mine.chapters + " chapters). A move replaces, it does not merge.")
          : T("مفيش تقدم على الجهاز ده، فالتقدم الجاي هيتحط مكانه.", "This device has no progress, so the incoming progress lands here.");
        say("trInMsg", T("الكود مقروء.", "The code reads."), true);
        if (box) {
          box.hidden = false;
          box.innerHTML = '<p class="ac-msg bad">' + esc(head + " " + effect) + "</p>" +
            '<div class="ac-actions"><button class="btn sm" id="trApply">' +
            esc(mine.chapters > 0 ? T("استورد واستبدل", "Import and replace") : T("استورد", "Import")) +
            '</button><button class="btn ghost sm" id="trCancel">' + esc(T("إلغاء", "Cancel")) + "</button></div>";
          var apply = document.getElementById("trApply"), cancel = document.getElementById("trCancel");
          if (apply) apply.addEventListener("click", function () {
            if (!pendingTransfer) return;
            try {
              localStorage.setItem(LEVELS_KEY, JSON.stringify(pendingTransfer.levels || {}));
              localStorage.setItem(PROG_KEY, JSON.stringify(pendingTransfer.progress || { v: 2, topics: {} }));
            } catch (e) {
              say("trInMsg", T("مساحة التخزين على الجهاز مش كفاية.", "This device has no room to store it."), false);
              return;
            }
            pendingTransfer = null;
            notice = T("اتنقل التقدم. الصفحة هتتحدّث.", "Progress moved. The page will refresh.");
            if (window.App) App.boot();
            setTimeout(function () { location.reload(); }, 600);
          });
          if (cancel) cancel.addEventListener("click", function () {
            pendingTransfer = null; box.hidden = true; box.innerHTML = "";
            say("trInMsg", T("اتلغى. مفيش حاجة اتغيرت.", "Cancelled. Nothing changed."), true);
          });
        }
      });

      var pickEl = document.getElementById("certPick");
      if (pickEl) pickEl.addEventListener("change", function () { certLevelId = pickEl.value; rerender(); });

      wire("#doPrint", function () {
        try { window.print(); } catch (e) { say("certMsg", e.message, false); }
      });

      wire("#doCert", async function () {
        var ps = passedLevels();
        var pick = ps.filter(function (x) { return x.id === certLevelId; })[0] || ps[0];
        if (!pick) return;
        say("certMsg", T("جارٍ التوليد…", "Drawing…"), true);
        try { await exportPaper(pick, chaptersOf(pick.id)); }
        catch (e) { say("certMsg", e.message, false); }
      });

      engine().current().then(function (u) {
        if (u && !me) { me = u; rerender(); }
        else if (!u && me) { me = null; rerender(); }
      }).catch(function () {});
    }
  };
})();
