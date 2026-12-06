p = '/tmp/audit/exprcheck.py'
s = open(p, encoding='utf-8').read()
start = s.index('    total = iso = 0\n    exposed = []')
end = s.index('    return total, iso, exposed')
new = '''    total = iso = 0
    exposed = []

    def edge(txt, back):
        """last (back) or first non-space visible character of a fragment"""
        t = TAG.sub(" ", txt)
        t = H.unescape(t).strip()
        if not t:
            return ""
        return t[-1] if back else t[0]

    # every + or − in visible text; a sign between two Arabic words cannot reverse
    # (both sides are RTL), so only signs with a digit or Latin letter on a side count
    for m in re.finditer(r"[+\\u2212]", s):
        i = m.start()
        if s.rfind("<", 0, i) > s.rfind(">", 0, i):
            continue                       # inside a tag
        lf = edge(s[max(0, i - 40):i], True)
        rt = edge(s[i + 1:i + 41], False)
        if not (re.match(r"[0-9A-Za-z]", lf or " ") or re.match(r"[0-9A-Za-z]", rt or " ")):
            continue
        total += 1
        if marks[i]:
            iso += 1
        else:
            exposed.append(H.unescape(TAG.sub("", s[max(0, i - 60):i + 60])))
'''
s = s[:start] + new + s[end:]
open(p, 'w', encoding='utf-8').write(s)
print('exprcheck: adjacency rule')
