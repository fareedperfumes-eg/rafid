import json, re

# 1) generator: record per-chapter counts so pages can show honest scale
p = 'tools/build-specialty.py'
s = open(p).read()
if 'counts' not in s:
    s = s.replace('''         "bank": bank, "related": []}''',
                  '''         "counts": {"terms": len(terms_all), "formulas": len(ch.get("formulas") or []),
                    "examples": len(ch.get("worked_examples") or []), "figures": len(ch.get("figures") or [])},
         "bank": bank, "related": []}''')
    open(p, 'w').write(s)
print('counts added:', 'counts' in open(p).read())

# 2) home page: an idea first, worked, before any curriculum
p2 = 'assets/js/pages.js'
h = open(p2).read()
if 'ideaBlock' not in h:
    idea = '''
  /* The first screen teaches one idea from the material, worked, before any catalogue. */
  function ideaBlock() {
    var ar = App.lang === "ar";
    return '<section class="section tight"><div class="wrap">' +
      '<div class="idea">' +
        '<div class="idea-head">' +
          '<span class="eyebrow">' + App.esc(ar ? "فكرة واحدة من المادة، محلولة" : "One idea from the material, worked") + "</span>" +
          "<h2>" + App.esc(ar ? "الماء لا يختار سرعته. المقطع هو الذي يختارها." : "Water does not choose its speed. The section does.") + "</h2>" +
        "</div>" +
        '<div class="idea-grid">' +
          '<div class="idea-math">' +
            '<div class="slide-formula" style="margin:0">' +
              '<div class="fx">' + App.math("Q = (1/n) · A · R^(2/3) · S^(1/2)") + "</div>" +
              '<span class="cap">' + App.esc(ar ? "معادلة مانينغ، من المجلد G0، الفصل السادس" : "Manning, from volume G0, chapter 6") + "</span>" +
            "</div>" +
            '<ol class="idea-steps">' +
              "<li>" + App.esc(ar ? "ترعة عرضها 5 أمتار وميلها الجانبي 1.5، والماء فيها بعمق 1.8 متر." : "A channel 5 m wide, side slope 1.5, water 1.8 m deep.") + "</li>" +
              "<li>" + App.esc(ar ? "المقطع المبلل A = 13.86 مترًا مربعًا، والمحيط المبلل P = 11.49 مترًا، ونصف القطر الهيدروليكي R = 1.206 متر." : "Wetted area 13.86 m², wetted perimeter 11.49 m, hydraulic radius 1.206 m.") + "</li>" +
              "<li>" + App.esc(ar ? "بخشونة n = 0.022 وميل S = 0.0002، يخرج التصرف Q = 10.10 متر مكعب في الثانية." : "With n = 0.022 and S = 0.0002, the discharge is 10.10 m³/s.") + "</li>" +
            "</ol>" +
          "</div>" +
          '<div class="idea-side">' +
            "<h3>" + App.esc(ar ? "لماذا تبدأ من هنا؟" : "Why start here?") + "</h3>" +
            "<p>" + App.esc(ar ? "لأن كل حد في المعادلة يقيس شيئًا مختلفًا: الخشونة تقاوم، والمقطع يمرر، والميل يدفع. من يفهم الثلاثة يحسب ترعة، ومن يحفظ الرقم لا يحسب شيئًا." : "Each term measures something different: roughness resists, the section passes, the slope drives.") + "</p>" +
            "<p>" + App.esc(ar ? "هذه هي طريقة رافد في كل فصل: فكرة واحدة، ثم مثال محلول من المجلد بخطواته، ثم امتحان، ثم قرار مكتوب." : "That is how every Rafid chapter works: one idea, the volume's worked example step by step, an exam, then a written decision.") + "</p>" +
            '<a class="btn" href="topic.html?topic=wsgv106">' + App.esc(ar ? "افتح الفصل كاملًا" : "Open the chapter") + App.icon("arrow", "") + "</a>" +
          "</div>" +
        "</div>" +
      "</div>" +
    "</div></section>";
  }
'''
    h = h.replace('''  Pages.home = {''', idea + '''
  Pages.home = {''')
    h = h.replace('''        '<section class="section tight"><div class="wrap">' +
          '<div class="facts">''', '''        ideaBlock() +

        '<section class="section tight"><div class="wrap">' +
          '<div class="facts">''')
    open(p2, 'w').write(h)
print('idea block:', 'ideaBlock' in open(p2).read())

# 3) styles for the idea block
css = open('assets/css/style.css').read()
if '.idea{' not in css:
    css += '''
.idea{border:1px solid var(--line);border-radius:14px;background:var(--paper);padding:26px 26px 24px}
.idea-head h2{font-size:26px;line-height:1.35;margin:8px 0 18px;max-width:22ch}
.idea-grid{display:grid;grid-template-columns:1.15fr .85fr;gap:26px;align-items:start}
.idea-steps{margin:16px 0 0;padding-inline-start:1.2em;color:var(--ink-2);font-size:14.5px;line-height:1.95}
.idea-side h3{font-size:16px;margin:0 0 8px}
.idea-side p{font-size:14.5px;color:var(--ink-2);line-height:1.95;margin:0 0 12px}
@media(max-width:820px){.idea-grid{grid-template-columns:1fr}.idea{padding:18px}.idea-head h2{font-size:21px}}
'''
    open('assets/css/style.css', 'w').write(css)
print('idea css:', '.idea{' in open('assets/css/style.css').read())
