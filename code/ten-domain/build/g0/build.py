# -*- coding: utf-8 -*-
import re, importlib
mods=[]
for i in range(1,20):
    try: mods.append(importlib.import_module(f"ch{i}"))
    except ModuleNotFoundError: break
b=mods[0]
MATH=re.compile(r'[\sA-Za-z0-9.,;:×÷=+\-−–—/^()√·%°_\[\]{}|<>~≈≤≥\u207b\u2070\u00b9\u00b2\u00b3\u2074-\u2079\u2080-\u2089\u0391-\u03c9\u2206]*\Z')
def is_math_text(t):
    if not t.strip(): return True
    return bool(MATH.match(t)) and bool(re.search(r'[A-Za-z0-9]',t))
def is_math_tag(t):
    return bool(re.fullmatch(r'</?(sub|sup|i|b)>',t))
def flush(buf,out):
    if not buf: return
    txt=''.join(buf)
    if re.search(r'[A-Za-z0-9]',txt) and len(txt.strip())>=2:
        lead=len(txt)-len(txt.lstrip()); trail=len(txt)-len(txt.rstrip())
        core=txt.strip()
        out.append(txt[:lead]+f'\u202A{core}\u202C'+txt[len(txt)-trail:] if trail else txt[:lead]+f'\u202A{core}\u202C')
    else:
        out.append(txt)
    buf.clear()
def process(html):
    out=[];buf=[]
    for tok in re.split(r'(<[^>]+>)',html):
        if tok.startswith('<'):
            if is_math_tag(tok): buf.append(tok)
            else: flush(buf,out); out.append(tok)
        else:
            tok=re.sub(r'([A-Za-z\u03c1\u03c4\u03b8\u03b3])_([A-Za-z0-9]+)', lambda m: m.group(1)+''.join(SUB.get(c,c) for c in m.group(2)), tok)
            if is_math_text(tok): buf.append(tok)
            else: flush(buf,out); out.append(tok)
    flush(buf,out)
    return ''.join(out)

# FORMULA_ISOLATE: a formula sitting inside an Arabic sentence is still a formula.
# The text-node test above only isolates a node that is entirely math; this pass
# finds formula-shaped runs that carry an = and a + or − and no Arabic, and wraps
# each one in <bdi> so the renderer resolves its direction on its own.
FORMULA = re.compile(r'(?<![\w>])((?:[A-Za-z\u03b1-\u03c9\u0304\'\u00b2\u00b3\u2070-\u2079][\w\u0304\'\u00b2\u00b3\u2070-\u2079./()\[\]\u00d7\u00f7\u2212+\-\u2248 ]{0,40}=[\w\u0304\'\u00b2\u00b3\u2070-\u2079./()\[\]\u00d7\u00f7\u2212+\-\u2248 ]{1,40}))(?![\w<])')


def isolate_formulas(html):
    out = []
    for tok in re.split(r'(<[^>]+>)', html):
        if tok.startswith('<'):
            out.append(tok)
            continue
        def w(m):
            t = m.group(1).strip()
            if not t or re.search(r'[\u0621-\u064A]', t):
                return m.group(0)
            if not (re.search(r'[=\u2248]', t) and re.search(r'[+\u2212]', t)):
                return m.group(0)
            return '<bdi>%s</bdi>' % t
        out.append(FORMULA.sub(w, tok))
    return ''.join(out)

raw = isolate_formulas(''.join(b.PARTS))
SUB={'0':'₀','1':'₁','2':'₂','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','8':'₈','9':'₉'}
raw=re.sub(r'<sub>([a-zA-Z])</sub>', lambda m: m.group(1), raw)  # LETTERSUB
raw=re.sub(r'<sub>(\d)</sub>', lambda m: SUB[m.group(1)], raw)

# ---- chapter headings: h2 -> h1 so the running header follows the chapter ----
CH=re.compile(r'<h2 id="(c\d+)">(\d+) (.+?)</h2>')
def _ch(m): return '<h1 id="%s">%s. %s</h1>'%(m.group(1),m.group(2),m.group(3))
raw=CH.sub(_ch,raw)


