import json, glob, os, hashlib, subprocess, re

c = json.load(open('tools/cfg/ws.json'))
c['bundle'] = '/downloads/syllabus-water-science-hydraulics-5500a93d.json'
json.dump(c, open('tools/cfg/ws.json', 'w'), ensure_ascii=False)
print('ws bundle ->', c['bundle'])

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
print(len(rows), 'bundles;', sum(1 for r in rows if r['status'] == 'active'), 'active')
for r in rows:
    if r['status'] == 'active':
        print('  ACTIVE', r['file'], r['sha256'][:12], r['chapters'], 'chapters')

# asterisks that leaked from the volumes
bad = []
for f in glob.glob('data/topic-*.js'):
    s = open(f).read()
    m = re.search(r'window\.TOPIC_CONTENT\[[^\]]+\] = (.*);\s*$', s, re.S)
    body = m.group(1) if m else s
    if '**' in body or re.search(r'\s\*\S', body):
        bad.append(f)
print('topics with asterisks:', len(bad), bad[:3])

# spot-check the corrected numbers in the generated water-science topics
s7 = open('data/topic-wsgv107.js').read()
s6 = open('data/topic-wsgv106.js').read()
print('ch7 has 0.35^(1.5):', '0.35^(1.5)' in s7, '| flattened 0.351.5:', '0.351.5' in s7)
print('ch6 has 1.414:', '1.414' in s6, '| 1.416:', '1.416' in s6, '| 0.174:', '0.174' in s6, '| 0.176:', '0.176' in s6)
