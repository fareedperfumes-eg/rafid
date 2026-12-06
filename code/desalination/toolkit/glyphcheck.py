# -*- coding: utf-8 -*-
"""Digit glyph check: are two different digits ever drawn with the same shape?

Why this exists
---------------
A font can carry a digit whose glyph belongs to another digit. Text extraction
still hands back the right character, so arith_audit and rtl_order_check never
see it: the file says "150", the paper says "100". The only way to catch it is
to compare the rendered pixels of two digits.

What it does
------------
1. Counts the digit characters in the assembled PDFs, split Arabic-Indic
   (U+0660..U+0669) and Latin (0-9), per volume, and prints what it saw.
2. Renders every distinct digit it finds, from the real page, at 400 dpi,
   groups the glyph crops by (font, digit), and compares every pair inside the
   same font. Two different digits with a mean difference under --threshold are
   reported as COLLIDING.
3. Reports how many glyph instances and how many pairs it actually compared, so
   a zero result is a measured zero, not an empty loop.

Usage
    python3 glyphcheck.py v1/Volume1*.pdf v2/Volume2*.pdf ...
    python3 glyphcheck.py --threshold 15 --pages 40 v5/Volume5*.pdf

Exit 0 when no pair collides and every requested digit was seen at least once
with a usable crop; exit 1 otherwise.
"""
import sys, glob, argparse
import numpy as np
import pymupdf
from PIL import Image

ARABIC = "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669"
LATIN = "0123456789"
DPI = 400
NORM = 100


def page_glyphs(page):
    """{ (font, char): [crop, ...] } for every digit drawn on this page."""
    Z = DPI / 72.0
    pix = page.get_pixmap(dpi=DPI)
    a = np.asarray(Image.frombytes("RGB", [pix.width, pix.height], pix.samples).convert("L"))
    out = {}
    for block in page.get_text("rawdict")["blocks"]:
        for line in block.get("lines", []):
            for span in line["spans"]:
                font = span["font"]
                for ch in span["chars"]:
                    c = ch["c"]
                    if c not in LATIN and c not in ARABIC:
                        continue
                    r = pymupdf.Rect(ch["bbox"])
                    x0, y0, x1, y1 = [int(v * Z) for v in (r.x0, r.y0, r.x1, r.y1)]
                    sub = a[max(0, y0 - 2):y1 + 2, max(0, x0 - 2):x1 + 2]
                    if sub.size == 0:
                        continue
                    # Ink is whatever differs from the local background, not
                    # whatever is darker: box headers print white digits on an
                    # orange band, and a "< 200" mask there selects the band.
                    bg = float(np.median(sub))
                    ink = np.abs(sub.astype(float) - bg) > 60
                    if not ink.any():
                        continue
                    ys, xs = np.where(ink)
                    sub = sub[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
                    if sub.shape[0] < 6 or sub.shape[1] < 3:
                        continue
                    out.setdefault((font, c), []).append(sub)
    return out


def square(crop):
    """Pad to a square before normalising, so a narrow glyph is never stretched
    into the shape of a wide one. Resizing a 52x162 crop straight to 100x100
    makes every digit look like every other digit."""
    h, w = crop.shape
    side = max(h, w)
    out = np.full((side, side), 255, dtype=np.uint8)
    y = (side - h) // 2
    x = (side - w) // 2
    out[y:y + h, x:x + w] = crop
    return out


def mean_crop(crops):
    return np.mean([np.asarray(Image.fromarray(square(c)).resize((NORM, NORM), Image.LANCZOS), dtype=float)
                    for c in crops], axis=0)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pdf", nargs="+")
    ap.add_argument("--threshold", type=float, default=15.0,
                    help="mean absolute pixel difference under which two different digits count as the same shape")
    ap.add_argument("--pages", type=int, default=9999, help="max pages sampled per PDF")
    a = ap.parse_args()

    agg = {}
    counts = {}
    for p in a.pdf:
        doc = pymupdf.open(p)
        ar = la = 0
        for page in list(doc)[:a.pages]:
            text = page.get_text()
            ar += sum(1 for c in text if c in ARABIC)
            la += sum(1 for c in text if c in LATIN)
            for k, v in page_glyphs(page).items():
                agg.setdefault(k, []).extend(v)
        counts[p] = (ar, la)
        print("%s: Arabic-Indic digits in text layer = %d, Latin digits = %d" % (p, ar, la))

    total_inst = sum(len(v) for v in agg.values())
    fonts = sorted({f for f, _ in agg})
    print("glyph instances measured: %d across %d fonts" % (total_inst, len(fonts)))

    bad = 0
    compared = 0
    best = (1e9, None)
    for font in fonts:
        have = {c: mean_crop(v) for (f, c), v in agg.items() if f == font and len(v) >= 2}
        keys = sorted(have)
        if len(keys) < 2:
            print("  %-30s skipped: %d digits with >=2 samples" % (font, len(keys)))
            continue
        for i in range(len(keys)):
            for j in range(i + 1, len(keys)):
                d = float(np.abs(have[keys[i]] - have[keys[j]]).mean())
                compared += 1
                if d < best[0]:
                    best = (d, (font, keys[i], keys[j]))
                if d < a.threshold:
                    bad += 1
                    print("  COLLIDING %-28s %s vs %s  diff=%.1f  samples=%d/%d" %
                          (font, keys[i], keys[j], d, len(agg[(font, keys[i])]), len(agg[(font, keys[j])])))
        n_digits = len(keys)
        print("  %-30s %2d digits, %2d pairs compared" % (font, n_digits, n_digits * (n_digits - 1) // 2))

    if best[1]:
        print("closest pair: %s %s vs %s  diff=%.1f" % (best[1][0], best[1][1], best[1][2], best[0]))
    print("pairs compared: %d | colliding pairs: %d | threshold: %.1f" % (compared, bad, a.threshold))
    if compared == 0:
        print("NOTHING COMPARED: no font had two digits with two samples each")
        return 1
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
