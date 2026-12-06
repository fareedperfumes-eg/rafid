# -*- coding: utf-8 -*-
"""Direction check that reads geometry, not extracted text.

An Arabic RTL paragraph can reverse a Latin arithmetic expression on the page
while pdftotext still hands back something that looks plausible. So this tool
never looks at extraction order. It takes the tokens of the expression in
source order, finds each one on the rendered page, and checks that their
x-coordinates increase. Left-to-right means increasing x.

Self-test:  python3 dircheck.py --selftest
    good build: /downloads/v1/Volume1_Desalination_Encyclopedia_AR.pdf  p.24
    broken build: /downloads/qa_plus/before_v1.pdf                      p.24
    The checker must pass the first and fail the second, or it is not trusted.
"""
import sys, argparse
import pymupdf


def line_band(page, anchor):
    rects = page.search_for(anchor)
    if not rects:
        return None
    r = rects[0]
    return (r.y0 - 4, r.y1 + 4)


def token_positions(page, tokens, band):
    out = []
    for t in tokens:
        hits = [r for r in page.search_for(t) if band[0] <= (r.y0 + r.y1) / 2 <= band[1]]
        if not hits:
            return None
        out.append((t, hits[0].x0))
    return out


def check(pdf, page_no, anchor, tokens):
    doc = pymupdf.open(pdf)
    page = doc[page_no - 1]
    band = line_band(page, anchor)
    if band is None:
        return "anchor-not-found", []
    pos = token_positions(page, tokens, band)
    if pos is None:
        return "token-not-found", []
    xs = [x for _, x in pos]
    ok = all(b > a for a, b in zip(xs, xs[1:]))
    return ("ltr" if ok else "reversed"), pos


def find_page(pdf, anchor):
    """Page numbers move whenever a chapter is edited, so never hardcode one."""
    doc = pymupdf.open(pdf)
    for i, page in enumerate(doc, 1):
        if page.search_for(anchor):
            return i
    return None


def make_control(path="/downloads/qa_dir/ctl.pdf"):
    """A control built now, not a stale file: one page with the expression
    unisolated (must read reversed) and one page with it isolated (must read
    left-to-right). Both pages come from the same fonts and the same HTML."""
    import subprocess, os
    html = """<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>
@page{size:A4;margin:20mm} body{font-family:"Noto Naskh Arabic",serif;font-size:12pt}
p{margin:30mm 0} .pg{page-break-before:always}
</style></head><body>
<p>عند 25 + 273.15 = 298.15 كلفن يكون الفرق صغيرًا.</p>
<p class="pg">عند <span dir="ltr" style="unicode-bidi:isolate">25 + 273.15 = 298.15</span> كلفن يكون الفرق صغيرًا.</p>
</body></html>"""
    src = path.replace(".pdf", ".html")
    os.makedirs(os.path.dirname(src), exist_ok=True)
    open(src, "w", encoding="utf-8").write(html)
    subprocess.run(["google-chrome", "--headless", "--no-sandbox", "--disable-gpu",
                    "--print-to-pdf=" + path, "--no-pdf-header-footer", "file://" + src],
                   check=True, capture_output=True, timeout=120)
    return path


def selftest():
    tokens = ["25", "273.15", "298.15"]
    ctl = make_control()
    b, bp = check(ctl, 1, "298.15", tokens)
    g, gp = check(ctl, 2, "298.15", tokens)
    print("planted defect :", b, [x for _, x in bp])
    print("planted clean  :", g, [x for _, x in gp])
    good_pdf = "/downloads/v1/Volume1_Desalination_Encyclopedia_AR.pdf"
    page = find_page(good_pdf, "298.15")
    if page is None:
        print("selftest: FAIL (anchor absent from the built volume)")
        return 1
    v, vp = check(good_pdf, page, "298.15", tokens)
    print("built volume p.%d :" % page, v, [x for _, x in vp])
    ok = (b == "reversed" and g == "ltr" and v == "ltr")
    print("selftest:", "PASS (rejects the planted defect, accepts both clean cases)" if ok else "FAIL")
    return 0 if ok else 1


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pdf"); ap.add_argument("--page", type=int)
    ap.add_argument("--anchor"); ap.add_argument("--tokens", nargs="+")
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()
    if a.selftest:
        return selftest()
    status, pos = check(a.pdf, a.page, a.anchor, a.tokens)
    print(status, pos)
    return 0 if status == "ltr" else 1


if __name__ == "__main__":
    sys.exit(main())
