# -*- coding: utf-8 -*-
import re

def patch(path, old, new, label):
    s = open(path, encoding='utf-8').read()
    if old in s:
        s = s.replace(old, new, 1)
        open(path, 'w', encoding='utf-8').write(s)
        print('patched', label)
    else:
        print('NOT FOUND', label)

# 1. ch7: the gate force formula, variables and Greek inside
patch('/tmp/build/g0/ch7.py',
      'F = ρg(y<sub>1</sub>² − y<sub>2</sub>²)/2 − ρq(V<sub>2</sub> − V<sub>1</sub>) = 4.21 kN/m',
      '<span dir="ltr">F = ρg(y<sub>1</sub>² − y<sub>2</sub>²)/2 − ρq(V<sub>2</sub> − V<sub>1</sub>) = 4.21 kN/m</span>',
      'ch7 gate force')

# 2. ch14: the SAR equation block
patch('/tmp/build/g0/ch14.py',
      'EQ("14-3","SAR = Na⁺ / √((Ca²⁺ + Mg²⁺)/2)"',
      'EQ("14-3","<span dir=\\"ltr\\">SAR = Na⁺ / √((Ca²⁺ + Mg²⁺)/2)</span>"',
      'ch14 SAR')

# 3. ch9: 1/(n+1) in the answer text
patch('/tmp/build/g0/ch9.py',
      'بموضع الرسم 1/(n+1).',
      'بموضع الرسم <span dir="ltr">1/(n+1)</span>.',
      'ch9 plotting position')

# 4. find the critical-gradient formula in ch8 whatever its markup is
s = open('/tmp/build/g0/ch8.py', encoding='utf-8').read()
m = re.search(r'ic = \(G[^<]{0,6}<sub>[^)]{0,40}\)', s)
print('ch8 candidate:', repr(m.group(0)) if m else 'none')
if m:
    frag = m.group(0)
    patch('/tmp/build/g0/ch8.py', frag, '<span dir="ltr">%s</span>' % frag, 'ch8 critical gradient')
