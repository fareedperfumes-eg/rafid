import sys, re, pymupdf
pdf = sys.argv[1] if len(sys.argv)>1 else "v_raw2.pdf"
d = pymupdf.open(pdf)
for i in range(d.page_count):
    p = d[i]
    H = p.rect.height
    blocks = p.get_text("blocks")
    for b in blocks:
        txt = b[4].strip()
        if re.match(r"^(جدول|شكل)\s*\d+\.\d+", txt):
            if b[1] > 0.82*H:
                below = [x for x in blocks if x[1] > b[3]]
                print("p%d  y=%.2f  rows_below=%d  %s" % (i+1, b[1]/H, len(below), txt[:60]))
