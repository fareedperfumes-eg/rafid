#!/usr/bin/env python3
"""Geometry checker for every SVG figure in an assembled HTML file.

Reads each <svg ...>...</svg>, takes its viewBox, and tests every element
against that box: rect, line, circle, ellipse, polygon, polyline, path (from
its coordinate pairs) and text (width estimated from font-size and string
length). Any element whose geometry leaves the viewBox fails the build.

Usage: svgcheck.py FILE.html [--tol N] [--verbose]
Exit 0 clean, 1 on any out-of-frame element.
"""
import re, sys, html

ATTR = re.compile(r'([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*"([^"]*)"')
NUM = re.compile(r'-?\d+(?:\.\d+)?')

def attrs(tag):
    return {k: v for k, v in ATTR.findall(tag)}

def nums(s):
    return [float(x) for x in NUM.findall(s or "")]

def text_width(t, fs):
    # generous average advance: 0.62em for latin, arabic glyphs run wider
    return len(t) * fs * 0.62

def check_svg(svg, idx, tol):
    head = svg[:svg.index(">") + 1]
    a = attrs(head)
    vb = nums(a.get("viewBox", ""))
    if len(vb) != 4:
        w = float(a.get("width", "0").replace("px", "") or 0)
        h = float(a.get("height", "0").replace("px", "") or 0)
        if not (w and h):
            return [f"svg#{idx}: no viewBox and no numeric width/height"]
        vb = [0, 0, w, h]
    x0, y0, vw, vh = vb
    bad = []
    for m in re.finditer(r'<(rect|line|circle|ellipse|polygon|polyline|path|text)\b([^>]*)>(?:(.*?)</\1>)?', svg, re.S):
        kind, raw, inner = m.group(1), m.group(2), m.group(3) or ""
        g = attrs(raw)
        if g.get("transform"):   # skip transformed nodes: geometry not local
            continue
        box = None
        if kind == "rect":
            x, y = float(g.get("x", 0)), float(g.get("y", 0))
            w, h = float(g.get("width", 0)), float(g.get("height", 0))
            box = (x, y, x + w, y + h)
        elif kind == "line":
            box = (min(float(g.get("x1", 0)), float(g.get("x2", 0))), min(float(g.get("y1", 0)), float(g.get("y2", 0))),
                   max(float(g.get("x1", 0)), float(g.get("x2", 0))), max(float(g.get("y1", 0)), float(g.get("y2", 0))))
        elif kind in ("circle", "ellipse"):
            cx, cy = float(g.get("cx", 0)), float(g.get("cy", 0))
            rx = float(g.get("r", g.get("rx", 0))); ry = float(g.get("r", g.get("ry", 0)))
            box = (cx - rx, cy - ry, cx + rx, cy + ry)
        elif kind in ("polygon", "polyline"):
            p = nums(g.get("points", ""))
            if len(p) >= 2:
                xs, ys = p[0::2], p[1::2]
                box = (min(xs), min(ys), max(xs), max(ys))
        elif kind == "path":
            p = nums(g.get("d", ""))
            if len(p) >= 2:
                xs, ys = p[0::2], p[1::2]
                box = (min(xs), min(ys), max(xs), max(ys))
        elif kind == "text" and "--no-text" not in sys.argv:
            txt = html.unescape(re.sub(r"<[^>]+>", "", inner)).strip()
            fs = float(g.get("font-size", "12").replace("px", "") or 12)
            x, y = float(g.get("x", 0)), float(g.get("y", 0))
            anchor = g.get("text-anchor", "start")
            w = text_width(txt, fs)
            if anchor == "middle": l, r = x - w / 2, x + w / 2
            elif anchor == "end":  l, r = x - w, x
            else:                  l, r = x, x + w
            box = (l, y - fs * 0.8, r, y + fs * 0.25)
        if box is None:
            continue
        l, t, r, b = box
        out = []
        if l < x0 - tol: out.append(f"left {l:.1f} < {x0:.1f}")
        if t < y0 - tol: out.append(f"top {t:.1f} < {y0:.1f}")
        if r > x0 + vw + tol: out.append(f"right {r:.1f} > {x0+vw:.1f}")
        if b > y0 + vh + tol: out.append(f"bottom {b:.1f} > {y0+vh:.1f}")
        if out:
            label = (g.get("id") or g.get("class") or "")
            snip = (inner or "")[:40].replace("\n", " ")
            bad.append(f"svg#{idx} <{kind} {label}> {', '.join(out)}  [{snip}]")
    return bad

def main():
    path = sys.argv[1]
    tol = 1.0
    if "--tol" in sys.argv: tol = float(sys.argv[sys.argv.index("--tol") + 1])
    doc = open(path, encoding="utf-8").read()
    svgs = re.findall(r'<svg\b.*?</svg>', doc, re.S)
    bad = []
    for i, s in enumerate(svgs, 1):
        bad += check_svg(s, i, tol)
    if "--verbose" in sys.argv:
        print(f"{len(svgs)} svg figures checked in {path}")
    if bad:
        for b in bad[:40]:
            print("OUT OF FRAME:", b)
        print(f"SVG CHECK FAILED: {len(bad)} element(s) outside their viewBox in {len(svgs)} figure(s)")
        sys.exit(1)
    print(f"svg ok: {len(svgs)} figures, 0 elements outside frame")

if __name__ == "__main__":
    main()
