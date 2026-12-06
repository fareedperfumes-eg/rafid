p = '/tmp/audit/mkindex.py'
s = open(p, encoding='utf-8').read()
old = "app = next((i for i, p in enumerate(pages, 1) if 'الملحق أ' in p), total + 1)"
new = "app = next((i for i, p in enumerate(pages, 1) if 'الملحق أ' in p and i not in skip), total + 1)"
assert old in s
open(p, 'w', encoding='utf-8').write(s.replace(old, new, 1))
print('appendix page resolved after the contents')
