# -*- coding: utf-8 -*-
"""يقارن أزواج «رقم-شرطة-رقم» في ترتيب الكتابة (المنطقي) بترتيب الوقوع على الصفحة (البصري)."""
import re, sys, collections, pymupdf

PAIR = re.compile(r'\d{1,3}\s*[-–—]\s*\d{1,3}')

def check(path):
    d = pymupdf.open(path)
    lines = pairs = bad = 0
    samples = []
    for pno in range(d.page_count):
        page = d[pno]
        buckets = collections.defaultdict(list)
        for w in page.get_text('words'):
            buckets[(w[5], w[6])].append(w)
        for ws in buckets.values():
            logical = sorted(ws, key=lambda w: w[7])
            visual = sorted(ws, key=lambda w: w[0])
            lt = ' '.join(w[4] for w in logical)
            vt = ' '.join(w[4] for w in visual)
            lp = PAIR.findall(lt)
            if not lp:
                continue
            lines += 1
            vp = PAIR.findall(vt)
            pairs += len(lp)
            if sorted(lp) != sorted(vp):
                # أي زوج اختفى أو ظهر مقلوبًا
                diff = [p for p in lp if p not in vp]
                for p in diff:
                    bad += 1
                    if len(samples) < 10:
                        samples.append((pno+1, p, vt[:80]))
    print('%s | أسطر فيها أزواج: %d | أزواج: %d | مقلوبة: %d' % (path.split('/')[-1], lines, pairs, bad))
    for s in samples:
        print('   p%-4d %-10s | %s' % s)
    return pairs, bad

if __name__ == '__main__':
    for a in sys.argv[1:]:
        check(a)
