# -*- coding: utf-8 -*-
import sys, subprocess, html
sys.path.insert(0,"/downloads/v4")
from cover import cover_svg
import pymupdf

VOLS=[
 ("/downloads/v1/Volume1_Desalination_Encyclopedia_AR.pdf","المجلد الأول: أساسيات علوم المياه والكيمياء وتكنولوجيات التحلية","FUNDAMENTALS OF WATER SCIENCE, CHEMISTRY AND DESALINATION TECHNOLOGIES"),
 ("/downloads/v2/Volume2_Desalination_Encyclopedia_AR.pdf","المجلد الثاني: هندسة التحلية بالتناضح العكسي وتصميم المحطات والمعدات والحسابات الهندسية","REVERSE OSMOSIS ENGINEERING, PLANT DESIGN, EQUIPMENT AND CALCULATIONS"),
 ("/downloads/v3/Volume3_Desalination_Encyclopedia_AR.pdf","المجلد الثالث: تشغيل محطات التحلية والصيانة والتحكم والرسومات الهندسية","PLANT OPERATION, MAINTENANCE, CONTROL AND ENGINEERING DRAWINGS"),
 ("/downloads/v4/Volume4_Desalination_Encyclopedia_AR.pdf","المجلد الرابع: التطبيقات الصناعية والمشروعات العملية والتأهيل المهني والقاموس الهندسي الشامل","INDUSTRIAL APPLICATIONS, REAL PROJECTS, PROFESSIONAL DEVELOPMENT AND MASTER GLOSSARY"),
 ("/downloads/v5/Volume5_Desalination_Encyclopedia_AR.pdf","المجلد الخامس: تشغيل وصيانة محطات التحلية واقتصادياتها","OPERATION, MAINTENANCE AND ECONOMICS OF DESALINATION PLANTS"),
]
lens=[len(pymupdf.open(p)) for p,_,_ in VOLS]
cover=cover_svg("الكامل",5,["المجلدات الخمسة في ملف واحد","الأساسيات · الهندسة · التشغيل · التطبيقات · الاقتصاديات"],"FIVE VOLUMES IN ONE FILE","MASTER EDITION")

def calc(front):
    st=[]; n=front
    for L in lens:
        st.append(n+1); n+=L
    return st,n

def rowsfor(starts):
    return "".join(
      '<div class="mrow"><div class="mt">%s</div><div class="md" dir="ltr">%s</div>'
      '<div class="mp">يبدأ في الصفحة <b>%d</b> · %d صفحة</div></div>'%(html.escape(t),html.escape(e),s,L)
      for (p,t,e),s,L in zip(VOLS,starts,lens))

