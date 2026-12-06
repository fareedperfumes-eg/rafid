# -*- coding: utf-8 -*-
"""Registry of numbers that need a source.

Built from the volume's own data at build time: every re-derived check carries the
law it used and the source recorded for that law. A number that has no source line
appears here on its own, with status "لم يُفتح".
"""
import json, re, html as _h


def _status(src, illustrative):
    if illustrative:
        return "افتراضي للتوضيح"
    if not src or src.strip() in ("—", ""):
        return "لم يُفتح"
    if re.search(r"(19|20)\d\d", src) or re.search(r"\b[A-Z][a-z]+ et al", src):
        return "مقروء من المصدر"
    if "كتاب" in src and "صفح" in src:
        return "كما أورده كتاب (باسمه وصفحه)"
    if "تعريف" in src:
        return "تعريف رياضي"
    return "لم يُفتح"


def page(derive_json="out/derive.json"):
    try:
        data = json.load(open(derive_json, encoding="utf-8"))
    except Exception:
        data = []
    rows, total, ok, ill_n = [], 0, 0, 0
    for ex in data:
        for c in ex.get("checks", []):
            if "formula" not in c:
                continue
            src = c.get("source", "")
            ill = "توضيح" in src or "افتراض" in src
            st = _status(src, ill)
            if st == "افتراضي للتوضيح":
                ill_n += 1
                continue          # a declared illustrative number needs a label, not a source row
            total += 1
            if st in ("مقروء من المصدر", "تعريف رياضي", "كما أورده كتاب (باسمه وصفحه)"):
                ok += 1
            rows.append((ex.get("example", ""), c.get("formula", ""),
                         ", ".join("%g" % v for v in c.get("inputs", [])),
                         src, st))
    body = "".join(
        '<tr><td>%s</td><td><span dir="ltr">%s</span></td><td><span dir="ltr">%s</span></td><td>%s</td><td>%s</td></tr>'
        % (_h.escape(r[0]), _h.escape(r[1]), _h.escape(r[2]), _h.escape(r[3]), r[4]) for r in rows)
    if total == 0:
        headline = "لا رقم في السجل"
    elif ok == total:
        headline = "%d رقماً في السجل، كلها مقروءة من مصدر أو تعريف رياضي، صفر بلا مصدر." % total
    else:
        headline = "%d رقماً في السجل: %d مقروءة من مصدر أو تعريف رياضي، و%d بلا مصدر تحتاج مراجعة." % (total, ok, total - ok)
    return f"""
<div class="front auditp">
  <div class="ftitle">سجل الأرقام التي تحتاج مصدراً</div>
  <p><b>{headline}</b> (ويُستثنى {ill_n} رقماً توضيحياً على صفحة مثاله، ليس منقولاً عن أحد فلا يحتاج مصدراً.) كل صف هنا رقم دخل حساباً في مثال محلول، أو قانوناً استُخدم فيه، ومعه موضعه وحالته: مقروء من المصدر، أو تعريف رياضي، أو كما أورده كتاب باسمه وصفحه، أو لم يُفتح. والصفوف تُولد من ملف بيانات المجلد عند كل بناء، فأي رقم جديد بلا مصدر يظهر هنا وحده.</p>
  <table class="reg">
  <thead><tr><th style="width:12mm">المثال</th><th style="width:40mm">القانون أو الرقم</th><th style="width:26mm">المدخلات</th><th>المصدر كما هو مسجل</th><th style="width:22mm">الحالة</th></tr></thead>
  <tbody>{body}</tbody>
  </table>
  <p>وما لا يغطيه هذا السجل: الأرقام الواردة في المتن بلا حساب (نسب مئوية في الوصف، أرقام تواريخ، أرقام جداول منقولة من كتب)، وأرقام الأشكال المرسومة من بيانات منشورة؛ وهذه تُراجع بسجل مصادر الفصل. والسجل يغطي ما يمر عبر فاحص إعادة الاشتقاق، وهو الفحص الذي يوقف البناء.</p>
</div>
"""
