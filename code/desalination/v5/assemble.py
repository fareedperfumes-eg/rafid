# -*- coding: utf-8 -*-

# --- build guards -----------------------------------------------------------
import sys as _sys, os as _os
_OUT = '/downloads/v5/Volume5_Desalination_Encyclopedia_AR.pdf'
def _on_fail(t, e, tb):
    try:
        if _os.path.exists(_OUT):
            _os.replace(_OUT, _OUT + ".failed")
    except Exception:
        pass
    _sys.__excepthook__(t, e, tb)
_sys.excepthook = _on_fail

def guard_markers(doc):
    """A [[...]] marker that reaches the page means the source leaked into the
    book. Fail the build, name the marker, and let the failure hook move the
    stale PDF aside so nothing old can be handed over as new."""
    body = doc.split("</style>", 1)[-1]
    if "{" in body or "}" in body:
        i = min(body.find(c) for c in "{}" if c in body)
        raise RuntimeError("BUILD FAILED: raw brace in output body near: %s" % body[max(0, i - 100):i + 100].replace("\n", " "))
    bad = [m for m in ("[[", "]]") if m in doc]
    if bad:
        i = min(doc.find(b) for b in bad)
        ctx = doc[max(0, i - 120):i + 120].replace("\n", " ")
        raise RuntimeError("BUILD FAILED: unrendered marker %r in output HTML near: %s" % (bad[0], ctx))

import sys, subprocess, html, re, json, os
sys.path.insert(0,"/downloads/v5")
import build
from build import *
import fitz
from pypdf import PdfReader, PdfWriter

V3=["المجلد الرابع: التطبيقات الصناعية والمشروعات العملية والتأهيل المهني والقاموس الهندسي الشامل|9 chapters: thermal desalination in depth, brine management and environmental engineering, real industrial case studies, a complete 10,000 m3/d SWRO design project, innovations, professional development, interview preparation, master glossary, consolidated reference library"]
MASTER=[
("المجلد الأول: أساسيات علوم المياه والكيمياء وتكنولوجيات التحلية","مدخل إلى التحلية؛ أساسيات علوم المياه؛ كيمياء مياه البحر؛ معايير جودة المياه وتحليلها؛ أساسيات معالجة المياه؛ نظرة عامة على تكنولوجيات التحلية؛ الأسس العلمية للتناضح العكسي"),
("المجلد الثاني: هندسة التحلية بالتناضح العكسي وتصميم المحطات والمعدات والحسابات الهندسية","نظرة شاملة على عملية SWRO؛ هندسة مآخذ مياه البحر؛ هندسة المعالجة الأولية؛ منظومات الجرعات الكيميائية؛ هندسة الأغشية؛ تشكيلات نظام SWRO؛ المضخات عالية الضغط والهيدروليكا؛ أجهزة استرجاع الطاقة؛ هندسة المعالجة اللاحقة؛ المعدات الميكانيكية والكهربائية؛ منهجية التصميم الكاملة؛ برامج الهندسة وأدوات التصميم؛ الطاقة والاقتصاد (13 فصلًا)"),
("المجلد الثالث: تشغيل محطات التحلية والصيانة والتحكم والرسومات الهندسية","تشغيل المحطة؛ مراقبة أداء RO؛ تلوث الأغشية والترسبات؛ التنظيف الكيميائي CIP؛ حفظ الأغشية وفحصها بعد الاستخدام؛ استكشاف الأعطال؛ القياس والتحكم؛ مخططات PFD وP&ID؛ هندسة الصيانة؛ إدارة البيئة والصحة والسلامة (10 فصول)"),
("المجلد الرابع: التطبيقات الصناعية والمشروعات العملية والتأهيل المهني والقاموس الهندسي الشامل","التحلية الحرارية بالتفصيل؛ إدارة المحلول المركّز والهندسة البيئية؛ دراسات حالة صناعية؛ مشروع تصميم SWRO تعليمي كامل؛ أحدث الابتكارات والتقنيات المستقبلية؛ التطوير المهني للمهندس؛ الإعداد للمقابلات الفنية؛ المعجم العربي الإنجليزي الشامل؛ مكتبة المراجع الموحدة (9 فصول)"),
("المجلد الخامس: تشغيل وصيانة محطات التحلية واقتصادياتها","الأعطال الشائعة؛ الترسب والتلوث والتنبؤ المبكر؛ التنظيف الكيميائي؛ استهلاك الأغشية والعمر؛ استرجاع الطاقة؛ كفاءة الطاقة التشغيلية؛ التكلفة لكل متر مكعب؛ مقارنة التقنيات؛ حدود الأكواد؛ حالة الفن وفجوات البحث (10 فصول)"),
]
TITLE_AR="الموسوعة الهندسية الشاملة لتحلية مياه البحر ومحطات إنتاج مياه الشرب"
V1_AR="المجلد الخامس: تشغيل وصيانة محطات التحلية واقتصادياتها"
V1_EN="OPERATION, MAINTENANCE AND ECONOMICS OF DESALINATION PLANTS"

