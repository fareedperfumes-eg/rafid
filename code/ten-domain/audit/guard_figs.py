m = '/tmp/build/g0/make.sh'
s = open(m, encoding='utf-8').read()
line = 'test -s /tmp/build/g0/figs.json || { echo "MISSINGCHECK: /tmp/build/g0/figs.json"; exit 1; }\n'
if 'figs.json' in s:
    print('already guarded')
else:
    s = s.replace('test -s /tmp/audit/rederive-g0.json', line + 'test -s /tmp/audit/rederive-g0.json', 1)
    open(m, 'w', encoding='utf-8').write(s)
    print('figs.json guarded')