FRONT = """
<h1 class="nobreak" style="break-before:page">ملاحظة عن الأكواد المصرية المتاحة</h1>
<p>هذه الموسوعة تُبنى من مصادر مفتوحة، ولا تعتمد على أي وصول مؤسسي. ولأن القارئ يحتاج أن يعرف أي مجال من مجالاتها مسنود بكود مصري وأيها ليس كذلك، فهذا بيان صريح بما هو متاح فعلاً في مكتبة العمل وما هو غائب.</p>
<table><caption style="caption-side:top;text-align:right;padding:6px 0;font-size:0.92em">النسخ المتاحة صور ممسوحة منتشرة على مدونة، وليست نسخاً من الجهة المُصدِرة.</caption><thead><tr><th>المجال</th><th>الكود</th><th>الحالة عندنا</th><th>القرار الوزاري</th></tr></thead><tbody>
<tr><td>محطات الرفع</td><td>كود 101، الجزء 1/101</td><td>متاح (نسخة مصورة)</td><td>لم يُقرأ في النسخة</td></tr>
<tr><td>معالجة مياه الصرف</td><td>كود 101، الجزء 2/101</td><td>متاح (نسخة مصورة)</td><td>166 لسنة 1997 (بحسب بيان المكتبة)</td></tr>
<tr><td>معالجة مياه الشرب</td><td>كود 101، الجزء 3/101</td><td>متاح (نسخة مصورة)</td><td>لم يُقرأ في النسخة</td></tr>
<tr><td>محطات رفع مياه الشرب</td><td>كود 101، الجزء 4/101</td><td>متاح (نسخة مصورة)</td><td>52 لسنة 1998 (بحسب بيان المكتبة)</td></tr>
<tr><td>شبكات المياه والصرف</td><td>كود 102 (نسخة 2010)</td><td>متاح (نسخة مصورة)</td><td>لم يُقرأ في النسخة</td></tr>
<tr><td>خطوط المواسير</td><td>كود 102 (خطوط المواسير)</td><td>متاح (نسخة مصورة)</td><td>لم يُقرأ في النسخة</td></tr>
<tr><td>ميكانيكا التربة والأساسات</td><td>كود 202، الأجزاء 1–10 و20 و22</td><td>متاح جزئياً؛ الأجزاء 11–19 غير متاحة ولا تُذكر ولا تُقتبس</td><td>129 لسنة 2001 (بحسب بيان المكتبة)</td></tr>
<tr><td>آبار المياه الجوفية</td><td>لا يوجد كود مصري متاح</td><td>غير متاح؛ يُنسب المحتوى إلى الكتاب أو الورقة التي جاء منها</td><td>—</td></tr>
<tr><td>الأمطار وتصريف مياه الأمطار</td><td>لا يوجد كود مصري متاح</td><td>غير متاح؛ يُنسب المحتوى إلى مصدره</td><td>—</td></tr>
<tr><td>جودة مياه الشرب (المعايير الحالية)</td><td>لا توجد نسخة حالية متاحة</td><td>غير متاح؛ لا تُقدَّم قيم حدية بلا مصدر</td><td>—</td></tr>
</tbody></table>
<p style="font-size:0.92em;color:#555">أرقام القرارات الوزارية في العمود الأخير منقولة عن مسح مكتبة العمل الذي قرأها من أغلفة النسخ، ولم تُقرأ مرة أخرى في نسخ العمل التي بين أيدينا.</p>
<div class="callout warn"><b>كيف تُذكر الأكواد في هذه الموسوعة.</b> النسخ المتاحة صور ممسوحة منتشرة على مدونة، وليست نسخاً من الجهة المُصدِرة، ولا تُوصف بأنها نسخة رسمية. يُذكر رقم الجزء والطبعة، ولا يُقال إنها نسخة رسمية من الجهة المُصدِرة، لأن النسخ المتاحة عندنا صور منتشرة على مدونة وليست نسخاً من المُصدِر. وأي قيمة حدية أو رقم بند لم يُقرأ في النسخة نفسها يُكتب بوصفه «يتطلب تحقق»، ولا يُخترع.</div>
"""

