# -*- coding: utf-8 -*-
import math, os
import figs
from figs import *


def fig_plant_flow():
    s = Svg(760, 400)
    s.ar(380, 24, "المسار الكامل من مياه البحر إلى مياه الشرب", 16, NAVY, weight="700")
    s.en(380, 41, "Seawater-to-drinking-water process chain (SWRO plant, block diagram)", 10)
    bw, bh, gx = 138, 58, 36
    xs = [30 + i * (bw + gx) for i in range(4)]
    y1, y2 = 66, 238
    row1 = [("مأخذ مياه البحر", "1. Intake", PALE), ("الغربلة", "2. Screening", PALE), ("المعالجة الأولية", "3. Pretreatment", PALE), ("مرشحات الخرطوشة", "4. Cartridge filters", PALE)]
    row2 = [("مضخة الضغط العالي", "5. HP pump (+ERD)", "#FBE9C6"), ("أغشية التناضح العكسي", "6. RO membranes", "#D3EEF4"), ("المعالجة اللاحقة", "7. Post-treatment", "#E5F3E6"), ("التخزين والتوزيع", "8. Storage & distribution", "#E5F3E6")]
    # row 1 flows right-to-left (Arabic reading direction)
    for i, (a, e, f) in enumerate(row1):
        s.box(xs[3 - i], y1, bw, bh, a, e, f, arsize=13)
    for i in range(3):
        xa = xs[3 - i]
        s.line(xa, y1 + bh / 2, xa - gx, y1 + bh / 2, NAVY, 2.4, "ar")
    # drop from cartridge (leftmost) to HP pump (leftmost of row 2)
    s.line(xs[0] + bw / 2, y1 + bh, xs[0] + bw / 2, y2, NAVY, 2.4, "ar")
    for i, (a, e, f) in enumerate(row2):
        s.box(xs[i], y2, bw, bh, a, e, f, arsize=12.5)
    for i in range(3):
        s.line(xs[i] + bw, y2 + bh / 2, xs[i + 1], y2 + bh / 2, NAVY, 2.4, "ar")
    # chemical band
    s.rect(200, 150, 530, 52, "#FFF8E8", SAND, 1.3, 6)
    s.ar(465, 168, "حقن الكيماويات: هيبوكلوريت · مخثّر · حمض · مانع ترسّب · بيسلفيت · قلوي/CO₂ · كلور نهائي", 11.5)
    s.en(465, 184, "chemical dosing: hypochlorite, coagulant, acid, antiscalant, SBS, alkali/CO₂, final chlorine", 8.8)
    for x in [xs[2] + bw / 2, xs[1] + 0]:
        pass
    s.line(xs[2] + bw / 2, 150, xs[2] + bw / 2, y1 + bh, SAND, 2, "ar", "5,3")
    s.line(xs[1] + bw / 2 + 0, 202, xs[1] + bw / 2, y2, SAND, 2, "ar", "5,3")
    s.line(xs[2] + bw / 2 + 0, 202, xs[2] + bw / 2, y2, SAND, 2, "ar", "5,3")
    # brine
    s.line(xs[1] + bw / 2, y2 + bh, xs[1] + bw / 2, 330, RED, 2.4, "arr")
    s.box(xs[1] - 10, 330, bw + 20, 44, "المحلول الملحي المركّز", "to ERD → outfall", "#F7DAD6", RED, 12)
    s.ar(xs[3] + bw / 2, 340, "مياه الشرب إلى الشبكة", 12, GREEN, weight="700")
    s.line(xs[3] + bw / 2, y2 + bh, xs[3] + bw / 2, 322, GREEN, 2.4, "ar")
    return s.render()


