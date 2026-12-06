import re

for fn, frags in (('ch3.py', ['ycp = 1.5']), ('ch5.py', ['H + hv', 'h = H(1', 'z + p/', 'f L/D']),
                  ('ch11.py', ['0.2S'])):
    s = open('/tmp/build/g0/%s' % fn, encoding='utf-8').read()
    for f in frags:
        for m in re.finditer(re.escape(f), s):
            print(fn, '|', s[max(0, m.start() - 30):m.start() + 70].replace('\n', ' '))
