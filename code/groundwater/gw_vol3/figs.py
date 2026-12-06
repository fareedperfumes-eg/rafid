# -*- coding: utf-8 -*-
"""أشكال أصلية للمجلد الثالث — كلها متجهات مرسومة هنا، لا نسخ ولا تتبّع."""

INK = '#0b3a45'; ACC = '#0f6b6b'; LIGHT = '#dbeaea'; GREY = '#5c7379'


def _svg(w, h, inner):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d">%s</svg>'
            % (w, h, w, h, inner))


def flow(steps, bw=248, w=330):
    bh, gap = 22, 13
    h = len(steps) * (bh + gap) + 6
    x0 = (w - bw) / 2.0
    p = []
    for i, s in enumerate(steps):
        y = 4 + i * (bh + gap)
        p.append('<rect x="%.1f" y="%.1f" width="%d" height="%d" rx="4" fill="%s" stroke="%s"/>'
                 % (x0, y, bw, bh, LIGHT, ACC))
        p.append('<text x="%.1f" y="%.1f" text-anchor="middle" font-size="10.5" fill="%s">%s</text>'
                 % (w / 2.0, y + 15, INK, s))
        if i < len(steps) - 1:
            y2 = y + bh
            p.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="1.1"/>'
                     % (w / 2.0, y2, w / 2.0, y2 + gap - 5, ACC))
            p.append('<polygon points="%.1f,%.1f %.1f,%.1f %.1f,%.1f" fill="%s"/>'
                     % (w / 2.0 - 4, y2 + gap - 7, w / 2.0 + 4, y2 + gap - 7, w / 2.0, y2 + gap - 1, ACC))
    return _svg(w, h, "".join(p))


def bars(items, unit="", w=330, maxv=None):
    """أعمدة HTML لا SVG: أمنع في الطباعة وأسهل قراءة في الاتجاه العربي."""
    mx = maxv or max(v for _, v in items)
    rows = []
    for lab, v in items:
        pct = max(2.0, 100.0 * float(v) / mx)
        rows.append('<div style="display:flex;align-items:center;margin:2.4px 0">'
                    '<span style="width:92px;flex:0 0 92px;font-size:8.4pt;color:%s;text-align:left;padding-left:4px">%s</span>'
                    '<span style="flex:1 1 auto;height:9px;background:#eef4f4;border-radius:2px">'
                    '<span style="display:block;height:9px;width:%.0f%%;background:%s;border-radius:2px"></span></span>'
                    '<span style="width:36px;flex:0 0 36px;font-size:8.2pt;color:%s;text-align:right">%s</span>'
                    '</div>' % (INK, lab, pct, ACC, GREY, v))
    return '<div dir="rtl" style="width:%dpx;margin:0 auto">%s</div>' % (w - 10, "".join(rows))


def curve(series, xlab, ylab, w=330, h=196, xticks=(), yticks=()):
    left, right, top, bot = 56, 14, 34, 38
    xs = [x for _, pts, _ in series for x, _ in pts]
    ys = [y for _, pts, _ in series for _, y in pts]
    x0, x1 = min(xs), max(xs)
    y0, y1 = 0.0, max(ys) * 1.12
    if y0 == y1:
        y1 = y0 + 1

    def px(x):
        return left + (w - left - right) * (x - x0) / (x1 - x0)

    def py(y):
        return h - bot - (h - top - bot) * (y - y0) / (y1 - y0)

    p = ['<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="1.2"/>' % (left, h - bot, w - right, h - bot, INK),
         '<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="1.2"/>' % (left, top, left, h - bot, INK)]
    for x in xticks:
        p.append('<line x1="%.1f" y1="%d" x2="%.1f" y2="%d" stroke="%s" stroke-width="0.8"/>' % (px(x), h - bot, px(x), h - bot + 4, INK))
        p.append('<text x="%.1f" y="%.1f" text-anchor="middle" font-size="8.5" fill="%s">%s</text>' % (px(x), h - bot + 15, GREY, x))
    for y in yticks:
        p.append('<line x1="%d" y1="%.1f" x2="%d" y2="%.1f" stroke="%s" stroke-width="0.8"/>' % (left - 4, py(y), left, py(y), INK))
        p.append('<text x="%d" y="%.1f" text-anchor="end" font-size="8.5" fill="%s">%s</text>' % (left - 7, py(y) + 3, GREY, y))
    for name, pts, col in series:
        d = " ".join("%.1f,%.1f" % (px(x), py(y)) for x, y in pts)
        p.append('<polyline points="%s" fill="none" stroke="%s" stroke-width="1.9"/>' % (d, col))
        for x, y in pts:
            p.append('<circle cx="%.1f" cy="%.1f" r="2.4" fill="%s"/>' % (px(x), py(y), col))
    p.append('<text x="%.1f" y="%d" text-anchor="middle" font-size="9" fill="%s">%s</text>'
             % ((left + w - right) / 2.0, h - 6, INK, xlab))
    p.append('<text x="0" y="0" font-size="8.4" fill="%s" text-anchor="middle" transform="translate(13,%.1f) rotate(-90)">%s</text>' % (INK, (top + h - bot) / 2.0, ylab))
    lx = left + 8
    for name, pts, col in series:
        p.append('<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="2"/>' % (lx, top - 12, lx + 14, top - 12, col))
        p.append('<text x="%d" y="%d" font-size="8.4" fill="%s">%s</text>' % (lx + 18, top - 9, INK, name))
        lx += 30 + 6.4 * len(name)
    return _svg(w, h, "".join(p))


