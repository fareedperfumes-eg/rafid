# -*- coding: utf-8 -*-
"""بوابة التسليم: لا يُسلَّم ملف إلا إذا أثبت أنه أحدث من مصدره ومطابق لبصمته.

الاستخدام: python3 deliver_check.py /path/file.pdf /path/to/source_dir
الخروج: 0 إذا الملف صالح للتسليم، 1 إذا كان قديمًا أو ناقص البيان أو تغيّر بعد بنائه.
"""

import hashlib
import json
import os
import sys
import time


def newest_source(src_dir):
    best = (0.0, "")
    for f in os.listdir(src_dir):
        if not (f.endswith(".py") or f.endswith(".html")):
            continue
        p = os.path.join(src_dir, f)
        m = os.path.getmtime(p)
        if m > best[0]:
            best = (m, f)
    return best


def main(pdf, src_dir):
    if not os.path.exists(pdf):
        print("رفض: الملف غير موجود: %s" % pdf)
        return 1
    man_path = pdf + ".build.json"
    if not os.path.exists(man_path):
        print("رفض: لا يوجد بيان بناء بجوار الملف (%s). لا يمكن إثبات أنه ناتج بناء." % man_path)
        return 1
    man = json.load(open(man_path, encoding="utf-8"))
    h = hashlib.sha256(open(pdf, "rb").read()).hexdigest()
    if h != man.get("sha256"):
        print("رفض: بصمة الملف لا تطابق بيان البناء — الملف تغيّر بعد بنائه.")
        print("  بصمة الملف الآن: %s" % h[:16])
        print("  بصمة البيان    : %s" % str(man.get("sha256"))[:16])
        return 1
    pm = os.path.getmtime(pdf)
    sm, sf = newest_source(src_dir)
    if pm < sm:
        print("رفض: الملف أقدم من مصدره.")
        print("  بُني الملف     : %s" % time.strftime("%Y-%m-%d %H:%M:%S", time.localtime(pm)))
        print("  أحدث مصدر      : %s (%s)" % (time.strftime("%Y-%m-%d %H:%M:%S", time.localtime(sm)), sf))
        return 1
    print("صالح للتسليم: %s" % pdf)
    print("  بُني في        : %s" % man.get("built_at"))
    print("  أحدث مصدر      : %s" % man.get("source_newest"))
    print("  الصفحات        : %s | الروابط: %s | محارف بلا خريطة: %s"
          % (man.get("pages"), man.get("links"), man.get("unmapped")))
    print("  بصمة sha256    : %s" % h[:16])
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1], sys.argv[2]))
