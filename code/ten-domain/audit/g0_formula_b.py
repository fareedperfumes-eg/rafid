p = '/tmp/build/g0/build.py'
s = open(p, encoding='utf-8').read()
if 'FORMULA_B' in s:
    print('already')
else:
    hook = '''
# FORMULA_B: a short run with a Latin or Greek letter and an arithmetic operator,
# no Arabic and no "=" (z + p/gamma, P - 0.2S). Long runs are left alone.
FORMULA_B = re.compile(r'(?<![\\w>])([A-Za-z\\u03b1-\\u03c9][\\w\\u0304\\'\\u00b2\\u00b3\\u2070-\\u2079./()\\[\\]\\u00d7\\u00f7\\u2212+\\- ]{1,24})(?![\\w<])')


def isolate_formulas_b(html):
    out = []
    for tok in re.split(r'(<[^>]+>)', html):
        if tok.startswith('<'):
            out.append(tok)
            continue

        def w(m):
            t = m.group(1).strip()
            if not t or re.search(r'[\\u0621-\\u064A]', t) or '=' in t:
                return m.group(0)
            if not re.search(r'[+\\u2212\\u00d7\\u00f7/]', t):
                return m.group(0)
            if not re.search(r'[A-Za-z\\u03b1-\\u03c9]', t):
                return m.group(0)
            if not re.search(r'[0-9\\u03b1-\\u03c9]', t):
                return m.group(0)
            return '<bdi>%s</bdi>' % t
        out.append(FORMULA_B.sub(w, tok))
    return ''.join(out)

'''
    anchor = "raw = isolate_formulas(''.join(b.PARTS))"
    assert anchor in s
    s = s.replace(anchor, hook + anchor, 1)
    s = s.replace(anchor, "raw = isolate_formulas_b(isolate_formulas(''.join(b.PARTS)))", 1)
    open(p, 'w', encoding='utf-8').write(s)
    print('pass B added')
