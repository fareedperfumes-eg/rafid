# -*- coding: utf-8 -*-
import re, os, sys, glob, html, subprocess, json
sys.path.insert(0, "/downloads/v4")
import figs, figs_fix, figs4
from cover import cover_svg

ROOT = "/downloads/v4"
AR_NUM = ["", "الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر", "الحادي عشر", "الثاني عشر", "الثالث عشر", "الرابع عشر"]
BOX = {
    "info": ("معلومة هندسية", "info"), "tip": ("نصيحة مهندس الموقع", "tip"), "eq": ("معادلة مهمة", "eq"),
    "ex": ("مثال محلول", "ex"), "warn": ("تحذير هندسي", "warn"), "err": ("خطأ شائع", "err"),
    "q": ("سؤال مقابلة", "q"), "app": ("تطبيق عملي", "app"), "obj": ("أهداف التعلم", "obj"), "sum": ("ملخص الفصل", "sum"),
    "rq": ("أسئلة المراجعة", "rq"), "note": ("ملاحظة", "note"),
    "res": ("أحدث الأبحاث", "res"), "eg": ("مثال مصري", "eg"), "sr": ("سجل المصادر", "sr"), "cm": ("مصفوفة الادعاء والمصدر", "cm"),
}
# ---------------------------------------------------------------- inline helpers
LATIN = re.compile(r"(?<![A-Za-z0-9_])[A-Za-z0-9µΩΔπρσμηαβγλτ°±≈≤≥<>×−÷‰][A-Za-z0-9µΩΔπρσμηαβγλτ°±≈≤≥<>×−÷‰\.,/%&+\-–:=′'’²³⁺⁻₀₁₂₃₄₅₆₇₈₉⁰¹⁴⁵⁶⁷⁸⁹·∙ ]*")


def wrap_latin(text):
    parts = re.split(r"(<[^>]+>|&[#a-zA-Z0-9]+;)", text)
    out = []
    for seg in parts:
        if (seg.startswith("<") and seg.endswith(">")) or (seg.startswith("&") and seg.endswith(";") and len(seg) < 9):
            out.append(seg); continue
        def rep(m):
            t = m.group(0)
            core = t.rstrip(" .,:-–")
            tail = t[len(core):]
            nowrap = ';white-space:nowrap' if (len(core) <= 18 and '-' in core) else ''
            return f'<span class="en" dir="ltr" style="unicode-bidi:isolate{nowrap}">{core}</span>{tail}'
        out.append(LATIN.sub(rep, seg))
    return "".join(out)



GRP = r"\((?:[^()<>]|\([^()<>]{0,20}\)){0,40}\)"
# SYM: an expression can start with a symbol, not only a digit. "ΔP × (Q_مرجع ÷ Q_مقاس)²"
# used to miss the detector entirely, so the cell printed with the × pushed to the
# far left. A symbol is a short Latin/Greek token with an optional Arabic subscript.
SYM = r"(?:[A-Za-z\u0394][A-Za-z0-9]{0,3}(?:_[\u0600-\u06FFA-Za-z0-9]{1,14})?)(?:[\u00b2\u00b3])?"
OPS = r"[\u00d7\u00f7\u00b7*/\u2212+]"
OPERAND = r"(?:\u221a\s*(?:\d[\d,]*(?:\.\d+)?|" + GRP + r")|\d[\d,]*(?:\.\d+)?|" + GRP + r"|" + SYM + r")"
ARITH_RE = re.compile(r"(?<![A-Za-z0-9_<>])(" + OPERAND + r"(?:(?:\s*" + OPS + r"\s*|\s*=\s*)" + OPERAND + r")*)(?![A-Za-z0-9_])")

def _arith_sub(m):
    s = m.group(1)
    if not re.search(OPS + r"|=", s):
        return s
    return '<span class="arith" dir="ltr">' + s + '</span>'


def isolate_arith(t):
    parts = re.split(r"(<[^>]+>)", t)
    out = []
    for seg in parts:
        if seg.startswith("<") and seg.endswith(">"):
            out.append(seg); continue
        # URLGUARD: never cut a URL. A span inside a URL splits the link in the
        # PDF text layer, so a copied or searched address comes out broken.
        for piece in re.split(r"(https?://\S+)", seg):
            if piece.startswith("http"):
                out.append(piece); continue
            out.append(ARITH_RE.sub(_arith_sub, piece))
    return "".join(out)


REF_RE = re.compile(r"(?<![\d.,])(?<!\d[-\u2012\u2013\u2014\u2015\u2212])(\d{1,4}(?:\.\d+)?[A-Za-z]?)\s*[-\u2012\u2013\u2014\u2015\u2212]\s*(\d{1,4}(?:\.\d+)?[A-Za-z]?)(?![\d.,])(?![-\u2012\u2013\u2014\u2015\u2212]\d)")

