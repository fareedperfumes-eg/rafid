#!/usr/bin/env python3
"""Pre-push checks.

1. Persian look-alike letters that render as a font glitch in Arabic text.
2. Mixed Arabic-Indic and Latin digits inside one number.
3. Literal asterisk emphasis that never became markup (comments are ignored).
4. Invisible bidi control characters that can silently reverse a run.
"""
import glob, os, re, subprocess, sys

BAD = {'\u06a9': 'ک', '\u06cc': 'ی', '\u06c1': 'ہ', '\u06d2': 'ے'}
BIDI_RE = re.compile('[\u200e\u200f\u202a-\u202e\u2066-\u2069]')
files = [f for f in glob.glob('/downloads/platform/**/*', recursive=True)
         if f.endswith(('.js', '.html', '.json')) and '/screenshots/' not in f
         and '/sims/' not in f  # supplied simulation files: their CSS '*' is a selector
         and not f.endswith(('README.md', 'DEPLOY.md'))]
problems = []
for f in files:
    s = open(f, encoding='utf-8', errors='ignore').read()
    stripped = re.sub(r'/\*.*?\*/', '', s, flags=re.S)
    # book titles in the library index come from the owner's own catalogue and
    # may legitimately be Persian; the font-glitch check is for our own Arabic copy.
    library_data = '/library/library-index' in f
    # supplied modules (design package, 3D hero) are code, not our copy:
    # their '*' is multiplication, not leftover emphasis markup
    supplied = ('/design/' in f or f.endswith('assets/js/tutor.js') or f.endswith('data/tutor-index.js'))
    # the tutor's normalisation table maps Persian yeh to Arabic yeh on purpose
    persian_ok = supplied
    for ch in BAD:
        if ch in s and not library_data and not persian_ok:
            problems.append((f, 'persian letter ' + hex(ord(ch))))
    for m in re.finditer(r"[\u0660-\u0669][0-9]|[0-9][\u0660-\u0669]", stripped):
        problems.append((f, 'mixed digits: ' + stripped[max(0, m.start() - 20):m.end() + 20]))
    for m in BIDI_RE.finditer(stripped):
        problems.append((f, 'bidi control U+%04X' % ord(m.group(0))))
    # asterisk emphasis is a prose defect: in .js a star is multiplication or a comment close
    for m in (() if (supplied or f.endswith('.js')) else re.finditer(r'\*\*|\s\*\S', stripped)):
        problems.append((f, 'asterisk emphasis: ' + stripped[max(0, m.start() - 25):m.end() + 25]))
if problems:
    for p in problems[:20]:
        print('FAIL', p[0], p[1])
    sys.exit(1)

# the question indexes must match the chapter files they were built from
here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
r = subprocess.run(['node', os.path.join(here, 'tools', 'build-exam-index.js'), '--check'],
                   capture_output=True, text=True)
if r.returncode != 0:
    print('FAIL question index stale:', (r.stdout + r.stderr).strip()[:400])
    print('     run: node tools/build-exam-index.js')
    sys.exit(1)
print('prepush ok:', len(files), 'files ·', r.stdout.strip()[:80])
