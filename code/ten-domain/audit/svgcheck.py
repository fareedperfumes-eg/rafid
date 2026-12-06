# -*- coding: utf-8 -*-
"""A geometry checker for inline SVG figures.

Reads every <svg> in a built volume's HTML, takes its viewBox, and tests each
child element against that frame: rect, line, circle, ellipse, polygon,
polyline, and text (width estimated from font-size and character count). Any
element or label that leaves the frame fails the build.

usage: svgcheck.py <vol> [<vol> ...]        # reads /tmp/build/<vol>/<vol>.html
       svgcheck.py --file path.svg           # one file
       svgcheck.py --selftest                # plant a fault and prove it is caught
exit 1 when any element leaves its frame.
"""
import re
import sys

TOL = 1.0  # a viewBox unit of slack for stroke widths and rounding


def _num(d, key, default=0.0):
    m = re.search(r'\b%s\s*=\s*"([-\d.]+)' % key, d)
    return float(m.group(1)) if m else default


def _points(d):
    m = re.search(r'\bpoints\s*=\s*"([^"]+)"', d)
    if not m:
        return []
    nums = [float(x) for x in re.findall(r'-?\d+(?:\.\d+)?', m.group(1))]
    return list(zip(nums[0::2], nums[1::2]))


def elements(svg):
    """(kind, x0, y0, x1, y1, label) for every element inside one <svg>."""
    out = []
    for m in re.finditer(r'<(rect|line|circle|ellipse|polygon|polyline|text)\b([^>]*)>(?:\s*([^<]*))?',
                         svg):
        kind, attrs, inner = m.group(1), m.group(2), (m.group(3) or '').strip()
        if kind == 'rect':
            x, y = _num(attrs, 'x'), _num(attrs, 'y')
            out.append((kind, x, y, x + _num(attrs, 'width'), y + _num(attrs, 'height'), ''))
        elif kind == 'line':
            out.append((kind, _num(attrs, 'x1'), _num(attrs, 'y1'),
                        _num(attrs, 'x2'), _num(attrs, 'y2'), ''))
        elif kind == 'circle':
            cx, cy, r = _num(attrs, 'cx'), _num(attrs, 'cy'), _num(attrs, 'r')
            out.append((kind, cx - r, cy - r, cx + r, cy + r, ''))
        elif kind == 'ellipse':
            cx, cy = _num(attrs, 'cx'), _num(attrs, 'cy')
            rx, ry = _num(attrs, 'rx'), _num(attrs, 'ry')
            out.append((kind, cx - rx, cy - ry, cx + rx, cy + ry, ''))
        elif kind in ('polygon', 'polyline'):
            pts = _points(attrs)
            if pts:
                xs = [p[0] for p in pts]
                ys = [p[1] for p in pts]
                out.append((kind, min(xs), min(ys), max(xs), max(ys), ''))
        else:  # text
            x, y = _num(attrs, 'x'), _num(attrs, 'y')
            size = _num(attrs, 'font-size', 0.0) or 12.0
            txt = inner or ''
            w = max(size * 0.55 * len(txt), size * 0.6)
            anchor = re.search(r'text-anchor\s*=\s*"(\w+)"', attrs)
            if anchor and anchor.group(1) == 'middle':
                x -= w / 2
            elif anchor and anchor.group(1) == 'end':
                x -= w
            out.append((kind, x, y - size, x + w, y, txt[:30]))
    return out


def check_svg(svg):
    vb = re.search(r'viewBox\s*=\s*"([^"]+)"', svg)
    if not vb:
        w = _num(svg, 'width', 0.0)
        h = _num(svg, 'height', 0.0)
        frame = (0.0, 0.0, w, h)
    else:
        v = [float(x) for x in re.findall(r'-?\d+(?:\.\d+)?', vb.group(1))]
        frame = (v[0], v[1], v[0] + v[2], v[1] + v[3])
    bad = []
    for kind, x0, y0, x1, y1, label in elements(svg):
        if (x0 < frame[0] - TOL or y0 < frame[1] - TOL
                or x1 > frame[2] + TOL or y1 > frame[3] + TOL):
            bad.append((kind, label, x0, y0, x1, y1, frame))
    return len(elements(svg)), bad


def report(name, html):
    svgs = re.findall(r'<svg\b.*?</svg>', html, flags=re.S)
    total_el = total_bad = 0
    for i, s in enumerate(svgs, 1):
        n, bad = check_svg(s)
        total_el += n
        total_bad += len(bad)
        for kind, label, x0, y0, x1, y1, frame in bad[:6]:
            print('   %s fig %d: %s "%s" spans (%.1f,%.1f)-(%.1f,%.1f) outside frame (%.1f,%.1f)-(%.1f,%.1f)'
                  % (name, i, kind, label, x0, y0, x1, y1, frame[0], frame[1], frame[2], frame[3]))
    print('%s: svg figures %d | elements %d | outside their frame %d'
          % (name, len(svgs), total_el, total_bad))
    return total_bad


if __name__ == '__main__':
    args = sys.argv[1:]
    if args[:1] == ['--selftest']:
        good = ('<svg viewBox="0 0 100 100"><rect x="10" y="10" width="50" height="20"/>'
                '<text x="50" y="80" font-size="8">ok</text></svg>')
        bad = ('<svg viewBox="0 0 100 100"><rect x="10" y="10" width="900" height="20"/>'
               '<text x="50" y="60" font-size="8">a label far too long for this frame</text></svg>')
        n1 = report('clean', good)
        n2 = report('planted', bad)
        ok = (n1 == 0 and n2 >= 2)
        print('selftest:', 'caught the planted faults' if ok else 'FAILED to catch them')
        sys.exit(0 if ok else 1)
    if args[:1] == ['--file']:
        sys.exit(1 if report(args[1], open(args[1], encoding='utf-8').read()) else 0)
    bad = 0
    for vol in args:
        html = open('/tmp/build/%s/%s.html' % (vol, vol), encoding='utf-8').read()
        bad += report(vol, html)
    sys.exit(1 if bad else 0)