parts=process(raw)
toc=['<h1 id="toc" class="nobreak" style="break-before:page">المحتويات</h1><ul class="toc">']
for lvl,title,i in b.TOC:
    if re.fullmatch(r'c\d+',i):
        lvl=1; title=re.sub(r'^(\d+) ', r'\1. ', title)
    toc.append(f'<li class="l{lvl}"><a href="#{i}">{title}</a></li>')
toc.append('</ul>')
DOC=f"""<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>G0</title><style>{b.CSS}</style></head><body>
{b.COVER}{FRONT}{''.join(toc)}{parts}</body></html>"""
DOC=re.sub(r"\((\d{1,3})-(\d{1,3})\)", '<span dir="ltr">(\\1-\\2)</span>', DOC)

# ---- hyphenated number pairs (مثال 13-2, شكل 5-1, 3-2) must not be reordered by bidi ----
_SAVE=[]
def _prot(m):
    _SAVE.append(m.group(0)); return '\x00%d\x00'%(len(_SAVE)-1)
DOC=re.sub(r'<span dir="ltr">.*?</span>',_prot,DOC,flags=re.S)
PAIR=re.compile(r'(?<![\d\u0660-\u0669.\u2013\u2014-])(\d{1,4}(?:\.\d+)?)(\s*[\u2013\u2014-]\s*)(\d{1,4}(?:\.\d+)?)([A-Za-z])?(?![\d\u2013\u2014-]|\.\d)')
LINK=re.compile(r'(https?://\S+|10\.\d{4,5}/\S+|[\w.+-]+@[\w.-]+)')
def _pair_text(txt):
    # never wrap inside a link, a DOI or an address: a span there breaks the link text
    out=[]
    for part in LINK.split(txt):
        if LINK.fullmatch(part or ''):
            out.append(part)
        else:
            out.append(PAIR.sub(lambda m:'<span dir="ltr">%s%s%s%s</span>'%(m.group(1),m.group(2),m.group(3),m.group(4) or ''),part))
    return ''.join(out)
_chunks=re.split(r'(<[^>]+>)',DOC)
DOC=''.join(c if c.startswith('<') else _pair_text(c) for c in _chunks)
DOC=re.sub(r'\x00(\d+)\x00',lambda m:_SAVE[int(m.group(1))],DOC)


EXPR2=re.compile(r"(?<![\w.,])([√(\s]*\d[\d.,]*[⁰¹²³⁴⁵⁶⁷⁸⁹]*(?:\s*(?:[×÷/+]|[−-])\s*[√(\s]*\d[\d.,]*[⁰¹²³⁴⁵⁶⁷⁸⁹]*\)*)+(?:\s*=\s*\d[\d.,]*%?)?)(?![\w.,])")
def _expr_text(txt):
    out=[]
    for part in LINK.split(txt):
        if LINK.fullmatch(part or ''):
            out.append(part)
        else:
            out.append(EXPR2.sub(lambda m:('<span dir="ltr">%s</span>'%m.group(1))
                                 if ('+' in m.group(1) or '−' in m.group(1) or ' - ' in m.group(1))
                                 else m.group(1), part))
    return ''.join(out)
_chunks2=re.split(r'(<[^>]+>)',DOC)
DOC=''.join(c if c.startswith('<') else _expr_text(c) for c in _chunks2)

ARITH=re.compile(r"(?P<pre>[^=×÷/+\-−(]|^)(?P<expr>\d[\d.,]*(?:\s*[×/÷]\s*\d[\d.,]*)+\s*=\s*\d[\d.,]*%?)(?P<post>[^=×÷/+\-−)]|$)")
def _wrap(m):
    return m.group("pre")+'<span dir="ltr">'+m.group("expr")+'</span>'+m.group("post")
_head,_sep,_tail=DOC.partition('</style>')
DOC=_head+_sep+ARITH.sub(_wrap,_tail)
RAD=re.compile(r"(?P<pre>[^=×÷/+\-−(√]|^)(?P<expr>√\s*\d[\d.,]*(?:\s*=\s*\d[\d.,]*)?)(?P<post>[^=×÷/+\-−)]|$)")
DOC=_head+_sep+RAD.sub(_wrap,_tail)
open("g0.html","w",encoding="utf-8").write(DOC); print("built",len(DOC))
