# -*- coding: utf-8 -*-
import json, re
src = open('arithcheck.py', encoding='utf-8').read().split('def main()')[0]
ns = {}
exec(compile(src, 'arithcheck', 'exec'), ns)
check = ns['check']
for vol in ('gw_vol1_bidi', 'gw_vol2_figs', 'gw_vol3'):
    flags = json.load(open(f'/tmp/aa_{vol}.json'))
    print(f'===== {vol}: {len(flags)}')
    clean = dirty = 0
    for i, f in enumerate(flags, 1):
        ok, bad = check(f['line'])
        v = 'OK' if not bad else 'CHECK'
        if not bad: clean += 1
        else: dirty += 1
        print(f"  {i:2d}. [{f['source']}] expr={f['expression']!r} printed={f['printed']} -> {v}"
              + ('' if not bad else f'  {bad[:2]}'))
    print(f'  clean={clean} need_look={dirty}')
