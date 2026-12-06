# -*- coding: utf-8 -*-
p = '/tmp/build/g0/css.py'
s = open(p, encoding='utf-8').read()
b = s

# a chapter-end box that cannot split is pushed to a page of its own, leaving a stub
s = s.replace('.eq, .ex, .chk, .fig, .callout, .note, .warn, .lo { break-inside: avoid; }',
              '.eq, .ex, .chk, .fig, .note, .warn, .lo { break-inside: avoid; }\n'
              '.callout { break-inside: auto; }')
# the table of contents spilled a few entries onto a page of its own
s = s.replace('.toc li { list-style:none; margin:0; padding:0.7mm 0;',
              '.toc li { list-style:none; margin:0; padding:0.45mm 0;')

open(p, 'w', encoding='utf-8').write(s)
print('callout:', '.callout { break-inside: auto; }' in s)
print('toc:', 'padding:0.45mm 0' in s)