def front():
    legend="".join(f'<div class="box {k}"><div class="bh">{v[0]}</div><div class="bb"><p>{d}</p></div></div>' for k,v,d in [
      ("info",BOX["info"],"حقيقة أو مفهوم هندسي مهم."),("tip",BOX["tip"],"خبرة عملية من الموقع."),("eq",BOX["eq"],"معادلة أساسية."),
      ("ex",BOX["ex"],"حل مفصل بخطوات."),("warn",BOX["warn"],"أمان أو خطر على المعدات أو الأفراد."),("err",BOX["err"],"خطأ يقع فيه المبتدئون."),
      ("q",BOX["q"],"سؤال شائع في المقابلات."),("app",BOX["app"],"نشاط تطبيقي.")])
    master="".join(f'<div class="mrow"><div class="mt">{wrap_latin(html.escape(a))}</div><div class="md">{wrap_latin(html.escape(b))}</div></div>' for a,b in MASTER)
    return ('<section class="plainpage titlepg" style="text-align:center;padding-top:40mm">'
     f'<div style="font-family:Noto Kufi Arabic;font-size:15pt;color:#1D7A8C">{TITLE_AR}</div>'
     f'<h1 style="font-family:Noto Kufi Arabic;font-size:26pt;color:#0B3C5D;margin:18mm 0 6mm">{V1_AR}</h1>'
     f'<div dir="ltr" style="font-family:Noto Sans;font-size:13pt;color:#0B3C5D;letter-spacing:1px">{V1_EN}</div>'
     '<div style="margin-top:30mm;font-size:11pt">الطبعة الأولى · المجلد الخامس<br/>ديسمبر 2026</div></section>'
     '<section class="plainpage"><h1 class="fh">إخلاء مسؤولية وتنبيهات</h1>'
     '<p>هذا المجلد مرجع تعليمي. الأمثلة المحلولة وتقارير التحليل <b>تعليمية</b> بقيم افتراضية أو مبنية على نطاقات منشورة، ولا تصلح بديلًا عن تصميم هندسي لمشروع محدد أو عن ورقة بيانات المصنّع أو المواصفات القانونية المعمول بها. حدود المصنّع المذكورة خاصة بمنتج وإصدار محددين. الغلاف رسم توضيحي متجهي لا صورة فوتوغرافية. المصادر الخارجية مذكورة في نهاية كل فصل وفي قسم المراجع، وما لم يُتحقق منه مصرّح به في «ملاحظات الاكتمال».</p>'
     '<h1 class="fh">كيف تستخدم هذا الكتاب</h1><p>لكل فصل أهداف تعلم، وشرح، وأمثلة محلولة، ومربعات ملونة، وملخص، وأسئلة مراجعة، ومراجع. معنى المربعات:</p>'+'<div style="display:grid;grid-template-columns:1fr 1fr;gap:2mm 4mm">'+legend+'</div></section>'
     '<section class="plainpage"><h1 class="fh">فهرس الموسوعة الكاملة (أربعة مجلدات)</h1>'+master+'</section>')


def _docwide(t):
    """Isolation on the ASSEMBLED document, front matter included.

    Chapter bodies are isolated as they are built. The contents list, the table
    and figure lists, the audit page and every other generated block are built
    outside that path, so this pass runs over the finished document and covers
    all of them. SVG figures and already-isolated spans are protected: an SVG
    cannot hold a span, and re-wrapping a pair that is already isolated only
    nests it.
    """
    parts = re.split(r'(<svg.*?</svg>|<style.*?</style>|<span class="(?:nref|arith)" dir="ltr">.*?</span>)',
                     t, flags=re.S)
    return "".join(p if p.startswith(("<svg", "<style", '<span class="nref"', '<span class="arith"'))
                   else build.isolate_refs(p) for p in parts)