def isolate_refs(t):
    """Keep a number-dash-number reference in one LTR run: 13-2, not 2-13.

    Every dash kind counts here: hyphen, figure dash, en dash, em dash and the
    minus sign. A class that misses one of them counts zero pairs and hides the
    defect it was written to catch. The matched dash character is preserved:
    rewriting every pair with a hyphen would turn a subtraction into a range
    and an en-dash range into a hyphen.
    """
    parts = re.split(r"(<[^>]+>)", t)
    out = []
    for seg in parts:
        if seg.startswith("<") and seg.endswith(">"):
            out.append(seg); continue
        for piece in re.split(r"(https?://\S+)", seg):
            if piece.startswith("http"):
                out.append(piece); continue
            out.append(REF_RE.sub(lambda m: '<span class="nref" dir="ltr">' + m.group(1) + re.search(r"[-\u2012\u2013\u2014\u2015\u2212]", m.group(0)).group(0) + m.group(2) + '</span>', piece))
    return "".join(out)

def inline(t, refs):
    # BDISTRIP: an author-written <bdi> around an identifier nests isolation and
    # the digits fall out of the text layer. Drop the tag and let wrap_latin put
    # the whole identifier in one isolated span.
    t = re.sub(r"</?bdi[^>]*>", "", t)
    t = re.sub(r"&(?![#a-zA-Z0-9]+;)", "&amp;", t)
    t = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t)
    # ITALIC_MARK: single-asterisk emphasis -> <i>, only when the span looks like text
    t = re.sub(r"(?<![\*\w])\*([^*\n]{1,300}?)\*(?![\*\w])", lambda m: ("<i>"+m.group(1)+"</i>") if re.search(r"[\u0600-\u06FF]", m.group(1)) and not re.search(r"[=×÷<>]", m.group(1)) else m.group(0), t)
    t = isolate_arith(t)
    t = re.sub(r"\{(fig|tab|eq):([A-Za-z0-9_\-]+)\}", lambda m: refs.get(m.group(1) + ":" + m.group(2), "؟؟"), t)
    # NOWRAPURL: a short address is kept on one line so a copy never gets a
    # break inside it; a long one is allowed to wrap rather than overflow.
    t = re.sub(r"(?<![\"'>=])(https?://[^\s<)،]+)", lambda m: ('<a class="url"%s href="%s">%s</a>' % (' style="white-space:nowrap"' if len(m.group(1)) <= 48 else '', m.group(1), m.group(1))), t)
    return wrap_latin(isolate_refs(t))


