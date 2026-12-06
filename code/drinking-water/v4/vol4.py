# -*- coding: utf-8 -*-
import glob, json, html, re, sys
from weasyprint import HTML
sys.path.insert(0,'/tmp/v4b')
from conv import *
ctx = Ctx(1)
chs=[]
files = sorted(glob.glob('/tmp/v4b/ch/ch*.txt'))
body=[]
for f in files:
    body.append(render(f, ctx))
src = json.load(open('/tmp/v4b/sources.json', encoding='utf-8'))
used = {}
for s in src: used.setdefault(s['type'],[]).append(s)
E = lambda x: inline(x)
H=[]
a=H.append
css=open('/tmp/v4b/style.css',encoding='utf-8').read()
a('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>'+css+'</style></head><body>')
a('''<section class="cover"><div class="cv-top">ENCYCLOPEDIA OF DRINKING-WATER TREATMENT</div><div class="cv-band"></div>
<div class="cv-vol">V1</div>
<h1>جودة المياه والمصادر<br>وأساسيات الصحة العامة</h1>
<p class="cv-sub">الموسوعة الهندسية الشاملة لمعالجة مياه الشرب ومحطات المياه<br>من جودة المياه الخام والمعايير الصحية إلى تصميم وتشغيل وصيانة محطات المعالجة والتطهير وشبكات التوزيع وسلامة المياه</p>
<div class="cv-box">المجلد الأول من سبعة · نسخة تعليمية · كل بيانات الأمثلة افتراضية ومُوسومة كذلك<br>مع سجل المصادر وتقرير التدقيق المستقل في آخر المجلد</div>
<div class="cv-foot">Volume 1 of 7 · Water Quality, Sources and Public-Health Fundamentals</div></section>''')
a('<section class="frontpage"><div class="tt">المحتويات</div><ol class="toc">')
for n,ar,en,secs in ctx.chs:
    a(f'<li class="c"><a href="#ch{n}">الفصل {n}: {E(ar)}</a></li>')
    for sn,t,sid in secs: a(f'<li class="s"><a href="#{sid}">{n}.{sn} {E(t)}</a></li>')
for sid,t in [('back-src','سجل المصادر'),('back-bib','الببليوغرافيا'),('back-gl','المسرد العربي-الإنجليزي'),('back-aud','تقرير التدقيق المستقل')]:
    a(f'<li class="c"><a href="#{sid}">{t}</a></li>')
a('</ol></section>')
a('<section class="frontpage"><div class="tt">قائمة الأشكال</div><ol class="toc">')
for fid,cap,n in ctx.figs: a(f'<li><a href="#f{fid}">الشكل {fid}: {E(cap)}</a></li>')
a('</ol><div class="tt" style="margin-top:8mm">قائمة الجداول</div><ol class="toc">')
for tid,cap,n in ctx.tabs: a(f'<li><a href="#t{tid}">جدول {tid[1:]}: {E(cap)}</a></li>')
a('</ol></section>')
a(open('/tmp/v4b/front.html',encoding='utf-8').read())
a('\n'.join(body))
# back: source register
ST={'v':('موثّق','st-v'),'p':('موثّق جزئيًا','st-p'),'u':('غير موثّق (يتطلب تحققًا)','st-u')}
a('<section class="frontpage" id="back-src"><div class="tt">سجل المصادر (Source Register)</div><p class="small">المعرّف يظهر بجوار الادعاء في النص بصيغة [V1-Sxxx]. حالة التحقق: <b>موثّق</b> = فُتحت صفحة الناشر أو الجهة الرسمية وتطابقت البيانات الببليوغرافية؛ <b>موثّق جزئيًا</b> = فُتح ملخص أو صفحة وسيطة وبعض البيانات لم تُلتقط؛ <b>غير موثّق (يتطلب تحققًا)</b> = لم يُفتح أصل رسمي. ومستوى القراءة يبيّن ما إذا كان النص الكامل قد قُرئ فعلاً أم لا.</p>')
for s in src:
    st=ST[s['status']]
    a('<div class="srccard"><div class="sc-h"><span class="sc-id" dir="ltr">'+s['id']+'</span><span class="sc-t">'+E(s['title'])+'</span><span class="sc-st '+st[1]+'">'+st[0]+'</span></div>'
      +'<div class="sc-m"><span class="sc-k">النوع:</span> '+E(s['type'])+' <span class="sc-sep">|</span> <span class="sc-k">المؤلف/الجهة:</span> '+E(s['authors'])+' <span class="sc-sep">|</span> <span class="sc-k">السنة:</span> '+E(str(s['year']))+' <span class="sc-sep">|</span> <span class="sc-k">الناشر/المجلة:</span> '+E(s['pub'])+'</div>'
      +'<div class="sc-u" dir="ltr">'+html.escape(s['url'])+'</div>'
      +'<div class="sc-m"><span class="sc-k">مستوى القراءة:</span> '+E(s['level'])+' <span class="sc-sep">|</span> <span class="sc-k">يُستخدم في:</span> '+E(s['used'])+'</div></div>')
a('</section>')
a('<section class="frontpage" id="back-bib"><div class="tt">الببليوغرافيا</div>')
groups=[('الكتب','كتاب'),('المعايير والأدلة والجهات الرسمية','معيار/دليل'),('الأوراق المحكّمة','ورقة'),('المصادر المصرية','مصري')]
for gt,ty in groups:
    items=[s for s in src if s['type']==ty]
    if not items: continue
    a(f'<h3>{gt}</h3><div class="bibwrap" dir="ltr"><ul>')
    for s in items:
        flag='' if s['status']=='v' else ' (يتطلب تحققًا)'
        a('<li class="bibitem"><div class="bibar" dir="rtl">'+E(f"{s['authors']} ({s['year']})")+flag+' <span class="src">'+s['id']+'</span></div>'
          +'<div class="bibtit" dir="ltr">'+E(f"{s['title']}. {s['pub']}.")+'</div>'
          +'<div class="biburl" dir="ltr">'+html.escape(s['url'])+'</div></li>')
    a('</ul></div>')
a('</section>')
a(open('/tmp/v4b/glossary.html',encoding='utf-8').read() if glob.glob('/tmp/v4b/glossary.html') else '')
a(open('/tmp/v4b/index.html',encoding='utf-8').read() if glob.glob('/tmp/v4b/index.html') else '')
a(open('/tmp/v4b/audit.html',encoding='utf-8').read() if glob.glob('/tmp/v4b/audit.html') else '')
a('</body></html>')
open('/tmp/v4b/v1.html','w',encoding='utf-8').write('\n'.join(H))
_doc=HTML('/tmp/v4b/v1.html').render()
import json as _json
_pm={}
for _i,_pg in enumerate(_doc.pages,1):
    for _a in _pg.anchors:
        if _a.startswith('ex-'): _pm[_a[3:]]=_i
_json.dump(_pm,open('/tmp/v4b/ex_pages.json','w'))
_doc.write_pdf('/tmp/v4b/v1.pdf')
print('chapters',len(ctx.chs),'figs',len(ctx.figs),'tabs',len(ctx.tabs),'eq',ctx.eq)
