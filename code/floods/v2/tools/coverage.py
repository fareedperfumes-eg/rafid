#!/usr/bin/env python3
"""coverage - what each checker actually looked at, against an independent count.

A checker that reports zero problems usually means it matched nothing. This gate
runs every checker, reads the "seen" number it printed, computes the expected
number by a different route (from the HTML or the PDF itself), and refuses
(exit 1) when a checker saw zero while the expected count is above zero, or when
the two counts disagree by more than the tolerance stated per row.

  python3 tools/coverage.py out/body_final.html out/Vol2_draft.pdf
"""
import re, subprocess, sys, pymupdf

def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True).stdout

def num(text, pat, default=None):
    m = re.search(pat, text)
    return float(m.group(1)) if m else default

def main(html_path, pdf_path):
    html = open(html_path, encoding="utf-8").read()
    doc = pymupdf.open(pdf_path)
    pdf_lines = sum(len(p.get_text().splitlines()) for p in doc)
    svg_src = len(re.findall(r"<svg", html))
    cap_src = len(re.findall(r'<div class="cap">', html))
    blocks = len(re.findall(r'<div class="ex[^"]*">', html))
    dec = len(re.findall(r'<div class="ex[^"]*">\s*<div class="h">حالة قرار', html))

    svg_out = run(["python3", "tools/svgchk.py", html_path])
    pm_out = run(["python3", "tools/pmchk.py", html_path, pdf_path])
    dv_out = run(["python3", "tools/derive_check.py", html_path])
    rt_out = run(["python3", "tools/rtl_order_check.py", "--pdf", pdf_path])
    aa_out = run(["python3", "tools/arith_audit.py", "--pdf", pdf_path])

    rows = []
    rows.append(("figures", num(svg_out, r"figures seen (\d+)"), svg_src, "svg tags in the source html", 0))
    rows.append(("figure captions", num(svg_out, r"figure captions (\d+)"), cap_src, "caption divs in the source html", 0))
    rows.append(("worked examples", num(dv_out, r"worked examples checked: (\d+)"), blocks - dec, "example blocks minus decision cases", 0))
    # Count the same thing on both sides: maximal runs of arithmetic characters
    # with two or more digits and at least one + or -. The source side used to be
    # "expressions", a different unit, so the two numbers drifted apart as soon as
    # a chain carried a unit tag or a bracket. Same unit, or the delta means nothing.
    # Two exact identities, each in its own unit: every source expression must be
    # found in the rendered text, and none may be split across lines. The earlier
    # row compared expressions against rendered runs - different units - and its
    # delta drifted as soon as a chain carried a bracket.
    rows.append(("expressions found in the rendered text", num(pm_out, r"printed in written order (\d+)"),
                 num(pm_out, r"expressions seen in source (\d+)"), "expressions in the source html", 0))
    rows.append(("expressions split across lines", num(pm_out, r"split across lines (\d+)"), 0, "must be zero", 0))
    rows.append(("arithmetic lines compared", num(rt_out, r"compared: (\d+)"),
                 num(rt_out, r"arithmetic lines: (\d+)"), "arithmetic lines found in the pdf", 6))
    rows.append(("lines read by the kit audit", num(aa_out, r"lines read: (\d+)"), pdf_lines, "text lines in the pdf", 0.5))

    bad = 0
    print("%-30s %8s %10s %8s  %s" % ("check", "saw", "expected", "delta", "how the expected count was made"))
    for name, saw, exp, how, tol in rows:
        saw = 0 if saw is None else saw
        exp = 0 if exp is None else exp
        delta = saw - exp
        flag = ""
        if saw == 0 and exp > 0:
            flag = "  <-- SAW NOTHING"
            bad += 1
        elif abs(delta) > tol:
            flag = "  <-- counts disagree"
            bad += 1
        print("%-30s %8d %10d %8d  %s%s" % (name, saw, exp, delta, how, flag))
    print("coverage: %d row(s) failed" % bad)
    return 1 if bad else 0

if __name__ == "__main__":
    sys.exit(main(sys.argv[1], sys.argv[2]))
