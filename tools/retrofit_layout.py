# -*- coding: utf-8 -*-
"""يحوّل أي html قديم لقالب layout.js: كارد بيحضن المحتوى + محتوى متقاس على المساحة."""
import re, sys, io

CARD = re.compile(r'^[ \t]*card\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*seg\(p,0,0\.\d+\)\s*,\s*\w+\s*\);[ \t]*\n', re.M)
DIV  = re.compile(r'^[ \t]*divider\(\s*seg\(p,0\.\d+,0\.\d+\)\s*\);[ \t]*\n', re.M)

def patch(path):
    s = io.open(path, encoding='utf-8').read()
    if 'layout.js' in s:
        return 'already'
    if 'const s=SCENES[i], dur=s.dur;' not in s or 's.draw(clamp(t/dur),t,dur);' not in s:
        return 'template-unknown'
    s = s.replace('<script src="../engine.js"></script>',
                  '<script src="../engine.js"></script>\n<script src="../layout.js"></script>', 1)
    n1 = len(CARD.findall(s)); n2 = len(DIV.findall(s))
    s = CARD.sub('', s); s = DIV.sub('', s)
    s = s.replace('const s=SCENES[i], dur=s.dur;',
                  'const s=SCENES[i], dur=s.dur;\n'
                  '  if(!_BB[i]){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,1920,1080);measureScene(i);}', 1)
    s = s.replace('s.draw(clamp(t/dur),t,dur);', 'drawSceneInPanel(s,i,clamp(t/dur),t,dur);', 1)
    io.open(path, 'w', encoding='utf-8').write(s)
    return 'patched cards=%d divs=%d' % (n1, n2)

for p in sys.argv[1:]:
    print(p.split('/')[-1], patch(p))
