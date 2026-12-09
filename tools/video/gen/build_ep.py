# -*- coding: utf-8 -*-
"""باني واحد لكل حلقات الفيديو — بدل مولّد لكل وكيل.

قبل كده كان فيه أربع نسخ: `build.py` (مسار ir-s1 ثابت و`assert len(scenes)==6`)،
`mk.py` · `_mine.py` · `build_series.py`. كل نسخة بتعيد نفس المساعدات وبتختلف في
مكان المشاهد، فأي تعديل في القالب كان بيتعمل أربع مرات.

القواعد هنا:
· المشاهد بتتقرا من `content/series/<series>/e<N>.json` (حقل `script.scenes`) —
  العدد اللي في الملف هو العدد، مفيش `assert` على ٦.
· `tpl_head.HEAD/FOOT` هما القالب الوحيد، والسكربت `<script src="../engine.js">`
  جاي من HEAD نفسه.
· الرسم (js/boxes/rows/subs/eqs) ليه مصدر واحد من اتنين: موديول رسم
  `gen/draw_<series>_e<N>.py` فيه `META` و`SCENES`، أو مشهد عام مبني من نص
  الحلقة نفسها لو مفيش موديول.
· `row(label, value, unit)` بتطبع بالترتيب العربي: التسمية، بعدها القيمة، بعدها
  الوحدة. الشكل الغلط اللي كان بيطلع «قطر الأنبوب · متر 0.25» بيحط الوحدة قبل
  الرقم، وده بيقلب معنى السطر.

الاستخدام:
    python3 gen/build_ep.py <series> <ep>          # يبني الحلقة
    python3 gen/build_ep.py <series> <ep> --check  # يبني ويتحقق من المشاهد
"""
import argparse
import importlib
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
VIDEO_DIR = os.path.abspath(os.path.join(HERE, ".."))
ROOT = os.path.abspath(os.path.join(VIDEO_DIR, "..", ".."))
sys.path.insert(0, HERE)

# card() و divider() إطار اللوحة — بيتحسبوا مرة واحدة في layout.js مش في المشهد.
_FRAME_CALL = re.compile(r'\b(?:card|divider)\s*\(')

from tpl_head import HEAD, FOOT  # noqa: E402

WH = "WH"
TQ = "TQ"
GOLD = "GOLD"
SOFT = "SOFT"


# --- ألوان/أسماء السلسلة ------------------------------------------------------
def series_label(series):
    """«مَجْرَى · <عنوان السلسلة> · <الكود>» من series.json، وإلا الكود لوحده."""
    p = os.path.join(ROOT, "content", "series", series, "series.json")
    title = ""
    try:
        with open(p, encoding="utf-8") as f:
            meta = json.load(f)
        t = meta.get("title")
        title = (t.get("ar") if isinstance(t, dict) else t) or ""
    except (OSError, ValueError):
        title = ""
    return "مَجْرَى · %s · %s" % (title, series) if title else "مَجْرَى · %s" % series


# --- السطر العربي ------------------------------------------------------------
def row(label, value, unit=""):
    """«التسمية · القيمة الوحدة» — الوحدة بعد الرقم دايمًا.

    row('قطر الأنبوب', '0.25', 'متر')  ->  'قطر الأنبوب · 0.25 متر'
    """
    val = " ".join(str(x) for x in (value, unit) if str(x).strip() != "")
    if not str(label).strip():
        return val
    return "%s · %s" % (label, val)


# --- قراءة الحلقة ------------------------------------------------------------
def load_episode(series, ep):
    p = os.path.join(ROOT, "content", "series", series, "e%d.json" % int(ep))
    if not os.path.exists(p):
        raise SystemExit("مفيش ملف حلقة: %s" % p)
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def json_scenes(doc):
    """المشاهد من الحلقة نفسها: العدد والعناوين والنص."""
    scenes = ((doc.get("script") or {}).get("scenes")) or []
    if not scenes:
        raise SystemExit("الحلقة مفيهاش script.scenes — مفيش مشاهد تتبني")
    return scenes


