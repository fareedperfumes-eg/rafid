import glob
import re

for f in sorted(glob.glob('/tmp/build/g0/ch*.py')):
    s = open(f, encoding='utf-8').read()
    for pat in ('والقيام', 'القفة', 'تتضاعف'):
        for m in re.finditer(re.escape(pat), s):
            print(f.split('/')[-1], pat, '|', s[max(0, m.start() - 60):m.start() + 40].replace('\n', ' '))
            break
