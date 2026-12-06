# -*- coding: utf-8 -*-
"""فحص الإحالات: نظام مؤلف-سنة، على مستوى المجلد لا الفصل.

سبب وجوده: سجل المصادر في هذه الموسوعة على مستويين — مراجع في نهاية كل فصل،
وسجل مصادر مجمّع في الملحق ب، ومراجع مجمعة في الملحق و. فمقارنة الإحالة بفصلها
وحدها تُنتج إيجابيات كاذبة (إحالة صحيحة صفّها في الملحق). هنا يُبنى سجل المجلد
كله ثم تُطابَق كل إحالة عليه.

حاسم (يُسقط البناء لو صار بوابة):
  ١. إحالة في المتن لا يقابلها صف في المجلد كله.
  ٢. إحالة بمؤلف موجود وسنة تخالف سنته في السجل.
  ٣. مفتاح مكرر (نفس المؤلف ونفس السنة مرتين في السجل).
معلوماتي (لا يُسقط):
  ٤. صف مؤسسي بلا سنة (خريطة، تقرير خدمة، دليل بلا تاريخ إصدار).
  ٥. صف لم تُشِر إليه إحالة في المتن — السجل يوثّق ما قُرئ لا ما أُحيل إليه فقط.
"""
import re
import sys

TAG = re.compile(r"<[^>]+>")
CITE = re.compile(r"([A-Z][A-Za-z&.\- ]{1,60}?)\s*\((19|20)(\d\d)\)")
REF_YEAR = re.compile(r"\((19|20)(\d\d)\)")
BARE_YEAR = re.compile(r"(?<![0-9])(1[89]\d\d|20\d\d)(?![0-9])")
INSTIT = ("USGS", "FAO", "UNESCO", "RIGW", "NWRC", "RGWC", "ESA", "DWR",
          "Geotomo", "IS ", "TWRI", "Bulletin", "Book", "Fact Sheet", "Code")


def plain(s):
    return TAG.sub(" ", s)


def tokens(name):
    name = name.replace("&amp;", "&").replace("&", " ")
    parts = re.split(r"[^A-Za-z\u0600-\u06FF]+", name)
    stop = {"and", "the", "of", "de", "van", "der", "al", "et", "for", "in"}
    return {p.lower() for p in parts if len(p) > 2 and p.lower() not in stop}


def year_of(t):
    m = REF_YEAR.search(t)
    if m:
        return m.group(1) + m.group(2)
    m = BARE_YEAR.search(t)
    if m:
        return m.group(1)
    return None


def is_appendix(seg):
    head = re.search(r'<h1 class="chap"[^>]*>(.*?)</h1>', seg, re.S)
    t = plain(head.group(1)) if head else ""
    return ("سجل المصادر" in t) or ("المراجع" in t)


def chapters(html):
    idx = [m.start() for m in re.finditer(r'<h1 class="chap"', html)]
    out = []
    for k, i in enumerate(idx):
        j = idx[k + 1] if k + 1 < len(idx) else len(html)
        out.append(html[i:j])
    return out


def _row(t, src):
    t = re.sub(r"\s+", " ", t).strip()
    y = year_of(t)
    m = REF_YEAR.search(t) or BARE_YEAR.search(t)
    name = t[:m.start()].strip() if m else t
    return dict(text=t, name=name, year=y, toks=tokens(name), src=src)


def registers(seg, appendix=False):
    out = []
    for ul in re.findall(r'<ul class="refs">(.*?)</ul>', seg, re.S):
        for li in re.findall(r"<li>(.*?)</li>", ul, re.S):
            out.append(_row(plain(li), "مراجع الفصل"))
    for tb in re.findall(r'<table class="t">(.*?)</table>', seg, re.S):
        cap = re.search(r"<caption>(.*?)</caption>", tb, re.S)
        capt = plain(cap.group(1)) if cap else ""
        if "سجل المصادر" not in capt:
            continue          # جدول قاموس أو مصفوفة، ليس سجل مصادر
        for tr in re.findall(r"<tr>(.*?)</tr>", tb, re.S):
            tds = re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S)
            if not tds:
                continue
            t = plain(tds[0])
            if len(t.strip()) > 6:
                out.append(_row(t, "سجل المصادر"))
    # توثيق المصادر داخل المتن: فصول تُوثّق مصادرها في قائمة مرقّمة داخل فقرة
    # («1. Thanh et al. (2022) ... الحالة: مُتحقق منها») لا في ul.refs.
    for para in re.findall(r"<p>(.*?)</p>", seg, re.S):
        t = plain(para)
        if not re.search(r"(?:^|\s)\d+\.\s+[A-Z]", t):
            continue
        for m in CITE.finditer(t):
            nm = m.group(1).strip()
            if tokens(nm):
                out.append(dict(text=nm, name=nm, year=m.group(2) + m.group(3),
                                toks=tokens(nm), src="توثيق المصادر في المتن"))
    if appendix:
        for p in re.findall(r"<p>(.*?)</p>", seg, re.S):
            t = plain(p)
            for m in CITE.finditer(t):
                nm = m.group(1).strip()
                if tokens(nm):
                    out.append(dict(text=nm, name=nm, year=m.group(2) + m.group(3),
                                    toks=tokens(nm), src="المراجع المجمعة"))
    # صف مشتق من فقرة توثيق لا يُضاف إن كان المرجع نفسه مسجّلًا في ul.refs
    # أو في جدول السجل: هذه إضافة تغطية، لا صف ثانٍ.
    solid = {(frozenset(r["toks"]), r["year"]) for r in out if r["src"] != "توثيق المصادر في المتن"}
    out = [r for r in out
           if r["src"] != "توثيق المصادر في المتن" or (frozenset(r["toks"]), r["year"]) not in solid]
    return out


