# -*- coding: utf-8 -*-
import math
import figs
from figs import *

def fig_cutaway():
    s = Svg(760, 330)
    s.ar(380, 24, "عنصر غشائي ملفوف حلزونيًّا (مقطع تخطيطي)", 16, NAVY, weight="700")
    s.en(380, 41, "Spiral-wound element, schematic cutaway (not to scale)", 10)
    # body
    s.rect(120, 80, 440, 150, "#F4F8FA", NAVY, 2, 14)
    # layers (envelope wraps) shown as stripes
    for i in range(7):
        y = 92 + i * 19
        s.rect(130, y, 420, 8, "#BFE3EC", TEAL, 1, 2)
        s.rect(130, y + 9, 420, 5, "#F2D9A8", SAND, 1, 2)
    # central tube
    s.rect(60, 142, 560, 26, "#FFFFFF", NAVY, 2.5, 6)
    for i in range(12):
        s.circle(160 + i * 28, 155, 3, NAVY, NAVY, 1)
    # flows
    s.line(30, 118, 118, 118, TEAL, 3, "arb"); s.line(30, 200, 118, 200, TEAL, 3, "arb")
    s.line(562, 118, 650, 118, RED, 3, "arr"); s.line(562, 200, 650, 200, RED, 3, "arr")
    s.line(620, 155, 720, 155, GREEN, 3, "arb")
    s.ar(75, 260, "التغذية", 13, TEAL, weight="700"); s.en(75, 275, "Feed", 10)
    s.ar(605, 260, "المركّز", 13, RED, weight="700"); s.en(605, 275, "Concentrate", 10)
    s.ar(705, 140, "الناتج", 13, GREEN, weight="700"); s.en(705, 125, "Permeate", 10)
    s.ar(340, 255, "غشاء TFC من البولي أميد على طبقة دعم", 12, INK); s.en(340, 270, "TFC polyamide membrane leaf (blue), feed spacer (tan)", 9.5)
    s.ar(340, 72, "المباعد (Feed spacer) بين الأوراق يفتح قناة التغذية", 11.5, INK)
    s.rect(235,176,210,22,"#FFFFFF",NAVY,1,4); s.ar(340, 191, "أنبوب الناتج المركزي (Permeate tube)", 11.5, NAVY, weight="700")
    s.ar(340, 292, "الماء الناتج يعبر الغشاء ثم ينساب حلزونيًّا في الحامل إلى الأنبوب المثقب", 11.5, GRAY)
    return s.render()

def fig_configs():
    s = Svg(760, 380)
    s.ar(380, 22, "تشكيلات النظام: مرور واحد، مرور مزدوج، مرحلتان", 16, NAVY, weight="700")
    s.en(380, 38, "System configurations (block schematics)", 10)
    def row(y, title_ar, title_en, blocks, arrows):
        s.ar(745, y - 26, title_ar, 12, NAVY, anchor="end", weight="700"); s.en(745, y - 13, title_en, 9, anchor="end")
        x = 640
        for a, f in blocks:
            s.box(x - 90, y - 18, 90, 40, a, "", f, arsize=11.5)
            x -= 130
    # row1 single pass
    row(80, "مرور واحد", "Single pass", [("RO", "#D3EEF4")], None)
    s.line(740, 80, 640, 80, NAVY, 2, "ar"); s.line(550, 80, 470, 80, GREEN, 2, "arb")
    s.ar(430, 85, "ناتج", 11, GREEN); s.ar(595, 120, "مركّز (يغادر)", 11, RED)
    # row2 double pass
    y = 170
    s.ar(745, y - 26, "مرور مزدوج", 12, NAVY, anchor="end", weight="700"); s.en(745, y - 13, "Double pass", 9, anchor="end")
    s.box(550, y - 18, 90, 40, "المرور الأول", "", "#D3EEF4", arsize=11); s.box(420, y - 18, 90, 40, "المرور الثاني", "", "#D3EEF4", arsize=11)
    s.line(740, y, 640, y, NAVY, 2, "ar"); s.line(550, y, 510, y, GREEN, 2, "arb"); s.line(420, y, 340, y, GREEN, 2, "arb")
    s.ar(380, y - 8, "ناتج نهائي", 11, GREEN)
    s.ar(595, y + 40, "مركّز المرور الثاني يعود إلى تغذية الأول (اختياري)", 10.5, GRAY)
    # row3 two-stage
    y = 280
    s.ar(745, y - 26, "مرحلتان", 12, NAVY, anchor="end", weight="700"); s.en(745, y - 13, "Two stage", 9, anchor="end")
    s.box(550, y - 18, 90, 40, "المرحلة 1", "", "#D3EEF4", arsize=11); s.box(420, y - 18, 90, 40, "المرحلة 2", "", "#D3EEF4", arsize=11)
    s.line(740, y, 640, y, NAVY, 2, "ar"); s.line(550, y, 510, y, RED, 2, "arr"); s.line(420, y, 340, y, RED, 2, "arr")
    s.ar(380, y - 8, "مركّز نهائي", 11, RED)
    s.line(595, y + 22, 595, y + 52, GREEN, 2, "arb"); s.line(465, y + 22, 465, y + 52, GREEN, 2, "arb")
    s.ar(530, y + 66, "الناتج من المرحلتين يُجمع", 11, GREEN)
    return s.render()

