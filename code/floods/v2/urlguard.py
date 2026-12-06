# -*- coding: utf-8 -*-
"""Keep URLs out of both isolation passes: a span inside a URL breaks it."""
import re

URL = re.compile(r"https?://[^\s<\u0600-\u06FF]+")


def map_outside_urls(seg, fn):
    out, last = [], 0
    for m in URL.finditer(seg):
        out.append(fn(seg[last:m.start()]))
        out.append(m.group(0))
        last = m.end()
    out.append(fn(seg[last:]))
    return "".join(out)


# dashiso
p = 'dashiso.py'
s = open(p, encoding='utf-8').read()
if 'map_outside_urls' not in s:
    s = s.replace('import re\n', 'import re\n\nURL = re.compile(r"https?://[^\\s<\\u0600-\\u06FF]+")\n\n\ndef map_outside_urls(seg, fn):\n    out, last = [], 0\n    for m in URL.finditer(seg):\n        out.append(fn(seg[last:m.start()]))\n        out.append(m.group(0))\n        last = m.end()\n    out.append(fn(seg[last:]))\n    return "".join(out)\n', 1)
    s = s.replace('        out.append(PAIR.sub(_wrap, seg))',
                  '        out.append(map_outside_urls(seg, lambda t: PAIR.sub(_wrap, t)))')
    open(p, 'w', encoding='utf-8').write(s)

# arithiso
q = 'arithiso.py'
t = open(q, encoding='utf-8').read()
if 'map_outside_urls' not in t:
    t = t.replace('import re\n', 'import re\n\nURL = re.compile(r"https?://[^\\s<\\u0600-\\u06FF]+")\n\n\ndef map_outside_urls(seg, fn):\n    out, last = [], 0\n    for m in URL.finditer(seg):\n        out.append(fn(seg[last:m.start()]))\n        out.append(m.group(0))\n        last = m.end()\n    out.append(fn(seg[last:]))\n    return "".join(out)\n', 1)
    t = t.replace('        out.append(seg if any(stack) else _wrap(seg))',
                  '        out.append(seg if any(stack) else map_outside_urls(seg, _wrap))')
    open(q, 'w', encoding='utf-8').write(t)

print('patched dashiso and arithiso')
