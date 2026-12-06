import sys
for v in ('ir', 'cl', 'dm'):
    p = '/tmp/build/%s/css.py' % v
    s = open(p, encoding='utf-8').read()
    s = s.replace('.toc li { list-style:none; margin:0; padding:0.25mm 0; border-bottom:0.3pt dotted #c3d0d3; }',
                  '.toc li { list-style:none; margin:0; padding:0.2mm 0; border-bottom:0.3pt dotted #c3d0d3; padding-inline-start:3mm; text-indent:-3mm; }', 1)
    s = s.replace('.toc li.l1 { font-family:"Noto Kufi Arabic"; font-size:9.2pt;',
                  '.toc li.l1 { font-family:"Noto Kufi Arabic"; font-size:8.7pt;', 1)
    s = s.replace('.toc li.l2 { padding-inline-start:7mm; font-size:8.8pt;',
                  '.toc li.l2 { padding-inline-start:7mm; font-size:8.2pt;', 1)
    open(p, 'w', encoding='utf-8').write(s)
    print(v, 'css patched')
