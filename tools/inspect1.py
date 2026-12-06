import re
s = open('data/topic-irrigation-et.js').read()
for m in list(re.finditer(r'\*', s))[:5]:
    print(repr(s[max(0, m.start() - 45):m.end() + 45]))
t = open('data/topic-wsgv106.js').read()
i = t.find('1.414')
print('CH6 ctx:', t[max(0, i - 200):i + 200].replace('\n', ' '))
