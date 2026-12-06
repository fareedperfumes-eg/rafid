# -*- coding: utf-8 -*-
import pymupdf, re
RUN = re.compile(r"[0-9A-Za-z\u0660-\u0669 \u00d7\u00f7+\u2212=.,:;/\u00b2\u00b3\u2070\u2074-\u2079\u207a\u207b%\u2248\u00b7\u0370-\u03ff\u00b0]{4,}")
HASD = re.compile(r"[0-9]")
HASO = re.compile(r"[=\u00d7\u00f7+\u2212\u2248]")
d = pymupdf.open('vol2_draft.pdf')
bad = []
for pno, page in enumerate(d, 1):
    raw = page.get_text('rawdict')
    for b in raw['blocks']:
        if b['type'] != 0: continue
        for l in b['lines']:
            chars = []
            for s in l['spans']:
                for c in s['chars']:
                    chars.append(c)
            if not chars: continue
            text = ''.join(c['c'] for c in chars)
            xs = [c['bbox'][0] for c in chars]
            for m in RUN.finditer(text):
                seg = m.group(0)
                if not HASD.search(seg) or not HASO.search(seg): continue
                idx = range(m.start(), m.end())
                vals = [xs[i] for i in idx if text[i] != ' ']
                if len(vals) < 3: continue
                inc = sum(1 for a, b2 in zip(vals, vals[1:]) if b2 >= a)
                dec = sum(1 for a, b2 in zip(vals, vals[1:]) if b2 < a)
                if dec > inc:
                    bad.append((pno, seg[:60]))
print('suspicious runs', len(bad))
seen = set()
for pno, seg in bad:
    if pno in seen: continue
    seen.add(pno)
    print(pno, seg)
