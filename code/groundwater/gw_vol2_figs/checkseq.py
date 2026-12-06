# -*- coding: utf-8 -*-
import pymupdf, re
RUN = re.compile(r"[0-9A-Za-z\u0660-\u0669 \u00d7\u00f7+\u2212=.,:;/\u00b2\u00b3\u2070\u2074-\u2079\u207a\u207b%\u2248\u00b7\u0370-\u03ff\u00b0]{4,}")
HASD = re.compile(r"[0-9]"); HASO = re.compile(r"[=\u00d7\u00f7+\u2212\u2248]")
d = pymupdf.open('vol2_draft.pdf'); bad = []
for pno, page in enumerate(d, 1):
    for b in page.get_text('rawdict')['blocks']:
        if b['type'] != 0: continue
        for l in b['lines']:
            chars = [c for s in l['spans'] for c in s['chars']]
            if not chars: continue
            text = ''.join(c['c'] for c in chars)
            runs = []
            for m in RUN.finditer(text):
                seg = m.group(0)
                if not HASD.search(seg) or not HASO.search(seg): continue
                xs = [chars[i]['bbox'][0] for i in range(m.start(), m.end()) if text[i] != ' ']
                xe = [chars[i]['bbox'][2] for i in range(m.start(), m.end()) if text[i] != ' ']
                if len(xs) < 3: continue
                runs.append((m.start(), min(xs), max(xe), seg))
            for a, b2 in zip(runs, runs[1:]):
                if a[1] > b2[2] + 1:
                    bad.append((pno, a[3][:35], b2[3][:35]))
print('order violations', len(bad))
seen = set()
for pno, s1, s2 in bad:
    if pno in seen: continue
    seen.add(pno); print(pno, '|', s1, '||', s2)
