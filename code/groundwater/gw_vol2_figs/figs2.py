# -*- coding: utf-8 -*-
"""أشكال أصلية للمجلد الثاني — متجهات مرسومة هنا، لا نسخ ولا تتبّع."""

INK = '#0b3a45'; ACC = '#0f6b6b'; LIGHT = '#dbeaea'; GREY = '#5c7379'; EARTH = '#8a6b3a'


def _svg(w, h, inner):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d">%s</svg>'
            % (w, h, w, h, inner))


def flow(steps, bw=252, w=330):
    bh, gap = 21, 12
    h = len(steps) * (bh + gap) + 6
    x0 = (w - bw) / 2.0
    p = []
    for i, s in enumerate(steps):
        y = 4 + i * (bh + gap)
        p.append('<rect x="%.1f" y="%.1f" width="%d" height="%d" rx="4" fill="%s" stroke="%s"/>'
                 % (x0, y, bw, bh, LIGHT, ACC))
        p.append('<text x="%.1f" y="%.1f" text-anchor="middle" font-size="10" fill="%s">%s</text>'
                 % (w / 2.0, y + 14, INK, s))
        if i < len(steps) - 1:
            y2 = y + bh
            p.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="1.1"/>'
                     % (w / 2.0, y2, w / 2.0, y2 + gap - 5, ACC))
            p.append('<polygon points="%.1f,%.1f %.1f,%.1f %.1f,%.1f" fill="%s"/>'
                     % (w / 2.0 - 4, y2 + gap - 7, w / 2.0 + 4, y2 + gap - 7, w / 2.0, y2 + gap - 1, ACC))
    return _svg(w, h, "".join(p))


def bars(items, w=330, maxv=None):
    mx = maxv or max(v for _, v in items)
    rows = []
    for lab, v in items:
        pct = max(2.0, 100.0 * float(v) / mx)
        rows.append('<div style="display:flex;align-items:center;margin:2.4px 0">'
                    '<span style="width:104px;flex:0 0 104px;font-size:8.4pt;color:%s;text-align:left;padding-left:4px">%s</span>'
                    '<span style="flex:1 1 auto;height:9px;background:#eef4f4;border-radius:2px">'
                    '<span style="display:block;height:9px;width:%.0f%%;background:%s;border-radius:2px"></span></span>'
                    '<span style="width:38px;flex:0 0 38px;font-size:8.2pt;color:%s;text-align:right">%s</span>'
                    '</div>' % (INK, lab, pct, ACC, GREY, v))
    return '<div dir="rtl" style="width:%dpx;margin:0 auto">%s</div>' % (w - 10, "".join(rows))


def curve(series, xlab, ylab, w=330, h=196, xticks=(), yticks=()):
    left, right, top, bot = 56, 14, 34, 38
    xs = [x for _, pts, _ in series for x, _ in pts]
    ys = [y for _, pts, _ in series for _, y in pts]
    x0, x1 = min(xs), max(xs)
    y1 = max(ys) * 1.12

    def px(x):
        return left + (w - left - right) * (x - x0) / (x1 - x0)

    def py(y):
        return h - bot - (h - top - bot) * y / y1

    p = ['<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="1.2"/>' % (left, h - bot, w - right, h - bot, INK),
         '<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="1.2"/>' % (left, top, left, h - bot, INK)]
    for x in xticks:
        p.append('<line x1="%.1f" y1="%d" x2="%.1f" y2="%d" stroke="%s" stroke-width="0.8"/>' % (px(x), h - bot, px(x), h - bot + 4, INK))
        p.append('<text x="%.1f" y="%.1f" text-anchor="middle" font-size="8.4" fill="%s">%s</text>' % (px(x), h - bot + 15, GREY, x))
    for y in yticks:
        p.append('<line x1="%d" y1="%.1f" x2="%d" y2="%.1f" stroke="%s" stroke-width="0.8"/>' % (left - 4, py(y), left, py(y), INK))
        p.append('<text x="%d" y="%.1f" text-anchor="end" font-size="8.4" fill="%s">%s</text>' % (left - 7, py(y) + 3, GREY, y))
    for name, pts, col in series:
        d = " ".join("%.1f,%.1f" % (px(x), py(y)) for x, y in pts)
        p.append('<polyline points="%s" fill="none" stroke="%s" stroke-width="1.9"/>' % (d, col))
        for x, y in pts:
            p.append('<circle cx="%.1f" cy="%.1f" r="2.3" fill="%s"/>' % (px(x), py(y), col))
    p.append('<text x="%.1f" y="%d" text-anchor="middle" font-size="8.8" fill="%s">%s</text>'
             % ((left + w - right) / 2.0, h - 6, INK, xlab))
    p.append('<text x="0" y="0" font-size="8.4" fill="%s" text-anchor="middle" transform="translate(13,%.1f) rotate(-90)">%s</text>'
             % (INK, (top + h - bot) / 2.0, ylab))
    lx = left + 8
    for name, pts, col in series:
        p.append('<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="2"/>' % (lx, top - 12, lx + 14, top - 12, col))
        p.append('<text x="%d" y="%d" font-size="8.2" fill="%s">%s</text>' % (lx + 18, top - 9, INK, name))
        lx += 28 + 6.2 * len(name)
    return _svg(w, h, "".join(p))


