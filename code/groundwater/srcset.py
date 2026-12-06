# -*- coding: utf-8 -*-
"""قائمة مصادر واحدة للبناء والفاحص: كل ملف يمكن أن يغيّر النص المطبوع.

لا تُكتب القائمة بيد: تُشتق من سلسلة الاستيراد ابتداءً من main.py في مجلد المجلد،
مع كل سكربت يستدعيه البناء أو الفاحص بالاسم. فأي أداة تُوصل لاحقًا تدخل القائمة
تلقائيًا، ولا تبقى نسخة ثانية تتقادم.
"""
import os
import re
import hashlib

TOOLS = os.path.dirname(os.path.abspath(__file__))


def _expand(t):
    """يوسّع نمط import_module مثل "ch%02d" إلى أسماء الملفات الفعلية."""
    if "%" not in t:
        return [t]
    out = []
    for i in range(1, 26):
        try:
            out.append(t % i)
        except (TypeError, ValueError):
            return [t]
    return out


def _local(name, vol_dir):
    for d in (vol_dir, TOOLS):
        p = os.path.join(d, name + ".py")
        if os.path.exists(p):
            return os.path.abspath(p)
    return None


def source_files(vol_dir):
    vol_dir = os.path.abspath(vol_dir)
    seen, order = set(), []

    def add(p):
        if p and p not in seen:
            seen.add(p)
            order.append(p)
            walk(p)

    def walk(p):
        try:
            src = open(p, encoding="utf-8").read()
        except OSError:
            return
        for m in re.finditer(r"^[ \t]*(?:from[ \t]+([A-Za-z_]\w*)[ \t]+import|import[ \t]+([A-Za-z_]\w*(?:[ \t]*,[ \t]*[A-Za-z_]\w*)*))",
                             src, re.M):
            names = [m.group(1)] if m.group(1) else [x.strip() for x in m.group(2).split(",")]
            for n in names:
                add(_local(n, vol_dir))
        for m in re.finditer(r'"([A-Za-z_]\w*\.py)"', src):
            add(_local(m.group(1)[:-3], vol_dir))
        # استيراد ديناميكي: import_module("ch%02d" % i) أو ما يشبهه
        for m in re.finditer(r'import_module\(\s*"([^"]+)"', src):
            for name in _expand(m.group(1)):
                add(_local(name, vol_dir))
        for m in re.finditer(r'"([A-Za-z_]\w*%0?\d*d[A-Za-z_\w]*)"', src):
            for name in _expand(m.group(1)):
                add(_local(name, vol_dir))

    add(os.path.join(vol_dir, "main.py"))
    return order


def digest_files(vol_dir):
    """القائمة الكاملة: مصادر بايثون + كل أصل يذكره مصدر (CSS، أشكال، خطوط، ترقيم، تحقق)."""
    vol_dir = os.path.abspath(vol_dir)
    py = source_files(vol_dir)
    return py + assets(vol_dir, py)


def digest(vol_dir):
    files = digest_files(vol_dir)
    h = hashlib.sha1()
    for p in files:
        h.update(os.path.relpath(p, os.path.abspath(vol_dir)).encode("utf-8"))
        h.update(b"\0")
        with open(p, "rb") as fh:
            h.update(fh.read())
        h.update(b"\0")
    return h.hexdigest(), len(files)


if __name__ == "__main__":
    import sys
    d, n = digest(sys.argv[1] if len(sys.argv) > 1 else ".")
    print("%s  (%d ملفًا)" % (d, n))
    for p in source_files(sys.argv[1] if len(sys.argv) > 1 else "."):
        print("  ", p)


# ---------------------------------------------------------------- الأصول
# كل ملف يمكن أن يغيّر حرفًا أو خطًّا أو مسافة في الـPDF النهائي:
# CSS، والقوالب، والخطوط، وملفات الأشكال، وقواميس الترقيم، وملفات التحقق.
# تُضمّ إذا كان اسمها مذكورًا نصًّا في أحد مصادر البناء (أو مسارها النسبي).
ASSET_EXT = (".css", ".svg", ".json", ".ttf", ".otf", ".woff", ".woff2",
             ".png", ".jpg", ".jpeg", ".gif", ".csv")
OUTPUT_NAMES = ("vol.html",)
OUTPUT_EXT = (".pdf", ".pyc")


def _text_of(paths):
    buf = []
    for p in paths:
        try:
            buf.append(open(p, encoding="utf-8").read())
        except OSError:
            pass
    return "\n".join(buf)


def assets(vol_dir, py_sources, text=None):
    vol_dir = os.path.abspath(vol_dir)
    text = _text_of(py_sources) if text is None else text
    out = []
    for root, dirs, files in os.walk(vol_dir):
        dirs[:] = sorted(d for d in dirs if d != "__pycache__")
        for f in sorted(files):
            if f.endswith(OUTPUT_EXT) or f in OUTPUT_NAMES or ".bak" in f:
                continue
            if not f.lower().endswith(ASSET_EXT):
                continue
            rel = os.path.relpath(os.path.join(root, f), vol_dir)
            if f in text or rel in text:
                out.append(os.path.join(root, f))
    # مسارات مطلقة خارج المجلد (خطوط النظام): تُضمّ إن وُجدت
    for m in re.finditer(r'"(/[^"\n]+\.(?:ttf|otf|woff2?|css|svg|json))"', text):
        q = m.group(1)
        if os.path.exists(q) and q not in out:
            out.append(q)
    return out


def reasons(vol_dir):
    """جدول مصالحة: كل ملف على القرص، داخل البصمة أو خارجها ولماذا."""
    vol_dir = os.path.abspath(vol_dir)
    py = source_files(vol_dir)
    ast_ = assets(vol_dir, py)
    inside = set(py) | set(ast_)
    rows = []
    for root, dirs, files in os.walk(vol_dir):
        dirs[:] = sorted(d for d in dirs if d != "__pycache__")
        for f in sorted(files):
            p = os.path.join(root, f)
            rel = os.path.relpath(p, vol_dir)
            if p in inside:
                why = "مصدر" if p in py else "أصل مذكور في المصادر"
            elif f == "vol.html":
                why = "مخرج البناء (يحمل البصمة نفسها)"
            elif f.endswith(".pdf") or f.endswith(".build.json"):
                why = "مخرج بناء سابق"
            elif ".bak" in f:
                why = "نسخة احتياطية"
            elif f.endswith(".py"):
                why = "سكربت تحليل/ترقيع لمرة واحدة، لا يستورده البناء"
            elif f.lower().endswith(ASSET_EXT):
                why = "لا يذكره أي مصدر: لقطة مراجعة أو ملف مؤقت"
            else:
                why = "لا يدخل البناء"
            rows.append((rel, p in inside, why))
    return rows
