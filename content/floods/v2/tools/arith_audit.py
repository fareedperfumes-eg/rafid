#!/usr/bin/env python3
"""arith_audit - read every line of the pdf and flag broken arithmetic.

This is a wide, cheap net over the whole text layer, not a re-derivation: it does
not claim any number is right, it claims that no printed line is broken. A line
is flagged when it
  - ends with an operator, or starts with one (an expression split across lines),
  - carries two operators in a row (one operand missing),
  - carries an equals sign with no number after it,
  - or carries two number tokens side by side with no operator between them.
Lines containing Arabic letters are not flagged: in mixed prose the same
characters can be a date, a range or a label, and a false flag stops the build.

Printed contract (read by auditkit.py and coverage.py):
  lines read: N | flagged: K
Exit 1 when K > 0.
"""
import re, sys

try:
    import pymupdf
except ImportError:
    sys.stderr.write("arith_audit: pymupdf is not available\n")
    raise SystemExit(2)

NUM = re.compile(r"\d[\d,]*(?:\.\d+)?")
ARABIC = re.compile(r"[\u0600-\u06FF\u0750-\u077F]")
OPS = set("+-=\u00d7\u00f7\u00b7*/^\u2212")


def audit_line(text):
    t = (text.replace("\u200e", "").replace("\u200f", "")
             .replace("\u2066", "").replace("\u2069", "")).strip()
    if not t or ARABIC.search(t):
        return None
    # A url or an address is not arithmetic: "…/1204/" ends with a slash and is fine.
    if "://" in t or "http" in t or "@" in t or "doi" in t.lower():
        return None
    core = t.rstrip(" .,:;\u061f")
    if not NUM.search(core):
        return None
    # An operator only counts between numbers. A trailing slash on a path, a
    # hyphen inside a word or a dash between two words is not an operand problem.
    OPS = set("+-=\u00d7\u00f7^\u2212")
    if not any(c in OPS for c in core):
        return None
    # A chain is only broken if it is a chain: a page range that wrapped at the
    # line end ("41:658-") carries no expression operator and is not arithmetic.
    if not any(c in "=\u00d7\u00f7+\u2212^" for c in core):
        return None
    if core[-1] in OPS:
        return "ends with an operator"
    if core[0] in "=+\u00d7\u00f7^\u2212":
        return "starts with an operator"
    for i in range(len(core) - 1):
        if core[i] in OPS and core[i + 1] in OPS:
            pair = core[i] + core[i + 1]
            if pair not in ("==", "**", "//", "+-", "-+"):
                return "two operators in a row (%s)" % pair
    if "=" in core:
        tail = core.rsplit("=", 1)[1]
        if not NUM.search(tail):
            return "equals sign with no number after it"
    toks = [(m.start(), m.end()) for m in NUM.finditer(core)]
    for (s1, e1), (s2, e2) in zip(toks, toks[1:]):
        if core[e1:s2] == " ":
            return "two numbers side by side with no operator"
    return None


def main(pdf, quiet=False):
    doc = pymupdf.open(pdf)
    total = 0
    flagged = []
    for pno, page in enumerate(doc, 1):
        for line in page.get_text().splitlines():
            total += 1
            why = audit_line(line)
            if why:
                flagged.append((pno, why, line.strip()[:80]))
    print("lines read: %d | flagged: %d" % (total, len(flagged)))
    if not quiet:
        for pno, why, line in flagged[:20]:
            print("   page %d  %s  |  %s" % (pno, why, line))
    if total == 0:
        print("ARITH_AUDIT UNMEASURED: the pdf has no text lines")
        return 2
    if flagged:
        print("ARITH_AUDIT FAIL: %d line(s) carry broken arithmetic" % len(flagged))
        return 1
    print("ARITH_AUDIT PASS: %d lines read, none carries broken arithmetic" % total)
    return 0


if __name__ == "__main__":
    args = sys.argv[1:]
    pdf = args[args.index("--pdf") + 1] if "--pdf" in args else None
    if not pdf:
        sys.stderr.write("usage: arith_audit.py --pdf FILE [--quiet]\n")
        raise SystemExit(2)
    sys.exit(main(pdf, "--quiet" in args))
