# -*- coding: utf-8 -*-
"""فاحص هندسي لأشكال SVG: كل عنصر وكل نص يجب أن يقع داخل viewBox الخاص بشكله.

الغرض: منع «الليبل بيتقص» و«الشارت بيتقطع» و«العنصر بيركب على التاني» قبل
أن تُرى بالعين. يقرأ كل <svg> في ملف HTML، ويأخذ viewBox، ويحسب إطار كل عنصر
(مستطيل، دايرة، قطعة ناقصة، خط، مضلع، متعدد خطوط، ونص بعرض مقدَّر من حجم الخط
وطول النص)، ويقارنه بالكادر. أي خروج = خروج بكود 1.

  python3 svg_check.py vol.html            # فحص، خروج 1 عند أي خروج عن الكادر
  python3 svg_check.py vol.html --scan     # عرض فقط بلا تأثير على كود الخروج
  python3 svg_check.py vol.html --tol 2    # هامش سماح بالوحدات (الافتراضي 1)
"""
import re
import sys

# ---------- تحويلات ----------

def _mat_mul(a, b):
    a0, a1, a2, a3, a4, a5 = a
    b0, b1, b2, b3, b4, b5 = b
    return (a0 * b0 + a2 * b1, a1 * b0 + a3 * b1,
            a0 * b2 + a2 * b3, a1 * b2 + a3 * b3,
            a0 * b4 + a2 * b5 + a4, a1 * b4 + a3 * b5 + a5)


def _identity():
    return (1.0, 0.0, 0.0, 1.0, 0.0, 0.0)


def parse_transform(s):
    m = _identity()
    for name, args in re.findall(r'(translate|scale|rotate|matrix|skewX|skewY)\s*\(([^)]*)\)', s or ''):
        v = [float(x) for x in re.split(r'[\s,]+', args.strip()) if x]
        if name == 'translate':
            t = (1, 0, 0, 1, v[0], v[1] if len(v) > 1 else 0.0)
        elif name == 'scale':
            sx = v[0]
            sy = v[1] if len(v) > 1 else sx
            t = (sx, 0, 0, sy, 0, 0)
        elif name == 'rotate':
            import math
            a = math.radians(v[0])
            ca, sa = math.cos(a), math.sin(a)
            t = (ca, sa, -sa, ca, 0, 0)
            if len(v) == 3:
                t = _mat_mul(_mat_mul((1, 0, 0, 1, v[1], v[2]), t),
                             (1, 0, 0, 1, -v[1], -v[2]))
        elif name == 'matrix' and len(v) == 6:
            t = tuple(v)
        else:
            t = _identity()
        m = _mat_mul(m, t)
    return m


def apply_pt(m, x, y):
    return (m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5])


def apply_box(m, x0, y0, x1, y1):
    pts = [apply_pt(m, x0, y0), apply_pt(m, x0, y1), apply_pt(m, x1, y0), apply_pt(m, x1, y1)]
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    return min(xs), min(ys), max(xs), max(ys)


# ---------- عرض النص المقدَّر ----------

_AR = re.compile(r'[\u0600-\u06ff\u0750-\u077f]')
_DIG = re.compile(r'[0-9\u0660-\u0669]')


def text_width(s, font_size):
    """تقدير عرض النص بوحدات الـviewBox: كل محرف بنسبة من حجم الخط.

    التقدير متحفظ (يميل للزيادة) لأن الخطوط العربية تختلف؛ والغرض كشف
    الخروج الفادح لا قياس المليمتر.
    """
    w = 0.0
    for ch in s:
        if ch in '\u2066\u2067\u2068\u2069\u200e\u200f\u200b':
            continue
        elif ch == ' ':
            w += 0.28
        elif _DIG.match(ch):
            w += 0.56
        elif _AR.match(ch):
            w += 0.52
        elif ch in '،؛.:,;|!\'’':
            w += 0.28
        elif ch in '()[]{}/\\-–—':
            w += 0.34
        else:
            w += 0.58
    return w * font_size


# ---------- قراءة العناصر ----------

_TAG = re.compile(r'<(/?)([a-zA-Z][\w:-]*)([^>]*?)(/?)>', re.S)
_ATTR = re.compile(r'([\w:-]+)\s*=\s*"([^"]*)"')


def _attrs(txt):
    return {k: v for k, v in _ATTR.findall(txt)}


PARSE_ERRORS = []          # كل سمة لم تُقرأ: لا تُحوَّل إلى صفر بصمت


