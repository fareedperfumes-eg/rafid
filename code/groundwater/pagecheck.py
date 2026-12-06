# -*- coding: utf-8 -*-
"""فحص صفحة بصفحة على الـPDF النهائي: حبر، كادر، ترتيب الأرقام، خلايا الجداول، علامات استفهام.

كل ما يخرج منه مأخوذ من الملف نفسه: لا يعتمد على النص المصدري ولا على الذاكرة.
كل فحص يُطبع بعدد ما رآه، وصفر عينات = فشل لا نجاح.
"""
import re
import sys
import pymupdf

BLANK_INK = 0.0015        # نسبة الحبر تحت هذا الحد = صفحة شبه فارغة
MARGIN = 18.0             # هامش الكادر بالنقاط
DIGITS = "٠١٢٣٤٥٦٧٨٩0123456789"


def _ink(page, dpi=30):
    pix = page.get_pixmap(dpi=dpi, colorspace=pymupdf.csGRAY)
    data = pix.samples
    dark = sum(1 for b in data if b < 160)
    return dark / float(max(1, len(data)))


def _outside(page):
    out = []
    r = page.rect
    for b in page.get_text("blocks"):
        x0, y0, x1, y1 = b[:4]
        if x0 < MARGIN - 2 or y0 < MARGIN - 2 or x1 > r.width - MARGIN + 2 or y1 > r.height - MARGIN + 2:
            out.append((round(x0, 1), round(y0, 1), b[4][:30].replace("\n", " ")))
    return out


def _reversed_runs(page):
    """توكن أرقام يجب أن تُرسم محارفه من اليسار إلى اليمين بازدياد الإحداثي السيني.

    يُجمّع على مستوى السطر لا المقطع، لأن الرقم قد يُقسم إلى مقاطع متجاورة.
    """
    bad = []
    for b in page.get_text("rawdict")["blocks"]:
        for l in b.get("lines", []):
            chars = []
            for sp in l["spans"]:
                chars.extend(sp["chars"])
            run = []
            for c in chars + [None]:
                ch = c["c"] if c else ""
                if ch and ch in DIGITS:
                    run.append(c)
                    continue
                if len(run) >= 2:
                    xs = [x["bbox"][0] for x in run]
                    if xs != sorted(xs):
                        bad.append("".join(x["c"] for x in run))
                run = []
    return bad


def _is_real_table(t):
    """يفرّق جدولًا حقيقيًا عن رسم قرأه المستخرج كجدول.

    الرسم الشريطي: كل صف فيه مستطيل واحد ملوّن (بلا نص) وربما رقم واحد، فالصف
    «فارغ» في نظر المستخرج. الجدول الحقيقي: صف أول فيه خليتان نصيتان على الأقل،
    أو ثلاثة صفوف على الأقل و٦٠٪ منها فيها نص. التفريق صريح ومطبوع، لا استثناء أعمى.
    """
    try:
        rows = t.extract()
    except Exception:
        return None
    if len(rows) < 2:
        return None
    first = [c for c in rows[0] if c is not None and str(c).strip()]
    if len(first) >= 2:
        return rows
    with_text = sum(1 for r in rows if any(c is not None and str(c).strip() for c in r))
    if len(rows) >= 3 and with_text / float(len(rows)) >= 0.60:
        return rows
    return None


def _empty_cells(page):
    """يرجع (خلايا فارغة، مجموع الخلايا، صفوف فارغة تمامًا).
    يُبلَّغ على مستوى الخلية لا الصفحة: الخلية الفارغة في جدول مصفوفي مقصودة،
    والخلايا المدمجة تُظهر صفوفًا «فارغة» كاذبة."""
    empty = 0
    total = 0
    full_rows = 0
    try:
        tabs = page.find_tables()
    except Exception:
        return 0, 0
    shapes = 0
    shape_cells = 0
    for t in tabs.tables:
        rows = _is_real_table(t)
        if rows is None:
            shapes += 1
            try:
                shape_cells += sum(len(r) for r in t.extract())
            except Exception:
                pass
            continue
        for row in rows:
            e = sum(1 for cell in row if cell is None or not str(cell).strip())
            total += len(row)
            empty += e
            if e == len(row):
                full_rows += 1
    return empty, total, full_rows, shapes, shape_cells


def _question_marks(page):
    txt = page.get_text()
    hits = len(re.findall(r"[؟]{2,}|TODO|TBD|\[\?\]", txt))
    return hits