figs.FIGS.update({"cutaway": fig_cutaway, "configs": fig_configs})


def _bubble(s, x, y, tag, fn, r=22):
    s.circle(x, y, r, "#FFFFFF", NAVY, 1.4)
    s.line(x - r, y, x + r, y, NAVY, 1)
    s.en(x, y - 5, fn, 9, NAVY, "middle", "700")
    s.en(x, y + 12, tag, 8.5, INK, "middle", "500")


def _valve(s, x, y, kind="bfly"):
    if kind == "bfly":
        s.add(f'<path d="M{x-9},{y-9} L{x+9},{y+9} L{x+9},{y-9} L{x-9},{y+9} Z" fill="#FFFFFF" stroke="{NAVY}" stroke-width="1.4"/>')
    elif kind == "check":
        s.add(f'<path d="M{x-7},{y-8} L{x+7},{y} L{x-7},{y+8} Z" fill="#FFFFFF" stroke="{NAVY}" stroke-width="1.4"/>')
        s.line(x + 8, y - 9, x + 8, y + 9, NAVY, 1.4)
    elif kind == "ctrl":
        s.add(f'<path d="M{x-9},{y-9} L{x+9},{y+9} L{x+9},{y-9} L{x-9},{y+9} Z" fill="#FFFFFF" stroke="{NAVY}" stroke-width="1.4"/>')
        s.line(x, y - 9, x, y - 22, NAVY, 1.2)
        s.add(f'<path d="M{x-7},{y-22} L{x+7},{y-22} L{x},{y-31} Z" fill="#FFFFFF" stroke="{NAVY}" stroke-width="1.2"/>')


def _big(s, f=1.55):
    oa, oe = s.ar, s.en
    s.ar = lambda x, y, t, size=13, *a, **k: oa(x, y, t, size * f, *a, **k)
    s.en = lambda x, y, t, size=10.5, *a, **k: oe(x, y, t, size * f, *a, **k)