def render(starts,total,front):
    rows=rowsfor(starts)
    css=('@page { size: A4; margin: 22mm 19mm 22mm 19mm; }'
    '@page cover { size: A4; margin: 0; }'
    'html,body { margin:0; padding:0; }'
    'body { font-family: "Noto Naskh Arabic","Noto Sans Arabic",serif; color:#22313A; }'
    '.cover { page: cover; width:210mm; height:294mm; overflow:hidden; page-break-after: always; }'
    'h1 { font-family:"Noto Kufi Arabic",sans-serif; color:#0B3C5D; font-size:20pt; border-bottom:2pt solid #1D7A8C; padding-bottom:3mm; }'
    '.mrow { margin:6mm 0; padding:4mm; border-right:3pt solid #1D7A8C; background:#F3F8FA; }'
    '.mrow .mt { font-family:"Noto Kufi Arabic",sans-serif; font-weight:700; color:#0B3C5D; font-size:11pt; }'
    '.mrow .md { font-size:8.5pt; color:#44535C; margin:2mm 0; }'
    '.mrow .mp { font-size:9pt; color:#1D7A8C; }'
    'p { font-size:10.5pt; line-height:1.85; text-align:justify; }')
    intro='<p>هذا الملف يجمع المجلدات الأربعة في تسلسل واحد. أسفل كل صفحة رقمان: في الركن رقم الماستر، وهو موضع الصفحة داخل هذا الملف الموحد، وفي الوسط رقم المجلد، وهو ترقيم الصفحة داخل مجلدها. وأرقام هذا الجدول هي أرقام الماستر، ويطابقها شريط الإشارات المرجعية.</p>'
    foot='<p style="margin-top:8mm;font-size:9.5pt;color:#44535C">إجمالي صفحات هذا الملف: <b>'+str(total)+'</b> صفحة، منها '+str(front)+' صفحات غلاف ومحتويات. كل مجلد يحتفظ بفهرسه الداخلي ومراجعه وملاحظاته الخاصة.</p>'
    doc='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>'+css+'</style></head><body>'
    doc+='<div class="cover">'+cover+'</div>'
    doc+='<div><h1>المحتويات الموحدة</h1>'+intro+rows+foot+'</div></body></html>'
    open("/downloads/master/front.html","w",encoding="utf-8").write(doc)
    subprocess.run(["google-chrome","--headless","--no-sandbox","--disable-gpu","--print-to-pdf=/downloads/master/front.pdf","--no-pdf-header-footer","file:///downloads/master/front.html"],check=True,capture_output=True,timeout=300)
    d=pymupdf.open("/downloads/master/front.pdf")
    return [i for i,p in enumerate(d) if p.get_text().strip() or p.get_images()]

FRONT=2
starts,total=calc(FRONT)
keep=[]
for _ in range(3):
    keep=render(starts,total,FRONT)
    if len(keep)==FRONT: break
    FRONT=len(keep); starts,total=calc(FRONT)
print("front kept",keep,"starts",starts,"total",total)

front_doc=pymupdf.open("/downloads/master/front.pdf")
out=pymupdf.open()
for i in keep: out.insert_pdf(front_doc, from_page=i, to_page=i)
toc=[(1,"الغلاف",1),(1,"المحتويات الموحدة",2)]
for (path,ar,en),s in zip(VOLS,starts):
    src=pymupdf.open(path); base=s-1
    out.insert_pdf(src)
    toc.append((1,ar,s))
    for lvl,t,pg in src.get_toc():
        if lvl<=2: toc.append((lvl+1,t,pg+base))
out.set_toc(toc)
# master-level page number in the corner, volume number stays in the footer
ORD=["الأول","الثاني","الثالث","الرابع","الخامس"]
front_n=len(keep)
for idx in range(front_n,len(out)):
    pno=idx+1
    vi=0
    for i,s0 in enumerate(starts):
        if pno>=s0: vi=i
    volpage=pno-starts[vi]+1
    label="الماستر %d · المجلد %s %d"%(pno,ORD[vi],volpage)
    try:
        out[idx].insert_htmlbox(pymupdf.Rect(320,790,579,832),
            '<div style="font-family:sans-serif;font-size:7.5pt;color:#8A9AA3;text-align:right">%s</div>'%label)
    except Exception as e:
        print("stamp failed on page",pno,e)
out.set_metadata({"title":"الموسوعة الهندسية الشاملة لتحلية مياه البحر ومحطات إنتاج مياه الشرب - المجلدات الأربعة","author":"Editorial team","subject":"Desalination encyclopedia, four volumes, Arabic"})
import sys as _s4
if "/downloads/toolkit" not in _s4.path: _s4.path.insert(0,"/downloads/toolkit")
import fingerprint as _fp
_sha,_n = _fp.digest()
out.set_metadata({"keywords": "sources-sha1:%s" % _sha})
print("sources fingerprint: %s over %d files" % (_sha, _n))
out.save("/downloads/master/Desalination_Encyclopedia_5Volumes_AR.pdf", garbage=4, deflate=True, clean=True)
print("pages",len(out),"toc",len(toc))
