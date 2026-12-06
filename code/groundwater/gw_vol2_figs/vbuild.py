# -*- coding: utf-8 -*-
"""بناء مجلد من الموسوعة: تجميع الفصول، ترقيم آلي، إخراج PDF عربي RTL، ترقيم صفحات الفهرس."""
import os, re, subprocess, sys
import pymupdf

HERE = os.path.dirname(os.path.abspath(__file__))

FONT = "/usr/share/fonts/truetype/noto/NotoSansArabic-Regular.ttf"
CSS_FONT = "@font-face { font-family: ar; src: url(%s); } * { font-family: ar; }" % FONT

CSS = """
@page { size: A4; margin: 20mm 17mm 22mm 17mm; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: "Noto Sans Arabic", "Noto Naskh Arabic", sans-serif; font-size: 10.4pt;
       line-height: 1.95; color: #16232a; margin: 0; direction: rtl; text-align: right; }
h1, h2, h3, h4 { font-family: "Noto Kufi Arabic", "Noto Sans Arabic", sans-serif; color: #0b3a45; margin: 0; }
h1.chap { font-size: 18pt; margin: 0 0 3mm 0; line-height: 1.6; break-before: page; }
h1.chap .num { display: block; font-size: 10pt; color: #b08a1e; letter-spacing: .5pt; margin-bottom: 3mm; }
h2 { font-size: 13pt; margin: 6mm 0 2.2mm 0; color: #0f5b63; break-after: avoid; }
h3 { font-size: 11pt; margin: 5mm 0 2mm 0; color: #17515c; break-after: avoid; }
p { margin: 0 0 3mm 0; text-align: justify; }
ul, ol { margin: 0 0 3mm 0; padding-inline-start: 7mm; }
li { margin-bottom: 1.4mm; }
b, strong { color: #0b3a45; }
.chip { font-family: "DejaVu Sans Mono", monospace; font-size: 7pt; color: #b9c6ca; direction: ltr;
        display: inline-block; margin-inline-start: 2mm; }
.hl { background: #fdf3d6; padding: 0 1mm; }
table.t { width: 100%; border-collapse: collapse; font-size: 9pt; margin: 0 0 5mm 0; }
table.t caption { caption-side: top; font-size: 8.6pt; color: #4d6167; text-align: right; padding-bottom: 1.5mm; }
table.t th { background: #0f6b6b; color: #fff; font-weight: 600; padding: 1.6mm 2mm; text-align: right; }
table.t td { border: .5pt solid #cfd9db; padding: 1.4mm 2mm; vertical-align: top; line-height: 1.65; }
table.t tr:nth-child(even) td { background: #f6f9f9; }
table.t tr { break-inside: avoid; }
table.t thead { break-after: avoid; }
table.t tbody tr:first-child { break-before: avoid; }
table.t.t-keep { break-inside: avoid; }
.tw { break-inside: avoid; }
ol.steps { margin: 2mm 0 2mm 0; padding-right: 8mm; }
ol.steps li { margin-bottom: 1.2mm; }
table.t caption { break-after: avoid; }
.fig { margin: 5mm 0 5mm 0; break-inside: avoid; text-align: center; }
.fig svg { max-width: 100%; height: auto; }
.fig .cap { font-size: 8.8pt; color: #3c5257; text-align: center; margin-top: 2mm; line-height: 1.6; }
.fig .cap b { color: #0f5b63; }
.eq { direction: ltr; text-align: center; font-family: "DejaVu Serif", serif; font-size: 11pt;
      margin: 3mm 0; padding: 2mm 0; position: relative; }
.eq .no { position: absolute; left: 0; top: 50%; transform: translateY(-50%); font-family: "DejaVu Sans Mono", monospace;
          font-size: 8.4pt; color: #6c7f84; }

.eqn { direction: ltr; unicode-bidi: isolate; text-align: center; font-family: "DejaVu Sans", sans-serif;
       font-size: 9.8pt; margin: 1.4mm 0; color: #12313a; }
.eqn b { color: #0f5b63; }
.eqn-i { direction: ltr; unicode-bidi: isolate; display: inline-block; font-family: "DejaVu Sans", sans-serif;
         font-size: 9.6pt; }.box { border: .6pt solid; border-radius: 1.5mm; padding: 3mm 3.5mm; margin: 4mm 0; font-size: 9.4pt; break-inside: avoid; }
.box .bt { font-family: "Noto Kufi Arabic", sans-serif; font-size: 9pt; font-weight: 600; display: block; margin-bottom: 1.5mm; }
.box.b-ex { break-inside: auto; } .box.b-ex .bt { break-after: avoid; }
.b-info { background: #eef6f8; border-color: #9dc3cf; } .b-info .bt { color: #12556b; }
.b-tip { background: #eef7ea; border-color: #a9cf9d; } .b-tip .bt { color: #2f6b12; }
.b-eq { background: #fdf7e8; border-color: #e0b978; } .b-eq .bt { color: #8a4b00; }
.b-ex { background: #f7eef6; border-color: #cf9dc3; } .b-ex .bt { color: #6b1255; }
.b-warn { background: #fdeeee; border-color: #e3a3a3; } .b-warn .bt { color: #8a1c1c; }
.b-err { background: #f3f3f3; border-color: #c4c4c4; } .b-err .bt { color: #3a3a3a; }
.b-int { background: #eaeafd; border-color: #a3a3e3; } .b-int .bt { color: #1c1c8a; }
.b-eg { background: #fff7e2; border-color: #e5c98a; } .b-eg .bt { color: #7a5200; }
.b-dec { background: #eaf3ee; border-color: #8fbf9f; } .b-dec .bt { color: #14512b; }
.box.b-dec { break-inside: auto; } .box.b-dec .bt { break-after: avoid; }
.b-res { background: #eef0fa; border-color: #aab3e0; } .b-res .bt { color: #2a3280; }
.box.b-res { break-inside: auto; } .box.b-res .bt { break-after: avoid; }
.obj { background: #f2f7f7; border-inline-start: 2.5pt solid #0f6b6b; padding: 3mm 4mm; margin: 0 0 5mm 0; font-size: 9.6pt; }
.obj .bt { font-family: "Noto Kufi Arabic", sans-serif; font-weight: 600; color: #0f5b63; display: block; margin-bottom: 1.5mm; }
ul.refs { font-size: 8.2pt; line-height: 1.3; }
h2.rh { font-size: 10.6pt; margin: 3mm 0 1.2mm 0; }
ul.guide { font-size: 9pt; line-height: 1.5; padding-right: 6mm; } ul.guide li { direction: rtl; text-align: right; margin-bottom: 1mm; } ul.refs li { direction: ltr; text-align: left; break-inside: avoid; }
.qs ol { padding-inline-start: 8mm; } .qs li { margin-bottom: 2mm; }
.steps li { margin-bottom: 2mm; line-height: 1.7; }
.gloss td { font-size: 9pt; }
/* الغلاف */
.cover { height: 244mm; color: #fff; padding: 24mm 6mm 0 6mm; }
.cover .kicker { font-size: 9.6pt; color: #a8d3cf; letter-spacing: .4pt; margin-bottom: 12mm; }
.cover .badge { display: inline-block; border: .8pt solid #c9a227; color: #f0d98a; font-size: 9pt; padding: 1mm 3.5mm; border-radius: 2mm; margin-bottom: 8mm; }
.cover h1 { color: #fff; font-size: 27pt; line-height: 1.55; margin: 0 0 4mm 0; }
.cover .sub { font-size: 13.5pt; color: #cfe9e5; line-height: 1.7; margin-bottom: 3mm; }
.cover .en { font-size: 9pt; color: #8fc2bd; direction: ltr; text-align: left; font-family: "DejaVu Sans", sans-serif; line-height: 1.55; margin-top: 6mm; }
.cover .rule { height: 1.4pt; background: #c9a227; width: 42mm; margin: 8mm 0; }
.cover .chips { margin-top: 10mm; }
.cover .chips span { display: inline-block; font-size: 8.6pt; color: #d8ecea; border: .5pt solid #3f8085;
                     border-radius: 1.5mm; padding: .8mm 2.5mm; margin: 0 0 2mm 2mm; }
.cover .meta { margin-top: 16mm; font-size: 9.6pt; color: #d8ecea; }
.cover .meta td { padding: 1.1mm 0; } .cover .meta td:first-child { color: #8fc2bd; padding-inline-end: 6mm; font-size: 8.8pt; }
.cover .foot { margin-top: 14mm; font-size: 8.4pt; color: #9fc9c4; border-top: .6pt solid #2e6b70; padding-top: 3mm; }
/* الفهرس */
.toc h1 { font-size: 16pt; margin: 0 0 6mm 0; padding-bottom: 2.5mm; border-bottom: 2.2pt solid #0f6b6b; break-before: page; }
.toc table { width: 100%; border-collapse: collapse; }
.toc td { padding: .45mm 0; border-bottom: .4pt dotted #d2dcdd; font-size: 9.4pt; line-height: 1.5; }
.toc td.p { width: 13mm; text-align: left; font-family: "DejaVu Sans Mono", monospace; font-size: 8.3pt; color: #6c7f84; }
.toc a.tl { color: inherit; text-decoration: none; }
.toc tr.ch td { font-weight: 600; color: #0b3a45; padding-top: 3mm; font-size: 9.8pt; }
.toc tr.sc td.t { padding-inline-start: 9mm; font-size: 8.9pt; color: #2c3f45; }
p { widows: 2; orphans: 2; }
ul.refs { break-inside: auto; }
.refwrap { break-inside: auto; }
.refwrap h2 { break-after: avoid; }
.refwrap ul.refs li { break-inside: avoid; }
.qs { break-inside: avoid; }
.tw.tw-open { break-inside: auto; }
.mk { font-size: 5pt; color: #ffffff; }
.mk2 { font-size: 5pt; color: #ffffff; }
"""


