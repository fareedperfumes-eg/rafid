import sys, pymupdf
from PIL import Image
pdf, out, dpi = sys.argv[1], sys.argv[2], int(sys.argv[3])
pages=[int(x) for x in sys.argv[4].split(',')]
d=pymupdf.open(pdf); imgs=[]
for n in pages:
    pix=d[n-1].get_pixmap(dpi=dpi)
    imgs.append(Image.frombytes("RGB",[pix.width,pix.height],pix.samples))
cols=3; w,h=imgs[0].size; rows=(len(imgs)+cols-1)//cols
sheet=Image.new("RGB",(cols*w+(cols+1)*8, rows*h+(rows+1)*8),(225,225,228))
for k,im in enumerate(imgs):
    r,c=divmod(k,cols); sheet.paste(im,(8+c*(w+8),8+r*(h+8)))
sheet.save(out); print(out, sheet.size)
