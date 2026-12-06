p = '/tmp/audit/mkindex.py'
s = open(p, encoding='utf-8').read()
old = """out = []
for term in TERMS:
    hits = [i for i, p in enumerate(pages, 1) if term in p]"""
new = """# a term listed in the contents or in the appendix is not an index reference
skip = set()
for i, p in enumerate(pages, 1):
    if 'المحتويات' in p[:200]:
        skip.add(i)
app = next((i for i, p in enumerate(pages, 1) if 'الملحق أ' in p), total + 1)
skip |= {i for i in range(app, total + 1)}

out = []
for term in TERMS:
    hits = [i for i, p in enumerate(pages, 1) if term in p and i not in skip]"""
assert old in s
open(p, 'w', encoding='utf-8').write(s.replace(old, new, 1))
print('mkindex: contents and appendix pages excluded')