def profile(series, xlab, ylab, w=330, h=210, xticks=(), yticks=()):
    """قيمة مقابل العمق، والعمق يزيد إلى أسفل."""
    left, right, top, bot = 56, 14, 22, 34
    xs = [x for _, pts, _ in series for x, _ in pts]
    ys = [y for _, pts, _ in series for _, y in pts]
    x0, x1 = min(xs), max(xs) * 1.1
    y0, y1 = min(ys), max(ys)

    def px(x):
        return left + (w - left - right) * (x - x0) / (x1 - x0)

    def py(y):
        return top + (h - top - bot) * (y - y0) / (y1 - y0)

    p = ['<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="1.2"/>' % (left, top, left, h - bot, INK),
         '<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="1.2"/>' % (left, top, w - right, top, INK)]
    for x in xticks:
        p.append('<line x1="%.1f" y1="%d" x2="%.1f" y2="%d" stroke="%s" stroke-width="0.8"/>' % (px(x), top, px(x), top - 4, INK))
        p.append('<text x="%.1f" y="%.1f" text-anchor="middle" font-size="8.4" fill="%s">%s</text>' % (px(x), top - 7, GREY, x))
    for y in yticks:
        p.append('<line x1="%d" y1="%.1f" x2="%d" y2="%.1f" stroke="%s" stroke-width="0.8"/>' % (left - 4, py(y), left, py(y), INK))
        p.append('<text x="%d" y="%.1f" text-anchor="end" font-size="8.4" fill="%s">%s</text>' % (left - 7, py(y) + 3, GREY, y))
    for name, pts, col in series:
        d = " ".join("%.1f,%.1f" % (px(x), py(y)) for x, y in pts)
        p.append('<polyline points="%s" fill="none" stroke="%s" stroke-width="1.9"/>' % (d, col))
    p.append('<text x="%.1f" y="%d" text-anchor="middle" font-size="8.8" fill="%s">%s</text>'
             % ((left + w - right) / 2.0, h - 6, INK, xlab))
    p.append('<text x="0" y="0" font-size="8.4" fill="%s" text-anchor="middle" transform="translate(13,%.1f) rotate(-90)">%s</text>'
             % (INK, (top + h - bot) / 2.0, ylab))
    return _svg(w, h, "".join(p))


def layers(rows, w=320, col_w=150):
    """مقطع طبقات: كل صف (نسبة السماكة، الوسم، اللون)."""
    top, bot = 16, 12
    h = 210
    total = float(sum(r[0] for r in rows)) or 1.0
    x = 16
    y = top
    p = []
    for thick, lab, col in rows:
        hh = (h - top - bot) * thick / total
        p.append('<rect x="%d" y="%.1f" width="%d" height="%.1f" fill="%s" stroke="%s" stroke-width="0.9"/>'
                 % (x, y, col_w, hh, col, INK))
        p.append('<text x="%d" y="%.1f" font-size="8.6" fill="%s">%s</text>' % (x + col_w + 8, y + hh / 2.0 + 3, INK, lab))
        y += hh
    p.append('<text x="%d" y="%d" font-size="8.6" fill="%s">سطح الأرض</text>' % (x, top - 5, GREY))
    return _svg(w, h, "".join(p))


