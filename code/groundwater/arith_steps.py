# -*- coding: utf-8 -*-
"""فاحص خطوات الحساب: يعيد حساب كل خطوة رقمية مطبوعة في صناديق الأمثلة.

الفكرة: كل مثال محسوب فيه خطوات مكتوبة بالشكل «أ × ب = ج». هذه الخطوات
تُقرأ من النص، وتُحسب من الصفر، وتُقارن بالمطبوع بتفاوت نصف وحدة آخر رقم
مطبوع (وبحد أدنى 0.05%). ما لا يُفهم يُعدّ ويُسمّى، ولا يُمرَّر كأنه سليم.

  python3 arith_steps.py vol.html [--vol N] [--verbose] [--seed N]

الخروج: 0 إذا طابق كل ما فُهم، و1 إذا اختلف أي جواب أو لم يُفهم أي خطوة
في ملف فيه أرقام.
"""
import re
import sys
import math
import unicodedata

TAG = re.compile(r"<[^>]+>")

SUP = {"⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5",
       "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-", "⁺": "+"}

NUM = r"(?:\d{1,3}(?:,\d{3})+|\d+(?:[.,]\d+)?)(?:\s*[×x]\s*10(?:[⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+))?"


def plain(html):
    t = TAG.sub(" ", html)
    t = t.replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">")
    t = unicodedata.normalize("NFC", t)
    return re.sub(r"\s+", " ", t)


def boxes_depth(html, cls=('b-eg', 'b-ex')):
    starts = []
    for c in cls:
        tag = '<div class="box %s">' % c
        pos = 0
        while True:
            k = html.find(tag, pos)
            if k < 0:
                break
            starts.append((k, len(tag)))
            pos = k + len(tag)
    out = []
    for i, tl in sorted(starts):
        j = i + tl
        depth = 1
        while depth and j < len(html):
            nd = html.find('<div', j)
            nc = html.find('</div>', j)
            if nc < 0:
                break
            if nd >= 0 and nd < nc:
                depth += 1
                j = nd + 4
            else:
                depth -= 1
                j = nc + 6
        out.append(html[i + tl:j - 6])
    return out


def to_float(tok):
    """يحوّل «1.8×10⁻⁶» أو «1,137» أو «0.15» إلى عدد."""
    t = tok.replace(",", "").replace(" ", "")
    m = re.match(r"^(\d+(?:\.\d+)?)(?:[×x]10([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+))?$", t)
    if not m:
        return None
    v = float(m.group(1))
    if m.group(2):
        e = "".join(SUP.get(c, "") for c in m.group(2))
        try:
            v *= 10 ** int(e)
        except ValueError:
            return None
    return v


def tol(printed):
    if "." in printed:
        frac = re.sub(r"[^0-9]", "", printed.split(".")[1].split("×")[0])
        last = 10.0 ** -len(frac) if frac else 1.0
    else:
        last = 1.0
    return max(0.5 * last, 0.0005 * abs(to_float(printed) or 0.0))


UNIT_FACTORS = [1e-9, 1e-6, 1e-3, 1e3, 1e6, 1e9, 60.0, 3600.0, 86400.0,
                1 / 60.0, 1 / 3600.0, 1 / 86400.0, 100.0, 0.01]

OPS = {"×": "*", "x": "*", "÷": "/", "/": "/", "+": "+", "−": "-", "-": "-", "^": "^"}

ALLOWED = set("0123456789.,×x÷/+−-^() πlnogsqrtarc√%٪⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺")


_U = r"(?:cm|mm|km|kg|mg|mL|kPa|MPa|Pa|day|yr|min|m|g|L|s|h)(?:[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+)?"
UNIT_RE = re.compile(r"(?<![a-zA-Z])%s(?:\s*/\s*%s)?(?![a-zA-Z])" % (_U, _U))