def fig_salinity_scale():
    s = Svg(760, 290)
    s.ar(380, 22, "مقياس الملوحة: من المياه العذبة إلى مياه البحر", 15, NAVY, weight="700")
    s.en(380, 38, "Salinity scale of natural waters (TDS, mg/L, logarithmic axis)", 10)
    x0, w, y = 60, 650, 90
    def X(v): return x0 + (math.log10(v) - 2) / (5 - 2) * w
    zones = [(100, 1000, "#CFEBD6", "مياه عذبة", "Fresh < 1,000"), (1000, 10000, "#FBE9C6", "مياه مالحة", "Brackish 1,000–10,000"),
             (10000, 30000, "#F5D6B0", "مالحة جدًّا", "Saline 10,000–30,000"), (30000, 50000, "#B9DCEB", "", "")]
    for a, b, f, ar_, en_ in zones:
        s.rect(X(a), y, X(b) - X(a), 56, f, NAVY, 1.2, 0)
        if ar_:
            s.ar((X(a) + X(b)) / 2, y + 26, ar_, 12.5); s.en((X(a) + X(b)) / 2, y + 44, en_, 9)
    s.ar((X(30000) + X(50000)) / 2 + 20, y - 8, "مياه البحر", 12.5, NAVY, weight="700"); s.en((X(30000) + X(50000)) / 2 + 20, y + 5, "Seawater 30,000–45,000", 8.5, NAVY)
    s.line(x0, y + 56, x0 + w, y + 56, INK, 1.5)
    for v in [100, 1000, 10000, 100000]:
        s.line(X(v), y + 56, X(v), y + 64, INK, 1.2); s.en(X(v), y + 78, f"{v:,}", 10, INK)
    s.ar(380, y + 100, "إجمالي المواد الذائبة TDS (ملغم/لتر، مقياس لوغاريتمي)", 12)
    marks = [(500, "نهر النيل (تقريبًا)", "Nile ~200–500", 0), (3000, "مياه جوفية مالحة نمطية", "typical brackish well", 1), (38500, "البحر المتوسط", "Med. ~38,000–39,000", 0), (45000, "الخليج العربي", "Gulf ~43,000–46,000", 1)]
    for v, ar_, en_, lv in marks:
        yy = y + 128 + lv * 36
        s.line(X(v), y + 56, X(v), yy - 14, RED, 1.2, dash="3,3"); s.circle(X(v), y + 56, 3.5, RED, RED, 1)
        s.ar(X(v), yy, ar_, 11, RED); s.en(X(v), yy + 12, en_, 8.5)
    return s.render()


def fig_properties():
    s = Svg(760, 300)
    s.ar(380, 20, "خصائص الماء النقي مع درجة الحرارة", 15, NAVY, weight="700")
    s.en(380, 36, "Pure water properties vs temperature (standard reference data; see references)", 9.5)
    T = [0, 10, 20, 30, 40, 50]
    rho = [999.84, 999.70, 998.21, 995.65, 992.22, 988.04]
    mu = [1.792, 1.307, 1.002, 0.797, 0.653, 0.547]
    pv = [(0, .611), (20, 2.34), (40, 7.38), (60, 19.9), (80, 47.4), (100, 101.3)]
    w, h, y0 = 190, 160, 70
    xs = [60, 310, 560]
    figs_axes = chart_axes
    def ax(x, xr, yr, xt, yt, yar, yen):
        chart_axes(s, x, y0, w, h, xr[0], xr[1], yr[0], yr[1], xt, yt, "", yar, "", yen)
        s.en(x + w / 2, y0 + h + 34, "T (°C)", 11, INK)
    ax(xs[0], (0, 50), (986, 1000), [0, 10, 20, 30, 40, 50], [986, 990, 994, 998], "الكثافة", "ρ (kg/m³)")
    curve(s, xs[0], y0, w, h, 0, 50, 986, 1000, list(zip(T, rho)), TEAL)
    ax(xs[1], (0, 50), (0.4, 1.9), [0, 10, 20, 30, 40, 50], [0.5, 1.0, 1.5], "اللزوجة", "μ (mPa·s)")
    curve(s, xs[1], y0, w, h, 0, 50, 0.4, 1.9, list(zip(T, mu)), ORANGE)
    ax(xs[2], (0, 100), (0, 110), [0, 20, 40, 60, 80, 100], [0, 25, 50, 75, 100], "ضغط البخار", "Pv (kPa)")
    curve(s, xs[2], y0, w, h, 0, 100, 0, 110, pv, RED)
    return s.render()


def fig_carbonate():
    out = figs.fig_carbonate()
    return out.replace("مياه البحر الطبيعية pH ≈ 8.1", "مياه البحر الطبيعية").replace('y="70"', 'y="150"')


