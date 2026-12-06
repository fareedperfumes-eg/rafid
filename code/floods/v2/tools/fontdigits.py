#!/usr/bin/env python3
"""Pixel test: does every font used by the volume draw each digit as its own shape?

The screen font in another project drew Arabic-Indic 5 as 0 and 6 as 7, so two
different numbers printed identically. Text checkers cannot see that: they read the
source string, not the ink. This test draws the digits with the pdf fonts, renders
them to pixels, and compares the bitmaps of the pairs that must differ.
"""
import sys, os, itertools
sys.path.insert(0, "/tmp/enc/v2")
sys.path.insert(0, "/tmp/enc")
import pymupdf
from pdf import cdp_print

ROOT = "/tmp/enc/v2"
OUT_HTML = "/tmp/enc/v2/out/fonttest.html"
OUT_PDF = "/tmp/enc/v2/out/fonttest.pdf"

FONTS = [
    ("Noto Naskh Arabic", "'Noto Naskh Arabic', serif"),
    ("Noto Naskh Arabic bold", "'Noto Naskh Arabic', serif", 700),
    ("Noto Kufi Arabic", "'Noto Kufi Arabic', sans-serif"),
    ("Noto Kufi Arabic bold", "'Noto Kufi Arabic', sans-serif", 700),
    ("Noto Sans Arabic", "'Noto Sans Arabic', sans-serif"),
    ("Noto Sans Arabic bold", "'Noto Sans Arabic', sans-serif", 700),
    ("DejaVu Sans Mono", "'DejaVu Sans Mono', monospace"),
    ("DejaVu Sans", "'DejaVu Sans', sans-serif"),
    ("DejaVu Sans bold", "'DejaVu Sans', sans-serif", 700),
    ("DejaVu Serif", "'DejaVu Serif', serif"),
    ("Liberation Serif", "'Liberation Serif', serif"),
    ("Liberation Serif bold", "'Liberation Serif', serif", 700),
    ("Liberation Sans", "'Liberation Sans', sans-serif"),
    ("Liberation Sans bold", "'Liberation Sans', sans-serif", 700),
]
LATIN = "0123456789"
ARABIC = "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669"
CELL_MM = 11
ROW_MM = 12


def build_html():
    rows = []
    for row in FONTS:
        name, stack = row[0], row[1]
        wt = row[2] if len(row) > 2 else 400
        cells = "".join('<td style="font-family:%s;font-weight:%d">%s</td>' % (stack, wt, ch) for ch in LATIN + ARABIC)
        rows.append('<tr><td class="f">%s</td>%s</tr>' % (name, cells))
    head = "".join("<th>%s</th>" % ch for ch in LATIN + ARABIC)
    html = """<!doctype html><meta charset="utf-8"><style>
    @page{ size:A4 landscape; margin:8mm; }
    body{ font-size:0; margin:0; }
    table{ border-collapse:collapse; }
    td{ width:%dmm; height:%dmm; text-align:center; vertical-align:middle; font-size:16pt;
        border:.1mm solid #ddd; }
    td.f{ width:38mm; font-size:7pt; font-family:'DejaVu Sans'; direction:ltr; }
    th{ font-size:7pt; font-family:'DejaVu Sans'; border:.1mm solid #ddd; }
    </style><table><tr><th>font</th>%s</tr>%s</table>""" % (CELL_MM, ROW_MM, head, "".join(rows))
    open(OUT_HTML, "w", encoding="utf-8").write(html)


STYLE_SUFFIX = ("regular","bolditalic","boldoblique","bold","italic","oblique","black",
                 "extrabold","semibold","medium","light","extralight","thin","condensed")

def base_name(f):
    n = f.lower().replace(" ", "").replace("-", "").replace("_", "")
    for suf in STYLE_SUFFIX:
        if n.endswith(suf) and len(n) > len(suf):
            n = n[: -len(suf)]
            break
    return n


def glyphs(page):
    out = []
    for blk in page.get_text("rawdict").get("blocks", []):
        for ln in blk.get("lines", []):
            for sp in ln.get("spans", []):
                fname = sp.get("font", "")
                for ch in sp.get("chars", []):
                    c = ch.get("c", "")
                    if c in LATIN or c in ARABIC:
                        out.append((pymupdf.Rect(ch["bbox"]), fname, c))
    return out


def cluster(vals, tol):
    vals = sorted(vals)
    groups = [[vals[0]]]
    for v in vals[1:]:
        if v - groups[-1][-1] <= tol:
            groups[-1].append(v)
        else:
            groups.append([v])
    return [sum(g) / len(g) for g in groups]


def ink_image(page, bbox, dpi=300, pad=0.3):
    from PIL import Image
    r = pymupdf.Rect(bbox) + (-pad, -pad, pad, pad)
    p = page.get_pixmap(dpi=dpi, clip=r)
    return Image.frombytes("RGB", (p.width, p.height), p.samples).convert("L")


def ink_signature(im, thresh=200):
    px = im.load()
    w, h = im.size
    xs, ys, n = [], [], 0
    for y in range(h):
        for x in range(w):
            if px[x, y] < thresh:
                xs.append(x); ys.append(y); n += 1
    if not n:
        return None
    box = (min(xs), min(ys), max(xs) + 1, max(ys) + 1)
    crop = im.crop(box).resize((48, 48))
    return (box[2] - box[0], box[3] - box[1], n, crop.tobytes())


