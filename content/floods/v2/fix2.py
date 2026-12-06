p = 'ch02.py'
s = open(p, encoding='utf-8').read()
s = s.replace('<text x="586" y="158">DTM</text>', '<text x="600" y="182">DTM</text>')
s = s.replace('<td>مسح ميداني (توتال ستيشن أو GPS)</td>', '<td>مسح ميداني</td>')
s = s.replace('<td>نقاط محددة بدقة عالية</td>', '<td>نقاط محددة بدقة عالية (توتال ستيشن أو GPS)</td>')
open(p, 'w', encoding='utf-8').write(s)
print('ok')
