#!/usr/bin/env python3
"""rtl_order_check - does every arithmetic line print in the order it was written?

The text layer of a pdf keeps the logical order of the characters; the page shows
the visual order. In a right-to-left paragraph a long arithmetic chain can be
reordered on the page while the text layer still reads correctly, so reading the
text is not enough: the two orders have to be compared against each other.

For every line that carries arithmetic and no Arabic letters:
  - logical order  = the order the characters come out of the text layer;
  - visual order   = the characters sorted by their x position on the page;
  - the sequence of numeric tokens in the two orders must be identical.
A line whose visual sequence is a different order is a reordered expression.

Printed contract (read by auditkit.py and coverage.py):
  arithmetic lines: N | compared: M | order mismatches: K
Exit 1 when K > 0.
"""
import re, sys

try:
    import pymupdf
except ImportError:
    sys.stderr.write("rtl_order_check: pymupdf is not available\n")
    raise SystemExit(2)

NUM = re.compile(r"\d[\d,]*(?:\.\d+)?")
ARABIC = re.compile(r"[\u0600-\u06FF\u0750-\u077F]")
OPCH = set("+-=\u00d7\u00f7\u00b7*/^\u2212")
ARITH_CH = set("0123456789.,()%=+-*/^\u00d7\u00f7\u00b7\u2212 \u200e\u200f")


def lines_of(page):
    """Yield (logical_text, [(x, char), ...]) for every text line on the page."""
    for block in page.get_text("rawdict")["blocks"]:
        if block.get("type") != 0:
            continue
        for line in block.get("lines", []):
            chars = []
            for span in line.get("spans", []):
                for ch in span.get("chars", []):
                    c = ch.get("c", "")
                    if not c:
                        continue
                    x = ch["bbox"][0]
                    chars.append((x, c))
            if chars:
                yield "".join(c for _, c in chars), chars


def runs_of(chars):
    """Split one line into arithmetic runs, in logical order.

    A run is a stretch of characters that carries arithmetic only: it may sit inside
    an Arabic sentence, and that is exactly where an unisolated expression gets
    reordered. Numbers outside the run (a step number, a year) cannot move it.
    """
    runs, cur = [], []
    for x, c in chars:
        if c in ARITH_CH:
            cur.append((x, c))
        else:
            if cur:
                runs.append(cur)
                cur = []
    if cur:
        runs.append(cur)
    return runs


def token_order(run):
    """Numeric tokens of one run, in logical order and in visual (x) order."""
    toks, cur = [], ""
    for x, c in run:
        if c.isdigit() or c in ".,":
            cur += c
        elif cur:
            toks.append(cur)
            cur = ""
    if cur:
        toks.append(cur)
    if len(toks) < 2:
        return None, None
    # the x of each token is the smallest x of its own characters
    idx, spans, i = 0, [], 0
    for x, c in run:
        if c.isdigit() or c in ".,":
            spans.append(x)
    # rebuild tokens with their leftmost x
    grouped, buf, xs = [], "", []
    for x, c in run:
        if c.isdigit() or c in ".,":
            buf += c
            xs.append(x)
        elif buf:
            grouped.append((buf, min(xs)))
            buf, xs = "", []
    if buf:
        grouped.append((buf, min(xs)))
    logical = [t for t, _ in grouped]
    visual = [t for t, _ in sorted(grouped, key=lambda kv: kv[1])]
    return logical, visual


def main(pdf):
    doc = pymupdf.open(pdf)
    arithmetic = compared = mismatches = 0
    problems = []
    for pno, page in enumerate(doc, 1):
        for logical_text, chars in lines_of(page):
            if not any(c in OPCH for c in logical_text):
                continue
            for run in runs_of(chars):
                lg, vs = token_order(run)
                if lg is None:
                    continue
                arithmetic += 1
                compared += 1
                if lg != vs:
                    mismatches += 1
                    if len(problems) < 8:
                        problems.append((pno, "".join(c for _, c in run).strip()[:70],
                                         " ".join(lg)[:70], " ".join(vs)[:70]))
    print("arithmetic lines: %d | compared: %d | order mismatches: %d"
          % (arithmetic, compared, mismatches))
    for pno, run, lg, vs in problems:
        print("   page %d  run: %s" % (pno, run))
        print("      written order: %s" % lg)
        print("      printed order: %s" % vs)
    if mismatches:
        print("RTL_ORDER FAIL: %d arithmetic run(s) print in a different order than written" % mismatches)
        return 1
    if arithmetic == 0:
        print("RTL_ORDER UNMEASURED: no arithmetic run was found in the pdf")
        return 2
    print("RTL_ORDER PASS: every arithmetic run prints in the order it was written")
    return 0


if __name__ == "__main__":
    args = sys.argv[1:]
    pdf = args[args.index("--pdf") + 1] if "--pdf" in args else None
    if not pdf:
        sys.stderr.write("usage: rtl_order_check.py --pdf FILE\n")
        raise SystemExit(2)
    sys.exit(main(pdf))