# ---------------------------------------------------------------- parse
class Book:
    def __init__(self):
        self.chapters = []   # (num, ar, en, lines)
        self.refs = {}
        self.toc = []        # (level, id, title)
        self.counters = {}

    def load(self):
        for f in sorted(glob.glob(f"{ROOT}/ch/[0-9][0-9]*.txt")):
            lines = open(f, encoding="utf-8").read().split("\n")
            head = lines[0]
            m = re.match(r"@chapter\s+(\d+)\s*\|\s*(.+?)\s*\|\s*(.+)", head)
            if m:
                self.chapters.append((int(m.group(1)), m.group(2), m.group(3), lines[1:], f))
            else:
                m = re.match(r"@part\s+(\w+)\s*\|\s*(.+?)\s*\|\s*(.+)", head)
                self.chapters.append((m.group(1), m.group(2), m.group(3), lines[1:], f))
        self.prescan()

    def prescan(self):
        for num, ar, en, lines, f in self.chapters:
            if not isinstance(num, int):
                continue
            nf = nt = ne = 0
            for ln in lines:
                m = re.match(r"\[\[fig:([A-Za-z0-9_\-]+)\|", ln)
                if m:
                    nf += 1; self.refs["fig:" + m.group(1)] = f'<a href="#fig-{m.group(1)}">الشكل <span class="nref" dir="ltr">{num}-{nf}</span></a>'
                m = re.match(r"\[\[table:([A-Za-z0-9_\-]+)\|", ln)
                if m:
                    nt += 1; self.refs["tab:" + m.group(1)] = f'<a href="#tab-{m.group(1)}">الجدول <span class="nref" dir="ltr">{num}-{nt}</span></a>'
                m = re.match(r"\[\[eq:([A-Za-z0-9_\-]+)\]\]", ln)
                if m:
                    ne += 1; self.refs["eq:" + m.group(1)] = f'<a href="#eq-{m.group(1)}">المعادلة (<span class="nref" dir="ltr">{num}-{ne}</span>)</a>'
                elif re.match(r"\[\[eq\]\]", ln):
                    ne += 1

    # block renderer
    def blocks(self, lines, num, ctx):
        out = []
        i = 0
        para = []

        def flush():
            nonlocal para
            if para:
                out.append("<p>" + inline(" ".join(para), self.refs) + "</p>")
                para = []

        while i < len(lines):
            ln = lines[i]
            s = ln.strip()
            if not s:
                flush(); i += 1; continue
            if s.startswith("[[box:"):
                flush()
                m = re.match(r"\[\[box:(\w+)(?:\|(.*?))?\]\]", s)
                typ, title = m.group(1), m.group(2)
                j = i + 1; body = []
                while not lines[j].strip().startswith("[[/box]]"):
                    body.append(lines[j]); j += 1
                lab = BOX[typ][0]
                if title:
                    title = re.sub(r'^'+re.escape(lab)+r'\s*[:\-]?\s*', '', title).strip() or None
                head = f'<div class="bh">{lab}' + (f' <span class="bt">· {inline(title, self.refs)}</span>' if title else "") + "</div>"
                out.append(f'<div class="box {typ}">{head}<div class="bb">{self.blocks(body, num, ctx)}</div></div>')
                i = j + 1; continue
            if s.startswith("[[fig:"):
                flush()
                m = re.match(r"\[\[fig:([A-Za-z0-9_\-]+)\|(.*?)(?:\|\|(.*?))?\]\]", s)
                key, cap, src = m.group(1), m.group(2), m.group(3)
                ctx["nf"] += 1
                svg = figs.FIGS[key]()
                out.append(f'<figure id="fig-{key}">{svg}<figcaption><b>الشكل <span class="nref" dir="ltr">{num}-{ctx["nf"]}</span></b> · {inline(cap, self.refs)}'
                           + (f'<div class="src">المصدر: {inline(src, self.refs)}</div>' if src else '<div class="src">رسم توضيحي أصلي أعدّه فريق التحرير لأغراض تعليمية.</div>') + "</figcaption></figure>")
                i += 1; continue
            if s.startswith("[[table:"):
                flush()
                m = re.match(r"\[\[table:([A-Za-z0-9_\-]+)\|(.*?)(?:\|\|(.*?))?\]\]", s)
                key, cap, src = m.group(1), m.group(2), m.group(3)
                ctx["nt"] += 1
                j = i + 1; rows = []
                while not lines[j].strip().startswith("[[/table]]"):
                    if lines[j].strip().startswith("|"):
                        rows.append(lines[j].strip())
                    j += 1
                tb = ["<table>"]
                hdr = True
                for r in rows:
                    cells = [c.strip() for c in r.strip("|").split("|")]
                    if all(re.fullmatch(r":?-{2,}:?", c) for c in cells):
                        continue
                    tag = "th" if hdr else "td"
                    if hdr:
                        tb.append("<thead>")
                    # CELLLTR: a cell with no Arabic in it is an all-Latin block;
                    # inside an RTL table it must be laid out left to right as a
                    # whole, or its pieces print in reverse order.
                    def cell(c):
                        lat = "" if re.search(r"[\u0600-\u06FF]", c) else ' dir="ltr" style="text-align:left"'
                        return f"<{tag}{lat}>{inline(c, self.refs)}</{tag}>"
                    tb.append("<tr>" + "".join(cell(c) for c in cells) + "</tr>")
                    if hdr:
                        tb.append("</thead><tbody>"); hdr = False
                tb.append("</tbody></table>")
                keep = " keep" if len(rows) <= 11 else ""
                out.append(f'<div class="tblwrap{keep}" id="tab-{key}"><div class="tcap"><b>الجدول <span class="nref" dir="ltr">{num}-{ctx["nt"]}</span></b> · {inline(cap, self.refs)}</div>{"".join(tb)}'
                           + (f'<div class="src">المصدر: {inline(src, self.refs)}</div>' if src else "") + "</div>")
                i = j + 1; continue
            if s.startswith("[[eq"):
                flush()
                if s.startswith("[[eqx]]"):
                    j = i + 1; body = []
                    while not lines[j].strip().startswith("[[/eqx]]"):
                        body.append(lines[j].strip()); j += 1
                    out.append('<div class="eqrow"><div class="eqn" dir="ltr">' + "<br/>".join(body) + '</div></div>')
                    i = j + 1; continue
                m = re.match(r"\[\[eq(?::([A-Za-z0-9_\-]+))?\]\]", s)
                key = m.group(1)
                ctx["ne"] += 1
                j = i + 1; body = []
                while not lines[j].strip().startswith("[[/eq]]"):
                    body.append(lines[j].strip()); j += 1
                idattr = f' id="eq-{key}"' if key else ""
                out.append(f'<div class="eqrow"{idattr}><div class="eqn" dir="ltr">' + "<br/>".join(body) + f'</div><div class="eqno">(<span class="nref" dir="ltr">{num}-{ctx["ne"]}</span>)</div></div>')
                i = j + 1; continue
            if s.startswith("[[refs]]"):
                flush()
                j = i + 1; items = []; prose = []
                while not lines[j].strip().startswith("[[/refs]]"):
                    t = lines[j].strip()
                    if t.startswith("-"):
                        items.append(t[1:].strip())
                    elif t:
                        # REFPROSE: a line in a bibliography block that is not a
                        # bullet used to be skipped without a word and never
                        # reached the page. It is content: print it, one element
                        # per line, and let dropcheck count it.
                        prose.append(t)
                    j += 1
                if prose:
                    out.append("".join('<p class="refline" style="font-size:9.5pt;line-height:1.7">' + inline(t, self.refs) + "</p>" for t in prose))
                out.append('<ol class="refs" dir="ltr">' + "".join(f"<li>{self.ref_item(t)}</li>" for t in items) + "</ol>")
                i = j + 1; continue
            if s.startswith("### "):
                flush(); out.append(f'<h3>{inline(s[4:], self.refs)}</h3>'); i += 1; continue
            if s.startswith("## "):
                flush()
                ctx["ns"] += 1
                hid = f"s{num}-{ctx['ns']}"
                title = s[3:]
                if isinstance(num, int):
                    tlabel = f"{num}.{ctx['ns']}"
                    tname = f"{tlabel}  {re.sub(r'<[^>]+>', '', title)}"
                else:
                    tlabel = ""
                    tname = re.sub(r'<[^>]+>', '', title)
                self.toc.append((2, hid, tname))
                out.append(f'<h2 id="{hid}"><span class="hn">{tlabel}</span>{inline(title, self.refs)}</h2>'); i += 1; continue
            if s.startswith("- ") or re.match(r"\d+\.\s", s):
                flush()
                ordered = not s.startswith("- ")
                items = []
                while i < len(lines) and (lines[i].strip().startswith("- ") or re.match(r"\d+\.\s", lines[i].strip())):
                    t = lines[i].strip()
                    t = t[2:] if t.startswith("- ") else re.sub(r"^\d+\.\s", "", t)
                    items.append(t); i += 1
                tag = "ol" if ordered else "ul"
                out.append(f"<{tag}>" + "".join(f"<li>{inline(t, self.refs)}</li>" for t in items) + f"</{tag}>")
                continue
            if s.startswith("<"):
                flush(); out.append(s); i += 1; continue
            para.append(s); i += 1
        flush()
        return "".join(out)

    def ref_item(self, t):
        t = html.escape(t, quote=False)
        # REFIDNOWRAP: a source id must stay one searchable token in the text layer
        t = re.sub(r"(V\d-SR-\d{2,3})", r'<span class="en" dir="ltr" style="unicode-bidi:isolate;white-space:nowrap">\1</span>', t)
        t = re.sub(r"(https?://[^\s<]+)", lambda m: f'<a class="url" href="{m.group(1).rstrip(".,;")}">{m.group(1).rstrip(".,;")}</a>', t)
        return t

    def render_chapter(self, num, ar, en, lines):
        ctx = {"nf": 0, "nt": 0, "ne": 0, "ns": 0}
        cid = f"ch{num}"
        self.toc.append((1, cid, f"الفصل {AR_NUM[num]}: {ar}"))
        head = (f'<section class="chapter" id="{cid}"><div class="chead"><div class="cnum">الفصل {AR_NUM[num]}</div>'
                f'<h1>{ar}</h1><div class="cen" dir="ltr">Chapter {num} · {en}</div></div>')
        return head + self.blocks(lines, num, ctx) + "</section>"


CSS = open(f"{ROOT}/style.css", encoding="utf-8").read()


def build_html(page_map=None, vol_head=None):
    bk = Book(); bk.load()
    body_parts = []
    specials = {}
    for num, ar, en, lines, f in bk.chapters:
        if isinstance(num, int):
            body_parts.append(("ch", num, bk.render_chapter(num, ar, en, lines)))
        else:
            specials[num] = (ar, en, lines)
    toc_entries = list(bk.toc)
    return bk, body_parts, specials, toc_entries


def toc_html(entries, page_map, extra_front, extra_back):
    rows = []
    def row(level, hid, title, cls=""):
        pg = page_map.get(hid, "") if page_map else ""
        rows.append(f'<a class="trow l{level} {cls}" href="#{hid}"><span class="tt">{wrap_latin(html.escape(title))}</span><span class="td"></span><span class="tp">{pg}</span></a>')
    for hid, t in extra_front:
        row(1, hid, t, "front")
    for lvl, hid, t in entries:
        row(lvl, hid, t)
    for hid, t in extra_back:
        row(1, hid, t, "back")
    return '<div class="toc">' + "".join(rows) + "</div>"
