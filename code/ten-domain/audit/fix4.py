# -*- coding: utf-8 -*-
p = '/tmp/audit/rederive.py'
s = open(p, encoding='utf-8').read()
old = '''    body = [c for c in cands
            if "المعطيات" in c[:400]
            and "أسئلة مراجعة ومقابلة" not in c
            and "صندوق أحدث الأبحاث" not in c]'''
new = '''    # the example body carries both its declared inputs and its solution close
    # together; a table-of-contents line carries neither
    body = [c for c in cands if "المعطيات" in c[:400] and "الحل" in c[:700]]'''
if old in s:
    s = s.replace(old, new)
    open(p, 'w', encoding='utf-8').write(s)
    print('patched')
else:
    print('not found')
