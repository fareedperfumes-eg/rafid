# -*- coding: utf-8 -*-
"""Structural half of the reference-pair check: does every number-dash-number
pair in the ASSEMBLED document sit inside an LTR isolation?

Reads the built HTML as a tree of text nodes and tracks, for each text node,
whether it is inside any element that already forces left-to-right layout:

  * <span class="nref" dir="ltr">  reference pairs written by build.py
  * <span class="arith" dir="ltr"> arithmetic expressions
  * <bdi>                          bidirectional isolation
  * any element carrying dir="ltr" (the bibliography container, code blocks)

A pair outside all of them is a risk: inside an RTL line its two numbers are
laid out right to left, so "2-8" prints as "8-2". This pass is what covers the
front matter - contents, table list, figure list, audit page - because it reads
the whole document, not the chapter bodies.

Usage: python3 unisolated_scan.py --html volN.html
"""
import argparse, html as h, re, sys
from html.parser import HTMLParser

DASHCH = "-\u2012\u2013\u2014\u2015\u2212"
NUMTOK = r"\d{1,4}(?:\.\d+)?[A-Za-z]?"
PAIR = re.compile(r"(?<![\d.,])(%s)\s*[%s]\s*(%s)(?![\d.,])" % (NUMTOK, DASHCH, NUMTOK))
URLISH = re.compile(r"(://|\.html|\.pdf|\.htm|www\.|doi:|@)")


class Scanner(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []          # list of bool: element isolates LTR
        self.bad = []            # (pair, text snippet, isolating ancestor count)
        self.nodes = 0
        self.isolated_nodes = 0
        self.in_style = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "style":
            self.in_style += 1
        iso = ((a.get("dir", "").lower() == "ltr"
                or a.get("direction", "").lower() == "ltr")
               or tag in ("bdi", "code", "pre"))
        if tag == "span" and "nref" in (a.get("class") or "") and a.get("dir") == "ltr":
            iso = True
        if tag == "span" and "arith" in (a.get("class") or "") and a.get("dir") == "ltr":
            iso = True
        self.stack.append(iso)

    def handle_startendtag(self, tag, attrs):
        pass

    def handle_endtag(self, tag):
        if tag == "style" and self.in_style:
            self.in_style -= 1
        if self.stack:
            self.stack.pop()

    def handle_data(self, data):
        if self.in_style or not data.strip():
            return
        # a pair wrapped in LRI/PDI (U+2066 / U+2069) is isolated by the bidi
        # algorithm itself, which is how an SVG label has to do it: SVG cannot
        # hold a span.
        data = re.sub("\u2066[^\u2069]*\u2069", " \u0000 ", data)
        self.nodes += 1
        iso = any(self.stack)
        if iso:
            self.isolated_nodes += 1
            return
        for m in PAIR.finditer(data):
            if m.group(1) == m.group(2):
                continue
            if URLISH.search(data[max(0, m.start() - 40):m.end() + 10]):
                continue
            self.bad.append(("%s-%s" % (m.group(1), m.group(2)),
                             re.sub(r"\s+", " ", data[max(0, m.start() - 60):m.end() + 20])))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--html", required=True)
    ap.add_argument("--verbose", action="store_true")
    a = ap.parse_args()
    s = Scanner()
    s.feed(open(a.html, encoding="utf-8").read())
    print("text nodes: %d (isolated: %d) | pairs outside isolation: %d"
          % (s.nodes, s.isolated_nodes, len(s.bad)))
    seen = set()
    for pr, ctx in s.bad:
        if pr in seen:
            continue
        seen.add(pr)
        print("  %-12s %s" % (pr, ctx[:110]))
    return 0


if __name__ == "__main__":
    sys.exit(main())