def fig_pfd():
    s = Svg(1100, 460)
    _big(s, 1.30)
    s.en(550, 24, "Simplified SWRO process flow diagram (educational)", 11, GRAY)
    y = 200; bw, bh = 118, 66
    boxes = [(20, "مأخذ البحر", "Intake", "P-101", "250,000 m3/d"),
             (148, "معالجة أولية", "Pretreatment", "ST-101", ""),
             (276, "مرشح دقيق", "Cartridge filter", "F-101", "222,222 m3/d"),
             (404, "مضخة ضغط", "HP pump", "P-102", ""),
             (532, "المرحلة الأولى", "RO stage 1", "RO-101A", ""),
             (660, "المرحلة الثانية", "RO stage 2", "RO-101B", ""),
             (788, "معالجة لاحقة", "Post-treatment", "PT-101", "100,000 m3/d"),
             (916, "ناتج للشبكة", "Product", "TK-101", "")]
    for x, ar, en, tag, flow in boxes:
        s.box(x, y, bw, bh, ar, en, "#DCEFF4" if "RO" in en else PALE)
        s.en(x + bw / 2, y + bh + 18, tag, 9, NAVY, "middle", "700")
        if flow:
            s.en(x + bw / 2, y + bh + 34, flow, 8.5, TEAL if "Intake" in en else GREEN, "middle")
    for i2 in range(len(boxes) - 1):
        x1 = boxes[i2][0] + bw; x2 = boxes[i2 + 1][0]
        s.line(x1 + 1, y + bh / 2, x2 - 2, y + bh / 2, TEAL, 2.2, "arb")
    s.box(276, 72, 118, 46, "مضاد ترسب", "", "#FDF2E3", ORANGE, 11, 8)
    s.box(404, 72, 118, 46, "إزالة كلور", "SMBS", "#FDF2E3", ORANGE, 11, 8)
    s.line(335, 118, 335, y - 3, ORANGE, 1.8, "arr", "5,3")
    s.line(463, 118, 463, y - 3, ORANGE, 1.8, "arr", "5,3")
    s.line(591, y, 591, 150, RED, 1.8)
    s.line(591, 150, 719, 150, RED, 1.8)
    s.line(719, 150, 719, y - 3, RED, 1.8, "arr")
    s.en(655, 142, "reject of stage 1 feeds stage 2", 8.5, RED)
    s.line(770, y + bh, 770, 330, RED, 2.2, "arr")
    s.en(778, 312, "122,222 m3/d", 8.5, RED, "start")
    s.box(650, 330, 130, 58, "استرجاع الطاقة", "", "#FBE9E7", RED)
    s.en(715, 406, "ERD-101", 9, RED, "middle", "700")
    s.line(780, 359, 810, 359, RED, 2.2, "arr")
    s.box(810, 330, 130, 58, "تصريف المركّز", "Brine outfall", "#FBE9E7", RED, 11, 9)
    s.line(650, 359, 500, 359, TEAL, 1.8)
    s.line(500, 359, 500, y + bh + 2, TEAL, 1.8, "arb")
    s.en(580, 375, "booster flow", 8.5, TEAL)
    return s.render()


