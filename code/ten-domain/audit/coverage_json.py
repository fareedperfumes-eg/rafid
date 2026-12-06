# -*- coding: utf-8 -*-
"""coverage.py --config checks.json [vol ...]

The checks can be described in a JSON file instead of being hard-coded, so any
volume (or another agent's build) can use the same gate. Shape:

{
  "checks": [
    {
      "name": "أمثلة محلولة",
      "tool": "rederive.py",
      "saw":      {"json": "/tmp/audit/rederive-{v}.json", "field": "modelled"},
      "expected": {"counter": "html_re", "pattern": "<div class=\\"ex\\""},
      "note": "عدّ صناديق المثال في HTML"
    },
    {
      "name": "أشكال",
      "tool": "svgcheck.py",
      "saw":      {"counter": "html_re", "pattern": "<svg"},
      "expected": {"counter": "html_imgs"}
    }
  ]
}

Counters: html_re (regex count in the built html), html_imgs (<img> + <svg>),
pdf_pages (pdfinfo), json_field (read a json file and take a field).
A check fails the gate when expected > 0 and saw == 0.
"""
import json
import re
import subprocess
import sys

VOLS = [a for a in sys.argv[1:] if not a.startswith('--')]
CFG = None
for a in sys.argv[1:]:
    if a.startswith('--config='):
        CFG = a.split('=', 1)[1]
if not CFG:
    print(__doc__)
    sys.exit(2)
VOLS = [v for v in VOLS if not v.startswith('--config')] or ['g0', 'ir', 'cl', 'dm']
cfg = json.load(open(CFG, encoding='utf-8'))


def html(v):
    return open('/tmp/build/%s/%s.html' % (v, v), encoding='utf-8').read()


UNREAD = []


def count(spec, v):
    if 'json' in spec:
        path = spec['json'].replace('{v}', v)
        try:
            d = json.load(open(path, encoding='utf-8'))
        except Exception as e:
            UNREAD.append(path)
            return None
        return d.get(spec['field'], 0)
    c = spec.get('counter')
    if c == 'html_re':
        return len(re.findall(spec['pattern'], html(v)))
    if c == 'html_imgs':
        h = html(v)
        return len(re.findall(r'<img\b', h)) + len(re.findall(r'<svg\b', h))
    if c == 'pdf_pages':
        out = subprocess.run(['pdfinfo', '/tmp/build/%s/%s.pdf' % (v, v)],
                             capture_output=True, text=True).stdout
        return int(re.search(r'Pages:\s+(\d+)', out).group(1))
    return 0


print('%-24s %-4s %7s %8s  %-18s %s' % ('check', 'vol', 'saw', 'expected', 'tool', 'expected counted by'))
blind = 0
for v in VOLS:
    for chk in cfg['checks']:
        saw = count(chk['saw'], v)
        exp = count(chk['expected'], v)
        if saw is None or exp is None:
            print('%-24s %-4s %7s %8s  %-18s could not read its json'
                  % (chk['name'], v, '?', '?', chk.get('tool', '')))
            blind += 1
            continue
        flag = ''
        if exp > 0 and saw == 0:
            flag = '  <-- BLIND'
            blind += 1
        elif saw < exp:
            flag = '  (partial)'
        print('%-24s %-4s %7s %8s  %-18s %s%s'
              % (chk['name'], v, saw, exp, chk.get('tool', ''), chk.get('note', ''), flag))
print('\nblind checks: %d' % blind)
sys.exit(1 if blind else 0)
