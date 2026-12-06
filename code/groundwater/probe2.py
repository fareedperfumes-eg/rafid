# -*- coding: utf-8 -*-
from weasyprint import HTML
CSS = """
@page { size: A4; margin: 20mm }
body { font-family: 'Amiri','DejaVu Sans',serif; direction: rtl; font-size: 12pt }
.bi { direction:ltr; unicode-bidi:bidi-override; display:inline-block; max-width:100% }
"""
rows = [
 ("A معزول", 'سماكتها h_e = الجذر التربيعي لـ <span class="bi">862.4 = 29.4</span> مترًا'),
 ("B بلا عزل", 'سماكتها h_e = الجذر التربيعي لـ 862.4 = 29.4 مترًا'),
 ("C رمز الجذر", 'سماكتها h_e = √(S × T) = <span class="bi">√862.4 = 29.4</span> مترًا'),
 ("D معزول بلا مسافات", 'سماكتها h_e = الجذر التربيعي لـ <span class="bi">862.4=29.4</span> مترًا'),
]
html = '<html dir="rtl"><head><meta charset="utf-8"><style>%s</style></head><body>' % CSS
for tag, r in rows:
    html += '<p><b>%s</b></p><p>%s</p><hr>' % (tag, r)
html += '</body></html>'
HTML(string=html).write_pdf('/downloads/probe2.pdf')
import pymupdf
d = pymupdf.open('/downloads/probe2.pdf')
for i,p in enumerate(d):
    pix = p.get_pixmap(dpi=200); pix.save(f'/downloads/probe2_p{i+1}.png'); print('page',i+1,pix.width,pix.height)
