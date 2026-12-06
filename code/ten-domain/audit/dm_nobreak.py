p = '/tmp/build/dm/ch5.py'
s = open(p, encoding='utf-8').read()
s = s.replace('RAW(\'<div style="break-before:page"></div>\')\n', '', 1)
open(p, 'w', encoding='utf-8').write(s)
print('dm break removed')
