# -*- coding: utf-8 -*-
"""تدقيق أزواج «رقم-شرطة-رقم» في الاتجاهين، بثلاث شرطات، مع الفواصل العشرية والمدى السنوي واللواحق اللاتينية.

الاستخدام:
    python3 dash_audit.py <vol.html> <file.pdf> [<label>]

يخرج:
  * من المصدر (HTML النهائي بعد كل التحويلات): كل الأزواج، وكم منها داخل عزل LTR وكم خارج العزل،
    مقسّمة إلى مقدمة (فهرس/قوائم/ملحق التدقيق) ومتن الفصول.
  * من الصفحات المطبوعة: كل الأزواج بترتيبها البصري (يسار→يمين على السطر).
  * الاتجاه أ: كل زوج في المصدر غائب عن الصفحة (ومنه المقلوب).
  * الاتجاه ب: كل زوج على الصفحة غير موجود في المصدر.
"""
import re, sys, html as H
import pymupdf

DASH = "-\u2013\u2014"          # عادية، قصيرة، طويلة
NUM = r"\d+(?:[.,]\d+)?"
PAIR = re.compile(r"(?<![\w.,-])%s(?:\s*[%s]\s*%s)+(?:\s*[A-Za-z]{1,3})?(?![\w])" % (NUM, DASH, NUM))
ALLOWED = set("0123456789٠١٢٣٤٥٦٧٨٩" + "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ" + ".,-–— ")


def norm(s):
    return re.sub(r"\s+", "", s)


def source_pairs(path):
    """أزواج المصدر مع بيان هل هي داخل span عزل أم لا.

    يُبنى النص المسطّح مع قناع عزل لكل محرف، حتى لا تُقطع الأرقام عند حدود الوسوم.
    """
    raw = open(path, encoding="utf-8").read()
    m = re.search(r'<h1 class="chap"', raw)
    cut = m.start() if m else len(raw)
    chars, mask, region = [], [], []
    stack = []
    pos = 0
    for tok in re.split(r"(<[^>]*>)", raw):
        if tok.startswith("<"):
            low = tok.lower()
            if low.startswith("<span") and 'class="arith"' in low:
                stack.append("arith")
            elif low.startswith("<span"):
                stack.append("other")
            elif low.startswith("</span"):
                if stack:
                    stack.pop()
            elif low.startswith("<br") or low.startswith("</p") or low.startswith("</li") or low.startswith("</td") or low.startswith("</div"):
                chars.append("\n"); mask.append(False)
                region.append("front" if pos < cut else "body")
            pos += len(tok)
            continue
        text = H.unescape(tok)
        for c in text:
            if c == "\u2066":
                stack.append("lri")
            elif c == "\u2069":
                if stack and stack[-1] == "lri":
                    stack.pop()
            chars.append(c)
            mask.append(("arith" in stack) or ("lri" in stack))
            region.append("front" if pos < cut else "body")
        pos += len(tok)
    plain = "".join(chars)
    body_start = 0
    for k, r in enumerate(region):
        if r == "body":
            body_start = k
            break
    out = []
    for mm in PAIR.finditer(plain):
        i, j = mm.span()
        out.append((norm(mm.group(0)), all(mask[i:j]), region[i]))
    return out, plain, body_start


def page_pairs(pdf):
    doc = pymupdf.open(pdf)
    out = []           # (pair, page)
    for pno, page in enumerate(doc, 1):
        d = page.get_text("rawdict")
        for b in d["blocks"]:
            for ln in b.get("lines", []):
                chars = []
                for sp in ln["spans"]:
                    for ch in sp["chars"]:
                        chars.append((ch["bbox"][0], ch["bbox"][2], ch["c"]))
                chars.sort(key=lambda t: t[0])
                run = ""
                for x0, x1, c in chars:
                    if c in ALLOWED:
                        run += c
                    else:
                        if run:
                            for mm in PAIR.finditer(run):
                                out.append((norm(mm.group(0)), pno))
                            run = ""
                if run:
                    for mm in PAIR.finditer(run):
                        out.append((norm(mm.group(0)), pno))
    return out


