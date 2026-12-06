p = '/tmp/build/g0/build.py'
s = open(p, encoding='utf-8').read()
changed = False
if "(?<![>])" not in s:
    s = s.replace("FORMULA = re.compile(r'(?<![\\w>])", "FORMULA = re.compile(r'(?<![>])", 1)
    changed = True
old = "        out.append(FORMULA.sub(w, tok))\n    return ''.join(out)"
new = ("        out.append(FORMULA.sub(w, tok))\n"
       "    return re.sub(r'<bdi><bdi>(.*?)</bdi></bdi>', r'<bdi>\\1</bdi>', ''.join(out))")
if old in s:
    s = s.replace(old, new, 1)
    changed = True
if changed:
    open(p, 'w', encoding='utf-8').write(s)
    print('formula pass updated')
else:
    print('nothing to change')