def analyze(pdf, verbose=True):
    d = pymupdf.open(pdf)
    rep = dict(pages=len(d), blank=[], outside=[], reversed=[], empty_cells=[],
               questions=[], ink_min=1.0, cells_total=0, runs=0)
    for i, page in enumerate(d):
        pno = i + 1
        ink = _ink(page)
        rep["ink_min"] = min(rep["ink_min"], ink)
        if ink < BLANK_INK:
            rep["blank"].append(pno)
        o = _outside(page)
        if o:
            rep["outside"].append((pno, len(o), o[:2]))
        rev = _reversed_runs(page)
        if rev:
            rep["reversed"].append((pno, rev[:3]))
        if pno == 1:
            # الغلاف تصميم كامل الصفحة، وpymupdf يقرأه جدولًا وهميًا بآلاف الخلايا.
            # يُستثنى من عدّ الخلايا ويُذكر صراحةً، لا يُحذف بصمت.
            rep["cover_skipped"] = True
        else:
            e, t, fr, sh, shc = _empty_cells(page)
            rep["shapes"] = rep.get("shapes", 0) + sh
            rep["shape_cells"] = rep.get("shape_cells", 0) + shc
        if pno == 1:
            e, t, fr = 0, 0, 0
        rep["cells_total"] += t
        rep["cells_empty"] = rep.get("cells_empty", 0) + e
        rep["rows_empty"] = rep.get("rows_empty", 0) + fr
        if e:
            rep["empty_cells"].append((pno, e, t, fr))
        q = _question_marks(page)
        if q:
            rep["questions"].append((pno, q))
    if verbose:
        print("صفحات: %d | أقل حبر %.4f" % (rep["pages"], rep["ink_min"]))
        print("  صفحات شبه فارغة: %d %s" % (len(rep["blank"]), rep["blank"][:12]))
        print("  عناصر خارج الكادر: %d صفحة %s" % (len(rep["outside"]), [x[0] for x in rep["outside"]][:12]))
        print("  توكنات أرقام مرسومة بالعكس: %d %s" % (len(rep["reversed"]), rep["reversed"][:6]))
        _ec = rep.get("cells_empty", 0)
        _tot = rep["cells_total"]
        print("  خلايا جداول (الغلاف مستثنى): %d | فارغة %d (%.1f%%) | صفوف فارغة تمامًا %d | صفحات فيها فراغ %d"
              % (_tot, _ec, (100.0 * _ec / _tot if _tot else 0.0), rep.get("rows_empty", 0),
                 len(rep["empty_cells"])))
        print("  أشكال قرأها المستخرج كجداول فاستُثنيت: %d (%d خلية وهمية) — ليست خلايا جدول"
              % (rep.get("shapes", 0), rep.get("shape_cells", 0)))
        for pno, e, t, fr in sorted(rep["empty_cells"], key=lambda x: -x[1])[:6]:
            print("     ص%-4d فارغة %3d / %3d خلية | صفوف فارغة تمامًا %d" % (pno, e, t, fr))
        print("  علامات استفهام/فراغات غير محلولة: %d صفحة %s"
              % (len(rep["questions"]), [x[0] for x in rep["questions"]][:12]))
    return rep


def selftest():
    """زرع عيبين على ملفات حقيقية: صفحة شبه فارغة معروفة، وصفحة فيها رقم مقلوب معروف."""
    ok = True
    rep = analyze("/tmp/v2_r6.pdf", verbose=False)
    blank_ok = 29 in rep["blank"]          # صفحة 29 في V2 شبه فارغة ومعروفة
    dense_ok = 50 not in rep["blank"]      # صفحة 50 ممتلئة
    print("فارغة: ص29 %s | ص50 %s" % ("التُقطت" if blank_ok else "لم تُلتقط",
                                      "لم تُعلَّم" if dense_ok else "عُلّمت خطأً"))
    ok = ok and blank_ok and dense_ok
    old_pdf = "/downloads/GW_Encyclopedia_Vol1_AR.prev.pdf"
    try:
        d = pymupdf.open(old_pdf)
        rev = _reversed_runs(d[194])
        print("مقلوب: النسخة القديمة من V1 ص195: %s" % ("التُقط %s" % rev[:2] if rev else "لم يُلتقط"))
        ok = ok and bool(rev)
    except Exception as e:
        print("مقلوب: تعذّر فتح النسخة القديمة (%s)" % e)
        ok = False
    print("اختبار الزرع: %s" % ("ناجح" if ok else "فاشل"))
    return 0 if ok else 1


if __name__ == "__main__":
    if "--selftest" in sys.argv:
        sys.exit(selftest())
    pdf = sys.argv[1] if len(sys.argv) > 1 else "/tmp/v2_r6.pdf"
    rep = analyze(pdf)
    flagged = len(set(rep["blank"]) | {x[0] for x in rep["outside"]} |
                  {x[0] for x in rep["reversed"]} | {x[0] for x in rep["questions"]})
    print("  صفحات مُعلَّمة للمراجعة بالعين: %d من %d" % (flagged, rep["pages"]))
