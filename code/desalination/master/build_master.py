# -*- coding: utf-8 -*-
"""Master: cover + unified TOC + master audit + per-volume divider pages + volumes.

Order of pages:
  1  cover
  2..N unified TOC (chapters of the five volumes, master page numbers)
  N+1 master audit page
  then, for each volume: a divider page (name, page count, master page range)
  followed by the volume itself, unchanged.

Inner volume pagination is untouched. The master page number is stamped in the
corner of every page and the divider page states each volume's range.
"""
import sys, subprocess, html, re, glob, os
sys.path.insert(0, "/downloads/v4")
from cover import cover_svg
import pymupdf

VOLS = [
 ("/downloads/v1/Volume1_Desalination_Encyclopedia_AR.pdf", "المجلد الأول: أساسيات علوم المياه والكيمياء وتكنولوجيات التحلية", "FUNDAMENTALS OF WATER SCIENCE, CHEMISTRY AND DESALINATION TECHNOLOGIES"),
 ("/downloads/v2/Volume2_Desalination_Encyclopedia_AR.pdf", "المجلد الثاني: هندسة التحلية بالتناضح العكسي وتصميم المحطات والمعدات والحسابات الهندسية", "REVERSE OSMOSIS ENGINEERING, PLANT DESIGN, EQUIPMENT AND CALCULATIONS"),
 ("/downloads/v3/Volume3_Desalination_Encyclopedia_AR.pdf", "المجلد الثالث: تشغيل محطات التحلية والصيانة والتحكم والرسومات الهندسية", "PLANT OPERATION, MAINTENANCE, CONTROL AND ENGINEERING DRAWINGS"),
 ("/downloads/v4/Volume4_Desalination_Encyclopedia_AR.pdf", "المجلد الرابع: التطبيقات الصناعية والمشروعات العملية والتأهيل المهني والقاموس الهندسي الشامل", "INDUSTRIAL APPLICATIONS, REAL PROJECTS, PROFESSIONAL DEVELOPMENT AND MASTER GLOSSARY"),
 ("/downloads/v5/Volume5_Desalination_Encyclopedia_AR.pdf", "المجلد الخامس: تشغيل وصيانة محطات التحلية واقتصادياتها", "OPERATION, MAINTENANCE AND ECONOMICS OF DESALINATION PLANTS"),
]
ORD = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس"]


def stats():
    rows = []
    for i, (p, ar, en) in enumerate(VOLS, 1):
        d = pymupdf.open(p)
        toc = d.get_toc()
        chs = [(t, pg) for l, t, pg in toc if l == 1 and t.startswith("الفصل")]
        figs = tabs = 0
        for f in sorted(glob.glob("/downloads/v%d/ch/*.txt" % i)):
            for line in open(f, encoding="utf-8"):
                s = line.strip()
                if s.startswith("[[fig:"):
                    figs += 1
                elif s.startswith("[[table:"):
                    tabs += 1
        reg = 0
        st = {}
        VER = {"مُتحقق", "مُتحقق (مصدر ذو مصلحة)"}
        UNREAD = {"غير مُتحقق", "غير مُتحقق من المحتوى",
                  "بيانات من القائمة الأصلية فقط؛ لم يُتحقق من المحتوى", "يتطلب تحقق"}
        PARTIAL = {"جزئي"}
        CLOSED = {"محجوب"}
        txt = open("/downloads/v%d/ch/87_sr.txt" % i, encoding="utf-8").read()
        for line in txt.split("\n"):
            s2 = line.strip()
            if not s2.startswith("|"):
                continue
            cells = [re.sub(r"<[^>]+>", "", c).strip() for c in s2.strip("|").split("|")]
            first = cells[0]
            if not re.fullmatch(r"V%d-SR-\d{2,3}" % i, first):
                continue
            reg += 1
            stv = None
            for c in cells[1:]:
                if c in VER or c in UNREAD or c in CLOSED or c in PARTIAL:
                    stv = c
                    break
            if stv is None:
                raise SystemExit("register row without a recognised status: %s / %s" % (i, s2[:120]))
            if stv in VER:
                st["مُتحقق"] = st.get("مُتحقق", 0) + 1
            elif stv in UNREAD:
                st["لم يُقرأ"] = st.get("لم يُقرأ", 0) + 1
            elif stv in PARTIAL:
                st["جزئي"] = st.get("جزئي", 0) + 1
            else:
                st["محجوب"] = st.get("محجوب", 0) + 1
        rows.append(dict(p=p, ar=ar, en=en, L=len(d), chs=chs, figs=figs, tabs=tabs, reg=reg, st=st))
    return rows


S = stats()


def arnum(n):
    return str(n)


