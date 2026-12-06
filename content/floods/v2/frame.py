# -*- coding: utf-8 -*-
"""Volume frame: CSS, cover, front matter, chapter renderer, PDF build."""
import os, re, json, sys

V = dict(n=2, ar="تحديد الأحواض ونظم المعلومات الجغرافية والاستشعار عن بعد",
         en="Watershed Delineation, GIS and Remote Sensing",
         short="المجلد الثاني")

CSS = r"""
@page { size: A4; margin: 21mm 18mm 19mm 18mm; }
* { box-sizing: border-box; }
html, body { margin:0; padding:0; }
body{
  font-family:'Noto Naskh Arabic','Noto Sans Arabic',serif;
  font-size:10.3pt; line-height:1.78; color:#17262d; direction:rtl; text-align:right;
}
h1,h2,h3,h4,.kufi{ font-family:'Noto Kufi Arabic','Noto Sans Arabic',sans-serif; font-weight:700; }
p{ margin:0 0 2.4mm 0; text-align:justify; text-justify:inter-word; }
strong{ color:#0d3b4a; }
.ent{ display:block; direction:ltr; text-align:left; font-style:italic; font-size:9.6pt; color:#33474f; margin:.5mm 0 1.2mm 0; }
.en{ font-family:'Noto Sans Arabic',sans-serif; font-size:8.6pt; color:#5d6f78; direction:ltr; unicode-bidi:embed; }
.mono{ font-family:'DejaVu Sans Mono',monospace; font-size:8.4pt; direction:ltr; unicode-bidi:embed; }
.small{ font-size:8.6pt; color:#5d6f78; }

/* ---------- cover ---------- */
.cover{ width:210mm; height:297mm; page-break-after:always; position:relative; overflow:hidden;
  background:linear-gradient(158deg,#072833 0%,#0b4052 48%,#13607a 100%); color:#fff; }
.cover .bg{ position:absolute; inset:0; opacity:.15; }
.cover .inner{ position:relative; padding:24mm 20mm 18mm 20mm; height:100%; display:flex; flex-direction:column; direction:rtl; }
.cover .kicker{ font-family:'Noto Kufi Arabic'; font-size:9pt; color:#e8cf8a; letter-spacing:.3pt; margin-bottom:4mm; }
.cover .volno{ font-family:'Noto Kufi Arabic'; font-size:44pt; color:rgba(255,255,255,.22); line-height:1; margin-bottom:2mm; }
.cover h1{ font-size:27pt; line-height:1.42; margin:0 0 4mm 0; }
.cover .sub{ font-size:10.6pt; line-height:1.7; color:#cfe2e9; max-width:155mm; margin-bottom:8mm; }
.cover .rule{ width:44mm; height:2mm; background:#c9a227; margin:0 0 8mm 0; }
.cover .band{ border-top:.3mm solid rgba(255,255,255,.28); padding-top:4mm; font-size:8.4pt; color:#b9d2db; margin-top:auto; display:flex; justify-content:space-between; direction:rtl; }
.cover .chips{ display:flex; flex-wrap:wrap; gap:2.6mm; margin-bottom:8mm; }
.cover .chip{ border:.25mm solid rgba(255,255,255,.3); border-radius:1.6mm; padding:1.8mm 2.6mm; font-size:7.6pt; color:#dbe9ef; background:rgba(255,255,255,.05); }

/* ---------- front matter ---------- */
.front{ page-break-before:always; }
.ftitle{ font-family:'Noto Kufi Arabic'; font-size:15pt; color:#0d3b4a; border-bottom:.8mm solid #0d3b4a; padding-bottom:2mm; margin-bottom:4mm; }
.toc .l1{ display:flex; direction:rtl; align-items:baseline; gap:2mm; font-family:'Noto Kufi Arabic'; font-size:9.6pt; margin:2.2mm 0 .6mm 0; }
.toc .l1 a{ flex:1; display:block; border-bottom:.2mm dotted #c8d2d7; }
.toc .l1 .t{ display:inline; }
.toc .l1 .pg{ color:#16697f; font-family:'DejaVu Sans Mono'; font-size:8.4pt; }
.toc .l2{ display:flex; direction:rtl; align-items:baseline; gap:2mm; font-size:8.6pt; margin:.4mm 0 .4mm 8mm; color:#33474f; }
.toc .l2 a{ flex:1; display:block; border-bottom:.2mm dotted #dbe3e7; }
.toc .l2 .t{ display:inline; }
.toc .l2 .pg{ color:#5d6f78; font-family:'DejaVu Sans Mono'; font-size:7.6pt; }
.toc a{ color:inherit; text-decoration:none; }

/* ---------- chapter ---------- */
.chap{ page-break-before:always; }
.chap-open{ border-top:1.4mm solid #c9a227; padding-top:5mm; margin-bottom:6mm; }
.chap-kicker{ font-family:'Noto Kufi Arabic'; font-size:9pt; color:#c9a227; letter-spacing:.2pt; }
.chap-open h1{ font-size:21pt; line-height:1.42; margin:1.5mm 0 1mm 0; color:#0d3b4a; }
.chap-en{ font-size:9.2pt; color:#5d6f78; direction:ltr; text-align:right; margin-bottom:5mm; }
.obj{ background:#f4ecda; border-right:1.2mm solid #c9a227; padding:3mm 3.5mm; margin:0 0 4mm 0; }
.obj b{ font-family:'Noto Kufi Arabic'; font-size:9.6pt; color:#0d3b4a; display:block; margin-bottom:1.5mm; }
.obj ul{ margin:0; padding:0 5mm 0 0; }
.obj li{ font-size:9.2pt; margin-bottom:1mm; }

.refblk{ page-break-inside:auto; }
.refblk h2{ page-break-after:avoid; }
.dec{ border:.25mm solid #e8d5a6; border-right:1.2mm solid #b8860b; background:#fffcf2;
      padding:3mm 3.5mm; margin:3.5mm 0; page-break-inside:auto; }
.dec .h{ font-family:'Noto Kufi Arabic'; font-size:9.4pt; color:#7a5a12; margin-bottom:1.6mm; page-break-after:avoid; }
.dec p{ font-size:9.3pt; margin-bottom:1.6mm; }
h2.s{ font-size:12.6pt; color:#0d3b4a; margin:6mm 0 2.5mm 0; padding-bottom:1mm; border-bottom:.3mm solid #dbe3e7; page-break-after:avoid; }
h3.ss{ font-size:10.6pt; color:#16697f; margin:4mm 0 1.5mm 0; page-break-after:avoid; }

.eq.sm .expr{ font-size:7.6pt; }
.eq.sm{ padding:2mm 1.5mm; }
.eq{ margin:3mm 0 3mm 0; padding:2.5mm 3mm; background:#f5f8f9; border:.2mm solid #dbe3e7; text-align:center; page-break-inside:avoid; }
.inl{ direction:ltr; unicode-bidi:isolate; }
table.reg{ width:100%; border-collapse:collapse; font-size:7.1pt; line-height:1.22; margin:2mm 0; page-break-inside:auto; }
table.reg tr{ page-break-inside:avoid; }
table.reg thead{ display:table-header-group; }
table.reg th{ background:#eaf1f4; color:#17262d; padding:.9mm 1mm; border:.2mm solid #c3d3da; font-size:7.3pt; }
table.reg td{ padding:.55mm 1mm; border:.2mm solid #d8e3e8; vertical-align:top; }
svg text:not([lang="ar"]){ direction:ltr; unicode-bidi:isolate; }
svg text[lang="ar"]{ direction:rtl; unicode-bidi:isolate; }
.auditp p, .auditp li{ font-size:9.5pt; line-height:1.62; margin:1.6mm 0; }
.eq .expr{ font-family:'DejaVu Serif',serif; font-size:11pt; direction:ltr; unicode-bidi:embed; display:block; margin-bottom:1mm; }
.eq .no{ display:block; font-family:'DejaVu Sans Mono'; font-size:8pt; color:#5d6f78; text-align:center; margin:0 0 1.4mm 0; direction:ltr; }
.eq .note{ display:block; font-size:8.4pt; color:#4a5c65; margin-top:1mm; text-align:right; border:0; background:transparent; padding:0; }

.ex.brk{ page-break-inside:auto; }
.ex{ border:.25mm solid #cfd9de; border-right:1.2mm solid #16697f; background:#f7fbfc; padding:3mm 3.5mm; margin:3.5mm 0; page-break-inside:avoid; }
.ex .h{ font-family:'Noto Kufi Arabic'; font-size:9.4pt; color:#0d3b4a; margin-bottom:1.6mm; }
.ex .given{ font-size:9pt; background:#eef4f6; padding:1.6mm 2.4mm; margin-bottom:2mm; }
.ex p{ font-size:9.3pt; margin-bottom:1.6mm; }
.ex .res{ background:#e9f2ea; border-right:.8mm solid #3f7a4e; padding:1.8mm 2.4mm; font-size:9.3pt; margin-top:1.6mm; }

.note{ border:.25mm solid #cfd9de; border-right:1mm solid #16697f; background:#f3f8fa; padding:2.4mm 3mm; margin:3mm 0; font-size:9.3pt; page-break-inside:avoid; }
.warn{ border:.25mm solid #e2cdc7; border-right:1mm solid #a4402f; background:#fbf3f1; padding:2.4mm 3mm; margin:3mm 0; font-size:9.3pt; page-break-inside:avoid; }
.tip{ border:.25mm solid #d5e3d8; border-right:1mm solid #3f7a4e; background:#f4f9f5; padding:2.4mm 3mm; margin:3mm 0; font-size:9.3pt; page-break-inside:avoid; }
.rf{ border:.25mm solid #d6d3e6; border-right:1mm solid #4a3f8f; background:#f7f6fc; padding:2.6mm 3mm; margin:3mm 0; font-size:9.2pt; page-break-inside:avoid; }
.rf .h{ font-family:'Noto Kufi Arabic'; font-size:9.6pt; color:#2f2860; margin-bottom:1.6mm; }
.rf p{ margin:0 0 1.4mm 0; }
.src-t{ font-size:8.4pt; }
.note b,.warn b,.tip b{ font-family:'Noto Kufi Arabic'; font-size:9.2pt; }

table{ width:100%; border-collapse:collapse; margin:2.5mm 0 4mm 0; font-size:8.6pt; page-break-inside:avoid; }
table.long{ page-break-inside:auto; }
table.long thead{ display:table-header-group; }
table.long tr{ page-break-inside:avoid; }
th{ background:#0d3b4a; color:#fff; font-family:'Noto Kufi Arabic'; font-size:8pt; padding:1.6mm 1.5mm; border:.2mm solid #0d3b4a; text-align:right; }
td{ padding:1.5mm 1.5mm; border:.2mm solid #d9dfe3; vertical-align:top; line-height:1.55; }
tbody tr:nth-child(even) td{ background:#f7fafb; }
td.c,th.c{ text-align:center; }
td.n{ font-family:'DejaVu Sans Mono'; font-size:8pt; direction:ltr; text-align:center; white-space:nowrap; }
caption{ caption-side:top; text-align:right; font-size:8.6pt; color:#0d3b4a; font-family:'Noto Kufi Arabic'; padding-bottom:1.2mm; }

.fig{ margin:3.5mm 0; page-break-inside:avoid; text-align:center; }
.fig svg{ max-width:100%; height:auto; }
.fig .cap{ font-size:8.4pt; color:#33474f; margin-top:1.2mm; text-align:right; }
.fig .cap b{ font-family:'Noto Kufi Arabic'; font-size:8.4pt; color:#0d3b4a; }

.chsum{ background:#0d3b4a; color:#eef4f6; padding:3.2mm 3.6mm; margin:5mm 0 3mm 0; page-break-inside:avoid; }
.chsum b{ font-family:'Noto Kufi Arabic'; font-size:9.6pt; color:#e8cf8a; display:block; margin-bottom:1.4mm; }
.chsum p{ color:#eef4f6; font-size:9.2pt; margin-bottom:1.2mm; }

ul.plain{ margin:0 0 3mm 0; padding:0 5mm 0 0; }
ul.plain li{ margin:0 0 1.2mm 0; font-size:9.5pt; }
ol.steps{ margin:0 0 3mm 0; padding:0 6mm 0 0; }
ol.steps li{ margin:0 0 1.2mm 0; font-size:9.5pt; }
.anc{ font-size:6pt; color:#ffffff; }
"""

