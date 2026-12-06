p = '/tmp/audit/exprcheck.py'
s = open(p, encoding='utf-8').read()
start = s.index('    total = iso = 0\n    exposed = []')
end = s.index('    return total, iso, exposed')
new = '''    total = iso = 0
    exposed = []
    # count every sign pattern in the document, including ones the older EXPR
    # filter skipped; a checker that skips a shape cannot report it as clean
    RAWP = re.compile(r'[\\w\\)\\]]\\s*([+\\u2212])\\s*[\\w\\(\\[]')
    for m in RAWP.finditer(s):
        if '<' in m.group(0) or '>' in m.group(0):
            continue                      # the match spans markup, not one expression
        total += 1
        if marks[m.start(1)]:
            iso += 1
        else:
            exposed.append(H.unescape(TAG.sub("", s[max(0, m.start() - 60):m.end() + 60])))
'''
s = s[:start] + new + s[end:]
open(p, 'w', encoding='utf-8').write(s)
print('exprcheck widened')
