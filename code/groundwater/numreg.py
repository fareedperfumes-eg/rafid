# -*- coding: utf-8 -*-
"""سجل الأرقام التي تحتاج مصدرًا: يتولد من نفس HTML المجلد عند كل بناء.

يقرأ أربعة أسطح: فقرات النثر، وخلايا الجداول، وصناديق الأمثلة والملاحظات، والأشكال (تُعدّ ولا تُسجَّل أرقامها).
كل رقم مصحوب بوحدة أو نسبة يُسجَّل بموضعه وحالته:
  - مقروء من المصدر  : يحمل وسمًا مثل [ب٣] يفتح إلى مدخل في سجل المصادر فيه الكتاب والصفحة.
  - كما أورده كتاب   : الجملة تسمّي كتابًا أو صفحة بلا وسم.
  - افتراضي للتوضيح  : داخل صندوق مثال، أو الجملة توسمه افتراضيًّا.
  - لم يُفتح         : لا أثر لمصدر — يظهر لوحده.
  - وسم بلا مدخل     : وسم موجود ورمزه غير موجود في سجل المصادر (عيب ظاهر لا يُطمس).
"""
import re

TAG = re.compile(r"<[^>]+>")
AR_DIGITS = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")

UNITS = (r"(?:%|٪|ملم|مم|سم|كم|كيلومتر|م(?:[²³]|[23])?\s*/\s*(?:يوم|ساعة|ث|ثانية)|"
         r"م(?:[²³]|[23])|متر(?:ًا|ا|ين)?|كجم|كغ|طن|لتر|ملغ|ppm|بوصة|"
         r"بار|كيلوباسكال|ميجاباسكال|باسكال|درجة|سنة|سنوات|يوم|أيام|ساعة|دقيقة|ثانية|"
         r"ل\s*/\s*ث|ل\s*/\s*يوم|نيوتن|هكتار|فدان)")

NUMU = re.compile(r"(?<![\d.,])(\d+(?:[.,]\d+)?)\s*(" + UNITS + r")(?![ء-ي])")
TAGRE = re.compile(r"\[\s*ب\s*([0-9٠-٩]+)\s*\]")
ATTRIB_BOOK = re.compile(r"(كما ورد|كما أورد|أورده|أوردها|في كتاب|كتاب\s+[ء-ي]|ص\s*\d+|طبعة|بحسب\s+[ء-ي])")
ATTRIB_READ = re.compile(r"(قُرئ|قرئ|قرأت|نص المصدر|بالنص الأصلي)")
ASSUM = re.compile(r"افتراضي")


def spans_of(html, opener):
    """مواضع كل عنصر يبدأ بـopener وينتهي بـ</div> بحساب تداخل div الحقيقي."""
    out, pos = [], 0
    while True:
        i = html.find(opener, pos)
        if i < 0:
            break
        j = html.find('>', i) + 1
        depth = 1
        while depth and j < len(html):
            nd = html.find('<div', j)
            nc = html.find('</div>', j)
            if nc < 0:
                break
            if nd >= 0 and nd < nc:
                depth += 1
                j = nd + 4
            else:
                depth -= 1
                j = nc + 6
        out.append((i, j))
        pos = j
    return out


def plain(s):
    s = TAG.sub(" ", s)
    s = s.replace("&nbsp;", " ").replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">")
    return re.sub(r"\s+", " ", s).strip()


def mask(html):
    for pat in ('<div class="box ', '<div class="fig"'):
        for a, b in spans_of(html, pat):
            html = html[:a] + " " * (b - a) + html[b:]
    return html


def chapters(html):
    out = []
    for p in re.split(r'(?=<h1 class="chap")', html):
        m = re.match(r'<h1 class="chap"[^>]*id="([^"]+)"[^>]*>(.*?)</h1>', p, re.S)
        if not m:
            continue
        mm = re.match(r"CH(\d+)$", m.group(1))
        if not mm:
            continue
        body = re.sub(r'<span class="num">.*?</span>', "", m.group(2), flags=re.S)
        out.append((mm.group(1), plain(body), p))
    return out


