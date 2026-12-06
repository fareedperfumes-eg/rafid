# -*- coding: utf-8 -*-
"""Isolate every visible number-dash-number reference in its own LTR element.

Runs on text nodes only (never on tag markup), so ids such as c16-1 and
href="#c16-1" are untouched and the TOC keeps resolving.  A pair already
inside an isolated span is left alone: it is isolated once, not twice.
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

DASH = "-\u2013\u2014"
NUM = r"\d{1,4}(?:[.,]\d{1,3})?"
RNUM = r"\d{1,4}(?:[.,]\d{1,3})?[A-Za-z]{0,2}"
PAIR = re.compile(
    r"(?<![\d.,A-Za-z\u0600-\u06FF\u0660-\u0669])"
    r"(" + NUM + r")\s*([" + DASH + r"])\s*(" + RNUM + r")"
    r"(?![\d.,\u0660-\u0669]|[" + DASH + r"]\d)"
)
OPEN = re.compile(r"<span[^>]*class=[\"'](?:arith|dsh|anc|en)[\"'][^>]*>")
TAG = re.compile(r"<[^>]*>")


def _wrap(m):
    """Wrap the pair as it stands: same dash character, same spacing."""
    start, end = m.start(), m.end()
    txt = m.group(0)
    before = m.string[max(0, start - 3):start]
    after = m.string[end:end + 3]
    return '<span class="dsh" dir="ltr">' + txt + "</span>"


def isolate_dash(html):
    import os
    if os.environ.get("NODASH"):
        return html
    parts = re.split(r"(<[^>]*>)", html)
    out, stack, svg = [], [], 0
    for i, seg in enumerate(parts):
        if i % 2 == 1:
            if re.match(r"<svg\b", seg):
                svg += 1
            elif re.match(r"</svg", seg) and svg:
                svg -= 1
            if seg.startswith("<span"):
                stack.append(bool(OPEN.match(seg)))
            elif seg.startswith("</span") and stack:
                stack.pop()
            out.append(seg)
            continue
        if any(stack) or svg or not seg:
            out.append(seg)
            continue
        out.append(map_outside_urls(seg, lambda t: PAIR.sub(_wrap, t)))
    return "".join(out)


def count_dash_spans(html):
    return html.count('class="dsh"')


# A scale ratio written "1:50,000" is a single left-to-right token. In Arabic
# running text the bidi algorithm moves the leading 1 to the far end, so the
# reader sees "50,000:1" - the reciprocal of the intended scale. Restrict the
# rule to denominators with a thousands separator, so clock times ("1:30") are
# left alone.
SCALE = re.compile(r"(?<![\d.,])(1):(\d{1,3},\d{3})(?![\d,])")


def _wrap_scale(m):
    return '<span class="dsh" dir="ltr">' + m.group(0) + "</span>"


def isolate_scale(html):
    parts = re.split(r"(<[^>]*>)", html)
    out, stack, svg = [], [], 0
    for i, seg in enumerate(parts):
        if i % 2 == 1:
            if re.match(r"<svg\b", seg):
                svg += 1
            elif re.match(r"</svg", seg) and svg:
                svg -= 1
            if seg.startswith("<span"):
                stack.append(bool(OPEN.match(seg)))
            elif seg.startswith("</span") and stack:
                stack.pop()
            out.append(seg)
            continue
        if any(stack) or svg or not seg:
            out.append(seg)
            continue
        out.append(SCALE.sub(_wrap_scale, seg))
    return "".join(out)


def count_scale_spans(html):
    return len(SCALE.findall(html))