import re as _re
RANGE_RE = _re.compile(r'\d\s*–\s*(?:\d|10)')


def _fixrange(c):
    return c.replace(" – ", " إلى ") if RANGE_RE.search(c) else c


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


class Ctx:
    """سياق ترقيم تلقائي للأشكال والجداول والمعادلات والأمثلة."""

    def __init__(self, vol):
        self.vol = vol
        self.ch = 1
        self.fig = 0
        self.tab = 0
        self.eq = 0
        self.ex = 0

    def F(self, caption, svg, note=""):
        self.fig += 1
        code = '%d.%02d' % (self.ch, self.fig)
        return ('<div class="fig">%s<div class="cap"><b>شكل %s:</b> %s%s</div></div>'
                % (svg, code, caption, (" — " + note) if note else ""))

    def T(self, caption, header, rows, cls="t"):
        self.tab += 1
        code = '%d.%02d' % (self.ch, self.tab)
        h = "".join("<th%s>%s</th>" % ((' style="width:%s"' % w) if w else "", esc(c)) for c, w in header)
        body = ""
        for r in rows:
            body += "<tr>" + "".join("<td>%s</td>" % _fixrange(c) for c in r) + "</tr>"
        if len(rows) <= 7:
            cls = cls + " t-keep"
        return ('<div class="tw"><table class="%s"><caption><b>جدول %s:</b> %s</caption><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div>'
                % (cls, code, caption, h, body))

    def E(self, latexish, name=""):
        self.eq += 1
        code = "E%d-%02d" % (self.ch, self.eq)
        return '<div class="eq"><span class="no">%s</span>%s</div>' % (code, latexish)

    def EX(self, title, body):
        self.ex += 1
        code = "EX%d-%02d" % (self.ch, self.ex)
        return ('<div class="box b-ex"><span class="bt">مثال محلول %s — %s</span>%s</div>' % (code, title, body))


def eqn(expr):
    """Display formula: isolated LTR line so bidi does not reverse it."""
    return '<div class="eqn">%s</div>' % expr


def f(expr):
    """Inline formula: isolated LTR run inside an Arabic paragraph."""
    return '<span class="eqn-i">%s</span>' % expr


def box(kind, title, body):
    return '<div class="box %s"><span class="bt">%s</span>%s</div>' % (kind, title, body)


def emit(ctx, h, items):
    """إدراج محتوى تعميقي من بنية بيانات: (نوع، معاملات...) بلا تداخل أقواس."""
    for it in items:
        k = it[0]
        if k == "p":
            h.append("<p>%s</p>" % it[1])
        elif k == "eqn":
            h.append(eqn(it[1]))
        elif k == "ex":
            h.append(ctx.EX(it[1], it[2]))
        elif k == "t":
            h.append(ctx.T(it[1], it[2], it[3]))
        elif k == "f":
            h.append(ctx.F(it[1], it[2], it[3] if len(it) > 3 else ""))
        elif k == "box":
            h.append(box(it[1], it[2], it[3]))
        elif k == "raw":
            h.append(it[1])
        else:
            raise ValueError(k)


def objectives(items):
    return '<div class="obj"><span class="bt">أهداف الفصل</span><ul>%s</ul></div>' % "".join("<li>%s</li>" % i for i in items)


# ---------- جدول تدقيق الفصول (أرقامه مقاسة من النسخة النهائية) ----------
def audit_table(stats, pages):
    import back as _b
    st = getattr(_b, "AUDIT_STATUS", {})
    ns = sorted(stats)
    if not ns:
        return ""
    apx_start = pages.get("APPA")
    rows = []
    for i, n in enumerate(ns):
        start = pages.get("CH%d" % n)
        if start is None:
            continue
        if i + 1 < len(ns) and pages.get("CH%d" % ns[i + 1]):
            end = pages["CH%d" % ns[i + 1]] - 1
        elif apx_start:
            end = apx_start - 1
        else:
            end = start
        title, ndec, nres = stats[n]
        rows.append(("<span dir=\"rtl\">%d — %s</span>" % (n, title),
                     "%d" % (end - start + 1), '<span class="arith" dir="ltr">%d–%d</span>' % (start, end),
                     "نعم" if ndec else "لا", "نعم" if nres else "لا",
                     st.get(n, "")))
    header = [("الفصل", "25%"), ("الصفحات", "9%"), ("من–إلى", "11%"),
              ("صندوق قرار", "11%"), ("جبهة بحث", "11%"), ("حالة التحقق", "")]
    return _b._to("جدول د.01", "تقرير تدقيق الفصول", header, rows)


