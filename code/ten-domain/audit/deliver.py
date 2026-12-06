# -*- coding: utf-8 -*-
"""Deliver a built volume only if the PDF is not older than its sources.

A stale PDF shipped as if it were new is the worst defect this project can
produce: the reader cannot tell. So the copy to /downloads is gated on time,
and the build time and the newest source time are printed on every delivery.

usage: deliver.py <vol> <destination-filename>
exit 1 (loudly, naming the file and the reason) when the PDF is stale.
"""
import glob
import os
import shutil
import sys
import time

vol = sys.argv[1]
dest = sys.argv[2]
base = '/tmp/build/%s' % vol
pdf = os.path.join(base, '%s.pdf' % vol)

sources = [os.path.join(base, '%s.html' % vol), os.path.join(base, 'build.py')]
sources += glob.glob(os.path.join(base, 'ch*.py'))
sources += glob.glob(os.path.join(base, 'css.py'))
sources += glob.glob(os.path.join(base, 'figs.py'))

if not os.path.exists(pdf):
    print('DELIVERY REFUSED: %s does not exist' % pdf)
    sys.exit(1)

t_pdf = os.path.getmtime(pdf)
newer = [(p, os.path.getmtime(p)) for p in sources
         if os.path.exists(p) and os.path.getmtime(p) > t_pdf + 1]
if newer:
    print('DELIVERY REFUSED: %s is older than its source. Rebuild first.' % pdf)
    for p, t in newer[:5]:
        print('   source newer than the pdf: %s (%s)' % (p, time.strftime('%H:%M:%S', time.localtime(t))))
    sys.exit(1)

shutil.copy(pdf, '/downloads/%s' % dest)
newest = max([os.path.getmtime(p) for p in sources if os.path.exists(p)] or [t_pdf])
print('delivered /downloads/%s | build %s | newest source %s' % (
    dest,
    time.strftime('%Y-%m-%d %H:%M:%S', time.localtime(t_pdf)),
    time.strftime('%Y-%m-%d %H:%M:%S', time.localtime(newest))))