def generic_scenes(doc):
    """مشاهد من نص الحلقة لما مفيش موديول رسم: عنوان المشهد + سطر النص."""
    out = []
    for sc in json_scenes(doc):
        screen = (sc.get("screen") or "").strip()
        vo = (sc.get("vo") or "").strip()
        cap = screen or (vo[:70] + "…" if len(vo) > 70 else vo) or ("مشهد %s" % sc.get("n"))
        rows = []
        if vo:
            y = 380
            for chunk in wrap(vo, 46)[:4]:
                rows.append((y, chunk, WH, 34))
                y += 62
        out.append({"cap": cap, "rows": rows, "subs": [], "js": []})
    return out


# معاملات رياضية: القطع عندها بيلخبط المعادلة (التصرف = معامل / التصرف × المساحة ...)
OPS = ("=", "×", "+", "÷", "√", "−", "-", "≤", "≥")


def wrap(text, width):
    """قطع نص لسطور بعرض تقريبي — بيمنع القطع عند معامل رياضي ويشيل الفاصلة الأخيرة."""
    words, lines, cur = str(text).split(), [], ""
    for i, w in enumerate(words):
        cand = (cur + " " + w).strip()
        tail = cur.split()[-1] if cur.split() else ""
        nxt = words[i + 1] if i + 1 < len(words) else ""
        stuck = bool(cur) and (tail in OPS or w in OPS or w[:1] in "=×+÷√"
                               or nxt in OPS or nxt[:1] in "=×+÷√")
        if len(cand) > width and cur and not stuck:
            lines.append(cur)
            cur = w
        else:
            cur = cand
    if cur:
        lines.append(cur)
    return [l.rstrip("،, ؛") for l in lines]


def draw_module(series, ep):
    """موديول رسم اختياري: gen/draw_<series>_e<N>.py فيه META و SCENES."""
    name = "draw_%s_e%d" % (series.replace("-", "_"), int(ep))
    path = os.path.join(HERE, name + ".py")
    if not os.path.exists(path):
        return None
    mod = importlib.import_module(name)
    meta = getattr(mod, "META", None)
    scenes = getattr(mod, "SCENES", None)
    if not scenes:
        # السقوط الصامت لمشاهد عامة خلّى حلقة رديئة تعدّي --check وqa.js:
        # الملف موجود، فالمقصود إنه هو اللي يرسم. لو مفيهوش SCENES يبقى فيه غلط يتقال.
        raise SystemExit(
            "موديول الرسم %s.py موجود ومفيهوش SCENES — مش هسقط لمشاهد عامة بصمت" % name)
    return meta, scenes


def meta_of(doc, series, ep):
    title = doc.get("title") or {}
    nxt = ""
    try:
        nxt = (load_episode(series, int(ep) + 1).get("title") or {}).get("ar", "")
    except SystemExit:
        nxt = ""
    material = (doc.get("material") or [{}])[0]
    return {
        "title": title.get("ar", "") if isinstance(title, dict) else str(title),
        "en": (title.get("en", "") if isinstance(title, dict) else "").upper(),
        "src": material.get("title", "") or "",
        "src2": "",
        "next": nxt,
    }


# --- الرسم -------------------------------------------------------------------
def win(n):
    return "seg(p,%.2f,%.2f)" % (0.06 + 0.055 * n, 0.28 + 0.055 * n)


# --- الرسم -------------------------------------------------------------------
def win(n):
    return "seg(p,%.2f,%.2f)" % (0.06 + 0.055 * n, 0.28 + 0.055 * n)


def is_statement(sc):
    """تصريح: مفيش رسم ولا بوكسات ولا معادلات، وعمودين أو أقل — نص كبير في نص الكادر."""
    return (not sc.get("js")) and (not sc.get("boxes")) and (not sc.get("eqs")) \
        and len(sc.get("rows", [])) <= 2


_CHART = ('bar(', 'box(', 'rectFill(', 'arw(', 'dash(', 'line2(', 'lbl(')


