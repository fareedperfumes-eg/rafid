import sys, pymupdf
from PIL import Image
pdf, out, dpi = sys.argv[1], sys.argv[2], int(sys.argv[3])
pages = [int(x) for x in sys.argv[4:]]
d = pymupdf.open(pdf)
imgs = []
for n in pages:
    pix = d[n-1].get_pixmap(dpi=dpi)
    imgs.append(Image.frombytes("RGB", [pix.width, pix.height], pix.samples))
w, h = imgs[0].size
sheet = Image.new("RGB", (len(imgs)*w + 8*(len(imgs)+1), h + 16), (225,225,228))
for k, im in enumerate(imgs):
    sheet.paste(im, (8 + k*(w+8), 8))
sheet.save(out)
print(out, sheet.size)