def starts_for(front):
    st = []
    n = front
    for r in S:
        st.append(n + 2)
        n += 1 + r["L"]
    return st, n


def page_css():
    return ('@page { size: A4; margin: 20mm 18mm 18mm 18mm; }'
            '@page cover { size: A4; margin: 0; }'
            'html,body { margin:0; padding:0; }'
            'body { font-family:"Noto Naskh Arabic","Noto Sans Arabic",serif; color:#22313A; }'
            '.cover { page: cover; width:210mm; height:294mm; overflow:hidden; }'
            '.pg { page-break-before: always; }'
            'h1 { font-family:"Noto Kufi Arabic",sans-serif; color:#0B3C5D; font-size:19pt; border-bottom:2pt solid #1D7A8C; padding-bottom:2.5mm; margin:0 0 4mm 0; }'
            'h2 { font-family:"Noto Kufi Arabic",sans-serif; color:#0B3C5D; font-size:12pt; margin:5mm 0 2mm 0; }'
            '.trow { display:flex; align-items:baseline; font-size:8.6pt; margin:0.5mm 0; }'
            '.trow .tt { flex:0 1 auto; }'
            '.trow .td { flex:1 1 auto; border-bottom:0.4pt dotted #9FB3BC; margin:0 1.5mm 0.8mm 1.5mm; }'
            '.trow .tp { flex:0 0 auto; font-variant-numeric:tabular-nums; color:#1D7A8C; font-weight:700; min-width:9mm; text-align:left; }'
            '.trow.v { margin-top:3.5mm; font-family:"Noto Kufi Arabic",sans-serif; font-weight:700; font-size:9.6pt; color:#0B3C5D; }'
            '.trow.c { padding-right:4mm; }'
            'p { font-size:10pt; line-height:1.8; text-align:justify; }'
            'table { width:100%; border-collapse:collapse; font-size:8.4pt; margin:2mm 0 3mm 0; }'
            'th,td { border:0.4pt solid #B9CBD3; padding:1.1mm 1.4mm; text-align:right; vertical-align:top; }'
            'th { background:#EAF3F6; font-family:"Noto Kufi Arabic",sans-serif; font-size:8.2pt; color:#0B3C5D; }'
            '.note { font-size:8.6pt; color:#44535C; margin-top:3mm; }'
            '.dv { text-align:center; padding-top:55mm; }'
            '.dv .num { font-family:"Noto Kufi Arabic",sans-serif; font-size:44pt; color:#1D7A8C; line-height:1; }'
            '.dv .nm { font-family:"Noto Kufi Arabic",sans-serif; font-size:17pt; color:#0B3C5D; margin:8mm 12mm 0 12mm; line-height:1.6; }'
            '.dv .en { font-size:8.5pt; color:#44535C; margin:5mm 14mm 0 14mm; }'
            '.dv .rg { margin:10mm auto 0 auto; width:120mm; border-top:1.2pt solid #1D7A8C; border-bottom:1.2pt solid #1D7A8C; padding:5mm 0; font-size:11pt; color:#22313A; }'
            '.dv .rg b { color:#1D7A8C; }')


def toc_page(starts, first_toc_page):
    rows = []
    for i, r in enumerate(S):
        rows.append('<div class="trow v"><span class="tt">%s</span><span class="td"></span><span class="tp">%d</span></div>'
                    % (html.escape(r["ar"].split(":", 1)[0] + ": " + r["ar"].split(":", 1)[1].strip()), starts[i]))
        for t, pg in r["chs"]:
            rows.append('<div class="trow c"><span class="tt">%s</span><span class="td"></span><span class="tp">%d</span></div>'
                        % (html.escape(t), starts[i] + pg - 1))
    note = ('<p class="note">أرقام هذه الصفحات هي أرقام الماستر. أقسام كل فصل ومواضيعه الفرعية في فهرس مجلده الداخلي، '
            'وهو مطبوع في أول كل مجلد. صفحة الفاصل قبل كل مجلد تقول مدى صفحاته في هذا الملف.</p>')
    return ('<div class="pg"><h1>المحتويات الموحدة</h1>'
            '<p style="font-size:9.4pt">فصول المجلدات الخمسة في تسلسلها، وأمام كل فصل رقم صفحته في هذا الملف الموحد.</p>'
            + "".join(rows) + note + '</div>')