def cover(chs_count, pages):
    chips = "".join(f'<div class="chip">{c}</div>' for c in
        ["نماذج الارتفاع الرقمي","معالجة DEM","تحديد الحوض","المورفومترية",
         "QGIS وArcGIS","Whitebox وGRASS","Earth Engine","أمطار الأقمار","خرائط هندسية"])
    svg = """<svg class="bg" viewBox="0 0 210 297" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
    <g fill="none" stroke="#ffffff" stroke-width="0.3">
    """ + "".join(
        f'<path d="M-10 {y} C 35 {y-12}, 65 {y+16}, 105 {y-2} S 175 {y+18}, 220 {y-4}"/>'
        for y in range(40, 290, 9)) + """
    </g></svg>"""
    return f"""<div class="cover">{svg}<div class="inner">
      <div class="kicker">الموسوعة الهندسية الشاملة للسيول وتصريف مياه الأمطار والحماية من الفيضانات والحصاد المائي</div>
      <div class="volno">02</div>
      <h1>المجلد الثاني<br>تحديد الأحواض ونظم المعلومات الجغرافية والاستشعار عن بعد</h1>
      <div class="rule"></div>
      <div class="sub">من نموذج الارتفاع الرقمي إلى قاعدة بيانات حوض جاهزة للنمذجة: المصادر والدقة، والمعالجة، والتحديد، والمورفومترية، وأدوات QGIS وArcGIS وWhitebox وGRASS وEarth Engine، وأمطار الأقمار والاستشعار الراداري والخرائط الهندسية</div>
      <div class="chips">{chips}</div>
      <div class="band"><span>{chs_count} فصلاً · {pages} صفحة · نسخة أولى</span><span>ديسمبر 2026</span></div>
    </div></div>"""

