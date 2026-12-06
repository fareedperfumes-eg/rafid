import re, pymupdf
import vbuild

html = open('vol.html', encoding='utf-8').read()
plain = re.sub(r'<[^>]+>', ' ', html).replace('&amp;', '&').replace('&lt;', '<').replace('&gt;', '>')
TRIM = re.compile(r'^[^\w\d]+|[^\w\d]+$')
runs = set()
for m in vbuild._RUN.finditer(plain):
    s = m.group(0)
    if not (vbuild._HASD.search(s) and vbuild._HASO.search(s)):
        continue
    if not any(c in s for c in '/÷×'):
        continue
    core = re.sub(r'\s+', '', TRIM.sub('', s))
    if len(core) >= 4:
        runs.add(core)

def flat(path):
    d = pymupdf.open(path)
    return re.sub(r'[\s\u00a0]', '', "".join(p.get_text() for p in d))

o = flat('/downloads/gw_vol1/vol1_draft.pdf')
n = flat('vol1_bidi.pdf')

miss_old = [r for r in runs if r not in o]
miss_new = [r for r in runs if r not in n]
rev_old = [r for r in miss_old if r[::-1] in o]
print('expressions:', len(runs))
print('not found in OLD:', len(miss_old), '| of which reversed in OLD:', len(rev_old))
for r in rev_old[:15]:
    print('   REV:', r)
print('not found in NEW:', len(miss_new))
for r in miss_new[:8]:
    print('   NEW-miss:', r)