def fig_pid():
    s = Svg(1000, 540)
    _big(s, 1.45)
    s.en(500, 24, "Simplified P&ID of one SWRO train (educational)", 11, GRAY)
    y = 250
    s.line(40, y, 150, y, NAVY, 2)
    s.en(46, y + 16, '6"-SW-1001-A1A', 8.5, GRAY, "start")
    _bubble(s, 70, y - 62, "FIT-101", "FT")
    s.line(70, y - 45, 70, y - 2, NAVY, 1)
    _valve(s, 130, y, "bfly")
    s.circle(190, y, 26, "#FFFFFF", NAVY, 1.6)
    s.add(f'<path d="M186,{y-14} L206,{y} L186,{y+14} Z" fill="{TEAL}" stroke="{NAVY}" stroke-width="1.2"/>')
    s.en(190, y + 46, "P-101 A/B", 9, NAVY, "middle", "700")
    s.line(216, y, 268, y, NAVY, 2)
    _valve(s, 240, y, "check")
    s.rect(290, y - 40, 60, 80, "#FFFFFF", NAVY, 1.6, 4)
    s.line(305, y - 32, 305, y + 32, NAVY, 1, None, "3,3")
    s.line(335, y - 32, 335, y + 32, NAVY, 1, None, "3,3")
    s.en(320, y + 58, "F-101", 9, NAVY, "middle", "700")
    _bubble(s, 250, y - 74, "PIT-102", "PT")
    s.line(250, y - 57, 250, y - 2, NAVY, 1)
    _bubble(s, 360, y - 74, "PDIT-103", "PDT")
    s.line(348, y - 60, 330, y - 42, NAVY, 1)
    s.line(372, y, 420, y, NAVY, 2)
    s.line(396, y - 108, 396, y - 4, ORANGE, 1.8, "arr", "5,3")
    s.en(404, y - 116, "antiscalant / SMBS", 8.5, ORANGE, "start")
    s.circle(450, y, 30, "#FFFFFF", NAVY, 1.8)
    s.add(f'<path d="M445,{y-16} L469,{y} L445,{y+16} Z" fill="{NAVY}" stroke="{NAVY}" stroke-width="1.2"/>')
    s.en(412, y + 62, "P-102", 9, NAVY, "middle", "700")
    _bubble(s, 450, y - 78, "PIT-104", "PT")
    s.line(450, y - 61, 450, y - 32, NAVY, 1)
    s.line(480, y, 528, y, NAVY, 2.6)
    s.rect(536, y - 34, 120, 26, "#FFFFFF", NAVY, 1.6, 3)
    s.rect(536, y + 8, 120, 26, "#FFFFFF", NAVY, 1.6, 3)
    for k in range(3):
        s.line(548 + k * 22, y - 30, 548 + k * 22, y - 12, NAVY, 0.9)
        s.line(548 + k * 22, y + 12, 548 + k * 22, y + 30, NAVY, 0.9)
    s.en(596, y - 42, "RO-101A/B", 9, NAVY, "middle", "700")
    _bubble(s, 620, y + 96, "PDIT-105", "PDT")
    s.line(620, y + 34, 620, y + 79, NAVY, 1)
    s.line(656, y - 21, 720, y - 21, GREEN, 2, "arb")
    s.line(720, y - 21, 720, y - 96, GREEN, 2)
    s.en(728, y - 100, "permeate 4,167 m3/h", 9, GREEN, "start")
    _bubble(s, 690, y - 62, "AIT-106", "AIT")
    s.line(690, y - 45, 690, y - 21, NAVY, 1)
    s.line(656, y + 21, 760, y + 21, RED, 2.2, "arr")
    s.en(700, y + 38, "brine", 9, RED)
    s.rect(770, y + 2, 86, 40, "#FBE9E7", RED, 1.6, 4)
    s.en(813, y + 27, "ERD-101", 9.5, RED, "middle", "700")
    _bubble(s, 813, y - 62, "FIT-107", "FT")
    s.line(813, y - 45, 813, y + 2, NAVY, 1)
    s.line(856, y + 22, 920, y + 22, RED, 2.2, "arr")
    s.en(890, y + 52, "brine out", 9, RED)
    _valve(s, 890, y + 22, "ctrl")
    s.line(813, y + 42, 813, y + 140, TEAL, 1.8)
    s.line(813, y + 140, 450, y + 140, TEAL, 1.8)
    s.line(450, y + 140, 450, y + 32, TEAL, 1.8, "arb")
    s.en(640, y + 156, "booster flow from ERD", 8.5, TEAL)
    s.rect(30, 420, 560, 104, "#FFFFFF", GRAY, 1, 4)
    s.en(44, 440, "Legend:", 9, NAVY, "start", "700")
    _valve(s, 80, 458, "bfly"); s.en(102, 462, "butterfly valve", 8.5, INK, "start")
    _valve(s, 240, 458, "check"); s.en(262, 462, "check valve", 8.5, INK, "start")
    _valve(s, 80, 492, "ctrl"); s.en(102, 496, "control valve", 8.5, INK, "start")
    _bubble(s, 250, 488, "", "FT", 20); s.en(280, 492, "instrument", 8.5, INK, "start")
    s.en(44, 514, 'line class: 6"-SW-1001-A1A  =  size - service - number - material', 8, GRAY, "start")
    return s.render()

figs.FIGS.update({"pfd": fig_pfd, "pid": fig_pid})

# ---------------------------------------------------------------- volume 3, ch9-10 figures
def fig_maint():
    s = Svg(760, 400)
    s.ar(380, 24, "سلّم استراتيجيات الصيانة: من التصحيحي إلى الاستباقي", 16, NAVY, weight="700")
    s.en(380, 42, "Maintenance strategy ladder (schematic, not to scale)", 9.5)
    s.line(50, 330, 720, 330, INK, 1.6, "ar")
    s.line(50, 330, 50, 78, INK, 1.6, "ar")
    s.ar(640, 352, "مستوى التخطيط والاستثمار", 12, INK)
    s.ar(120, 66, "الموثوقية والتوافر", 12, INK)
    steps = [
        (70, 258, "تصحيحي", "Corrective / run-to-failure", "#FBE9E7", RED),
        (240, 202, "وقائي", "Preventive / calendar-based", "#FFF6E0", "#B8860B"),
        (410, 146, "تنبؤي", "Predictive / condition-based", "#E6F4F1", TEAL),
        (580, 90, "استباقي", "Proactive / design-out", "#E8F1F8", NAVY),
    ]
    for x, y, ar, en, fill, stroke in steps:
        s.rect(x, y, 140, 60, fill, stroke, 2, 8)
        s.ar(x + 70, y + 26, ar, 14.5, stroke, weight="700")
        s.en(x + 70, y + 45, en, 8.4, GRAY)
    for i in range(3):
        x1, y1 = steps[i][0] + 140, steps[i][1] + 30
        x2, y2 = steps[i + 1][0], steps[i + 1][1] + 30
        s.line(x1 + 4, y1, x2 - 6, y2, GRAY, 2, "ar")
    s.ar(380, 372, "كل خطوة إلى اليمين تكلّف تخطيطًا أكثر وتقلّل التوقفات غير المخططة وتكلفة دورة الحياة عادةً", 11, GRAY)
    return s.render()


