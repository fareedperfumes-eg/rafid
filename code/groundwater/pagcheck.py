# -*- coding: utf-8 -*-
import re, sys
import pymupdf
import numpy as np

def band(page, frac, top=True):
    h = page.rect.height
    r = pymupdf.Rect(0, 0, page.rect.width, h*frac) if top else pymupdf.Rect(0, h*(1-frac), page.rect.width, h)
    return page.get_text(clip=r).strip()

def check(path, name):
    d = pymupdf.open(path); n = d.page_count
    toc = [(l, t, p) for l, t, p in d.get_toc() if l == 1]
    bad_foot, bad_head, blanks = [], [], []
    for i in range(n):
        p = d[i]; pg = i+1
        ft = band(p, 0.10, top=False)
        m = re.search(r'(\d+)\s*/\s*(\d+)', ft)
        if m:
            if int(m.group(1)) != pg or int(m.group(2)) != n:
                bad_foot.append((pg, m.group(0)))
        else:
            bad_foot.append((pg, 'no-footer'))
        ht = re.sub(r'MK[A-Z0-9]+Z', ' ', band(p, 0.08, top=True)).strip()
        exp = [t for l, t, tp in toc if tp <= pg]
        if exp:
            want = exp[-1]
            key = [w for w in re.split(r'[\s:\u2014\-]+', want) if len(w) > 3]
            if key and not any(k in ht for k in key[-3:]):
                bad_head.append((pg, ht[:36], want[:36]))
        pix = p.get_pixmap(dpi=50)
        a = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width, pix.n)[:, :, :3]
        if (a.min(axis=2) < 235).mean()*100 < 1.0:
            blanks.append(pg)
    bad_toc = []
    for l, t, tp in toc:
        key = [w for w in re.split(r'[\s:\u2014\-]+', t) if len(w) > 3]
        if not key: continue
        found = None
        for i in range(n):
            tx = d[i].get_text()
            if key[-1] in tx and key[0] in tx:
                found = i+1; break
        if found and found != tp:
            bad_toc.append((t[:34], tp, found))
    print('=== %s: %d صفحة' % (name, n))
    print('  الهامش: %d عدم تطابق %s' % (len(bad_foot), bad_foot[:6]))
    print('  الترويسة: %d %s' % (len(bad_head), bad_head[:5]))
    print('  الفهرس: %d %s' % (len(bad_toc), bad_toc[:5]))
    print('  شبه فارغة: %s' % blanks)

for arg in sys.argv[1:]:
    check(arg, arg.split('/')[-1])
