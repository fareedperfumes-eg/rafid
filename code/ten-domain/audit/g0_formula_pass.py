p = '/tmp/build/g0/build.py'
s = open(p, encoding='utf-8').read()
if 'FORMULA_ISOLATE' in s:
    print('already')
else:
    hook = '''
# FORMULA_ISOLATE: a formula sitting inside an Arabic sentence is still a formula.
# The text-node test above only isolates a node that is entirely math; this pass
# finds formula-shaped runs that carry an = and a + or − and no Arabic, and wraps
# each one in <bdi> so the renderer resolves its direction on its own.
FORMULA = re.compile(r'(?<![\\w>])((?:[A-Za-z\\u03b1-\\u03c9\\u0304\\'\\u00b2\\u00b3\\u2070-\\u2079][\\w\\u0304\\'\\u00b2\\u00b3\\u2070-\\u2079./()\\[\\]\\u00d7\\u00f7\\u2212+\\-\\u2248 ]{0,40}=[\\w\\u0304\\'\\u00b2\\u00b3\\u2070-\\u2079./()\\[\\]\\u00d7\\u00f7\\u2212+\\-\\u2248 ]{1,40}))(?![\\w<])')


def isolate_formulas(html):
    out = []
    for tok in re.split(r'(<[^>]+>)', html):
        if tok.startswith('<'):
            out.append(tok)
            continue
        def w(m):
            t = m.group(1).strip()
            if not t or re.search(r'[\\u0621-\\u064A]', t):
                return m.group(0)
            if not (re.search(r'[=\\u2248]', t) and re.search(r'[+\\u2212]', t)):
                return m.group(0)
            return '<bdi>%s</bdi>' % t
        out.append(FORMULA.sub(w, tok))
    return ''.join(out)

'''
    anchor = "raw=''.join(b.PARTS)"
    assert anchor in s
    s = s.replace(anchor, hook + anchor, 1)
    s = s.replace(anchor, "raw = isolate_formulas(''.join(b.PARTS))", 1)
    open(p, 'w', encoding='utf-8').write(s)
    print('formula isolation pass added')