def fig_sdi():
    s = Svg(760, 300)
    s.ar(380, 20, "اختبار مؤشر كثافة الطمي (SDI) وفق معيار ASTM D4189", 15, NAVY, weight="700")
    s.en(380, 36, "Silt Density Index test rig: 0.45 µm / 47 mm filter at constant 207 kPa (30 psi)", 10)
    s.box(30, 90, 110, 60, "عينة التغذية", "Feed sample", PALE)
    s.box(180, 96, 90, 48, "منظّم ضغط", "Regulator", "#FBE9C6")
    s.circle(315, 120, 20, "white", NAVY, 2); s.en(315, 124, "P", 13, NAVY, weight="700")
    s.ar(315, 160, "مقياس الضغط", 10.5); s.en(315, 173, "207 kPa", 9)
    s.rect(370, 90, 90, 60, "#D3EEF4", NAVY, 2, 3)
    s.line(370, 120, 460, 120, TEAL, 6)
    s.ar(415, 82, "حامل المرشّح", 11); s.en(415, 170, "0.45 µm, 47 mm", 9)
    s.box(520, 96, 110, 48, "مخبار مدرّج", "500 mL cylinder", "white")
    for (x1, x2) in [(140, 180), (270, 295), (335, 370), (460, 520)]:
        s.line(x1, 120, x2, 120, NAVY, 2.2, "ar")
    s.rect(60, 195, 640, 92, "#F5F8F9", LGRAY, 1, 6)
    s.en(380, 220, "SDI = [ 1 − (t1 / t2) ] × 100 / T", 15, NAVY, weight="700")
    s.ar(380, 243, "t1 = زمن جمع أول 500 مل  |  t2 = زمن جمع 500 مل بعد مرور T دقيقة (عادةً 15)", 11.5)
    s.ar(380, 262, "T = الزمن الكلي بين القياسين بالدقيقة", 11.5)
    s.ar(380, 281, "إن تعذّر جمع 500 مل خلال 15 دقيقة فالمرشّح مسدود جدًّا ويُقطع الاختبار", 11, RED)
    return s.render()


def fig_filtration_spectrum():
    s = Svg(760, 400)
    s.ar(380, 20, "طيف الترشيح: الأحجام النموذجية للملوثات وحدود العمليات", 15, NAVY, weight="700")
    s.en(380, 36, "Filtration spectrum (typical size ranges, µm, log scale; indicative only)", 10)
    x0, w, y0 = 60, 660, 54
    def X(v): return x0 + (math.log10(v) - (-4)) / (3 - (-4)) * w
    for v in [1e-4, 1e-3, 1e-2, 1e-1, 1, 10, 100, 1000]:
        s.line(X(v), y0, X(v), y0 + 310, LGRAY, 0.8); s.en(X(v), y0 + 326, f"{v:g}", 10, INK)
    s.ar(380, y0 + 346, "الحجم (µm)", 11.5)
    rows = [("أيونات ذائبة", "dissolved ions", 1e-4, 1e-3, NAVY), ("عضويات صغيرة / حمض هيوميك", "small organics, humics", 1e-3, 1e-2, "#8E5BA8"), ("فيروسات", "viruses", 0.02, 0.3, ORANGE),
            ("بكتيريا", "bacteria", 0.3, 10, GREEN), ("طحالب وغرويات", "algae, colloids", 1, 100, TEAL), ("رمل وطمي", "silt, sand", 5, 1000, SAND)]
    for i, (a, e, lo, hi, c) in enumerate(rows):
        y = y0 + 6 + i * 26
        s.rect(X(lo), y, X(hi) - X(lo), 10, c, c, 0, 2)
        right = X(hi) < 520
        tx = X(hi) + 8 if right else X(lo) - 8
        s.ar(tx, y + 9, a, 10.5, INK, "start" if right else "end")
        s.en(tx, y + 20, e, 8.5, GRAY, "start" if right else "end")
    s.ar(380, y0 + 175, "عمليات الفصل", 12, NAVY, weight="700")
    procs = [("تناضح عكسي (RO)", 1e-4, 1e-3, RED), ("ترشيح نانوي (NF)", 1e-3, 1e-2, ORANGE), ("ترشيح فائق (UF)", 0.01, 0.1, GREEN), ("ترشيح دقيق (MF)", 0.1, 10, TEAL), ("مرشحات الوسائط والخرطوشة", 5, 1000, GRAY)]
    for i, (a, lo, hi, c) in enumerate(procs):
        y = y0 + 190 + i * 24
        s.rect(X(lo), y, X(hi) - X(lo), 14, "white", c, 2.2, 2)
        right = X(hi) < 520
        s.ar(X(hi) + 8 if right else X(lo) - 8, y + 12, a, 11, c, "start" if right else "end", "700")
    return s.render()


