# -*- coding: utf-8 -*-
import re
import sys
sys.path.insert(0, '/tmp/audit')

p = '/tmp/audit/rederive.py'
s = open(p, encoding='utf-8').read()
old = '"ETc": r"المجموع\\s+[\\d,.]+\\s+\\S+\\s+([\\d,.]+)"'
new = '"ETc": r"المجموع\\s+[\\d,.]+\\s+[^\\n]+\\s+([\\d,.]+)"'
if old in s:
    s = s.replace(old, new)
    open(p, 'w', encoding='utf-8').write(s)
    print('IR total pattern patched')
else:
    print('IR pattern not found')

import importlib.util
spec = importlib.util.spec_from_file_location('r', '/tmp/audit/rederive.py')
sys.argv = ['x', '/tmp/audit/txt-dm']
r = importlib.util.module_from_spec(spec)
spec.loader.exec_module(r)
b = r.block('2-2')
print('DM 2-2 block head:', repr(b[:260]) if b else 'none')
