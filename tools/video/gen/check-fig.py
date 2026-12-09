#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""check-fig.py — الحاكم على خانة `fig` في المشاهد، قبل أي راسم.

الفكرة: المشهد مابيشيلش داتا. بيشاور على أرقام موثّقة في `numbers[]` الحلقة
عبر `code`. الحاكم ده بيرفض أي إشارة مش سليمة، فالرسمة اللي تطلع منه تبقى
موثّقة بصفحتها من المصدر.

الشكل المسموح (خانة واحدة بس، ومفيش مفاتيح زيادة):
    fig: {"type": "table" | "curve" | "bars" | "diagram", "codes": ["141","142"]}

بيرفض:
  ١) `type` مش من الأربعة
  ٢) `codes` مش لستة، أو فيها أقل من رقمين، أو فيها تكرار أو قيمة مش نصية
  ٣) `code` مش موجود في `numbers[].code` بتاع نفس الحلقة
  ٤) رقم مشار إليه من غير `src` أو من غير `page`
  ٥) ولا رقم واحد من `codes` مذكور في نص المشهد نفسه (التثبيت) —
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
KEYS = {'type', 'codes', 'src', 'page'}   # src/page للـdiagram بس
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
        by_code = {}
        for n in numbers:
            c = n.get('code')
            if c is not None:
                by_code.setdefault(str(c), []).append(n)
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
            if t != 'diagram' and ({'src', 'page'} & set(fig)):
                errors.append('%s — src/page للـdiagram بس؛ %s بيتثبّت برقم' % (where, t))
            codes = fig.get('codes') or []
            if not isinstance(codes, list) or any(not isinstance(c, str) for c in codes):
                errors.append('%s — codes لازم تكون لستة نصوص' % where)
                continue
            if t == 'diagram':
                # الشكل معفى من التثبيت الرقمي، بس مش معفى من المصدر
                if not str(fig.get('src') or '').strip():
                    errors.append('%s — diagram من غير src (الوثيقة)' % where)
                if fig.get('page') in (None, ''):
                    errors.append('%s — diagram من غير page' % where)
            else:
                if len(codes) < 2:
                    errors.append('%s — fig فيها %d رقم، والحد الأدنى ٢' % (where, len(codes)))
            if len(set(codes)) != len(codes):
                errors.append('%s — codes فيها تكرار' % where)
            scene_text = [norm_text((sc.get('vo') or '') + '\n' + (sc.get('screen') or ''))]
            for c in codes:
                if c not in by_code:
                    errors.append('%s — code «%s» مش موجود في numbers[]' % (where, c))
                    continue
                for entry in by_code[c]:
                    if not str(entry.get('src') or '').strip():
                        errors.append('%s — code «%s» من غير src' % (where, c))
                    if entry.get('page') in (None, ''):
                        errors.append('%s — code «%s» من غير page' % (where, c))
            anchored = [c for c in codes if c in by_code and
                        any(mentioned(e.get('v'), scene_text) for e in by_code[c])]
            if t != 'diagram' and codes and not anchored:
                errors.append('%s — ولا code من (%s) مذكور في نص المشهد نفسه — مفيش تثبيت'
                              % (where, ' · '.join(codes)))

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
