# -*- coding: utf-8 -*-
import ast

for v in ['ir', 'cl', 'dm']:
    p = '/tmp/build/%s/css.py' % v
    s = open(p, encoding='utf-8').read()
    s = s.replace('.toc li { list-style:none; margin:0; padding:0.45mm 0;',
                  '.toc li { list-style:none; margin:0; padding:0.25mm 0;')
    s = s.replace('.toc { font-size:9.6pt; }', '.toc { font-size:9.2pt; }')
    s = s.replace('.toc li.l1 { font-family:"Noto Kufi Arabic"; font-size:9.6pt;',
                  '.toc li.l1 { font-family:"Noto Kufi Arabic"; font-size:9.2pt;')
    open(p, 'w', encoding='utf-8').write(s)
    ast.parse(s)
    print(v, 'toc tightened again')
