p = '/tmp/audit/exprcheck.py'
s = open(p, encoding='utf-8').read()
old = '''    for m in re.finditer(r'<span dir="ltr">.*?</span>', s, flags=re.S):
        for i in range(m.start(), m.end()):
            marks[i] = True'''
new = '''    for m in re.finditer(r'<span dir="ltr">.*?</span>', s, flags=re.S):
        for i in range(m.start(), m.end()):
            marks[i] = True
    # a table cell or block that declares dir="ltr" isolates its content just as a span does
    for m in re.finditer(r'<(td|th|p|div|li)[^>]*dir="ltr"[^>]*>.*?</\\1>', s, flags=re.S):
        for i in range(m.start(), m.end()):
            marks[i] = True'''
assert old in s
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('exprcheck: block-level isolates counted')
