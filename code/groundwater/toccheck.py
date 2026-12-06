# -*- coding: utf-8 -*-
import re, sys, unicodedata, pymupdf
def nk(s):
    s = unicodedata.normalize('NFKC', s)
    s = re.sub(r'[\u0640\u064B-\u0652]', '', s)
    return re.sub(r'\s+', ' ', s)
for path in sys.argv[1:]:
    d = pymupdf.open(path); n = d.page_count
    pages = [nk(p.get_text()) for p in d]
    toc = [(t, p) for l, t, p in d.get_toc() if l == 1]
    bad = []
    for t, tp in toc:
        core = nk(t.split(':')[-1].strip())[:20]
        if not core: continue
        if core not in pages[tp-1]:
            where = [i+1 for i in range(n) if core in pages[i]]
            bad.append((t[:30], tp, where[:4]))
    print('=== %s | %d قسمًا | %d مدخلًا لا يطابق' % (path.split('/')[-1], len(toc), len(bad)))
    for b in bad[:10]: print('   ', b)