def register_map(html):
    """رمز ← (الكتاب، الموضع) من جدول سجل المصادر في الملحق ب."""
    m = {}
    for cap, body in re.findall(r"<table[^>]*>\s*<caption>(.*?)</caption>(.*?)</table>", html, re.S):
        if "سجل المصادر" not in plain(cap):
            continue
        for row in re.findall(r"<tr>(.*?)</tr>", body, re.S):
            cells = [plain(c) for c in re.findall(r"<td[^>]*>(.*?)</td>", row, re.S)]
            if len(cells) < 2:
                continue
            k = cells[0].translate(AR_DIGITS)
            kk = re.match(r"^ب\s*(\d+)$", k)
            if kk:
                m[kk.group(1)] = (cells[1], cells[3] if len(cells) > 3 else "")
    return m


def status_of(text, regmap, default="لم يُفتح"):
    """(الحالة، المرجع) من نص الخلية أو الفقرة أو الصندوق."""
    t = text
    m = TAGRE.search(t)
    if m:
        k = m.group(1).translate(AR_DIGITS)
        if k in regmap:
            book, where = regmap[k]
            return "مقروء من المصدر", ("[ب%s] %s — %s" % (k, book[:70], where[:40])).strip(" —")
        return "وسم بلا مدخل", "[ب%s] غير موجود في سجل المصادر" % k
    if ASSUM.search(t):
        return "افتراضي للتوضيح", ""
    a = ATTRIB_BOOK.search(t)
    if a:
        return "كما أورده كتاب", t[max(0, a.start() - 25):a.end() + 25]
    return default, ""


def scan(html):
    """صفوف السجل + عدّاد الأسطح المقروءة (كل الأسطح داخل الفصول وحدها)."""
    regmap = register_map(html)
    rows = []
    cells_read = boxes_read = boxes_all = figs = 0
    for num, title, seg in chapters(html):
        figs += seg.count('<div class="fig"')
        masked = mask(seg)
        h2 = ""
        items = [(m.start(), "h2", m) for m in re.finditer(r"<h2[^>]*>(.*?)</h2>", masked, re.S)]
        items += [(m.start(), "p", m) for m in re.finditer(r"<p[^>]*>(.*?)</p>", masked, re.S)]
        for start, kind, m in sorted(items, key=lambda t: t[0]):
            if kind == "h2":
                h2 = plain(m.group(1))[:60]
                continue
            text = plain(m.group(1))
            if len(text) < 12:
                continue
            st, src = status_of(text, regmap)
            for mm in NUMU.finditer(text):
                rows.append(dict(val="%s %s" % (mm.group(1), plain(mm.group(2))),
                                 loc=("الفصل %s، القسم %s" % (num, h2[:40])) if h2 else ("الفصل %s" % num),
                                 status=st, src=src or text[:90]))
        # جداول الفصل: صف واحد لكل جدول بعدّ أرقامه
        for cap, tbl in re.findall(r"<table[^>]*>\s*<caption>(.*?)</caption>(.*?)</table>", seg, re.S):
            cells = re.findall(r"<td[^>]*>(.*?)</td>", tbl, re.S)
            if not cells:
                continue
            cells_read += len(cells)
            vals = []
            for c in cells:
                vals += [m.group(0) for m in NUMU.finditer(plain(c))]
            if not vals:
                continue
            st, src = status_of(plain(cap) + " " + " ".join(plain(c) for c in cells[:40]), regmap)
            rows.append(dict(val="%d رقمًا: %s" % (len(vals), "، ".join(vals[:4])),
                             loc=plain(cap)[:60], status=st, src=src or "خلايا الجدول"))
        # صناديق الأمثلة والملاحظات
        for a2, b2 in spans_of(seg, '<div class="box '):
            text = plain(seg[a2:b2])
            boxes_all += 1
            if not NUMU.search(text):
                continue
            boxes_read += 1
            vals = [m.group(0) for m in NUMU.finditer(text)]
            st, src = status_of(text, regmap, default="افتراضي للتوضيح")
            rows.append(dict(val="%d رقمًا: %s" % (len(vals), "، ".join(vals[:4])),
                             loc=text[:55], status=st, src=src or "أرقام مثال/ملاحظة"))
    return rows, dict(cells=cells_read, boxes=boxes_read, boxes_all=boxes_all,
                      figs=figs, regmap=len(regmap))


