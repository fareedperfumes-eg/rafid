# -*- coding: utf-8 -*-
"""Sweep a built PDF for number-dash-number references printed in reversed order.

Source side: every  A-B  pair visible in the chapter .txt files (box titles
included). PDF side: read the rendered page word by word and take the visual
order, left to right, of the two numbers around a dash. A pair is CORRECT when
the visual order matches a source pair, REVERSED when only the swapped order
matches a source pair. Nothing here reads the text layer's logical order: the
proof is the x coordinate.
"""
import argparse, glob, os, re, sys

NUM = re.compile(r"^[\d\u0660-\u0669,]+$")
PAIR = re.compile(r"(?<![\d.,\u0660-\u0669])(\d{1,2})\s*[-\u2013]\s*(\d{1,3})(?![\d.,\u0660-\u0669])")


def html_pairs(path):
    """Pairs actually visible in the built HTML: captions, TOC and body alike."""
    import html as h
    t = open(path, encoding="utf-8").read()
    t = re.sub(r"<style.*?</style>", " ", t, flags=re.S)
    t = re.sub(r"<[^>]+>", " ", t)
    t = h.unescape(t)
    out = set()
    for m in PAIR.finditer(t):
        if m.group(1) != m.group(2):
            out.add((m.group(1), m.group(2)))
    return out


def source_pairs(directory):
    pairs = set()
    for path in sorted(glob.glob(os.path.join(directory, "*.txt"))):
        t = open(path, encoding="utf-8").read()
        titles = " ".join(re.findall(r"\[\[[a-z]+:[a-z]+\|([^\]]*)\]\]", t))
        body = re.sub(r"\[\[[^\]]*\]\]", " ", t)
        body = re.sub(r"<[^>]+>", " ", body)
        for m in PAIR.finditer(body + " " + titles):
            pairs.add((m.group(1), m.group(2)))
    return pairs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", required=True)
    ap.add_argument("--pdf", required=True)
    ap.add_argument("--html", help="built HTML: the authoritative list of visible pairs")
    ap.add_argument("--verbose", action="store_true")
    a = ap.parse_args()
    try:
        import pymupdf
    except ImportError:
        import fitz as pymupdf
    pairs = html_pairs(a.html) if a.html else source_pairs(a.dir)
    doc = pymupdf.open(a.pdf)
    ok, rev, unknown, samples = 0, 0, 0, []
    for pno, page in enumerate(doc, 1):
        words = [w for w in page.get_text("words") if w[4].strip()]
        words.sort(key=lambda w: (round(w[1] / 4), w[0]))
        # 1) a dash already inside one token: "13-2" or "2-13"
        for w in words:
            m = re.match(r"^(\d{1,3})[-\u2013](\d{1,3})$", w[4])
            if not m:
                continue
            l, r = m.group(1), m.group(2)
            if (l, r) in pairs:
                ok += 1
            elif (r, l) in pairs:
                rev += 1
                samples.append((pno, w[4], "reversed"))
            else:
                unknown += 1
        # 2) three tokens: number, dash, number on one visual line
        for i in range(len(words) - 2):
            l, d, r = words[i], words[i + 1], words[i + 2]
            if not (NUM.match(l[4]) and NUM.match(r[4])):
                continue
            if d[4].strip() not in ("-", "\u2013"):
                continue
            if abs((l[1] + l[3]) / 2 - (d[1] + d[3]) / 2) > 12:
                continue
            if not (l[2] <= d[0] + 6 and d[2] <= r[0] + 6):
                continue
            lf, rg = l[4].replace(",", ""), r[4].replace(",", "")
            if (lf, rg) in pairs:
                ok += 1
            elif (rg, lf) in pairs:
                rev += 1
                samples.append((pno, lf + "-" + rg, "reversed"))
            else:
                unknown += 1
    total = ok + rev + unknown
    print("source pairs: %d | rendered pairs found: %d | correct: %d | reversed: %d | unmatched: %d"
          % (len(pairs), total, ok, rev, unknown))
    if samples and (a.verbose or rev):
        for pno, txt, kind in samples[:25]:
            print("  page %-4d %-10s %s" % (pno, txt, kind))
    return 0


if __name__ == "__main__":
    sys.exit(main())
