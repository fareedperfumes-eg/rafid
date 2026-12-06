# -*- coding: utf-8 -*-
import os, sys, importlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import vbuild

CHAPTERS = []
for i in range(1, 16):
    try:
        m = importlib.import_module("ch%02d" % i)
        CHAPTERS.append(m.CHAPTER)
    except ImportError as e:
        print("skip ch%02d: %s" % (i, e))

META = {
    "vol": 4,
    "title": "الموسوعة الهندسية الشاملة لهندسة المياه الجوفية والهيدروجيولوجيا — المجلد الرابع: هيدروليكا الآبار واختبارات الضخ والتصميم الهيدروليكي",
    "subject": "Volume 4: Well Hydraulics, Pumping Tests and Hydraulic Design",
    "kicker": "الموسوعة الهندسية الشاملة لهندسة المياه الجوفية والهيدروجيولوجيا",
    "badge": "المجلد الرابع — الإصدار 1.0",
    "title_cover": "هيدروليكا الآبار واختبارات الضخ والتصميم الهيدروليكي",
    "sub": "من معادلة السريان إلى قرار التصرف: السريان المستقر وغير المستقر، التداخل والحدود، فقد البئر، تنفيذ اختبار الضخ وتحليل منحنى الهبوط والاسترجاع، وتحديد معاملات الطبقة ثم التصميم الهيدروليكي للبئر وحقله",
    "en": "Volume 4 — Well Hydraulics, Pumping Tests and Hydraulic Design<br>Part of the six-volume Arabic encyclopedia of groundwater engineering and hydrogeology",
    "cover_chips": ["سريان مستقر", "ثيس وجاكوب", "اختبار الضخ", "الاسترجاع", "فقد البئر", "التصرف المستدام"],
    "vol_label": "المجلد الرابع من ستة",
    "nch": "قيد الإنتاج",
    "version": "1.0 — مسودة عمل",
    "foot": "وثيقة تعليمية هندسية. الأمثلة والأرقام التدريبية موسومة بوصفها افتراضية، وليست تصميمًا جاهزًا للتنفيذ.",
    "running_id": "GW-ENC / VOL-4",
    "running_foot": "الموسوعة الهندسية لهندسة المياه الجوفية | المجلد الرابع: هيدروليكا الآبار واختبارات الضخ",
}

import back
META["back"] = back.BACK
META["cover_title"] = "هيدروليكا الآبار واختبارات الضخ"

if __name__ == "__main__":
    import os, sys, json, time, hashlib, subprocess as _sp
    HERE = os.path.dirname(os.path.abspath(__file__))
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "vol4_draft.pdf")
    t0 = time.time()
    try:
        r = vbuild.produce(CHAPTERS, META, out)
    except Exception as e:
        print("BUILD FAILED: %s — %s: %s" % (out, type(e).__name__, e))
        sys.exit(1)
    print(r)
    fails = []
    # 1) فحص الأمثلة المحلولة
    chk = os.path.join(os.path.dirname(HERE), "exmpl_check.py")
    if os.path.exists(chk):
        if _sp.call(["python3", chk, os.path.join(HERE, "vol.html"), "--vol", "4", "--strict"]) != 0:
            fails.append("example check")
    # 2) فحص محارف بلا خريطة في الخط
    if r.get("unmapped"):
        fails.append("unmapped glyphs: %d" % r["unmapped"])
    # 3) فحص + و − داخل التعابير المعزولة
    pm = os.path.join(os.path.dirname(HERE), "plusmin_check.py")
    if os.path.exists(pm):
        if _sp.call(["python3", pm, os.path.join(HERE, "vol.html"), out]) != 0:
            fails.append("plus/minus check")
    # 4) فحص هندسي لأشكال SVG: كل عنصر ونص داخل viewBox الخاص بشكله
    sv = os.path.join(os.path.dirname(HERE), "svg_check.py")
    if os.path.exists(sv):
        if _sp.call(["python3", sv, os.path.join(HERE, "vol.html")]) != 0:
            fails.append("svg geometry check")
    if fails:
        try:
            os.remove(out)
        except OSError:
            pass
        print("BUILD FAILED: %s — %s (المخرج حُذف، لا يوجد ملف يُسلَّم)" % (out, "; ".join(fails)))
        sys.exit(1)
    # بيان البناء: تاريخ البناء وتاريخ أحدث مصدر وبصمة الملف
    srcs = [f for f in os.listdir(HERE) if f.endswith(".py")] + ["vol.html"]
    src_mtime = max(os.path.getmtime(os.path.join(HERE, f)) for f in srcs if os.path.exists(os.path.join(HERE, f)))
    h = hashlib.sha256(open(out, "rb").read()).hexdigest()
    import pymupdf as _pm2
    _d = _pm2.open(out)
    _content = "\n".join(pg.get_text() for pg in _d)
    _content += "|pages=%d|links=%d|toc=%d" % (_d.page_count, sum(len(pg.get_links()) for pg in _d), len(_d.get_toc()))
    content_hash = hashlib.sha256(_content.encode("utf-8")).hexdigest()
    _d.close()
    import platform, pymupdf as _pm
    man = {"pdf": os.path.abspath(out), "built_at": time.strftime("%Y-%m-%d %H:%M:%S", time.localtime()),
           "build_seconds": round(time.time() - t0, 1), "pages": r.get("pages"), "links": r.get("links"),
           "unmapped": r.get("unmapped"), "sha256": h, "content_sha256": content_hash,
           "source_newest": time.strftime("%Y-%m-%d %H:%M:%S", time.localtime(src_mtime)),
           "source_newest_epoch": src_mtime,
           "python": platform.python_version(),
           "pymupdf": _pm.__doc__.split("Using")[0].strip() if _pm.__doc__ else _pm.VersionBind,
           "pymupdf_version": getattr(_pm, "VersionBind", "?")}
    with open(out + ".build.json", "w", encoding="utf-8") as fh:
        json.dump(man, fh, ensure_ascii=False, indent=1)
    print("BUILD OK: %s | %s صفحة | بُني %s | أحدث مصدر %s | sha256 %s"
          % (out, man["pages"], man["built_at"], man["source_newest"], h[:12]))
