# -*- coding: utf-8 -*-
"""Operand-order checker for inline division / multiplication.
For every inline expression N op N[ op N ...] found in the source, it looks for the
same operand sequence in the rendered PDF, reading spans by x coordinate (visual
order, left to right), and reports whether the operands appear in source order or
reversed. Wrapped expressions are tested against the concatenation of a line and
the line below it. Nothing is assumed correct because it 'looks fine'.
usage: oporder.py [body.html] [vol.pdf]
"""
import re, sys, pymupdf
SRC = sys.argv[1] if len(sys.argv) > 1 else "out/body.html"
PDF = sys.argv[2] if len(sys.argv) > 2 else "out/Vol1_draft.pdf"
MARKS = re.compile(r"[\u2066-\u2069\u200e\u200f]")
html = open(SRC, encoding="utf-8").read()
disp = re.findall(r'<div class="eq"[^>]*>(.*?)</div>', html, re.S)
rest = re.sub(r'<div class="eq"[^>]*>.*?</div>', " ", html, flags=re.S)
def text_of(h):
    t = re.sub(r"<[^>]+>", " ", h)
    for a, b in (("&nbsp;", " "), ("&amp;", "&"), ("&lt;", "<"), ("&gt;", ">"), ("&#x200F;", "")):
        t = t.replace(a, b)
    return MARKS.sub("", t)
EXPR = re.compile(r"(\d[\d.,]*)\s*([×÷/])\s*(\d[\d.,]*)(?:\s*([×÷/])\s*(\d[\d.,]*))*")
def ops_of(e):
    parts = re.split(r"\s*([×÷/])\s*", e.strip())
    nums = parts[0::2]; ops = parts[1::2]
    return [n.strip() for n in nums], ops
inline_txt = text_of(rest)
exprs = [m.group(0) for m in EXPR.finditer(inline_txt)]
disp_txt = " ".join(text_of(x) for x in disp)
disp_n = len(EXPR.findall(disp_txt))
doc = pymupdf.open(PDF)
SL = []  # (page, lineidx, string in visual x-ascending order)
for pno in range(len(doc)):
    for b in doc[pno].get_text("dict")["blocks"]:
        if b.get("type") != 0: continue
        for li, l in enumerate(b["lines"]):
            spans = sorted([s for s in l["spans"] if s["text"].strip()], key=lambda s: s["bbox"][0])
            if not spans: continue
            s = "".join(x["text"] for x in spans)
            s = MARKS.sub("", s)
            SL.append((pno + 1, li, s))
def rx(seq):
    parts = []
    for i, t in enumerate(seq):
        if i % 2 == 0:
            parts.append(re.escape(t))
        else:
            parts.append(r"\s*" + re.escape(t) + r"\s*")
    return re.compile("[^0-9]{0,14}".join(parts))
ok = rev = none = 0; bad = []; missing = []
for e in exprs:
    nums, ops = ops_of(e)
    if len(nums) < 2 or len(ops) < 1: continue
    seq = [nums[0]]
    for o, n in zip(ops, nums[1:]): seq += [o, n]
    fwd = rx(seq)
    bwd = rx([seq[0]] + seq[1:][::-1]) if len(seq) == 3 else None
    found_f = found_b = None
    for i in range(len(SL)):
        for cand in (SL[i][2], SL[i][2] + (SL[i + 1][2] if i + 1 < len(SL) else "")):
            if found_f is None and fwd.search(cand): found_f = SL[i][0]
            if found_b is None and bwd and bwd.search(cand): found_b = SL[i][0]
        if found_f: break
    if found_f: ok += 1
    elif found_b: rev += 1; bad.append((e, found_b))
    else: none += 1; missing.append(e)
print("inline mul/div expressions in source:", len(exprs), "| display-block ones (separate LTR block, excluded):", disp_n)
print("source order on page", ok, "| REVERSED on page", rev, "| not located", none)
for e, p in bad[:20]: print("  REVERSED p%s  %s" % (p, e))
for e in missing[:20]: print("  not located: %s" % e)
