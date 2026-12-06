import glob
import re

for f in sorted(glob.glob('/tmp/build/g0/ch*.py')):
    s = open(f, encoding='utf-8').read()
    for pat in ('3551', '0.2S', 'p/γ', 'z + '):
        for m in re.finditer(re.escape(pat), s):
            print(f.split('/')[-1], pat, '|', repr(s[max(0, m.start() - 70):m.start() + 40]))
            break
