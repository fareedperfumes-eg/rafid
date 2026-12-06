# -*- coding: utf-8 -*-
import re, sys, collections
import pymupdf
import numpy as np

def foot(page, total):
    h = page.rect.height
    txt = page.get_text(clip=pymupdf.Rect(0, h-42, page.rect.width, h))
    ms = re.findall(r'(\d+)\s*/\s*(\d+)', txt)
    ok = any(int(a) == page.number+1 and int(b) == total for a, b in ms)
    return ok, ms

def head(page):
    txt = page.get_text(clip=pymupdf.Rect(0, 0, page.rect.width, 40))
    return re.sub(r'MK[A-Z0-9]+Z', ' ', txt).strip().replace('\n', ' ')

def ink(page):
    pix = page.get_pixmap(dpi=50)
    a = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width, pix.n)[:, :, :3]
    return (a.min(axis=2) < 235).mean()*100

UNABLE = []


def check(path):
    d = pymupdf.open(path); n = d.page_count
    toc = [(t, p) for l, t, p in d.get_toc() if l == 1]
    print('=== %s | %d صفحة | %d قسمًا في الفهرس' % (path.split('/')[-1], n, len(toc)))
    # 1) الهامش
    bad = [(i+1, ms) for i in range(n) for ok, ms in [foot(d[i], n)] if not ok]
    print('  هامش: %d صفحة بلا تطابق %s' % (len(bad), bad[:8]))
    # 2) الترويسة داخل كل قسم
    starts = [p for t, p in toc]
    bounds = [(toc[k][0], starts[k], (starts[k+1]-1 if k+1 < len(toc) else n)) for k in range(len(toc))]
    mism = []
    for title, a, b in bounds:
        hs = collections.Counter(head(d[i-1]) for i in range(a, b+1) if head(d[i-1]))
        if not hs:
            continue
        top, cnt = hs.most_common(1)[0]
        for i in range(a, b+1):
            hh = head(d[i-1])
            if hh and hh != top:
                mism.append((i, hh[:34], top[:34]))
    print('  ترويسة: %d صفحة تخالف ترويسة قسمها %s' % (len(mism), mism[:8]))
    # 3) أرقام الفهرس ضد الصفحات — عبر الفاحص الموحّد
    try:
        import toc_verify
        bad, checked = toc_verify.check(path)
    except Exception as e:
        UNABLE.append('فهرس: %s' % e)
        print('  فهرس: تعذّر الفحص (%s) — تُعدّ فحصًا لم يُنجز' % e)
    # 4) الصفحات شبه الفارغة
    light = [(i+1, round(ink(d[i]), 2)) for i in range(n) if ink(d[i]) < 1.5]
    print('  شبه فارغة: %s' % light)
    print('  آخر 10 صفحات:')
    for i in range(max(1, n-9), n+1):
        p = d[i-1]; ok, ms = foot(p, n)
        print('    p%-4d ok=%-5s %-12s | %s' % (i, ok, ms, head(p)[:44]))

for a in sys.argv[1:]:
    check(a)

if UNABLE:
    print('فحوص تعذّرت: %d — %s' % (len(UNABLE), '; '.join(UNABLE)))
    raise SystemExit(1)