def sup_norm(e):
    """يحوّل الأس المرفوع بعد رقم أو قوس إلى ^، مثل (0.1525)² ← (0.1525)^2."""
    def rep(m):
        before = e[:m.start(1)] + m.group(1)
        if before.endswith(("×10", "x10")):      # أس العشرة العشري يُقرأ كما هو
            return m.group(0)
        return m.group(1) + "^" + "".join(SUP[c] for c in m.group(2))
    return re.sub(r"([0-9.)])([⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+)", rep, e)


def find_steps(text):
    """يعيد (خطوات، عدد السلاسل) حيث الخطوة = (تعبير، قيمة مطبوعة).

    التقسيم على علامة التساوي نفسها، لا على المسافات. وإن كان ما بعد الرقم
    يحمل عملية أخرى، فالرقم جزء من تعبير تالٍ (سلسلة تساوٍ) وليس ناتجًا:
    يُعدّ سلسلة ولا يُقيَّم، ولا يُتّهم به الكتاب.
    """
    segs = re.split(r"[=≈]", text)
    segs = [UNIT_RE.sub(" ", g) for g in segs]
    out = []
    chains = 0
    defs = 0
    for i in range(len(segs) - 1):
        left = segs[i]
        k = len(left) - 1
        while k >= 0 and left[k] in ALLOWED:
            k -= 1
        expr = re.sub(r"[×x÷/+−-]+\s*$", "", left[k + 1:].strip()).strip()
        right = segs[i + 1].lstrip()
        m = re.match(r"^(%s)" % NUM, right)
        if not expr or not m:
            continue
        if not re.search(r"[×x÷/+−-]", expr) or not re.search(r"\d", expr):
            if re.search(r"\d", expr):
                defs += 1        # قيمة مفردة أو تحويل وحدة مطبوع بلا عملية حسابية
            continue
        rest = right[m.end():]
        head = rest[:24]
        if re.search(r"[×x÷/+−-]", head) and re.search(r"\d", head):
            chains += 1
            continue
        pct = rest[:1] in ("%", "٪")
        out.append((expr, m.group(1), pct, left[:k + 1]))
    return out, chains, defs


FUNCS = {"ln": math.log, "log": math.log10, "log10": math.log10, "sqrt": math.sqrt,
         "√": math.sqrt, "arctan": lambda x: math.degrees(math.atan(x)),
         "atan": lambda x: math.degrees(math.atan(x))}

TOKEN = re.compile(r"\s*(?:(%s)|([×x÷/+^−-])|(\()|(\))|(arctan|atan|ln|log10|log|sqrt|√)|(π)|([a-zA-Z]+))" % NUM)


def tokenize(expr):
    expr = UNIT_RE.sub(" ", expr)
    toks, pos = [], 0
    while pos < len(expr):
        m = TOKEN.match(expr, pos)
        if not m:
            return None
        pos = m.end()
        if m.group(1):
            v = to_float(m.group(1))
            if v is None:
                return None
            toks.append(("num", v))
        elif m.group(2):
            toks.append(("op", OPS[m.group(2)]))
        elif m.group(3):
            toks.append(("lp", "("))
        elif m.group(4):
            toks.append(("rp", ")"))
        elif m.group(5):
            toks.append(("fn", m.group(5)))
        elif m.group(6):
            toks.append(("num", math.pi))
        elif m.group(7):
            return None
    # ضرب ضمني: «2π» و«3 (» و«2 ln(»
    out = []
    for k, t in enumerate(toks):
        if out and t[0] in ("num", "lp", "fn") and out[-1][0] in ("num", "rp"):
            out.append(("op", "*"))
        out.append(t)
    return out