def fig_media_filter():
    s = Svg(760, 330)
    s.ar(380, 20, "مرشّح وسائط ضغطي ثنائي الوسط: وضع الترشيح والغسيل العكسي", 15, NAVY, weight="700")
    s.en(380, 36, "Dual-media pressure filter: service mode and backwash mode", 10)
    for x0, ar_, en_, down in [(110, "وضع الترشيح", "Service (downflow)", True), (460, "غسيل عكسي", "Backwash (upflow)", False)]:
        top, bot = 90, 250
        s.rect(x0, top, 190, bot - top, "#F3FAFC", NAVY, 3, 30)
        s.add(f'<rect x="{x0+3}" y="{top+55}" width="184" height="34" fill="#555E66" opacity=".88"/>')
        s.add(f'<rect x="{x0+3}" y="{top+89}" width="184" height="36" fill="#E7D3A4"/>')
        s.add(f'<rect x="{x0+3}" y="{top+125}" width="184" height="14" fill="#A6A6A6"/>')
        s.ar(x0 + 95, top + 36, "ماء فوق الوسط (free board)", 10, TEAL)
        s.ar(x0 + 95, bot + 22, ar_, 12.5, NAVY, weight="700"); s.en(x0 + 95, bot + 37, en_, 9.5)
        if down:
            s.line(x0 + 95, 48, x0 + 95, top + 20, TEAL, 4, "arb"); s.ar(x0 + 60, 56, "تغذية", 10.5, TEAL, "end")
            s.line(x0 + 95, bot - 12, x0 + 95, bot + 0, TEAL, 0)
            s.line(x0 + 95, bot, x0 + 95, bot + 0, TEAL, 0)
            s.line(x0 + 175, bot - 20, x0 + 230, bot - 20, TEAL, 4, "arb"); s.ar(x0 + 232, bot - 28, "مرشّح", 10.5, TEAL, "start")
        else:
            s.line(x0 - 40, bot - 20, x0 + 20, bot - 20, ORANGE, 4, "arb"); s.ar(x0 - 42, bot - 28, "ماء الغسيل", 10.5, ORANGE, "end")
            s.line(x0 + 95, top + 30, x0 + 95, 52, ORANGE, 4, "arb"); s.ar(x0 + 100, 60, "تصريف الغسيل", 10.5, ORANGE, "start")
        s.ar(x0 - 6, top + 76, "أنثراسايت", 9.5, INK, "end"); s.ar(x0 - 6, top + 110, "رمل", 9.5, INK, "end"); s.ar(x0 - 6, top + 136, "حصى", 9.5, INK, "end")
    s.ar(380, 318, "الأنثراسايت الأخف في الأعلى والرمل الأثقل أسفله، فيحتجز المرشّح الجسيمات على عمق الطبقة كلها", 11, GRAY)
    return s.render()