def array(n=5, w=330, labels=()):
    """ترتيب أقطاب على سطح الأرض مع خطوط تيار تنزل بالعمق."""
    y0 = 52
    p = ['<line x1="12" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="1.5"/>' % (y0, w - 12, y0, INK),
         '<text x="%d" y="%d" font-size="8.6" fill="%s" text-anchor="end">سطح الأرض</text>' % (w - 14, y0 - 8, GREY)]
    step = (w - 60) / float(n - 1)
    for i in range(n):
        x = 30 + i * step
        p.append('<rect x="%.1f" y="%d" width="4" height="14" fill="%s"/>' % (x - 2, y0, INK))
        if i < len(labels):
            p.append('<text x="%.1f" y="%d" text-anchor="middle" font-size="8.2" fill="%s">%s</text>' % (x, y0 - 10, INK, labels[i]))
    for k, depth in enumerate((34, 58, 84)):
        p.append('<path d="M%.1f,%d Q%.1f,%d %.1f,%d" fill="none" stroke="%s" stroke-width="1" stroke-dasharray="4,3"/>'
                 % (30, y0 + 4, 30 + (w - 60) / 2.0, y0 + depth, w - 30, y0 + 4, ACC))
    p.append('<text x="%.1f" y="%d" text-anchor="middle" font-size="8.4" fill="%s">تعمّق خطوط التيار بزيادة المسافة بين الأقطاب</text>'
             % (w / 2.0, y0 + 104, GREY))
    return _svg(w, y0 + 116, "".join(p))


def radargram(events, w=330, h=170):
    """مقطع رادار تخطيطي: محور أفقي مسافة، ورأسي زمن مزدوج، مع قطع زائد."""
    left, right, top, bot = 44, 12, 14, 30
    p = ['<rect x="%d" y="%d" width="%d" height="%d" fill="#f4f8f8" stroke="%s" stroke-width="1"/>'
         % (left, top, w - left - right, h - top - bot, INK)]
    p.append('<text x="%d" y="%d" font-size="8.4" fill="%s" text-anchor="end">0</text>' % (left - 6, top + 8, GREY))
    p.append('<text x="%d" y="%d" font-size="8.4" fill="%s" text-anchor="end">زمن</text>' % (left - 6, h - bot - 4, GREY))
    p.append('<text x="%.1f" y="%d" text-anchor="middle" font-size="8.4" fill="%s">المسافة على السطح</text>'
             % ((left + w - right) / 2.0, h - 8, INK))
    for cx, half, depth in events:
        p.append('<path d="M%.1f,%.1f Q%.1f,%.1f %.1f,%.1f" fill="none" stroke="%s" stroke-width="1.6"/>'
                 % (cx - half, top + depth, cx, top + depth + 34, cx + half, top + depth, EARTH))
    return _svg(w, h, "".join(p))


# ---------------- أشكال الفصول ----------------
def _f01():
    return [("ثمن الخطأ النسبي في كل مرحلة: القرار الرخيص في المكتب يمنع الخسارة الكبيرة في الحفر", bars([
        ("دراسة المكتب", 1), ("مسح إقليمي", 5), ("مسح تفصيلي", 20), ("حفر واختبار", 200)]),
        "نسب تقديرية للترتيب لا مبالغ")]


def _f02():
    return [("من الصورة الفضائية إلى خريطة مواقع مرشحة: كل خطوة تُنتج طبقة تُختبر قبل دمجها",
             flow(["تصحيح الصورة", "استخراج النطاقات", "دمج الطبقات", "تحقق ميداني", "خريطة المواقع"]), "")]


def _f03():
    return [("العمق الفعال التقريبي لكل طريقة جيوفيزيائية (m): الفرق بين الطرق هو الفرق بين سؤال وآخر", bars([
        ("الرادار GPR", 15), ("المقاومة", 150), ("TEM", 300), ("السيزمي", 1000), ("الجاذبية", 2000)]),
        "أرقام استرشادية تختلف بالموقع")]


def _f04():
    c = curve([("منحنى VES", [(3, 120), (10, 96), (30, 62), (100, 138), (300, 176)], ACC)],
              "AB/2 (m)", "المقاومة الظاهرية (Ωm)", xticks=(3, 30, 100, 300), yticks=(0, 60, 120, 180))
    l = layers([(3, "طبقة سطحية جافة: 120 Ωm", "#e8eef0"),
                (2, "طبقة وسطى موصلة: 60 Ωm", "#cddfe0"),
                (4, "قاعدة صلبة: 180 Ωm", "#b6c9cb")])
    return [("منحنى جس كهربائي ثلاثي الطبقات: لكل مقطع مقاومة ظاهرية تنعكس فيه الطبقات الثلاث", c,
             "أرقام افتراضية"),
            ("النموذج الطبقي المقابل للمنحنى: السماكة والمقاومة معًا، لا المقاومة وحدها", l, "")]


