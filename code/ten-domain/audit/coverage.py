# -*- coding: utf-8 -*-
"""Coverage table: for every checker, how many things it looked at, against an
independent count taken from the source. A checker that saw 0 while the source
has more than 0 is reported as BLIND, not as clean.

usage: coverage.py [vol ...]
"""
import json
import os
import re
import subprocess
import sys

VOLS = sys.argv[1:] or ['g0', 'ir', 'cl', 'dm']
BIDI = dict.fromkeys(map(ord, '\u202a\u202b\u202c\u202d\u202e\u200e\u200f\u2066\u2067\u2068\u2069'), None)


def jload(p, d=None):
    try:
        return json.load(open(p, encoding='utf-8'))
    except Exception:
        return d if d is not None else {}


rows = []
for v in VOLS:
    html = open('/tmp/build/%s/%s.html' % (v, v), encoding='utf-8').read()
    pdf = '/tmp/build/%s/%s.pdf' % (v, v)
    text = re.sub(r'<[^>]+>', ' ', html).translate(BIDI)

    # 1. worked examples
    ex_src = len(re.findall(r'<div class="ex"', html))
    red = jload('/tmp/audit/rederive-%s.json' % v, {})
    rows.append(('أمثلة محلولة (مفحوصة)', v, red.get('modelled', 0), red.get('examples_in_volume', ex_src), 'rederive.py', 'عدّ صناديق المثال في HTML'))

    # 2. arithmetic expressions with a sign
    signs_src = len(re.findall(r'[\w\)\]]\s*[+\u2212]\s*[\w\(\[]', text))
    expr = jload('/tmp/build/%s/exprcheck.json' % v, {})
    rows.append(('تعبيرات فيها + أو −', v, expr.get('expressions_seen', 0), signs_src, 'exprcheck.py', 'عدّ نمط التعبير في النص'))

    # 3. figures
    figs_src = len(re.findall(r'<img\b', html)) + len(re.findall(r'<svg\b', html))
    svg_src = len(re.findall(r'<svg\b', html))
    rows.append(('أشكال (SVG)', v, svg_src, figs_src, 'svgcheck.py', 'عدّ كل الأشكال (SVG + PNG)'))

    # 4. table of contents entries
    toc_src = len(re.findall(r'<li class="l[12]"', html))
    pg = jload('/tmp/build/%s/pagecheck.json' % v, {})
    tc = jload('/tmp/build/%s/tocaudit.json' % v, {})
    saw_toc = tc.get('on_page', 0) if v != 'g0' else pg.get('toc_checked', 0)
    rows.append(('بنود الفهرس', v, saw_toc, toc_src, 'pagecheck/tocaudit', 'عدّ بنود الفهرس في HTML'))

    # 5. pages
    info = subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout
    pages_src = int(re.search(r'Pages:\s+(\d+)', info).group(1))
    rows.append(('صفحات', v, pg.get('pages', 0), pages_src, 'pagecheck.py', 'pdfinfo'))

    # 6. chapter header blocks
    ch_src = len(re.findall(r'<h1\b', html)) - 1  # one h1 is the contents page
    rows.append(('ترويسات فصول', v, len(pg.get('header_blocks', [])), ch_src, 'pagecheck.py', 'عدّ h1 في HTML'))

    # 7. source codes (G0 only)
    if v == 'g0':
        cited = set()
        for i in range(1, 19):
            p = '/tmp/build/g0/ch%d.py' % i
            if os.path.exists(p):
                cited |= set(re.findall(r'\b(S-\d{3})\b', open(p, encoding='utf-8').read()))
        reg = jload('/tmp/g0reg.json', [])
        rows.append(('رموز مصادر', v, len({r[0] for r in reg}), len(cited), 'ch18 register', 'عدّ الرموز في الفصول'))

print('%-22s %-4s %8s %8s  %-18s %s' % ('الفاحص', 'مجلد', 'شاف', 'المتوقع', 'الأداة', 'مصدر الرقم المستقل'))
blind = 0
for name, v, saw, exp, tool, src in rows:
    flag = ''
    if exp > 0 and saw == 0:
        flag = '  <-- BLIND'
        blind += 1
    elif saw < exp:
        flag = '  (partial)'
    print('%-22s %-4s %8s %8s  %-18s %s%s' % (name, v, saw, exp, tool, src, flag))
print('\nblind checks: %d' % blind)
sys.exit(1 if blind else 0)
