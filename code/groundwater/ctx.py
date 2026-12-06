import re, sys, html as H

path = sys.argv[1]
pat = sys.argv[2]
html = open(path, encoding='utf-8').read()
txt = H.unescape(re.sub(r'<[^>]+>', ' ', html))
txt = re.sub(r'\s+', ' ', txt)
for m in re.finditer(re.escape(pat), txt):
    print('---')
    print(txt[max(0, m.start() - 420):m.end() + 320])
