#!/usr/bin/env python3
"""Two independent font tests, both on the rendered ink, not on the text layer:

1. every two different digits of the same face at the same size must differ visually;
   the smallest difference found and the pair that took it are printed.
2. closed counters (holes) per digit: ٠ has one, ٨ two, ١ none. The expected count is the
   modal value across the faces, so a single broken digit is caught without hard-coding
   a font's shapes.
"""
import sys, itertools
sys.path.insert(0, "/tmp/enc/v2"); sys.path.insert(0, "/tmp/enc")
import pymupdf
from PIL import Image
from fontdigits import FONTS, LATIN, ARABIC, build_html, cdp_print, glyphs, base_name, OUT_HTML, OUT_PDF

S = 96

def binary(im, thresh=200):
    px = im.load(); w, h = im.size
    ink = [[1 if px[x, y] < thresh else 0 for x in range(w)] for y in range(h)]
    xs = [x for y in range(h) for x in range(w) if ink[y][x]]
    ys = [y for y in range(h) for x in range(w) if ink[y][x]]
    if not xs:
        return None
    crop = im.crop((min(xs), min(ys), max(xs) + 1, max(ys) + 1))
    w, h = crop.size
    if max(w, h) > S:                      # only shrink, never stretch: a dot must not
        k = S / max(w, h)                  # become a square the size of a stroke
        crop = crop.resize((max(1, int(w * k)), max(1, int(h * k))))
        w, h = crop.size
    canvas = Image.new("L", (S, S), 255)
    canvas.paste(crop, ((S - w) // 2, (S - h) // 2))
    px = canvas.load()
    return [[1 if px[x, y] < thresh else 0 for x in range(S)] for y in range(S)]

def holes(b):
    seen = [[False] * S for _ in range(S)]
    comps = 0
    for sy in range(S):
        for sx in range(S):
            if b[sy][sx] or seen[sy][sx]:
                continue
            stack = [(sx, sy)]; seen[sy][sx] = True; touches = False
            while stack:
                x, y = stack.pop()
                if x in (0, S - 1) or y in (0, S - 1):
                    touches = True
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < S and 0 <= ny < S and not seen[ny][nx] and not b[ny][nx]:
                        seen[ny][nx] = True; stack.append((nx, ny))
            if not touches:
                comps += 1
    return comps

def diff(a, b):
    """Jaccard distance on the ink itself: 0 = the same ink, 1 = no ink in common.
    Dividing by the ink, not by the canvas, so a thin glyph is not scored 'similar'
    merely because most of the canvas is white."""
    inter = sum(1 for y in range(S) for x in range(S) if a[y][x] and b[y][x])
    union = sum(1 for y in range(S) for x in range(S) if a[y][x] or b[y][x])
    return 0.0 if not union else 1.0 - inter / union

def main():
    build_html(); cdp_print(OUT_HTML, OUT_PDF, margin=(8, 8, 8, 8))
    page = pymupdf.open(OUT_PDF)[0]
    gl = glyphs(page)
    by = {}
    for bbox, face, ch in gl:
        by.setdefault((face, ch), []).append(bbox)
    faces = sorted({f for f, _ in by})
    per_face = {}
    for face in faces:
        sig = {}
        for ch in LATIN + ARABIC:
            if (face, ch) not in by:
                continue
            bb = by[(face, ch)][0]
            p = page.get_pixmap(dpi=300, clip=pymupdf.Rect(bb) + (-0.3, -0.3, 0.3, 0.3))
            im = Image.frombytes("RGB", (p.width, p.height), p.samples).convert("L")
            b = binary(im)
            if b:
                sig[ch] = b
        per_face[face] = sig

    total = 0; worst = (1.0, None, None, None)
    print("faces and chars:", {f: len(v) for f, v in per_face.items()})
    for face, sig in per_face.items():
        chars = sorted(sig)
        for a, b in itertools.combinations(chars, 2):
            d = diff(sig[a], sig[b]); total += 1
            if d < worst[0]:
                worst = (d, a, b, face)
    print("faces %d | digit pairs compared %d | smallest difference %.4f between %s and %s in %s"
          % (len(per_face), total, worst[0], worst[1], worst[2], worst[3]))

    # hole counts, expectation = modal value across faces for that character
    counts = {}
    for face, sig in per_face.items():
        for ch, b in sig.items():
            counts.setdefault(ch, {})[face] = holes(b)
    bad = []
    modal = {}
    for ch, d in counts.items():
        vals = list(d.values())
        modal[ch] = max(set(vals), key=vals.count)
    for ch in LATIN + ARABIC:
        d = counts.get(ch, {})
        row = " ".join("%s:%d" % (f[:14], d[f]) for f in sorted(d))
        print("  %s holes modal %d | %s" % (ch, modal[ch], row))
        for f, v in d.items():
            if v != modal[ch]:
                bad.append((ch, f, v, modal[ch]))
    if bad:
        print("HOLE COUNT MISMATCH: %s" % bad)
        return 1
    if worst[0] < 0.10:
        print("PAIRS FAIL: two different digits share more than 90%% of their ink")
        return 1
    print("DIGITPAIRS PASS")
    return 0

if __name__ == "__main__":
    sys.exit(main())
