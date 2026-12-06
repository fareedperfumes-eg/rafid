p = '/tmp/build/g0/build.py'
s = open(p, encoding='utf-8').read()
s = s.replace("FORMULA = re.compile(r'(?<![>])", "FORMULA = re.compile(r'(?<![\\w>])", 1)
s = s.replace("    return re.sub(r'<bdi><bdi>(.*?)</bdi></bdi>', r'<bdi>\\1</bdi>', ''.join(out))",
              "    return ''.join(out)", 1)
open(p, 'w', encoding='utf-8').write(s)
print('reverted the relaxed lookbehind')
