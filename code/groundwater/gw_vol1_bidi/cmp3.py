import re, pymupdf

html = open('vol.html', encoding='utf-8').read()
plain = re.sub(r'<[^>]+>', ' ', html).replace('&amp;', '&').replace('&lt;', '<').replace('&gt;', '>')
plain = re.sub(r'\s+', ' ', plain)
NUM = r'\d[\d.,]*'
EXPR = re.compile(r'(%s)(\s*)([/\u00f7\u00d7])(\s*)(%s)' % (NUM, NUM))

items = []
for m in EXPR.finditer(plain):
    a, sp1, op, sp2, b = m.groups()
    items.append((a, op, b, bool(sp1 or sp2)))

def flat(path):
    d = pymupdf.open(path)
    return re.sub(r'[\s\u00a0]', '', "".join(p.get_text() for p in d))

old = flat('/downloads/gw_vol1/vol1_draft.pdf')
new = flat('vol1_bidi.pdf')

miss_old = [it for it in items if (it[0] + it[1] + it[2]) not in old]
miss_new = [it for it in items if (it[0] + it[1] + it[2]) not in new]
fixed = [it for it in miss_old if (it[0] + it[1] + it[2]) in new]
rev = [it for it in fixed if (it[2] + it[1] + it[0]) in old]
print('total inline / or x expressions:', len(items))
print('with spaces around operator:', sum(1 for it in items if it[3]))
print('not printed in source order in OLD build:', len(miss_old))
print('  of those, now correct in NEW build:', len(fixed))
print('  of those, found reversed in OLD:', len(rev))
for it in rev[:10]:
    print('    REV', it[0], it[1], it[2])
print('still not found in NEW build:', len(miss_new))
for it in miss_new[:6]:
    print('    NEW-miss', it[0], it[1], it[2])
