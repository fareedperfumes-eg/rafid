import re

p = '/tmp/audit/pagecheck.py'
s = open(p, encoding='utf-8').read()
start = s.index("toc_pages = [i for i")
end = s.index("issues.append(f'TOC \"{title[:40]}\" -> p{num}: title not found on that page')") + len(
    "issues.append(f'TOC \"{title[:40]}\" -> p{num}: title not found on that page')")
new = '''toc_pages = [i for i, h in enumerate(headers, 1) if 'المحتويات' in h]
toc_checked = toc_ok = 0
AR = re.compile(r'[\\u0621-\\u064A]')
NUMFIRST_D = re.compile(r'^(\\d{1,3})\\s+[.·]{3,}\\s*(\\S.*)$')
NUMFIRST = re.compile(r'^(\\d{1,3})\\s+(\\S.*)$')
TITLENUM_D = re.compile(r'^(.*?)\\s+(\\d{1,3})\\s+[.·]{3,}\\s*$')
TITLENUM = re.compile(r'^(.*?)\\s{2,}(\\d{1,3})$')


def pairs_from_line(line):
    """(title, page) pairs on one extracted line, whole line first, then columns."""
    out = []
    for c in [line] + [x.strip() for x in re.split(r'\\s{3,}', line) if x.strip()]:
        m = NUMFIRST_D.match(c) or NUMFIRST.match(c)
        if m and AR.search(m.group(2)):
            out.append((m.group(2).strip(), int(m.group(1))))
            continue
        m = TITLENUM_D.match(c) or TITLENUM.match(c)
        if m and AR.search(m.group(1)):
            out.append((m.group(1).strip(), int(m.group(2))))
    seen, res = set(), []
    for t, n in out:
        if (t, n) in seen:
            continue
        seen.add((t, n))
        res.append((t, n))
    return res


for tp in toc_pages:
    for line in raw_pages[tp - 1]:
        for title, num in pairs_from_line(line):
            if len(norm(title)) < 8:
                continue
            if num < 2 or num > total:
                issues.append(f'TOC entry "{title[:40]}" -> page {num} outside 1..{total}')
                continue
            toc_checked += 1
            import difflib
            key = re.sub(r'^[\\d.]+', '', title).strip()
            best = max((difflib.SequenceMatcher(None, key, l).ratio() for l in pages[num - 1]), default=0)
            sub = any(norm(key) in norm(l) for l in pages[num - 1]) if key else False
            if best >= 0.8 or sub:
                toc_ok += 1
            else:
                issues.append(f'TOC "{title[:40]}" -> p{num}: title not found on that page')'''
s = s[:start] + new + s[end:]
open(p, 'w', encoding='utf-8').write(s)
print('rewritten')
