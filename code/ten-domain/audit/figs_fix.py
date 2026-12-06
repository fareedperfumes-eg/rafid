p = '/tmp/audit/figs.py'
s = open(p, encoding='utf-8').read()
old = "    key = norm(cap)[:40]\n    page = next((i for i, p in enumerate(pages, 1) if key and key in norm(p)), 0)"
new = """    page = 0
    for cut in (40, 30, 20, 14):
        key = norm(cap)[:cut]
        if not key:
            continue
        hit = next((i for i, p in enumerate(pages, 1) if key in norm(p)), 0)
        if hit:
            page = hit
            break"""
assert old in s
open(p, 'w', encoding='utf-8').write(s.replace(old, new, 1))
print('figs.py: shorter keys tried in turn')
