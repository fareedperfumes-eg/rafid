# -*- coding: utf-8 -*-
import re, glob
pat = re.compile(r'الخطوات:(?:</b>)?\s*\(1\)')
changed = 0
for fn in sorted(f for f in glob.glob('ch*.py') if '.bak' not in f):
    s = open(fn, encoding='utf-8').read()
    if not pat.search(s):
        continue
    def conv(m):
        seg = m.group(0)
        if '<ol' in seg:
            return seg
        body = seg[len('الخطوات:'):]
        tag = ''
        if body.startswith('</b>'):
            tag = '</b>'
            body = body[4:]
        parts = re.split(r'\(\s*(\d)\s*\)\s*', body)
        if len(parts) < 5:
            return seg
        intro = parts[0].strip()
        items = [parts[i+1].strip() for i in range(1, len(parts)-1, 2) if parts[i+1].strip()]
        if len(items) < 2:
            return seg
        return 'الخطوات:' + tag + intro + '</p><ol class="steps">' + ''.join('<li>%s</li>' % it for it in items) + '</ol><p>'
    new = re.sub(r'الخطوات:(?:</b>)?[^\n]{0,900}', conv, s)
    if new != s:
        open(fn, 'w', encoding='utf-8').write(new)
        changed += 1
        print('converted', fn)
print('files', changed)
