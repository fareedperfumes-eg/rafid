import re

s = open('/tmp/build/g0/ch5.py', encoding='utf-8').read()
for m in re.finditer(r'hv', s):
    print(repr(s[max(0, m.start() - 45):m.start() + 25]))
print('---- p/gamma')
for m in re.finditer(r'p/γ|p/', s):
    print(repr(s[max(0, m.start() - 40):m.start() + 25]))
