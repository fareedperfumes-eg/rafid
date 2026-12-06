p = 'dashchk.py'
s = open(p, encoding='utf-8').read()
old = '''    vset = set(m.group(1) for m in TOKV.finditer(vtext))'''
new = '''    norm = lambda t: re.sub("[" + DASHES + "]", "-", t)
    vset = set(norm(m.group(1)) for m in TOKV.finditer(vtext))'''
assert old in s
s = s.replace(old, new)
s = s.replace('''    uniq = sorted(set(stoks))''', '''    uniq = sorted(set(norm(t) for t in stoks))''')
open(p, 'w', encoding='utf-8').write(s)
print('ok')