def well(labels, casing=(0.0, 0.70), screen=(0.70, 0.94), cement=(0.0, 0.45),
         plugs=(), w=310, h=280):
    top, bot = 34, h - 16
    cx = w * 0.58
    half = 24
    p = []

    def y(fr):
        return top + (bot - top) * fr

    p.append('<line x1="12" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="1.5"/>' % (top, w - 12, top, INK))
    p.append('<text x="%d" y="%d" font-size="9" fill="%s" text-anchor="end">سطح الأرض</text>' % (w - 14, top - 8, GREY))
    p.append('<rect x="%.1f" y="%d" width="%.1f" height="%.1f" fill="#f2f6f6"/>' % (cx - half, top, 2 * half, bot - top))
    p.append('<line x1="%.1f" y1="%d" x2="%.1f" y2="%d" stroke="%s" stroke-width="1.2"/>' % (cx - half, top, cx - half, bot, INK))
    p.append('<line x1="%.1f" y1="%d" x2="%.1f" y2="%d" stroke="%s" stroke-width="1.2"/>' % (cx + half, top, cx + half, bot, INK))
    c0, c1 = casing
    p.append('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="none" stroke="%s" stroke-width="2.4"/>'
             % (cx - half + 5, y(c0), 2 * half - 10, y(c1) - y(c0), ACC))
    m0, m1 = cement
    p.append('<rect x="%.1f" y="%.1f" width="5" height="%.1f" fill="%s" opacity="0.55"/>' % (cx - half, y(m0), y(m1) - y(m0), GREY))
    p.append('<rect x="%.1f" y="%.1f" width="5" height="%.1f" fill="%s" opacity="0.55"/>' % (cx + half - 5, y(m0), y(m1) - y(m0), GREY))
    s0, s1 = screen
    p.append('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="url(#scr)" stroke="%s" stroke-width="1.6"/>'
             % (cx - half + 8, y(s0), 2 * half - 16, y(s1) - y(s0), INK))
    for fr in plugs:
        p.append('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="%s" opacity="0.85"/>'
                 % (cx - half + 4, y(fr[0]), 2 * half - 8, y(fr[1]) - y(fr[0]), '#8a6b3a'))
    lx = 14
    for fr, txt in labels:
        p.append('<line x1="%d" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="0.8" stroke-dasharray="3,2"/>'
                 % (lx + 4, y(fr), cx - half, y(fr), GREY))
        p.append('<text x="%d" y="%.1f" font-size="8.5" fill="%s">%s</text>' % (lx, y(fr) - 3, INK, txt))
    defs = ('<defs><pattern id="scr" width="6" height="6" patternUnits="userSpaceOnUse">'
            '<rect width="6" height="6" fill="#ffffff"/>'
            '<line x1="0" y1="0" x2="6" y2="6" stroke="%s" stroke-width="1"/></pattern></defs>' % ACC)
    return _svg(w, h, defs + "".join(p))