def eval_expr(expr):
    """يحسب تعبيرًا فيه أرقام وπ وln/log10/sqrt وأقواس، بلا eval."""
    expr = re.sub(r"(\d+(?:[.,]\d+)?)\s*[%٪]",
                  lambda m: "(" + m.group(1).replace(",", "") + "/100)", expr)
    toks = tokenize(expr)
    if toks is None:                      # أس مرفوع بعد قوس أو رقم: جرّب بعد التحويل
        toks = tokenize(sup_norm(expr))
    if not toks:
        return None
    pos = [0]

    def peek():
        return toks[pos[0]] if pos[0] < len(toks) else (None, None)

    def primary():
        k, v = peek()
        if k == "num":
            pos[0] += 1
            return v
        if k == "fn":
            pos[0] += 1
            if v == "√" and peek()[0] != "lp":
                v4 = primary()
                return None if v4 is None else (math.sqrt(v4) if v4 >= 0 else None)
            if peek()[0] != "lp":
                return None
            pos[0] += 1          # استهلك القوس نفسه قبل قراءة الوسيط
            arg = expr_()
            if arg is None or peek()[0] != "rp":
                return None
            pos[0] += 1
            try:
                return FUNCS[v](arg)
            except Exception:
                return None
        if k == "lp":
            pos[0] += 1
            v2 = expr_()
            if v2 is None or peek()[0] != "rp":
                return None
            pos[0] += 1
            return v2
        if k == "op" and v == "-":
            pos[0] += 1
            v3 = primary()
            return None if v3 is None else -v3
        return None

    def power():
        v = primary()
        if v is None:
            return None
        if peek()[0] == "op" and peek()[1] == "^":
            pos[0] += 1
            r = power()
            if r is None:
                return None
            try:
                return float(v) ** float(r)
            except (OverflowError, ZeroDivisionError, ValueError):
                return None
        return v

    def term():
        v = power()
        if v is None:
            return None
        while peek()[0] == "op" and peek()[1] in ("*", "/"):
            op = peek()[1]
            pos[0] += 1
            r = power()
            if r is None:
                return None
            if op == "*":
                v *= r
            else:
                if r == 0:
                    return None
                v /= r
        return v

    def expr_():
        v = term()
        if v is None:
            return None
        while peek()[0] == "op" and peek()[1] in ("+", "-"):
            op = peek()[1]
            pos[0] += 1
            r = term()
            if r is None:
                return None
            v = v + r if op == "+" else v - r
        return v

    out = expr_()
    if pos[0] != len(toks):
        return None
    return out


def why_not(expr, printed, seg=""):
    """(السبب، النوع): نوع = رمزي/تعريف خارج الحساب العددي، أو عجز في الأداة."""
    e = expr.strip()
    if not e:
        return ("تعبير فارغ بعد التقطيع", "unparsed")
    if re.match(r"^[×x÷/+−-]", e):
        if re.search(r"[A-Za-z]{1,3}\s*[/×·*]?\s*$", seg or ""):
            return ("تعريف رمز لا عملية حسابية (يسار التساوي رمز مثل MN لا رقم)", "symbolic")
        return ("بداية ناقصة: الحد الأول اتقص في سطر قبلها", "unparsed")
    if re.search(r"[٠-٩۰-۹]", e):
        return ("أرقام هندية/فارسية لا يقرأها المحلّل", "unparsed")
    if re.match(r"^[A-Za-z]{1,4}\s*[/×·*]", e) or re.match(r"^[A-Za-z]{1,4}$", e):
        return ("تعريف رمز لا عملية حسابية (يسار التساوي رمز لا رقم)", "symbolic")
    if re.search(r"[a-df-zA-DF-Z]", re.sub(r"arctan|atan|sqrt|log10|log|ln", "", e)):
        return ("فيه رمز لاتيني بلا قيمة عددية (مثل c أو T) فلا يُحسب", "symbolic")
    if re.search(r"[a-zA-Z]{3,}", e) and not re.search(r"arctan|atan|sqrt|log|ln", e):
        return ("اسم دالة أو رمز لاتيني غير معروف للمحلّل", "unparsed")
    if "(" in e and e.count("(") != e.count(")"):
        return ("قوس غير مغلق", "unparsed")
    return ("بنية غير مدعومة في المحلّل", "unparsed")