TO_AR = str.maketrans("0123456789.", "٠١٢٣٤٥٦٧٨٩٫")


def _ar(v):
    """أرقام عربية وعلامة نسبة عربية: لا لاتيني في السطر فلا انقلاب اتجاه."""
    return v.translate(TO_AR).replace("%", "٪")


def table_rows(rows):
    out = []
    for r in rows:
        v = r["val"]
        m = re.match(r"^(\d+) رقمًا: (.*)$", v)
        if m:
            n = int(m.group(1))
            parts = [x.strip() for x in m.group(2).split("،") if x.strip()]
            label = "رقم واحد" if n == 1 else ("رقمان" if n == 2 else "%s أرقام" % _ar(str(n)))
            v = "%s (%s)" % (label, "، ".join(_ar(x) for x in parts))
        else:
            v = _ar(v)
        out.append((v, r["loc"], r["status"], (r["src"] or "")[:110]))
    return out


def build(html, vol=None):
    rows, cnt = scan(html)
    by = {}
    for r in rows:
        by[r["status"]] = by.get(r["status"], 0) + 1
    total = len(rows)
    need = by.get("لم يُفتح", 0)
    ok = by.get("مقروء من المصدر", 0)
    book = by.get("كما أورده كتاب", 0)
    assumed = by.get("افتراضي للتوضيح", 0)
    orphan = by.get("وسم بلا مدخل", 0)
    first = ("%d رقمًا تحتاج مصدرًا، تأكد منها %d." % (total, ok) if ok else
             "%d رقمًا تحتاج مصدرًا، ولم يتأكد منها رقم واحد بعد." % total)
    head = ("<p><b>%s</b> قرأ السجل %d خلية جدول، و%d صندوقًا (منها %d فيها أرقام)، و%d شكلًا "
            "(تُعدّ ولا تُسجَّل أرقامها لأن محاورها تدريج لا ادعاء تصميمي)، و%d مدخلًا في سجل المصادر. "
            "والسجل يقرأ من نص المجلد نفسه عند كل بناء، فكل رقم مصحوب بوحدة أو نسبة يُسجَّل بموضعه، "
            "ولا يمر رقم جديد بلا سطر.</p>"
            "<p><b>التقسيم:</b> %d لم يُفتح لها مصدر بعد، %d كما أوردها كتاب بلا قراءة نص، "
            "%d مقروءة من مصدر صُرّح به بوسم، %d افتراضية للتوضيح داخل الأمثلة والملاحظات، "
            "%d وسمًا بلا مدخل في سجل المصادر.</p>"
            "<p><b>حدود الوسم:</b> الرقم التصميمي يُوسم بمرجع من سجل المصادر مثل [ب٣]، ومدخل السجل نفسه "
            "يحمل الكتاب والصفحة، حتى يتحقق القارئ من الورقة المطبوعة لا من ملف عندنا.</p>"
            % (first, cnt["cells"], cnt["boxes_all"], cnt["boxes"], cnt["figs"], cnt["regmap"],
               need, book, ok, assumed, orphan))
    return head, table_rows(rows), dict(total=total, need=need, ok=ok, book=book,
                                        assumed=assumed, orphan=orphan, **cnt)


if __name__ == "__main__":
    import sys
    h = open(sys.argv[1], encoding="utf-8").read()
    head, rows, st = build(h)
    print(st)
    for r in rows[:12]:
        print(" | ".join(r))
