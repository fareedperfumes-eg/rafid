# -*- coding: utf-8 -*-
import ast
import glob
import re

p = '/tmp/build/g0/ch8.py'
s = open(p, encoding='utf-8').read()
old = '"i<sub>c</sub> = (G<sub>s</sub> − 1) / (1 + e)"'
new = '"<span dir=\'ltr\'>i<sub>c</sub> = (G<sub>s</sub> − 1) / (1 + e)</span>"'
if old in s:
    s = s.replace(old, new, 1)
    open(p, 'w', encoding='utf-8').write(s)
    print('EQ 8-6 wrapped')
else:
    print('EQ 8-6 pattern not found')

ast.parse(s)

# the same formula again inside a review question somewhere
for f in glob.glob('/tmp/build/g0/ch*.py'):
    t = open(f, encoding='utf-8').read()
    for m in re.finditer(r'i<sub>c</sub> = \(G<sub>s</sub> − 1\)/\(1 \+ e\)', t):
        print('review-question form in', f)