def _f05():
    a = array(4, labels=("A", "B", "M", "N"))
    l = layers([(2, "غطاء جاف: 100 Ωm", "#e8eef0"),
                (3, "نطاق مشبع: 30 Ωm", "#cddfe0"),
                (3, "شاذ موصل: 10 Ωm", "#8faeae"),
                (3, "قاعدة: 400 Ωm", "#b6c9cb")])
    return [("ترتيب ثنائي القطبين: المسافة بين B وM هي التي تحدد العمق، وتغييرها هو ما يُنتج المقطع", a, ""),
            ("مقطع مقاومية مع شاذ موصل: الشاذ يُقرأ من التغير الجانبي لا من القيمة المطلقة", l, "أرقام افتراضية")]


def _f06():
    c = curve([("تلاشي TEM", [(10, 100), (30, 40), (100, 12), (300, 3), (1000, 0.6)], ACC)],
              "الزمن بعد الإيقاف (µs)", "الاستجابة (mV/A)", xticks=(10, 100, 1000), yticks=(0, 40, 100))
    return [("منحنى تلاشي كهرومغناطيسي: الجزء المبكر يحمل الطبقة السطحية والمتأخر يحمل العميق", c,
             "منحنى توضيحي بأرقام افتراضية"),
            ("من القياس إلى النموذج: لا يُقبل مقطع قبل أن يُختبر ببئر أو بقياس مقابل",
             flow(["قياس في الموقع", "انعكاس النموذج", "مقطع مقاومية", "تحقق بئري"]), "")]


def _f07():
    c = curve([("الوصول المباشر", [(5, 4), (10, 8), (20, 16)], ACC),
               ("الوصول المنكسر", [(20, 16), (40, 24), (60, 32)], EARTH)],
              "المسافة (m)", "الزمن (ms)", xticks=(5, 20, 40, 60), yticks=(0, 16, 32))
    return [("زمن الوصول مقابل المسافة: تغيّر الميل يكشف سطحًا فاصلًا أعمق، لا طبقة أسرع فقط", c, ""),
            ("مدى كل طريقة: الجاذبية والمغناطيسية أرخص وأعمق، والسيزمي أدق وأغلى", bars([
                ("السيزمي الانكساري", 500), ("المغناطيسية", 3000), ("الجاذبية", 2000)]), "أرقام استرشادية")]


def _f08():
    return [("مقطع رادار تخطيطي: الأجسام تحت السطح تظهر كقطع زائد، وموقع القمة هو موقع الجسم", radargram([
        (120, 40, 24), (230, 30, 56)]), "رسم توضيحي لا قياس حقيقي"),
            ("عمق الاختراق يتقلص سريعًا مع توصيلية الوسط (m)", bars([
                ("5 mS/m", 5.0), ("20 mS/m", 3.0), ("50 mS/m", 1.5), ("100 mS/m", 0.8)]), "أرقام استرشادية")]


def _f09():
    pr = profile([("جاما الطبيعي", [(20, 0), (24, 10), (22, 20), (60, 30), (58, 40), (26, 50), (24, 60)], ACC)],
                 "cps", "العمق (m)", xticks=(20, 40, 60), yticks=(0, 20, 40, 60))
    return [("مجس جاما مقابل العمق: الارتفاع الحاد يدل على طبقة طينية، والانخفاض على رمل نظيف", pr,
             "أرقام افتراضية"),
            ("مسار الجس: التسجيل الخام لا يُفسَّر قبل التصحيح والربط ببئر مرجعي",
             flow(["تسجيل خام", "تصحيح المعايرة", "تفسير طبقي", "ربط بئري"]), "")]


