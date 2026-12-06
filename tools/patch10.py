p = 'assets/js/pages-topic.js'
s = open(p).read()
old = '''      var state = passed ? '<span class="st pass">✓ ' + App.esc(App.t("lvl_done")) + "</span>"'''
new = '''      var freeChip = (L.n === 1) ? '<span class="st free">' + App.esc(ar ? "مفتوح للجميع" : "Open to all") + "</span>" : "";
      var state = passed ? '<span class="st pass">✓ ' + App.esc(App.t("lvl_done")) + "</span>"'''
assert old in s
s = s.replace(old, new)
s = s.replace('''        scoreLine + state + "</button>";''', '''        scoreLine + state + freeChip + "</button>";''')
open(p, 'w').write(s)
print('free chip on level 1:', 'freeChip' in open(p).read())

p2 = 'assets/js/pages.js'
h = open(p2).read()

# track page: honest counts per specialty, computed from the topic data
old2 = '''      return crumbs([{ label: App.t("crumbs_tracks"), href: "tracks.html" }, { label: App.L(tr.title) }]) +'''
new2 = '''      var C = window.TOPIC_CONTENT || {};
      var sums = { examples: 0, formulas: 0, figures: 0 };
      ts.forEach(function (t) {
        var c = C[t.id] && C[t.id].counts;
        if (!c) return;
        sums.examples += c.examples || 0;
        sums.formulas += c.formulas || 0;
        sums.figures += c.figures || 0;
      });
      var scaleLine = '<p class="scale-line">' + [
        [built, App.lang === "ar" ? "فصلًا مبنيًا" : "built chapters"],
        [sums.examples, App.lang === "ar" ? "مثالًا محلولًا" : "worked examples"],
        [sums.formulas, App.lang === "ar" ? "معادلة مرقّمة" : "numbered equations"],
        [sums.figures, App.lang === "ar" ? "لوحة من المجلد" : "plates from the volume"]
      ].map(function (x) { return "<span><b>" + x[0] + "</b> " + App.esc(x[1]) + "</span>"; }).join("") + "</p>";

      return crumbs([{ label: App.t("crumbs_tracks"), href: "tracks.html" }, { label: App.L(tr.title) }]) +'''
assert old2 in h
h = h.replace(old2, new2, 1)
h = h.replace('''          "</div>" +''', '''          "</div>" + scaleLine +''', 1)

# topic rows: show what each lesson contains
old3 = '''              '<div class="right">' + chip + '<span class="dots" title="' + App.esc(App.t("topic_progress")) + '">' + dots + "</span></div>" +'''
new3 = '''              '<div class="right">' +
                (function () {
                  var c = (window.TOPIC_CONTENT && window.TOPIC_CONTENT[t.id] && window.TOPIC_CONTENT[t.id].counts) || null;
                  var bits = [];
                  if (c && c.examples) bits.push(App.lang === "ar" ? "مثال محلول" : "worked example");
                  if (c && c.formulas) bits.push(App.lang === "ar" ? "معادلات" : "equations");
                  bits.push(App.lang === "ar" ? "امتحان" : "exam");
                  return bits.map(function (b) { return '<span class="mini-chip">' + App.esc(b) + "</span>"; }).join("");
                })() +
                chip + '<span class="dots" title="' + App.esc(App.t("topic_progress")) + '">' + dots + "</span></div>" +'''
assert old3 in h
h = h.replace(old3, new3)
open(p2, 'w').write(h)
print('track counts + row chips:', 'scaleLine' in open(p2).read(), 'mini-chip' in open(p2).read())

css = open('assets/css/style.css').read()
css += '''
.scale-line{display:flex;flex-wrap:wrap;gap:8px 18px;margin:10px 0 0;font-size:12.5px;color:var(--ink-3)}
.scale-line b{color:var(--ink);font-size:14px;margin-inline-end:3px}
.mini-chip{display:inline-block;font-size:10.5px;padding:2px 7px;border:1px solid var(--line);border-radius:999px;color:var(--ink-3);margin-inline-end:4px;white-space:nowrap}
.st.free{background:rgba(13,92,99,.09);color:var(--brand);border-color:transparent}
'''
open('assets/css/style.css', 'w').write(css)
print('css added')
