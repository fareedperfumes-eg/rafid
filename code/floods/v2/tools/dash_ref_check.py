#!/usr/bin/env python3
"""dash_ref_check - two source-level defects the page cannot show you.

1. Tokens that reverse in a right-to-left paragraph: a range "2-3", a ratio
   "1:50,000", a pair "10/15". Written inside Arabic prose they can print as
   "3-2", "000,50:1", "15/10". The build wraps every such token in an isolated
   left-to-right span; this checker proves that no such token was left outside
   one, by rebuilding the inside/outside map from the html itself.
2. Cross references: every "انظر 2.4.1" or "الفصل 2.5" must point at a heading
   that exists. A reference to a section that was renamed is a dead pointer that
   reads perfectly.

Printed contract:
  dash tokens: N | outside isolation: K | cross references: M | unresolved: U
Exit 1 when K > 0 or U > 0; exit 2 when nothing could be read (never a silent pass).
"""
import os, re, sys, glob

ARABIC = re.compile(r"[\u0600-\u06FF]")
ISO_OPEN = re.compile(r'<(span|b|i|em|strong|text)\b[^>]*?(class="[^"]*\b(arith|en|inl|code)\b[^"]*"|dir="ltr")[^>]*>', re.I)
TAG = re.compile(r"<[^>]+>")
DASH = re.compile(r"(?<![\d.])\d+(?:[.,]\d+)?\s*[-\u2013\u2014/:]\s*\d+(?:[.,]\d+)?(?:[.,]\d+)?(?![\d.])")
XREF = re.compile(r"(?:انظر|راجع|الفصل|القسم|البند|الفصل رقم|في)\s+(\d+(?:\.\d+)+)")


def mask_of(html):
    """Return (text, mask) where mask[i] is True when text[i] sits inside an isolated span."""
    out, mask, depth, i = [], [], 0, 0
    stack = []
    for m in re.finditer(r"<[^>]+>", html):
        chunk = html[i:m.start()]
        for ch in chunk:
            out.append(ch)
            mask.append(any(stack))
        tag = m.group(0)
        if re.match(r"</", tag):
            if stack:
                stack.pop()
        elif ISO_OPEN.match(tag):
            stack.append(True)
        elif re.match(r"<(span|b|i|em|strong|text)\b", tag, re.I) and not tag.endswith("/>"):
            stack.append(False)
        i = m.end()
    for ch in html[i:]:
        out.append(ch)
        mask.append(any(stack))
    return "".join(out), mask


def main(directory, html_path):
    if not html_path or not os.path.exists(html_path):
        print("DASH_REF UNMEASURED: no html at %s" % html_path)
        return 2
    html = open(html_path, encoding="utf-8").read()
    text, mask = mask_of(html)

    tokens = 0
    outside = []
    for m in DASH.finditer(text):
        seg = text[max(0, m.start() - 40):m.end() + 40]
        if not ARABIC.search(seg):
            continue
        tokens += 1
        if not all(mask[m.start():m.end()]):
            outside.append((m.group(0), seg.strip()[:60]))

    ids = set(re.findall(r'id="([^"]+)"', html))
    xrefs, unresolved = 0, []
    for m in XREF.finditer(text):
        target = m.group(1)
        xrefs += 1
        parts = target.split(".")
        ok = False
        if len(parts) == 2:
            ok = ("c%s" % parts[1]) in ids or ("s%s-%s" % (parts[0], parts[1])) in ids
        else:
            ok = ("s%s-%s-%s" % (parts[0], parts[1], parts[2])) in ids
        if not ok:
            unresolved.append((target, text[max(0, m.start() - 50):m.end() + 20].strip()[:70]))

    print("dash tokens: %d | outside isolation: %d | cross references: %d | unresolved: %d"
          % (tokens, len(outside), xrefs, len(unresolved)))
    for tok, seg in outside[:8]:
        print("   not isolated: %s   in: %s" % (tok, seg))
    for tok, seg in unresolved[:8]:
        print("   dead reference: %s   in: %s" % (tok, seg))
    if tokens == 0 and xrefs == 0:
        print("DASH_REF UNMEASURED: no dash token and no cross reference found")
        return 2
    if outside or unresolved:
        print("DASH_REF FAIL: %d token(s) not isolated, %d dead reference(s)" % (len(outside), len(unresolved)))
        return 1
    print("DASH_REF PASS: %d dash token(s) isolated, %d cross reference(s) resolve" % (tokens, xrefs))
    return 0


if __name__ == "__main__":
    args = sys.argv[1:]
    def opt(name, default=None):
        return args[args.index(name) + 1] if name in args else default
    sys.exit(main(opt("--dir", "."), opt("--html")))
