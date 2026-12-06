# -*- coding: utf-8 -*-
p = '/tmp/build/g0/ch17.py'
s = open(p, encoding='utf-8').read()
old = "r.get('src', ''), r.get('inputs', '')[:110],"
new = "_src(r.get('src', '')), r.get('inputs', '')[:110],"
if old in s:
    s = s.replace(old, new)
helper = (
    "def _src(t):\n"
    "    t = t.replace('مرجع: ', '')\n"
    "    if ' — ' in t:\n"
    "        lat, ar = t.split(' — ', 1)\n"
    "        return '<span dir=\"ltr\">%s</span><br>%s' % (lat, ar)\n"
    "    return '<span dir=\"ltr\">%s</span>' % t if t[:1].isascii() else t\n\n"
)
if 'def _src(' not in s:
    s = s.replace("_rows = RED.get('rows', [])", helper + "_rows = RED.get('rows', [])")
open(p, 'w', encoding='utf-8').write(s)
print('helper', 'def _src(' in s, 'used', new in s)
