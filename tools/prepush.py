#!/usr/bin/env python3
"""Pre-push checks: Persian look-alike letters and mixed digit systems."""
import glob, re, sys
BAD = {'\u06a9': 'ک', '\u06cc': 'ی', '\u06c1': 'ہ', '\u06d2': 'ے'}
files = [f for f in glob.glob('/downloads/platform/**/*', recursive=True)
         if f.endswith(('.js', '.html', '.css', '.json', '.md')) and '/screenshots/' not in f]
bad = []
for f in files:
    s = open(f, encoding='utf-8', errors='ignore').read()
    for ch in BAD:
        if ch in s:
            bad.append((f, hex(ord(ch))))
    for m in re.finditer(r'[\u0660-\u0669][0-9]|[0-9][\u0660-\u0669]', s):
        bad.append((f, 'mixed digits: ' + s[max(0, m.start() - 20):m.end() + 20]))
if bad:
    for b in bad:
        print('FAIL', b[0], b[1])
    sys.exit(1)
print('prepush ok:', len(files), 'files')