def fig_vib():
    s = Svg(760, 410)
    s.ar(380, 22, "طيف اهتزاز نموذجي لمضخة: كيف يُقرأ تردد العطل", 15.5, NAVY, weight="700")
    s.en(380, 39, "Typical pump vibration spectrum (illustrative amplitudes, not measured data)", 9)
    x0, y0, w, h = 95, 80, 590, 190
    s.line(x0, y0 + h, x0 + w, y0 + h, INK, 1.5)
    s.line(x0, y0, x0, y0 + h, INK, 1.5)
    s.ar(x0 + 60, y0 - 14, "السعة (mm/s RMS)", 10.5, INK)
    for f in range(0, 601, 100):
        px = x0 + f / 600 * w
        s.line(px, y0 + h, px, y0 + h + 5, INK, 1)
        s.line(px, y0, px, y0 + h, LGRAY, 0.7, None, "3 3")
        s.en(px, y0 + h + 18, str(f), 9.5, INK)
    s.en(x0 + w / 2, y0 + h + 36, "frequency, Hz", 9.5, INK)
    s.ar(x0 + w / 2, y0 + h + 54, "التردد (هرتز)", 11, INK)
    for a, lab in [(2.8, "C/D"), (4.5, "B/C"), (7.1, "A/B")]:
        pass
    for a in (2.3, 4.5, 7.1):
        py = y0 + h - a / 8 * h
        s.line(x0, py, x0 + w, py, GRAY, 1, None, "6 4")
    s.en(x0 + w + 4, y0 + h - 2.3 / 8 * h + 3, "A", 9, GRAY, "start")
    s.en(x0 + w + 4, y0 + h - 4.5 / 8 * h + 3, "B", 9, GRAY, "start")
    s.en(x0 + w + 4, y0 + h - 7.1 / 8 * h + 3, "C", 9, GRAY, "start")
    s.en(x0 + w + 4, y0 + 8, "D", 9, GRAY, "start")
    peaks = [(25, 5.6, "1X", RED), (50, 2.2, "2X", RED), (90, 3.4, "BPFO", TEAL), (135, 1.4, "BPFI", TEAL), (175, 2.6, "vane pass", "#B8860B")]
    for f, a, lab, col in peaks:
        px = x0 + f / 600 * w
        py = y0 + h - a / 8 * h
        s.line(px, y0 + h, px, py, col, 6)
        s.en(px, py - 6, lab, 9.5, col, "middle", "700")
    for f in range(230, 520, 12):
        px = x0 + f / 600 * w
        s.line(px, y0 + h, px, y0 + h - 0.35 / 8 * h, LGRAY, 2)
    s.ar(380, y0 + h + 78, "1X = تردد الدوران (عدم اتزان، انحراف محاذاة)", 10.5, RED)
    s.ar(380, y0 + h + 94, "ترددات الكرات (BPFO/BPFI) = عيب في المحمل · تردد مرور الريش = مشكلة هيدروليكية", 10.5, TEAL)
    s.ar(380, y0 + h + 110, "الضجيج العريض عند الترددات العالية = تزييت أو احتكاك", 10.5, GRAY)
    s.ar(380, y0 + h + 128, "المناطق A/B/C/D حدودها الرقمية حسب فئة الآلة في ISO 20816-3 (لا تؤخذ من كتاب)", 9.5, GRAY)
    return s.render()