# ---------------- أشكال الفصول ----------------
def _f3():
    a = flow(["مضخة الطين", "عمود الحفر", "الدقاق", "الفراغ الحلقي",
              "المناخل الهزازة", "خزان السوائل"])
    P = [("1.05", 20.6), ("1.15", 22.6), ("1.25", 24.5), ("1.35", 26.5), ("1.45", 28.4)]
    b = bars([("%s g/cm3" % k, v) for k, v in P])
    return [("دائرة سوائل الحفر من المضخة إلى الخزان: كل عنصر يعمل فقط لأن الذي قبله يعمل", a, ""),
            ("الضغط الهيدروستاتيكي عند عمق 2000 m لخمس كثافات، بالميغاباسكال (حساب مباشر من ρ g h)", b,
             "القيم محسوبة لا مقروءة من مصدر")]


def _f4():
    b = bars([("عمق 500 m", 122.6), ("عمق 1000 m", 245.3), ("عمق 1500 m", 367.9), ("عمق 2000 m", 490.5)])
    c = curve([("ضغط المضخة", [(6, 92), (10, 88), (14, 82), (18, 73), (22, 61), (26, 44)], ACC)],
              "معدل التدفق L/s", "bar", xticks=(6, 14, 22, 26), yticks=(0, 40, 80))
    return [("وزن قطار الحفر في الهواء (kN) عند أربعة أعماق، بأنبوب 25 kg/m (افتراضية)", b, ""),
            ("ضغط المضخة اللازم مقابل معدل التدفق: الفقد يرتفع تربيعيًّا مع السرعة (منحنى توضيحي)", c, "")]


def _f5():
    wl = well([(0.0, "الغلاف السطحي"), (0.30, "السمنت"), (0.70, "رأس المصافي"), (0.94, "قاع البئر")],
              casing=(0.0, 0.70), screen=(0.70, 0.94), cement=(0.0, 0.45))
    b = bars([("20 L/s", 12.0), ("30 L/s", 18.0), ("40 L/s", 24.0)])
    return [("مقطع تصميم بئر: غلاف سطحي، غلاف إنتاج، سمنت، ومصافي في طبقة الإنتاج", wl, ""),
            ("سرعة دخول الماء إلى المصافي (m/h) عند مساحة ترشيح 6 m2 (افتراضية)", b, "")]


def _f6():
    b = bars([("6.5 mm", 21.4), ("7.5 mm", 26.9), ("8.5 mm", 32.1), ("9.5 mm", 37.6)])
    fl = flow(["الضغوط المتوقعة", "اختيار درجة المواسير", "حساب السماكة",
               "فحص الانفجار والانهيار", "اعتماد القطار"])
    return [("ضغط الانفجار المحسوب (MPa) لأربع سماكات في ماسورة 7 بوصة (افتراضية)", b, ""),
            ("مسار قرار اختيار مواسير التغليف قبل الحفر", fl, "")]


def _f7():
    c = curve([("العينة أ", [(0.10, 4), (0.20, 12), (0.35, 31), (0.50, 52), (0.75, 74), (1.00, 89), (1.50, 98)], ACC)],
              "قطر الحبيبة mm", "% عابر", xticks=(0.1, 0.5, 1.0, 1.5), yticks=(0, 50, 100))
    b = bars([("0.50 mm", 0.83), ("0.75 mm", 1.25), ("1.00 mm", 1.67)])
    return [("منحنى تحليل حبيبي لعينة رمل: النسبة العابرة لكل مقاس (بيانات افتراضية)", c, ""),
            ("ثلاث فتحات مصفاة مرشحة ونسبة كل فتحة إلى d50 للعينة (d50 = 0.60 mm)", b, "")]


def _f8():
    fl = flow(["حفر القطر السطحي", "إنزال الغلاف السطحي", "التسميت حتى السطح",
               "انتظار الشك", "اختبار السطح", "متابعة الحفر"])
    b = bars([("w/c = 0.40", 6), ("w/c = 0.46", 8), ("w/c = 0.52", 11), ("w/c = 0.58", 15)])
    return [("تسلسل الغلاف السطحي والتسميت قبل متابعة الحفر", fl, ""),
            ("زمن الشك (ساعة) مقابل نسبة الماء إلى السمنت (بيانات افتراضية)", b, "")]


