# -*- coding: utf-8 -*-
import ast

# 1. the guard writes a per-volume json, so a page can never read another volume's numbers
p = '/tmp/audit/rederive.py'
s = open(p, encoding='utf-8').read()
old = 'open("/tmp/audit/rederive.json", "w", encoding="utf-8")'
new = 'open("/tmp/audit/rederive-%s.json" % _vol(), "w", encoding="utf-8")'
if old in s:
    s = s.replace(old, new)
    open(p, 'w', encoding='utf-8').write(s)
    ast.parse(s)
    print('rederive per-volume json')
else:
    print('rederive pattern not found')

# 2. the G0 audit page reads its own file
p = '/tmp/build/g0/ch17.py'
s = open(p, encoding='utf-8').read()
old = "RED = load('/tmp/audit/rederive.json', {})"
new = "RED = load('/tmp/audit/rederive-g0.json', load('/tmp/audit/rederive.json', {}))"
if old in s:
    s = s.replace(old, new)
    open(p, 'w', encoding='utf-8').write(s)
    ast.parse(s)
    print('ch17 reads rederive-g0.json')
else:
    print('ch17 pattern not found')

# 3. the generated audit pages read their own volume's file
p = '/tmp/audit/gen_audit_pages.py'
s = open(p, encoding='utf-8').read()
old = "RED = load('/tmp/audit/rederive.json', {})"
new = "RED = load('/tmp/audit/rederive-%(vol)s.json', {})"
if old in s:
    s = s.replace(old, new)
    open(p, 'w', encoding='utf-8').write(s)
    print('generator template patched')
else:
    print('generator pattern not found')
