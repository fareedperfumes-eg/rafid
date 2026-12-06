# -*- coding: utf-8 -*-
"""Write /tmp/build/<v>/coverage.json (the coverage table for the audit page)."""
import json
import re
import subprocess

BIDI = dict.fromkeys(map(ord, '\u202a\u202b\u202c\u202d\u202e\u200e\u200f'), None)


UNREAD = []


def jl(p, d=None):
    try:
        return json.load(open(p, encoding='utf-8'))
    except Exception as e:
        UNREAD.append('%s (%s)' % (p, type(e).__name__))
        return d if d is not None else {}


for v in ('g0', 'ir', 'cl', 'dm'):
    html = open('/tmp/build/%s/%s.html' % (v, v), encoding='utf-8').read()
    red = jl('/tmp/audit/rederive-%s.json' % v, {})
    pg = jl('/tmp/build/%s/pagecheck.json' % v, {})
    tc = jl('/tmp/build/%s/tocaudit.json' % v, {})
    ex = jl('/tmp/build/%s/exprcheck.json' % v, {})
    rows = []

    def add(name, saw, exp, note):
        if exp == 0:
            verdict = 'لا شيء لفحصه في هذا المجلد'
        elif saw == 0:
            verdict = 'عمى: شاف صفراً والمتوقع أكبر'
        else:
            verdict = 'جزئي' if saw < exp else 'كامل'
        rows.append({'name': name, 'saw': saw, 'expected': exp, 'note': note, 'verdict': verdict})

    add('أمثلة محلولة أعاد الحارس اشتقاقها', red.get('modelled', 0),
        red.get('examples_in_volume', len(re.findall(r'<div class="ex"', html))),
        'عدّ صناديق المثال في المستند')
    signs = len(re.findall('[+\u2212]', re.sub('<[^>]+>', ' ', html)))
    add('تعبيرات عُزل اتجاهها من كل ما وُجد', ex.get('isolated', 0), ex.get('expressions_seen', 0),
        'عُزل %d من %d في فحص واحد؛ وعدّ الإشارات الحسابية في نص HTML بطريقة أخرى: %d'
        % (ex.get('isolated', 0), ex.get('expressions_seen', 0), signs))
    imgs = len(re.findall(r'<img\b', html))
    svgs = len(re.findall(r'<svg\b', html))
    add('أشكال فُحص إطارها', svgs, imgs + svgs,
        ('عدّ كل الأشكال: %d منها PNG والفاحص لا يقرأ إلا SVG' % imgs) if imgs
        else 'عدّ كل الأشكال (SVG + PNG)')
    if v == 'g0':
        _sk = pg.get('toc_skipped') or []
        add('بنود فهرس تحققت صفحاتها', pg.get('toc_checked', 0),
            len(re.findall(r'<li class="l[12]"', html)),
            ('البند الغائب: «%s» — استبعده فاحص الفهرس: %s' % (_sk[0][0].strip(), _sk[0][1]))
            if _sk else 'عدّ بنود الفهرس في HTML')
    else:
        add('بنود فهرس تحققت صفحاتها', tc.get('on_page', 0),
            len(re.findall(r'<li class="l[12]"', html)), 'عدّ بنود الفهرس في HTML')
    info = subprocess.run(['pdfinfo', '/tmp/build/%s/%s.pdf' % (v, v)],
                          capture_output=True, text=True).stdout
    add('صفحات مطبوعة', pg.get('pages', 0), int(re.search(r'Pages:\s+(\d+)', info).group(1)),
        'pdfinfo — يُفحص بعد الطباعة، والعدد المطبوع هنا هو آخر بناء')
    add('ترويسات فصول', len(pg.get('header_blocks', [])),
        len(re.findall(r'<h1\b', html)) - 1, 'عدّ h1 في HTML')

    if UNREAD:
        rows.append({'name': 'ملفات فحص لم تُقرأ', 'saw': 0, 'expected': len(UNREAD),
                     'note': '; '.join(UNREAD), 'verdict': 'لم أستطع القراءة: الأرقام أعلاه ناقصة'})
    json.dump(rows, open('/tmp/build/%s/coverage.json' % v, 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)
    print(v, len(rows), 'rows', ('| UNREAD %d' % len(UNREAD)) if UNREAD else '')
    UNREAD.clear()
