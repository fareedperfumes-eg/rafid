import re

for fn in ('ch5.py', 'ch11.py'):
    s = open('/tmp/build/g0/%s' % fn, encoding='utf-8').read()
    for pat in (r'z \+', r'H \+', r'P \u2212', r'0\.2S', r'HGL'):
        for m in re.finditer(pat, s):
            print(fn, pat, '|', repr(s[max(0, m.start() - 60):m.start() + 60]))
            break
