#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
rtl_order_check.py — full sweep of arithmetic order on the printed page.

Text extraction follows the order the PDF writes text, not the order it lands
on the page. So a line can extract perfectly and still print with its division
reversed ("63/105 = 0.6" printed as "105/63 = 0.6"). The only reliable check is
the horizontal coordinate of each word.

This script reads every line of a PDF that contains a division, multiplication
or root sign with digits, and compares two orderings of its numeric tokens:

    logical order  = order in the text stream (what the file says)
    visual order   = order by x0 (what the reader sees, left to right)

Equal sequences: the expression prints in the order it was written.
Different sequences: something on that line is reordered — read it.

    python3 rtl_order_check.py --pdf volume.pdf
    python3 rtl_order_check.py --pdf volume.pdf --json report.json

Exit code 1 when a mismatch is found, 0 when the page agrees with the file.

Limits worth knowing
  * A sentence-final full stop or a table cell boundary can create a harmless
    mismatch; the line is printed in full so it can be judged in one glance.
  * Lines with fewer than two numeric tokens are counted but not compared.
  * This checks order, not value. Value is arith_audit.py's job.
"""

import argparse
import json
import re
import sys

TOKEN = re.compile(r"^[\d,\.%()√÷×+\-–=]+$")


def check(path):
    try:
        import pymupdf
    except ImportError:
        import fitz as pymupdf

    doc = pymupdf.open(path)
    spots, compared, mismatches = 0, 0, []
    for pno in range(len(doc)):
        page = doc[pno]
        lines = {}
        for w in page.get_text("words"):
            lines.setdefault((w[5], w[6]), []).append(w)
        for ws in lines.values():
            logical = sorted(ws, key=lambda w: w[7])
            text = " ".join(w[4] for w in logical)
            if not re.search(r"[÷×√]", text) or not re.search(r"\d", text):
                continue
            spots += 1
            nums_log = [w[4] for w in logical
                        if TOKEN.match(w[4]) and re.search(r"\d", w[4])]
            if len(nums_log) < 2:
                continue
            visual = sorted(ws, key=lambda w: w[0])
            nums_vis = [w[4] for w in visual
                        if TOKEN.match(w[4]) and re.search(r"\d", w[4])]
            compared += 1
            if nums_log != nums_vis:
                mismatches.append({"page": pno + 1, "line": text.strip()[:200],
                                   "logical": nums_log, "visual": nums_vis})
    doc.close()
    return spots, compared, mismatches


def main():
    ap = argparse.ArgumentParser(description="RTL arithmetic order sweep")
    ap.add_argument("--pdf", required=True)
    ap.add_argument("--json", help="write the mismatches to this JSON file")
    args = ap.parse_args()

    spots, compared, mismatches = check(args.pdf)
    print("arithmetic lines: %d | compared: %d | order mismatches: %d"
          % (spots, compared, len(mismatches)))
    for m in mismatches:
        print("  p%-4d %s" % (m["page"], m["line"]))
        print("        logical %s" % m["logical"])
        print("        visual  %s" % m["visual"])
    if not mismatches:
        print("Every arithmetic line prints in the order it was written.")
    if args.json:
        with open(args.json, "w", encoding="utf-8") as fh:
            json.dump({"spots": spots, "compared": compared,
                       "mismatches": mismatches}, fh, ensure_ascii=False, indent=1)
    return 1 if mismatches else 0


if __name__ == "__main__":
    sys.exit(main())
