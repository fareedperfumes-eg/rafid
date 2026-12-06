# page column narrow, caption column wide, fixed layout so the widths are honoured
p = '/tmp/build/g0/css.py'
s = open(p, encoding='utf-8').read()
if '.figlist' not in s:
    s = s.replace('table { border-collapse:collapse;', 'table.figlist { table-layout:fixed; }\ntable { border-collapse:collapse;', 1)
    open(p, 'w', encoding='utf-8').write(s)
    print('css: figlist fixed layout')
else:
    print('css already')

p = '/tmp/build/g0/ch18.py'
s = open(p, encoding='utf-8').read()
old = 'T(["الشكل", "الصفحة"], [[f[\'caption\'], str(f[\'page\'])] for f in FIGS], w=["85%", "15%"])'
new = 'T(["الشكل", "الصفحة"], [[f[\'caption\'], str(f[\'page\'])] for f in FIGS], cls="figlist", w=["88%", "12%"])'
if old in s:
    open(p, 'w', encoding='utf-8').write(s.replace(old, new, 1))
    print('ch18: figure table widths')
elif 'cls="figlist"' in s:
    print('ch18 already')
else:
    print('ch18 PATTERN MISSING')