def main():
    src, pdf = sys.argv[1], sys.argv[2]
    label = sys.argv[3] if len(sys.argv) > 3 else pdf
    S, plain, body_start = source_pairs(src)
    P = page_pairs(pdf)

    from collections import Counter
    cs, cp = Counter(p for p, _, _ in S), Counter(p for p, _ in P)

    iso = sum(1 for _, a, _ in S if a)
    non = sum(1 for _, a, _ in S if not a)
    front = sum(1 for _, _, r in S if r == "front")
    front_iso = sum(1 for _, a, r in S if r == "front" and a)
    body = sum(1 for _, _, r in S if r == "body")

    missing = cs - cp
    extra = cp - cs
    rev = 0
    rev_list = []
    for p in list(missing):
        r = p[::-1]
        if r in cp:
            rev += 1
            rev_list.append((p, r))

    print("== %s" % label)
    print("  المصدر: %d زوجاً — داخل عزل LTR: %d — خارج العزل: %d" % (len(S), iso, non))
    print("     مقدمة (فهرس/قوائم/ملحق): %d، منها معزول %d | متن الفصول: %d" % (front, front_iso, body))
    # ---------- تغطية: عدّ مستقل بنمط مبسّط على النص المسطّح ----------
    TOK = re.compile(r"^\d+(?:[.,]\d+)?(?:[-\u2013\u2014]\d+(?:[.,]\d+)?)+[A-Za-z]{0,3}$")
    crude_src = 0
    for tok in re.split(r"[\s\u00a0()\[\]{}<>«»،؛:!?\"']+", plain[body_start:]):
        if TOK.match(tok.strip(".,")):
            crude_src += 1
    import pymupdf as _pm
    page_text = "\n".join(pg.get_text() for pg in _pm.open(pdf))
    crude_pdf = len(re.findall(r"\d\s*[-\u2013\u2014]\s*\d", page_text))
    print("  تغطية (متن الفصول فقط): المصدر بنيوي %d / خام %d | الصفحات بنيوي %d / خام (كل الصفحات) %d"
          % (len(S), crude_src, len(P), crude_pdf))
    if (len(S) == 0 and crude_src) or (crude_src and len(S) * 2 < crude_src):
        print("  COVERAGE FAILED: المصدر بنيوي %d مقابل عدّ مستقل %d — الفاحص يرى أقل من نصف الموجود"
              % (len(S), crude_src))
        return 1
    print("  الصفحات: %d زوجاً مرئياً" % len(P))
    print("  اتجاه أ (مصدر → صفحة): غائب %d، منه مقلوب %d" % (sum(missing.values()), rev))
    if rev_list[:8]:
        print("     أمثلة المقلوب:", ", ".join("%s→%s" % (a, b) for a, b in rev_list[:8]))
    if missing:
        print("     أمثلة الغائب:", ", ".join(list(missing)[:8]))
    print("  اتجاه ب (صفحة → مصدر): زائد على الصفحة %d" % sum(extra.values()))
    if extra:
        print("     أمثلة الزائد:", ", ".join(list(extra)[:8]))
    # تفصيل الشرطات
    for name, ch in (("عادية", "-"), ("قصيرة", "\u2013"), ("طويلة", "\u2014")):
        n_s = sum(1 for p, _, _ in S if ch in p)
        n_p = sum(1 for p, _ in P if ch in p)
        print("     شرطة %s: مصدر %d، صفحة %d" % (name, n_s, n_p))
    dec = sum(1 for p, _, _ in S if re.search(r"\d[.,]\d", p))
    yr = sum(1 for p, _, _ in S if re.match(r"^(19|20)\d\d[-\u2013\u2014](19|20)\d\d$", p))
    suf = sum(1 for p, _, _ in S if re.search(r"[A-Za-z]$", p))
    print("     عشري %d، مدى سنوي %d، لاحقة لاتينية %d" % (dec, yr, suf))
    return 0


if __name__ == "__main__":
    sys.exit(main())
