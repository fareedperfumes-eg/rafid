#!/usr/bin/env python3
"""Pre-push checks.

1. Persian look-alike letters that render as a font glitch in Arabic text.
2. Mixed Arabic-Indic and Latin digits inside one number.
3. Literal asterisk emphasis that never became markup (comments are ignored).
4. Invisible bidi control characters that can silently reverse a run.
"""
import glob, re, sys

BAD = {'\u06a9': 'ک', '\u06cc': 'ی', '\u06c1': 'ہ', '\u06d2': 'ے'}
BIDI_RE = re.compile('[\u200e\u200f\u202a-\u202e\u2066-\u2069]')
files = [f for f in glob.glob('/downloads/platform/**/*', recursive=True)
         if f.endswith(('.js', '.html', '.json')) and '/screenshots/' not in f
         and not f.endswith(('README.md', 'DEPLOY.md'))]
problems = []
for f in files:
    s = open(f, encoding='utf-8', errors='ignore').read()
    stripped = re.sub(r'/\*.*?\*/', '', s, flags=re.S)
    for ch in BAD:
        if ch in s:
            problems.append((f, 'persian letter ' + hex(ord(ch))))
    for m in re.finditer(r"[\u0660-\u0669][0-9]|[0-9][\u0660-\u0669]", stripped):
        problems.append((f, 'mixed digits: ' + stripped[max(0, m.start() - 20):m.end() + 20]))
    for m in BIDI_RE.finditer(stripped):
        problems.append((f, 'bidi control U+%04X' % ord(m.group(0))))
    for m in re.finditer(r'\*\*|\s\*\S', stripped):
        problems.append((f, 'asterisk emphasis: ' + stripped[max(0, m.start() - 25):m.end() + 25]))
if problems:
    for p in problems[:20]:
        print('FAIL', p[0], p[1])
    sys.exit(1)
print('prepush ok:', len(files), 'files')
