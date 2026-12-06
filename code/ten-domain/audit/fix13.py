# -*- coding: utf-8 -*-
import ast

for v in ['ir', 'cl', 'dm']:
    p = '/tmp/build/%s/css.py' % v
    s = open(p, encoding='utf-8').read()
    b = s
    s = s.replace('.eq, .ex, .chk, .fig, .callout, .note, .warn, .lo { break-inside: avoid; }',
                  '.eq, .ex, .chk, .fig, .note, .warn, .lo { break-inside: avoid; }\n'
                  '.callout { break-inside: auto; }')
    if '.warn .ct' not in s:
        s += (
            '\n# the box label must sit on its own line for every callout kind\n'
            'CSS += "\\n.warn .ct, .note .ct, .lo .ct { display:block; '
            'font-family:\\"Noto Kufi Arabic\\"; font-size:9.2pt; margin-bottom:1mm; }\\n"\n'
        )
    if s != b:
        open(p, 'w', encoding='utf-8').write(s)
    ast.parse(s)
    print(v, 'css ok')
