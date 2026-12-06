import re

p = '/tmp/audit/pagecheck.py'
s = open(p, encoding='utf-8').read()
s = s.replace("toc_pages = [i for i, h in enumerate(headers, 1) if 'المحتويات' in h]",
              "toc_pages = []  # TOC targets are checked by tocaudit.py, which reads word boxes")
s = s.replace("toc_unread = globals().get('toc_unread', 0)\n", "")
s = s.replace(" toc_unread={toc_unread}", "")
s = s.replace("toc_unread=toc_unread,", "")
open(p, 'w', encoding='utf-8').write(s)
print('pagecheck: toc delegated')

for v in ('ir', 'cl', 'dm'):
    m = '/tmp/build/%s/make.sh' % v
    t = open(m, encoding='utf-8').read()
    if 'tocaudit.py' in t:
        print(v, 'make.sh already wired')
        continue
    line = 'python3 /tmp/audit/tocaudit.py %s.pdf %s\n' % (v, v)
    t = t.replace('python3 /tmp/audit/deliver.py', line + 'python3 /tmp/audit/deliver.py', 1)
    open(m, 'w', encoding='utf-8').write(t)
    print(v, 'make.sh wired')
