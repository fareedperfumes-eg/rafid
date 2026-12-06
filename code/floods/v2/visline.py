# -*- coding: utf-8 -*-
import sys, pymupdf
pdf = sys.argv[1]; pno = int(sys.argv[2]); tok = sys.argv[3] if len(sys.argv) > 3 else None
d = pymupdf.open(pdf); pg = d[pno-1]
for b in pg.get_text("rawdict")["blocks"]:
    if b.get("type") != 0: continue
    for l in b["lines"]:
        chars = []
        for s in l["spans"]:
            for c in s["chars"]:
                chars.append((round(c["bbox"][0], 2), c["c"]))
        chars.sort(key=lambda t: t[0])
        vis = "".join(c for _, c in chars)
        if tok and tok not in vis: continue
        print("p%d  %s" % (pno, vis))