def has_left(sc):
    """فيه عنصر مرسوم في العمود الشمال؟ (الكارت والفواصل مش عناصر محتوى)"""
    for bx in sc.get("boxes", []):
        try:
            if int(bx[0]) < 975:
                return True
        except (TypeError, ValueError):
            return True
    for code in sc.get("js", []):
        c = re.sub(r'card\([^)]*\)', '', code)
        c = re.sub(r'divider\([^)]*\)', '', c)
        if any(k in c for k in _CHART):
            return True
        for m in re.finditer(r'txt\([^,]*,[^,]*,\s*(\d+)', c):
            if int(m.group(1)) < 975:
                return True
    return False


def _stmt_size(lines):
    longest = max([len(str(t)) for t in lines] + [0])
    return 68 if longest <= 34 else (58 if longest <= 48 else 50)


# --- حارس النص المرسوم --------------------------------------------------------
# عشان العيوب دي ما ترجعش: علامة < > ≤ ≥ جوه نص عربي بتتقري معكوسة، والكسر بمسافات
# حول الشرطة بيتقسم لرقمين في سياق RTL. الحارس بيرفض البناء، ومش بيصلّح لوحده.
_AR = re.compile(r'[\u0600-\u06FF]')
_SYM = '<>\u2264\u2265'
_SPACED_RATIO = re.compile(r'[0-9\u0660-\u0669]\s+/\s+[0-9\u0660-\u0669]')


def _drawn_strings(sc):
    out = [('cap', str(sc.get('cap', '')))]
    for code in sc.get('js', []):
        for m in re.finditer(r"'((?:[^'\\]|\\.)*)'|\"((?:[^\"\\]|\\.)*)\"", code):
            out.append(('js', m.group(1) or m.group(2) or ''))
    for b in sc.get('boxes', []):
        out.append(('box', str(b[4])))
    for r in sc.get('rows', []):
        out.append(('row', str(r[1])))
    for x in sc.get('subs', []):
        out.append(('sub', str(x[1])))
    for e in sc.get('eqs', []):
        out.append(('eq', ' '.join(str(v) for v in e[1:4])))
    return out


def guard_text(series, ep, scenes):
    """يرفض البناء لو فيه علامة أو كسر بمسافات في نص عربي مرسوم."""
    bad = []
    for i, sc in enumerate(scenes, 1):
        for kind, txt in _drawn_strings(sc):
            if not _AR.search(txt):
                continue
            # SYM_ISO: علامة مقارنة مسموحة لو كانت معزولة LRI..PDI (البايدي بيقلبها برّه العزل)
            bare = re.sub(r'\u2066[^\u2066\u2069]*\u2069', '', txt)
            for ch in _SYM:
                if ch in bare:
                    bad.append((i, kind, 'علامة %s برّه عزل — لفّها في \\u2066…\\u2069' % ch, txt[:70]))
                    break
            if _SPACED_RATIO.search(txt):
                bad.append((i, kind, 'كسر بمسافات حول الشرطة', txt[:70]))
    if bad:
        msg = ['GUARD: FAIL — %d حالة ممنوعة في %s e%s' % (len(bad), series, ep)]
        for i, kind, why, txt in bad:
            msg.append('  مشهد %d (%s): %s → %s' % (i, kind, why, txt))
        raise SystemExit('\n'.join(msg))


_CHART = ('bar(', 'box(', 'rectFill(', 'arw(', 'dash(', 'line2(', 'lbl(')


def has_left(sc):
    for bx in sc.get("boxes", []):
        try:
            if int(bx[0]) < 975:
                return True
        except (TypeError, ValueError):
            return True
    for code in sc.get("js", []):
        c = re.sub(r'card\([^)]*\)', '', code)
        c = re.sub(r'divider\([^)]*\)', '', c)
        if any(k in c for k in _CHART):
            return True
        for m in re.finditer(r'txt\([^,]*,[^,]*,\s*(\d+)', c):
            if int(m.group(1)) < 975:
                return True
    return False