def fig_outfall():
    s = Svg(780, 440)
    s.ar(390, 22, "مخرج المحلول المركّز في البحر: المنفث والانتشار", 15.5, NAVY, weight="700")
    s.en(390, 39, "Marine outfall with diffuser: near-field and far-field mixing (schematic)", 9)
    s.rect(0, 70, 780, 370, "#EDF6FA", "#FFFFFF", 0, 0)
    s.line(0, 70, 780, 70, "#4A90A4", 2)
    s.poly([(0, 70), (30, 62), (60, 70), (90, 62), (120, 70), (150, 62), (180, 70), (210, 62), (240, 70), (270, 62), (300, 70), (330, 62), (360, 70), (390, 62), (420, 70), (450, 62), (480, 70), (510, 62), (540, 70), (570, 62), (600, 70), (630, 62), (660, 70), (690, 62), (720, 70), (750, 62), (780, 70)], "none", "#4A90A4", 1.5)
    s.poly([(78, 330), (250, 366), (500, 372), (780, 366), (780, 440), (78, 440)], "#E3DCCB", "#B9AE95", 1.5)
    s.rect(0, 70, 78, 370, "#F2E7CE", "#C9B78E", 1.5, 0)
    s.ar(39, 96, "الشاطئ", 12, "#6B6250", weight="700")
    s.en(39, 112, "shore", 9, "#6B6250")
    s.line(78, 322, 250, 358, GRAY, 9)
    s.line(250, 358, 570, 358, GRAY, 11)
    s.ar(170, 284, "خط الطرد", 11, "#3F4A50", weight="700")
    s.en(170, 300, "outfall pipeline", 8.5, GRAY)
    for px in [300, 350, 400, 450, 500, 550]:
        s.line(px, 358, px, 342, GRAY, 4)
        s.circle(px, 340, 3.5, "#FFFFFF", GRAY, 1.5)
    s.ar(420, 398, "المنفث متعدد الفتحات", 11.5, "#3F4A50", weight="700")
    s.en(420, 412, "multi-port diffuser", 9, GRAY)
    s.poly([(300, 348), (290, 220), (330, 118), (470, 104), (560, 165), (580, 348)], "#CFE6F2", "#8FC0D6", 1.2)
    s.poly([(350, 348), (346, 230), (386, 142), (466, 132), (524, 200), (534, 348)], "#B9DCEB", "#7FB2C9", 1)
    s.poly([(306, 320), (298, 220), (336, 122), (466, 108)], "none", "#5E9DB5", 1.2, None, "5 4")
    s.poly([(354, 320), (350, 230), (390, 146), (462, 136)], "none", "#5E9DB5", 1.2, None, "5 4")
    s.ar(452, 268, "نافورة المركّز الصاعدة", 11.5, "#1D6C86", weight="700")
    s.line(120, 150, 268, 150, "#4A90A4", 2, "ar")
    s.ar(150, 140, "تيار البحر", 11, "#2E6E86")
    s.rect(290, 104, 300, 250, "none", "#1D7A8C", 1.2, 6, 'stroke-dasharray="8 5"')
    s.ar(200, 244, "حدود منطقة الخلط", 10.5, "#1D7A8C")
    s.en(200, 258, "mixing zone boundary", 8.5, "#1D7A8C")
    s.line(238, 248, 288, 248, "#1D7A8C", 1.2)
    s.ar(668, 112, "خطوط التخفيف", 10.5, "#2E6E86", weight="700")
    s.line(618, 128, 648, 128, "#5E9DB5", 1.4, None, "5 4")
    s.en(662, 132, "10:1", 9.5, "#2E6E86", "start", "700")
    s.line(618, 152, 648, 152, "#5E9DB5", 1.4, None, "5 4")
    s.en(662, 156, "50:1", 9.5, "#2E6E86", "start", "700")
    s.ar(668, 196, "المنطقة البعيدة", 10.5, "#2E6E86", weight="700")
    s.en(668, 210, "far field", 8.5, "#2E6E86")
    s.ar(390, 430, "التركيز عند الفتحات ≈ ضعف ملوحة مياه البحر عند استرجاع 45%، ثم يخفّفه الانتشار تدريجيًّا", 10, GRAY)
    return s.render()


