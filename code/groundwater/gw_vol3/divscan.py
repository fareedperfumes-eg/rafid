# -*- coding: utf-8 -*-
"""مسح صيغ القسمة والضرب السطرية: يقارن ترتيب الحدود في المصدر بما طُبع في الـPDF."""
import re, sys, pymupdf

import os
html = open(sys.argv[2] if len(sys.argv)>2 else 'vol.html', encoding='utf-8').read()
txt = re.sub(r'<[^>]+>', ' ', html)
txt = txt.replace('&amp;', '&').replace('&lt;', '<').replace('&gt;', '>')

NUM = r'\d[\d.,]*'
DIV = re.compile(r'(%s)\s*[/÷]\s*(%s)' % (NUM, NUM))
MUL = re.compile(r'(%s)\s*[×x]\s*(%s)' % (NUM, NUM))

src_div = [(a, b) for a, b in DIV.findall(txt)]
src_mul = [(a, b) for a, b in MUL.findall(txt)]

pdf = pymupdf.open(sys.argv[1] if len(sys.argv) > 1 else 'vol3_draft.pdf')
ptxt = "\n".join(p.get_text() for p in pdf)
flat = re.sub(r'\s+', ' ', ptxt)
nospace = re.sub(r'[\s\u00a0]', '', ptxt)

def where(a, b, op):
    ok = (a + op + b) in nospace
    rev = (b + op + a) in nospace
    return ok, rev

rows = []
for a, b in src_div:
    ok, rev = where(a, b, '/')
    rows.append(('div', a, b, ok, rev))
for a, b in src_mul:
    ok, rev = where(a, b, '×')
    rows.append(('mul', a, b, ok, rev))

bad = [r for r in rows if r[4] and not r[3]]
none = [r for r in rows if not r[3] and not r[4]]
print('source div pairs', len(src_div), 'unique', len(set(src_div)))
print('source mul pairs', len(src_mul), 'unique', len(set(src_mul)))
print('printed correct', sum(1 for r in rows if r[3]))
print('printed REVERSED', len(bad))
for r in bad[:12]:
    print('   REV', r)
print('not located (formatting/spacing)', len(none))
for r in none[:8]:
    print('   ?', r)