def fig_ro_three():
    import random
    s = Svg(760, 320)
    s.ar(380, 20, "التناضح الطبيعي والاتزان والتناضح العكسي", 15, NAVY, weight="700")
    s.en(380, 36, "Osmosis, equilibrium and reverse osmosis", 10)
    panels = [(25, "1) تناضح طبيعي", "Osmosis: P ≈ 0, water → salty side", (95, 60)),
              (270, "2) اتزان", "Equilibrium: ΔP = Δπ", (75, 75)),
              (515, "3) تناضح عكسي", "RO: ΔP > Δπ, water → fresh side", (50, 100))]
    for k, (x0, ar_, en_, (ll_off, lr_off)) in enumerate(panels):
        w, h, y = 220, 180, 90
        mid = x0 + w / 2
        ll, lr = y + [60, 82, 105][k], y + [105, 82, 55][k]
        # fresh left, salty right: osmosis => right level rises (left lower).  RO => right level pushed down? show piston instead
        if k == 0: ll, lr = y + 95, y + 62
        if k == 1: ll, lr = y + 85, y + 62
        if k == 2: ll, lr = y + 62, y + 95
        s.rect(x0, y, w, h, "white", NAVY, 2, 2)
        s.rect(x0 + 2, ll, w / 2 - 4, y + h - ll - 2, "#D7EEF5", "none", 0, 0)
        s.rect(mid + 2, lr, w / 2 - 4, y + h - lr - 2, "#A7CFE3", "none", 0, 0)
        s.line(mid, y, mid, y + h, NAVY, 3.5, dash="4,3")
        random.seed(k * 7)
        for _ in range(11):
            s.circle(mid + 12 + random.random() * (w / 2 - 24), lr + 12 + random.random() * (y + h - lr - 26), 3.2, NAVY, NAVY, 0.5)
        s.ar(x0 + w / 4, y - 8, "ماء عذب", 10.5, TEAL); s.ar(x0 + 3 * w / 4, y - 8, "محلول ملحي", 10.5, NAVY)
        s.ar(mid, y + h + 22, ar_, 12.5, NAVY, weight="700"); s.en(mid, y + h + 37, en_, 9)
        if k == 0: s.line(mid - 40, y + 140, mid + 40, y + 140, TEAL, 3.5, "arb")
        if k == 2:
            s.line(mid + 40, y + 140, mid - 40, y + 140, TEAL, 3.5, "arb")
            s.rect(mid + 4, lr - 8, w / 2 - 8, 8, "#8B96A0", INK, 1, 1)
            s.line(mid + w / 4, lr - 42, mid + w / 4, lr - 12, RED, 3, "arr")
            s.en(mid + w / 4, lr - 48, "P", 12, RED, weight="700")
    return s.render()


def fig_solution_diffusion():
    s = Svg(760, 300)
    s.ar(380, 20, "نموذج الذوبان والانتشار: تدرّج التركيز عبر الطبقة النشطة", 15, NAVY, weight="700")
    s.en(380, 36, "Solution-diffusion model: concentration profile across the active layer", 10)
    x0, y0, w, h = 90, 62, 580, 150
    s.rect(x0, y0, w, h, "white", INK, 1.2, 0)
    s.rect(x0 + 230, y0, 120, h, "#E8D7EF", "#8E5BA8", 1.5, 0)
    s.ar(x0 + 290, y0 + h + 22, "الطبقة النشطة (بولي أميد)", 11.5, "#6C3F85"); s.en(x0 + 290, y0 + h + 36, "dense active layer, thickness δ", 9)
    s.ar(x0 + 115, y0 + h + 22, "جانب التغذية والمركّز", 11.5); s.ar(x0 + 465, y0 + h + 22, "جانب النفاذ", 11.5)
    s.poly([(x0, y0 + 40), (x0 + 200, y0 + 40), (x0 + 230, y0 + 28), (x0 + 350, y0 + 122), (x0 + 380, y0 + 128), (x0 + w, y0 + 128)], stroke=TEAL, sw=3)
    s.en(x0 + 8, y0 + 32, "C_b: bulk feed", 10, TEAL, "start", "700")
    s.en(x0 + 200, y0 + 16, "C_m: at membrane wall (C_m > C_b)", 9.5, RED, "end")
    s.en(x0 + w - 8, y0 + 118, "C_p: permeate", 10, TEAL, "end", "700")
    s.line(x0 + 200, y0 + 66, x0 + 420, y0 + 66, ORANGE, 2.5, "arb")
    s.ar(x0 + 310, y0 + 58, "الماء ينتشر أسرع بكثير من الملح", 10.5, ORANGE)
    s.rect(60, 262, 640, 28, "#F5F8F9", LGRAY, 1, 4)
    s.en(380, 281, "Jw = A (ΔP − Δπ)        Js = B (Cm − Cp)", 13, NAVY, weight="700")
    return s.render()


