# -*- coding: utf-8 -*-
"""Pagination audit: footer numbering, running header per chapter, TOC targets, near-empty pages.
usage: pagecheck.py <pdf> <tag>   -> writes /tmp/build/<tag>/pagecheck.json, exit 1 on hard issue"""
import subprocess, sys, re, json, os

pdf, tag = sys.argv[1], sys.argv[2]
BIDI = dict.fromkeys(map(ord, '\u202a\u202b\u202c\u202d\u202e\u200e\u200f\u2066\u2067\u2068\u2069'), None)

def run(*a):
    return subprocess.run(a, capture_output=True, text=True).stdout

info = run('pdfinfo', pdf)
total = int(re.search(r'Pages:\s+(\d+)', info).group(1))
pages, raw_pages = [], []
for i in range(1, total + 1):
    t = run('pdftotext', '-f', str(i), '-l', str(i), '-layout', pdf, '-').translate(BIDI)
    lines = [re.sub(r'\s+', ' ', l).strip() for l in t.splitlines() if l.strip()]
    pages.append(lines)
    raw_pages.append([l.rstrip() for l in t.splitlines() if l.strip()])

def norm(s):
    return re.sub(r'[^\u0621-\u064A0-9A-Za-z]', '', s)

issues, warns = [], []
footers, headers, chars = [], [], []
for i, lines in enumerate(pages, 1):
    body = ' '.join(lines)
    chars.append(len(norm(body)))
    m = None
    for l in lines[-2:]:
        m = re.search(r'صفحة\s*(\d+)\s*من\s*(\d+)', l) or m
    footers.append(m.groups() if m else None)
    headers.append(lines[0] if lines else '')

# A. footer numbering
for i, f in enumerate(footers, 1):
    if i == 1:
        if f: issues.append(f'p{i}: cover page carries a page number {f}')
        continue
    if not f:
        issues.append(f'p{i}: no "صفحة س من ص" in footer'); continue
    if int(f[0]) != i: issues.append(f'p{i}: footer says {f[0]}')
    if int(f[1]) != total: issues.append(f'p{i}: footer total {f[1]} != {total}')

# B. running header: each header must form one contiguous block
blocks, seen = [], {}
for i, h in enumerate(headers, 1):
    if i == 1: continue
    if blocks and blocks[-1][0] == h: blocks[-1][2] = i
    else: blocks.append([h, i, i])
for h, a, b in blocks:
    if h in seen:
        issues.append(f'header "{h}" reappears at p{a} after p{seen[h]}')
    seen[h] = a

# C. near-empty pages
for i, c in enumerate(chars, 1):
    if i > 1 and c < 400:
        warns.append(f'p{i}: only {c} chars')

# D. TOC targets
toc_pages = [i for i, h in enumerate(headers, 1) if 'المحتويات' in h] if tag == 'g0' else []  # two-column volumes: tocaudit.py
toc_checked = toc_ok = 0
AR = re.compile(r'[\u0621-\u064A]')
NUMFIRST_D = re.compile(r'^(\d{1,3})\s+[.·]{3,}\s*(\S.*)$')
NUMFIRST = re.compile(r'^(\d{1,3})\s+(\S.*)$')
TITLENUM_D = re.compile(r'^(.*?)\s+(\d{1,3})\s+[.·]{3,}\s*$')
TITLENUM = re.compile(r'^(.*?)\s{2,}(\d{1,3})$')


def pairs_from_line(line):
    """(title, page) pairs on one extracted line, whole line first, then columns."""
    out = []
    for c in [line] + [x.strip() for x in re.split(r'\s{3,}', line) if x.strip()]:
        m = NUMFIRST_D.match(c) or NUMFIRST.match(c)
        if m and AR.search(m.group(2)):
            out.append((m.group(2).strip(), int(m.group(1))))
            continue
        m = TITLENUM_D.match(c) or TITLENUM.match(c)
        if m and AR.search(m.group(1)):
            out.append((m.group(1).strip(), int(m.group(2))))
    seen, res = set(), []
    for t, n in out:
        if (t, n) in seen:
            continue
        seen.add((t, n))
        res.append((t, n))
    return res


for tp in toc_pages:
    for line in raw_pages[tp - 1]:
        for title, num in pairs_from_line(line):
            if len(norm(title)) < 8:
                globals().setdefault('toc_skipped', []).append((title, 'title shorter than 8 characters'))
                continue
            if num < 2 or num > total:
                issues.append(f'TOC entry "{title[:40]}" -> page {num} outside 1..{total}')
                continue
            toc_checked += 1
            import difflib
            key = re.sub(r'^[\d.]+', '', title).strip()
            best = max((difflib.SequenceMatcher(None, key, l).ratio() for l in pages[num - 1]), default=0)
            sub = any(norm(key) in norm(l) for l in pages[num - 1]) if key else False
            if best >= 0.8 or sub:
                toc_ok += 1
            else:
                issues.append(f'TOC "{title[:40]}" -> p{num}: title not found on that page')

# E. TOC completeness: every entry in the HTML must be parsed back off the page
import os as _os
_h = '/tmp/build/%s/%s.html' % (tag, tag)
if _os.path.exists(_h):
    _src = open(_h, encoding='utf-8').read()
    expected = len(re.findall(r'<li class="l[12]"', _src))
    if expected and toc_checked < expected:
        # a wrapped title carries its page number on a later line, so the machine
        # check cannot pair it; record it as unread rather than as a pass
        globals()['toc_unread'] = expected - toc_checked

out = dict(tag=tag,  pages=total, footer_bad=[i for i, f in enumerate(footers, 1) if f and int(f[0]) != i],
           header_blocks=[[h, a, b] for h, a, b in blocks], toc_checked=toc_checked, toc_ok=toc_ok,
           toc_unread=globals().get('toc_unread', 0), toc_skipped=globals().get('toc_skipped', []),
           near_empty=warns, issues=issues)
os.makedirs(f'/tmp/build/{tag}', exist_ok=True)
json.dump(out, open(f'/tmp/build/{tag}/pagecheck.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'[{tag}] pages={total} headers={len(blocks)} toc={toc_ok}/{toc_checked} issues={len(issues)} near_empty={len(warns)}')
for x in issues[:20]: print('  ISSUE', x)
for x in warns[:10]: print('  warn', x)
sys.exit(1 if issues else 0)
