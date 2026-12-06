import re, subprocess, os, sys
from PIL import Image, ImageDraw
pdf=sys.argv[1]; out=sys.argv[2]
xml=subprocess.run(['pdftotext','-bbox-layout',pdf,'-'],capture_output=True,text=True).stdout
pages=re.findall(r'<page width="([\d.]+)" height="([\d.]+)">(.*?)</page>',xml,re.S)
AR=re.compile(r'[\u0600-\u06FF]')
def has_math(t):
    return ('=' in t or '×' in t) and re.search(r'\d',t)
hits=[]
for i,(w,h,body) in enumerate(pages,1):
    for m in re.finditer(r'<line xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</line>',body,re.S):
        words=re.findall(r'<word[^>]*>([^<]*)</word>',m.group(5))
        t=' '.join(words)
        if AR.search(t) and has_math(t):
            hits.append((i,float(m.group(1)),float(m.group(2)),float(m.group(3)),float(m.group(4)),t))
print("mixed lines:",len(hits))
os.makedirs(out,exist_ok=True)
bypage={}
for i,x0,y0,x1,y1,t in hits: bypage.setdefault(i,[]).append((x0,y0,x1,y1,t))
crops=[]
for i in sorted(bypage):
    png=f"{out}/p{i:02d}"
    subprocess.run(['pdftoppm','-f',str(i),'-l',str(i),'-r','300','-png','-singlefile',pdf,png],check=True)
    im=Image.open(png+".png")
    for k,(x0,y0,x1,y1,t) in enumerate(bypage[i]):
        pad=6
        box=(max(0,int(x0*300/72)-pad),max(0,int(y0*300/72)-pad),min(im.width,int(x1*300/72)+pad),min(im.height,int(y1*300/72)+pad))
        crops.append((f"p{i}-{k+1}",im.crop(box)))
# contact sheets: 8 per sheet, stacked vertically, scaled to width 1500
per=8
for s in range(0,len(crops),per):
    chunk=crops[s:s+per]
    W=1500
    ims=[]
    for name,c in chunk:
        sc=W/c.width
        ims.append((name,c.resize((W,int(c.height*sc)))))
    H=sum(c.height+26 for _,c in ims)
    sheet=Image.new("RGB",(W,H),"white"); d=ImageDraw.Draw(sheet); y=0
    for name,c in ims:
        d.text((4,y+6),name,fill="red"); sheet.paste(c,(0,y+24)); y+=c.height+26
    sheet.save(f"{out}/sheet{s//per+1}.png")
print("sheets:",(len(crops)+per-1)//per)
