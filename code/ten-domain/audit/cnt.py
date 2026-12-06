import json, re
pat = re.compile('[0-9A-Za-z)\\]]\\s*[+\u2212]\\s*[0-9A-Za-z(\\[]')
tag = re.compile('<[^>]+>')
for v in ('g0', 'ir', 'cl', 'dm'):
    h = open('/tmp/build/%s/%s.html' % (v, v), encoding='utf-8').read()
    t = tag.sub(' ', h).replace('&nbsp;', ' ').replace('&minus;', '\u2212')
    n = len(pat.findall(t))
    try:
        ex = json.load(open('/tmp/build/%s/exprcheck.json' % v)).get('expressions_seen')
    except Exception:
        ex = 'ERR'
    print(v, 'html-text tokens', n, 'exprcheck saw', ex)
