import re, sys, pymupdf

html = open(sys.argv[1], encoding='utf-8').read()
plain = re.sub(r'<[^>]+>', ' ', html).replace('&amp;', '&').replace('&lt;', '<').replace('&gt;', '>')
plain = re.sub(r'\s+', ' ', plain)

NUM = r'\d[\d.,]*'
EXPR = re.compile(r'(%s)(\s*)([/÷×])(\s*)(%s)' % (NUM, NUM))
tot = div = mul = spaced = 0
spaced_list = []
for m in EXPR.finditer(plain):
    tot += 1
    if m.group(3) == '/':
        div += 1
    elif m.group(3) == '÷':
        div += 1
    else:
        mul += 1
    if m.group(2) or m.group(4):
        spaced += 1
        spaced_list.append((m.group(1), m.group(3), m.group(5)))

pdf = pymupdf.open(sys.argv[2])
flat = re.sub(r'[\s\u00a0]', '', "".join(p.get_text() for p in pdf))
rev = []
for a, op, b in spaced_list:
    ok = (a + op + b) in flat
    rv = (b + op + a) in flat
    if rv and not ok:
        rev.append((a, op, b))
print(sys.argv[2])
print('  inline expr with / or x:', tot, '| division:', div, '| multiplication:', mul)
print('  with spaces around the operator (at risk):', spaced)
print('  printed REVERSED (order swapped on the page):', len(rev))
for r in rev[:10]:
    print('    REV', r[0], r[1], r[2], '->', r[2], r[1], r[0])