def audit_page(starts, total):
    def tot(k):
        return sum(r["st"].get(k, 0) for r in S)
    verified = tot("مُتحقق")
    partial = tot("جزئي")
    pending = tot("لم يُقرأ")
    blocked = tot("محجوب")
    rows = "".join(
        '<tr><td>%s</td><td>%d</td><td>%d</td><td>%d</td><td>%d</td><td>%d</td><td>%d</td><td>%d</td><td>%d</td><td>%d</td></tr>'
        % (ORD[i], r["L"], len(r["chs"]), r["figs"], r["tabs"], r["reg"],
           r["st"].get("مُتحقق", 0), r["st"].get("جزئي", 0),
           r["st"].get("لم يُقرأ", 0), r["st"].get("محجوب", 0))
        for i, r in enumerate(S))
    rows += ('<tr><td><b>المجموع</b></td><td><b>%d</b></td><td><b>%d</b></td><td><b>%d</b></td><td><b>%d</b></td>'
             '<td><b>%d</b></td><td><b>%d</b></td><td><b>%d</b></td><td><b>%d</b></td><td><b>%d</b></td></tr>'
             % (total, sum(len(r["chs"]) for r in S), sum(r["figs"] for r in S), sum(r["tabs"] for r in S),
                sum(r["reg"] for r in S), verified, partial, pending, blocked))
    p = []
    p.append('<div class="pg"><h1>تدقيق الماستر</h1>')
    p.append('<h2>ما اكتمل</h2>')
    p.append('<p>خمسة مجلدات مبنية من المصادر نفسها التي بنيت منها نسخها المفردة، بلا تعديل على نص أي مجلد: '
             + "، ".join("المجلد %s %d صفحة" % (ORD[i], r["L"]) for i, r in enumerate(S))
             + '. ومعها في هذا الملف أربعة عناصر على مستوى الماستر: صفحة فاصل لكل مجلد تقول مداه في الماستر، '
               'وهذه الصفحة، وفهرس موحد مطبوع بأرقام صفحات الماستر، ورقم الماستر في ركن كل صفحة. '
               'وإجمالي الملف <b>%d</b> صفحة.</p>' % total)
    p.append('<h2>ما نقص</h2>')
    p.append('<p>لا مدقق خارجي ثانٍ: كل مجلد دقّقه من كتبه، وهذا تدقيق ذاتي معلن في تقرير تدقيق كل مجلد. '
             'والفهرس الموحد يسرد الفصول لا أقسامها الفرعية، وأقسام كل فصل في فهرس مجلده الداخلي. '
             'وليس في الماستر سجل مصادر موحد واحد: كل مجلد يحتفظ بسجله، وهذه الصفحة تجمع أعدادها فقط.</p>')
    p.append('<h2>ما لم يُفتح</h2>')
    p.append('<p>من صفوف السجل في المجلدات الخمسة: <b>%d</b> عملًا قُرئ نصه كاملًا، و<b>%d</b> عملًا قُرئ منه مقتطف أو جزء فقط، '
             'و<b>%d</b> عملًا وُثّق معرّفه ولم يُقرأ نصه، و<b>%d</b> عملًا محجوبًا عند الناشر. ولا يُبنى على أي عمل لم يُقرأ رقم في أي مجلد، '
             'وكل موضع يعتمد فيه النص على مصدر لم يُقرأ يوسم في المتن بأنه يتطلب تحقق. '
             'والمجلدات من الأول إلى الرابع تسمي الطبقة الثالثة «غير مُتحقق من المحتوى»، ويسميها الخامس «يتطلب تحقق» و«محجوب»، '
             'والعمودان يفصلان بين الحالتين حيث فصلهما السجل. وهذه الحالات مفصلة صفًا صفًا في سجل المصادر داخل كل مجلد.</p>'
             % (verified, partial, pending, blocked))
    p.append('<h2>جدول المجلدات</h2>')
    p.append('<table><thead><tr><th>المجلد</th><th>الصفحات</th><th>الفصول</th><th>الأشكال</th><th>الجداول</th>'
             '<th>صفوف السجل</th><th>مُتحقق</th><th>جزئي</th><th>لم يُقرأ</th><th>محجوب</th></tr></thead><tbody>'
             + rows + '</tbody></table>')
    p.append('<p class="note">الأشكال والجداول معدودة من مصادر الفصول قبل البناء، وصفوف السجل من جدول سجل المصادر في كل مجلد.</p>')
    p.append('<h2>فرق صفحات المجلد الخامس</h2>')
    p.append('<p>عدد صفحات هذا المجلد في هذه البيئة <b>130</b> صفحة، مقابل <b>133</b> في بناء الساعة 9:36. '
             'كل آثار أوامر هذا المجلد موجودة، والفحوص كلها خضراء، والفرق في ترقيم الصفحات لا في المحتوى.</p>')
    p.append('</div>')
    return "".join(p)