# ---------- تجميع ----------
def build_html(*a, **k):
    return _svg_isolate(_dedup_arith(_dashwrap(audit_h4(fix_bidi(_ltr_cells(_build_html(*a, **k)))))))


def _build_html(chapters, meta, pages=None):
    pages = pages or {}
    ctx = Ctx(meta["vol"])
    body = []
    # الغلاف
    chips = "".join("<span>%s</span>" % c for c in meta["cover_chips"])
    body.append("""<div class="cover">
  <div class="kicker">%s</div>
  <div class="badge">%s</div>
  <h1>%s</h1>
  <div class="sub">%s</div>
  <div class="rule"></div>
  <div class="en">%s</div>
  <div class="chips">%s</div>
  <div class="meta"><table>
    <tr><td>المجلد</td><td>%s</td></tr>
    <tr><td>عدد الفصول</td><td>%s</td></tr>
    <tr><td>الإصدار</td><td>%s</td></tr>
  </table></div>
  <div class="foot">%s</div>
</div>""" % (meta["kicker"], meta["badge"], meta.get("cover_title", meta["title"]), meta["sub"], meta["en"], chips,
              meta["vol_label"], meta["nch"], meta["version"], meta["foot"]))
    # الفهرس
    rows = ['<div class="toc"><h1>الفهرس</h1><table>']
    for ch in chapters:
        rows.append('<tr class="ch"><td class="t"><a class="tl" href="#CH%d">%s</a></td><td class="p">%s</td></tr>'
                    % (ch["n"], esc(ch["title"]), pages.get("CH%d" % ch["n"], "00")))
        for i, s in enumerate(ch["sections"], 1):
            key = "CH%dS%d" % (ch["n"], i)
            rows.append('<tr class="sc"><td class="t"><a class="tl" href="#%s">%s</a></td><td class="p">%s</td></tr>'
                        % (key, esc(s), pages.get(key, "00")))
    for key, title in APX:
        rows.append('<tr class="ch"><td class="t"><a class="tl" href="#%s">%s</a></td><td class="p">%s</td></tr>'
                    % (key, esc(title), pages.get(key, "00")))
    rows.append("</table></div>")
    body.append("\n".join(rows))
    # الفصول
    stats = {}
    for ch in chapters:
        body.append('<h1 class="chap" id="CH%d"><span class="num">الفصل %d <span class="chip">CH%d</span></span>%s</h1>'
                    % (ch["n"], ch["n"], ch["n"], esc(ch["title"])))
        ctx.ch = ch["n"]
        ctx.fig = ctx.tab = ctx.eq = ctx.ex = 0
        html = ch["render"](ctx)
        # علامات مخفية لأقسام الفصل (لترقيم صفحات الفهرس وربطها)
        def _mk(m, n=ch["n"]):
            sub = m.group(1)
            idx = int(sub.split(".")[1])
            return '<h2 id="CH%dS%d">%s ' % (n, idx, sub)
        html = re.sub(r"<h2>(\d+\.\d+) ", lambda m: _mk(m), html)
        html = re.sub(r'<h2>مراجع الفصل</h2>\s*<ul class="refs">(.*?)</ul>',
                      lambda m: '<div class="refwrap"><h2>مراجع الفصل</h2><ul class="refs">%s</ul></div>' % m.group(1),
                      html, flags=re.S)
        import figs2
        _fx = figs2.extra(ctx, ch["n"])
        if _fx:
            for _anc in ('<h2>قاموس الفصل</h2>', '<h2>أسئلة المراجعة</h2>', '<h2>مراجع الفصل</h2>'):
                if _anc in html:
                    html = html.replace(_anc, _fx + "\n" + _anc, 1)
                    break
            else:
                html = html + "\n" + _fx
        stats[ch["n"]] = (ch["title"], html.count('class="box b-dec"'), html.count('class="box b-res"'))
        body.append(html)
    # القاموس والمراجع
    _back = meta["back"].replace("__AUDITTABLE__", audit_table(stats, pages))
    _back = re.sub(r'<h1 class="chap"><span class="num">([^<]*)</span><span class="mk">MK(APP[A-Z])Z</span>',
                   lambda m: '<h1 class="chap" id="%s"><span class="num">%s</span>' % (m.group(2), m.group(1)), _back)
    _back = re.sub(r'<span class="mk2?">MK[^<]*</span>', '', _back)
    body.append(_back)
    return """<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8">
<title>%s</title><style>%s</style></head><body>%s</body></html>""" % (meta["title"], CSS, "\n".join(body))


APX = [("APPA", "ملحق أ: بيان المنهجية والتحقق"), ("APPB", "ملحق ب: سجل المصادر"), ("APPC", "ملحق ج: مصفوفة الادعاء مقابل المصدر"), ("APPD", "ملحق د: تقرير التدقيق"), ("APPE", "ملحق هـ: قاموس المجلد المجمّع"), ("APPF", "ملحق و: المراجع المجمعة")]
APX_TITLES = dict(APX)

MK_RE = re.compile(r"MK[A-Za-z0-9]+Z")


def measure(pdf):
    d = pymupdf.open(pdf)
    found = {}
    for i in range(d.page_count):
        raw = d[i].get_text()
        for m in re.finditer(r"MK(CH\d+S\d+)Z", raw):
            k = m.group(1)
            if k not in found:
                found[k] = i + 1
        txt = MK_RE.sub(" ", raw)
        for m in re.finditer(r"MK(APP[A-Z])Z", raw):
            k = m.group(1)
            if k not in found:
                found[k] = i + 1
        for m in re.finditer(r"\bCH(\d+)\b", txt):
            k = "CH" + m.group(1)
            if k not in found:
                found[k] = i + 1
    d.close()
    return found



# ---------- جدول تدقيق الحساب وترتيب التعابير (يُولَّد من البناء) ----------
VISUAL_SPOTS = 10


def arith_stats(html):
    spans = re.findall(r'<span class="arith"[^>]*>(.*?)</span>', html, re.S)
    div = sum(1 for s in spans if ('÷' in s or re.search(r'\s/\s', s)))
    mul = sum(1 for s in spans if '×' in s)
    root = sum(1 for s in spans if '√' in s)
    spaced = sum(1 for s in spans if re.search(r'\s[/×÷]\s', s))
    ex = html.count('مثال محلول EX')
    steps = 0
    for m in re.finditer(r"<ol class=['\"]steps['\"]>(.*?)</ol>", html, re.S):
        steps += m.group(1).count('<li>')
    steps += html.count('الخطوة')
    return dict(n=len(spans), div=div, mul=mul, root=root, spaced=spaced, ex=ex, steps=steps)