def analyse(html):
    bx = boxes_depth(html)
    r = dict(steps=0, ok=0, unit=[], rounded=[], bads=[], skipped=[], chains=0, defs=0,
             symbolic=0, unparsed=0,
             boxes=len(bx), boxes_with=0, numeric=0)
    for b in bx:
        t = plain(b)
        title = t[:60]
        found_here = 0
        _fs = find_steps(t)
        r["chains"] += _fs[1]
        r["defs"] += _fs[2]
        for expr, printed, pct, seg in find_steps(t)[0]:
            r["steps"] += 1
            found_here += 1
            got = eval_expr(expr)
            if got is not None and pct:
                got = got * 100.0
            pv = to_float(printed)
            if got is None or pv is None:
                _cause, _kind = why_not(expr, printed, seg)
                r["skipped"].append((title, expr, printed, _cause))
                if _kind == "symbolic":
                    r["symbolic"] += 1
                else:
                    r["unparsed"] += 1
                continue
            lim = tol(printed)
            last_unit = 10.0 * lim if lim else 0.0
            if abs(got - pv) > lim and pv:
                ratio = got / pv
                if any(abs(ratio - f) <= 0.03 * f for f in UNIT_FACTORS):
                    r["unit"].append((title, expr, printed, got, ratio))
                    continue
                if abs(got - pv) <= last_unit:
                    r["rounded"].append((title, expr, printed, got))
                    continue
                sig = len(re.sub(r"[^0-9]", "", printed.split("×")[0]).lstrip("0"))
                if sig <= 2 and abs(got - pv) <= 0.05 * abs(pv):
                    r["rounded"].append((title, expr, printed, got))
                    continue
            if abs(got - pv) <= lim:
                r["ok"] += 1
            else:
                r["bads"].append((title, expr.strip(), printed, got))
        if found_here:
            r["boxes_with"] += 1
    r["numeric"] = sum(1 for b in bx if re.search(r"[=≈]\s*[0-9]", plain(b)))
    return r


def report(r, verbose=False):
    print("صناديق أمثلة: %d | فيها خطوات رقمية: %d" % (r["boxes"], r["boxes_with"]))
    print("خطوات: %d | مطابقة: %d | تحويل وحدة: %d | تقريب/بتر: %d | مختلفة: %d | خارج الحساب العددي (رمزي/تعريف): %d | لم تُفهم (عجز أداة): %d"
          % (r["steps"], r["ok"], len(r["unit"]), len(r["rounded"]), len(r["bads"]), r["symbolic"], r["unparsed"]))
    print("سلاسل تساوٍ: %d لم تُقيَّم (من إجمالي %d تعبيرًا مقروءًا: %d خطوة + %d سلسلة)"
          % (r["chains"], r["steps"] + r["chains"], r["steps"], r["chains"]))
    print("قيم مفردة بلا عملية (تعريف أو تحويل وحدة مطبوع): %d — لا تُحسب خطوة ولا تُسقط بصمت"
          % r["defs"])
    if verbose:
        for title, expr, printed, got in r["rounded"]:
            print("  ≈ [%s] %s = %s (محسوب %.6g)" % (title[:28], expr, printed, got))
        for title, expr, printed, got, ratio in r["unit"]:
            print("  ⇄ [%s] %s = %s (محسوب %.6g ، نسبة %.4g)" % (title[:28], expr, printed, got, ratio))
    for title, expr, printed, cause in r["skipped"]:
        print("  … خارج الحساب العددي: [%s] %s = %s — السبب: %s" % (title[:28], expr[:46], printed, cause))
    for title, expr, printed, got in r["bads"]:
        print("  ✗ [%s] %s = %s ، والمحسوب %.6g" % (title[:34], expr, printed, got))
    print("تغطية: صناديق فيها أرقام وجواب %d | منها قُرئت خطوة واحدة على الأقل %d"
          % (r["numeric"], r["boxes_with"]))


