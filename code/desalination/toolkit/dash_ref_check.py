# -*- coding: utf-8 -*-
"""Sweep a built PDF for number-dash-number references printed in reversed order.

Three passes, because each one misses something the others catch:

1. LINE pass (authoritative for order). Words are grouped into visual lines and
   sorted left to right by x, exactly what a reader sees. A pair is CORRECT when
   that visual order matches a source pair, REVERSED when only the swapped order
   matches a source pair. Nothing here trusts the text layer's logical order.
2. FULL-TEXT pass (coverage). page.get_text() over the whole page, including
   table cells and contents dot leaders, so a pair the line grouping breaks
   apart is still counted and compared against the source list.
3. REVERSE pass. Every pair visible on a page must have a counterpart in the
   source list; a page pair whose swap is in the source list is a reversal.

Dash kinds covered: hyphen, U+2012 figure dash, U+2013 en dash, U+2014 em dash,
U+2015 horizontal bar, U+2212 minus. Numbers may carry decimals (0.60-0.62),
four-digit years (2002-2011) and a Latin suffix (6-4b).

Self-test:  python3 dash_ref_check.py --selftest
"""
import argparse, glob, os, re, sys

DASHCH = "-\u2012\u2013\u2014\u2015\u2212"
NUMTOK = r"\d{1,4}(?:\.\d+)?[A-Za-z]?"
PAIR = re.compile(r"(?<![\d.,\u0660-\u0669])(?<![\d][%s])(%s)\s*[%s]\s*(%s)(?![\d.,\u0660-\u0669])(?![%s]\d)"
                  % (DASHCH, NUMTOK, DASHCH, NUMTOK, DASHCH))
ONETOK = re.compile(r"^(%s)[%s](%s)$" % (NUMTOK, DASHCH, NUMTOK))
NUM = re.compile(r"^[\d\u0660-\u0669,.]+$")
DASHTOK = set(DASHCH)
URLISH = re.compile(r"(://|/|\.html|\.pdf|\.htm|www\.|doi|@)")
OPS = set("=+\u00f7\u00d7\u2248\u2264\u2265<>")


def pairs_in_text(t):
    """Pairs as (left, right) with a Latin suffix folded to lower case, because a
    code such as D4516-19a and its rendering D4516-19A are the same token."""
    out = set()
    for m in PAIR.finditer(t):
        l, r = m.group(1), m.group(2)
        if l != r:
            out.add((l, r.lower()))
    return out


ISOLATED = re.compile(r'<span class="(?:nref|arith)" dir="ltr">.*?</span>|<bdi[^>]*>.*?</bdi>', re.S)


def unisolated_pairs(path):
    """Pairs in the assembled HTML that are NOT inside an LTR isolation span.

    This is the structural half of the check: it covers the front matter, the
    contents list, the table and figure lists and the audit page, because it
    reads the whole assembled document rather than the chapter bodies.
    """
    import html as h
    t = open(path, encoding="utf-8").read()
    t = re.sub(r"<style.*?</style>", " ", t, flags=re.S)
    t = ISOLATED.sub(" \u0000 ", t)
    t = re.sub(r"<[^>]+>", " ", t)
    return pairs_in_text(h.unescape(t))


def html_pairs(path):
    """Pairs actually visible in the built HTML: captions, TOC and body alike."""
    import html as h
    t = open(path, encoding="utf-8").read()
    t = re.sub(r"<style.*?</style>", " ", t, flags=re.S)
    t = re.sub(r"<[^>]+>", " ", t)
    return pairs_in_text(h.unescape(t))


def source_pairs(directory):
    pairs = set()
    for path in sorted(glob.glob(os.path.join(directory, "*.txt"))):
        t = open(path, encoding="utf-8").read()
        titles = " ".join(re.findall(r"\[\[[a-z]+:[a-z]+\|([^\]]*)\]\]", t))
        body = re.sub(r"\[\[[^\]]*\]\]", " ", t)
        body = re.sub(r"<[^>]+>", " ", body)
        pairs |= pairs_in_text(body + " " + titles)
    return pairs


def visual_lines(words, tol=4.0):
    """Group words into visual lines by baseline, then order each line by x."""
    words = sorted(words, key=lambda w: ((w[1] + w[3]) / 2, w[0]))
    lines, cur, cy = [], [], None
    for w in words:
        y = (w[1] + w[3]) / 2
        if cy is None or abs(y - cy) <= tol:
            cur.append(w)
            cy = y if cy is None else (cy * (len(cur) - 1) + y) / len(cur)
        else:
            lines.append(cur); cur = [w]; cy = y
    if cur:
        lines.append(cur)
    for ln in lines:
        ln.sort(key=lambda w: w[0])
    return lines


def classify(pairs, found, seen, pno, samples, where, dashmap=None, line=""):
    ok = rev = unknown = 0
    dashmap = dashmap or {}
    for pr in found:
        dash = dashmap.get(pr)
        if dash in ("\u2014", "\u2015") and not pr in pairs:
            continue  # prose dash or table placeholder, not a reference pair
        if dash == "\u2212" and OPS & set(line) and pr not in pairs:
            continue  # a minus sign inside an arithmetic expression
        if pr in pairs:
            ok += 1; seen.add(pr)
        elif (pr[1], pr[0]) in pairs:
            rev += 1
            samples.append((pno, "%s-%s" % pr, "reversed", where))
        else:
            unknown += 1
            samples.append((pno, "%s-%s" % pr, "no source pair", where))
    return ok, rev, unknown