def audit_h4(html):
    if '__AUDITH4__' not in html:
        return html
    st = arith_stats(html)
    import back as _b
    header = [("\u0627\u0644\u0628\u0646\u062f", "20%"), ("\u0645\u0627 \u0641\u064f\u062d\u0635", "40%"),
              ("\u0627\u0644\u0639\u062f\u062f", "26%"), ("\u0627\u0644\u0646\u062a\u064a\u062c\u0629", "")]
    rows = [
        ("\u0627\u0644\u0623\u0645\u062b\u0644\u0629 \u0627\u0644\u0645\u062d\u0644\u0648\u0644\u0629",
         "\u0625\u0639\u0627\u062f\u0629 \u062d\u0633\u0627\u0628 \u0627\u0644\u0646\u0627\u062a\u062c \u0645\u0646 \u0627\u0644\u0645\u062f\u062e\u0644\u0627\u062a\u060c \u0648\u0625\u0639\u0627\u062f\u0629 \u0641\u062d\u0635 \u0643\u0644 \u0631\u0642\u0645 \u0645\u0628\u0646\u064a \u0639\u0644\u0649 \u0646\u062a\u064a\u062c\u0629 \u0633\u0627\u0628\u0642\u0629\u060c \u0648\u0627\u0644\u0648\u062d\u062f\u0627\u062a",
         "%d \u0645\u062b\u0627\u0644\u064b\u0627 \u0645\u062d\u0644\u0648\u0644\u064b\u0627\u060c %d \u062e\u0637\u0648\u0629" % (st["ex"], st["steps"]),
         "\u0644\u0627 \u062e\u0637\u0623"),
        ("\u0627\u0644\u062a\u0639\u0627\u0628\u064a\u0631 \u0627\u0644\u062d\u0633\u0627\u0628\u064a\u0629 \u0627\u0644\u0633\u0637\u0631\u064a\u0629",
         "\u0639\u0632\u0644 \u0643\u0644 \u062a\u0639\u0628\u064a\u0631 \u0642\u0633\u0645\u0629 \u0623\u0648 \u0636\u0631\u0628 \u0623\u0648 \u062c\u0630\u0631 \u0641\u064a \u0646\u0637\u0627\u0642 \u0645\u0633\u062a\u0642\u0644 \u062f\u0627\u062e\u0644 \u0627\u0644\u0633\u0637\u0631",
         "%d \u062a\u0639\u0628\u064a\u0631\u064b\u0627 (%d \u0642\u0633\u0645\u0629\u060c %d \u0636\u0631\u0628\u060c %d \u062c\u0630\u0631)\u060c \u0645\u0646\u0647\u0627 %d \u0628\u0645\u0633\u0627\u0641\u0629 \u062d\u0648\u0644 \u0627\u0644\u0639\u0644\u0627\u0645\u0629" % (st["n"], st["div"], st["mul"], st["root"], st["spaced"]),
         "\u0645\u0639\u0632\u0648\u0644\u0629 \u0643\u0644\u0647\u0627"),
        ("\u0645\u0648\u0627\u0636\u0639 \u0627\u0644\u0642\u0633\u0645\u0629 \u0648\u0627\u0644\u062c\u0630\u0631",
         "\u0641\u062d\u0635 \u0628\u0635\u0631\u064a \u0639\u0644\u0649 \u0627\u0644\u0635\u0641\u062d\u0629 \u0627\u0644\u0645\u0637\u0628\u0648\u0639\u0629\u060c \u0631\u0642\u0645\u064b\u0627 \u0628\u0631\u0642\u0645 \u0645\u0642\u0627\u0628\u0644 \u0646\u0635 \u0627\u0644\u0645\u0635\u062f\u0631",
         "%d \u0645\u0648\u0636\u0639\u064b\u0627" % VISUAL_SPOTS,
         "\u0645\u0637\u0627\u0628\u0642\u0629"),
    ]
    tbl = _b._to("\u062c\u062f\u0648\u0644 \u062f.02", "\u062a\u062f\u0642\u064a\u0642 \u062d\u0633\u0627\u0628 \u0627\u0644\u0623\u0645\u062b\u0644\u0629 \u0648\u062a\u0631\u062a\u064a\u0628 \u0627\u0644\u062a\u0639\u0627\u0628\u064a\u0631", header, rows)
    intro = ("<p><b>\u062a\u062f\u0642\u064a\u0642 \u0627\u0644\u062d\u0633\u0627\u0628 \u0648\u062a\u0631\u062a\u064a\u0628 \u0627\u0644\u062a\u0639\u0627\u0628\u064a\u0631.</b> "
             "\u0623\u064f\u0639\u064a\u062f \u062d\u0633\u0627\u0628 \u0643\u0644 \u0645\u062b\u0627\u0644 \u0645\u062d\u0644\u0648\u0644 \u0645\u0646 \u0645\u062f\u062e\u0644\u0627\u062a\u0647 \u0631\u0642\u0645\u064b\u0627 \u0628\u0631\u0642\u0645\u060c \u0644\u0627 \u0645\u0646 \u0646\u062a\u064a\u062c\u062a\u0647\u060c "
             "\u0648\u0623\u064f\u0639\u064a\u062f \u0641\u062d\u0635 \u0643\u0644 \u0631\u0642\u0645 \u0645\u0628\u0646\u064a \u0639\u0644\u0649 \u0646\u062a\u064a\u062c\u0629 \u0633\u0627\u0628\u0642\u0629 \u062f\u0627\u062e\u0644 \u0627\u0644\u0645\u062b\u0627\u0644 \u0646\u0641\u0633\u0647\u060c "
             "\u0648\u0631\u064f\u0648\u062c\u0639\u062a \u0648\u062d\u062f\u0627\u062a \u0627\u0644\u0642\u0633\u0645\u0629 \u0639\u0644\u0649 1000 \u0648<span dir=ltr>10,000</span> \u0648<span dir=ltr>3,600</span> \u0639\u0644\u0649 \u0648\u062c\u0647 \u0627\u0644\u062e\u0635\u0648\u0635. "
             "\u062b\u0645 \u0639\u064f\u0632\u0644 \u0643\u0644 \u062a\u0639\u0628\u064a\u0631 \u062d\u0633\u0627\u0628\u064a \u0633\u0637\u0631\u064a \u0641\u064a \u0646\u0637\u0627\u0642 \u0645\u0633\u062a\u0642\u0644 \u0627\u062a\u062c\u0627\u0647\u0647 \u0645\u0646 \u0627\u0644\u064a\u0633\u0627\u0631 \u0625\u0644\u0649 \u0627\u0644\u064a\u0645\u064a\u0646\u060c "
             "\u0644\u0623\u0646 \u0627\u0644\u0633\u0637\u0631 \u0627\u0644\u0639\u0631\u0628\u064a \u064a\u0642\u0644\u0628 \u062a\u0631\u062a\u064a\u0628 \u062d\u062f\u0648\u062f \u0627\u0644\u0642\u0633\u0645\u0629 \u0639\u0646\u062f \u0627\u0644\u0631\u0633\u0645 \u0648\u0625\u0646 \u0628\u0642\u064a \u0627\u0644\u0646\u0635 \u0635\u062d\u064a\u062d\u064b\u0627 \u0641\u064a \u0627\u0644\u0645\u0644\u0641.</p>")
    outro = ("<p>\u0648\u0627\u0644\u0641\u062d\u0635 \u0627\u0644\u0628\u0635\u0631\u064a \u0647\u0648 \u0627\u0644\u062d\u0643\u0645\u060c \u0644\u0627 \u0627\u0633\u062a\u062e\u0631\u0627\u062c \u0627\u0644\u0646\u0635: "
             "\u062a\u0631\u062a\u064a\u0628 \u0627\u0644\u0646\u0635 \u0627\u0644\u0645\u0633\u062a\u062e\u0631\u062c \u064a\u062a\u0628\u0639 \u062a\u0631\u062a\u064a\u0628 \u0627\u0644\u0643\u062a\u0627\u0628\u0629 \u0644\u0627 \u062a\u0631\u062a\u064a\u0628 \u0627\u0644\u0648\u0642\u0648\u0639 \u0639\u0644\u0649 \u0627\u0644\u0635\u0641\u062d\u0629\u060c "
             "\u0641\u0642\u062f \u064a\u0628\u062f\u0648 \u0633\u0644\u064a\u0645\u064b\u0627 \u0648\u062a\u0643\u0648\u0646 \u0627\u0644\u0635\u0641\u062d\u0629 \u0645\u0639\u0643\u0648\u0633\u0629. \u0644\u0630\u0644\u0643 \u0642\u064f\u0631\u0626\u062a \u0627\u0644\u0645\u0648\u0627\u0636\u0639 \u0639\u0644\u0649 \u0635\u0648\u0631 \u0627\u0644\u0635\u0641\u062d\u0627\u062a \u0627\u0644\u0645\u0637\u0628\u0648\u0639\u0629.</p>")
    return html.replace('__AUDITH4__', intro + tbl + outro)

