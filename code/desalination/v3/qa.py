import fitz, sys
from PIL import Image
doc = fitz.open("/downloads/v3/Volume3_Desalination_Encyclopedia_AR.pdf")
print("pages", len(doc))
orph=[]
for i,p in enumerate(doc):
    H=p.rect.height
    blocks=[b for b in p.get_text("blocks") if b[4].strip()]
    if not blocks: orph.append((i+1,0)); continue
    bot=max(b[3] for b in blocks)
    if bot < H*0.55: orph.append((i+1, round(bot/H*100)))
print("orphan-ish pages:", orph)
def sheet(pages, out, dpi=80, cols=4):
    imgs=[]
    for n in pages:
        pix=doc[n-1].get_pixmap(dpi=dpi); imgs.append(Image.frombytes("RGB",[pix.width,pix.height],pix.samples))
    w,h=imgs[0].size; rows=(len(imgs)+cols-1)//cols
    sh=Image.new("RGB",(cols*w, rows*h),"white")
    for k,im in enumerate(imgs): sh.paste(im,((k%cols)*w,(k//cols)*h))
    sh.save(out); print(out, sh.size)
sheet(list(range(1,17)),"/downloads/v3/qa/s1.png")
sheet(list(range(17,33)),"/downloads/v3/qa/s2.png")
sheet(list(range(33,49)),"/downloads/v3/qa/s3.png")
sheet(list(range(49,65)),"/downloads/v3/qa/s4.png")
sheet(list(range(65,81)),"/downloads/v3/qa/s5.png")