def fig_recovery_energy():
    s = Svg(760, 300)
    s.ar(380, 20, "الحد الأدنى النظري للطاقة مقابل نسبة الاسترجاع", 15, NAVY, weight="700")
    s.en(380, 36, "Thermodynamic minimum energy vs recovery (35 g/L seawater, ideal-solution model, π0 ≈ 26.9 bar)", 9.5)
    x0, y0, w, h = 90, 58, 580, 190
    chart_axes(s, x0, y0, w, h, 0, 70, 0, 3, [0, 10, 20, 30, 40, 50, 60, 70], [0, 0.5, 1, 1.5, 2, 2.5, 3], "الاسترجاع (%)", "الطاقة", "", "kWh/m³ permeate")
    pi0 = 26.9
    pts = [(r, pi0 * 0.027778 * (1 / (r / 100)) * math.log(1 / (1 - r / 100))) for r in range(1, 71, 3)]
    curve(s, x0, y0, w, h, 0, 70, 0, 3, pts, TEAL, 3, False)
    s.line(x0 + 50 / 70 * w, y0 + h, x0 + 50 / 70 * w, y0, RED, 1.2, dash="4,3")
    s.ar(x0 + 50 / 70 * w - 8, y0 + 25, "عند استرجاع 50% الحد الأدنى ≈ 1.04", 11.5, RED, "end")
    s.en(x0 + 50 / 70 * w - 8, y0 + 39, "kWh/m³ (ideal)", 9.5, RED, "end")
    s.ar(x0 + 200, y0 + 90, "المحطات الفعلية تستهلك أكثر بكثير بسبب الكفاءات والفواقد", 11, GRAY)
    return s.render()


def fig_msf():
    s = Svg(760, 340)
    s.ar(380, 20, "مخطط عملية التبخير الوميضي متعدد المراحل (MSF)", 15, NAVY, weight="700")
    s.en(380, 36, "Multi-Stage Flash (MSF): brine heater + cascade of flashing stages at falling pressure", 10)
    n = 5; x0, y0, w, h = 150, 110, 500, 130
    sw = w / n
    s.rect(x0, y0, w, h, "#EEF7FA", NAVY, 2, 4)
    for i in range(n):
        xs = x0 + i * sw
        if i: s.line(xs, y0, xs, y0 + h, NAVY, 1.5)
        s.line(xs + 10, y0 + 24, xs + sw - 10, y0 + 24, TEAL, 3)           # condenser tube bundle (feed flowing right->left)
        s.line(xs + 10, y0 + 32, xs + sw - 10, y0 + 32, TEAL, 3)
        s.line(xs + sw / 2, y0 + 78, xs + sw / 2, y0 + 44, ORANGE, 1.6, "ar")   # vapor rises
        s.add(f'<path d="M {xs+8} {y0+100} q {sw/2-8} 10 {sw-16} 0" stroke="{AQUA}" stroke-width="4" fill="none"/>')   # flashing brine
        s.line(xs + 12, y0 + h - 6, xs + sw - 12, y0 + h - 6, GREEN, 4)
        s.en(xs + sw / 2, y0 + 120, f"S{i+1}", 9.5, NAVY, weight="700")
    s.en(x0 + 8, y0 - 6, "P high, T high", 9, RED, "start"); s.en(x0 + w - 8, y0 - 6, "P low, T low", 9, TEAL, "end")
    s.ar(x0 + w / 2, 58, "ماء البحر الداخل يتسخّن مسبقًا داخل أنابيب مكثّفات المراحل من اليمين إلى اليسار", 11, TEAL)
    s.line(x0 + w + 40, 76, x0 + 20, 76, TEAL, 3, "arb")
    s.line(x0 + w + 40, 76, x0 + w + 40, y0 + 28, TEAL, 3)
    s.line(x0 + w + 40, y0 + 28, x0 + w, y0 + 28, TEAL, 3, "arb")
    s.line(x0, y0 + 28, x0 - 24, y0 + 28, TEAL, 3)
    s.line(x0 - 24, y0 + 28, x0 - 24, 268, TEAL, 3)
    s.box(20, 268, 120, 46, "سخّان المحلول الملحي", "Brine heater", "#F7DAD6", RED, 11.5, 9)
    s.line(x0 - 24, 268, x0 - 24, 268, TEAL, 0)
    s.line(140, 291, x0 - 6, 291, RED, 3, "arr")
    s.ar(x0 + 20, 288, "", 8)
    s.line(x0 - 6, 291, x0 - 6, y0 + 100, RED, 3, "arr")
    s.ar(30, 258, "بخار تسخين", 10.5, RED, "start"); s.line(80, 262, 80, 268, RED, 2.5, "arr")
    s.line(x0 + w, y0 + 100, x0 + w + 60, y0 + 100, RED, 3, "arr"); s.ar(x0 + w + 30, y0 + 120, "محلول ملحي", 10.5, RED)
    s.line(x0 + w, y0 + h - 6, x0 + w + 60, y0 + h - 6, GREEN, 3, "arb"); s.ar(x0 + w + 30, y0 + h + 14, "ماء عذب", 10.5, GREEN)
    s.ar(380, 332, "يتبخر جزء من الملح الساخن وميضيًّا في كل مرحلة ثم يتكثف على الأنابيب الباردة ويتجمع في حوض الناتج", 10.5, GRAY)
    return s.render()