def same_shape(a, b, tol=0.02):
    if a is None or b is None:
        return None
    (wa, ha, na, ba), (wb, hb, nb, bb) = a, b
    if abs(wa - wb) > 1 or abs(ha - hb) > 1:
        return False
    diff = sum(1 for x, y in zip(ba, bb) if abs(x - y) > 60)
    return diff <= tol * 48 * 48


def main():
    build_html()
    cdp_print(OUT_HTML, OUT_PDF, margin=(8, 8, 8, 8))
    doc = pymupdf.open(OUT_PDF)
    page = doc[0]
    gl = glyphs(page)
    faces_all = sorted({f for _, f, _ in gl})
    print("glyphs in the pdf text layer: %d | faces: %d" % (len(gl), len(faces_all)))
    for f in faces_all:
        print("   %s" % f)

    # rows and columns from the glyph positions themselves, not from html millimetres
    ycent = [b.y0 + b.height / 2 for b, _, _ in gl]
    xcent = [b.x0 + b.width / 2 for b, _, _ in gl]
    ys = cluster(ycent, 8.0)
    xs = cluster(xcent, 8.0)
    print("row centres found: %d | column centres found: %d" % (len(ys), len(xs)))

    def slot(v, centres):
        return min(range(len(centres)), key=lambda i: abs(v - centres[i]))

    grid = {}
    for b, f, c in gl:
        r = slot(b.y0 + b.height / 2, ys)
        k = slot(b.x0 + b.width / 2, xs)
        grid.setdefault((r, k), []).append((f, c))

    expected_chars = list(LATIN + ARABIC)
    # the top cluster is the header row; the next len(FONTS) clusters are the font rows
    data_rows = [i for i in range(len(ys)) if i > 0][: len(FONTS)]
    if len(data_rows) != len(FONTS) or len(xs) != len(expected_chars):
        print("LAYOUT UNMEASURED: found %d data rows (need %d) and %d columns (need %d)"
              % (len(data_rows), len(FONTS), len(xs), len(expected_chars)))
        return 2

    cells_expected = len(FONTS) * len(expected_chars)
    cells_seen = 0
    mislabelled = []
    failures = []
    print()
    for name in [f[0] for f in FONTS]:
        r = data_rows[[f[0] for f in FONTS].index(name)]
        sig, blank, used_faces, fallbacks, compared, ident = {}, [], set(), [], 0, []
        for k, ch in enumerate(expected_chars):
            got = grid.get((r, k), [])
            if not got:
                mislabelled.append((name, ch, "nothing in the cell"))
                continue
            face, drawn = got[0]
            cells_seen += 1
            if drawn != ch:
                mislabelled.append((name, ch, "cell holds %r drawn by %s" % (drawn, face)))
                continue
            used_faces.add(face)
            if base_name(face) != base_name(name.split(" bold")[0]):
                fallbacks.append((ch, face))
            sg = ink_signature(ink_image(page, [b for b, f, c in gl if f == face and c == ch][0]))
            if sg is None:
                blank.append(ch)
            sig[(face, ch)] = sg
        for k1 in range(len(expected_chars)):
            for k2 in range(k1 + 1, len(expected_chars)):
                a, b = expected_chars[k1], expected_chars[k2]
                fa = [f for (f, c) in sig if c == a]
                fb = [f for (f, c) in sig if c == b]
                if not fa or not fb:
                    continue
                fa, fb = fa[0], fb[0]
                if fa != fb:            # one of them fell back to another face: not comparable
                    continue
                if sig[(fa, a)] is None or sig[(fb, b)] is None:
                    continue
                compared += 1
                if same_shape(sig[(fa, a)], sig[(fb, b)]):
                    ident.append((a, b))
        status = "ok" if (not ident and not blank) else "FAIL"
        print("%-20s faces %-28s cells %2d/%d | pairs %3d | identical: %s | blank: %s | fallback: %s  %s"
              % (name, ",".join(sorted(used_faces)), cells_seen if False else sum(1 for k in range(len(expected_chars)) if (r, k) in grid),
                 len(expected_chars), compared, ("none" if not ident else ident[:8]),
                 ("none" if not blank else blank[:8]),
                 ("none" if not fallbacks else ["%s by %s" % (c, f) for c, f in fallbacks][:4]), status))
        if status == "FAIL":
            failures.append(name)

    print()
    print("cells measured: %d of %d expected" % (cells_seen, cells_expected))
    if mislabelled:
        print("cells whose glyph is not the requested character: %d" % len(mislabelled))
        for m in mislabelled[:10]:
            print("   %s / %s -> %s" % m)
    if cells_seen != cells_expected:
        print("FONTDIGITS UNMEASURED: %d cells missing, a PASS would be meaningless" % (cells_expected - cells_seen))
        return 2
    if failures:
        print("FONTDIGITS FAIL: %s" % failures)
        return 1
    print("FONTDIGITS PASS")
    return 0


if __name__ == "__main__":
    sys.exit(main())
