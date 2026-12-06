import os

# every volume refuses to build when a check file it prints from is missing
for v, files in (('g0', ['/tmp/audit/rederive-g0.json', '/tmp/build/g0/coverage.json']),
                 ('ir', ['/tmp/audit/rederive-ir.json', '/tmp/build/ir/coverage.json']),
                 ('cl', ['/tmp/audit/rederive-cl.json', '/tmp/build/cl/coverage.json']),
                 ('dm', ['/tmp/audit/rederive-dm.json', '/tmp/build/dm/coverage.json'])):
    m = '/tmp/build/%s/make.sh' % v
    s = open(m, encoding='utf-8').read()
    if 'MISSINGCHECK' in s:
        print(v, 'guard already there')
        continue
    lines = ['#!/bin/sh', 'set -e', 'cd /tmp/build/%s' % v]
    for f in files:
        lines.append('test -s %s || { echo "MISSINGCHECK: %s"; exit 1; }' % (f, f))
    guard = '\n'.join(lines) + '\n'
    s = s.replace('#!/bin/sh\nset -e\ncd /tmp/build/%s\n' % v, guard, 1)
    open(m, 'w', encoding='utf-8').write(s)
    print(v, 'guard added')
