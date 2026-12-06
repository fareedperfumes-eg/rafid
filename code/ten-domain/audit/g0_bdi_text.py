import glob
import re

PATS = [
    r'ΔS = \+5 mm',
    r'ycp = 1\.5 \+ 4\.5/\(1\.5×6\) = 1\.5 \+ 0\.5 = 2\.0 m',
    r'K = 0\.5 \+ 1\.0 = 1\.5',
    r'H \+ hv = 0\.3551 m',
    r'h = H\(1 − nd/Nd\)',
    r'\(1 − 1/50\)²⁵ = 1 − 0\.98²⁵ = 1 − 0\.603 = 0\.397',
    r'xT = 42 \+ K×18',
    r'Q ≈ P − 0\.2S',
    r'n/\(1−n\)',
    r'σ\' = σ − uσ',
    r'\+0\.638 مليون',
    r'−0\.730 مليون',
    r'−1\.863 مليون',
    r'−3 mm',
]

total = 0
for f in sorted(glob.glob('/tmp/build/g0/ch*.py')):
    s = open(f, encoding='utf-8').read()
    orig = s
    for pat in PATS:
        def wrap(m):
            frag = m.group(0)
            before = m.string[max(0, m.start() - 6):m.start()]
            if '<bdi>' in before:
                return frag
            return '<bdi>%s</bdi>' % frag
        s = re.sub(pat, wrap, s)
    if s != orig:
        n = s.count('<bdi>') - orig.count('<bdi>')
        open(f, 'w', encoding='utf-8').write(s)
        print(f.split('/')[-1], 'wrapped', n)
        total += n
print('total wrapped', total)
