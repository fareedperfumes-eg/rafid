#!/usr/bin/env python3
"""pmchk - does every arithmetic expression that contains + or - print in the
order it was written?

The PDF content stream is written in *visual* order, so comparing the stream to
itself proves nothing. This checker takes the expressions from the source HTML
(logical order), rebuilds each rendered line in visual left-to-right order from
the word boxes, strips whitespace, and asks whether the logical expression
appears verbatim in that line. A mirrored expression (groups swapped, parens
flipped) does not appear and is reported.

  python3 tools/pmchk.py out/body_final.html out/Vol2_draft.pdf
Exit 1 if any expression is out of order.
"""
import re, sys, pymupdf

ALLOW = "0123456789.,\u066b\u066c=+\-\u2212*/^()% \u00d7\u00f7\u2248\u2260\u2264\u2265\u00b1"
RUN = re.compile("[" + re.escape(ALLOW) + "]{5,}")
ID = re.compile(r"^\d+([\-\u2013]\d+)+$")

def expressions(html):
    out = []
    parts = re.split(r"(<[^>]+>)", html)
    depth = 0
    for p in parts:
        if p.startswith("<"):
            if p.startswith("<svg"): depth += 1
            elif p.startswith("</svg>"): depth -= 1
            continue
        if depth: continue
        for m in RUN.finditer(p):
            s = m.group(0).strip().strip(".").strip()
            if len(re.findall(r"\d", s)) < 2: continue
            if not re.search(r"[+\-\u2212]", s): continue
            if ID.match(s): continue
            out.append(re.sub(r"\s+", "", s))
    return out

def visual_lines(page):
    words = page.get_text("words")
    lines = {}
    for w in words:
        lines.setdefault((w[5], w[6]), []).append((w[0], w[4]))
    return [re.sub(r"\s+", "", "".join(t for _, t in sorted(v, key=lambda z: z[0])))
            for v in lines.values()]

def main(html_path, pdf_path):
    exprs = expressions(open(html_path, encoding="utf-8").read())
    doc = pymupdf.open(pdf_path)
    vlines = []
    for i, page in enumerate(doc, 1):
        for ln in visual_lines(page):
            vlines.append((i, ln))
    ok, bad, wrapped = 0, [], 0
    for e in exprs:
        if any(e in ln for _, ln in vlines):
            ok += 1; continue
        toks = re.findall(r"\d+(?:[.,]\d+)?|[+\-\u2212\u00d7\u00f7=]", e)
        sameline = [ln for _, ln in vlines if all(t in ln for t in toks)]
        if sameline:
            bad.append(e)          # all tokens on one line, wrong order: mirrored
        else:
            wrapped += 1           # tokens spread over more than one line
    seen_pdf = 0
    for _, ln in vlines:
        for m in re.finditer(r"[0-9][0-9.,=+\-\u2212*/^()%\u00d7\u00f7]{3,}", ln):
            t = m.group(0)
            if len(re.findall(r"\d", t)) >= 2 and re.search(r"[+\-\u2212]", t) and not ID.match(t):
                seen_pdf += 1
    print("pmchk: expressions seen in source %d | runs with + or - seen in the rendered text %d | "
          "printed in written order %d | split across lines %d | OUT OF ORDER %d"
          % (len(exprs), seen_pdf, ok, wrapped, len(bad)))
    if len(exprs) == 0 or seen_pdf == 0:
        print("  WARNING: a zero count here means the checker matched nothing, not that the pages are clean")
    for e in bad[:15]:
        print("   written: %s" % e)
        toks = re.findall(r"\d+(?:[.,]\d+)?", e)
        for p, ln in vlines:
            if toks and all(t in ln for t in toks):
                print("   p%d visual: %s" % (p, ln[:90])); break
    return 1 if bad else 0

if __name__ == "__main__":
    sys.exit(main(sys.argv[1], sys.argv[2]))