def scan(pdf, pairs, verbose=False):
    try:
        import pymupdf
    except ImportError:
        import fitz as pymupdf
    doc = pymupdf.open(pdf)
    ok = rev = unknown = 0
    seen = set()
    samples = []
    text_only = []
    for pno, page in enumerate(doc, 1):
        words = [w for w in page.get_text("words")
                 if w[4].strip() and not URLISH.search(w[4])]
        line_found = set()
        for ln in visual_lines(words):
            joined = " ".join(w[4] for w in ln)
            found = pairs_in_text(joined)
            line_found |= found
            dashmap = {}
            for m in PAIR.finditer(joined):
                dashmap[(m.group(1), m.group(2))] = joined[m.start(1) + len(m.group(1)):m.start(2)].strip()
            a, b, c = classify(pairs, found, seen, pno, samples, "line", dashmap, joined)
            ok, rev, unknown = ok + a, rev + b, unknown + c
        # coverage pass: whole page text, table cells and leaders included
        page_text = " ".join(w[4] for w in words)
        pagedash = {}
        for m in PAIR.finditer(page_text):
            pagedash[(m.group(1), m.group(2))] = page_text[m.start(1) + len(m.group(1)):m.start(2)].strip()
        for pr in pairs_in_text(page_text):
            if pr in line_found:
                continue
            if pagedash.get(pr) in ("\u2014", "\u2015") and pr not in pairs:
                continue
            if pr in pairs:
                seen.add(pr)
                text_only.append((pno, "%s-%s" % pr))
            elif (pr[1], pr[0]) in pairs:
                rev += 1
                samples.append((pno, "%s-%s" % pr, "reversed", "fulltext"))
            else:
                unknown += 1
                samples.append((pno, "%s-%s" % pr, "no source pair", "fulltext"))
    total = ok + rev + unknown
    print("source pairs: %d (matched on pages: %d) | rendered pairs found: %d | correct: %d | reversed: %d | no source pair: %d"
          % (len(pairs), len(seen), total, ok, rev, unknown))
    print("  source pairs never seen on a page: %d | pairs found only by the full-text pass: %d"
          % (len(pairs) - len(seen), len(text_only)))
    if samples and (verbose or rev or unknown):
        for pno, txt, kind, where in samples[:30]:
            print("  page %-4d %-12s %-14s (%s)" % (pno, txt, kind, where))
    if verbose:
        missing = sorted(pairs - seen)
        for pr in missing[:25]:
            print("  never seen: %s-%s" % pr)
    if text_only and verbose:
        for pno, txt in text_only[:20]:
            print("  full-text only: page %-4d %s" % (pno, txt))
    return rev, unknown


def selftest():
    cases = [
        ("x 2-8 y", {("2", "8")}, True),
        ("x 8-2 y", {("2", "8")}, False),
        ("الجدول 2\u20138 هنا", {("2", "8")}, True),
        ("الجدول 8\u20132 هنا", {("2", "8")}, False),
        ("range 1\u201410", {("1", "10")}, True),
        ("range 10\u20141", {("1", "10")}, False),
        ("0.60\u20130.62", {("0.60", "0.62")}, True),
        ("0.62\u20130.60", {("0.60", "0.62")}, False),
        ("2002\u20142011", {("2002", "2011")}, True),
        ("2011\u20142002", {("2002", "2011")}, False),
        ("6-4b", {("6", "4b")}, True),
        ("6b-4", {("6", "4b")}, False),
        ("5\u22123", {("5", "3")}, True),
        ("v2.4\u20132.9 here", {("2.4", "2.9")}, True),
        ("v2.9\u20132.4 here", {("2.4", "2.9")}, False),
        ("13\u20142", {("2", "13")}, False),
        ("d451 6-19a.html", {("2", "8")}, False),
    ]
    bad = 0
    for text, src, want in cases:
        found = pairs_in_text(text)
        got = any(pr in src for pr in found)
        if got != want:
            bad += 1
            print("FAIL %-24r found=%s want=%s" % (text, found, want))
    print("selftest: %d cases, %d failures" % (len(cases), bad))
    return 1 if bad else 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir")
    ap.add_argument("--pdf")
    ap.add_argument("--html", help="built HTML: the authoritative list of visible pairs")
    ap.add_argument("--verbose", action="store_true")
    ap.add_argument("--unisolated", action="store_true",
                    help="structural pass: pairs in the assembled HTML outside any isolation span")
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()
    if a.selftest:
        return selftest()
    if a.unisolated:
        bad = unisolated_pairs(a.html)
        print("unisolated pairs in assembled HTML: %d" % len(bad))
        for pr in sorted(bad)[:20]:
            print("  %s-%s" % pr)
        return 0
    pairs = html_pairs(a.html) if a.html else source_pairs(a.dir)
    rev, unknown = scan(a.pdf, pairs, a.verbose)
    return 0


if __name__ == "__main__":
    sys.exit(main())