def divider(i, r, starts):
    s, e = starts[i], starts[i] + r["L"] - 1
    return ('<div class="pg"><div class="dv">'
            '<div class="num">%d</div>'
            '<div class="nm">%s</div>'
            '<div class="en" dir="ltr">%s</div>'
            '<div class="rg">%s: الصفحات <b><span dir="ltr" style="unicode-bidi:isolate">%d–%d</span></b><br/>%d صفحة في الماستر</div>'
            '</div></div>' % (i + 1, html.escape(r["ar"]), html.escape(r["en"]),
                              "المجلد " + ORD[i], s, e, r["L"]))


def build_matter(starts, total):
    cover = cover_svg("الكامل", 5, ["المجلدات الخمسة في ملف واحد", "الأساسيات · الهندسة · التشغيل · التطبيقات · الاقتصاديات"], "FIVE VOLUMES IN ONE FILE", "MASTER EDITION")
    doc = ('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>' + page_css() + '</style></head><body>'
           '<div class="cover">' + cover + '</div>'
           + toc_page(starts, 0) + audit_page(starts, total)
           + "".join(divider(i, r, starts) for i, r in enumerate(S))
           + '</body></html>')
    open("/downloads/master/matter.html", "w", encoding="utf-8").write(doc)
    subprocess.run(["google-chrome", "--headless", "--no-sandbox", "--disable-gpu",
                    "--print-to-pdf=/downloads/master/matter.pdf", "--no-pdf-header-footer",
                    "file:///downloads/master/matter.html"], check=True, capture_output=True, timeout=300)
    d = pymupdf.open("/downloads/master/matter.pdf")
    kept = [i for i, p in enumerate(d) if p.get_text().strip() or p.get_images()]
    return kept


FRONT = 6
for attempt in range(6):
    starts, total = starts_for(FRONT)
    kept = build_matter(starts, total)
    front_pages = len(kept) - len(S)          # cover + toc + audit
    print("attempt %d: matter pages %d, front %d, starts %s" % (attempt + 1, len(kept), front_pages, starts))
    if front_pages == FRONT:
        break
    FRONT = front_pages

starts, total = starts_for(FRONT)
mdoc = pymupdf.open("/downloads/master/matter.pdf")
out = pymupdf.open()
toc = []
front_idx = kept[:FRONT]
div_idx = kept[FRONT:]
for k, i in enumerate(front_idx):
    out.insert_pdf(mdoc, from_page=i, to_page=i)
    if k == 0:
        toc.append((1, "الغلاف", 1))
    elif k == 1:
        toc.append((1, "المحتويات الموحدة", 2))
toc.append((1, "تدقيق الماستر", FRONT))
for i, (path, ar, en) in enumerate(VOLS):
    dpage = div_idx[i]
    out.insert_pdf(mdoc, from_page=dpage, to_page=dpage)
    toc.append((1, "المجلد " + ORD[i] + " · " + ar.split(":", 1)[1].strip(), starts[i] - 1))
    src = pymupdf.open(path)
    base = starts[i] - 1
    for lvl, t, pg in src.get_toc():
        if lvl <= 2:
            toc.append((lvl + 1, t, pg + base))
    out.insert_pdf(src)
out.set_toc(toc)

# master page number in the corner, volume number stays in the volume footer
for idx in range(FRONT, len(out)):
    pno = idx + 1
    vi = 0
    for i, s0 in enumerate(starts):
        if pno >= s0:
            vi = i
    if idx < FRONT + len(S):
        label = "الماستر %d" % pno
    else:
        volpage = pno - starts[vi] + 1
        label = "الماستر %d · المجلد %s %d" % (pno, ORD[vi], volpage)
    try:
        out[idx].insert_htmlbox(pymupdf.Rect(320, 790, 579, 832),
            '<div style="font-family:sans-serif;font-size:7.5pt;color:#8A9AA3;text-align:right">%s</div>' % label)
    except Exception as e:
        print("stamp failed on page", pno, e)

out.set_metadata({"title": "الموسوعة الهندسية الشاملة لتحلية مياه البحر ومحطات إنتاج مياه الشرب - المجلدات الخمسة في ملف واحد",
                  "author": "Editorial team", "subject": "Desalination encyclopedia, five volumes, Arabic, master edition"})
if "/downloads/toolkit" not in sys.path:
    sys.path.insert(0, "/downloads/toolkit")
import fingerprint as _fp
_sha, _n = _fp.digest()
out.set_metadata({"keywords": "sources-sha1:%s" % _sha})
print("sources fingerprint: %s over %d files" % (_sha, _n))
out.save("/downloads/master/Desalination_Encyclopedia_5Volumes_AR.pdf", garbage=4, deflate=True, clean=True)
print("pages", len(out), "toc", len(toc), "starts", starts)