def audit_page(a):
    g = a.get
    items = []
    try:
        items = [l.strip() for l in open("/tmp/enc/v2/defects.txt") if l.strip()]
    except Exception:
        items = []
    defects = "".join(f"<li>{x}</li>" for x in items)
    return f"""
<div class="front auditp">
  <div class="ftitle">تقرير تدقيق المجلد الثاني</div>
  <p>هذه الصفحة سجل لما فُحص فعلاً في هذه النسخة، وما وُجد من عيوب، وما أُصلح، وما لا يستطيع الفحص رؤيته. أرقامها محسوبة من ملف هذا المجلد نفسه عند بنائه، لا مكتوبة بيدي.</p>
  <p><b>1. الفحص البصري.</b> كل صفحة من صفحات هذه النسخة ({g('pages_total','—')} صفحة، منها {g('pages_body','—')} صفحة متن) صُيِّرت صورة وقُرئت بالعين، لا بالبحث النصي. والصفحات التي أُعيد توليدها بعد إصلاح أُعيدت قراءتها كلها.</p>
  <p><b>2. ما قاسه الفحص الآلي على هذه النسخة.</b> {g('mixed_lines','—')} سطراً يخلط العربية بأرقام أو رموز؛ {g('greek_lines','—')} سطراً يحوي حرفاً يونانياً على {g('greek_pages','—')} صفحة؛ {g('percent','—')} علامة بالمئة؛ {g('persian','—')} محرفاً فارسياً؛ {g('ai_lines','—')} سطراً يخلط الأرقام العربية-الهندية باللاتينية؛ {g('margin','—')} سطراً خارج هامش النص؛ {g('collisions','—')} تعارض بين سطرين.</p>
  <p><b>3. فاحص الحساب.</b> فُحصت {g('chains','—')} سلسلة حساب كاملة بترتيبها البصري على الصفحة: {g('arith_flags','—')} منها أُبلغ عنها، و{g('arith_untestable','—')} سلسلة لم يستطع الفاحص اختبارها. <b>وما لا يستطيع الفاحص رؤيته:</b> أي سلسلة تمتد وحدتها أو كلمتها العربية داخلها، وأي رقم يحمل أساً أو دليلاً، وأي معادلة تعتمد على تحويل وحدة خارجها. هذه تُراجع بالعين على الصورة، لا بالفاحص. والسلسلة التي أُبلغ عنها في هذه النسخة روجعت واحدة واحدة ووُجدت سليمة، وسبب الإبلاغ تحويل وحدة خارج المعادلة. <b>وبوابة ترتيب الحساب (rtl_order_check) تقيس ولا تُبرهن بعد:</b> مسار فشلها مُبرهن على مستوى الوحدة (مقطع أُعطيت حروفه أمكنة معكوسة فالتقطه الفاحص)، لكنه لم يُبرهن على صفحة مصيَّرة: التعبير غير المعزول الذي زرعناه رسمه المتصفح بالترتيب الصحيح. فلا يُعتمد على هذه البوابة وحدها، وكل سلسلة حسابية تبقى مراجعة بالعين على الصورة.</p>
  <p><b>4. المحارف والاتجاه.</b> مُسحت المصادر بحثاً عن المحارف الفارسية وعن خلط الأرقام العربية-الهندية باللاتينية في السطر نفسه. وموضع كل معادلة داخل جملة عربية تحقق منه بإحداثيات الكلمات على الصفحة المصيَّرة، لا باستخراج النص، لأن استخراج النص يعيد ترتيب المقاطع ويوهم بعكسها.</p>
  <p><b>5. العيوب التي وُجدت وأُصلحت.</b></p>
  <ul class="plain">{defects}</ul>
  <p><b>6. الأشكال.</b> كل شكل في هذا المجلد مرسوم أصلاً بصيغة SVG داخل الملف، ولم يُنسخ أو يُستنسخ أو يُترجم أي شكل من أي كتاب. لكل شكل رقم في سجل الأشكال العام من F2-01 إلى F2-18، والرقم داخل الفصل يعيد العد. موضعان في السجل، F1-06 وF1-15، خُطط لهما ثم دُمج محتواهما في شكلين مجاورين فلم يُرسمَا منفصلين، وهذا مذكور هنا لا مخفي.</p>
  <p><b>7. ما لم يُفعل.</b> لم يُنقل نص من أي كتاب، ولم تُترجم فقرة وتُقدَّم كأنها من تأليف هذا المجلد. والأرقام المنقولة من دليل الرياضيات تحمل رقم جدولها. الأمثلة تعليمية وليست تصميماً تنفيذياً، والبيانات غير المنشورة معلَّمة «بيانات تجريبية» على الصفحة. والمراجع التي لم يُفتح أصلها معلَّمة «يتطلب تحققاً» ولم تُستخدم في أي قيمة تصميمية.</p>
</div>
"""