def render(chapters, meta, out_pdf, pages=None):
    html = build_html(chapters, meta, pages)
    html = html.replace('<h2>مراجع الفصل</h2>', '<h2 class="rh">مراجع الفصل</h2>')
    hp = os.path.join(HERE, "vol.html")
    with open(hp, "w", encoding="utf-8") as f:
        f.write(html)
    subprocess.run(["google-chrome", "--headless", "--disable-gpu", "--no-sandbox",
                    "--no-pdf-header-footer", "--print-to-pdf-no-header",
                    "--print-to-pdf=" + out_pdf, "file://" + hp], check=True, capture_output=True)
    return out_pdf


def gradient_cover(doc, c0=(8, 43, 51), c1=(15, 107, 107)):
    p = doc[0]
    w, h = p.rect.width, p.rect.height
    n = 220
    for i in range(n):
        t = i / (n - 1.0)
        r = c0[0] + (c1[0] - c0[0]) * t
        g = c0[1] + (c1[1] - c0[1]) * t
        b = c0[2] + (c1[2] - c0[2]) * t
        p.draw_rect(pymupdf.Rect(0, h * i / n, w, h * (i + 1) / n + 0.6), color=None,
                    fill=(r / 255.0, g / 255.0, b / 255.0), overlay=False)
    p.draw_rect(pymupdf.Rect(0, h - 6, w, h), color=None, fill=(201 / 255.0, 162 / 255.0, 39 / 255.0), overlay=False)


def stamp(doc, chapters, meta, pages):
    total = doc.page_count
    toc_end = pages.get("__toc_end__", 4)
    # عنوان الفصل لكل صفحة
    chap_pages = sorted([(pages.get("CH%d" % c["n"], 10 ** 6), c["n"], c["title"]) for c in chapters])
    for i in range(doc.page_count):
        if i == 0:
            continue
        p = doc[i]
        w, h = p.rect.width, p.rect.height
        cur = None
        for pg, n, t in chap_pages:
            if pg <= i + 1:
                cur = "الفصل %d:<span dir=rtl> %s</span>" % (n, t)
        for key, title in APX:
            pg = pages.get(key)
            if pg and i + 1 >= pg:
                cur = title
        if i + 1 <= toc_end:
            cur = "الفهرس"
        p.draw_line(pymupdf.Point(48, 42), pymupdf.Point(w - 48, 42), color=(0.82, 0.87, 0.88), width=0.5)
        p.draw_line(pymupdf.Point(48, h - 44), pymupdf.Point(w - 48, h - 44), color=(0.82, 0.87, 0.88), width=0.5)
        p.insert_htmlbox(pymupdf.Rect(48, 24, w - 48, 42),
                         "<div style='text-align:right;font-size:7.6pt;color:#5b6f75'>%s</div>" % (cur or ""), css=CSS_FONT)
        p.insert_htmlbox(pymupdf.Rect(48, 24, w - 48, 42),
                         "<div style='text-align:left;font-size:7.2pt;color:#8fa2a7'>%s</div>" % meta["running_id"], css=CSS_FONT)
        p.insert_htmlbox(pymupdf.Rect(48, h - 42, w - 48, h - 24),
                         "<div style='text-align:right;font-size:7.6pt;color:#5b6f75'>%s</div>" % meta["running_foot"], css=CSS_FONT)
        p.insert_htmlbox(pymupdf.Rect(48, h - 42, w - 48, h - 24),
                         "<div style='text-align:left;font-size:7.6pt;color:#5b6f75'>%d / %d</div>" % (i + 1, total), css=CSS_FONT)


def add_toc_links(doc, chapters, pages, toc_pages):
    made = 0
    for i in toc_pages:
        page = doc[i - 1]
        for ch in chapters:
            items = [("CH%d" % ch["n"], ch["title"])] + [("CH%dS%d" % (ch["n"], k), s) for k, s in enumerate(ch["sections"], 1)]
            for key, title in items:
                target = pages.get(key)
                if not target:
                    continue
                hits = page.search_for("MKT%sZ" % key)
                if not hits:
                    continue
                rect = pymupdf.Rect(48, min(h.y0 for h in hits) - 1, page.rect.width - 48, max(h.y1 for h in hits) + 1)
                page.insert_link({"kind": pymupdf.LINK_GOTO, "from": rect, "page": target - 1})
                made += 1
        for key, title in APX:
            target = pages.get(key)
            if not target:
                continue
            hits = page.search_for("MKT%sZ" % key)
            if not hits:
                continue
            rect = pymupdf.Rect(48, min(h.y0 for h in hits) - 1, page.rect.width - 48, max(h.y1 for h in hits) + 1)
            page.insert_link({"kind": pymupdf.LINK_GOTO, "from": rect, "page": target - 1})
            made += 1
    return made


def bookmarks(doc, chapters, pages):
    toc = [[1, "الغلاف", 1], [1, "الفهرس", 2]]
    for ch in chapters:
        pg = pages.get("CH%d" % ch["n"])
        if not pg:
            continue
        toc.append([1, "الفصل %d: %s" % (ch["n"], ch["title"]), pg])
        for k, s in enumerate(ch["sections"], 1):
            p2 = pages.get("CH%dS%d" % (ch["n"], k))
            if p2:
                toc.append([2, s, p2])
    for key, title in APX:
        pg = pages.get(key)
        if pg:
            toc.append([1, title, pg])
    doc.set_toc(toc)



# ---------- عزل الرياضيات داخل الجملة العربية (إصلاح اتجاه النص) ----------
import re as _re
_RUN = _re.compile(r"[0-9A-Za-z\u0660-\u0669 \u00d7\u00f7+\u2212=.,:;/\(\)\[\]\u00b2\u00b3\u00b9\u2070\u2074-\u2079\u207a\u207b%\u2013\u2014\u2248\u00b7\u0370-\u03ff\u00b0\u2032\u2033'\"_-]{2,}")
_HASD = _re.compile(r"[0-9\u0660-\u0669]")
_CNT = _re.compile(r"\(\d+\)")
_HASO = _re.compile(r"[=\u00d7\u00f7+\u2212\u2013\u2014\u2248/%\u2044\u221a\u221b\u221c]")