def scene_body(sc):
    out = []
    n = 0
    # حارس الإطار: لو أي مولّد طبع card()/divider() جوّه المشهد، الكارت بيطلع مرتين.
    _js = sc.get("js", [])
    js = [c for c in _js if not _FRAME_CALL.search(c)]
    if len(js) != len(_js):
        print("WARN: اتشال card/divider من مشهد — الإطار بيترسم مرة واحدة من layout",
              file=sys.stderr)
        sc = dict(sc, js=js)
    if is_statement(sc):
        rows = sc.get("rows", [])
        ys = [440, 620] if len(rows) == 2 else [520]
        size = _stmt_size([r[1] for r in rows])
        for i, (y, text, color, _sz) in enumerate(rows):
            a = win(n); n += 1
            out.append("   txt(ctx,'%s',960,%d,{size:%d,weight:700,family:AR,color:%s,align:'center',alpha:%s});"
                       % (text, ys[i], size, color, a))
        for (y, text) in sc.get("subs", []):
            a = win(n); n += 1
            out.append("   txt(ctx,'%s',960,780,{size:36,weight:600,family:ARB,color:SOFT,align:'center',alpha:%s});"
                       % (text, a))
        return "\n".join(out)
    # FULL: مشهد نص بس (مفيش عنصر شمال) — النص ياخد اللوحة كلها ويتوسّط، والمسطرة تختفي
    for code in sc.get("js", []):
        a = win(n)
        n += 1
        out.append("   {const a=%s;\n%s\n   }" % (a, code.replace("{a}", "a")))
    for (x, y, w, h, label, color, size) in sc.get("boxes", []):
        a = win(n)
        n += 1
        out.append("   box(%d,%d,%d,%d,'%s',%s,%s,%d);" % (x, y, w, h, _jsq(label), color, a, size))
    for (y, text, color, size) in sc.get("rows", []):
        a = win(n)
        n += 1
        out.append("   row(1790,%d,'%s',%s,%s,%d);" % (y, _jsq(text), color, a, size))
    for (y, text) in sc.get("subs", []):
        a = win(n)
        n += 1
        out.append("   sub(1790,%d,'%s',%s);" % (y, _jsq(text), a))
    for (y, sign, numt, label, color) in sc.get("eqs", []):
        a = win(n)
        n += 1
        out.append("   eqRow(%d,'%s','%s','%s',%s,%s);" % (y, _jsq(sign), _jsq(numt), _jsq(label), color, a))
    return "\n".join(out)


# --- حارس النص المرسوم --------------------------------------------------------
# عشان العيوب دي ما ترجعش: علامة < > ≤ ≥ جوه نص عربي بتتقري معكوسة، والكسر بمسافات
# حول الشرطة بيتقسم لرقمين في سياق RTL. الحارس بيرفض البناء، ومش بيصلّح لوحده.
_AR = re.compile(r'[\u0600-\u06FF]')
_SYM = '<>\u2264\u2265'
_SPACED_RATIO = re.compile(r'[0-9\u0660-\u0669]\s+/\s+[0-9\u0660-\u0669]')


def _drawn_strings(sc):
    out = [('cap', str(sc.get('cap', '')))]
    for code in sc.get('js', []):
        for m in re.finditer(r"'((?:[^'\\]|\\.)*)'|\"((?:[^\"\\]|\\.)*)\"", code):
            out.append(('js', m.group(1) or m.group(2) or ''))
    for b in sc.get('boxes', []):
        out.append(('box', str(b[4])))
    for r in sc.get('rows', []):
        out.append(('row', str(r[1])))
    for x in sc.get('subs', []):
        out.append(('sub', str(x[1])))
    for e in sc.get('eqs', []):
        out.append(('eq', ' '.join(str(v) for v in e[1:4])))
    return out


def _jsq(v):
    """تهريب نص جوه لترال JS بـ quotes فردية: 'User's Manual' كان بيقتل الملف كله."""
    return (str(v or '').replace('\\', '\\\\').replace("'", "\\'")
            .replace('\n', ' ').replace('\r', ' '))


