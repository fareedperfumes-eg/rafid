# -*- coding: utf-8 -*-
"""فحص مطابقة العلامات المرجعية للصفحات.

لماذا لا تُطابق بالكلمات كما كان الفاحص القديم:
  * خط العربية يفكّ رابطة لام-ألف، فتُستخرج «الغلاف» «الغالف»، وأي مطابقة بالكلمة تفشل.
  * الشدّة تُستخرج بمسافة داخل الكلمة («المج ّم ع»)، فتفسد المطابقة أيضاً.
  * الفاحص القديم كان يأخذ آخر كلمة في العنوان ويبحث عنها من أول الوثيقة، فيجدها في الغلاف.

الطريقة هنا:
  * كل مطابقة تتم على النص بعد حذف التشكيل والمسافات كلها، فلا يهمّ موضع الشدّة ولا قطع السطر.
  * الفصل يُتحقق بشارته CH-n مع علامة «أهداف الفصل» التي لا تظهر إلا في أول صفحة من الفصل،
    فلو نُقلت العلامة إلى صفحة داخل الفصل (فيها CH-n في علامات الأقسام) لا تمرّ.
  * الملاحق تُتحقق بعنوانها بعد حذف «ملحق X:».
"""
import re, sys
import pymupdf

DIAC = re.compile(r"[\u0617-\u061A\u064B-\u0652\u0670\u06D6-\u06ED\u0640]")


def squash(s):
    s = DIAC.sub("", s)
    s = re.sub(r"[أإآٱ]", "ا", s)
    s = s.replace("ى", "ي").replace("ة", "ه")
    s = re.sub(r"[\u200b-\u200f\u061c\ufeff]", "", s)
    return re.sub(r"\s+", "", s)


def chap_no(title):
    m = re.match(r"^الفصل\s*(\d+)", title)
    return m.group(1) if m else None


def key_of(title):
    t = re.sub(r"^ملحق\s*\S+\s*[:：]?\s*", "", title)
    t = re.sub(r"^الفصل\s*\d+\s*[:：]?\s*", "", t)
    t = re.sub(r"^\d+(\.\d+)*\s*", "", t)
    return squash(t)[:24]


def check(path, verbose=True, allow=1):
    d = pymupdf.open(path)
    n = d.page_count
    texts = [squash(p.get_text()) for p in d]
    bad, checked = [], 0
    for lvl, title, tp in d.get_toc():
        if lvl != 1 or squash(title) in ("الغلاف", "الفهرس"):
            continue
        cn = chap_no(title)
        if cn:
            need = [squash("CH%s" % cn), squash("أهداف الفصل")]
        else:
            k = key_of(title)
            if len(k) < 6:
                continue
            need = [k]
        checked += 1
        hit = None
        for off in range(0, allow + 1):
            for cand in (tp - off, tp + off):
                if 1 <= cand <= n and all(w in texts[cand - 1] for w in need):
                    hit = cand
                    break
            if hit:
                break
        if hit is None:
            elsewhere = [i + 1 for i in range(n) if all(w in texts[i] for w in need)]
            bad.append((title[:40], tp, elsewhere[:3]))
    if verbose:
        # تغطية: عدد مدخلات هيكل الملف (bookmarks) عدّ مستقل عن مسار الفحص
        try:
            import pymupdf as _pm
            total_marks = len(_pm.open(path).get_toc())
        except Exception:
            total_marks = -1
        print("  تغطية الفهرس: مدخلات في الهيكل %d | فُحص منها %d | مخالف %d %s"
              % (total_marks, checked, len(bad), bad[:6]))
        if total_marks < 0:
            print("  COVERAGE FAILED: تعذّر قراءة هيكل الملف — لا يمكن مقارنة العدد")
            bad = bad + [("COVERAGE-UNREADABLE", 0, [])]
        if checked == 0 and total_marks > 0:
            print("  COVERAGE FAILED: الفاحص لم يفحص أي مدخل والهيكل فيه %d" % total_marks)
            bad = bad + [("COVERAGE", 0, [])]
    return bad, checked


if __name__ == "__main__":
    rc = 0
    for p in sys.argv[1:]:
        print("===", p)
        bad, _ = check(p)
        rc = rc or (1 if bad else 0)
    sys.exit(rc)
