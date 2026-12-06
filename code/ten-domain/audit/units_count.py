# -*- coding: utf-8 -*-
"""Count number+unit pairs in figure captions, and how many are written unit-first."""
import re
import sys

html = open('/tmp/build/%s/%s.html' % (sys.argv[1], sys.argv[1]), encoding='utf-8').read()
caps = re.findall(r'<div class="cap2">(.*?)</div>', html, re.S)
UNIT = r'(?:m³/s|mm/d|m³|mm|km²|km|kg|m)'
num_first = unit_first = 0
examples_u = []
for c in caps:
    t = re.sub(r'<[^>]+>', ' ', c)
    nf = re.findall(r'\d[\d.,]*\s*' + UNIT, t)
    uf = re.findall(UNIT + r'\s*\d', t)
    num_first += len(nf)
    unit_first += len(uf)
    if uf:
        examples_u.append((c[:60], uf))
print('captions', len(caps))
print('number-then-unit', num_first)
print('unit-then-number', unit_first)
for c, u in examples_u[:5]:
    print('  unit-first in', u, '|', re.sub(r'<[^>]+>', '', c)[:60])
