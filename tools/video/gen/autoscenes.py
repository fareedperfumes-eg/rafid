# -*- coding: utf-8 -*-
"""مولّد المشاهد: نص الحلقة + numbers + dur → مشاهد بالقالب، بلا موديول رسم يدوي.


قواعد الشكل (مواصفة صاحب المنتج):
  فجوة رسم → رسمة + عمود · أرقام ومقارنة → عمودين · تصريح ≤٦ث و≤٢ صف → تصريح · غير كده نص كبير بلا لوحة
والرسومات متتخترعش: المشهد اللي محتاج رسمة يطلع نص ويتعلّم «محتاج رسمة».
وكل مشهد لازم محتواه يكفي منطوقه، وإلا يتعلّم «محتاج محتوى».
"""
# ─────────────────────────────────────────────────────────────────────────────
# متحلّلة: الملف ده بيكسر الـlayout. بيطبع DRAW.<shape>() و txt() على طول بدل
# row()، فـlayout.js بيسجّل صفر صفوف، وقاعدة العمودين (twoCol) مستحيل تشتغل،
# والكارت بيقطع نص الحلقة. مفيش أي حاجة في الفرع بتستورده.
# البناء الوحيد المعتمد: bash tools/video/gen/build-all.sh
raise SystemExit("autoscenes.py متحلّلة — بتكسر الـlayout (DRAW./txt() بدل row()). استخدم: bash tools/video/gen/build-all.sh")
# ─────────────────────────────────────────────────────────────────────────────
import os, re, sys, json, importlib.util

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build_ep as B

VISUAL = ('رسم', 'شكل', 'مخطط', 'مقارنة', 'خط بياني', 'منحنى', 'خريطة', 'جدول', 'سهم', 'بيان')
WPS = 2.4  # كلمة/ثانية كلام عربي عادي


def _digits(s):
    s = str(s)
    s = re.sub(r'[\u0660-\u0669]', lambda m: str(ord(m.group()) - 0x0660), s)
    return re.findall(r'\d+(?:\.\d+)?', s)


def _clean(s):
    return re.sub(r'\s+', ' ', str(s or '')).strip(' ،.')


def _unit_m(s):
    return re.sub(r'(\d)\s*م(?![\u0621-\u064A])', r'\1 متر', str(s))


def nums_in(vo, numbers):
    """أرقام الحلقة اللي منطوقة في المشهد ده (بالأرقام، مش بالكلمات)."""
    vd = set(_digits(vo))
    out = []
    for n in numbers or []:
        if n.get('src') == 'vo-guess':   # تخمين — ميتـرسمش على الشاشة قبل التأكيد
            continue
        d = _digits(n.get('v'))
        if d and all(x in vd for x in d):
            out.append(n)
    return out


def _row_text(n):
    lab = _clean(n.get('what')).replace('،', ' ·').replace(',', ' ·')
    lab = re.sub(r'\s*·\s*', ' · ', lab)
    return _unit_m('%s · %s' % (lab, _clean(n.get('v'))))


def _left_lines(vo, n=4, width=34):
    sents = [s.strip() for s in re.split(r'(?<=[.!؟])\s+', vo) if s.strip()]
    txt = ' '.join(sents)
    return B.wrap(txt, width)[:n]


def _draw_js(spec, lines):
    """رسمة في العمود الشمال + النص في اليمين."""
    js = ["DRAW.%s(ctx,%s,{a});" % (spec['shape'], json.dumps(spec['spec'], ensure_ascii=False))]
    for k, line in enumerate(lines):
        js.append("txt(ctx,'%s',1800,%d,{size:34,weight:600,family:AR,color:SOFT,align:'right',alpha:{a}});"
                  % (line.replace("'", '’'), 340 + 74 * k))
    return js


def scene_spoken(doc, ep_path=None):
    """أرقام كل مشهد منطوقة — من numbers.js على نص المشهد (ملف مؤقت، مش -e)."""
    import json as _json, subprocess, tempfile
    if not ep_path or not os.path.exists(ep_path):
        return []
    js = ("const fs=require('fs');const {voNumbers}=require(%r);"
          "const d=JSON.parse(fs.readFileSync(process.env.P,'utf8'));"
          "console.log(JSON.stringify(((d.script||{}).scenes||[]).map(s=>[...voNumbers(s.vo||'').spoken])));"
          % os.path.join(HERE, 'numbers.js'))
    try:
        with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as f:
            f.write(js); tmp = f.name
        out = subprocess.check_output(['node', tmp], env=dict(os.environ, P=ep_path),
                                      stderr=subprocess.PIPE).decode()
        os.unlink(tmp)
        return _json.loads(out)
    except Exception:
        return []


