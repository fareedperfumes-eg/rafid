/* A gated track page: the lesson list is built only after the gate says yes. */
(function () {
  var Pages = (window.Pages = window.Pages || {});
  function esc(s) { return window.App && App.esc ? App.esc(s) : String(s == null ? "" : s); }
  function ar() { return !window.App || App.lang !== "en"; }
  function T(a, b) { return ar() ? a : b; }

  function trackId() {
    var m = /[?&]track=([^&]+)/.exec(location.search);
    return m ? decodeURIComponent(m[1]) : "groundwater";
  }
  function track() {
    var S = window.SPINE || { specialties: [] };
    var id = trackId();
    return (S.specialties || []).filter(function (t) { return t.id === id; })[0] || null;
  }

  Pages.trackgate = {
    render: function () {
      var t = track();
      return '<div class="wrap ac"><p class="kicker">' + esc(T("التخصص", "Track")) + "</p>" +
        "<h1>" + esc(t ? (ar() ? t.ar : t.en) : T("تخصص غير معروف", "Unknown track")) + "</h1>" +
        '<div id="gateHost"></div><div id="gateBody"></div></div>';
    },
    after: function () {
      var t = track();
      var host = document.getElementById("gateHost");
      var body = document.getElementById("gateBody");
      if (!t) { host.innerHTML = '<p class="ac-hint">' + esc(T("التخصص مش موجود.", "That track does not exist.")) + "</p>"; return; }
      window.RafidGate.guard({ trackId: t.id, host: host }).then(function (open) {
        if (!open) return;
        var S = window.SPINE.levels || {};
        var levels = (t.levels || []).map(function (id) { return S[id]; }).filter(Boolean);
        body.innerHTML = '<ul class="cs-list">' + levels.map(function (L) {
          return '<li class="cs-row"><a class="cs-t" href="level.html?lvl=' + L.id + '">' + esc(ar() ? L.ar : L.en) + "</a>" +
            '<span class="cs-c">' + (L.topics || []).length + " " + esc(T("درس", "lessons")) + "</span></li>";
        }).join("") + "</ul>";
      });
    }
  };
})();