def fig_risk():
    s = Svg(700, 470)
    s.ar(350, 24, "مصفوفة تقييم المخاطر: الاحتمال × الشدة", 15.5, NAVY, weight="700")
    s.en(350, 41, "Risk assessment matrix, 5 x 5 (illustrative scoring)", 9)
    x0, y0, cw, ch = 150, 70, 78, 58
    rows = ["شبه مؤكد", "محتمل", "ممكن", "غير محتمل", "نادر"]
    cols = ["طفيف", "متوسط", "جسيم", "حاد", "كارثي"]
    def col(p, s_):
        v = p * s_
        if v >= 15: return "#F6CFCF"
        if v >= 10: return "#FBE0C4"
        if v >= 5: return "#FDF3D0"
        return "#DDF0E3"
    for r in range(5):
        for c in range(5):
            p = 5 - r
            v = p * (c + 1)
            s.rect(x0 + c * cw, y0 + r * ch, cw, ch, col(p, c + 1), "#FFFFFF", 1, 0)
            s.en(x0 + c * cw + cw / 2, y0 + r * ch + ch / 2 + 6, str(v), 13, "#44535C", "middle", "700")
    for r in range(5):
        s.ar(x0 - 12, y0 + r * ch + ch / 2 + 5, rows[r], 11.5, INK)
    for c in range(5):
        s.ar(x0 + c * cw + cw / 2, y0 + 5 * ch + 22, cols[c], 11.5, INK)
    s.ar(x0 + 2.5 * cw, y0 + 5 * ch + 46, "الشدة (Severity)  →", 12, NAVY, weight="700")
    s.ar(74, 62, "الاحتمال ↑", 11, NAVY, weight="700")
    legend = [("1-4 مقبول", "#DDF0E3"), ("5-9 متوسط", "#FDF3D0"), ("10-14 مرتفع", "#FBE0C4"), ("15-25 غير مقبول", "#F6CFCF")]
    lx = 108
    for lab, cc in legend:
        s.rect(lx, y0 + 5 * ch + 62, 16, 14, cc, "#FFFFFF", 1, 3)
        s.ar(lx + 82, y0 + 5 * ch + 74, lab, 10.5, INK)
        lx += 140
    s.ar(350, y0 + 5 * ch + 100, "التقييم تعليمي: عدّل الشدة والاحتمال حسب منهجية مؤسستك واشتراطات الجهة التنظيمية", 9.5, GRAY)
    return s.render()


figs.FIGS.update({"maint": fig_maint, "vib": fig_vib, "outfall": fig_outfall, "risk": fig_risk})

def fig_flash():
    s = Svg(780, 440)
    s.ar(390, 24, "مراحل الوميض في MSF: الضغط يهبط درجة بعد درجة", 15.5, NAVY, weight="700")
    s.en(390, 41, "MSF flashing stages: pressure cascade (schematic, temperatures indicative)", 9)
    temps = [(110, "143"), (96, "87"), (82, "51"), (68, "29"), (54, "15")]
    x = 40
    for i, (T, P) in enumerate(temps):
        s.rect(x, 130, 132, 190, "#F4F8FA", NAVY, 1.6, 8)
        s.ar(x + 66, 120, f"المرحلة {i+1}", 11.5, NAVY, weight="700")
        s.en(x + 66, 106, f"stage {i+1}", 8.5, GRAY)
        # tube bundle
        for k in range(3):
            s.line(x + 14, 150 + k * 9, x + 118, 150 + k * 9, TEAL, 2.4)
        # demister
        s.line(x + 100, 176, x + 100, 250, GRAY, 1.2, None, "4 3")
        s.en(x + 66, 192, "demister", 7.6, GRAY)
        # pool
        s.rect(x + 6, 250, 120, 44, "#FBE9E7", RED, 1, 3)
        s.ar(x + 66, 277, "محلول ملحي", 10, RED)
        # vapour arrow (straight up from the pool to the tube bundle)
        s.line(x + 40, 246, x + 40, 176, TEAL, 1.8, "arb")
        s.en(x + 30, 212, "vapour", 7.6, TEAL, "middle")
        # T and P below the stage
        s.en(x + 66, 342, f"{T} °C", 10.5, INK, "middle", "700")
        s.en(x + 66, 356, f"P ≈ {P} kPa", 8.6, GRAY)
        if i < 4:
            s.line(x + 132, 272, x + 158, 272, RED, 2, "arr")
        x += 148
    s.ar(390, 380, "البخار المتولد في كل مرحلة يتكثف على حزمة أنابيب التغذية داخلها فيسخّن التغذية", 10.5, TEAL)
    s.ar(390, 398, "الضغوط قيم تقريبية لضغط التشبع عند درجة حرارة المرحلة، وتُؤخذ من جداول البخار في التصميم", 9.5, GRAY)
    s.ar(390, 418, "المحلول الملحي ينتقل من المرحلة الأسخن إلى الأبرد، وجزء منه يتبخر فورًا عند دخوله (flash)", 10, GRAY)
    return s.render()

figs.FIGS.update({"flash": fig_flash})
