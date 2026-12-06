p = '/tmp/build/cl/ch5.py'
s = open(p, encoding='utf-8').read()
old = """def _law(t):
    import re as _re
    if t and not _re.search(r"[\\u0621-\\u064A]", t):
        return '<span dir="ltr">%s</span>' % t
    return t"""
new = """def _law(t):
    # <bdi> asks the renderer to resolve the direction of the fragment itself,
    # so a mixed Arabic/Latin formula keeps each part in its own direction
    return '<bdi>%s</bdi>' % t if t else t"""
assert old in s, 'helper not found'
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('cl _law uses bdi')
