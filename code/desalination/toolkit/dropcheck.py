# -*- coding: utf-8 -*-
"""Silent-drop check: every block the sources ask for must exist on the page.

Why this exists
---------------
build.py skipped any line inside a [[refs]] block that did not start with "-",
and it skipped it without a word. The volume built, passed every other checker,
and was missing content. A renderer that drops content silently can do it to any
block type, so this walks each source file with the same block grammar the
renderer uses and counts what each file must produce, then counts what the
rendered HTML actually carries, file by file.

Block types counted
-------------------
paragraph (a run of consecutive plain lines is ONE paragraph), table, box,
figure, equation, listitem, bib (every non-empty line in a [[refs]] block).

Attribution
-----------
Each source file maps to one rendered section: a chapter file (@chapter N) to
<section class="chapter" id="chN">, a part file (@part K) to
<section class="chapter special" id="K">. Generated front matter (cover, title
page, disclaimer, TOC) sits outside every such section, so it is not counted on
either side and cannot mask a drop.

Usage
-----
    python3 toolkit/dropcheck.py --vol /downloads/v5 --n 5
    python3 toolkit/dropcheck.py --vol /downloads/v5 --n 5 --per-bucket
    python3 toolkit/dropcheck.py --selftest
"""
import argparse, glob, os, re, sys

TYPES = ["paragraph", "table", "box", "figure", "equation", "listitem", "bib", "refprose"]
HTML = {
    "table": r'<div class="tblwrap',
    "box": r'<div class="box[ "]',
    "figure": r'<figure id="fig-',
    "equation": r'<div class="eqrow"',
    "paragraph": r"<p[ >]",
    "refprose": r'<p class="refline"',
}
RAW_TAG = {
    "paragraph": r"<p[ >]",
    "table": r'<div class="tblwrap',
    "box": r'<div class="box[ "]',
    "figure": r"<figure",
    "equation": r'<div class="eqrow"',
}


# ---------------------------------------------------------------- source side
def count_file(path):
    """What one source file must put on the page, by the renderer's grammar."""
    lines = open(path, encoding="utf-8").read().split("\n")
    head = lines[0]
    m = re.match(r"@chapter\s+(\d+)\s*\|", head)
    if m:
        key = "ch" + m.group(1)
    else:
        m = re.match(r"@part\s+(\w+)\s*\|", head)
        if not m:
            raise SystemExit("dropcheck: %s has no @chapter/@part header" % path)
        key = m.group(1)
    c = dict.fromkeys(TYPES, 0)
    _walk(lines[1:], c)
    return key, c


def _walk(lines, c):
    i = 0
    para = 0

    def flush():
        nonlocal para
        if para:
            c["paragraph"] += 1
            para = 0

    while i < len(lines):
        s = lines[i].strip()
        if not s:
            flush(); i += 1; continue
        if s.startswith("[[box:"):
            flush()
            c["box"] += 1
            j = i + 1
            body = []
            while not lines[j].strip().startswith("[[/box]]"):
                body.append(lines[j]); j += 1
            _walk(body, c)
            i = j + 1; continue
        if s.startswith("[[fig:"):
            flush(); c["figure"] += 1; i += 1; continue
        if s.startswith("[[table:"):
            flush(); c["table"] += 1
            j = i + 1
            while not lines[j].strip().startswith("[[/table]]"):
                j += 1
            i = j + 1; continue
        if s.startswith("[[eqx]]"):
            flush(); c["equation"] += 1
            j = i + 1
            while not lines[j].strip().startswith("[[/eqx]]"):
                j += 1
            i = j + 1; continue
        if s.startswith("[[eq"):
            flush(); c["equation"] += 1
            j = i + 1
            while not lines[j].strip().startswith("[[/eq]]"):
                j += 1
            i = j + 1; continue
        if s.startswith("[[refs]]"):
            flush()
            j = i + 1
            while not lines[j].strip().startswith("[[/refs]]"):
                t = lines[j].strip()
                if t.startswith("-"):
                    c["bib"] += 1
                elif t:
                    # a non-bullet line in a bibliography block is exactly the
                    # shape that used to vanish; it must reach the page too
                    c["refprose"] += 1
                j += 1
            i = j + 1; continue
        if s.startswith("### ") or s.startswith("## "):
            flush(); i += 1; continue
        if s.startswith("- ") or re.match(r"\d+\.\s", s):
            flush()
            while i < len(lines) and (lines[i].strip().startswith("- ") or re.match(r"\d+\.\s", lines[i].strip())):
                c["listitem"] += 1
                i += 1
            continue
        if s.startswith("<"):
            flush()
            for t, pat in RAW_TAG.items():
                c[t] += len(re.findall(pat, s))
            if "<li>" in s:
                c["listitem"] += len(re.findall(r"<li>", s))
            i += 1; continue
        para += 1
        i += 1
    flush()


