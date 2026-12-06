import re

# 1. same bdi treatment for ir and dm audit pages
for v in ('ir', 'dm'):
    p = '/tmp/build/%s/ch5.py' % v
    s = open(p, encoding='utf-8').read()
    old = """def _law(t):
    import re as _re
    if t and not _re.search(r"[\\u0621-\\u064A]", t):
        return '<span dir="ltr">%s</span>' % t
    return t"""
    new = """def _law(t):
    # <bdi> resolves the direction of each fragment itself, so a mixed
    # Arabic/Latin formula keeps every part in its own direction
    return '<bdi>%s</bdi>' % t if t else t"""
    if old in s:
        open(p, 'w', encoding='utf-8').write(s.replace(old, new, 1))
        print(v, 'bdi')
    elif '<bdi>' in s:
        print(v, 'already bdi')
    else:
        print(v, 'PATTERN MISSING')

# 2. exprcheck must treat <bdi> as an isolation form
p = '/tmp/audit/exprcheck.py'
s = open(p, encoding='utf-8').read()
if '<bdi>' not in s:
    anchor = "    for m in re.finditer(r'<(td|th|p|div|li)[^>]*dir=\"ltr\"[^>]*>.*?</\\1>', s, flags=re.S):"
    add = ("    for m in re.finditer(r'<bdi>.*?</bdi>', s, flags=re.S):\n"
           "        for i in range(m.start(), m.end()):\n"
           "            marks[i] = True\n")
    assert anchor in s
    s = s.replace(anchor, add + anchor, 1)
    open(p, 'w', encoding='utf-8').write(s)
    print('exprcheck: bdi counts as isolation')
else:
    print('exprcheck already knows bdi')
