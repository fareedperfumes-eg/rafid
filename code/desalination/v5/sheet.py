import sys,subprocess
from PIL import Image
names=sys.argv[1:]
h='<html><body style="margin:0;background:#fff;width:800px">'
for n in names:
    h+=f'<div style="width:780px;border-bottom:1px solid #ccc">'+open(f'figs/{n}.svg').read()+'</div>'
open('sheet.html','w').write(h+'</body></html>')
subprocess.run(['google-chrome','--headless','--no-sandbox','--disable-gpu','--hide-scrollbars','--window-size=800,%d'%(len(names)*400),'--screenshot=/tmp/sheet.png','file:///downloads/v3/sheet.html'],capture_output=True)
im=Image.open('/tmp/sheet.png'); im.save('/downloads/v3/sheetA.png'); print(im.size)
