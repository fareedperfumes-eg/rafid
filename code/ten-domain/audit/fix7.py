# -*- coding: utf-8 -*-
import re

p = '/tmp/build/g0/ch1.py'
s = open(p, encoding='utf-8').read()
before = s

frags = [
    'Q = P − ET − ΔS = 85 − 68 − (−3) = 20 mm',
    'ET + Q + ΔS = 68 + 20 − 3 = 85',
    'Q = 120 − 95 − 5 = 20 mm',
]

for f in frags:
    if "<span dir='ltr'>%s</span>" % f in s:
        print('already', f[:24])
        continue
    if f in s:
        s = s.replace(f, "<span dir='ltr'>%s</span>" % f, 1)
        print('wrapped', f[:24])
    else:
        print('NOT FOUND', f[:24])

if s != before:
    open(p, 'w', encoding='utf-8').write(s)
import ast
ast.parse(s)
print('syntax ok')