def _f(a, k, d=0.0):
    v = a.get(k, d)
    try:
        return float(str(v).replace('px', '').strip())
    except Exception:
        PARSE_ERRORS.append('%s="%s"' % (k, v))
        return d


VOID = {'rect', 'circle', 'ellipse', 'line', 'polygon', 'polyline', 'path', 'use',
        'stop', 'image', 'marker', 'br'}


def elements(svg_body):
    """يمشي على عناصر الشكل مع توريث g (تحويل، حجم خط، محاذاة نص)، ويتخطى defs."""
    out = []
    stack = []          # [(tag, attrs)]
    defs_depth = 0
    for m in _TAG.finditer(svg_body):
        closing, tag, attr_txt, selfclose = m.group(1), m.group(2).lower(), m.group(3), m.group(4)
        if closing:
            for k in range(len(stack) - 1, -1, -1):
                if stack[k][0] == tag:
                    if stack[k][0] == 'defs':
                        defs_depth = max(0, defs_depth - 1)
                    del stack[k:]
                    break
            continue
        a = _attrs(attr_txt)
        if tag == 'defs':
            defs_depth += 1
            if not selfclose:
                stack.append((tag, a))
            continue
        if defs_depth:
            if not selfclose and tag not in VOID:
                stack.append((tag, a))
            continue
        inh = {'m': _identity(), 'font_size': None, 'anchor': 'start'}
        for t, ta in stack:
            if t == 'g':
                if 'transform' in ta:
                    inh['m'] = _mat_mul(inh['m'], parse_transform(ta['transform']))
                if 'font-size' in ta:
                    inh['font_size'] = _f(ta, 'font-size', 12)
                if 'text-anchor' in ta:
                    inh['anchor'] = ta['text-anchor']
        if 'transform' in a:
            inh['m'] = _mat_mul(inh['m'], parse_transform(a['transform']))
        if 'font-size' in a:
            inh['font_size'] = _f(a, 'font-size', 12)
        if 'text-anchor' in a:
            inh['anchor'] = a['text-anchor']
        out.append((tag, a, inh, m.start(), m.end()))
        if not selfclose and tag not in VOID:
            stack.append((tag, a))
    return out


def check_svg(idx, body):
    head = body[:body.find('>') + 1]
    vb = _attrs(head).get('viewBox', '')
    v = [float(x) for x in re.split(r'[\s,]+', vb.strip()) if x] if vb else None
    if not v or len(v) != 4:
        w, h = _f(_attrs(head), 'width', 0), _f(_attrs(head), 'height', 0)
        if not w or not h:
            return [('svg#%d' % idx, 'بلا viewBox ولا width/height — لا يمكن فحصه', '')]
        v = [0.0, 0.0, w, h]
    vx, vy, vw, vh = v
    x0v, y0v, x1v, y1v = vx, vy, vx + vw, vy + vh
    bad = []
    for tag, a, inh, s, e in elements(body):
        m = inh['m']
        box = None
        label = ''
        if tag == 'rect':
            x, y = _f(a, 'x'), _f(a, 'y')
            box = (x, y, x + _f(a, 'width'), y + _f(a, 'height'))
        elif tag == 'circle':
            cx, cy, r = _f(a, 'cx'), _f(a, 'cy'), _f(a, 'r')
            box = (cx - r, cy - r, cx + r, cy + r)
        elif tag == 'ellipse':
            cx, cy = _f(a, 'cx'), _f(a, 'cy')
            rx, ry = _f(a, 'rx'), _f(a, 'ry')
            box = (cx - rx, cy - ry, cx + rx, cy + ry)
        elif tag == 'line':
            box = (min(_f(a, 'x1'), _f(a, 'x2')), min(_f(a, 'y1'), _f(a, 'y2')),
                   max(_f(a, 'x1'), _f(a, 'x2')), max(_f(a, 'y1'), _f(a, 'y2')))
        elif tag in ('polygon', 'polyline'):
            nums = [float(t) for t in re.split(r'[\s,]+', a.get('points', '').strip()) if t]
            xs, ys = nums[0::2], nums[1::2]
            if xs and ys:
                box = (min(xs), min(ys), max(xs), max(ys))
        elif tag == 'text':
            txt = re.sub(r'<[^>]+>', '', body[e:body.find('</text>', e)]).strip()
            fs = inh['font_size'] or _f(a, 'font-size', 12)
            w = text_width(txt, fs)
            x, y = _f(a, 'x'), _f(a, 'y')
            anchor = a.get('text-anchor', inh['anchor'])
            if anchor == 'middle':
                bx0 = x - w / 2.0
            elif anchor == 'end':
                bx0 = x - w
            else:
                bx0 = x
            box = (bx0, y - fs * 0.8, bx0 + w, y + fs * 0.25)
            label = txt[:42]
        if box is None:
            continue
        bx0, by0, bx1, by1 = apply_box(m, *box)
        out_l = max(x0v - bx0, bx0 - x1v, y0v - by0, by0 - y1v, 0.0)
        # الحد الأقصى للخروج من أي حافة
        over = max(x0v - bx0, bx1 - x1v, y0v - by0, by1 - y1v)
        if over > 0:
            bad.append(('svg#%d <%s>' % (idx, tag),
                        'خروج %.1f وحدة | إطار العنصر (%.1f, %.1f)-(%.1f, %.1f) | viewBox (%.1f, %.1f)-(%.1f, %.1f)'
                        % (over, bx0, by0, bx1, by1, x0v, y0v, x1v, y1v),
                        label))
    return bad


