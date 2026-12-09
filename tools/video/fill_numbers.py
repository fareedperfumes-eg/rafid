# -*- coding: utf-8 -*-
"""fill_numbers.py — يضيف الأرقام المنطوقة الناقصة لـnumbers[] بعلامة مصدر.
src:"vo" للأرقام >2 (مؤكدة من الصوت)، وsrc:"vo-guess" لـ0..2 (كلام عدّي محتمل).
مبيلمسش أي رقم موجود، ومبيغيّرش ترتيب الموجود.
"""
import json, os, re, subprocess, sys, glob

HERE = os.path.dirname(os.path.abspath(__file__))          # .../tools/video
ROOT = os.environ.get('FILL_NUMBERS_ROOT') or os.path.dirname(os.path.dirname(HERE))  # جذر الريبو
EXPECT_FILES = 418
JS = r'''
const fs=require('fs');const {voNumbers}=require('%s/numbers.js');
const p=process.env.P;const doc=JSON.parse(fs.readFileSync(p,'utf8'));
const vo=((doc.script||{}).scenes||[]).map(s=>s.vo||'').join(' ');
console.log(JSON.stringify([...voNumbers(vo).spoken]));
''' % os.path.join(HERE)


def fmt(v):
    # من غير e-notation: «%g» بتكتب 3e+09 واللي بعدها بيتقري 3 و09
    if v == int(v) and abs(v) < 1e15:
        return str(int(v))
    return ('%.10f' % v).rstrip('0').rstrip('.')


def spoken(path):
    out = subprocess.check_output(['node', '-e', JS], env=dict(os.environ, P=path), stderr=subprocess.DEVNULL).decode()
    return json.loads(out)


def main(apply=False, force=False):
    print('root:', ROOT)
    print('numbers.js:', os.path.join(HERE, 'numbers.js'))
    files = sorted(glob.glob(ROOT + '/content/series/*/e*.json'))
    print('files found:', len(files))
    if len(files) != EXPECT_FILES:
        print('STOP: متوقع %d ملف، لقيت %d — المسار غالبًا غلط. مفيش كتابة.' % (EXPECT_FILES, len(files)))
        if not force:
            return {'aborted': True, 'files': len(files), 'root': ROOT}
    stat = dict(files=0, empty=0, filled=0, added_vo=0, added_guess=0, untouched=0)
    for p in files:
        doc = json.load(open(p, encoding='utf-8'))
        sc = (doc.get('script') or {}).get('scenes') or []
        if not sc:
            continue
        stat['files'] += 1
        nums = doc.get('numbers') or []
        reg = set()
        for n in nums:
            for x in re.findall(r'\d+(?:\.\d+)?', str(n.get('v') or '')):
                reg.add(float(x))
        near = lambda a, b: abs(a - b) <= 0.02 * max(abs(a), abs(b), 1e-9)
        try:
            sp = spoken(p)
        except Exception:
            continue
        missing = [v for v in sp if not any(near(v, r) for r in reg)]
        if not nums:
            stat['empty'] += 1
        if not missing:
            stat['untouched'] += 1
            continue
        new = []
        for v in missing:
            tag = 'vo' if abs(v) > 2 else 'vo-guess'
            if tag == 'vo':
                stat['added_vo'] += 1
            else:
                stat['added_guess'] += 1
            new.append({'v': fmt(v), 'what': 'منطوق في الحلقة', 'src': tag, 'type': 'vo'})
        stat['filled'] += 1
        if apply:
            doc['numbers'] = list(nums) + new
            json.dump(doc, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    return stat


if __name__ == '__main__':
    apply = '--apply' in sys.argv
    force = '--force' in sys.argv
    root_i = sys.argv.index('--root') if '--root' in sys.argv else -1
    if root_i > 0:
        ROOT = os.path.abspath(sys.argv[root_i + 1])
    print(json.dumps(main(apply, force), ensure_ascii=False))
