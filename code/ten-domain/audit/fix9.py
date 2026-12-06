# -*- coding: utf-8 -*-
import ast

p = '/tmp/build/g0/ch12.py'
s = open(p, encoding='utf-8').read()
old = 'سبق أن i_c = (G_s − 1)/(1 + e)؛'
new = "سبق أن <span dir='ltr'>i_c = (G_s − 1)/(1 + e)</span>؛"
if old in s:
    s = s.replace(old, new, 1)
    open(p, 'w', encoding='utf-8').write(s)
    print('ch12 wrapped')
else:
    print('NOT FOUND')
ast.parse(s)
print('syntax ok')
