import re, sys, pymupdf

pdf = sys.argv[1] if len(sys.argv) > 1 else 'vol1_bidi.pdf'
d = pymupdf.open(pdf)
hits = []
for i, p in enumerate(d, 1):
    for line in p.get_text().split("\n"):
        if re.search(r'\d[\d.,]*\s*/\s*\d[\d.,]*', line) and len(line.strip()) > 8:
            hits.append((i, line.strip()))
print('pages with a division line:', len({h[0] for h in hits}), 'lines:', len(hits))
seen = set()
for pg, ln in hits:
    if pg in seen:
        continue
    seen.add(pg)
    print('p%-4d %s' % (pg, ln[:110]))