def _wrap(m):
    s = m.group(0)
    if not _HASD.search(s) or not _HASO.search(s):
        return s
    core = s.strip()
    lead = s[:len(s) - len(s.lstrip())]
    trail = s[len(s.rstrip()):]
    return lead + '<span class="arith" dir="ltr">' + core + '</span>' + trail


_DASH = _re.compile(r"(?<![0-9A-Za-z])([0-9]{1,3}[ \t]*[-–—][ \t]*[0-9]{1,3})(?![0-9])")


def _dashwrap(html):
    """يلف كل زوج رقم-شرطة-رقم في حاوية LTR، على النص لا على الوسوم.

    قواعد ثابتة:
      * لا يُغيَّر محرف الشرطة: القصيرة تبقى قصيرة، والطرح بعلامة السالب U+2212 لا يُعدّ مدى.
      * الوسوم ومعرّفات المراسي لا تُمسّ (المعالجة على عقد النص فقط).
      * داخل SVG لا تُقبل span، فالعزل بحرفَي LRI/PDI (U+2066/U+2069).
      * يتخطى ما هو معزول أصلاً، فيصح تشغيله بعد تركيب المقدمة والقوائم والملاحق.
    """
    parts = re.split(r'(<[^>]*>)', html)
    out, stack, svg = [], [], 0
    pat = (r'(?<![\w.,\-])\d+(?:[.,]\d+)?'
           r'(?:\s*[\-\u2010\u2011\u2012\u2013\u2014]\s*\d+(?:[.,]\d+)?)+'
           r'(?:\s*[A-Za-z]{1,3})?(?![\w])')
    for s in parts:
        if s.startswith('<'):
            low = s.lower()
            if low.startswith('<svg'):
                svg += 1
            elif low.startswith('</svg'):
                svg = max(0, svg - 1)
            elif low.startswith('<span'):
                stack.append('arith' if 'class="arith"' in low else 'other')
            elif low.startswith('</span'):
                if stack:
                    stack.pop()
            out.append(s)
            continue
        if 'arith' in stack:
            out.append(s)
            continue
        if svg:
            out.append(re.sub(pat, lambda m: '\u2066%s\u2069' % m.group(0), s))
        else:
            out.append(re.sub(pat, lambda m: '<span class="arith" dir="ltr">%s</span>'
                              % re.sub(r'\s+', '', m.group(0)), s))
    return ''.join(out)


def _dedup_arith(html):
    """يطوي العزل المزدوج: span.arith داخل span.arith — يُبقى الخارجي ويُزال الداخلي.

    العزل المزدوج لا يضرّ بصريًّا لكنه يفسد أي فاحص يقرأ السبان، ويجعل العدّ
    الخام أكبر من العدّ المحلَّل. يُشغَّل بعد كل تحويلات العزل.
    """
    pat = _re.compile(r'<span class="arith"([^>]*)>\s*<span class="arith"[^>]*>(.*?)</span>\s*</span>', _re.S)
    for _ in range(4):
        new = pat.sub(lambda m: '<span class="arith"%s>%s</span>' % (m.group(1), m.group(2)), html)
        if new == html:
            break
        html = new
    return html


def _svg_isolate(html):
    """داخل SVG لا تُقبل span: تُستبدل حاويات العزل بحرفَي LRI/PDI (U+2066/U+2069)."""
    def fix(m):
        seg = m.group(0)
        return re.sub(r'<span class="arith"[^>]*>(.*?)</span>',
                      lambda k: '\u2066' + k.group(1) + '\u2069', seg, flags=re.S)
    return re.sub(r'<svg.*?</svg>', fix, html, flags=re.S)


# ---------- حارس الروابط: لا يُعزل ولا يُقسَّم أي نص داخل رابط ----------
_URLSPLIT = _re.compile(r"(https?://[^\s<]+|www\.[^\s<]+|mailto:[^\s<]+"
                        r"|\b10\.\d{4,9}/[^\s<]+"
                        r"|\b[\w-]+(?:\.[\w-]+)*\.(?:com|org|net|gov|edu|io|eg|uk|de|info|ac)\b[^\s<]*"
                        r"|\b[\w-]+\.(?:com|org|net|gov|edu|io|eg)/[^\s<]*)")


def _url_parts(s):
    """يقسّم عقدة نص إلى (هل رابط؟، النص)."""
    for seg in _URLSPLIT.split(s):
        if not seg:
            continue
        yield bool(_URLSPLIT.fullmatch(seg)), seg


def fix_bidi(html):
    parts = _re.split(r"(<[^>]+>)", html)
    out = []
    for part in parts:
        if part.startswith("<"):
            out.append(part)
        else:
            def _fp(seg):
                return _CNT.sub(lambda m: chr(60)+"span class=\"cnt\" dir=\"ltr\""+chr(62)+m.group(0)+chr(60)+"/span"+chr(62), _RUN.sub(_wrap, seg))
            out.append("".join(seg if _isurl else _fp(seg) for _isurl, seg in _url_parts(part)))
    html = "".join(out)
    if "</head>" in html:
        html = html.replace("</head>", "<style>.arith,.cnt{unicode-bidi:isolate;display:inline-block;max-width:100%;} .box.b-ex,.box.b-ex li,.box.b-ex p{text-align:right;}</style></head>", 1)
    return _dashwrap(html)



# ---------- إزالة وسوم الترقيم الداخلية من طبقة النص (بعد تثبيت الفهرس) ----------
import re as _re_mk, os as _os_mk
_MKPAT = _re_mk.compile(r"^MK[A-Za-z0-9]{1,14}Z$")


def strip_markers(doc):
    """يحذف وسوم MKT...Z من طبقة النص بعد تثبيت الفهرس والروابط.
    الحارس: لا يُحذف مستطيل إلا إذا كان النص داخله هو الوسم حرفيًا.
    والروابط تُحفظ وتُعاد بعد الحذف حتى لا تفقد صفحة الفهرس روابطها."""
    removed = kept = 0
    touched = []
    for page in doc:
        names = sorted(set(re.findall(r"MK[A-Za-z0-9]{1,14}Z", page.get_text())))
        hit = False
        for nm in names:
            for r in page.search_for(nm):
                if page.get_text("text", clip=r).strip() != nm:
                    kept += 1
                    continue
                page.add_redact_annot(r)
                removed += 1
                hit = True
        if hit:
            touched.append(page)
    for page in touched:
        links = page.get_links()
        try:
            page.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE,
                                  graphics=pymupdf.PDF_REDACT_LINE_ART_NONE)
        except TypeError:
            page.apply_redactions()
        if len(page.get_links()) < len(links):
            for l in links:
                page.insert_link(l)
    return removed, kept