def _f10():
    return [("تسلسل يوم حقل: لا تُؤخذ عينة قبل تثبيت الإحداثيات، ولا يُغادر الموقع قبل التوثيق",
             flow(["تثبيت النقطة", "القياس الجيوفيزيائي", "أخذ العينات", "التوثيق والتصوير"]), ""),
            ("توزيع وقت يوم حقل نموذجي (ساعات): التوثيق هو أول ما يُضغط عند التأخر", bars([
                ("مساحة وتثبيت", 3), ("جس وقياس", 4), ("عينات", 2), ("توثيق", 1)]), "بيانات افتراضية")]


def _f11():
    return [("تسلسل أخذ العينة: خطوة مفقودة تُبطل العينة كلها ولو كان التحليل دقيقًا",
             flow(["غمر الأنبوب", "الترشيح", "الحفظ والتبريد", "الوسم والتسليم"]), ""),
            ("حجم العينة المطلوب بحسب مجموعة التحاليل (mL)", bars([
                ("كيميائي أساسي", 250), ("معادن ثقيلة", 500), ("نظائر", 1000), ("غازات مذابة", 100)]),
             "أرقام استرشادية تُراجع مع المختبر")]


def _f12():
    c = curve([("هبوط مقابل زمن", [(1, 0.4), (5, 1.1), (20, 2.0), (60, 2.9), (180, 3.6), (600, 4.2)], ACC)],
              "الزمن (دقيقة)", "الهبوط (m)", xticks=(1, 20, 180, 600), yticks=(0, 2, 4))
    return [("منحنى اختبار ضخ: الشكل يقول إن كان الهبوط مستقرًا أم متزايدًا، وهذا ما يحدد التصرف الآمن", c,
             "أرقام افتراضية"),
            ("التصرف المسموح مقابل الهبوط المتاح (L/s): الحد ليس رقمًا واحدًا بل منحنى", bars([
                ("هبوط 1 m", 8), ("هبوط 2 m", 14), ("هبوط 3 m", 19), ("هبوط 4 m", 23)]), "بيانات افتراضية")]


def _f13():
    return [("من البيانات إلى قرار الموقع: القرار يُكتب بوزن معلن، وإلا صار رأيًا لا يُراجع",
             flow(["تجميع الأدلة", "ترجيح المعايير", "مفاضلة المواقع", "قرار مكتوب"]), ""),
            ("وزن المعايير في مفاضلة المواقع (%)", bars([
                ("الإنتاجية المتوقعة", 35), ("جودة المياه", 25), ("العمق والتكلفة", 20), ("سهولة الوصول", 20)]),
             "أوزان افتراضية تُعلن قبل المفاضلة")]


def _f14():
    c = curve([("منحنى التمرين", [(2, 90), (6, 72), (20, 48), (60, 52), (200, 96)], ACC)],
              "AB/2 (m)", "المقاومة الظاهرية (Ωm)", xticks=(2, 6, 20, 60, 200), yticks=(0, 48, 90))
    return [("منحنى التمرين المحلول: ثلاثة مقاطع ظاهرة وطبقتان تحتهما", c, "أرقام التمرين افتراضية"),
            ("مقارنة نموذجين للمنحنى نفسه: الخطأ الأصغر ليس دليلًا على النموذج الأصح", bars([
                ("نموذج طبقتين", 4), ("نموذج ثلاث طبقات", 2), ("نموذج أربع طبقات", 1.5)]), "خطأ نسبي % افتراضي")]


def _f15():
    return [("أثر كل فجوة بحثية على قرار الحفر (%) كما قُدّر في هذا المجلد", bars([
        ("توزيع الموصلية", 30), ("دخول الرمل", 25), ("تفاعل السمنت", 20), ("عمر المصافي", 15), ("التصميم الأمثل", 10)]),
        "تقدير نسبي لا قياس"),
            ("من الفجوة إلى القرار: الخطوة التي تُحوّل الغموض إلى سؤال يُقاس",
             flow(["فجوة عامة", "سؤال بمدى", "بيانات تُجمع", "معيار نجاح", "قرار مكتوب"]), "")]


FIGS = {1: _f01, 2: _f02, 3: _f03, 4: _f04, 5: _f05, 6: _f06, 7: _f07, 8: _f08,
        9: _f09, 10: _f10, 11: _f11, 12: _f12, 13: _f13, 14: _f14, 15: _f15}


def extra(ctx, n):
    fn = FIGS.get(n)
    if not fn:
        return ""
    return "\n".join(ctx.F(cap, svg, note) for cap, svg, note in fn())
