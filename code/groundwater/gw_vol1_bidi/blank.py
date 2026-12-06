import pymupdf
import sys
d = pymupdf.open(sys.argv[1] if len(sys.argv)>1 else 'vol3_draft.pdf')
rows=[]
for i,p in enumerate(d,1):
    pix = p.get_pixmap(dpi=60)
    import numpy as np
    a = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width, pix.n)[:,:,:3]
    ink = (a.min(axis=2) < 235).mean()*100
    # count text lines
    nl = len([l for b in p.get_text('dict')['blocks'] if b['type']==0 for l in b['lines']])
    rows.append((i, ink, nl))
for i,ink,nl in rows:
    if ink < 12 or nl < 12:
        print("p%-4d ink %5.1f%%  lines %d" % (i, ink, nl))
