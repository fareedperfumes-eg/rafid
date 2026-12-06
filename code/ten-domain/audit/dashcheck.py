# -*- coding: utf-8 -*-
"""Check hyphenated number pairs (13-2, 5-1) on the rendered pages.
usage: dashcheck.py <html> <pdf> <tag>"""
import collections, json, os, re, subprocess, sys, html as H

PAIR = re.compile(r'(?<![\d\u0660-\u0669.\u2013\u2014-])(\d{1,4}(?:\.\d+)?)(\s*[\u2013\u2014-]\s*)(\d{1,4}(?:\.\d+)?)([A-Za-z])?(?![\d\u2013\u2014-]|\.\d)')
BIDI = dict.fromkeys(map(ord, '\u202a\u202b\u202c\u202d\u202e\u200e\u200f\u2066\u2067\u2068\u2069'), None)

html_path, pdf_path, tag = sys.argv[1], sys.argv[2], sys.argv[3]
src = open(html_path, encoding='utf-8').read()
src = re.sub(r'<style.*?</style>', ' ', src, flags=re.S)
nodes = [c for c in re.split(r'(<[^>]+>)', src) if not c.startswith('<')]
intended = collections.Counter(m.group(0) for c in nodes for m in PAIR.finditer(H.unescape(c))
                              if '\u2212' not in m.group(2))
intended_set = set(intended)
total = int(re.search(r'Pages:\s+(\d+)',
          subprocess.run(['pdfinfo', pdf_path], capture_output=True, text=True).stdout).group(1))
rev, seen = [], collections.Counter()
for i in range(1, total + 1):
    page = subprocess.run(['pdftotext', '-f', str(i), '-l', str(i), pdf_path, '-'],
                          capture_output=True, text=True).stdout.translate(BIDI)
    for m in PAIR.finditer(page):
        p = m.group(0)
        ctx = page[max(0, m.start() - 24):m.end() + 24]
        if re.search(r'doi|ISSN|https?', ctx, re.I) and '/' in ctx:
            continue
        if '\u2212' in m.group(2):
            continue
        seen[p] += 1
        r = '%s%s%s%s' % (m.group(3), m.group(2), m.group(1), m.group(4) or '')
        if p not in intended_set and r in intended_set:
            rev.append({'page': i, 'printed': p, 'intended': r})
excess = sum(max(0, n - intended.get(p, 0)) for p, n in seen.items())
unexplained = {p: n - intended.get(p, 0) for p, n in seen.items()
               if n > intended.get(p, 0)}
out = {'volume': tag, 'pages': total, 'pairs_in_source': sum(intended.values()),
       'reversed_by_count': excess, 'unexplained': unexplained,
       'distinct_pairs': len(intended), 'pairs_on_page': sum(seen.values()),
       'reversed': len(rev), 'reversed_detail': rev[:20]}
os.makedirs('/tmp/build/%s' % tag, exist_ok=True)
json.dump(out, open('/tmp/build/%s/dashcheck.json' % tag, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('[%s] source %d pairs (%d distinct) | on page %d | reversed %d (by count %d) | unexplained %d'
      % (tag, out['pairs_in_source'], out['distinct_pairs'], out['pairs_on_page'],
         out['reversed'], out['reversed_by_count'], len(unexplained)))
for r in rev[:8]:
    print('  p%d: printed %s, intended %s' % (r['page'], r['printed'], r['intended']))
sys.exit(1 if (rev or excess) else 0)
