# -*- coding: utf-8 -*-
import re

DEST = {
    'g0': 'G0_Vol_Ch01-16_AR_draft.pdf',
    'ir': 'IR_Vol_Ch01-04_AR_draft.pdf',
    'cl': 'CL_Vol_Ch01-04_AR_draft.pdf',
    'dm': 'DM_Vol_Ch01-04_AR_draft.pdf',
}

for vol, dest in DEST.items():
    p = '/tmp/build/%s/make.sh' % vol
    s = open(p, encoding='utf-8').read()
    if 'deliver.py' in s:
        print(vol, 'already wired')
        continue
    old = 'cp %s.pdf /downloads/%s' % (vol, dest)
    new = 'python3 /tmp/audit/deliver.py %s %s' % (vol, dest)
    if old in s:
        s = s.replace(old, new)
        open(p, 'w', encoding='utf-8').write(s)
        print(vol, 'wired')
    else:
        print(vol, 'cp line not found; last lines:')
        print('\n'.join(s.strip().splitlines()[-4:]))
