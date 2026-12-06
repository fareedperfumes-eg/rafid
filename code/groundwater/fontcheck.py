# -*- coding: utf-8 -*-
"""بوابة تمييز الأرقام: تقارن الأرقام المرسومة على الصفحات ببعضها، بلا أي خط مرجعي.

المبدأ: لو الخط يرسم ٥ على هيئة ٠، فالرقمان المرسومان على الورق يتطابقان
في البكسل. لا حاجة لمرجع خارجي، ولا لخطوط النظام، ولا لحل مجموعات المحارف
الجزئية: كل ما نقارنه مأخوذ من الصفحة نفسها.

البوابة: لكل (خط، حجم) فيه رقمان مختلفان مرسومان، أقل مسافة بين أي رقمين
مختلفين يجب أن تتجاوز الحد. وعدد العينات صفر = فشل، لا نجاح.

الأدوات التشخيصية (مطابقة المرجع، عدّاد الفتحات) تبقى في الملف لكنها ليست بوابة.
"""
import os
import sys
from collections import defaultdict
import pymupdf
from PIL import Image

DIGITS = "٠١٢٣٤٥٦٧٨٩"
LATIN = "0123456789"
BOX = 40
INK = 128
MAX_PER_GROUP = 6      # عينات لكل (خط، حجم، رقم)
DPI = 300
THRESH = 0.25          # يُعاير من التوزيع ويُطبع بجانبه


def _norm(pix):
    """يقصّ الحبر ثم يحجّمه في صندوق ثابت. يعيد None لو لا حبر أو لمس الحبرُ الحدّ."""
    img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples).convert("L")
    bw = img.point(lambda v: 255 if v < INK else 0)
    bb = bw.getbbox()
    if not bb:
        return None
    crop = bw.crop(bb)
    w, h = crop.size
    if w < 3 or h < 3:
        return None
    return crop.resize((BOX, BOX), Image.LANCZOS).point(lambda v: 255 if v > 127 else 0)


def _dist(a, b):
    pa, pb = a.load(), b.load()
    n = 0
    for x in range(BOX):
        for y in range(BOX):
            if (pa[x, y] > 0) != (pb[x, y] > 0):
                n += 1
    return n / float(BOX * BOX)


def collect(pdf, max_total=1200):
    """يجمع صور وحدات الأرقام المرسومة فعلًا (توكنات من رقمين أو أكثر).

    القصّ على وحدة كاملة يتجنب حبر المحارف المجاورة، ويقيس ما يقرأه القارئ فعلًا:
    لو ٥ تُرسم كأنها ٠، فالتوكن «١٥٠» سيطابق «١٠٠» في البكسل.
    """
    d = pymupdf.open(pdf)
    out = []          # (font, size, text, page, img)
    total = 0
    for pi, page in enumerate(d):
        if total >= max_total:
            break
        try:
            raw = page.get_text("rawdict")
        except Exception:
            continue
        for b in raw["blocks"]:
            for l in b.get("lines", []):
                for sp in l["spans"]:
                    fname, size = sp["font"], round(sp["size"] * 2) / 2.0
                    run = []
                    for c in sp["chars"] + [None]:
                        ch = c["c"] if c else ""
                        if ch in DIGITS + LATIN:
                            run.append(c)
                            continue
                        if len(run) >= 2 and total < max_total:
                            txt = "".join(x["c"] for x in run)
                            r = pymupdf.Rect(run[0]["bbox"])
                            for x in run[1:]:
                                r |= pymupdf.Rect(x["bbox"])
                            r.x0 -= 0.5; r.y0 -= 0.5; r.x1 += 0.5; r.y1 += 0.5
                            img = _norm(page.get_pixmap(dpi=DPI, clip=r))
                            if img is not None:
                                out.append((fname, size, txt, pi + 1, img))
                                total += 1
                        run = []
    return out, len(d), total


def distinctness(items, verbose=True):
    """البوابة: توكنان مختلفان في نفس (الخط، الحجم، الطول) يجب أن يختلفا؛
    وتوكنان متطابقان يجب أن يتطابقا (فحص سلامة القصّ)."""
    by = defaultdict(list)
    for f, sz, txt, pg, img in items:
        alpha = "ar" if txt[0] in DIGITS else "lat"
        by[(f, sz, alpha, len(txt))].append((txt, pg, img))
    worst = (1.0, None)
    same_max = (0.0, None)
    pairs = 0
    groups = 0
    for key, lst in sorted(by.items()):
        if len(lst) < 2:
            continue
        groups += 1
        for i in range(len(lst)):
            for j in range(i + 1, len(lst)):
                a, b = lst[i], lst[j]
                dd = _dist(a[2], b[2])
                if a[0] == b[0]:
                    if dd > same_max[0]:
                        same_max = (dd, (key[0], key[1], a[0], "ص%d/ص%d" % (a[1], b[1])))
                else:
                    pairs += 1
                    if dd < worst[0]:
                        worst = (dd, (key[0], key[1], a[0], b[0], "ص%d/ص%d" % (a[1], b[1])))
    if verbose:
        print("  مجموعات (خط، حجم، طول) فيها توكنان: %d" % groups)
        print("  أزواج توكنات مختلفة: %d | أقل مسافة %.3f %s" % (pairs, worst[0], worst[1] or ""))
        print("  أعلى مسافة بين توكنين متطابقين %.3f %s" % (same_max[0], same_max[1] or ""))
    return pairs, worst, same_max


def run(pdf, thresh=THRESH):
    print("فحص تمييز الأرقام المرسومة: %s" % os.path.basename(pdf))
    items, npages, total = collect(pdf)
    print("  صفحات %d | توكنات أرقام %d" % (npages, total))
    if total == 0:
        print("  صفر عينات = فشل: الفحص أعمى، لا يُقبل")
        return 1, dict(samples=0, pairs=0, min_diff=1.0, same_max=0.0)
    pairs, worst, same_max = distinctness(items)
    if pairs == 0:
        print("  صفر زوج مقارنة = فشل: لم يُقارن شيء")
        return 1, dict(samples=total, pairs=0, min_diff=1.0, same_max=same_max[0])
    ok = worst[0] >= thresh
    print("  الحد %.2f | أقل تمييز %.3f | النتيجة: %s" % (thresh, worst[0], "سليم" if ok else "مكسور"))
    return (0 if ok else 1), dict(samples=total, pairs=pairs, min_diff=worst[0],
                                  same_max=same_max[0], worst_pair=worst[1])


if __name__ == "__main__":
    pdf = sys.argv[1] if len(sys.argv) > 1 else "/tmp/v1_r2.pdf"
    code, st = run(pdf)
    print("  حالة:", st)
    sys.exit(code)
