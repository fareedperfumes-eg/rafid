#!/usr/bin/env python3
"""svgchk - does any drawn element or label fall outside its own viewBox?

A figure whose content overflows the viewBox looks clipped or spills over the
page frame, and the defect returns in every new figure because the canvas is a
fixed number. This checker reads every <svg> in the built HTML, takes its
viewBox, and tests the geometry of each rect/line/circle/polygon/text against
it. Text width is estimated from font-size and length, so a long label is
caught before it is seen by eye.

  python3 tools/svgchk.py out/body_final.html
Exit 1 if anything sits outside its viewBox.
"""
import re, sys

def nums(s):
    return [float(x) for x in re.findall(r"-?\d+(?:\.\d+)?", s)]

def check(html, tol=1.0):
    bad = []; figs = 0
    for m in re.finditer(r'<svg[^>]*viewBox="([^"]+)"[^>]*>(.*?)</svg>', html, re.S):
        figs += 1
        vb = nums(m.group(1))
        if len(vb) != 4: continue
        x0, y0, w, h = vb
        body = m.group(2)
        name = re.search(r'F\d+-\d+', html[m.end():m.end()+400]) 
        fid = name.group(0) if name else "fig%d" % figs
        def flag(kind, val, label):
            bad.append((fid, kind, label, val))
        for r in re.finditer(r'<rect([^>]*)/?>', body):
            a = r.group(1)
            d = dict((k, float(v)) for k, v in re.findall(r'\b(x|y|width|height)="(-?\d+(?:\.\d+)?)"', a))
            if {"x","y","width","height"} <= set(d):
                if d["x"] < x0-tol or d["y"] < y0-tol or d["x"]+d["width"] > x0+w+tol or d["y"]+d["height"] > y0+h+tol:
                    flag("rect", (d["x"], d["y"], d["width"], d["height"]), "")
        for l in re.finditer(r'<line([^>]*)/?>', body):
            d = dict((k, float(v)) for k, v in re.findall(r'\b(x1|y1|x2|y2)="(-?\d+(?:\.\d+)?)"', l.group(1)))
            if len(d) == 4:
                for xx, yy in ((d["x1"], d["y1"]), (d["x2"], d["y2"])):
                    if not (x0-tol <= xx <= x0+w+tol and y0-tol <= yy <= y0+h+tol):
                        flag("line", (xx, yy), "")
        for c in re.finditer(r'<circle([^>]*)/?>', body):
            d = dict((k, float(v)) for k, v in re.findall(r'\b(cx|cy|r)="(-?\d+(?:\.\d+)?)"', c.group(1)))
            if len(d) == 3:
                if d["cx"]-d["r"] < x0-tol or d["cx"]+d["r"] > x0+w+tol or d["cy"]-d["r"] < y0-tol or d["cy"]+d["r"] > y0+h+tol:
                    flag("circle", (d["cx"], d["cy"], d["r"]), "")
        for p in re.finditer(r'<polygon([^>]*)/?>', body):
            v = nums(re.search(r'points="([^"]+)"', p.group(1)).group(1)) if 'points="' in p.group(1) else []
            for i in range(0, len(v)-1, 2):
                if not (x0-tol <= v[i] <= x0+w+tol and y0-tol <= v[i+1] <= y0+h+tol):
                    flag("polygon", (v[i], v[i+1]), "")
        for t in re.finditer(r'<text([^>]*)>(.*?)</text>', body, re.S):
            a = t.group(1); txt = re.sub(r"<[^>]+>", "", t.group(2))
            xm = re.search(r'\bx="(-?\d+(?:\.\d+)?)"', a); ym = re.search(r'\by="(-?\d+(?:\.\d+)?)"', a)
            if not (xm and ym): continue
            x = float(xm.group(1)); y = float(ym.group(1))
            fs = re.search(r'font-size="(\d+(?:\.\d+)?)"', a)
            size = float(fs.group(1)) if fs else 9.0
            wd = 0.52 * size * len(txt)
            anchor = re.search(r'text-anchor="(\w+)"', a)
            if anchor and anchor.group(1) == "middle": left = x - wd/2
            elif anchor and anchor.group(1) == "end": left = x - wd
            else: left = x
            if left < x0-tol or left+wd > x0+w+tol or y < y0-tol or y > y0+h+tol:
                flag("text", (round(left,1), round(left+wd,1), y), txt[:40])
    ntags = len(re.findall(r"<svg", html))
    ncaps = len(re.findall(r'<div class="cap">', html))
    print("svgchk: figures seen %d | svg tags in source %d | figure captions %d | "
          "elements or labels outside their viewBox: %d" % (figs, ntags, ncaps, len(bad)))
    if figs == 0 or figs != ntags or figs != ncaps:
        print("  WARNING: the seen count does not match the source count - the checker may be "
              "looking at the wrong thing, so zero findings would mean nothing")
    for b in bad[:25]:
        print("  %s %s at %s %s" % (b[0], b[1], b[3], ("«%s»" % b[2]) if b[2] else ""))
    return 1 if bad else 0

if __name__ == "__main__":
    sys.exit(check(open(sys.argv[1], encoding="utf-8").read()))
