#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""check-fig.py — الحاكم على خانة `fig` في المشاهد، قبل أي راسم.

الفكرة: المشهد مابيشيلش داتا. بيشاور على أرقام موثّقة في `numbers[]` الحلقة
عبر `code`. الحاكم ده بيرفض أي إشارة مش سليمة، فالرسمة اللي تطلع منه تبقى
موثّقة بصفحتها من المصدر.

الشكل المسموح (خانة واحدة بس، ومفيش مفاتيح زيادة):
    fig: {"type": "table" | "curve" | "bars" | "diagram", "ids": ["141","142"]}

بيرفض:
  ١) `type` مش من الأربعة
  ٢) `ids` مش لستة، أو فيها أقل من رقمين، أو فيها تكرار أو قيمة مش نصية
  ٣) `code` مش موجود في `numbers[].code` بتاع نفس الحلقة
  ٤) رقم مشار إليه من غير `src` أو من غير `page`
  ٥) ولا رقم واحد من `ids` مذكور في نص المشهد نفسه (التثبيت) —
     النوع `diagram` معفى من دي، ولازم بدالها `src` + `page` على مستوى المشهد
  ٦) أي مفتاح زيادة جوه `fig`

الاستخدام:
    python3 gen/check-fig.py [--json]
rc=0 سليم · rc=1 فيه مخالفة · rc=2 مفيش content/series في الشجرة
"""
import glob
import json
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..'))
TYPES = ('table', 'curve', 'bars', 'diagram')
# الباس ده جدول بس. bars/curve بيرسموا علاقة، والعلاقة قرار تحريري — مش حاجة
# تتولّد أوتوماتيك من أرقام الحلقة (جرّبناها: طلعت بتقارن ٣٠٪ بنسبة ٦٠٪ بحاجة
# تالتة مالهاش علاقة). القفل بيتفتح بإضافة النوع هنا بقرار.
OPEN_TYPES = ('table',)
KEYS = {'type', 'ids', 'labels', 'src', 'page'}   # src/page للـdiagram بس
ISO = re.compile('[\u2066\u2067\u2068\u2069\u200e\u200f]')
NUMWORDS = {
    'نص': 0.5, 'تلت': 1 / 3, 'ربع': 0.25,
}


def digits(s):
    """أرقام القيمة كسلسلة من غير عزل ولا أصفار زيادة في الآخر."""
    s = ISO.sub('', str(s)).strip().replace('\u066b', '.').replace('\u066c', '')
    s = s.replace('%', '').replace(',', '')
    m = re.search(r'-?\d+(?:\.\d+)?', s)
    if not m:
        return None
    v = m.group(0)
    if '.' in v:
        v = v.rstrip('0').rstrip('.')
    return v


# ---- المطبِّع: أرقام مكتوبة بالكلام → أرقام ----
# المحتوى بيتكلم بالأرقام العربية («مية وستين»)، والقاموس الرقمي في numbers[]
# مكتوب أرقام. المطبِّع بيحوّل الكلام لأرقام عشان التثبيت يشتغل.
_UNITS = {
    'واحد': 1, 'واحدة': 1, 'اتنين': 2, 'اثنين': 2, 'اتنتين': 2, 'تون': 2,
    'تلاتة': 3, 'ثلاثة': 3, 'تلات': 3, 'أربعة': 4, 'اربعة': 4, 'أربع': 4, 'اربع': 4,
    'خمسة': 5, 'خمس': 5, 'ستة': 6, 'ست': 6, 'سبعة': 7, 'سبع': 7,
    'تمانية': 8, 'ثمانية': 8, 'تمان': 8, 'ثمان': 8,
    'تسعة': 9, 'تسع': 9, 'عشرة': 10, 'عشر': 10,
}
_TENS = {
    'عشرين': 20, 'ثلاثين': 30, 'تلاتين': 30, 'أربعين': 40, 'اربعين': 40,
    'خمسين': 50, 'ستين': 60, 'سبعين': 70, 'تمانين': 80, 'ثمانين': 80, 'تسعين': 90,
}
_HUND = {'مية': 100, 'ميت': 100, 'ماية': 100, 'مائة': 100, 'ميتين': 200, 'ميتان': 200,
         'تلتمية': 300, 'تلتميت': 300, 'ربعمية': 400, 'خمسمية': 500, 'ستميت': 600,
         'سبعمية': 700, 'تمنميت': 800, 'تسعمية': 900}
_BIG = {'ألف': 1000, 'الف': 1000, 'آلاف': 1000, 'الاف': 1000,
        'مليون': 1000000, 'مليين': 1000000}
_FRAC = {'نص': 0.5, 'ربع': 0.25, 'تلت': 1 / 3}
_WORDS = {}
for _d in (_UNITS, _TENS, _HUND, _BIG):
    _WORDS.update(_d)


def arabic_numbers(text):
    """بيرجّع صيغ رقمية للأرقام المكتوبة بالكلام في النص."""
    out = []
    cur = 0.0
    frac = None
    ndig = 0
    started = False

    def flush():
        nonlocal cur, frac, ndig, started
        if not started:
            return
        v = cur + ((frac / (10 ** ndig)) if ndig else 0.0)
        out.append('%g' % v)
        out.append('%.1f' % v)
        if v != int(v):
            out.append('%.2f' % v)
        cur, frac, ndig, started = 0.0, None, 0, False

    for raw in re.split(r'[\s،,؛;:.()\[\]«»\"\'!؟?—–-]+', text):
        tok = raw.strip()
        if not tok:
            continue
        # «و» بتتلزق في أول الكلمة في العربي: «وستين» = و + ستين
        if len(tok) > 2 and tok.startswith('و') and (tok[1:] in _WORDS or tok[1:] in ('فاصلة',)):
            tok = tok[1:]
        if tok == 'فاصلة':
            frac = 0.0
            started = started or cur > 0
            continue
        if tok == 'و':
            continue
        if frac is not None and tok in _UNITS and _UNITS[tok] <= 9:
            frac = frac * 10 + _UNITS[tok]
            ndig += 1
            started = True
            continue
        if tok in _FRAC:
            cur += _FRAC[tok]
            started = True
            continue
        v = _WORDS.get(tok)
        if v is None:
            flush()
            continue
        started = True
        if v >= 1000:
            cur = (cur or 1) * v
        else:
            cur += v
    flush()
    return out


def norm_text(s):
    """نص عربي للمقارنة: من غير عزل، والأرقام الهندية تتحول ASCII."""
    s = ISO.sub('', str(s or ''))
    return s.translate({0x0660 + i: ord('0') + i for i in range(10)})


def mentioned(value, texts):
    """هل الرقم مذكور؟ بالمقارنة الرقمية أو بكوده."""
    d = digits(value)
    if not d:
        return False
    for t in texts:
        if d in t:
            return True
        # 160.0 → 160 · 90.0 → 90 · 0.40 → 0.4 و 0.40
        try:
            f = float(d)
            for form in {('%g' % f), ('%.1f' % f), ('%.2f' % f)}:
                if form in t:
                    return True
        except ValueError:
            pass
    return False


def main():
    eps = sorted(glob.glob(os.path.join(ROOT, 'content', 'series', '*', 'e*.json')))
    if not eps:
        print('check-fig: مفيش content/series في الشجرة دي — مفيش حاجة تتفحص', file=sys.stderr)
        return 2

    errors = []
    scenes_with_fig = 0
    types_seen = {}

    for path in eps:
        ser = os.path.basename(os.path.dirname(path))
        ep = os.path.basename(path)[1:-5]
        tag = '%s e%s' % (ser, ep)
        try:
            doc = json.load(open(path, encoding='utf-8'))
        except Exception as exc:
            errors.append('%s — JSON مش مقروء: %s' % (tag, exc))
            continue
        numbers = doc.get('numbers') or []
        by_id = {}
        for n in numbers:
            c = n.get('id')
            if c:
                by_id.setdefault(str(c), []).append(n)
        scenes = (doc.get('script') or {}).get('scenes') or []
        episode_text = [norm_text(doc.get('transcript') or '')]
        episode_text += [norm_text((s.get('vo') or '') + '\n' + (s.get('screen') or '')) for s in scenes]

        for sc in scenes:
            if 'fig' not in sc:
                continue
            scenes_with_fig += 1
            n = sc.get('n')
            where = '%s مشهد %s' % (tag, n)
            fig = sc.get('fig')
            if not isinstance(fig, dict):
                errors.append('%s — fig مش كائن' % where)
                continue
            extra = set(fig) - KEYS
            if extra:
                errors.append('%s — مفاتيح زيادة في fig: %s' % (where, ' · '.join(sorted(extra))))
            t = fig.get('type')
            if t not in TYPES:
                errors.append('%s — type «%s» مش من: %s' % (where, t, ' · '.join(TYPES)))
            else:
                types_seen[t] = types_seen.get(t, 0) + 1
                if t not in OPEN_TYPES:
                    errors.append('%s — النوع «%s» مقفول: الباس ده %s بس'
                                  % (where, t, ' · '.join(OPEN_TYPES)))
            if t != 'diagram' and ({'src', 'page'} & set(fig)):
                errors.append('%s — src/page للـdiagram بس؛ %s بيتثبّت برقم' % (where, t))
            ids = fig.get('ids') or []
            if not isinstance(ids, list) or any(not isinstance(c, str) for c in ids):
                errors.append('%s — ids لازم تكون لستة نصوص' % where)
                continue
            if t == 'diagram':
                # الشكل معفى من التثبيت الرقمي، بس مش معفى من المصدر
                if not str(fig.get('src') or '').strip():
                    errors.append('%s — diagram من غير src (الوثيقة)' % where)
                if fig.get('page') in (None, ''):
                    errors.append('%s — diagram من غير page' % where)
            else:
                if len(ids) < 2:
                    errors.append('%s — fig فيها %d رقم، والحد الأدنى ٢' % (where, len(ids)))
            if len(set(ids)) != len(ids):
                errors.append('%s — ids فيها تكرار' % where)
            raw_scene = (sc.get('vo') or '') + '\n' + (sc.get('screen') or '')
            scene_text = [norm_text(raw_scene) + ' ' + ' '.join(arabic_numbers(norm_text(raw_scene)))]
            for c in ids:
                if c not in by_id:
                    errors.append('%s — id «%s» مش موجود في numbers[]' % (where, c))
                    continue
                for entry in by_id[c]:
                    if not str(entry.get('src') or '').strip():
                        errors.append('%s — id «%s» من غير src' % (where, c))
                    if entry.get('page') in (None, ''):
                        errors.append('%s — id «%s» من غير page' % (where, c))
            labels = fig.get('labels')
            if labels is not None:
                if not isinstance(labels, dict):
                    errors.append('%s — labels لازم تكون كائن {id: نص}' % where)
                else:
                    for k, v in labels.items():
                        if k not in ids:
                            errors.append('%s — labels فيها «%s» مش من الـids' % (where, k))
                        if not str(v or '').strip():
                            errors.append('%s — labels فيها «%s» بنص فاضي' % (where, k))
            anchored = [c for c in ids if c in by_id and
                        any(mentioned(e.get('v'), scene_text) for e in by_id[c])]
            if t != 'diagram' and ids and not anchored:
                errors.append('%s — ولا id من (%s) مذكور في نص المشهد نفسه — مفيش تثبيت'
                              % (where, ' · '.join(ids)))

    print('check-fig: %d حلقة · %d مشهد فيه fig · الأنواع: %s'
          % (len(eps), scenes_with_fig,
             ' · '.join('%s %d' % kv for kv in sorted(types_seen.items())) or 'مفيش'))
    if errors:
        for e in errors[:200]:
            print('  ✗ ' + e)
        if len(errors) > 200:
            print('  … و%d مخالفة كمان' % (len(errors) - 200))
        print('FAIL — %d مخالفة في fig' % len(errors))
        return 1
    print('PASS — مفيش مخالفة في fig')
    return 0


if __name__ == '__main__':
    sys.exit(main())