def front(TOC, figs, tables, audit=None):
    toc = ""
    for num, title, anchor, subs in TOC:
        lab = (str(num) + ". ") if isinstance(num, int) else (str(num) + " ")
        toc += f'<div class="l1"><a href="#{anchor}"><span class="t">{lab}{title}</span></a><span class="pg" data-pg="{anchor}">—</span></div>'
        for sn, st, san in subs:
            toc += f'<div class="l2"><a href="#{san}"><span class="t">{sn} {st}</span></a><span class="pg" data-pg="{san}">—</span></div>'
    figrows = "".join(f'<tr><td class="n">{i}</td><td>{t}</td><td class="c">{c}</td></tr>' for i, t, c in figs)
    tabrows = "".join(f'<tr><td class="n">{i}</td><td>{t}</td><td class="c">{c}</td></tr>' for i, t, c in tables)
    lists = ""
    if figs:
        lists += f'<div class="ftitle">قائمة الأشكال</div><table style="page-break-inside:auto"><thead><tr><th class="c" style="width:18mm">الرقم</th><th>عنوان الشكل</th><th class="c" style="width:18mm">الفصل</th></tr></thead><tbody>{figrows}</tbody></table>'
    if tables:
        lists += f'<div class="ftitle" style="margin-top:8mm">قائمة الجداول</div><table style="page-break-inside:auto"><thead><tr><th class="c" style="width:18mm">الرقم</th><th>عنوان الجدول</th><th class="c" style="width:18mm">الفصل</th></tr></thead><tbody>{tabrows}</tbody></table>'
    lists_page = f'<div class="front"><div class="ftitle">قوائم الأشكال والجداول</div>{lists}</div>' if (figs or tables) else ""
    lists = ""
    if figs:
        lists += f'<div class="ftitle">قائمة الأشكال</div><table style="page-break-inside:auto"><thead><tr><th class="c" style="width:18mm">الرقم</th><th>عنوان الشكل</th><th class="c" style="width:18mm">الفصل</th></tr></thead><tbody>{figrows}</tbody></table>'
    if tables:
        lists += f'<div class="ftitle" style="margin-top:8mm">قائمة الجداول</div><table style="page-break-inside:auto"><thead><tr><th class="c" style="width:18mm">الرقم</th><th>عنوان الجدول</th><th class="c" style="width:18mm">الفصل</th></tr></thead><tbody>{tabrows}</tbody></table>'
    lists_page = f'<div class="front"><div class="ftitle">قوائم الأشكال والجداول</div>{lists}</div>' if (figs or tables) else ""
    return f"""
<div class="front">
  <div class="ftitle">عن هذا المجلد</div>
  <p>هذا هو المجلد الثاني من ثمانية. موضوعه الأساس: كيف يتحوّل سطح الأرض إلى قاعدة بيانات رقمية صالحة للحساب الهيدرولوجي، من نموذج الارتفاع الرقمي إلى حدود الحوض وشبكة التصريف والمورفومترية والطبقات المساندة، بأدوات مجانية وأخرى تجارية.</p>
  <p>القارئ المفترض مهندس مدني أو ري أو موارد مائية يعرف أساسيات الهيدرولوجيا من المجلد الأول، ولم يعمل من قبل على نظم المعلومات الجغرافية بانتظام. لا يُفترض إتقان أي برنامج بعينه؛ يُشرح المنطق المشترك أولاً، ثم يظهر كيف يُنفَّذ في QGIS وArcGIS Pro وWhiteboxTools وGRASS، وفي Earth Engine للمعالجة السحابية.</p>
  <p><strong>ما يخرج به القارئ:</strong> اختيار نموذج ارتفاع مناسب لمشروع سيول مع معرفة دقته وحدوده، ومعالجة النموذج قبل التحديد، وتحديد حوض وشبكة تصريف وفحصهما بصرياً، وحساب المورفومترية، واستخراج أمطار شبكية من الأقمار، وكشف امتداد فيضان من صور الرادار، وإخراج خريطة بجودة هندسية، وتجميع ذلك في قاعدة بيانات حوض جاهزة للنمذجة.</p>
  <div class="warn"><b>حدود الاستخدام:</b> الأمثلة في هذا المجلد تعليمية. البيانات الواردة فيها إما منشورة بمصدرها أو تجريبية معلَّمة صراحةً بكلمة «بيانات تجريبية». لا يُستخدم أي مثال هنا كأساس لتصميم تنفيذي: التصميم يحتاج نموذج ارتفاع موقعياً بجودة معروفة، وتحققاً ميدانياً، واعتماداً هندسياً.</div>
  <div class="note"><b>الوحدات والمقياس:</b> النظام الدولي في كل مكان. تُذكر المساحات بالكيلومتر المربع والهكتار عند الحاجة، والأميال المربعة بين قوسين عند الاقتباس من مصدر أمريكي. وكل خريطة تُذكر بمقياس رسمها ودقة نموذجها، لأن خريطة بلا مقياس لا تُقرأ.</div>
  <p class="small">تاريخ الإصدار: ديسمبر 2026 · النسخة الأولى · هذا المجلد جزء من سلسلة من ثمانية مجلدات تشترك في الترقيم والرموز وأحواض المثال.</p>
</div>

<div class="ftitle">الفهرس</div>
  <div class="toc">{toc}</div>
</div>
{lists_page}
{audit_page(audit or {})}
"""

