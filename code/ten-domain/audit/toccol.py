import sys
OLD = ('.toc a { display:flex; align-items:baseline; }\n'
       '.toc a::after { content: target-counter(attr(href), page); flex:0 0 11mm; text-align:left; color:#5c6b70; }')
NEW = ('.toc a { padding-inline-end:11mm; }\n'
       '.toc a::after { content: target-counter(attr(href), page); display:inline-block; width:11mm; '
       'margin-inline-end:-11mm; text-align:left; color:#5c6b70; }')
for v in sys.argv[1:]:
    p = '/tmp/build/%s/css.py' % v
    s = open(p, encoding='utf-8').read()
    if 'margin-inline-end:-11mm' in s:
        print(v, 'already'); continue
    if OLD not in s:
        print(v, 'PATTERN MISSING'); continue
    s = s.replace(OLD, NEW, 1)
    open(p, 'w', encoding='utf-8').write(s)
    print(v, 'number column')