def _f9():
    b = bars([("بئر أ", 50), ("بئر ب", 58), ("بئر ج", 24)])
    fl = flow(["التطهير بالماء", "التحريك الميكانيكي", "الغسل بالهواء", "الحمض عند اللزوم", "قياس التصرف"])
    return [("زيادة التصرف بعد التطوير (%) في ثلاثة آبار (بيانات افتراضية)", b, ""),
            ("تسلسل تطوير البئر: كل خطوة تُقاس قبل الانتقال إلى التالية", fl, "")]


def _f10():
    b = bars([("تراكم ميكانيكي", 35), ("تكلس كيميائي", 20), ("دخول رمل", 15), ("تآكل الغلاف", 10)])
    fl = flow(["تشخيص السبب", "تصوير البئر", "اختيار العلاج", "التنفيذ", "إعادة القياس"])
    return [("فقد التصرف على خمس سنوات (%) بحسب السبب في أربعة آبار (بيانات افتراضية)", b, ""),
            ("مسار إعادة تأهيل البئر من التشخيص إلى القياس بعد العلاج", fl, "")]


def _f11():
    wl = well([(0.18, "سدادة عليا"), (0.62, "سدادة عبر الطبقة"), (0.90, "قاع الإغلاق")],
              casing=(0.0, 0.92), screen=(0.80, 0.92), cement=(0.0, 0.30),
              plugs=((0.16, 0.22), (0.60, 0.66), (0.88, 0.93)))
    fl = flow(["تحديد الطبقات", "سدادة سمنت", "فحص الضغط", "قطع الغلاف", "سدادة سطحية", "توثيق الإغلاق"])
    return [("توزيع سدادات السمنت في بئر يُغلق: كل سدادة تعزل نطاقًا محددًا", wl, ""),
            ("تسلسل إغلاق البئر من تحديد الطبقات إلى التوثيق", fl, "")]


def _f12():
    c = curve([("منحنى المضخة", [(10, 78), (20, 70), (30, 58), (40, 41), (46, 26)], ACC),
               ("منحنى النظام", [(10, 22), (20, 34), (30, 52), (40, 76), (46, 95)], '#8a6b3a')],
              "التصرف L/s", "H (m)", xticks=(10, 20, 30, 40), yticks=(0, 40, 80))
    b = bars([("20 L/s", 15), ("30 L/s", 22), ("40 L/s", 30), ("50 L/s", 40)])
    return [("تقاطع منحنى المضخة مع منحنى النظام يحدد نقطة التشغيل (منحنيات توضيحية)", c, ""),
            ("القدرة المطلوبة (kW) عند أربعة تصرفات، برفع 60 m وكفاءة 0.62 (حساب مباشر)", b, "")]


def _f13():
    fl = flow(["سجل الحفر اليومي", "سجل البئر النهائي", "تقرير الإنجاز", "ملف التشغيل", "الأرشيف"])
    b = bars([("سجل الحفر", 40), ("سجل البئر", 12), ("تقرير الإنجاز", 8), ("ملف التشغيل", 25), ("ملخص الأرشيف", 3)])
    return [("مسار المخرجات الهندسية من اليومي إلى الأرشيف", fl, ""),
            ("حجم كل مخرج بعدد الصفحات في حالة نموذجية (افتراضية)", b, "")]


def _f14():
    fl = flow(["خطة الفحص", "التنفيذ", "تسجيل النتيجة", "التصحيح", "إغلاق البند"])
    b = bars([("سوائل الحفر", 4), ("الغلاف", 2), ("التسميت", 6), ("المصافي", 1), ("المضخة", 3)])
    return [("حلقة الجودة: لا يُغلق بند قبل تسجيل نتيجته وتصحيح ما يخرج عن الحد", fl, ""),
            ("بنود فحص مفتوحة بعد ثلاثين يومًا بحسب البند (بيانات افتراضية)", b, "")]


FIGS = {3: _f3, 4: _f4, 5: _f5, 6: _f6, 7: _f7, 8: _f8, 9: _f9, 10: _f10, 11: _f11, 12: _f12, 13: _f13, 14: _f14}


def extra(ctx, n):
    fn = FIGS.get(n)
    if not fn:
        return ""
    out = []
    for cap, svg, note in fn():
        out.append(ctx.F(cap, svg, note))
    return "\n".join(out)
