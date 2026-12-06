# -*- coding: utf-8 -*-
import ast

p = '/tmp/build/g0/css.py'
s = open(p, encoding='utf-8').read()
if '.warn .ct' not in s:
    s += (
        '\n# the box label must sit on its own line for every callout kind\n'
        'CSS += "\\n.warn .ct, .note .ct, .lo .ct { display:block; '
        'font-family:\\"Noto Kufi Arabic\\"; font-size:9.2pt; margin-bottom:1mm; }\\n"\n'
    )
    open(p, 'w', encoding='utf-8').write(s)
ast.parse(s)
print('ok')
