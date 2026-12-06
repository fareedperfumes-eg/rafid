import re

for fn, frags in (('ch5.py', ['0.3551', 'V²/2g', '2g']), ('ch11.py', ['0.2S'])):
    s = open('/tmp/build/g0/%s' % fn, encoding='utf-8').read()
    for f in frags:
        for m in re.finditer(re.escape(f), s):
            print(fn, '|', repr(s[max(0, m.start() - 70):m.start() + 30]))
            break
