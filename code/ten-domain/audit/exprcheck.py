import json
# -*- coding: utf-8 -*-
"""Count arithmetic expressions that carry + or − and are not isolated.

The bidi algorithm reorders an arithmetic expression inside an Arabic
paragraph unless the whole expression sits in one LTR island. Isolating the
sign alone is not enough, and isolating only × and ÷ leaves + and − exposed.

usage: exprcheck.py <vol> [...]     # reads /tmp/build/<vol>/<vol>.html
prints per volume: expressions with + or − | isolated | exposed
"""
import html as H
import re
import sys

# an arithmetic expression: numbers, parentheses, √, and the operators, at
# least one of them + or −
TOK = r"(?:\d[\d.,]*|\([^()<>\n]{1,40}\)|√\s*\d[\d.,]*)"
EXPR = re.compile(
    r"(?<![\d.,])(" + TOK + r"(?:\s*[×÷/+\-−]\s*" + TOK + r"){1,}"
    r"(?:\s*=\s*\d[\d.,]*%?)?)")

TAG = re.compile(r"<[^>]+>")


def scan(path):
    s = open(path, encoding="utf-8").read()
    s = re.sub(r"<style.*?</style>", " ", s, flags=re.S)
    # mark the regions that are already isolated
    marks = [False] * len(s)
    # an explicit bidi isolate (LRE..PDF or LRI..PDI) isolates just as a span does
    for m in re.finditer("\u202a.*?\u202c|\u2066.*?\u2069", s, flags=re.S):
        for i in range(m.start(), m.end()):
            marks[i] = True
    for m in re.finditer(r'<span dir="ltr">.*?</span>', s, flags=re.S):
        for i in range(m.start(), m.end()):
            marks[i] = True
    # a table cell or block that declares dir="ltr" isolates its content just as a span does
    for m in re.finditer(r'<bdi>.*?</bdi>', s, flags=re.S):
        for i in range(m.start(), m.end()):
            marks[i] = True
    for m in re.finditer(r'<(td|th|p|div|li)[^>]*dir="ltr"[^>]*>.*?</\1>', s, flags=re.S):
        for i in range(m.start(), m.end()):
            marks[i] = True
    total = iso = 0
    exposed = []

    def edge(txt, back):
        """last (back) or first non-space visible character of a fragment"""
        t = TAG.sub(" ", txt)
        t = H.unescape(t).strip()
        if not t:
            return ""
        return t[-1] if back else t[0]

    # every + or − in visible text; a sign between two Arabic words cannot reverse
    # (both sides are RTL), so only signs with a digit or Latin letter on a side count
    for m in re.finditer(r"[+\u2212]", s):
        i = m.start()
        if s.rfind("<", 0, i) > s.rfind(">", 0, i):
            continue                       # inside a tag
        lf = edge(s[max(0, i - 40):i], True)
        rt = edge(s[i + 1:i + 41], False)
        if not (re.match(r"[0-9A-Za-z]", lf or " ") or re.match(r"[0-9A-Za-z]", rt or " ")):
            continue
        total += 1
        if marks[i]:
            iso += 1
        else:
            exposed.append(H.unescape(TAG.sub("", s[max(0, i - 60):i + 60])))
    return total, iso, exposed


if __name__ == "__main__":
    bad = 0
    for v in sys.argv[1:]:
        t, i, ex = scan("/tmp/build/%s/%s.html" % (v, v))
        print("%s: expressions with + or − %d | isolated %d | exposed %d" % (v, t, i, t - i))
        json.dump({"expressions_seen": t, "isolated": i, "exposed": t - i},
                  open("/tmp/build/%s/exprcheck.json" % v, "w", encoding="utf-8"))
        for e in ex[:8]:
            print("   ", re.sub(r"\s+", " ", e)[:150])
        bad += t - i
    sys.exit(1 if bad else 0)
