# -*- coding: utf-8 -*-
p = '/tmp/audit/rederive.py'
s = open(p, encoding='utf-8').read()
old = '''    body = [c for c in cands if "المعطيات" in c[:500]]'''
new = '''    # a table-of-contents line is followed by the whole list of section titles,
    # so it must not be mistaken for the example body
    body = [c for c in cands
            if "المعطيات" in c[:400]
            and "أسئلة مراجعة ومقابلة" not in c
            and "صندوق أحدث الأبحاث" not in c]'''
if old in s:
    s = s.replace(old, new)
    open(p, 'w', encoding='utf-8').write(s)
    print('block patched')
else:
    print('pattern not found')
