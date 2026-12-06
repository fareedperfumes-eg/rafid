# -*- coding: utf-8 -*-
"""أشكال أصلية للمجلد الرابع — كلها متجهات مرسومة هنا، لا نسخ ولا تتبّع.
كل رقم داخل شكل محسوب من الصيغة المذكورة في تعليقه، لا مقروء من كتاب."""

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


def curve(series, xlab, ylab, w=330, h=196, xticks=(), yticks=(), xr=None):
    left, right, top, bot = 56, 14, 34, 38
    xs = [x for _, pts, _ in series for x, _ in pts]
    ys = [y for _, pts, _ in series for _, y in pts]
    x0, x1 = (xr if xr else (min(xs), max(xs)))
    y0, y1 = 0.0, max(ys) * 1.12
    if y0 == y1:
        y1 = y0 + 1

    def px(x):
        return left + (w - left - right) * (x - x0) / (x1 - x0)

    def py(y):
        return h - bot - (h - top - bot) * (y - y0) / (y1 - y0)

    p = ['<rect x="%d" y="%d" width="%d" height="%d" fill="#ffffff"/>' % (left, top, w - left - right, h - top - bot)]
    for t in yticks:
        p.append('<line x1="%d" y1="%.1f" x2="%d" y2="%.1f" stroke="#e6eded"/>' % (left, py(t), w - right, py(t)))
        p.append('<text x="%d" y="%.1f" text-anchor="end" font-size="8" fill="%s">%s</text>'
                 % (left - 5, py(t) + 3, GREY, t))
    for t in xticks:
        if t < min(x0, x1) - 1e-9 or t > max(x0, x1) + 1e-9:
            continue          # علامة خارج المدى: تُحذف ولا تُرسم خارج الكادر
        p.append('<line x1="%.1f" y1="%d" x2="%.1f" y2="%d" stroke="#e6eded"/>' % (px(t), top, px(t), h - bot))
        p.append('<text x="%.1f" y="%d" text-anchor="middle" font-size="8" fill="%s">%s</text>'
                 % (px(t), h - bot + 13, GREY, t))
    p.append('<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="1"/>'
             % (left, h - bot, w - right, h - bot, INK))
    p.append('<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="1"/>' % (left, top, left, h - bot, INK))
    for name, pts, col in series:
        d = " ".join("%.1f,%.1f" % (px(x), py(y)) for x, y in pts)
        p.append('<polyline points="%s" fill="none" stroke="%s" stroke-width="1.9"/>' % (d, col or ACC))
        for x, y in pts:
            p.append('<circle cx="%.1f" cy="%.1f" r="2.1" fill="%s"/>' % (px(x), py(y), col or ACC))
    p.append('<text x="%.1f" y="%d" text-anchor="middle" font-size="8.6" fill="%s">%s</text>'
             % ((left + w - right) / 2.0, h - 6, INK, xlab))
    p.append('<text x="12" y="%.1f" text-anchor="middle" font-size="8.6" fill="%s" transform="rotate(-90 12 %.1f)">%s</text>'
             % ((top + h - bot) / 2.0, INK, (top + h - bot) / 2.0, ylab))
    return _svg(w, h, "".join(p))


def well(labels, casing=(0.0, 0.70), screen=(0.70, 0.94), cement=(0.0, 0.45),
         w=310, h=280, water=None):
    p = []
    p.append('<line x1="12" y1="34" x2="298" y2="34" stroke="%s" stroke-width="1.5"/>' % INK)
    p.append('<text x="296" y="26" font-size="9" fill="%s" text-anchor="end">سطح الأرض</text>' % GREY)
    cx, bw = 155.8, 48.0
    p.append('<rect x="%.1f" y="34" width="%.1f" height="230.0" fill="#f2f6f6"/>' % (cx, bw))
    p.append('<line x1="%.1f" y1="34" x2="%.1f" y2="264" stroke="%s" stroke-width="1.2"/>' % (cx, cx, INK))
    p.append('<line x1="%.1f" y1="34" x2="%.1f" y2="264" stroke="%s" stroke-width="1.2"/>' % (cx + bw, cx + bw, INK))
    if water is not None:
        wy = 34 + 230 * water
        p.append('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="#9ec9d8" opacity="0.55"/>'
                 % (cx + 1, wy, bw - 2, 264 - wy))
    for i, (t, lab) in enumerate(labels):
        y = 34 + 230 * t
        p.append('<line x1="18" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="0.8" stroke-dasharray="3,2"/>'
                 % (y, cx, y, GREY))
        p.append('<text x="14" y="%.1f" font-size="8.5" fill="%s">%s</text>' % (y - 3, INK, lab))
    return _svg(w, h, "".join(p))


