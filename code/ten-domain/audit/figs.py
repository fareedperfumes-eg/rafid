# -*- coding: utf-8 -*-
"""Collect the figure captions of a volume and the page each one printed on."""
import json
import re
import subprocess
import sys

vol = sys.argv[1] if len(sys.argv) > 1 else 'g0'
html = open('/tmp/build/%s/%s.html' % (vol, vol), encoding='utf-8').read()
pdf = '/tmp/build/%s/%s.pdf' % (vol, vol)
BIDI = dict.fromkeys(map(ord, '\u202a\u202b\u202c\u202d\u202e\u200e\u200f'), None)

info = subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout
total = int(re.search(r'Pages:\s+(\d+)', info).group(1))
pages = []
for i in range(1, total + 1):
    t = subprocess.run(['pdftotext', '-f', str(i), '-l', str(i), '-layout', pdf, '-'],
                       capture_output=True, text=True).stdout.translate(BIDI)
    pages.append(re.sub(r'\s+', ' ', t))


def norm(s):
    return re.sub(r'[^\u0621-\u064A0-9A-Za-z]', '', s)


figs = []
for m in re.finditer(r'<div class="fig">.*?<img src="([^"]+)".*?<div class="cap2">(.*?)</div>', html, re.S):
    src, cap = m.group(1), re.sub(r'<[^>]+>', '', m.group(2)).strip()
    page = 0
    for cut in (40, 30, 20, 14):
        key = norm(cap)[:cut]
        if not key:
            continue
        hit = next((i for i, p in enumerate(pages, 1) if key in norm(p)), 0)
        if hit:
            page = hit
            break
    figs.append({'src': src, 'caption': cap, 'page': page})

json.dump(figs, open('/tmp/build/%s/figs.json' % vol, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(vol, 'figures', len(figs), 'with a page', sum(1 for f in figs if f['page']))
for f in figs:
    print('  p%s  %s' % (f['page'], f['caption'][:70]))