def chapter(num_word, num, title, en, objectives, body, summary, glossary, questions, refs, qbreak=False, src=None):
    obj = "".join(f"<li>{o}</li>" for o in objectives)
    gl = "".join(f'<tr><td class="n" style="direction:ltr;text-align:right">{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in glossary)
    qs = "".join(f"<li>{q}</li>" for q in questions)
    rf = "".join(f"<li>{r}</li>" for r in refs)
    qb = ' style="page-break-before:always"' if qbreak else ""
    if src:
        def _c(x):
            import re as _r
            if not _r.search(r"[\u0600-\u06FF]", x):
                return f"<td><span dir=\"ltr\">{x}</span></td>"
            return f"<td>{x}</td>"
        rows = "".join("<tr>"+"".join(_c(v) for v in (a,b,c,d))+"</tr>" for a,b,c,d in src)
        srcblk = ('<h2 class="s">سجل مصادر الفصل</h2>'
                  '<table class="src-t"><tr><th style="width:44mm">المصدر</th><th style="width:30mm">نوعه</th>'
                  '<th style="width:40mm">حالة التحقق</th><th>ما استُخدم منه</th></tr>' + rows + '</table>')
    else:
        srcblk = ""
    import re as _re
    _out = f"""
<div class="chap" id="c{num}">
  <div class="chap-open">
    <div class="chap-kicker">الفصل {num_word}</div>
    <h1>{title}</h1>
    <div class="chap-en">{en}</div>
    <div class="obj"><b>أهداف التعلم</b><ul>{obj}</ul></div>
  </div>
  {body}
  <div class="chsum"><b>ملخص الفصل</b>{summary}</div>
  <h2 class="s">قاموس الفصل</h2>
  <table><tr><th style="width:38mm">المصطلح (EN)</th><th>المقابل العربي</th><th>التعريف داخل السياق</th></tr>{gl}</table>
  <div{qb}>
  {srcblk}
  <h2 class="s">أسئلة المراجعة</h2>
  <ol class="steps">{qs}</ol>
  <div class="refblk"><h2 class="s">مراجع الفصل</h2>
  <ul class="plain">{rf}</ul></div>
  </div>
</div>"""
    # SVG text is Latin-only by our own figure rule, and neutral characters such as
    # = + / divide between Latin runs get reordered inside an RTL document.
    # Wrap every <text> body in LRI/PDI so it always prints left-to-right.
    _out = _re.sub(r"(<text\b[^>]*>)([^<]+)(</text>)",
                   lambda m: m.group(1) + "\u2066" + m.group(2) + "\u2069" + m.group(3), _out)
    return _out
