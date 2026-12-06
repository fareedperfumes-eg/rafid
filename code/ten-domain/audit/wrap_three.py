import re

EDITS = [
    ('/tmp/build/g0/ch4.py', 'z + p/γ', '<bdi>z + p/γ</bdi>'),
    ('/tmp/build/g0/ch7.py', 'H + h<sub>v</sub> = 0.3551 m', '<bdi>H + h<sub>v</sub> = 0.3551 m</bdi>'),
    ('/tmp/build/g0/ch10.py', 'P − 0.2S', '<bdi>P − 0.2S</bdi>'),
]
for p, old, new in EDITS:
    s = open(p, encoding='utf-8').read()
    if new in s:
        print(p.split('/')[-1], 'already')
        continue
    n = s.count(old)
    if n == 0:
        print(p.split('/')[-1], 'NO MATCH for', old)
        continue
    s = s.replace(old, new)
    open(p, 'w', encoding='utf-8').write(s)
    print(p.split('/')[-1], 'wrapped', n, 'occurrence(s)')
