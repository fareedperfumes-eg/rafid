# -*- coding: utf-8 -*-
"""Order check for number-hyphen-number tokens on the printed page.

A hyphen between two numbers is a neutral separator in Arabic context, so the
two digit groups can be reordered on the page while the text stream stays
correct — and pymupdf's own text stream then reports the reversed order too, so
comparing logical against visual inside the PDF proves nothing. The only sound
comparison is source against page: every token in the source must appear in the
page's visual text, read left to right from per-character x coordinates.

usage: dashchk.py PDF [--src body.html] [--json out.json]
exit 1 when a source token is missing from the page or only its reversed form is there.
"""
import json
import re
import sys

import pymupdf

DASHES = "-\u2013"   # em dash is a column separator here, not a range
_TAIL = r"(?![\d.,\u0660-\u0669]|[" + DASHES + r"]\d)"
TOK = re.compile(r"(?<![\d.,A-Za-z\u0600-\u06FF\u0660-\u0669])(\d{1,4}(?:[.,]\d{1,3})?\s*[" + DASHES + r"]\s*\d{1,4}(?:[.,]\d{1,3})?[A-Za-z]{0,2})" + _TAIL)
# visual order puts an Arabic letter flush against the number, so the page side
# must not require a non-Arabic character before the token.
TOKV = re.compile(r"(?<![\d.,A-Za-z])(\d{1,4}(?:[.,]\d{1,3})?\s*[" + DASHES + r"]\s*\d{1,4}(?:[.,]\d{1,3})?[A-Za-z]{0,2})" + _TAIL)


def visual_tokens(pdf):
    doc = pymupdf.open(pdf)
    vis = []
    for pno in range(len(doc)):
        for b in doc[pno].get_text("rawdict")["blocks"]:
            if b.get("type") != 0:
                continue
            for l in b["lines"]:
                chars = []
                for s in l["spans"]:
                    for c in s["chars"]:
                        chars.append((round(c["bbox"][0], 2), c["c"]))
                vis.append("".join(c for _, c in sorted(chars, key=lambda t: t[0])))
    doc.close()
    return vis


def source_tokens(path):
    h = open(path, encoding="utf-8").read()
    t = re.sub(r'<span class="anc">zz[^<]*zz</span>', " ", h)   # build anchors are not text
    t = re.sub(r"<[^>]+>", " ", t)
    t = re.sub(r"[\u2066-\u2069\u200e\u200f]", "", t)
    return [m.group(1) for m in TOK.finditer(t)]


def main():
    pdf = sys.argv[1]
    src = None
    if "--src" in sys.argv:
        src = sys.argv[sys.argv.index("--src") + 1]
    vis = visual_tokens(pdf)
    vtext = " ".join(vis)
    vset = set(m.group(1) for m in TOKV.finditer(vtext))
    if src:
        stoks = source_tokens(src)
    else:
        stoks = sorted(vset)
    uniq = sorted(set(stoks))
    missing = []
    reversed_only = []
    wrapped = []
    # a token split across a line break is not a reversal: the line break falls
    # inside the token and the two halves print in the right order on their lines.
    import pymupdf as _pm
    _doc = _pm.open(pdf)
    rawtext = "\n".join(pg.get_text() for pg in _doc)
    for t in uniq:
        if t in vset:
            continue
        if any(t[:k] + "\n" + t[k:] in rawtext or t[:k] + " \n" + t[k:] in rawtext
               for k in range(1, len(t))):
            wrapped.append(t)
            continue
        a, b = [x.strip() for x in re.split("[" + DASHES + "]", t, 1)]
        if (b + "-" + a) in vset or (b + "\u2013" + a) in vset or (b + "\u2014" + a) in vset:
            reversed_only.append((t, b + "-" + a))
        else:
            missing.append(t)
    bydash = {}
    for t in uniq:
        d = re.search("[" + DASHES + "]", t).group(0)
        bydash[d] = bydash.get(d, 0) + 1
    # page-side tokens the source never prints: catch a reversed pair that exists
    # only on the page (the source->page pass above cannot see it).
    sset = set(uniq)
    for t in sorted(vset):
        if t in sset:
            continue
        if " " in t or "\n" in t or "\t" in t:
            wrapped.append(t)   # a break or a stretch inside the pair is not a reversal
            continue
        a, b = [x.strip() for x in re.split("[" + DASHES + "]", t, 1)]
        if not a or not b:
            continue
        for dd in DASHES:
            if (a + dd + b) in sset:
                reversed_only.append((a + dd + b, t))
    print("source tokens: %d (%d distinct) | on page: %d distinct | reversed: %d | not found: %d | wrapped across a line break: %d"
          % (len(stoks), len(uniq), len(vset), len(reversed_only), len(missing), len(wrapped)))
    print("by dash: " + ", ".join("%s=%d" % ("U+%04X" % ord(k), v) for k, v in sorted(bydash.items())))
    for t in wrapped[:20]:
        print("  wrapped (not reversed): %s" % t)
    for t, r in reversed_only[:20]:
        print("  REVERSED %s printed as %s" % (t, r))
    for t in missing[:20]:
        print("  not found on page: %s" % t)
    if "--json" in sys.argv:
        out = sys.argv[sys.argv.index("--json") + 1]
        json.dump({"tokens": len(stoks), "distinct": len(uniq),
                   "reversed": reversed_only, "missing": missing},
                  open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    return 1 if (reversed_only or missing) else 0


if __name__ == "__main__":
    sys.exit(main())
