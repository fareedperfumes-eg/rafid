# -*- coding: utf-8 -*-
"""يقارن أزواج «رقم-شرطة-رقم» بين نص المصدر والصفحة المطبوعة.
القلب لا يُكشف بمقارنة الترتيب المنطقي بالبصري، لأن محرك الرسم يكتب الحروف مقلوبة في مجرى النص نفسه.
الحكم الصحيح: هل الزوج المطبوع هو نفسه المكتوب في المصدر؟"""
import re, sys, collections, html as H
import pymupdf

PAIR = re.compile(r'\d{1,3}\s*[-–—]\s*\d{1,3}')

def src_pairs(html_path):
    raw = open(html_path, encoding='utf-8').read().split('</head>', 1)[-1]
    txt = H.unescape(re.sub(r'<[^>]+>', ' ', raw))
    return collections.Counter(p.replace(' ', '') for p in PAIR.findall(txt))

def pdf_pairs(pdf_path):
    d = pymupdf.open(pdf_path)
    c = collections.Counter()
    for p in d:
        c.update(x.replace(' ', '') for x in PAIR.findall(p.get_text()))
    return c

def check(html_path, pdf_path):
    s, p = src_pairs(html_path), pdf_pairs(pdf_path)
    missing = {k: v - p.get(k, 0) for k, v in s.items() if v > p.get(k, 0)}
    total = sum(s.values())
    miss = sum(missing.values())
    print('%s | أزواج في المصدر: %d | ناقصة/مقلوبة في المطبوعة: %d' % (pdf_path.split('/')[-1], total, miss))
    for k, v in sorted(missing.items(), key=lambda x: -x[1])[:8]:
        print('   %-10s ناقص %d' % (k, v))
    return total, miss

if __name__ == '__main__':
    import itertools
    for h, p in zip(sys.argv[1::2], sys.argv[2::2]):
        check(h, p)
