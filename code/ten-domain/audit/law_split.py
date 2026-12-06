import re

NEW = '''def _law(t):
    # one formula per line inside the cell, each fragment in its own direction
    if not t:
        return t
    parts = [p.strip() for p in re.split(r'\\s*؛\\s*', t) if p.strip()]
    return '<br>'.join('<bdi>%s</bdi>' % p for p in parts)
'''

for vol in ('ir', 'cl', 'dm'):
    p = '/tmp/build/%s/ch5.py' % vol
    s = open(p, encoding='utf-8').read()
    s2 = re.sub(r'def _law\(t\):\n(?:    .*\n|\n)*?(?=\ndef |\nH2\()', NEW + '\n', s, count=1)
    if s2 == s:
        print(vol, 'NO CHANGE')
    else:
        open(p, 'w', encoding='utf-8').write(s2)
        print(vol, 'law split into lines')

p = '/tmp/build/g0/ch17.py'
s = open(p, encoding='utf-8').read()
s2 = re.sub(r'def _law\(t\):\n(?:    .*\n|\n)*?(?=\ndef |\nH2\()', NEW + '\n', s, count=1)
if s2 == s:
    print('g0 NO CHANGE')
else:
    open(p, 'w', encoding='utf-8').write(s2)
    print('g0 law split into lines')