def fig_tvc_mvc():
    s = Svg(760, 310)
    s.ar(380, 20, "ضغط البخار الحراري (TVC) والميكانيكي (MVC)", 15, NAVY, weight="700")
    s.en(380, 36, "Thermal and Mechanical Vapor Compression: recycling latent heat", 10)
    s.rect(25, 56, 340, 200, "#FAFCFD", LGRAY, 1, 8)
    s.ar(195, 78, "TVC: نافث بخاري (Steam ejector)", 12.5, NAVY, weight="700")
    s.rect(50, 130, 120, 100, "#EEF7FA", NAVY, 2, 5); s.ar(110, 186, "تأثير MED", 11.5); s.en(110, 202, "evaporator effect", 8.5)
    s.poly([(215, 122), (255, 122), (275, 142), (255, 162), (215, 162)], "#FBE9C6", NAVY, 2)
    s.ar(245, 188, "نافث", 10.5); s.en(245, 201, "thermocompressor", 8.5)
    s.line(235, 92, 235, 120, RED, 3, "arr"); s.ar(300, 100, "بخار دافع (ضغط أعلى)", 10, RED); s.en(300, 113, "motive steam", 8.5)
    s.line(170, 160, 215, 142, ORANGE, 2.5, "arb"); s.ar(190, 182, "بخار مسحوب", 9.5, ORANGE, "end")
    s.line(275, 142, 335, 142, RED, 2.5); s.line(335, 142, 335, 110, RED, 2.5); s.line(335, 110, 110, 110, RED, 2.5); s.line(110, 110, 110, 130, RED, 2.5, "arr")
    s.ar(220, 238, "البخار المضغوط يعود لتسخين التأثير الأول", 10.5, RED)
    s.rect(395, 56, 340, 200, "#FAFCFD", LGRAY, 1, 8)
    s.ar(565, 78, "MVC: ضاغط ميكانيكي (Mechanical compressor)", 12.5, NAVY, weight="700")
    s.rect(420, 130, 120, 100, "#EEF7FA", NAVY, 2, 5); s.ar(480, 186, "مبخّر / مكثّف", 11.5); s.en(480, 202, "evaporator-condenser", 8.5)
    s.circle(620, 150, 28, "#FBE9C6", NAVY, 2); s.ar(620, 154, "ضاغط", 11.5)
    s.line(540, 150, 592, 150, ORANGE, 2.5, "arb")
    s.line(648, 150, 700, 150, RED, 2.5); s.line(700, 150, 700, 110, RED, 2.5); s.line(700, 110, 480, 110, RED, 2.5); s.line(480, 110, 480, 130, RED, 2.5, "arr")
    s.ar(620, 200, "كهرباء تدير الضاغط", 10.5, ORANGE)
    s.ar(380, 282, "في الحالتين يُعاد استخدام الحرارة الكامنة للبخار الناتج بدل رميها في مكثف تبريد", 11.5)
    s.ar(380, 300, "TVC تستفيد من بخار ضغط متوسط · MVC تعتمد على الكهرباء ولا تحتاج بخارًا خارجيًّا", 10.5, GRAY)
    return s.render()


