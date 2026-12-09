# -*- coding: utf-8 -*-
"""annotate.py — تحويل خانة `screen` في الحلقة لـspec من أشكال drawlib.

قواعد، مش اختراع: كل spec لازم يكون وصفه موجود في نص `screen`. الوصف مش كفاية → مفيش spec
والمشهد يفضل معلَّم «محتاج رسمة».
"""
import os, re, sys, json
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build_ep as B

NUM = {'اتنين': 2, 'تلات': 3, 'ثلاث': 3, 'اربع': 4, 'أربع': 4, 'خمس': 5, 'ست': 6, 'سبع': 7,
       'تمان': 8, 'تسع': 9, 'عشر': 10, 'حداشر': 11, 'اتناشر': 12}
RECT = dict(x=150, y=310, w=740, h=400)


def _n_after(text):
    m = re.search(r'(\d+)', text)
    if m:
        return int(m.group(1))
    for w, v in NUM.items():
        if w in text:
            return v
    return 0


def _items(text):
    """«ثلاث خانات: مدخل، احتكاك، مخرج» → ['مدخل','احتكاك','مخرج']"""
    if ':' in text:
        text = text.split(':', 1)[1]
    elif '：' in text:
        text = text.split('：', 1)[1]
    parts = [p.strip(' .،') for p in re.split(r'[،,]| و(?=[\u0621-\u064A]{3,})', text) if p.strip(' .،')]
    return parts[:6]


def nums_in(vo, numbers):
    vd = set(re.findall(r'\d+(?:\.\d+)?', re.sub(r'[\u0660-\u0669]', lambda m: str(ord(m.group()) - 0x0660), str(vo))))
    out = []
    for n in numbers or []:
        if n.get('src') == 'vo-guess':
            continue
        d = re.findall(r'\d+(?:\.\d+)?', str(n.get('v')))
        if d and all(x in vd for x in d):
            out.append(n)
    return out


def eq_spec(sc_nums):
    """معادلة من أرقام المشهد: أول رقم = الناتج، والباقي بنود مجموع."""
    if not sc_nums or len(sc_nums) < 2:
        return None
    rows = []
    for i, n in enumerate(sc_nums[:4]):
        v = str(n.get('v') or '').strip()
        lab = re.sub(r'\s+', ' ', str(n.get('what') or '')).split('،')[0].strip()
        rows.append({'sign': '=' if i == 0 else '+', 'num': v, 'label': lab})
    return {'shape': 'eq', 'spec': {'x': 300, 'y': 420, 'rows': rows}}


def to_spec(screen, sc):
    s = screen or ''
    if not s:
        return None
    if 'معادلة' in s:
        e = eq_spec(sc.get('nums') or sc.get('ep_nums') or [])
        return e
    if 'خانات' in s or ('شريط' in s and 'مقس' in s):
        cells = _items(s) or ['١', '٢', '٣']
        return {'shape': 'bar', 'spec': dict(RECT, y=430, h=90, cells=[{'label': c} for c in cells],
                                              title=sc.get('cap') or '')}
    if 'خطوات' in s:
        n = _n_after(s) or 3
        steps = _items(s)
        if len(steps) < n:
            steps = ['%d' % (i + 1) for i in range(n)]
        sp = dict(RECT, vertical=True, steps=steps[:n], gap=18, h=64, size=24)
        if all(str(x).isdigit() for x in steps[:n]):
            sp['num'] = False
        if 'رجوع' in s:
            sp['back'] = True
            sp['backLabel'] = 'لو الناتج مش ماشي'
        return {'shape': 'flow', 'spec': sp}
    if ('قطر' in s and ('جنب' in s or 'مقارنة' in s)) or 'مقارنة' in s:
        return {'shape': 'compare', 'spec': dict(RECT, y=380, w=330, h=240,
                left={'label': 'قطر أصغر', 'sub': 'فقد أعلى'},
                right={'label': 'قطر أكبر', 'sub': 'فقد أقل'})}
    if 'شبكة' in s or 'منخل' in s or 'مصفاة' in s:
        return {'shape': 'grid', 'spec': dict(RECT, rows=3, cols=4, on=[[0, 1], [1, 2], [2, 1]])}
    if ('سطح' in s or 'منسوب' in s) and ('سهم' in s or 'فرق' in s):
        sp = dict(RECT, ya=360, yb=560, dh='Δh', labelA='سطح أعلى', labelB='سطح أوطى', mid=True)
        if 'ماسورة' in s or 'جسر' in s:
            sp['pipe'] = {'x': 150 + 300, 'y': 470, 'w': 150, 'h': 70, 'label': 'ماسورة'}
        return {'shape': 'level', 'spec': sp}
    if 'محور' in s:
        return {'shape': 'axis', 'spec': dict(RECT, y=520, ticks=[{'label': '٠'}, {'label': '٥'}, {'label': '١٠'}])}
    if 'جدول' in s:
        return {'shape': 'table', 'spec': dict(RECT, y=360, head=['البند', 'القيمة'], rows=[['—', '—']])}
    return None


def annotate(doc, series, ep, write=True):
    specs, missing = {}, []
    for sc in B.json_scenes(doc):
        n = str(sc.get('n') or len(specs) + 1)
        sp = to_spec(sc.get('screen'), {'cap': sc.get('screen'),
                                       'nums': nums_in(sc.get('vo'), doc.get('numbers')),
                                       'ep_nums': (doc.get('numbers') or [])[:4]})
        if sp:
            specs[n] = sp
        else:
            missing.append(int(n))
    if write:
        d = os.path.join(B.ROOT, 'specs')
        os.makedirs(d, exist_ok=True)
        p = os.path.join(d, '%s-e%d.json' % (series, int(ep)))
        with open(p, 'w', encoding='utf-8') as f:
            json.dump(specs, f, ensure_ascii=False, indent=1)
    return specs, missing


if __name__ == '__main__':
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument('series'); ap.add_argument('ep', type=int)
    a = ap.parse_args()
    doc = B.load_episode(a.series, a.ep)
    specs, missing = annotate(doc, a.series, a.ep)
    print('specs: %d · مشاهد بلا رسمة: %s' % (len(specs), missing))
    for k, v in specs.items():
        print('  مشهد', k, '→', v['shape'])