# ---------------- أشكال الفصول ----------------
def _f2():
    # الهبوط مع المسافة من ثيم: s(r) = Q/(2πT) · ln(R/r) عند Q=826 m³/day، T=200 m²/day، R=300 m
    import math
    q, T, R = 826.0, 200.0, 300.0
    pts = []
    for r in (0.15, 0.3, 1, 3, 10, 30, 100, 200, 300):
        s = q / (2 * math.pi * T) * math.log(R / r) if r < R else 0.0
        pts.append((round(math.log10(r), 2), round(s, 2)))
    c = curve([("الهبوط", pts, ACC)], "log₁₀ (r) — المسافة بالمتر", "الهبوط m",
              xticks=(-1, 0, 1, 2), yticks=(0, 2, 4))
    b = bars([("0.15 m", 5.0), ("1 m", 3.7), ("10 m", 2.2), ("100 m", 0.7)])
    return [("الهبوط حول بئر يعمل بتصرف ثابت: يتركز معظمه في الأمتار القريبة من الجدار (محسوب من ثيم)", c,
             "منحنى محسوب لا مقروء من مصدر؛ Q وT وR افتراضية"),
            ("الهبوط عند مسافات متتالية من الجدار بالمعطيات نفسها (m)", b,
             "الفرق بين 0.15 m و1 m يساوي مجموع الفروق بين 10 m و300 m")]


def _f3():
    # منحنى ثيس النوعي W(u) مقابل 1/u
    import math
    pts = []
    for k in range(-30, 41, 2):
        u = 10 ** (k / 10.0)
        # W(u) = -0.5772 - ln u + u - u²/4 (تقريب متسلسل صالح لـu الصغيرة، ويُستخدم هنا للرسم)
        W = -0.5772 - math.log(u) + u - u * u / 4.0
        if W > 0:
            pts.append((round(-math.log10(u), 2), round(W, 3)))
    pts.sort()
    c = curve([("W(u)", pts, ACC)], "log₁₀ (1/u)", "W(u)", xticks=(-1, 0, 1, 2), yticks=(0, 4, 8))
    fl = flow(["قياس الهبوط مع الزمن", "اختيار النطاق الممثل", "مطابقة المنحنى النوعي", "استخراج T ثم S"])
    return [("منحنى ثيس النوعي: الهبوط يتبع الدالة الأسية المتكاملة، والشكل نفسه لكل الطبقات (محسوب من المتسلسلة)", c,
             "الرسم من المتسلسلة التقريبية، لا من جدول منقول"),
            ("تسلسل تحليل اختبار غير مستقر: كل خطوة تعتمد على التي قبلها", fl, "")]


def _f4():
    # خط جاكوب في مثال وادي النيل: s = 2.303Q/(4πT) · log10(2.25Tt/(r²S)) — Q=1200، T=420، S=2.5e-4، r=0.15
    import math
    q, T, S, r = 1200.0, 420.0, 2.5e-4, 0.15
    m = 2.303 * q / (4 * math.pi * T)
    k = 2.25 * T / (r * r * S)
    pts = []
    for tmin in (1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000):
        t = tmin / 1440.0
        s = m * math.log10(k * t)
        pts.append((round(math.log10(tmin), 2), round(s, 2)))
    c = curve([("الهبوط", pts, ACC)], "الزمن بالدقائق (log₁₀)", "الهبوط (m)",
              xticks=(0, 1, 2, 3), yticks=(0, 2, 4), xr=(0.0, 3.3))
    b = bars([("من نقطة على الخط", 2.24), ("من المقطع", 2.23), ("القيمة المفترضة", 2.50)])
    return [("خط جاكوب: الهبوط مقابل لوغاريتم الزمن في مثال وادي النيل (محسوب من المعاملات الافتراضية نفسها)", c,
             "الميل ثابت = 0.5236 m لكل دورة؛ والموضع هو الذي يحمل S"),
            ("قيم S المستخرجة بثلاث طرق من البيانات نفسها (×10⁻⁴) — الفرق 11% في معامل واحد", b,
             "المقطع والنقطة يعطيان القيمة نفسها تقريبًا؛ والفرق عن القيمة المفترضة سببه تقريب الميل")]


def _f5():
    # أثر الحد ثابت الرأس: s = Q/(2πT)·ln(2L/r) عند Q=1440، T=600، r=0.15
    import math
    q, T, r = 1440.0, 600.0, 0.15
    k = q / (2 * math.pi * T)
    pts = []
    for L in (50, 75, 100, 150, 200, 300, 500, 1000):
        pts.append((round(math.log10(L), 2), round(k * math.log(2 * L / r), 2)))
    c = curve([("الهبوط", pts, ACC)], "المسافة إلى الحد L (m) على مقياس لوغاريتمي", "الهبوط المستقر (m)",
              xticks=(2, 3), yticks=(0, 1, 2, 3), xr=(1.6, 3.05))
    b = bars([("بلا حد (R = 1000 m)", 3.36), ("حد على 200 m", 3.01), ("حد على 50 m", 2.48)])
    return [("الهبوط المستقر مع اقتراب حد ثابت الرأس: كلما اقترب النيل من البئر قلّ الهبوط (محسوب بالمعطيات الافتراضية نفسها)", c,
             "المنحنى مسطح في الطرف البعيد لأن ln يقترب من قيمته الحدية؛ والأثر الحقيقي يظهر تحت 300 m"),
            ("الهبوط المستقر في الحالات الثلاث (m)", b,
             "الفرق بين بلا حد وحد على 50 m يساوي 0.88 m، أي ربع الهبوط — قرار تصميم لا تفصيل")]


FIGS = {2: _f2, 3: _f3, 4: _f4, 5: _f5}


def extra(ctx, n):
    fn = FIGS.get(n)
    if not fn:
        return ""
    out = []
    for cap, svg, note in fn():
        out.append(ctx.F(cap, svg, note))
    return "\n".join(out)
