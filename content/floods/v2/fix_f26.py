p = 'ch05.py'
s = open(p, encoding='utf-8').read()
start = s.index('<svg viewBox="0 0 720 230"')
end = s.index('</svg>', start) + 6
new = '''<svg viewBox="0 0 720 230" xmlns="http://www.w3.org/2000/svg" font-family="DejaVu Sans" font-size="10">
  <rect x="0" y="0" width="720" height="230" fill="#fbfdfd"/>
  <path d="M60,30 C170,20 300,35 380,60 C450,82 480,140 450,190 C420,215 250,212 160,190
           C90,172 62,110 60,30 Z" fill="#eef4f6" stroke="#16697f" stroke-width="1.4"/>
  <!-- straight geometric distance -->
  <line x1="120" y1="60" x2="430" y2="185" stroke="#c9a227" stroke-width="1.8" stroke-dasharray="7 4"/>
  <!-- hydrologic path: follows the valley, clearly longer -->
  <path d="M120,60 L165,72 L205,58 L250,86 L248,124 L292,146 L332,132 L372,158 L404,176 L430,185"
        fill="none" stroke="#16697f" stroke-width="2"/>
  <circle cx="430" cy="185" r="4.5" fill="#0d3b4a"/>
  <circle cx="120" cy="60" r="3.5" fill="#16697f"/>
  <g font-size="9.5" fill="#0d3b4a">
    <text x="436" y="200">OUTLET</text>
    <text x="112" y="52">START</text>
    <text x="300" y="150">PATH</text>
    <text x="360" y="196">STRAIGHT</text>
  </g>
</svg>'''
s = s[:start] + new + s[end:]
open(p, 'w', encoding='utf-8').write(s)
print('ok')
