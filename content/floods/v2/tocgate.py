# -*- coding: utf-8 -*-
"""The contents page must print each entry's own number, exactly once.

The defect this exists for: the generator printed the parent number and then the
child number that already contained it, so section 2.1.1 was printed as
"2.1.2.1.1" and section 2.15.1 as "2.15.2.15.1". Nothing downstream could see it:
the anchors were right, the links worked, and the printed number was the only
thing wrong. So the number is compared with the number inside its own anchor, and
a four-part number whose halves repeat is refused outright.
"""
import re


def toc_gate(html):
    ent = re.findall(r'<div class="(l[12])"><a href="#([^"]+)"><span class="t">(.*?)</span></a>', html, re.S)
    if not ent:
        raise SystemExit("BUILD STOPPED: no contents entry found, so the contents cannot be checked")
    bad, checked = [], 0
    for lvl, anchor, text in ent:
        text = re.sub(r"<[^>]+>", "", text)
        m = re.match(r"\s*(\d+(?:\.\d+)+)\s+", text)
        if not m:
            bad.append((anchor, "entry prints no number", text[:40]))
            continue
        printed = m.group(1)
        checked += 1
        want = None
        if lvl == "l2":
            am = re.fullmatch(r"s(\d+)-(\d+)-(\d+)", anchor)
            if am:
                want = "%s.%s.%s" % am.groups()
        if want and printed != want:
            bad.append((anchor, "prints %s, its anchor says %s" % (printed, want), text[:40]))
        parts = printed.split(".")
        if len(parts) == 4 and parts[0] == parts[2] and parts[1] == parts[3]:
            bad.append((anchor, "doubled number %s" % printed, text[:40]))
        rest = text[m.end():]
        if re.match(r"\d+\.\d+", rest):
            bad.append((anchor, "the title starts with a second number", rest[:40]))
    print("contents gate: %d entries checked (%d chapters, %d sections), %d problems"
          % (checked, sum(1 for e in ent if e[0] == "l1"), sum(1 for e in ent if e[0] == "l2"), len(bad)))
    if bad:
        for b in bad[:10]:
            print("   %-10s %s | %s" % b)
        raise SystemExit("BUILD STOPPED: a contents entry does not print its own number")