def build_ep(series, ep, meta, scenes, out_name=None):
    """يبني videos/<series>-e<N>.html بالقالب الوحيد."""
    assert scenes, "مفيش مشاهد"
    guard_text(series, ep, scenes)
    ep = str(ep).strip().lstrip("eE")  # بيقبل 5 و e5
    label = series_label(series)
    body = "const SCENES=[\n" + ",\n".join(
        " {caption:'%s', statement:%s, draw(p){\n%s\n }}" % (
            _jsq(s["cap"]), "true" if is_statement(s) else "false", scene_body(s)) for s in scenes) + "\n];\n"
    h = HEAD
    old1 = "series:'مَجْرَى · شبكات الري · ir-s1'"
    assert old1 in h, "سطر series في HEAD اتغير — راجع tpl_head.py"
    h = h.replace(old1, "series:'%s'" % label)
    old2 = "ep:'ir-s1 · __EP__'"
    assert old2 in h, "سطر ep في HEAD اتغير — راجع tpl_head.py"
    h = h.replace(old2, "ep:'%s · __EP__'" % series)
    # PROD_LABEL: ليبل إنتاج داخلي («نموذج صوت — الحلقة N») ميتعرضش للطالب
    for _k in ("src2", "src"):
        if "نموذج صوت" in str(meta.get(_k) or ""):
            meta[_k] = ""
    for k, v in (("__EP__", "e%s" % int(ep)), ("__TITLE__", _jsq(meta["title"])), ("__EN__", _jsq(meta["en"])),
                 ("__SRC__", _jsq(meta["src"])), ("__SRC2__", _jsq(meta["src2"])), ("__NEXT__", _jsq(meta["next"]))):
        assert k in h, "placeholder ناقص: " + k
        h = h.replace(k, v)
    out_dir = os.path.join(VIDEO_DIR, "videos")
    os.makedirs(out_dir, exist_ok=True)
    p = os.path.join(out_dir, out_name or ("%s-e%d.html" % (series, int(ep))))
    html = h + body + FOOT
    assert '../engine.js' in html, "القالب مش بيحمّل ../engine.js"
    with open(p, "w", encoding="utf-8") as f:
        f.write(html)
    print("wrote", os.path.relpath(p, ROOT), len(html), "حرف ·", len(scenes), "مشهد")
    return p


def check(series, ep, scenes, doc):
    """التحقق: عدد المشاهد = عدد اللي في الحلقة، وكل مشهد له عنوان ورسم."""
    js = json_scenes(doc)
    problems = []
    if len(scenes) != len(js):
        problems.append("عدد المشاهد %d في المولّد و%d في الحلقة" % (len(scenes), len(js)))
    for i, s in enumerate(scenes, 1):
        if not str(s.get("cap", "")).strip():
            problems.append("مشهد %d بلا عنوان" % i)
        if not any(s.get(k) for k in ("js", "boxes", "rows", "subs", "eqs")):
            problems.append("مشهد %d بلا أي رسم" % i)
    if problems:
        print("CHECK: FAIL — " + " · ".join(problems))
        return 1
    print("CHECK: OK — %d مشهد · العدد مطابق للحلقة · كل مشهد له عنوان ورسم" % len(scenes))
    return 0


def main(argv=None):
    ap = argparse.ArgumentParser(description="باني حلقات الفيديو الموحّد")
    ap.add_argument("series")
    ap.add_argument("ep", type=int)
    ap.add_argument("--check", action="store_true", help="يتحقق من المشاهد بعد البناء")
    a = ap.parse_args(argv)
    doc = load_episode(a.series, a.ep)
    drawn = draw_module(a.series, a.ep)
    if drawn and drawn[1]:
        meta, scenes = drawn
        meta = dict(meta_of(doc, a.series, a.ep), **(meta or {}))
    else:
        meta, scenes = meta_of(doc, a.series, a.ep), generic_scenes(doc)
    build_ep(a.series, a.ep, meta, scenes)
    return check(a.series, a.ep, scenes, doc) if a.check else 0


if __name__ == "__main__":
    sys.exit(main())
