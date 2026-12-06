# -*- coding: utf-8 -*-
"""Inline arithmetic isolation (rule H-4 from the audit kit).

Every inline expression of the shape  operand (op operand)+ [= operand ...]
is wrapped in one isolated LTR span, spaces and operator included, and a long
expression is never split. Applied before any other text pass.

Two small extensions to the kit pattern, both reported to main:
  * the lookbehind refuses to start inside a number but allows starting right
    after an Arabic letter, so "و28 ÷ 150 = 0.1867" is isolated too;
  * a root-led expression with no other operator ("√2 = 1.41") is isolated,
    because that is the exact shape that printed reversed in the test page.
"""
import re

URL = re.compile(r"https?://[^\s<\u0600-\u06FF]+")


def map_outside_urls(seg, fn):
    out, last = [], 0
    for m in URL.finditer(seg):
        out.append(fn(seg[last:m.start()]))
        out.append(m.group(0))
        last = m.end()
    out.append(fn(seg[last:]))
    return "".join(out)

GRP = r"\((?:[^()<>]|\([^()<>]{0,20}\)){0,40}\)"
OPERAND = r"(?:\u221a\s*(?:\d[\d,]*(?:\.\d+)?|" + GRP + r")|\d[\d,]*(?:\.\d+)?|" + GRP + r")"
ARITH_RE = re.compile(
    r"(?<![\d.,<>])("
    + OPERAND
    + r"(?:\s*[\u00d7\u00f7\u00b7*/]\s*" + OPERAND + r")+"
    + r"(?:\s*=\s*" + OPERAND
    + r"(?:\s*[\u00d7\u00f7\u00b7*/]\s*" + OPERAND + r")*)*"
    + r")(?![\d.,])")

ROOT_RE = re.compile(
    r"(?<![\d.,<>])("
    + r"\u221a\s*(?:\d[\d,]*(?:\.\d+)?|" + GRP + r")"
    + r"(?:\s*=\s*" + OPERAND + r")?"
    + r")(?![\d.,])")


def _span(m):
    return '<span class="arith" dir="ltr">' + m.group(1) + "</span>"


def _wrap(text):
    t = ARITH_RE.sub(_span, text)
    parts = re.split(r'(<span class="arith" dir="ltr">.*?</span>)', t, flags=re.S)
    out = []
    for p in parts:
        if p.startswith('<span class="arith"'):
            out.append(p)
        else:
            out.append(ROOT_RE.sub(_span, p))
    return "".join(out)


SKIP = re.compile(r"<span[^>]*class=[\"'](?:arith|en|code|anc)[\"']")


def isolate_arith(text):
    parts = re.split(r"(<[^>]+>)", text)
    out, stack = [], []
    for seg in parts:
        if seg.startswith("<") and seg.endswith(">"):
            if seg.startswith("<span"):
                stack.append(bool(SKIP.match(seg)))
            elif seg.startswith("</span") and stack:
                stack.pop()
            out.append(seg)
            continue
        out.append(seg if any(stack) else map_outside_urls(seg, _wrap))
    return "".join(out)
