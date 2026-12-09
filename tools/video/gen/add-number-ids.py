#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""add-number-ids.py — معرّف ثابت لكل رقم في numbers[].

`code` مش معرّف فريد: هو كود المصدر/الكروب وبيتكرر على كل أرقام نفس الصفحة
(٣٩٦ من ٣٩٩ حلقة فيها تكرار). الراسم لازم يعرف «الرقم ده» بالتحديد، مش «أرقام
الصفحة دي»، فكل عنصر بياخد `id` ثابت مبني على `code` + ترتيبه جوّه نفس الـcode:

    {"code": "141", "v": "160.0", "id": "141-3", ...}

المعرّف بيتحسب مرة واحدة ويفضل ثابت: إضافة رقم جديد بتاخد الرقم اللي بعده،
فمفيش معرّف قديم بيتغيّر.

الاستخدام:
    python3 tools/video/gen/add-number-ids.py            # يكتب
    python3 tools/video/gen/add-number-ids.py --dry-run  # يقول بس
    python3 tools/video/gen/add-number-ids.py --check    # rc=1 لو فيه رقم من غير id
                                                        #     وفيه مشهد fig بيشاور عليه

الـ`--check` بيشدّ بس لما الـ`id` تفرق فعلاً: طول ما مفيش ولا مشهد فيه `fig`،
نقص المعرّف بيتطبع تحذير وrc=0 — البوابة ما تقفلش الخط على حاجة لسه مش
مستخدمة. أول ما أول `fig` يدخل المحتوى، نفس النقص يبقى FAIL.
"""
import glob
import json
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..'))


def episode_files():
    return sorted(glob.glob(os.path.join(ROOT, 'content', 'series', '*', 'e*.json')))


def assign(doc):
    """بيرجّع (عدد المضاف، عدد اللي كان موجود)."""
    nums = doc.get('numbers') or []
    used = {str(n.get('id')) for n in nums if n.get('id')}
    per_code = {}
    added = 0
    for n in nums:
        if n.get('id'):
            per_code[str(n.get('code'))] = per_code.get(str(n.get('code')), 0) + 1
            continue
        code = str(n.get('code') or 'n')
        k = per_code.get(code, 0)
        while True:
            k += 1
            cand = '%s-%d' % (code, k)
            if cand not in used:
                break
        n['id'] = cand
        used.add(cand)
        per_code[code] = k
        added += 1
    return added, len(nums) - added


def main():
    mode = 'write'
    if '--dry-run' in sys.argv:
        mode = 'dry'
    if '--check' in sys.argv:
        mode = 'check'
    files = episode_files()
    if not files:
        print('add-number-ids: مفيش content/series في الشجرة دي', file=sys.stderr)
        return 2
    total_added = total_had = missing = fig_scenes = 0
    touched = 0
    for p in files:
        raw = open(p, encoding='utf-8').read()
        doc = json.loads(raw)
        nums = doc.get('numbers') or []
        if mode == 'check':
            missing += sum(1 for n in nums if not n.get('id'))
            fig_scenes += sum(1 for sc in ((doc.get('script') or {}).get('scenes') or [])
                              if 'fig' in sc)
            continue
        added, had = assign(doc)
        total_added += added
        total_had += had
        if added:
            touched += 1
            if mode == 'write':
                open(p, 'w', encoding='utf-8').write(json.dumps(doc, ensure_ascii=False, indent=1))
    if mode == 'check':
        print('add-number-ids: %d حلقة · %d رقم من غير id · %d مشهد فيه fig'
              % (len(files), missing, fig_scenes))
        if not missing:
            print('PASS — كل رقم له id')
            return 0
        if not fig_scenes:
            print('⚠ تحذير — فيه %d رقم من غير id، بس مفيش ولا مشهد fig في المحتوى،' % missing)
            print('  فمفيش حاجة بتشاور على id لسه. أول ما أول fig يتكتب، الأمر ده يرجع FAIL.')
            return 0
        print('FAIL — فيه %d رقم من غير معرّف، وفيه %d مشهد fig بيشاور على id'
              % (missing, fig_scenes))
        return 1
    print('add-number-ids: %d حلقة · أضفت %d معرّف · %d كان عندهم معرّف · %d حلقة اتغيّرت'
          % (len(files), total_added, total_had, touched))
    return 0


if __name__ == '__main__':
    sys.exit(main())