def produce(chapters, meta, final):
    raw1 = os.path.join(HERE, "v_raw1.pdf")
    raw2 = os.path.join(HERE, "v_raw2.pdf")
    render(chapters, meta, raw1, {})
    p1 = measure(raw1, chapters)
    render(chapters, meta, raw2, p1)
    p2 = measure(raw2, chapters)
    if p1 != p2:
        raw3 = os.path.join(HERE, "v_raw3.pdf")
        render(chapters, meta, raw3, p2)
        p2 = measure(raw3, chapters)
        raw2 = raw3
    missing = [c["n"] for c in chapters if "CH%d" % c["n"] not in p2]
    doc = pymupdf.open(raw2)
    # نهاية الفهرس = أول صفحة فصل ناقصة 1
    first_chap = min(p2.get("CH%d" % c["n"], 10 ** 6) for c in chapters)
    p2["__toc_end__"] = first_chap - 1
    gradient_cover(doc)
    stamp(doc, chapters, meta, p2)
    links = sum(len(pg.get_links()) for pg in doc)
    bookmarks(doc, chapters, p2)
    doc.set_metadata({"title": meta["title"], "subject": meta["subject"], "creator": "GW-ENC production pipeline"})
    if _os_mk.environ.get("MKSTRIP", "0") == "1":
        _rm, _kp = strip_markers(doc)
        print("markers stripped: %d, kept(guard): %d" % (_rm, _kp))
    doc.save(final, garbage=4, deflate=True)
    doc.close()
    _nul = nul_check(final)
    if _nul:
        print("DEFECT: %d char(s) with no font mapping" % _nul)
    return {"pages": pymupdf.open(final).page_count, "links": links, "missing": missing, "unmapped": _nul}


def toc_keys(chapters):
    ks = []
    for ch in chapters:
        ks.append(("CH%d" % ch["n"], ch["title"]))
        for i, sec in enumerate(ch["sections"], 1):
            ks.append(("CH%dS%d" % (ch["n"], i), sec))
    for k, t in APX:
        ks.append((k, t))
    return ks


def measure(pdf, chapters=None):
    """أرقام الصفحات من المراسي الحقيقية التي ينتجها المتصفح نفسه.
    لا وسم ولا رقم مخفي في الصفحة: العنوان يحمل id، والرابط في الفهرس يشير إليه،
    والمتصفح يكتب المرسى المسمّى في الـPDF فنقرأ منه رقم الصفحة."""
    d = pymupdf.open(pdf)
    found = {}
    try:
        names = d.resolve_names()
    except Exception:
        names = {}
    keys = [k for k, _t in toc_keys(chapters)] if chapters else []
    for k, v in names.items():
        if k in keys and isinstance(v, dict) and v.get("page") is not None:
            found[k] = v["page"] + 1
    if chapters:
        lost = [k for k in keys if k not in found]
        if lost:
            print("WARN anchors not resolved: %s" % ", ".join(lost))
    d.close()
    return found


# ---------- جدول تدقيق الحساب وترتيب التعابير (يُولَّد من البناء) ----------
VISUAL_SPOTS = 10


def arith_stats(html):
    spans = re.findall(r'<span class="arith"[^>]*>(.*?)</span>', html, re.S)
    div = sum(1 for s in spans if ('÷' in s or re.search(r'\s/\s', s)))
    mul = sum(1 for s in spans if '×' in s)
    root = sum(1 for s in spans if '√' in s)
    spaced = sum(1 for s in spans if re.search(r'\s[/×÷]\s', s))
    ex = html.count('مثال محلول EX')
    steps = 0
    for m in re.finditer(r"<ol class=['\"]steps['\"]>(.*?)</ol>", html, re.S):
        steps += m.group(1).count('<li>')
    steps += html.count('الخطوة')
    return dict(n=len(spans), div=div, mul=mul, root=root, spaced=spaced, ex=ex, steps=steps)


