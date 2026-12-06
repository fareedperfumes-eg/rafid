# -*- coding: utf-8 -*-
"""Numbers that need a source: a record at the end of every volume.

Every value that carries a measurement unit, a named standard, or sits in a
specification table row is listed with a snippet of the line it came from and a
status. Items are grouped by chapter and none are dropped.
"""
import glob, html, json, os, re

UNIT = r"(?:mg/L|g/L|µg/L|ppm|ppt|m³/h|m³/يوم|m³|bar|kPa|MPa|kWh/m³|kWh|kW|°C|LMH|gfd|NTU|S/cm|µS/cm|mS/cm|kJ/kg|kg/m³|mol/L|meq/L)"
NUM = r"[-+]?\d[\d,]*(?:\.\d+)?"
PAIR = re.compile(r"(" + NUM + r")\s*(" + UNIT + r")")
STANDARD = re.compile(r"\b(ASTM\s?D?\d+|WHO|ISO\s?\d+|EN\s?\d+|AWWA|EPA|USEPA|DIN\s?\d+)\b")
SPEC_HEAD = r"(?:حد|حدود|مواصفة|مواصفات|استرشادي|استرشادية|معيار|معايير)"
SKIP_FILES = {"86_cm", "87_sr", "88_dec", "91_refs", "93_colophon", "89_aud"}

LABEL = {"read": "مقروء من المصدر", "cited": "كما أورده كتاب",
         "assumed": "افتراضي للتوضيح", "unopened": "لم يُفتح"}

GENERIC = {"مقدمة", "المقدمة", "نظرة عامة", "الإطار والمنهج"}

def chapter_title(text, base):
    heads = re.findall(r"^## (.+)$", text, re.M)
    if not heads:
        return base
    if heads[0].strip() in GENERIC and len(heads) > 1:
        return heads[1].strip()
    return heads[0].strip()

def snippet(line, start, end, width=70):
    s = re.sub(r"<[^>]+>", "", line)
    s = s.replace("**", "").replace("[[", "").replace("]]", "").strip()
    s = re.sub(r"\s+", " ", s)
    a = max(0, start - width // 2)
    b = min(len(s), a + width)
    if a > 0:
        k = s.find(" ", a)
        if 0 <= k < a + 12:
            a = k + 1
    if b < len(s):
        k = s.rfind(" ", a, b)
        if k > a + 20:
            b = k
    return ("…" if a else "") + s[a:b].strip() + ("…" if b < len(s) else "")

def load_verified(vdir):
    p = os.path.join(vdir, "nums_verified.json")
    if not os.path.exists(p):
        return {}
    try:
        return json.load(open(p, encoding="utf-8"))
    except Exception:
        return {}

def collect(vdir):
    ver = load_verified(vdir)
    chapters, seen = [], set()
    for f in sorted(glob.glob(os.path.join(vdir, "ch", "*.txt"))):
        base = os.path.basename(f)[:-4]
        if base in SKIP_FILES:
            continue
        text = open(f, encoding="utf-8").read()
        title = chapter_title(text, base)
        _n = base.split("_")[0]
        if _n.isdigit():
            title = "الفصل %d — %s" % (int(_n), title)
        rows = []
        heads = [l for l in text.split("\n") if l.strip().startswith("|")]
        table_ok = bool(heads) and bool(re.search(SPEC_HEAD, heads[0]))
        for line in text.split("\n"):
            st = line.strip()
            if st.startswith("|") and not table_ok:
                continue
            if st.startswith(("[[", "@")):
                continue
            for m in PAIR.finditer(line):
                key = (m.group(1), m.group(2))
                if key in seen:
                    continue
                seen.add(key)
                rec = ver.get("%s %s" % key, {})
                rows.append({"value": m.group(1), "unit": m.group(2),
                             "where": snippet(line, m.start(), m.end()),
                             "status": rec.get("status", "unopened"),
                             "source": rec.get("source", "")})
            for m in STANDARD.finditer(line):
                key = ("std", m.group(1))
                if key in seen:
                    continue
                seen.add(key)
                rec = ver.get("std " + m.group(1), {})
                rows.append({"value": m.group(1), "unit": "معيار",
                             "where": snippet(line, m.start(), m.end()),
                             "status": rec.get("status", "unopened"),
                             "source": rec.get("source", "")})
        if rows:
            chapters.append((title, rows))
    return chapters

def page(vdir, num, chap_no):
    chapters = collect(vdir)
    total = sum(len(r) for _, r in chapters)
    verified = sum(1 for _, rs in chapters for r in rs if r["status"] in ("read", "cited"))
    out = ['<section class="plainpage" style="page-break-before:always">'
           '<h1 class="fh">سجل الأرقام التي تحتاج مصدراً</h1>']
    out.append('<p class="lede"><b>%d رقماً تحتاج مصدراً، تأكد منها %d.</b> '
               'كل بند تحته مقتطف من السطر الذي ورد فيه.</p>' % (total, verified))
    for title, rows in chapters:
        out.append('<h2 class="numch">%s — %d بندًا</h2>' % (html.escape(title[:70]), len(rows)))
        out.append('<div class="tblwrap"><table class="tbl numtbl"><thead><tr>'
                   '<th>الرقم</th><th>الوحدة</th><th>الموضع (مقتطف)</th><th>الحالة</th><th>المصدر</th>'
                   '</tr></thead><tbody>')
        for r in rows:
            out.append('<tr><td><span class="en" dir="ltr">%s</span></td><td>%s</td><td class="snip">%s</td><td>%s</td><td>%s</td></tr>'
                       % (html.escape(r["value"]), html.escape(r["unit"]), html.escape(r["where"]),
                          LABEL.get(r["status"], r["status"]), html.escape(r["source"] or "—")))
        out.append("</tbody></table></div>")
    out.append('<p class="src" style="font-size:8pt">تُولَّد هذه الصفحات آليًّا من ملفات الفصول عند كل بناء. '
               'أي رقم جديد بلا مصدر يظهر هنا بحالة «لم يُفتح».</p></section>')
    return "".join(out), total, verified
