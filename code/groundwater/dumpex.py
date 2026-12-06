import re, sys, html as H

path = sys.argv[1]
html = open(path, encoding='utf-8').read()
boxes = re.findall(r'<div class="box b-ex".*?</div>\s*</div>', html, re.S)
for i, b in enumerate(boxes, 1):
    t = H.unescape(re.sub(r'<[^>]+>', ' ', b))
    t = re.sub(r'\s+', ' ', t).strip()
    print('--- box %d' % i)
    print(t[:1400])
    print()
