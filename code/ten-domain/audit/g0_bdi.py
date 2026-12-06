p = '/tmp/build/g0/ch17.py'
s = open(p, encoding='utf-8').read()
if '_law(' in s:
    print('already')
else:
    helper = '''

def _law(t):
    # <bdi> lets the renderer resolve each fragment's own direction, so a mixed
    # Arabic/Latin formula keeps every part in the direction it belongs to
    return '<bdi>%s</bdi>' % t if t else t
'''
    i = s.index("H2(\"c17-6\"")
    s = s[:i] + helper.lstrip('\n') + '\n' + s[i:]
    s = s.replace("[r.get('eid', ''), r.get('law', ''),", "[r.get('eid', ''), _law(r.get('law', '')),", 1)
    open(p, 'w', encoding='utf-8').write(s)
    print('g0 law column uses bdi')
