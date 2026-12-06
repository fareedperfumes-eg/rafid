# -*- coding: utf-8 -*-
"""فحص حساب الأمثلة المحلولة مع تتبّع الرموز.

لكل خطوة فيها «... = ناتج»: يُعاد حساب التعبير، ويُقارن بالناتج المكتوب.
والرمز الذي يُعرَّف في خطوة يُحفظ بقيمته المحسوبة، فتُحسب الخطوات التالية
بالقيمة الصحيحة لا بالمكتوبة، فيظهر الرقم الذي بُني على ناتج خاطئ.
"""
import re, sys, math, html as H

SUP = {'\u2070': '0', '\u00b9': '1', '\u00b2': '2', '\u00b3': '3', '\u2074': '4',
       '\u2075': '5', '\u2076': '6', '\u2077': '7', '\u2078': '8', '\u2079': '9',
       '\u207b': '-', '\u207a': '+'}
AR = str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789')
SCALES = [1, 1e3, 1e6, 1e9, 1e-3, 1e-6, 1e-9, 1e-4, 1e-5, 100, 0.01]
NUM = r'^-?\d[\d,]*(?:\.\d+)?(?:\s*\^\s*-?\d+)?$'

RUN = re.compile(r'[0-9A-Za-z_\u03c1\u03bc][0-9A-Za-z_\u03c1\u03bc\s.,*/()+\-\u00d7\u00f7\u2212=^%]*')


def norm(t):
    for k, v in SUP.items():
        t = t.replace(k, '^' + v)
    t = t.translate(AR)
    t = t.replace('\u00d7', '*').replace('\u00f7', '/').replace('\u2212', '-')
    t = t.replace('\u2013', '-').replace('\u2014', '-')
    t = t.replace('\u03c0', 'PI').replace('\u221a', 'SQRT')
    return t


def ev(expr, syms):
    e = expr.replace(' ', '').replace(',', '')
    for name in sorted(syms, key=len, reverse=True):
        e = re.sub(r'(?<![A-Za-z_])%s(?![A-Za-z_])' % re.escape(name), '(%r)' % syms[name], e)
    e = re.sub(r'(\d)\^(\-?\d)', r'(\1**\2)', e)
    e = e.replace('SQRT', 'sqrt').replace('PI', 'pi')
    if not re.search(r'[0-9]', e):
        return None
    try:
        v = eval(e, {'sqrt': math.sqrt, 'pi': math.pi, '__builtins__': {}})
    except Exception:
        return None
    return None if isinstance(v, complex) else float(v)


def is_num(s):
    return bool(re.match(NUM, s.strip()))


def numval(s):
    s = s.strip().replace(',', '')
    if '^' in s:
        b, e = s.split('^')
        return float(b) * (10.0 ** int(e))
    return float(s)


def close(v, r):
    if r == 0:
        return abs(v) < 1e-12
    return any(abs(v / (r * s) - 1) <= 0.02 for s in SCALES)


def main():
    path = sys.argv[1]
    html = open(path, encoding='utf-8').read()
    boxes = re.findall(r'<div class="box b-ex".*?</div>\s*</div>', html, re.S)
    steps_total = ok = 0
    problems = []
    for bi, b in enumerate(boxes, 1):
        txt = norm(re.sub(r'\s+', ' ', H.unescape(re.sub(r'<[^>]+>', ' ', b))))
        syms = {}
        for m in RUN.finditer(txt):
            run = m.group(0).strip()
            if run.count('=') < 1:
                continue
            parts = [p.strip() for p in run.split('=')]
            if len(parts) < 2:
                continue
            mm = re.match(r'\s*(-?\d[\d,]*(?:\.\d+)?(?:\s*\^\s*-?\d+)?)', parts[-1])
            if not mm:
                continue
            result = mm.group(1)
            body = parts[:-1]
            sym = None
            if len(body) >= 2 and re.match(r'^[A-Za-z\u03c1\u03bc][A-Za-z0-9_]{0,7}$', body[0]):
                sym = body[0]
                body = body[1:]
            expr = body[-1] if body else ''
            if not re.search(r'[*/]', expr):
                if sym:
                    try:
                        syms[sym] = numval(result)
                    except Exception:
                        pass
                continue
            v = ev(expr, syms)
            if v is None:
                continue
            r = numval(result)
            steps_total += 1
            if close(v, r):
                ok += 1
                if sym:
                    syms[sym] = v
            else:
                problems.append((bi, sym or '-', expr[:60], result, v, txt[max(0, m.start() - 40):m.end() + 10]))
                if sym:
                    syms[sym] = v
    print(path)
    print('  boxes:', len(boxes), '| arithmetic steps:', steps_total, '| correct:', ok, '| MISMATCH:', len(problems))
    for bi, sym, expr, res, v, ctx in problems[:25]:
        print('   box%-3d %-6s %s = %s -> %.6g' % (bi, sym, expr, res, v))
        print('        %s' % re.sub(r'\s+', ' ', ctx)[:160])


main()