def citations(seg):
    body = re.sub(r'<ul class="refs">.*?</ul>', " ", seg, flags=re.S)
    t = plain(body)
    out = []
    for m in CITE.finditer(t):
        name = m.group(1).strip()
        if not tokens(name):
            continue
        out.append(dict(name=name, year=m.group(2) + m.group(3), toks=tokens(name), raw=m.group(0)))
    return out


def check(html, verbose=True):
    chs = chapters(html)
    rep = dict(chapters=len(chs), refs=0, cites=0, refs_app=0,
               no_row=[], unused=[], dup=[], no_year=[], bad_year=[])
    rows = []
    for ci, seg in enumerate(chs, 1):
        app = is_appendix(seg)
        for r in registers(seg, appendix=app):
            r["ch"] = ci
            rows.append(r)
            if r["src"] != "مراجع الفصل":
                rep["refs_app"] += 1
    rep["refs"] = len(rows)
    cites = []
    for ci, seg in enumerate(chs, 1):
        for c in citations(seg):
            c["ch"] = ci
            cites.append(c)
    rep["cites"] = len(cites)

    seen = {}
    for r in rows:
        if r["year"] is None:
            rep["no_year"].append((r["ch"], r["text"][:60]))
            continue
        key = (r["ch"], frozenset(r["toks"]), r["year"])
        if key in seen:
            rep["dup"].append((r["ch"], r["text"][:60]))
        seen[key] = r

    used = set()
    for c in cites:
        hit = None
        for k, r in enumerate(rows):
            if not r["toks"] or not r["year"]:
                continue
            if c["toks"] & r["toks"]:
                if r["year"] == c["year"]:
                    hit = ("ok", k)
                    break
                hit = hit if hit is not None else ("year", k)
        if hit is None:
            rep["no_row"].append((c["ch"], c["raw"][:70]))
        elif hit[0] == "ok":
            used.add(hit[1])
        else:
            rep["bad_year"].append((c["ch"], c["raw"][:50], rows[hit[1]]["year"]))
    for k, r in enumerate(rows):
        if k not in used:
            rep["unused"].append((r["ch"], r["text"][:60]))

    if verbose:
        print("فصول: %d | صفوف سجل: %d (منها %d في الملاحق) | إحالات متن: %d"
              % (rep["chapters"], rep["refs"], rep["refs_app"], rep["cites"]))
        print("  حاسم — إحالة بلا صف في المجلد كله: %d" % len(rep["no_row"]))
        for x in rep["no_row"][:8]:
            print("     ", x)
        print("  حاسم — سنة تخالف سنة المؤلف في السجل: %d" % len(rep["bad_year"]))
        for x in rep["bad_year"][:5]:
            print("     ", x)
        print("  حاسم — مفتاح مكرر: %d" % len(rep["dup"]))
        for x in rep["dup"][:5]:
            print("     ", x)
        print("  معلوماتي — صف بلا سنة: %d" % len(rep["no_year"]))
        for x in rep["no_year"][:5]:
            print("     ", x)
        print("  معلوماتي — صف غير مُشار إليه في المتن: %d" % len(rep["unused"]))
    return rep


if __name__ == "__main__":
    p = sys.argv[1] if len(sys.argv) > 1 else "/downloads/gw_vol2_figs/vol.html"
    rep = check(open(p, encoding="utf-8").read())
    gate = len(rep["no_row"]) + len(rep["dup"]) + len(rep["bad_year"])
    print("  المجموع الحاسم: %d" % gate)
    sys.exit(1 if gate else 0)