def source_counts(vdir):
    out = {}
    for p in sorted(glob.glob(os.path.join(vdir, "ch", "*.txt"))):
        key, c = count_file(p)
        if key in out:
            raise SystemExit("dropcheck: two source files claim %s: %s" % (key, p))
        out[key] = c
    return out


# ---------------------------------------------------------------- rendered side
def html_sections(path):
    h = open(path, encoding="utf-8").read()
    body = h.split("</style>", 1)[-1]
    out = {}
    for m in re.finditer(r'<section class="chapter[^"]*" id="([^"]+)"', body):
        start = m.end()
        end = body.find("</section>", start)
        if end == -1:
            end = len(body)
        span = body[start:end]
        out[m.group(1)] = span
    return out


def count_html(span):
    c = {}
    for t, pat in HTML.items():
        c[t] = len(re.findall(pat, span))
    c["bib"] = 0
    for blk in re.findall(r'<ol class="refs"[^>]*>(.*?)</ol>', span, re.S):
        c["bib"] += len(re.findall(r"<li>", blk))
    c["listitem"] = len(re.findall(r"<li>", span)) - c["bib"]
    c["refprose"] = len(re.findall(r'<p class="refline"', span))
    c["paragraph"] -= c["refprose"]
    return c


def compare(vdir, html, label="", per_bucket=False, quiet=False):
    src = source_counts(vdir)
    sec = html_sections(html)
    problems = []
    missing = [k for k in src if k not in sec]
    if missing:
        problems.append(("section absent", missing, None, None))
    extra = [k for k in sec if k not in src]
    if extra:
        problems.append(("section with no source", extra, None, None))
    for key in src:
        if key not in sec:
            continue
        h = count_html(sec[key])
        for t in TYPES:
            if src[key][t] != h[t]:
                problems.append((t, key, src[key][t], h[t]))
    if not quiet:
        print("%s: %d source files, %d rendered sections" % (label, len(src), len(sec)))
        if per_bucket:
            for key in sorted(src):
                h = count_html(sec.get(key, ""))
                diffs = ["%s %d->%d" % (t, src[key][t], h[t]) for t in TYPES if src[key][t] != h[t]]
                print("  %-8s %s" % (key, "ok" if not diffs else ", ".join(diffs)))
        if not problems:
            print("  all %d block types match in every section" % len(TYPES))
        for p in problems:
            print("  MISMATCH %s" % (p,))
    return problems


def selftest():
    """A clean control plus one planted defect in each of two block types."""
    import tempfile, shutil
    vol, n = "/downloads/v5", 5
    html = os.path.join(vol, "vol%d.html" % n)
    ok = True
    base = compare(vol, html, "clean build")
    print("clean build       :", "accepted" if not base else "REJECTED (%d problems)" % len(base))
    ok &= not base
    src = open(html, encoding="utf-8").read()
    # plant inside a rendered chapter section: a defect in generated front
    # matter (the legend boxes) would be outside every section by design and
    # prove nothing about the check.
    body = src.split("</style>", 1)[-1]
    anchor = body.find('<section class="chapter')
    tmp = tempfile.mkdtemp()
    try:
        for kind, pat in (("table", r'<div class="tblwrap.*?</div></div>'),
                          ("box", r'<div class="box [a-z]+">.*?</div></div>'),
                          ("paragraph", r"<p[ >].*?</p>")):
            m = None
            for cand in re.finditer(pat, src, re.S):
                if cand.start() > anchor:
                    m = cand
                    break
            if m is None:
                print("planted %-8s: COULD NOT PLANT (no match inside a section)" % kind)
                ok = False
                continue
            doctored = src[:m.start()] + src[m.end():]
            p = os.path.join(tmp, "d.html")
            open(p, "w", encoding="utf-8").write(doctored)
            bad = compare(vol, p, "planted-" + kind, quiet=True)
            caught = any(b[0] == kind for b in bad)
            print("planted %-8s: %s" % (kind, "caught" if caught else "MISSED"))
            ok &= caught
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print("selftest:", "PASS" if ok else "FAIL")
    return 0 if ok else 1


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--vol")
    ap.add_argument("--n", type=int)
    ap.add_argument("--per-bucket", action="store_true")
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()
    if a.selftest:
        return selftest()
    v = a.vol.rstrip("/")
    html = os.path.join(v, "vol%d.html" % a.n)
    if not os.path.exists(html):
        print("dropcheck: no rendered HTML at %s" % html)
        return 2
    bad = compare(v, html, "v%d" % a.n, per_bucket=a.per_bucket)
    if bad:
        print("DROPCHECK FAILED: %d mismatches" % len(bad))
        return 1
    print("dropcheck: clean")
    return 0


if __name__ == "__main__":
    sys.exit(main())