def build_scenes(doc, specs=None, spoken=None):
    """يرجّع (scenes, report) — report فيه عدّادات وملاحظات لكل مشهد."""
    numbers = doc.get('numbers') or []
    scenes, rep = [], {'scenes': 0, 'needs_drawing': [], 'needs_content': [], 'shapes': {}, 'notes': []}
    for sc in B.json_scenes(doc):
        i = sc.get('n') or len(scenes) + 1
        vo = _clean(sc.get('vo'))
        dur = float(sc.get('dur') or 0) or (len(vo.split()) / WPS)
        screen = _clean(sc.get('screen'))
        hit = nums_in(vo, numbers)
        cap = screen or (vo[:60] + '…' if len(vo) > 60 else vo)
        rows, subs, js = [], [], []
        spoken_fallback = (spoken or [{}] * 99)[len(scenes)] if spoken else []
        sp = (specs or {}).get(str(i))
        if sp:
            shape = 'draw'
            js = _draw_js(sp, _left_lines(vo, 3))
        elif len(hit) >= 2:
            shape = 'columns'
            ys = [340 + 96 * k for k in range(min(4, len(hit)))]
            for y, n in zip(ys, hit[:4]):
                rows.append((y, _row_text(n), 'WH', 40))
            for k, line in enumerate(_left_lines(vo)):
                js.append("txt(ctx,'%s',930,%d,{size:34,weight:600,family:AR,color:SOFT,align:'right',alpha:{a}});"
                          % (line.replace("'", '’'), 360 + 74 * k))
        elif len(hit) == 1:
            shape = 'row'
            rows.append((430, _row_text(hit[0]), 'WH', 44))
            for k, line in enumerate(_left_lines(vo, 3)):
                subs.append((430 + 62 * k, line.replace("'", '’')))
        else:
            lines = _left_lines(vo, 4)
            drawn_words = len(cap.split()) + sum(len(l.split()) for l in lines)
            if dur <= 6 and len(vo.split()) <= 12 and not any(w in screen for w in VISUAL):
                shape = 'statement'
                rows = [(440, lines[0] if lines else cap, 'WH', 56)]
                for k, line in enumerate(lines[1:2]):
                    subs.append((620, line))
            else:
                shape = 'text'
                for k, line in enumerate(lines):
                    js.append("txt(ctx,'%s',960,%d,{size:44,weight:700,family:AR,color:WH,align:'center',alpha:{a}});"
                              % (line.replace("'", '’'), 380 + 84 * k))
                if any(w in screen for w in VISUAL):
                    rep['needs_drawing'].append(i)
                if drawn_words < 0.35 * len(vo.split()):
                    rep['needs_content'].append(i)
        if spoken_fallback:
            covered = set()
            for n in hit:
                for d in _digits(n.get('v')):
                    covered.add(float(d))
            miss = [v for v in spoken_fallback if not any(abs(v - c) <= 0.02 * max(abs(v), abs(c), 1e-9) for c in covered)]
            base_y = 700
            for k, v in enumerate(miss[:3]):
                rows.append((base_y + 70 * k, 'منطوق · %g' % v, 'WH', 34))
        rep['shapes'][shape] = rep['shapes'].get(shape, 0) + 1
        scenes.append({'cap': cap, 'rows': rows, 'subs': subs, 'js': js,
                       'dur': dur, 'shape': shape})
    rep['scenes'] = len(scenes)
    return scenes, rep


def main(argv=None):
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument('series'); ap.add_argument('ep', type=int)
    ap.add_argument('--out', default=None, help='اسم ملف html بديل (مش يغطي اليدوي)')
    ap.add_argument('--json', action='store_true')
    a = ap.parse_args(argv)
    doc = B.load_episode(a.series, a.ep)
    import annotate
    specs, _miss = annotate.annotate(doc, a.series, a.ep)
    ep_path = os.path.join(B.ROOT, 'content', 'series', a.series, 'e%d.json' % int(a.ep))
    scenes, rep = build_scenes(doc, specs, None)   # FALLBACK_OFF
    meta = B.meta_of(doc, a.series, a.ep)
    p = B.build_ep(a.series, a.ep, meta, scenes, out_name=a.out)
    if a.json:
        print(json.dumps({'html': os.path.relpath(p, B.ROOT), **rep}, ensure_ascii=False))
    else:
        print('MOLAD: %d مشهد · أشكال %s' % (rep['scenes'], rep['shapes']))
        print('محتاج رسمة: %d %s' % (len(rep['needs_drawing']), rep['needs_drawing']))
        print('محتاج محتوى: %d %s' % (len(rep['needs_content']), rep['needs_content']))
    return 0


if __name__ == '__main__':
    sys.exit(main())
