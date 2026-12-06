import sys, pymupdf
from PIL import Image
pdf, a, b, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
d = pymupdf.open(pdf)
imgs=[]
for i in range(a-1,b):
    pix = d[i].get_pixmap(dpi=80)
    imgs.append(Image.frombytes("RGB",[pix.width,pix.height],pix.samples))
cols=3
w,h=imgs[0].size
rows=(len(imgs)+cols-1)//cols
sheet=Image.new("RGB",(cols*w+ (cols+1)*8, rows*h + (rows+1)*8),(225,225,228))
for k,im in enumerate(imgs):
    r,c=divmod(k,cols)
    sheet.paste(im,(8+c*(w+8), 8+r*(h+8)))
sheet.save(out)
print(out, sheet.size, len(imgs))
