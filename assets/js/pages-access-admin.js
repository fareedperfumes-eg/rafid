/* The admin panel for unlock requests. It reads and writes the same access
   state the gate reads, through RafidAccess. Local only: the banner says so. */
(function () {
  var Pages = (window.Pages = window.Pages || {});
  function esc(s) { return window.App && App.esc ? App.esc(s) : String(s == null ? "" : s); }
  function ar() { return !window.App || App.lang !== "en"; }
  function T(a, b) { return ar() ? a : b; }
  function ltr(s) { return window.App && App.ltr ? App.ltr(String(s)) : String(s); }
  /* one date format across the site: Latin digits, day first, no locale
     surprises between browsers */
  function when(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    var p2 = function (n) { return n < 10 ? "0" + n : String(n); };
    return d.getFullYear() + "/" + p2(d.getMonth() + 1) + "/" + p2(d.getDate()) + " · " + p2(d.getHours()) + ":" + p2(d.getMinutes());
  }

  var state = null, me = null, users = [], note = "", loaded = false;
  var q = "", statusFilter = "pending";

  function auth() { return window.RafidAuth.create({ store: window.RafidAuth.localStore("rafid.auth.v1") }); }
  async function load() {
    me = await auth().current();
    state = await window.RafidGate.loadState();
    users = [];
    if (me && me.role === "admin") {
      try { users = await auth().listUsers(); } catch (e) { users = []; }
    }
  }
  function nameOf(id) {
    var u = users.filter(function (x) { return x.id === id; })[0];
    return u ? u.name : id;
  }
  function trackName(id) {
    var S = window.SPINE || { specialties: [] };
    var t = (S.specialties || []).filter(function (x) { return x.id === id; })[0];
    return t ? (ar() ? t.ar : t.en) : id;
  }

  function requestRow(r) {
    var pending = r.status === "pending";
    return '<li class="cs-row" data-rq="' + r.id + '"><div class="arq-main">' +
      '<b>' + esc(nameOf(r.studentId)) + "</b>" +
      '<span class="arq-track">' + esc(trackName(r.trackId)) + "</span>" +
      '<span class="arq-note">' + esc(r.note) + "</span>" +
      '<span class="arq-meta">' + ltr(when(r.at)) +
      (r.replaces ? " · " + esc(T("بدل طلب مرفوض", "replaces a rejected one")) : "") +
      (r.decidedAt ? " · " + esc(T("حُسم", "decided")) + " " + ltr(when(r.decidedAt)) + " · " + esc(nameOf(r.decidedBy)) : "") +
      (r.reason ? " · " + esc(r.reason) : "") + "</span></div>" +
      '<div class="arq-actions">' +
      (pending
        ? '<button class="btn sm" data-approve="' + r.id + '">' + esc(T("موافقة", "Approve")) + "</button>" +
          '<button class="btn ghost sm" data-reject="' + r.id + '">' + esc(T("رفض", "Reject")) + "</button>"
        : '<span class="chip ' + (r.status === "approved" ? "built" : "draft") + '">' +
          esc(r.status === "approved" ? T("مقبول", "approved") : T("مرفوض", "rejected")) + "</span>") +
      "</div></li>";
  }

  Pages.arequests = {
    render: function () {
      if (!me) {
        return '<div class="wrap ac"><h1>' + esc(T("طلبات فتح التخصصات", "Unlock requests")) + "</h1>" +
          '<div class="panel ac-card"><p class="ac-hint">' + esc(T("الصفحة دي للمشرف. سجّل دخول بحساب مشرف.", "This page is for an admin. Sign in with an admin account.")) + "</p>" +
          '<a class="btn" href="account.html">' + esc(T("دخول", "Sign in")) + "</a></div></div>";
      }
      if (me.role !== "admin") {
        return '<div class="wrap ac"><h1>' + esc(T("طلبات فتح التخصصات", "Unlock requests")) + "</h1>" +
          '<div class="panel ac-card"><p class="ac-hint">' + esc(T("حسابك طالب، مش مشرف.", "Your account is a student, not an admin.")) + "</p></div></div>";
      }
      var all = state.requests.slice();
      var needle = q.trim().toLowerCase();
      var matches = all.filter(function (r) {
        if (statusFilter !== "all" && r.status !== statusFilter) return false;
        if (!needle) return true;
        var hay = [nameOf(r.studentId), trackName(r.trackId), r.note || "", r.reason || ""].join(" ").toLowerCase();
        return hay.indexOf(needle) !== -1;
      });
      var pending = matches.filter(function (r) { return r.status === "pending"; });
      var decided = matches.filter(function (r) { return r.status !== "pending"; }).reverse();
      return '<div class="wrap ac"><p class="kicker">' + esc(T("الإدارة", "Admin")) + "</p>" +
        "<h1>" + esc(T("طلبات فتح التخصصات", "Unlock requests")) + "</h1>" +
        '<p class="ac-local">' + esc(T(
          "ده محلي: الطلبات والقرارات على الجهاز ده بس، لأن مفيش سيرفر بعد. نفس الوحدة هتشتغل على السيرفر لما يوصل، واللي بيتغيّر هو المخزن.",
          "Local only: requests and decisions live on this device, because there is no server yet. The same module runs on the server later; only the store changes.")) + "</p>" +
        (note ? '<p class="ac-note">' + esc(note) + "</p>" : "") +
        '<div class="arq-filter"><label class="ac-f"><span>' + esc(T("بحث", "Search")) + "</span>" +
          '<input id="rqSearch" type="search" class="field" placeholder="' + esc(T("اسم الطالب أو التخصص أو السبب", "student, track or reason")) + '" value="' + esc(q) + '"></label>' +
          '<label class="ac-f"><span>' + esc(T("الحالة", "Status")) + '</span><select id="rqStatus" class="field">' +
            [["pending", T("معلّق", "pending")], ["approved", T("مقبول", "approved")], ["rejected", T("مرفوض", "rejected")], ["all", T("الكل", "all")]]
              .map(function (o) { return '<option value="' + o[0] + '"' + (statusFilter === o[0] ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") +
          "</select></label></div>" +
        '<p class="arq-count">' + esc(T("طلبات مطابقة", "matching requests")) + ": " + ltr(matches.length) +
          " · " + esc(T("من", "of")) + " " + ltr(all.length) + "</p>" +
        (matches.length ? "" : '<p class="ac-hint">' + esc(T("مفيش طلبات مطابقة للفلتر ده.", "No request matches this filter.")) + "</p>") +
        "<h2>" + esc(T("معلّق", "Pending")) + " (" + ltr(pending.length) + ")</h2>" +
        (pending.length ? '<ul class="cs-list">' + pending.map(requestRow).join("") + "</ul>"
          : '<p class="ac-hint">' + esc(T("مفيش طلبات معلّقة.", "No pending requests.")) + "</p>") +
        "<h2>" + esc(T("محسوم", "Decided")) + " (" + ltr(decided.length) + ")</h2>" +
        (decided.length ? '<ul class="cs-list">' + decided.slice(0, 20).map(requestRow).join("") + "</ul>"
          : '<p class="ac-hint">' + esc(T("مفيش قرارات بعد.", "No decisions yet.")) + "</p>") +
        "<h2>" + esc(T("المستخدمون", "Users")) + " (" + ltr(users.length) + ")</h2>" +
        '<ul class="cs-list">' + users.map(function (u) {
          return '<li class="cs-row"><span class="cs-t">' + esc(u.name) + ' <span class="cs-c">' + ltr(u.email) + "</span></span>" +
            '<span class="chip ' + (u.role === "admin" ? "built" : "draft") + '">' + esc(u.role === "admin" ? T("مشرف", "admin") : T("طالب", "student")) + "</span></li>";
        }).join("") + "</ul></div>";
    },
    after: function () {
      function rerender() { if (window.App) App.boot(); }
      async function decide(id, decision) {
        try {
          var trackId = null;
          state.requests.forEach(function (r) { if (r.id === id) trackId = r.trackId; });
          var exists = !!(window.SPINE && (window.SPINE.specialties || []).filter(function (t) { return t.id === trackId; }).length);
          var out = window.RafidAccess.decide(state, {
            adminId: me.id, adminRole: me.role, requestId: id, decision: decision,
            at: Date.now(), reason: decision === "reject" ? T("قرار المشرف", "admin decision") : "", trackExists: exists
          });
          await window.RafidGate.saveState(out.state);
          note = decision === "approve" ? T("اتفتح التخصص للطالب.", "The track is open for the student.") : T("اترفض الطلب.", "The request was refused.");
          loaded = false; await load(); rerender();
        } catch (e) { note = e.message; rerender(); }
      }
      var search = document.getElementById("rqSearch");
      if (search) {
        search.addEventListener("input", function () {
          q = search.value;
          rerender();
          var again = document.getElementById("rqSearch");
          if (again) { again.focus(); try { again.setSelectionRange(again.value.length, again.value.length); } catch (e) {} }
        });
      }
      var sel = document.getElementById("rqStatus");
      if (sel) sel.addEventListener("change", function () { statusFilter = sel.value; rerender(); });

      Array.prototype.forEach.call(document.querySelectorAll("[data-approve]"), function (b) {
        b.addEventListener("click", function () { decide(b.getAttribute("data-approve"), "approve"); });
      });
      Array.prototype.forEach.call(document.querySelectorAll("[data-reject]"), function (b) {
        b.addEventListener("click", function () { decide(b.getAttribute("data-reject"), "reject"); });
      });
      if (loaded) return;                 /* the buttons above are wired already */
      loaded = true;
      load().then(rerender);
    }
  };
})();