def assemble(page_map=None, out="/downloads/v5/vol5.html"):
    bk,parts,specials,toc=build_html()
    ctx={"nf":0,"nt":0,"ne":0,"ns":0}
    ORDER=["dec","sr","cm","aud","app","gloss","refs","bridge","colo"]
    PREF={"dec":"E","sr":"F","cm":"G","aud":"H","app":"P","gloss":"A","refs":"B","bridge":"C","colo":"D"}
    sp={}
    for k,(ar,en,lines) in specials.items():
        sp[k]=f'<section class="chapter special" id="{k}"><div class="chead"><h1>{ar}</h1><div class="cen" dir="ltr">{en}</div></div>'+bk.blocks(lines,PREF.get(k,"R"),dict(ctx))+'</section>'
    ch="".join(x[2] for x in parts)
    toc=list(bk.toc)
    dashes={v+"-" for v in PREF.values()}
    inv={v:k for k,v in PREF.items()}
    main=[t for t in toc if t[1][1:3] not in dashes]
    subs={k:[] for k in ORDER}
    for t in toc:
        if t[1][1:3] in dashes: subs[inv[t[1][1]]].append(t)
    toc=list(main)
    for k in ORDER:
        toc.append((1,k,specials[k][0])); toc.extend(subs[k])
    back=[]
    tochtml=toc_html(toc,page_map,[],back)
    cover=cover_svg("الخامس",5,["تشغيل وصيانة محطات التحلية","واقتصادياتها"],"OPERATION, MAINTENANCE AND ECONOMICS OF DESALINATION PLANTS","VOLUME 5")
    doc=(f'<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>{V1_AR}</title><style>{CSS}'
      '.fh{font-family:Noto Kufi Arabic;color:#0B3C5D;font-size:17pt}.mrow{margin:4mm 0;padding:3mm;border-right:3pt solid #1D7A8C;background:#F3F8FA}.mrow .mt{font-family:Noto Kufi Arabic;font-weight:700;color:#0B3C5D}.mrow .md{font-size:9pt;color:#44535C}.chapter{page-break-before:always}.plainpage{page-break-after:always}.arith{unicode-bidi:isolate;direction:ltr}.box{page-break-inside:avoid}.box.note{display:inline-block;width:100%}.tblwrap[id^="tab-sr"] table th:nth-child(2),.tblwrap[id^="tab-sr"] table td:nth-child(2){width:36%}.tblwrap[id^="tab-sr"] table td{vertical-align:top}'
      '</style></head><body>'
      f'<div class="cover">{cover}</div>'+front()+
      '<section class="plainpage"><h1 class="fh">المحتويات</h1>'+tochtml+'</section>'+ch+"".join(sp[k] for k in ORDER if k in sp)+'</body></html>')
    import sys as _s2
    if "/downloads/toolkit" not in _s2.path: _s2.path.insert(0,"/downloads/toolkit")
    import nums as _nums
    doc = doc.replace("</body></html>", _nums.page("/downloads/v5", 5, 1)[0] + "</body></html>")
    guard_markers(doc)
    import sys as _s5
    if "/downloads/toolkit" not in _s5.path: _s5.path.insert(0,"/downloads/toolkit")
    import refcheck as _rc
    open(out,"w",encoding="utf-8").write(_docwide(doc))
    _rc.check("/downloads/v5", 5, out)
    open(out,"w",encoding="utf-8").write(_docwide(doc))
    import sys as _s6
    if "/downloads/toolkit" not in _s6.path: _s6.path.insert(0, "/downloads/toolkit")
    import dropcheck as _dc
    _bad = _dc.compare("/downloads/v5", out, "v5", quiet=True)
    if _bad:
        raise RuntimeError("DROPCHECK FAILED: %d source blocks missing from the page: %s" % (len(_bad), _bad))
    subprocess.run(["google-chrome","--headless","--no-sandbox","--disable-gpu","--print-to-pdf=/downloads/v5/vol5.pdf","--no-pdf-header-footer","file://"+out],check=True,capture_output=True,timeout=300)
    return toc,back

toc,back=assemble()
d=fitz.open("/downloads/v5/vol5.pdf"); names=d.resolve_names()
pm={k:v["page"]+1 for k,v in names.items() if v}
print(len(d),"pages; dests",len(pm))
toc,back=assemble(pm)
d=fitz.open("/downloads/v5/vol5.pdf"); print(len(d),"pages final")
names=d.resolve_names(); pm2={k:v["page"]+1 for k,v in names.items() if v}
if pm2!=pm: assemble(pm2)
r=PdfReader("/downloads/v5/vol5.pdf"); w=PdfWriter(); w.append(r)
pm3=pm2
last=None
for lvl,hid,t in toc:
    if hid in pm3:
        par=last if lvl==2 else None
        it=w.add_outline_item(t,pm3[hid]-1,parent=par)
        if lvl==1:last=it
for hid,t in back:
    if hid in pm3: w.add_outline_item(t,pm3[hid]-1)
import sys as _s3
if "/downloads/toolkit" not in _s3.path: _s3.path.insert(0,"/downloads/toolkit")
import fingerprint as _fp
_sha,_n = _fp.digest()
print("sources fingerprint: %s over %d files" % (_sha, _n))
w.add_metadata({"/Title":V1_AR,"/Author":"Editorial team","/Lang":"ar", "/Keywords": "sources-sha1:%s" % _sha})
w.write("/downloads/v5/Volume5_Desalination_Encyclopedia_AR.pdf")
print("ok")