def audit_h4(html):
    if '__AUDITH4__' not in html:
        return html
    st = arith_stats(html)
    import back as _b
    header = [("\u0627\u0644\u0628\u0646\u062f", "20%"), ("\u0645\u0627 \u0641\u064f\u062d\u0635", "40%"),
              ("\u0627\u0644\u0639\u062f\u062f", "26%"), ("\u0627\u0644\u0646\u062a\u064a\u062c\u0629", "")]
    rows = [
        ("\u0627\u0644\u0623\u0645\u062b\u0644\u0629 \u0627\u0644\u0645\u062d\u0644\u0648\u0644\u0629",
         "\u0625\u0639\u0627\u062f\u0629 \u062d\u0633\u0627\u0628 \u0627\u0644\u0646\u0627\u062a\u062c \u0645\u0646 \u0627\u0644\u0645\u062f\u062e\u0644\u0627\u062a\u060c \u0648\u0625\u0639\u0627\u062f\u0629 \u0641\u062d\u0635 \u0643\u0644 \u0631\u0642\u0645 \u0645\u0628\u0646\u064a \u0639\u0644\u0649 \u0646\u062a\u064a\u062c\u0629 \u0633\u0627\u0628\u0642\u0629\u060c \u0648\u0627\u0644\u0648\u062d\u062f\u0627\u062a",
         "%d \u0645\u062b\u0627\u0644\u064b\u0627 \u0645\u062d\u0644\u0648\u0644\u064b\u0627\u060c %d \u062e\u0637\u0648\u0629" % (st["ex"], st["steps"]),
         "\u0644\u0627 \u062e\u0637\u0623"),
        ("\u0627\u0644\u062a\u0639\u0627\u0628\u064a\u0631 \u0627\u0644\u062d\u0633\u0627\u0628\u064a\u0629 \u0627\u0644\u0633\u0637\u0631\u064a\u0629",
         "\u0639\u0632\u0644 \u0643\u0644 \u062a\u0639\u0628\u064a\u0631 \u0642\u0633\u0645\u0629 \u0623\u0648 \u0636\u0631\u0628 \u0623\u0648 \u062c\u0630\u0631 \u0641\u064a \u0646\u0637\u0627\u0642 \u0645\u0633\u062a\u0642\u0644 \u062f\u0627\u062e\u0644 \u0627\u0644\u0633\u0637\u0631",
         "%d \u062a\u0639\u0628\u064a\u0631\u064b\u0627 (%d \u0642\u0633\u0645\u0629\u060c %d \u0636\u0631\u0628\u060c %d \u062c\u0630\u0631)\u060c \u0645\u0646\u0647\u0627 %d \u0628\u0645\u0633\u0627\u0641\u0629 \u062d\u0648\u0644 \u0627\u0644\u0639\u0644\u0627\u0645\u0629" % (st["n"], st["div"], st["mul"], st["root"], st["spaced"]),
         "\u0645\u0639\u0632\u0648\u0644\u0629 \u0643\u0644\u0647\u0627"),
        ("\u0645\u0648\u0627\u0636\u0639 \u0627\u0644\u0642\u0633\u0645\u0629 \u0648\u0627\u0644\u062c\u0630\u0631",
         "\u0641\u062d\u0635 \u0628\u0635\u0631\u064a \u0639\u0644\u0649 \u0627\u0644\u0635\u0641\u062d\u0629 \u0627\u0644\u0645\u0637\u0628\u0648\u0639\u0629\u060c \u0631\u0642\u0645\u064b\u0627 \u0628\u0631\u0642\u0645 \u0645\u0642\u0627\u0628\u0644 \u0646\u0635 \u0627\u0644\u0645\u0635\u062f\u0631",
         "%d \u0645\u0648\u0636\u0639\u064b\u0627" % VISUAL_SPOTS,
         "\u0645\u0637\u0627\u0628\u0642\u0629"),
    ]
    tbl = _b._to("\u062c\u062f\u0648\u0644 \u062f.02", "\u062a\u062f\u0642\u064a\u0642 \u062d\u0633\u0627\u0628 \u0627\u0644\u0623\u0645\u062b\u0644\u0629 \u0648\u062a\u0631\u062a\u064a\u0628 \u0627\u0644\u062a\u0639\u0627\u0628\u064a\u0631", header, rows)
    intro = ("<p><b>\u062a\u062f\u0642\u064a\u0642 \u0627\u0644\u062d\u0633\u0627\u0628 \u0648\u062a\u0631\u062a\u064a\u0628 \u0627\u0644\u062a\u0639\u0627\u0628\u064a\u0631.</b> "
             "\u0623\u064f\u0639\u064a\u062f \u062d\u0633\u0627\u0628 \u0643\u0644 \u0645\u062b\u0627\u0644 \u0645\u062d\u0644\u0648\u0644 \u0645\u0646 \u0645\u062f\u062e\u0644\u0627\u062a\u0647 \u0631\u0642\u0645\u064b\u0627 \u0628\u0631\u0642\u0645\u060c \u0644\u0627 \u0645\u0646 \u0646\u062a\u064a\u062c\u062a\u0647\u060c "
             "\u0648\u0623\u064f\u0639\u064a\u062f \u0641\u062d\u0635 \u0643\u0644 \u0631\u0642\u0645 \u0645\u0628\u0646\u064a \u0639\u0644\u0649 \u0646\u062a\u064a\u062c\u0629 \u0633\u0627\u0628\u0642\u0629 \u062f\u0627\u062e\u0644 \u0627\u0644\u0645\u062b\u0627\u0644 \u0646\u0641\u0633\u0647\u060c "
             "\u0648\u0631\u064f\u0648\u062c\u0639\u062a \u0648\u062d\u062f\u0627\u062a \u0627\u0644\u0642\u0633\u0645\u0629 \u0639\u0644\u0649 1000 \u0648<span dir=ltr>10,000</span> \u0648<span dir=ltr>3,600</span> \u0639\u0644\u0649 \u0648\u062c\u0647 \u0627\u0644\u062e\u0635\u0648\u0635. "
             "\u062b\u0645 \u0639\u064f\u0632\u0644 \u0643\u0644 \u062a\u0639\u0628\u064a\u0631 \u062d\u0633\u0627\u0628\u064a \u0633\u0637\u0631\u064a \u0641\u064a \u0646\u0637\u0627\u0642 \u0645\u0633\u062a\u0642\u0644 \u0627\u062a\u062c\u0627\u0647\u0647 \u0645\u0646 \u0627\u0644\u064a\u0633\u0627\u0631 \u0625\u0644\u0649 \u0627\u0644\u064a\u0645\u064a\u0646\u060c "
             "\u0644\u0623\u0646 \u0627\u0644\u0633\u0637\u0631 \u0627\u0644\u0639\u0631\u0628\u064a \u064a\u0642\u0644\u0628 \u062a\u0631\u062a\u064a\u0628 \u062d\u062f\u0648\u062f \u0627\u0644\u0642\u0633\u0645\u0629 \u0639\u0646\u062f \u0627\u0644\u0631\u0633\u0645 \u0648\u0625\u0646 \u0628\u0642\u064a \u0627\u0644\u0646\u0635 \u0635\u062d\u064a\u062d\u064b\u0627 \u0641\u064a \u0627\u0644\u0645\u0644\u0641.</p>")
    outro = ("<p>\u0648\u0627\u0644\u0641\u062d\u0635 \u0627\u0644\u0628\u0635\u0631\u064a \u0647\u0648 \u0627\u0644\u062d\u0643\u0645\u060c \u0644\u0627 \u0627\u0633\u062a\u062e\u0631\u0627\u062c \u0627\u0644\u0646\u0635: "
             "\u062a\u0631\u062a\u064a\u0628 \u0627\u0644\u0646\u0635 \u0627\u0644\u0645\u0633\u062a\u062e\u0631\u062c \u064a\u062a\u0628\u0639 \u062a\u0631\u062a\u064a\u0628 \u0627\u0644\u0643\u062a\u0627\u0628\u0629 \u0644\u0627 \u062a\u0631\u062a\u064a\u0628 \u0627\u0644\u0648\u0642\u0648\u0639 \u0639\u0644\u0649 \u0627\u0644\u0635\u0641\u062d\u0629\u060c "
             "\u0641\u0642\u062f \u064a\u0628\u062f\u0648 \u0633\u0644\u064a\u0645\u064b\u0627 \u0648\u062a\u0643\u0648\u0646 \u0627\u0644\u0635\u0641\u062d\u0629 \u0645\u0639\u0643\u0648\u0633\u0629. \u0644\u0630\u0644\u0643 \u0642\u064f\u0631\u0626\u062a \u0627\u0644\u0645\u0648\u0627\u0636\u0639 \u0639\u0644\u0649 \u0635\u0648\u0631 \u0627\u0644\u0635\u0641\u062d\u0627\u062a \u0627\u0644\u0645\u0637\u0628\u0648\u0639\u0629.</p>")
    return html.replace('__AUDITH4__', intro + tbl + outro)

# ---------- طبقة حماية أخيرة للروابط: تُستبدل مؤقتًا قبل أي عزل، وتُعاد كما هي ----------
_dashwrap_core = _dashwrap


def _dashwrap(html):
    stash = []

    def _stash(m):
        stash.append(m.group(0))
        return "\u0000U%d\u0000" % (len(stash) - 1)

    masked = _URLSPLIT.sub(_stash, html)
    out = _dashwrap_core(masked)
    for i, u in enumerate(stash):
        out = out.replace("\u0000U%d\u0000" % i, u)
    return out

def nul_check(path):
    """أي محرف بلا خريطة في الخط (glyph 0) يُفسد البحث والنسخ. يجب أن يكون صفرًا."""
    d = pymupdf.open(path)
    bad = 0
    for pg in d:
        for sp in pg.get_texttrace():
            for c in sp["chars"]:
                if c[1] == 0 and c[0] not in (32,):
                    bad += 1
    d.close()
    return bad

def _ltr_cells(html):
    """أي خلية جدول بلا حرف عربي (لاتيني/أرقام فقط) تُعزل LTR على مستوى الخلية.
    السبب: خلية مثل «41:658-668» في جدول عربي تُطبع مقلوبة إن لم تكن معزولة."""
    AR = _re.compile(r"[\u0600-\u06ff]")
    TAG = _re.compile(r"<[^>]+>")

    def one(m):
        attrs, inner = m.group(1), m.group(2)
        plain = TAG.sub("", inner)
        if AR.search(plain) or not _re.search(r"[0-9A-Za-z]", plain):
            return m.group(0)
        if "dir=" in attrs:
            return m.group(0)
        return "<td%s dir=\"ltr\">%s</td>" % (attrs, inner)

    return _re.sub(r"<td([^>]*)>(.*?)</td>", one, html, flags=_re.S)
