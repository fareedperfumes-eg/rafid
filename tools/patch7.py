import json, glob, os, hashlib, subprocess, re

# 1) new bundles
for key, path in [('desal', '/downloads/syllabus-desalination-379c77ff.json'),
                  ('floods', '/downloads/syllabus-floods-3985c811.json')]:
    c = json.load(open('tools/cfg/%s.json' % key))
    c['bundle'] = path
    json.dump(c, open('tools/cfg/%s.json' % key, 'w'), ensure_ascii=False)
    print(key, '->', path)

# 2) strip invisible bidi controls in the generator, for every bundle
p = 'tools/build-specialty.py'
s = open(p).read()
if 'BIDI' not in s:
    s = s.replace('''def L(ar, en=""):''', '''BIDI = dict.fromkeys(map(ord, "\\u200e\\u200f\\u202a\\u202b\\u202c\\u202d\\u202e\\u2066\\u2067\\u2068\\u2069"))


def clean(v):
    if isinstance(v, str):
        return v.translate(BIDI)
    if isinstance(v, list):
        return [clean(x) for x in v]
    if isinstance(v, dict):
        return {k: clean(x) for k, x in v.items()}
    return v


def L(ar, en=""):''')
    s = s.replace('''    bundle = json.load(open(cfg["bundle"]))''',
                  '''    bundle = clean(json.load(open(cfg["bundle"])))''')
    open(p, 'w').write(s)
print('generator strips bidi:', 'BIDI' in open(p).read())

# 3) prepush: flag bidi controls anywhere in shipped content
pp = 'tools/prepush.py'
t = open(pp).read()
if 'bidi control' not in t:
    t = t.replace("""    for m in (re.finditer(r'\\*\\*|\\s\\*\\S', stripped) if not f.endswith('.css') else []):""",
"""    for m in re.finditer(r'[\\u200e\\u200f\\u202a-\\u202e\\u2066-\\u2069]', stripped):
        problems.append((f, 'bidi control U+%04X' % ord(m.group(0))))
    for m in (re.finditer(r'\\*\\*|\\s\\*\\S', stripped) if not f.endswith('.css') else []):""")
    open(pp, 'w').write(t)
print('prepush checks bidi:', 'bidi control' in open(pp).read())

# 4) regenerate and rewire
for k in ['floods', 'desal', 'wt', 'ws', 'gw']:
    subprocess.run(['python3', 'tools/build-specialty.py', 'tools/cfg/%s.json' % k], check=True,
                   stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'tools/wire.py'], check=True)

active = {json.load(open('tools/cfg/%s.json' % k))['bundle'] for k in ['floods', 'desal', 'wt', 'ws', 'gw']}
rows = []
for f in sorted(glob.glob('/downloads/syllabus-*.json')):
    d = json.load(open(f))
    rows.append({"file": os.path.basename(f),
                 "sha256": hashlib.sha256(open(f, 'rb').read()).hexdigest(),
                 "bytes": os.path.getsize(f), "specialty": d.get("specialty", ""),
                 "volumes": len(d.get("volumes", [])),
                 "chapters": sum(len(v["chapters"]) for v in d.get("volumes", [])),
                 "status": "active" if f in active else "superseded"})
open('data/bundles.js', 'w').write(
    "/* Bundle manifest: file, hash, size and shape of every syllabus bundle used. */\nwindow.BUNDLES = "
    + json.dumps(rows, ensure_ascii=False, indent=1) + ";\n")
for r in rows:
    if r['status'] == 'active':
        print('ACTIVE', r['file'], r['sha256'][:12], r['chapters'], 'chapters')

# 5) spot checks
s9 = open('data/topic-flvv109.js').read()
print('floods ch9 has 592:', '592' in s9, '| has 578:', '578' in s9)
sd = open('data/topic-dsvv203.js').read() if os.path.exists('data/topic-dsvv203.js') else ''
print('desal file sample has H_(2):', 'H_(2)' in sd)
