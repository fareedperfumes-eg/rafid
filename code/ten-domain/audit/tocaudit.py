import json
# -*- coding: utf-8 -*-
"""TOC target audit for two-column tables of contents.

pdftotext -layout interleaves the two columns on one line, so a line-based
parse pairs a title with the other column's page number. This reads word
boxes instead: each printed line is split at the gutter, and inside each
column the number at the outer edge is that entry's page number.

usage: tocaudit.py <pdf> <tag>  -> prints entries checked / ok / unread
"""
import re
import subprocess
import sys
import xml.etree.ElementTree as ET

pdf, tag = sys.argv[1], sys.argv[2]
BIDI = dict.fromkeys(map(ord, '\u202a\u202b\u202c\u202d\u202e\u200e\u200f\u2066\u2067\u2068\u2069'), None)


def norm(s):
    return re.sub(r'[^\u0621-\u064A0-9A-Za-z]', '', s)


info = subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout
total = int(re.search(r'Pages:\s+(\d+)', info).group(1))

# page text, for the "is the title on its page" test
pages = []
for i in range(1, total + 1):
    t = subprocess.run(['pdftotext', '-f', str(i), '-l', str(i), '-layout', pdf, '-'],
                       capture_output=True, text=True).stdout.translate(BIDI)
    pages.append([re.sub(r'\s+', ' ', l).strip() for l in t.splitlines() if l.strip()])

toc_pages = [i for i, p in enumerate(pages, 1)
             if any('المحتويات' in l for l in p[:3]) or (p and 'المحتويات' in p[0])]
if not toc_pages:
    print('toc pages not found')
    sys.exit(1)

xml = subprocess.run(['pdftotext', '-bbox-layout', '-f', str(toc_pages[0]),
                      '-l', str(toc_pages[-1]), pdf, '-'], capture_output=True, text=True).stdout
root = ET.fromstring(xml)
ns = {'x': 'http://www.w3.org/1999/xhtml'}

entries = []
for pi, page in enumerate(root.iter('{http://www.w3.org/1999/xhtml}page'), 1):
    W = float(page.get('width'))
    mid = W / 2.0
    words = []
    for w in page.iter('{http://www.w3.org/1999/xhtml}word'):
        x0, y0 = float(w.get('xMin')), float(w.get('yMin'))
        x1, y1 = float(w.get('xMax')), float(w.get('yMax'))
        words.append((y0, y1, x0, x1, (w.text or '').translate(BIDI)))
    # group words into printed lines by vertical overlap
    words.sort(key=lambda t: (t[0], t[2]))
    lines = []
    for w in words:
        placed = False
        for ln in lines:
            if abs(ln[0] - w[0]) < 3.0:
                ln[1].append(w)
                placed = True
                break
        if not placed:
            lines.append([w[0], [w]])
    for y0, ws in lines:
        ws.sort(key=lambda t: t[2])          # left to right
        left = [w for w in ws if w[3] <= mid + 5]
        right = [w for w in ws if w[2] >= mid - 5]
        for col in (right, left):            # RTL: right column is read first
            if not col:
                continue
            num = None
            outer = col[0]          # the number sits at the left edge of its column
            if re.fullmatch(r'\d{1,3}', outer[4].strip()):
                num = int(outer[4].strip())
                col = [w for w in col if w is not outer]
            title = ' '.join((w[4] if re.search(r'[0-9]', w[4]) else w[4][::-1]) for w in reversed(col)).strip()
            if num and len(norm(title)) >= 8 and re.search(r'[\u0621-\u064A]', title):
                entries.append((title, num))

ok = unread = bad = 0
for title, num in entries:
    if not (2 <= num <= total):
        print('  OUT OF RANGE "%s" -> %d' % (title[:40], num))
        bad += 1
        continue
    words = [norm(x) for x in re.sub(r'^[\d.]+', '', title).split() if re.search(r'[\u0621-\u064A]', x)]
    words = [w for w in words if len(w) >= 3]
    body = norm(' '.join(pages[num - 1]))
    hits = sum(1 for w in words if w in body)
    if words and hits >= min(2, len(words)):
        ok += 1
    else:
        print('  NOT ON PAGE "%s" -> %d' % (title[:40], num))
        bad += 1

src = '/tmp/build/%s/%s.html' % (tag, tag)
try:
    expected = len(re.findall(r'<li class="l[12]"', open(src, encoding='utf-8').read()))
except OSError as e:
    # a missing source must never read as "nothing to check"
    print('[%s] could not read %s (%s): the TOC count is unchecked' % (tag, src, e))
    sys.exit(2)
unread = max(expected - len(entries), 0)
print('[%s] toc entries in document %d | paired off the page %d | on their page %d | wrong %d | unread %d'
      % (tag, expected, len(entries), ok, bad, unread))
json.dump({"expected": expected, "paired": len(entries), "on_page": ok, "wrong": bad, "unread": unread},
          open("/tmp/build/%s/tocaudit.json" % tag, "w", encoding="utf-8"))
sys.exit(1 if bad else 0)
