import pymupdf, re
from PIL import Image, ImageDraw
AR = re.compile(r'[\u0600-\u06ff]')
OP = re.compile(r'[=×÷]')
import sys
d = pymupdf.open(sys.argv[1] if len(sys.argv)>1 else 'vol3_draft.pdf')
items = []
for i, p in enumerate(d, 1):
    for b in p.get_text('dict')['blocks']:
        if b['type'] != 0: continue
        for l in b['lines']:
            txt = ''.join(s['text'] for s in l['spans'])
            if AR.search(txt) and OP.search(txt) and re.search(r'\d', txt):
                items.append((i, pymupdf.Rect(l['bbox']), txt))
print('candidate lines', len(items))
per = 10
for k in range(0, len(items), per):
    chunk = items[k:k+per]
    ims = []
    for (pno, rect, txt) in chunk:
        p = d[pno-1]
        clip = pymupdf.Rect(0, rect.y0-2, p.rect.width, rect.y1+2)
        pix = p.get_pixmap(dpi=300, clip=clip)
        im = Image.frombytes('RGB', [pix.width, pix.height], pix.samples)
        lab = Image.new('RGB', (im.width, im.height+16), 'white')
        lab.paste(im, (0, 16))
        dr = ImageDraw.Draw(lab); dr.text((4, 2), 'p%d' % pno, fill='red')
        ims.append(lab)
    W = max(i.width for i in ims); H = sum(i.height for i in ims)
    out = Image.new('RGB', (W, H), 'white'); y = 0
    for i in ims: out.paste(i, (0, y)); y += i.height
    out.save('lines_%02d.png' % (k//per+1))
print('images', (len(items)+per-1)//per)
for it in items: print(it[0], it[2][:60])
