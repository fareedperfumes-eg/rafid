# -*- coding: utf-8 -*-
import glob,re,os,html
d='/tmp/v4'
terms=[l.strip() for l in open(d+'/index_terms.txt',encoding='utf-8') if l.strip()]
chaps={}
for f in sorted(glob.glob(d+'/ch/ch*.txt')):
    n=int(os.path.basename(f)[2:4])
    chaps[n]=open(f,encoding='utf-8').read()
rows=[]
for t in terms:
    hits=[n for n in sorted(chaps) if t in chaps[n]]
    if hits:
        links=', '.join(f'<a href="#ch{n}">{n}</a>' for n in hits)
        rows.append(f'<li><b>{html.escape(t)}</b>: {links}</li>')
out=('<section class="frontpage"><div class="tt">فهرس الموضوعات</div>'
     '<p class="small">أرقام الفصول التي يُناقش فيها المصطلح. والفهرس إحالة موضوعية لا إحالة صفحة، لأن ترقيم الصفحات يتغير مع كل إصدار.</p>'
     '<ol class="toc idx">'+''.join(rows)+'</ol></section>')
open(d+'/index.html','w',encoding='utf-8').write(out)
print('index entries',len(rows),'chapters',len(chaps))
