import json, subprocess, re

# 1) manifest carries the counts
p = 'tools/build-specialty.py'
s = open(p).read()
if '"counts": t.get("counts")' not in s:
    s = s.replace('''                         "bank": len(t["bank"])})''',
                  '''                         "bank": len(t["bank"]), "counts": t.get("counts", {})})''')
    open(p, 'w').write(s)
print('manifest counts:', '"counts": t.get("counts")' in open(p).read())

# 2) curriculum metadata carries them too
w = 'tools/wire.py'
t = open(w).read()
if '"counts": t.get("counts")' not in t:
    t = t.replace('''            topics_js.append({"id": t["id"], "track": track, "level": t["volume"], "status": "built",''',
                  '''            topics_js.append({"id": t["id"], "track": track, "level": t["volume"], "status": "built",
                              "counts": t.get("counts", {}),''')
    open(w, 'w').write(t)
print('curriculum counts:', '"counts": t.get("counts")' in open(w).read())

# 3) pages read metadata, not lazily-loaded content
p2 = 'assets/js/pages.js'
h = open(p2).read()
h = h.replace('''        var c = C[t.id] && C[t.id].counts;
        if (!c) return;''', '''        var c = t.counts || (C[t.id] && C[t.id].counts);
        if (!c) return;''')
h = h.replace('''                  var c = (window.TOPIC_CONTENT && window.TOPIC_CONTENT[t.id] && window.TOPIC_CONTENT[t.id].counts) || null;''',
              '''                  var c = t.counts || (window.TOPIC_CONTENT && window.TOPIC_CONTENT[t.id] && window.TOPIC_CONTENT[t.id].counts) || null;''')
open(p2, 'w').write(h)
print('pages use metadata counts:', 'var c = t.counts ||' in open(p2).read())

for k in ['floods', 'desal', 'wt', 'ws', 'gw']:
    subprocess.run(['python3', 'tools/build-specialty.py', 'tools/cfg/%s.json' % k], check=True, stdout=subprocess.DEVNULL)
subprocess.run(['python3', 'tools/wire.py'], check=True)
print('regenerated + wired')
