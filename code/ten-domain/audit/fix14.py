# -*- coding: utf-8 -*-
import ast

for v in ['ir', 'cl', 'dm']:
    p = '/tmp/build/%s/css.py' % v
    s = open(p, encoding='utf-8').read()
    s = s.replace('.toc li { list-style:none; margin:0; padding:0.7mm 0;',
                  '.toc li { list-style:none; margin:0; padding:0.45mm 0;')
    open(p, 'w', encoding='utf-8').write(s)
    ast.parse(s)
    print(v, 'toc tightened')
