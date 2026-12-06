p = 'assets/js/pages.js'
h = open(p).read()

hero_idea = '''
  /* The hero teaches one idea from the material: equation, three real numbers, result. */
  function heroIdea() {
    var ar = App.lang === "ar";
    return '<div class="hero-idea">' +
      '<div class="slide-formula" style="margin:0 0 12px">' +
        '<div class="fx">' + App.math("Q = (1/n) \\u00b7 A \\u00b7 R^(2/3) \\u00b7 S^(1/2)") + "</div>" +
        '<span class="cap">' + App.esc(ar ? "\\u0645\\u0639\\u0627\\u062f\\u0644\\u0629 \\u0645\\u0627\\u0646\\u064a\\u0646\\u063a \\u00b7 \\u0627\\u0644\\u0645\\u062c\\u0644\\u062f G0\\u060c \\u0627\\u0644\\u0641\\u0635\\u0644 \\u0627\\u0644\\u0633\\u0627\\u062f\\u0633" : "Manning \\u00b7 volume G0, chapter 6") + "</span>" +
      "</div>" +
      '<ul class="hero-nums">' +
        "<li>" + App.esc(ar ? "\\u062a\\u0631\\u0639\\u0629 \\u0639\\u0631\\u0636\\u0647\\u0627 " : "width ") + App.ltr("5 m") + App.esc(ar ? "\\u060c \\u0648\\u0645\\u064a\\u0644 \\u062c\\u0627\\u0646\\u0628\\u064a " : ", side slope ") + App.ltr("1.5") + App.esc(ar ? "\\u060c \\u0648\\u0639\\u0645\\u0642 \\u0645\\u0627\\u0621 " : ", depth ") + App.ltr("1.8 m") + "</li>" +
        "<li>" + App.esc(ar ? "\\u0627\\u0644\\u0645\\u0642\\u0637\\u0639 " : "area ") + App.ltr("A = 13.86 m\\u00b2") + App.esc(ar ? "\\u060c \\u0648\\u0627\\u0644\\u0645\\u062d\\u064a\\u0637 " : ", perimeter ") + App.ltr("P = 11.49 m") + App.esc(ar ? "\\u060c \\u0648\\u0646\\u0635\\u0641 \\u0627\\u0644\\u0642\\u0637\\u0631 " : ", radius ") + App.ltr("R = 1.206 m") + "</li>" +
        "<li>" + App.esc(ar ? "\\u0628\\u062e\\u0634\\u0648\\u0646\\u0629 " : "roughness ") + App.ltr("n = 0.022") + App.esc(ar ? " \\u0648\\u0645\\u064a\\u0644 " : ", slope ") + App.ltr("S = 0.0002") + "</li>" +
      "</ul>" +
      '<div class="hero-result"><span>' + App.esc(ar ? "\\u0627\\u0644\\u062a\\u0635\\u0631\\u0641" : "discharge") + "</span><b>" + App.ltr("Q = 10.10 m\\u00b3/s") + "</b></div>" +
      '<a class="link" href="topic.html?topic=wsgv106">' + App.esc(ar ? "\\u0627\\u0641\\u062a\\u062d \\u0627\\u0644\\u0641\\u0635\\u0644 \\u0643\\u0627\\u0645\\u0644\\u064b\\u0627 \\u2190" : "Open the chapter \\u2192") + "</a>" +
    "</div>";
  }
'''

h = h.replace('  Pages.home = {', hero_idea + '\n  Pages.home = {')
h = h.replace("'<div class=\"hero-fig\">' + heroFigure() + \"</div>\"", "'<div class=\"hero-fig\">' + heroIdea() + \"</div>\"")
h = h.replace('        ideaBlock() +\n\n', '')
open(p, 'w').write(h)
print('hero idea:', 'heroIdea' in open(p).read(), '| ideaBlock removed from render:', 'ideaBlock() +' not in open(p).read())

css = open('assets/css/style.css').read()
if '.hero-idea{' not in css:
    css += '''
.hero-idea{border:1px solid var(--line);border-radius:14px;background:var(--paper);padding:18px 18px 16px}
.hero-nums{list-style:none;margin:0;padding:0;font-size:13.5px;line-height:1.9;color:var(--ink-2)}
.hero-nums li{padding:2px 0;border-bottom:1px dashed var(--line)}
.hero-nums li:last-child{border-bottom:0}
.hero-result{display:flex;align-items:baseline;gap:10px;margin:10px 0 8px;padding-top:10px;border-top:1px solid var(--line)}
.hero-result span{font-size:12.5px;color:var(--ink-3)}
.hero-result b{font-size:20px;color:var(--brand)}
'''
    open('assets/css/style.css', 'w').write(css)
print('hero css:', '.hero-idea{' in open('assets/css/style.css').read())