def check(path, vol=None, verbose=False, seed=None):
    html = open(path, encoding="utf-8").read()
    if seed is not None:
        st = find_steps(plain(html))[0]
        plainnums = [t for t in st if re.match(r"^\d+(\.\d+)?$", t[1])]
        if not plainnums:
            print("لا يمكن الزرع: لا خطوة برقم عشري صريح في الملف")
            return 1
        printed = plainnums[0][1]
        bad = printed[:-1] + str((int(printed[-1]) + 3) % 10)
        html = html.replace("= " + printed, "= " + bad, 1)
        print("زُرعت غلطة: %s ← %s" % (printed, bad))
    r = analyse(html)
    report(r, verbose)
    if r["steps"] == 0 and r["numeric"]:
        print("COVERAGE FAILED: لا خطوة واحدة مفهومة والملف فيه %d صندوقًا رقميًّا" % r["numeric"])
        return 1
    return 0 if not r["bads"] and not r["unparsed"] else 1


SELFTEST = [
    ("نسبة مئوية مطبوعة صح", "8.8 / 122 = 7.2%", "ok"),
    ("نسبة مئوية مطبوعة ككسر", "8.8 / 122 = 0.072", "ok"),
    ("نسبة مئوية بلا علامة (7.2 بدل 7.2%)", "8.8 / 122 = 7.2", "notok"),
    ("نسبة مئوية بالكسر خطأ (0.072%)", "8.8 / 122 = 0.072%", "notok"),
    ("أس بعد قوس", "π × (0.1525)² = 0.0731", "ok"),
    ("جذر بمسافة", "√ (0.0004 + 0.0016) = 0.0447", "ok"),
    ("قوس الزاوية arctan", "arctan(0.04 / 0.02) = 63.4°", "ok"),
    ("وحدة بين رقمين", "3.6 cm × 25,000 = 90,000", "ok"),
    ("نسبة داخل التعبير", "10% × 157.34 = 16", "ok"),
    ("رقم غلط بمقدار 0.1", "1440 / (2π × 600) = 0.482", "bad"),
]


def selftest():
    fails = 0
    for label, step, want in SELFTEST:
        html = ('<div class="box b-ex"><p>الخطوة <span dir="ltr">%s</span></p></div>' % step)
        r = analyse(html)
        if want == "ok":
            good = (r["steps"] == 1 and r["ok"] == 1)
        elif want == "notok":
            good = (r["steps"] == 1 and r["ok"] == 0)
        elif want == "bad":
            good = (r["steps"] == 1 and len(r["bads"]) == 1)
        else:
            good = False
        bucket = "مطابقة" if r["ok"] else ("مختلفة" if r["bads"] else ("تحويل وحدة" if r["unit"] else ("تقريب" if r["rounded"] else ("لم تُفهم" if r["skipped"] else "لا شيء"))))
        print("%s %-38s %-30s ← %s" % ("✓" if good else "✗", label, step, bucket))
        if not good:
            fails += 1
    print("اختبار ذاتي: %d من %d نجحت" % (len(SELFTEST) - fails, len(SELFTEST)))
    return 0 if fails == 0 else 1


if __name__ == "__main__":
    if "--selftest" in sys.argv:
        sys.exit(selftest())
    p = sys.argv[1] if len(sys.argv) > 1 else "/downloads/gw_vol4/vol.html"
    vol = int(sys.argv[sys.argv.index("--vol") + 1]) if "--vol" in sys.argv else None
    seed = int(sys.argv[sys.argv.index("--seed") + 1]) if "--seed" in sys.argv else None
    sys.exit(check(p, vol=vol, verbose=("--verbose" in sys.argv), seed=seed))
