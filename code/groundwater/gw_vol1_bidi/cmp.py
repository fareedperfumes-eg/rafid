import re, pymupdf
import vbuild

html = open('vol.html', encoding='utf-8').read()
plain = re.sub(r'<[^>]+>', ' ', html)
plain = plain.replace('&amp;', '&').replace('&lt;', '<').replace('&gt;', '>')
runs = set()
for m in vbuild._RUN.finditer(plain):
    s = m.group(0).strip()
    if vbuild._HASD.search(s) and vbuild._HASO.search(s) and any(c in s for c in '/÷×'):
        runs.add(re.sub(r'\s+', '', s))

old = pymupdf.open('/downloads/gw_vol1/vol1_draft.pdf')
new = pymupdf.open('vol1_bidi.pdf')
o = re.sub(r'[\s\u00a0]', '', "".join(p.get_text() for p in old))
n = re.sub(r'[\s\u00a0]', '', "".join(p.get_text() for p in new))

miss_old = [r for r in runs if r not in o]
miss_new = [r for r in runs if r not in n]
rev_old = [r for r in miss_old if r[::-1] in o]
print('expressions with / or x:', len(runs))
print('missing in OLD build:', len(miss_old))
print('  of which appear REVERSED in old:', len(rev_old))
for r in rev_old[:12]:
    print('   REV:', r, '->', r[::-1])
print('missing in NEW build:', len(miss_new))
for r in miss_new[:6]:
    print('   NEW?', r)
