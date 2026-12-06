p = 'ch02.py'
s = open(p, encoding='utf-8').read()
start = s.index('<svg viewBox="0 0 720 250"')
end = s.index('</svg>', start) + 6
new = '''<svg viewBox="0 0 720 250" xmlns="http://www.w3.org/2000/svg" font-family="DejaVu Sans" font-size="10">
  <rect x="0" y="0" width="720" height="250" fill="#fbfdfd"/>
  <g stroke="#e3eaee" stroke-width="0.7">
    <line x1="40" y1="40" x2="680" y2="40"/><line x1="40" y1="80" x2="680" y2="80"/>
    <line x1="40" y1="120" x2="680" y2="120"/><line x1="40" y1="160" x2="680" y2="160"/>
  </g>
  <!-- bare earth: DTM -->
  <path d="M60,170 C170,160 230,124 310,120 C400,115 470,146 550,154 C610,160 650,166 676,168"
        fill="none" stroke="#16697f" stroke-width="2"/>
  <!-- surface: DSM with a building block and a tree crown -->
  <path d="M60,170 C170,160 230,124 310,120 L310,84 L352,84 L352,120 C400,116 424,100 438,100 C452,100 458,116 472,120
           C500,126 528,140 550,144 L550,112 L590,112 L590,144 C620,150 650,164 676,166"
        fill="none" stroke="#c9a227" stroke-width="2" stroke-dasharray="6 3"/>
  <!-- CHM arrow between the two surfaces -->
  <line x1="566" y1="112" x2="566" y2="144" stroke="#0d3b4a" stroke-width="1"/>
  <path d="M562,116 L566,110 L570,116 z" fill="#0d3b4a"/>
  <path d="M562,140 L566,146 L570,140 z" fill="#0d3b4a"/>
  <g font-size="11" fill="#0d3b4a">
    <text x="586" y="106">CHM</text>
    <text x="586" y="158">DTM</text>
    <text x="360" y="76">DSM</text>
  </g>
  <line x1="40" y1="170" x2="680" y2="170" stroke="#9fb0b8" stroke-width="0.8"/>
</svg>'''
s = s[:start] + new + s[end:]
old_cap = '<div class="cap"><b>الشكل 2.2</b> — الأسطح الثلاثة على مقطع واحد: الأرض العارية، وما فوقها، والفرق بينهما. رسم أصلي. <span class="en">F2-02</span></div>'
new_cap = ('<div class="cap"><b>الشكل 2.2</b> — الأسطح الثلاثة على مقطع واحد. الخط المتصل هو سطح الأرض العارية '
           '(DTM)، والمتقطع هو سطح السطح بما عليه من مبنى وشجرة (DSM)، والسهم الرأسي هو الفرق بينهما، '
           'أي نموذج ارتفاع الغطاء (CHM). رسم أصلي. <span class="en">F2-02</span></div>')
assert old_cap in s
s = s.replace(old_cap, new_cap)
open(p, 'w', encoding='utf-8').write(s)
print('ok')
