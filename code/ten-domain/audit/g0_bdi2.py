import re

# 1. every equation block isolates its own body
p = '/tmp/build/g0/ch1.py'
s = open(p, encoding='utf-8').read()
old = "PARTS.append('<div class=\"eq\"><span class=\"n\">('+n+')</span><div class=\"f\">'+body+'</div>'+extra+'</div>')"
new = ("PARTS.append('<div class=\"eq\"><span class=\"n\">('+n+')</span><div class=\"f\"><bdi>'+body+'</bdi></div>'+extra+'</div>')")
if old in s:
    open(p, 'w', encoding='utf-8').write(s.replace(old, new, 1))
    print('EQ isolates its body')
elif '<bdi>'+'body' in s:
    print('EQ already isolated')
else:
    print('EQ pattern missing')

# 2. formulas embedded in running Arabic text
PATS = [
    (r'ycp = 1\.5 \+ 4\.5/\(1\.5×6\) = 1\.5 \+ 0\.5 = 2\.0 m', 'ch3.py'),
    (r'KB\+BM', 'ch3.py'),
    (r'z \+ p/γ', 'ch5.py'),
    (r'H = \(f L/D \+ K\) V²/2g', 'ch5.py'),
    (r'H \+ hv = 0\.3551 m', 'ch5.py'),
    (r'h = H\(1 − nd/Nd\)', 'ch5.py'),
    (r'P − 0\.2S', 'ch11.py'),
]
for pat, fn in PATS:
    p = '/tmp/build/g0/%s' % fn
    s = open(p, encoding='utf-8').read()
    def wrap(m):
        b = m.string[max(0, m.start() - 6):m.start()]
        return m.group(0) if '<bdi>' in b else '<bdi>%s</bdi>' % m.group(0)
    s2 = re.sub(pat, wrap, s)
    if s2 != s:
        open(p, 'w', encoding='utf-8').write(s2)
        print(fn, 'wrapped', pat[:30])
    else:
        print(fn, 'no match', pat[:30])
