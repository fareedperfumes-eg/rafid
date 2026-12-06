# -*- coding: utf-8 -*-
"""فحص علامتي + و − داخل التعابير المعزولة.

لكل تعبير معزول (span.arith) فيه + أو −، نأخذ نصه من HTML ونبحث عنه حرفيًّا
في طبقة نص الـPDF. وجوده بالترتيب نفسه = سليم. غيابه = إما انقسم بسطر أو انعكس.
ونعدّ كذلك أي + أو − ظاهر في نثر عربي غير معزول (خطر فئة).

الاستخدام: python3 plusmin_check.py vol.html file.pdf
"""

import re
import sys
import unicodedata
import html as _html

import pymupdf

SPAN = re.compile(r'<span class="arith"[^>]*>(.*?)</span>', re.S)
TAG = re.compile(r"<[^>]+>")


def norm(s):
    s = TAG.sub("", s)
    for _ in range(3):
        s2 = _html.unescape(s)
        if s2 == s:
            break
        s = s2
    s = unicodedata.normalize("NFC", s)
    return re.sub(r"\s+", "", s)


def main(html_path, pdf_path):
    html = open(html_path, encoding="utf-8").read()
    html = re.sub(r"<style.*?</style>", " ", html, flags=re.S)
    html = re.sub(r"<script.*?</script>", " ", html, flags=re.S)
    doc = pymupdf.open(pdf_path)
    pages = [norm(p.get_text()) for p in doc]
    alltext = "".join(pages)

    spans = [norm(m.group(1)) for m in SPAN.finditer(html)]
    ARITH = re.compile(r"[0-9]\s*[+\u2212]\s*[0-9]|[0-9]\s*[+\u2212]|[+\u2212]\s*[0-9]")
    expr = [s for s in spans if ARITH.search(s)]
    ok = bad = 0
    bads = []
    for s in expr:
        if s in alltext:
            ok += 1
        else:
            bad += 1
            bads.append(s[:48])

    # نثر عربي فيه + أو − خارج أي تعبير معزول
    body = re.sub(r'<span class="arith"[^>]*>.*?</span>', " ", html, flags=re.S)
    body = TAG.sub(" ", body)
    loose = [m.group(0) for m in re.finditer(r"[^<>]{0,14}(?:[0-9]\s*[\u2212+]\s*[0-9]|[0-9]\s*[\u2212+]|[\u2212+]\s*[0-9])[^<>]{0,14}", body)]

    # ---------- تغطية: عدّ مستقل بالحروف داخل سبان العزل ----------
    raw_signs = 0
    for chunk in html.split('<span class="arith"')[1:]:
        seg = chunk.split('</span>')[0]
        raw_signs += seg.count('\u2212') + seg.count('+')
    parsed_signs = sum(s.count('\u2212') + s.count('+') for s in spans)
    print("تغطية: سبان معزول في المصدر %d | حلَّله الفاحص %d | حروف +/− خام %d | محلَّلة %d"
          % (html.count('<span class="arith"'), len(spans), raw_signs, parsed_signs))
    if len(spans) != html.count('<span class="arith"') or raw_signs != parsed_signs:
        print("COVERAGE FAILED: عدّ السبان أو الحروف لا يتفق بين المصدر والمحلِّل")
        return 1
    print("تعابير معزولة فيها + أو − أو شرطة: %d" % len(expr))
    print("  موجودة في طبقة النص بالترتيب: %d" % ok)
    print("  غير موجودة (انقسام سطر أو انعكاس): %d" % bad)
    for b in bads[:8]:
        print("    - %s" % b)
    print("إشارات + أو − في نثر عربي خارج العزل: %d" % len(loose))
    for x in loose[:8]:
        print("    · %s" % x.strip()[:60])
    return 0 if bad == 0 else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1], sys.argv[2]))