def main():
    args = sys.argv[1:]
    if not args:
        print('الاستخدام: svg_check.py vol.html [--scan] [--tol N]')
        return 2
    path = args[0]
    scan = '--scan' in args
    tol = 1.0
    if '--tol' in args:
        tol = float(args[args.index('--tol') + 1])
    html = open(path, encoding='utf-8').read()
    svgs = re.findall(r'<svg.*?</svg>', html, re.S)
    total = 0
    offenders = []
    for i, body in enumerate(svgs, 1):
        for item in check_svg(i, body):
            offenders.append(item)
    # الهامش: نطبّق السماح على قيمة الخروج الواردة في الوصف
    real = []
    for who, desc, label in offenders:
        try:
            over = float(re.search(r'خروج ([\d.]+)', desc).group(1))
        except Exception:
            over = 99.0
        if over > tol:
            real.append((who, desc, label))
    total = sum(1 for _ in elements(''.join(svgs))) if svgs else 0
    # ---------- تغطية: عدّ مستقل بالوسوم من النص الخام، لا من المحلِّل ----------
    joined = ''.join(svgs)
    nodefs = re.sub(r'<defs.*?</defs>', '', joined, flags=re.S)
    KINDS = ('rect', 'circle', 'ellipse', 'line', 'polygon', 'polyline', 'text')
    raw_counts = {k: len(re.findall(r'<%s\b' % k, nodefs)) for k in KINDS}
    seen_counts = {k: 0 for k in KINDS}
    for tag, a, inh, st, en in elements(joined):
        if tag in seen_counts:
            seen_counts[tag] += 1
    raw_total = sum(raw_counts.values())
    seen_total = sum(seen_counts.values())
    print('تغطية الأشكال: أشكال في المصدر %d (عدّ خام <%s) | فُحص %d | عناصر بالعدّ الخام %d | فُحص %d'
          % (html.count('<svg'), 'svg', len(svgs), raw_total, seen_total))
    print('   بالتفصيل: ' + ' | '.join('%s خام %d/فُحص %d' % (k, raw_counts[k], seen_counts[k]) for k in KINDS))
    cover_bad = []
    if not svgs and (html.count('<img') or html.count('data:image')):
        cover_bad.append('لا SVG في الملف لكن فيه %d صورة مرسومة — الفاحص لا يرى الأشكال'
                         % (html.count('<img') + html.count('data:image')))
    if html.count('<svg') != len(svgs):
        cover_bad.append('أشكال: %d في المصدر مقابل %d محلَّلة' % (html.count('<svg'), len(svgs)))
    for k in KINDS:
        if raw_counts[k] != seen_counts[k]:
            cover_bad.append('%s: خام %d مقابل محلَّل %d' % (k, raw_counts[k], seen_counts[k]))
    print('خارج الكادر: %d (السماح %.1f وحدة)' % (len(real), tol))
    if PARSE_ERRORS:
        print('COVERAGE FAILED: %d سمة لم تُقرأ (%s) — الفاحص لا يفهم ما يرى'
              % (len(PARSE_ERRORS), ', '.join(PARSE_ERRORS[:6])))
        return 1
    if cover_bad:
        print('COVERAGE FAILED: ' + '; '.join(cover_bad))
        return 1
    for who, desc, label in real[:20]:
        print('  %s — %s%s' % (who, desc, (' | النص: ' + label) if label else ''))
    if real and not scan:
        print('SVG CHECK FAILED: %d عنصر خارج كادره' % len(real))
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
