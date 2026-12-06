p = 'ch03.py'
s = open(p, encoding='utf-8').read()
old = '''  <!-- breach channel -->
  <path d="M270,148 L270,196 L330,196" fill="none" stroke="#16697f" stroke-width="1.6" stroke-dasharray="4 3"/>'''
new = '''  <!-- breach channel: a notch cut through the rim, floor below the crest -->
  <path d="M268,148 L292,134 L318,130 L346,126" fill="none" stroke="#16697f" stroke-width="1.8" stroke-dasharray="4 3"/>'''
assert old in s
s = s.replace(old, new)
s = s.replace('<text x="336" y="210">BREACH</text>', '<text x="330" y="118">BREACH</text>')
open(p, 'w', encoding='utf-8').write(s)
print('ok')
