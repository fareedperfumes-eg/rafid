import json, glob, os, hashlib, subprocess, re

c = json.load(open('tools/cfg/desal.json'))
c['bundle'] = '/downloads/syllabus-desalination-379c77ff.json'
json.dump(c, open('tools/cfg/desal.json', 'w'), ensure_ascii=False)
print('desal bundle ->', c['bundle'])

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
print('ACTIVE desal:', [r['sha256'][:12] for r in rows if r['file'].endswith('379c77ff.json')])

d = json.load(open(c['bundle']))
found = {}
for v in d['volumes']:
    for ch in v['chapters']:
        for f in ch['formulas']:
            e = f['expr']
            for probe in ['H_(2)SO_(4)', 'H_(2)O', 'Ca^(2+)', 'SO_(4)^(2', 'HCO_(3)^(']:
                if probe in e:
                    found.setdefault(probe, (ch['n'], e))
for k, v in found.items():
    print('bundle has', k, '-> chapter', v[0], '|', v[1][:80])
