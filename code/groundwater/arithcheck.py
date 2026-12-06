# -*- coding: utf-8 -*-
"""يفحص حساب الأمثلة المحلولة: يستخرج كل تعبير حسابي منشور ويقارن ناتجه بالمكتوب.

يتسامح مع: π و√، والفاصلة في الآلاف، والأسّ المكتوب بحروف علوية،
ومعاملات الوحدة (كيلو/ميغا/سنت) والنسبة المئوية، لأن الغلط المطلوب كشفه
هو غلط في الحساب لا في صياغة الوحدة.
"""
import re, sys, math, html as H

SUP = {'\u2070': '0', '\u00b9': '1', '\u00b2': '2', '\u00b3': '3', '\u2074': '4',
       '\u2075': '5', '\u2076': '6', '\u2077': '7', '\u2078': '8', '\u2079': '9',
       '\u207b': '-', '\u207a': '+'}
AR = str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789')


def norm(t):
    for k, v in SUP.items():
        t = t.replace(k, '^' + v)
    t = t.translate(AR)
    t = t.replace('\u00d7', '*').replace('\u00f7', '/').replace('\u2212', '-')
    t = t.replace('\u2013', '-').replace('\u2014', '-')
    t = t.replace('\u03c0', 'PI').replace('\u221a', 'SQRT')
    return t


NUM = r'\d[\d,]*(?:\.\d+)?(?:\s*\^\s*-?\d+)?'


def evaluate(expr):
    e = norm(expr).replace(' ', '')
    e = e.replace(',', '')
    e = re.sub(r'(\d)\^(\-?\d)', r'(\1**\2)', e)
    e = e.replace('SQRT', 'sqrt').replace('PI', 'pi')
    if not re.search(r'[0-9]', e):
        return None
    try:
        v = eval(e, {'sqrt': math.sqrt, 'pi': math.pi, '__builtins__': {}})
    except Exception:
        return None
    if isinstance(v, complex):
        return None
    return float(v)


SCALES = [1, 1e3, 1e6, 1e9, 1e-3, 1e-6, 100, 0.01]


def check(text):
    text = norm(text)
    pat = re.compile(r'([0-9][0-9,\.\s*/()+\-^]*?(?:PI|SQRT)?[0-9,\.\s*/()+\-^]*?)\s*=\s*(' + NUM + r')\s*%?')
    ok, bad = 0, []
    for m in pat.finditer(text):
        expr, res = m.group(1).strip(), m.group(2).replace(',', '')
        if not re.search(r'[*/]', expr):
            continue
        # سلسلة معروضة: 0.3*4 + ... = 1.2+0.4+0.8 = 3.1  -> نفحص آخر ناتج فقط
        if re.search(r'[+\-]', res):
            continue
        if expr[0] in '*/+' or expr[-1] in '*/+-(':
            continue
        v = evaluate(expr)
        try:
            r = float(res)
        except Exception:
            continue
        if v is None or r == 0:
            continue
        if any(abs(v / (r * s) - 1) <= 0.02 for s in SCALES):
            ok += 1
        else:
            bad.append((expr, res, v))
    return ok, bad


def main():
    path = sys.argv[1]
    html = open(path, encoding='utf-8').read()
    boxes = re.findall(r'<div class="box b-ex".*?</div>\s*</div>', html, re.S)
    if not boxes:
        boxes = re.split(r'<h2>', html)
    tot_ok, allbad = 0, []
    for i, b in enumerate(boxes, 1):
        t = H.unescape(re.sub(r'<[^>]+>', ' ', b))
        t = re.sub(r'\s+', ' ', t)
        ok, bad = check(t)
        tot_ok += ok
        for expr, res, v in bad:
            allbad.append((i, expr, res, v, t))
    print('boxes:', len(boxes), '| verified ok:', tot_ok, '| MISMATCH:', len(allbad))
    for i, expr, res, v, t in allbad[:30]:
        print('  box%-3d  %s = %s   -> computed %.6g' % (i, expr[:60], res, v))
        j = t.find(expr[:20])
        print('         ctx: %s' % t[max(0, j - 50):j + 90][:170])


main()
