/* ==========================================================================
   Mind map: drawn as SVG in the browser. Root on the right (RTL reading).
   ========================================================================== */
(function () {
  "use strict";
  var App = window.App;

  var PALETTE = ["#0d5c63", "#a95a2b", "#4a6b3a", "#3f5a7a", "#6b4a6b"];

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function wrap(text, max) {
    var words = String(text).split(/\s+/);
    var lines = [], line = "";
    words.forEach(function (w) {
      if (!line.length) { line = w; return; }
      if ((line + " " + w).length <= max) line += " " + w;
      else { lines.push(line); line = w; }
    });
    if (line) lines.push(line);
    if (lines.length > 2) { lines = [lines[0], lines[1].slice(0, max - 1) + "…"]; }
    return lines;
  }

  function textBlock(cx, cy, lines, size, weight, fill) {
    var lh = size * 1.35;
    var start = cy - ((lines.length - 1) * lh) / 2;
    return '<text x="' + cx + '" y="' + start + '" text-anchor="middle" font-family="Plex Arabic, sans-serif" ' +
      'font-size="' + size + '" font-weight="' + weight + '" fill="' + fill + '" dominant-baseline="middle" direction="rtl">' +
      lines.map(function (l, i) {
        return '<tspan x="' + cx + '" dy="' + (i === 0 ? 0 : lh) + '">' + esc(l) + "</tspan>";
      }).join("") + "</text>";
  }

  window.MindMap = {
    render: function (map) {
      var W = 1000;
      var childH = 42, childGap = 9, branchGap = 28, pad = 28;
      var blocks = map.branches.map(function (b) {
        var n = b.children.length;
        return n * childH + (n - 1) * childGap;
      });
      var total = blocks.reduce(function (a, b) { return a + b; }, 0) + branchGap * (map.branches.length - 1);
      var H = total + pad * 2;
      var rootH = 64, rootW = 204;
      var bW = 178, bH = 46;
      var cW = 302, cH = childH;

      var rootY = H / 2;
      var parts = [];
      parts.push('<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#ffffff"/>');

      /* root */
      parts.push('<rect x="' + (W - pad - rootW) + '" y="' + (rootY - rootH / 2) + '" width="' + rootW + '" height="' + rootH +
        '" rx="8" fill="#0d5c63"/>');
      parts.push(textBlock(W - pad - rootW / 2, rootY, wrap(App.L(map.root), 20), 16, 700, "#ffffff"));

      var y = pad;
      map.branches.forEach(function (b, bi) {
        var color = PALETTE[bi % PALETTE.length];
        var blockH = blocks[bi];
        var by = y + blockH / 2;
        var bx = W - pad - rootW - 86 - bW;

        /* root to branch */
        parts.push('<path d="M' + (W - pad - rootW) + ' ' + rootY + ' C' + (W - pad - rootW - 40) + ' ' + rootY + ' ' +
          (bx + bW + 40) + ' ' + by + ' ' + (bx + bW) + ' ' + by + '" fill="none" stroke="' + color +
          '" stroke-width="1.6" opacity=".65"/>');

        /* branch box */
        parts.push('<rect x="' + bx + '" y="' + (by - bH / 2) + '" width="' + bW + '" height="' + bH + '" rx="6" fill="' + color + '"/>');
        parts.push(textBlock(bx + bW / 2, by, wrap(App.L(b.label), 16), 14, 600, "#ffffff"));

        /* children */
        var cy = y;
        b.children.forEach(function (c, ci) {
          var ccy = cy + cH / 2;
          var cx = bx - 64 - cW;
          parts.push('<path d="M' + bx + ' ' + by + ' C' + (bx - 30) + ' ' + by + ' ' + (cx + cW + 30) + ' ' + ccy + ' ' +
            (cx + cW) + ' ' + ccy + '" fill="none" stroke="' + color + '" stroke-width="1.2" opacity=".45"/>');
          parts.push('<rect x="' + cx + '" y="' + (ccy - cH / 2) + '" width="' + cW + '" height="' + cH +
            '" rx="5" fill="#fcfbf8" stroke="' + color + '" stroke-width="1" opacity=".95"/>');
          parts.push(textBlock(cx + cW / 2, ccy, wrap(App.L(c), 26), 12, 500, "#17242c"));
          cy += cH + childGap;
        });
        y += blockH + branchGap;
      });

      return '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(App.L(map.root)) +
        '" preserveAspectRatio="xMidYMid meet">' + parts.join("") + "</svg>";
    }
  };
})();