def fig_tech_energy():
    s = Svg(760, 385)
    s.ar(380, 20, "مقارنة استهلاك الطاقة الإرشادي للتقنيات (لكل م³ ماء ناتج)", 15, NAVY, weight="700")
    s.en(380, 36, "Indicative ranges: Ghaffour et al. 2013 (SWRO 3–4, MED <2, MSF ~4 kWh/m³); heat derived from GOR; MVC, BWRO, EDR = literature ranges", 9)
    data = [("SWRO", "تناضح عكسي للبحر", 3.0, 4.0, None, TEAL), ("MED", "تقطير متعدد التأثير", 1.0, 2.0, (46, 81), ORANGE), ("MSF", "تبخير وميضي", 3.5, 4.5, (65, 81), RED),
            ("MVC", "ضغط بخار ميكانيكي", 7.0, 12.0, None, "#8E5BA8"), ("BWRO", "تناضح عكسي للمياه المالحة", 0.5, 2.5, None, GREEN), ("EDR", "فصل كهربائي عكسي", 0.5, 2.5, None, NAVY)]
    x0, y0, w, mx = 210, 60, 440, 13
    for t in range(0, 13, 2):
        px = x0 + t / mx * w
        s.line(px, y0, px, y0 + 6 * 42, LGRAY, 0.8); s.en(px, y0 + 6 * 42 + 16, str(t), 10, INK)
    for i, (n, a, lo, hi, th, col) in enumerate(data):
        y = y0 + i * 42 + 4
        s.en(x0 - 120, y + 14, n, 12.5, INK, "end", "700"); s.ar(x0 - 8, y + 14, a, 10, GRAY, "end")
        s.rect(x0 + lo / mx * w, y, (hi - lo) / mx * w, 20, col, col, 0, 3)
        lab = f"{lo:g}–{hi:g} kWh(e)/m³"
        s.en(x0 + hi / mx * w + 8, y + 14, lab + (f"   + heat ≈ {th[0]}–{th[1]} kWh(th)/m³ (from GOR)" if th else ""), 9.5, INK, "start")
    s.ar(x0 + w / 2, y0 + 6 * 42 + 40, "الطاقة الكهربائية النوعية (kWh/m³)", 11.5)
    s.ar(380, 376, "الطاقة الحرارية لا تُقارَن مباشرةً بالكهربائية؛ راجع مناقشة الطاقة المكافئة في الفصل السادس", 10.5, RED)
    return s.render()


def fig_tech_map():
    s = Svg(760, 290)
    s.ar(380, 20, "نطاقات التطبيق الإرشادية حسب ملوحة التغذية", 15, NAVY, weight="700")
    s.en(380, 36, "Typical application windows by feed salinity (TDS, mg/L)", 10)
    x0, w, y0 = 150, 560, 54
    def X(v): return x0 + (math.log10(v) - 2.7) / (5 - 2.7) * w
    for v in [500, 1000, 5000, 10000, 35000, 100000]:
        s.line(X(v), y0, X(v), y0 + 160, LGRAY, 0.8); s.en(X(v), y0 + 176, f"{v:,}", 9.5, INK)
    rows = [("NF", 500, 10000, ORANGE), ("EDR / ED", 500, 12000, NAVY), ("BWRO", 1000, 15000, GREEN), ("SWRO", 15000, 50000, TEAL), ("MSF / MED", 20000, 70000, RED), ("MVC / ZLD", 5000, 100000, "#8E5BA8")]
    for i, (n, lo, hi, c) in enumerate(rows):
        y = y0 + 8 + i * 25
        s.rect(X(lo), y, X(hi) - X(lo), 16, c, c, 0, 3); s.en(x0 - 8, y + 13, n, 11, INK, "end", "700")
    s.ar(380, y0 + 204, "نطاقات إرشادية فقط؛ الاختيار الفعلي يعتمد على الطاقة والكلفة والجودة المطلوبة والبيئة", 11, GRAY)
    return s.render()


figs.FIGS.update({"plant_flow": fig_plant_flow, "salinity_scale": fig_salinity_scale, "properties": fig_properties, "carbonate": fig_carbonate,
                  "sdi": fig_sdi, "filtration_spectrum": fig_filtration_spectrum, "media_filter": fig_media_filter, "ro_three": fig_ro_three,
                  "solution_diffusion": fig_solution_diffusion, "recovery_energy": fig_recovery_energy, "msf": fig_msf, "tvc_mvc": fig_tvc_mvc,
                  "tech_energy": fig_tech_energy, "tech_map": fig_tech_map})

if __name__ == "__main__":
    os.makedirs("/downloads/v3/figs", exist_ok=True)
    for k, f in figs.FIGS.items():
        open(f"/downloads/v3/figs/{k}.svg", "w", encoding="utf-8").write(f())
    print("ok", len(figs.FIGS))
