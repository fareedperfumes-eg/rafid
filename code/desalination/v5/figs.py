# -*- coding: utf-8 -*-
"""Vector figure generator for Volume 1 (all figures original, drawn in SVG)."""
import math, os

NAVY = "#0B3C5D"; TEAL = "#1D7A8C"; AQUA = "#6CC3D5"; PALE = "#E3F2F6"; SAND = "#D9B26F"
RED = "#B83A2E"; GRAY = "#5F6B73"; LGRAY = "#E8ECEE"; GREEN = "#3E8E5A"; ORANGE = "#D9822B"; INK = "#1B2A34"
FONT_AR = "'Noto Sans Arabic','Noto Naskh Arabic','Noto Sans',sans-serif"
FONT_EN = "'Noto Sans','DejaVu Sans',sans-serif"


class Svg:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.parts = []
        self.defs = ('<defs><marker id="ar" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto">'
                     '<path d="M0,0 L10,5 L0,10 z" fill="%s"/></marker>'
                     '<marker id="arb" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto">'
                     '<path d="M0,0 L10,5 L0,10 z" fill="%s"/></marker>'
                     '<marker id="arr" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto">'
                     '<path d="M0,0 L10,5 L0,10 z" fill="%s"/></marker></defs>') % (NAVY, TEAL, RED)

    def add(self, s):
        self.parts.append(s)

    def rect(self, x, y, w, h, fill=PALE, stroke=NAVY, sw=1.5, rx=6, extra=""):
        self.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {extra}/>')

    def line(self, x1, y1, x2, y2, stroke=NAVY, sw=2, arrow=None, dash=None):
        m = f' marker-end="url(#{arrow})"' if arrow else ""
        d = f' stroke-dasharray="{dash}"' if dash else ""
        self.add(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{stroke}" stroke-width="{sw}"{m}{d}/>')

    def poly(self, pts, fill="none", stroke=NAVY, sw=2, arrow=None, dash=None):
        p = " ".join(f"{a},{b}" for a, b in pts)
        m = f' marker-end="url(#{arrow})"' if arrow else ""
        d = f' stroke-dasharray="{dash}"' if dash else ""
        self.add(f'<polyline points="{p}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"{m}{d}/>')

    def circle(self, cx, cy, r, fill=PALE, stroke=NAVY, sw=1.5):
        self.add(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')

    def ar(self, x, y, s, size=13, fill=INK, anchor="middle", weight="500"):
        anchor = {"start": "end", "end": "start"}.get(anchor, anchor)
        self.add(f'<text x="{x}" y="{y}" font-family="{FONT_AR}" font-size="{size}" font-weight="{weight}" '
                 f'fill="{fill}" text-anchor="{anchor}" direction="rtl">{s}</text>')

    def en(self, x, y, s, size=10.5, fill=GRAY, anchor="middle", weight="400", style=""):
        self.add(f'<text x="{x}" y="{y}" font-family="{FONT_EN}" font-size="{size}" font-weight="{weight}" '
                 f'fill="{fill}" text-anchor="{anchor}" direction="ltr" {style}>{s}</text>')

    def box(self, x, y, w, h, ar, en="", fill=PALE, stroke=NAVY, arsize=13, ensize=10, tc=INK):
        self.rect(x, y, w, h, fill, stroke)
        if en:
            self.ar(x + w / 2, y + h / 2 - 2, ar, arsize, tc)
            self.en(x + w / 2, y + h / 2 + 14, en, ensize)
        else:
            self.ar(x + w / 2, y + h / 2 + 5, ar, arsize, tc)

    def label(self, x, y, ar, en="", anchor="middle", arsize=12, ensize=9.5, fill=INK):
        self.ar(x, y, ar, arsize, fill, anchor)
        if en:
            self.en(x, y + 13, en, ensize, GRAY, anchor)

    def render(self):
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}" width="100%" '
                f'preserveAspectRatio="xMidYMid meet" style="direction:ltr">{self.defs}'
                f'<rect width="{self.w}" height="{self.h}" fill="white"/>' + "".join(self.parts) + "</svg>")


# ----------------------------------------------------------------------------------------------
def chart_axes(s, x0, y0, w, h, xmin, xmax, ymin, ymax, xticks, yticks, xlab_ar, ylab_ar, xlab_en="", ylab_en="", fmt=lambda v: f"{v:g}"):
    s.line(x0, y0 + h, x0 + w, y0 + h, INK, 1.5)
    s.line(x0, y0, x0, y0 + h, INK, 1.5)
    for t in xticks:
        px = x0 + (t - xmin) / (xmax - xmin) * w
        s.line(px, y0 + h, px, y0 + h + 4, INK, 1)
        s.line(px, y0, px, y0 + h, LGRAY, 0.8)
        s.en(px, y0 + h + 16, fmt(t), 10, INK)
    for t in yticks:
        py = y0 + h - (t - ymin) / (ymax - ymin) * h
        s.line(x0 - 4, py, x0, py, INK, 1)
        s.line(x0, py, x0 + w, py, LGRAY, 0.8)
        s.en(x0 - 7, py + 3.5, fmt(t), 10, INK, "end")
    s.ar(x0 + w / 2, y0 + h + 34, xlab_ar, 11.5)
    if xlab_en:
        s.en(x0 + w / 2, y0 + h + 47, xlab_en, 9)
    s.add(f'<g transform="translate({x0 - 42},{y0 + h / 2}) rotate(-90)">')
    s.ar(0, 0, ylab_ar, 11.5)
    if ylab_en:
        s.en(0, 13, ylab_en, 9)
    s.add('</g>')


def curve(s, x0, y0, w, h, xmin, xmax, ymin, ymax, pts, color=TEAL, sw=2.5, dots=True):
    P = [(x0 + (a - xmin) / (xmax - xmin) * w, y0 + h - (b - ymin) / (ymax - ymin) * h) for a, b in pts]
    s.poly(P, stroke=color, sw=sw)
    if dots:
        for a, b in P:
            s.circle(a, b, 3, color, color, 1)


# ----------------------------------------------------------------------------------------------
def fig_plant_flow():
    s = Svg(760, 330)
    s.ar(380, 24, "المسار الكامل من مياه البحر إلى مياه الشرب", 16, NAVY, weight="700")
    s.en(380, 41, "Seawater-to-drinking-water process chain (SWRO plant, block diagram)", 10)
    items = [("مأخذ مياه البحر", "Intake"), ("الغربلة", "Screening"), ("المعالجة الأولية", "Pretreatment"),
             ("المرشحات الدقيقة", "Cartridge filters"), ("مضخة الضغط العالي", "HP pump"), ("أغشية RO", "RO membranes"),
             ("المعالجة اللاحقة", "Post-treatment"), ("التخزين والتوزيع", "Storage & distribution")]
    # snake layout: top row left->right (4), bottom row left->right continuing
    x0, y0, bw, bh, gx = 40, 70, 140, 58, 40
    pos = []
    for i in range(4):
        pos.append((x0 + i * (bw + gx), y0))
    for i in range(4):
        pos.append((x0 + i * (bw + gx), y0 + 130))
    fills = [PALE, PALE, PALE, PALE, "#FBE9C6", "#D3EEF4", "#E5F3E6", "#E5F3E6"]
    for (x, y), (a, e), f in zip(pos, items, fills):
        s.box(x, y, bw, bh, a, e, f, arsize=13.5)
    # arrows top row
    for i in range(3):
        x, y = pos[i]
        s.line(x + bw, y + bh / 2, x + bw + gx, y + bh / 2, NAVY, 2.2, "ar")
    # connect top-right to bottom row start (go down at right then back)
    xr, yr = pos[3]
    s.poly([(xr + bw / 2, yr + bh), (xr + bw / 2, yr + bh + 32), (pos[4][0] + bw / 2, yr + bh + 32), (pos[4][0] + bw / 2, pos[4][1])], stroke=NAVY, sw=2.2, arrow="ar")
    for i in range(4, 7):
        x, y = pos[i]
        s.line(x + bw, y + bh / 2, x + bw + gx, y + bh / 2, NAVY, 2.2, "ar")
    # brine + ERD from RO
    xr5, yr5 = pos[5]
    s.poly([(xr5 + bw / 2, yr5 + bh), (xr5 + bw / 2, yr5 + bh + 38)], stroke=RED, sw=2.2, arrow="arr")
    s.box(xr5 - 5, yr5 + bh + 38, bw + 10, 44, "تصريف المحلول الملحي", "Brine / ERD", "#F7DAD6", RED, 12)
    # chemicals
    s.rect(40, 276, 680, 40, "#FFF8E8", SAND, 1.2, 6)
    s.ar(380, 292, "الكيماويات: هيبوكلوريت · مخثّرات · حمض · مانع ترسّب · بيسلفيت · تحكّم في pH · تطهير نهائي", 12.5)
    s.en(380, 307, "Chemicals: hypochlorite, coagulant, acid, antiscalant, bisulfite, pH adjustment, final disinfection", 9.5)
    for i, x in enumerate([pos[2][0] + 70, pos[4][0] + 70, pos[6][0] + 70]):
        pass
    s.line(pos[2][0] + 70, 276, pos[2][0] + 70, pos[2][1] + bh + 4, SAND, 2, "ar", dash="5,3")
    return s.render()


def fig_salinity_scale():
    s = Svg(760, 250)
    s.ar(380, 22, "مقياس الملوحة: من المياه العذبة إلى مياه البحر", 15, NAVY, weight="700")
    s.en(380, 38, "Salinity scale of natural waters (TDS, mg/L, logarithmic axis)", 10)
    x0, w, y = 60, 650, 80
    def X(v):
        return x0 + (math.log10(v) - 2) / (5 - 2) * w
    zones = [(100, 1000, "#CFEBD6", "مياه عذبة", "Fresh  < 1,000"), (1000, 10000, "#FBE9C6", "مياه مالحة (جوفية/سطحية)", "Brackish 1,000–10,000"),
             (10000, 30000, "#F5D6B0", "مالحة جدًّا", "Highly brackish ~10,000–30,000"), (30000, 50000, "#B9DCEB", "مياه البحر", "Seawater ~30,000–45,000")]
    for a, b, f, ar_, en_ in zones:
        s.rect(X(a), y, X(b) - X(a), 62, f, NAVY, 1.2, 0)
        s.ar((X(a) + X(b)) / 2, y + 28, ar_, 12.5)
        s.en((X(a) + X(b)) / 2, y + 46, en_, 9)
    s.line(x0, y + 62, x0 + w, y + 62, INK, 1.5)
    for v in [100, 1000, 10000, 100000]:
        s.line(X(v), y + 62, X(v), y + 70, INK, 1.2)
        s.en(X(v), y + 84, f"{v:,}", 10, INK)
    s.ar(380, y + 108, "إجمالي المواد الذائبة TDS (ملغم/لتر، مقياس لوغاريتمي)", 12)
    marks = [(500, "مياه نهر النيل (تقريبًا)", "Nile water ~200–500"), (3000, "مياه جوفية مالحة نمطية", "typical brackish well"), (38500, "البحر المتوسط", "Med. ~38,000–39,000"), (45000, "الخليج العربي", "Arabian Gulf ~43,000–46,000")]
    for i, (v, ar_, en_) in enumerate(marks):
        yy = y + 138 + (i % 2) * 34
        s.line(X(v), y + 62, X(v), yy - 14, RED, 1.2, dash="3,3")
        s.circle(X(v), y + 62, 3.5, RED, RED, 1)
        s.ar(X(v), yy, ar_, 11, RED)
        s.en(X(v), yy + 12, en_, 8.5)
    return s.render()


def fig_water_molecule():
    s = Svg(760, 280)
    s.ar(380, 22, "جزيء الماء والروابط الهيدروجينية", 15, NAVY, weight="700")
    s.en(380, 38, "Water molecule (H₂O) and hydrogen bonding", 10)
    def mol(cx, cy, scale=1.0, hl=False):
        ox, oy = cx, cy
        ang = math.radians(104.5 / 2)
        L = 52 * scale
        h1 = (ox - L * math.sin(ang), oy + L * math.cos(ang))
        h2 = (ox + L * math.sin(ang), oy + L * math.cos(ang))
        s.line(ox, oy, *h1, GRAY, 3); s.line(ox, oy, *h2, GRAY, 3)
        s.circle(ox, oy, 19 * scale, "#E4837B", RED, 1.5)
        s.circle(*h1, 11 * scale, "#F4F4F4", GRAY, 1.5); s.circle(*h2, 11 * scale, "#F4F4F4", GRAY, 1.5)
        s.en(ox, oy + 4, "O", 12, "white", weight="700"); s.en(h1[0], h1[1] + 4, "H", 10, INK); s.en(h2[0], h2[1] + 4, "H", 10, INK)
        return h1, h2
    h1, h2 = mol(160, 110, 1.2)
    s.add('<path d="M 130 80 A 38 38 0 0 0 190 80" fill="none" stroke="%s" stroke-width="1.5" stroke-dasharray="3,2"/>' % NAVY)
    s.en(160, 188, "104.5°", 12, NAVY, weight="700")
    s.en(160, 230, "O–H bond length ≈ 0.0957 nm", 10)
    s.ar(160, 250, "زاوية H–O–H قرابة 104.5° وطول الرابطة نحو 0.096 نانومتر", 11)
    s.en(133, 78, "δ−", 12, RED, weight="700"); s.en(78, 168, "δ+", 12, TEAL, weight="700"); s.en(240, 168, "δ+", 12, TEAL, weight="700")
    # H-bond network
    pts = [(470, 100), (610, 90), (540, 190), (680, 185)]
    for (cx, cy) in pts:
        mol(cx, cy, 0.8)
    s.line(497, 120, 520, 168, TEAL, 2, dash="4,3"); s.line(590, 112, 560, 168, TEAL, 2, dash="4,3"); s.line(650, 175, 582, 208, TEAL, 2, dash="4,3")
    s.ar(570, 255, "الخطوط المتقطعة: روابط هيدروجينية بين الجزيئات", 11.5, TEAL)
    s.en(570, 270, "dashed lines = hydrogen bonds", 9)
    return s.render()


def fig_properties():
    s = Svg(760, 300)
    s.ar(380, 20, "خصائص الماء النقي مع درجة الحرارة", 15, NAVY, weight="700")
    s.en(380, 36, "Pure water properties vs temperature (values from standard reference data; see references)", 9.5)
    T = [0, 10, 20, 30, 40, 50]
    rho = [999.84, 999.70, 998.21, 995.65, 992.22, 988.04]
    mu = [1.792, 1.307, 1.002, 0.797, 0.653, 0.547]
    pv = [(0, .611), (20, 2.34), (40, 7.38), (60, 19.9), (80, 47.4), (100, 101.3)]
    w, h, y0 = 190, 160, 70
    xs = [55, 305, 555]
    chart_axes(s, xs[0], y0, w, h, 0, 50, 986, 1000, [0, 10, 20, 30, 40, 50], [986, 990, 994, 998], "°C", "الكثافة", "", "ρ (kg/m³)")
    curve(s, xs[0], y0, w, h, 0, 50, 986, 1000, list(zip(T, rho)), TEAL)
    chart_axes(s, xs[1], y0, w, h, 0, 50, 0.4, 1.9, [0, 10, 20, 30, 40, 50], [0.5, 1.0, 1.5], "°C", "اللزوجة الديناميكية", "", "μ (mPa·s)")
    curve(s, xs[1], y0, w, h, 0, 50, 0.4, 1.9, list(zip(T, mu)), ORANGE)
    chart_axes(s, xs[2], y0, w, h, 0, 100, 0, 110, [0, 20, 40, 60, 80, 100], [0, 25, 50, 75, 100], "°C", "ضغط البخار", "", "Pv (kPa)")
    curve(s, xs[2], y0, w, h, 0, 100, 0, 110, pv, RED)
    return s.render()


def fig_osmosis_cell():
    s = Svg(760, 280)
    s.ar(380, 22, "الانتشار والتناضح عبر غشاء شبه منفذ", 15, NAVY, weight="700")
    s.en(380, 38, "Diffusion and osmosis across a semi-permeable membrane", 10)
    for k, (x0, title_ar, title_en, shift) in enumerate([(60, "قبل الاتزان", "Start", 0), (430, "عند الاتزان", "Equilibrium", 1)]):
        w, h, y = 270, 150, 70
        s.rect(x0, y, w, h, "white", NAVY, 2, 2)
        mid = x0 + w / 2
        lvl_l = y + 50 + (22 if shift else 0)  # dilute side falls
        lvl_r = y + 50 - (22 if shift else 0)  # salty side rises
        s.rect(x0 + 2, lvl_l, w / 2 - 4, y + h - lvl_l - 2, "#D7EEF5", "none", 0, 0)
        s.rect(mid + 2, lvl_r, w / 2 - 4, y + h - lvl_r - 2, "#A7CFE3", "none", 0, 0)
        s.line(mid, y, mid, y + h, NAVY, 3, dash="4,3")
        import random
        random.seed(5 + k)
        for _ in range(16):
            s.circle(mid + 14 + random.random() * (w / 2 - 28), lvl_r + 12 + random.random() * (y + h - lvl_r - 24), 3.3, NAVY, NAVY, 0.5)
        s.ar(x0 + w * .25, y - 8, "ماء عذب", 11.5, TEAL); s.ar(x0 + w * .75, y - 8, "محلول ملحي", 11.5, NAVY)
        s.ar(mid, y + h + 22, title_ar, 12.5, NAVY, weight="700"); s.en(mid, y + h + 36, title_en, 9.5)
    s.line(345, 140, 405, 140, TEAL, 3, "arb")
    s.ar(375, 125, "تدفق الماء", 10.5, TEAL)
    s.en(375, 156, "water flow", 9)
    s.line(700, 94, 700, 72, RED, 1.5, "arr")
    s.ar(715, 64, "Δh", 12, RED); s.en(715, 78, "↔ π", 11, RED)
    s.ar(380, 270, "ارتفاع عمود المحلول عند الاتزان يقابل الضغط الأسموزي π", 11)
    return s.render()


def fig_composition():
    s = Svg(760, 330)
    s.ar(380, 20, "التركيب الأيوني لمياه البحر القياسية (S ≈ 35 جم/كجم)", 15, NAVY, weight="700")
    s.en(380, 36, "Major ions of reference seawater, g/kg (approx.; after Millero et al., 2008)", 10)
    data = [("Cl⁻", "كلوريد", 19.35, TEAL), ("Na⁺", "صوديوم", 10.78, NAVY), ("SO₄²⁻", "كبريتات", 2.71, ORANGE), ("Mg²⁺", "مغنيسيوم", 1.28, GREEN),
            ("Ca²⁺", "كالسيوم", 0.41, RED), ("K⁺", "بوتاسيوم", 0.40, "#8E5BA8"), ("HCO₃⁻", "بيكربونات", 0.11, GRAY), ("Br⁻", "بروميد", 0.067, SAND)]
    x0, y0, w = 150, 56, 520
    mx = 20.0
    for i, (sym, ar_, v, col) in enumerate(data):
        y = y0 + i * 32
        s.en(x0 - 62, y + 17, sym, 13, INK, "end", "700")
        s.ar(x0 - 6, y + 17, ar_, 11.5, GRAY, "end")
        bw = max(2, v / mx * w)
        s.rect(x0 + 4, y + 3, bw, 22, col, col, 0, 3)
        s.en(x0 + 10 + bw, y + 19, f"{v:g}", 11.5, INK, "start", "600")
    s.line(x0 + 4, y0, x0 + 4, y0 + 8 * 32, INK, 1.2)
    s.ar(430, 322, "كل شكل يمثل جم/كجم من الأملاح الذائبة (المجموع ≈ 35)", 11)
    return s.render()


def fig_carbonate():
    s = Svg(760, 320)
    s.ar(380, 20, "نظام الكربونات في مياه البحر: توزّع الأنواع مع الـ pH", 15, NAVY, weight="700")
    s.en(380, 36, "Carbonate speciation vs pH (pK1 ≈ 5.86, pK2 ≈ 8.92, seawater S=35, 25 °C, total scale, approx.)", 9.5)
    x0, y0, w, h = 80, 56, 600, 200
    chart_axes(s, x0, y0, w, h, 4, 12, 0, 100, [4, 5, 6, 7, 8, 9, 10, 11, 12], [0, 25, 50, 75, 100], "pH", "النسبة المئوية من الكربون غير العضوي الذائب", "", "% of DIC")
    pK1, pK2 = 5.86, 8.92
    def frac(pH):
        H = 10 ** (-pH); K1 = 10 ** (-pK1); K2 = 10 ** (-pK2)
        d = H * H + K1 * H + K1 * K2
        return H * H / d * 100, K1 * H / d * 100, K1 * K2 / d * 100
    ph = [4 + i * 0.1 for i in range(81)]
    for idx, (col, lab) in enumerate([(RED, "CO₂ + H₂CO₃"), (TEAL, "HCO₃⁻"), (ORANGE, "CO₃²⁻")]):
        pts = [(p, frac(p)[idx]) for p in ph]
        curve(s, x0, y0, w, h, 4, 12, 0, 100, pts, col, 3, False)
    s.en(x0 + 60, y0 + 18, "CO₂", 13, RED, "start", "700"); s.en(x0 + 262, y0 + 18, "HCO₃⁻", 13, TEAL, "middle", "700"); s.en(x0 + 540, y0 + 18, "CO₃²⁻", 13, ORANGE, "start", "700")
    px = x0 + (8.1 - 4) / 8 * w
    s.line(px, y0, px, y0 + h, NAVY, 1.5, dash="5,3")
    s.ar(px + 4, y0 + 14, "مياه البحر الطبيعية pH ≈ 8.1", 11, NAVY, "start")
    return s.render()


def fig_sdi():
    s = Svg(760, 300)
    s.ar(380, 20, "اختبار مؤشر كثافة الطمي (SDI) وفق ASTM D4189", 15, NAVY, weight="700")
    s.en(380, 36, "Silt Density Index test rig: 0.45 µm / 47 mm filter at constant 207 kPa (30 psi)", 10)
    s.box(40, 90, 110, 60, "عينة التغذية", "Feed sample", PALE)
    s.box(190, 96, 90, 48, "منظّم ضغط", "Regulator", "#FBE9C6")
    s.circle(325, 120, 20, "white", NAVY, 2); s.en(325, 124, "P", 13, NAVY, weight="700")
    s.ar(325, 160, "مقياس الضغط", 10.5); s.en(325, 173, "207 kPa", 9)
    s.rect(380, 90, 90, 60, "#D3EEF4", NAVY, 2, 3)
    s.line(380, 120, 470, 120, TEAL, 6)
    s.ar(425, 82, "حامل المرشّح", 11); s.en(425, 170, "0.45 µm, 47 mm", 9)
    s.box(530, 96, 100, 48, "مخبار مدرّج", "500 mL cylinder", "white")
    for (x1, x2) in [(150, 190), (280, 305), (345, 380), (470, 530)]:
        s.line(x1, 120, x2, 120, NAVY, 2.2, "ar")
    s.rect(60, 210, 640, 70, "#F5F8F9", LGRAY, 1, 6)
    s.en(380, 232, "SDI₁₅ = [ 1 − (tᵢ / t_f) ] × 100 / T", 15, NAVY, weight="700")
    s.ar(380, 252, "tᵢ: زمن جمع أول 500 مل · t_f: زمن جمع 500 مل بعد T دقيقة (عادة 15) · T: زمن الاختبار الكلي (دقيقة)", 11.5)
    s.ar(380, 270, "إن تعذّر جمع 500 مل خلال 15 دقيقة فالمرشّح مسدود جدًّا ويجب قطع الاختبار", 11, RED)
    return s.render()


def fig_lsi_scale():
    s = Svg(760, 190)
    s.ar(380, 22, "تفسير مؤشر لانجلييه (LSI) لتكوين CaCO₃", 15, NAVY, weight="700")
    s.en(380, 38, "Interpreting the Langelier Saturation Index: LSI = pH − pHs", 10)
    x0, w, y = 70, 620, 70
    def X(v): return x0 + (v + 3) / 6 * w
    s.rect(X(-3), y, X(-0.2) - X(-3), 44, "#CFEBD6", NAVY, 1.2, 0); s.rect(X(-0.2), y, X(0.2) - X(-0.2), 44, "#FBE9C6", NAVY, 1.2, 0); s.rect(X(0.2), y, X(3) - X(0.2), 44, "#F7DAD6", NAVY, 1.2, 0)
    s.ar((X(-3) + X(-0.2)) / 2, y + 20, "LSI سالب: ماء عدواني/مُذيب", 12); s.en((X(-3) + X(-0.2)) / 2, y + 36, "under-saturated: corrosive", 9)
    s.ar(X(0), y - 8, "اتزان", 11); s.ar((X(0.2) + X(3)) / 2, y + 20, "LSI موجب: ميل لترسيب CaCO₃", 12); s.en((X(0.2) + X(3)) / 2, y + 36, "supersaturated: scaling tendency", 9)
    s.line(x0, y + 44, x0 + w, y + 44, INK, 1.5)
    for v in range(-3, 4):
        s.line(X(v), y + 44, X(v), y + 50, INK, 1); s.en(X(v), y + 64, str(v), 10, INK)
    s.ar(380, y + 92, "ملاحظة: LSI صالح تقريبًا حتى TDS ≈ 10,000 ملغم/لتر؛ لمياه البحر والمركّز استخدم SDSI (ASTM D4582) أو برنامج الشركة المصنّعة", 11, RED)
    return s.render()


def fig_filtration_spectrum():
    s = Svg(760, 300)
    s.ar(380, 20, "طيف الترشيح: الأحجام النموذجية للملوثات وحدود العمليات", 15, NAVY, weight="700")
    s.en(380, 36, "Filtration spectrum (typical size ranges, µm, log scale; indicative only)", 10)
    x0, w, y0 = 60, 650, 60
    def X(v): return x0 + (math.log10(v) - (-4)) / (3 - (-4)) * w
    for v in [1e-4, 1e-3, 1e-2, 1e-1, 1, 10, 100, 1000]:
        s.line(X(v), y0, X(v), y0 + 215, LGRAY, 0.8)
        s.en(X(v), y0 + 232, f"{v:g}", 10, INK)
    s.ar(380, y0 + 252, "الحجم (ميكرومتر)", 11.5)
    rows = [("أيونات ذائبة", "Dissolved ions", 1e-4, 1e-3, NAVY), ("جزيئات عضوية صغيرة", "Small organics / humics", 1e-3, 1e-2, "#8E5BA8"), ("فيروسات", "Viruses", 0.02, 0.3, ORANGE),
            ("بكتيريا", "Bacteria", 0.3, 10, GREEN), ("طحالب وغرويات", "Algae / colloids", 1, 100, TEAL), ("رمل وطمي", "Silt / sand", 5, 1000, SAND)]
    for i, (a, e, lo, hi, c) in enumerate(rows):
        y = y0 + 6 + i * 18
        s.rect(X(lo), y, X(hi) - X(lo), 12, c, c, 0, 2)
        s.ar(X(hi) + 6 if X(hi) < 540 else X(lo) - 6, y + 10, a + " · " + e, 9.5, INK, "start" if X(hi) < 540 else "end")
    procs = [("تناضح عكسي RO", .0001, .001, RED), ("ترشيح نانوي NF", .001, .01, ORANGE), ("فائق UF", .01, .1, GREEN), ("دقيق MF", .1, 10, TEAL), ("مرشحات الوسائط/الكارتريدج", 5, 1000, GRAY)]
    for i, (a, lo, hi, c) in enumerate(procs):
        y = y0 + 125 + i * 18
        s.rect(X(lo), y, X(hi) - X(lo), 13, "white", c, 2, 2)
        s.ar(X(hi) + 6 if X(hi) < 500 else X(lo) - 6, y + 11, a, 10, c, "start" if X(hi) < 500 else "end", "700")
    return s.render()


def fig_cfs():
    s = Svg(760, 250)
    s.ar(380, 20, "سلسلة التخثير والتلبيد والترسيب/الطفو والترشيح", 15, NAVY, weight="700")
    s.en(380, 36, "Coagulation → flocculation → sedimentation (or DAF) → filtration", 10)
    s.line(20, 110, 70, 110, TEAL, 5, "ar")
    s.ar(45, 90, "ماء خام", 11); s.en(45, 138, "raw water", 8.5)
    s.rect(80, 70, 90, 80, PALE, NAVY, 2, 3)
    s.add('<g stroke="%s" stroke-width="2.5"><line x1="125" y1="62" x2="125" y2="125"/><line x1="105" y1="125" x2="145" y2="125"/><line x1="110" y1="115" x2="140" y2="135"/></g>' % NAVY)
    s.ar(125, 175, "خلط سريع", 11.5); s.en(125, 188, "rapid mix (coagulation)", 8.5)
    s.rect(200, 70, 150, 80, PALE, NAVY, 2, 3)
    s.add('<g stroke="%s" stroke-width="2.5"><line x1="245" y1="62" x2="245" y2="130"/><line x1="225" y1="105" x2="265" y2="105"/><line x1="305" y1="62" x2="305" y2="130"/><line x1="285" y1="105" x2="325" y2="105"/></g>' % NAVY)
    s.ar(275, 175, "تلبيد (خلط بطيء)", 11.5); s.en(275, 188, "flocculation (slow mix)", 8.5)
    s.poly([(170, 110), (200, 110)], stroke=NAVY, arrow="ar")
    s.poly([(350, 110), (380, 110)], stroke=NAVY, arrow="ar")
    s.poly([(380, 80), (520, 80), (540, 150), (360, 150), (380, 80)], PALE, NAVY, 2)
    s.poly([(440, 150), (470, 150), (460, 170), (450, 170), (440, 150)], "#D9B26F", NAVY, 1.5)
    s.ar(450, 195, "مروّق (ترسيب)", 11.5); s.en(450, 208, "clarifier (sludge at bottom)", 8.5)
    s.poly([(540, 110), (580, 110)], stroke=NAVY, arrow="ar")
    s.rect(580, 70, 100, 80, "#F5F8F9", NAVY, 2, 3)
    for i in range(3):
        s.rect(582, 110 + i * 12, 96, 10, [SAND, "#C9A96E", "#8C7A5B"][i], "none", 0, 0)
    s.ar(630, 175, "مرشّح وسائط", 11.5); s.en(630, 188, "media filter", 8.5)
    s.poly([(680, 110), (730, 110)], stroke=TEAL, sw=5, arrow="ar")
    s.ar(715, 90, "ماء مرشّح", 10.5); s.en(715, 138, "filtered", 8.5)
    s.rect(60, 215, 640, 28, "#FFF8E8", SAND, 1.2, 5)
    s.ar(380, 234, "كاشف التخثير (FeCl₃ أو Al₂(SO₄)₃) يُحقن قبل الخلط السريع، والمُلبِّد (بوليمر) قبل منطقة التلبيد", 11.5)
    return s.render()


def fig_media_filter():
    s = Svg(760, 310)
    s.ar(380, 20, "مرشّح وسائط ضغطي ثنائي الوسط: وضع الترشيح ووضع الغسيل العكسي", 15, NAVY, weight="700")
    s.en(380, 36, "Dual-media pressure filter: service mode and backwash mode", 10)
    for k, (x0, ar_, en_, down) in enumerate([(70, "وضع الترشيح", "Service (downflow)", True), (440, "غسيل عكسي", "Backwash (upflow)", False)]):
        s.rect(x0, 60, 220, 190, "white", NAVY, 3, 40)
        s.rect(x0 + 3, 150, 214, 25, "#C9A96E", "none", 0, 0)   # anthracite? we use  light = anthracite upper
        s.add(f'<rect x="{x0+3}" y="118" width="214" height="40" fill="#555E66" opacity="0.85"/>')
        s.add(f'<rect x="{x0+3}" y="158" width="214" height="45" fill="#E7D3A4"/>')
        s.add(f'<rect x="{x0+3}" y="203" width="214" height="16" fill="#A6A6A6"/>')
        s.add(f'<rect x="{x0+3}" y="219" width="214" height="28" fill="#D7EEF5" opacity="0.7"/>')
        s.add(f'<rect x="{x0+3}" y="62" width="214" height="56" fill="#D7EEF5" opacity="0.7"/>')
        s.ar(x0 + 110, 267, ar_, 12.5, NAVY, weight="700"); s.en(x0 + 110, 282, en_, 9.5)
        if down:
            s.line(x0 + 110, 20 + 18, x0 + 110, 76, TEAL, 4, "arb"); s.line(x0 + 110, 238, x0 + 110, 296, TEAL, 4, "arb")
        else:
            s.line(x0 + 110, 296, x0 + 110, 240, ORANGE, 4, "arb"); s.line(x0 + 110, 78, x0 + 110, 40, ORANGE, 4, "arb")
        s.en(x0 + 240, 138, "anthracite", 9, INK, "start"); s.en(x0 + 240, 182, "sand", 9, INK, "start"); s.en(x0 + 240, 211, "gravel", 9, INK, "start")
        s.ar(x0 - 10, 138, "أنثراسايت", 10, INK, "end"); s.ar(x0 - 10, 182, "رمل", 10, INK, "end"); s.ar(x0 - 10, 211, "حصى", 10, INK, "end")
    s.ar(380, 300, "الأنثراسايت الأخف أعلى والرمل الأثقل أسفل ليحتجز المرشح العمق كله", 11, GRAY)
    return s.render()


def fig_ro_three():
    s = Svg(760, 300)
    s.ar(380, 20, "التناضح الطبيعي والاتزان والتناضح العكسي", 15, NAVY, weight="700")
    s.en(380, 36, "Osmosis, equilibrium and reverse osmosis", 10)
    import random
    for k, (x0, ar_, en_) in enumerate([(25, "1) تناضح", "Osmosis: P_feed < π"), (270, "2) اتزان", "Equilibrium: ΔP = Δπ"), (515, "3) تناضح عكسي", "RO: ΔP > Δπ")]):
        w, h, y = 220, 170, 70
        s.rect(x0, y, w, h, "white", NAVY, 2, 2)
        mid = x0 + w / 2
        ll = [y + 45, y + 45, y + 45][k]
        lr = [y + 45, y + 45, y + 45][k]
        if k == 0: ll, lr = y + 70, y + 30
        if k == 1: ll, lr = y + 45, y + 45
        if k == 2: ll, lr = y + 20, y + 70
        s.rect(x0 + 2, ll, w / 2 - 4, y + h - ll - 2, "#D7EEF5", "none", 0, 0)
        s.rect(mid + 2, lr, w / 2 - 4, y + h - lr - 2, "#A7CFE3", "none", 0, 0)
        s.line(mid, y, mid, y + h, NAVY, 3.5, dash="4,3")
        random.seed(k * 7)
        for _ in range(11):
            s.circle(mid + 12 + random.random() * (w / 2 - 24), lr + 12 + random.random() * (y + h - lr - 26), 3.2, NAVY, NAVY, 0.5)
        s.ar(x0 + w / 4, y - 8, "ماء عذب", 10.5, TEAL); s.ar(x0 + 3 * w / 4, y - 8, "ملحي", 10.5, NAVY)
        s.ar(mid, y + h + 22, ar_, 12.5, NAVY, weight="700"); s.en(mid, y + h + 37, en_, 9.5)
        if k == 0: s.line(x0 + 80, y + 110, x0 + 150, y + 110, TEAL, 3.5, "arb")
        if k == 2:
            s.line(x0 + 160, y + 110, x0 + 90, y + 110, TEAL, 3.5, "arb")
            s.rect(x0 + w - 62, y - 22, 52, 14, RED, RED, 0, 2)
            s.en(x0 + w - 36, y - 11, "P ↓", 10, "white", weight="700")
            s.line(x0 + w - 36, y - 24, x0 + w - 36, y + lr - 14 - 5 + 10, RED, 2.5, "arr")
    return s.render()


def fig_solution_diffusion():
    s = Svg(760, 280)
    s.ar(380, 20, "نموذج الذوبان والانتشار: تدرّج التركيز والضغط عبر الغشاء", 15, NAVY, weight="700")
    s.en(380, 36, "Solution-diffusion model: concentration profile across the active layer", 10)
    x0, y0, w, h = 90, 60, 580, 150
    s.rect(x0, y0, w, h, "white", INK, 1.2, 0)
    s.rect(x0 + 230, y0, 120, h, "#E8D7EF", "#8E5BA8", 1.5, 0)
    s.ar(x0 + 290, y0 + h + 22, "الطبقة النشطة (بولي أميد)", 11.5, "#6C3F85"); s.en(x0 + 290, y0 + h + 36, "dense active layer, thickness δ", 9)
    s.ar(x0 + 115, y0 + h + 22, "جانب التغذية/المركّز", 11.5); s.ar(x0 + 465, y0 + h + 22, "جانب النفاذ", 11.5)
    s.poly([(x0, y0 + 40), (x0 + 220, y0 + 40), (x0 + 230, y0 + 52), (x0 + 350, y0 + 125), (x0 + 360, y0 + 128), (x0 + w, y0 + 128)], stroke=TEAL, sw=3)
    s.en(x0 + 8, y0 + 30, "C_b (bulk feed)", 10, TEAL, "start", "700")
    s.poly([(x0 + 150, y0 + 28), (x0 + 190, y0 + 28), (x0 + 224, y0 + 40)], stroke=RED, sw=1.2)
    s.en(x0 + 150, y0 + 22, "C_m (membrane wall) > C_b", 9.5, RED, "end")
    s.en(x0 + w - 8, y0 + 118, "C_p (permeate)", 10, TEAL, "end", "700")
    s.ar(x0 + 460, y0 + 70, "النفاذ منخفض الملوحة", 11.5, GRAY)
    s.line(x0 + 190, y0 + 60, x0 + 420, y0 + 60, ORANGE, 2.5, "arb")
    s.ar(x0 + 305, y0 + 54, "ماء + قليل من الملح", 10.5, ORANGE)
    s.rect(60, 250, 640, 22, "#F5F8F9", LGRAY, 1, 4)
    s.en(380, 266, "J_w = A (ΔP − Δπ)     J_s = B (C_m − C_p)", 12.5, NAVY, weight="700")
    return s.render()


def fig_flux_pressure():
    s = Svg(760, 300)
    s.ar(380, 20, "تدفق الماء عبر الغشاء مقابل الضغط المطبَّق", 15, NAVY, weight="700")
    s.en(380, 36, "Water flux vs applied pressure (illustrative: A = 1.0 L/m²·h·bar, Δπ = 30 bar, 25 °C)", 9.5)
    x0, y0, w, h = 90, 58, 580, 190
    chart_axes(s, x0, y0, w, h, 0, 80, 0, 60, [0, 10, 20, 30, 40, 50, 60, 70, 80], [0, 10, 20, 30, 40, 50, 60], "الضغط المطبّق ΔP (bar)", "تدفق الماء Jw", "", "L/m²·h")
    pts = [(p, max(0, 1.0 * (p - 30))) for p in range(0, 81, 5)]
    curve(s, x0, y0, w, h, 0, 80, 0, 60, pts, TEAL, 3, False)
    px = x0 + 30 / 80 * w
    s.line(px, y0 + h, px, y0, RED, 1.5, dash="5,3")
    s.ar(px - 5, y0 + 22, "لا ناتج تحت ΔP = Δπ", 11, RED, "end")
    s.en(px - 5, y0 + 36, "no flux below Δπ", 9, RED, "end")
    s.ar(x0 + 450, y0 + 90, "ميل الخط = نفاذية الغشاء A", 11.5, TEAL)
    return s.render()


def fig_recovery_energy():
    s = Svg(760, 300)
    s.ar(380, 20, "الحد الأدنى النظري للطاقة مقابل نسبة الاسترجاع (مياه بحر 35 جم/لتر)", 15, NAVY, weight="700")
    s.en(380, 36, "Thermodynamic minimum energy vs recovery (35 g/L NaCl-equivalent, ideal-solution calculation)", 9.5)
    x0, y0, w, h = 90, 58, 580, 190
    chart_axes(s, x0, y0, w, h, 0, 70, 0, 3, [0, 10, 20, 30, 40, 50, 60, 70], [0, 0.5, 1, 1.5, 2, 2.5, 3], "الاسترجاع r (%)", "الطاقة", "", "kWh/m³ permeate")
    # ideal solution: W = (pi0 / r) * ln(1/(1-r)) , pi0 = 27 bar -> kWh/m3 = bar*0.02778 ... 1 bar*m3 = 0.027778 kWh
    pi0 = 26.9
    pts = []
    for r in range(1, 71, 3):
        rr = r / 100
        pts.append((r, pi0 * 0.027778 * (1 / rr) * math.log(1 / (1 - rr))))
    curve(s, x0, y0, w, h, 0, 70, 0, 3, pts, TEAL, 3, False)
    s.ar(x0 + 380, y0 + 40, "عند 50%: ≈ 1.0 كيلوواط ساعة/م³ نظريًّا", 11.5, TEAL)
    s.en(x0 + 380, y0 + 54, "ideal minimum; real SWRO plants ≈ 2.5–4 kWh/m³ (whole plant incl. intake & pretreatment)", 8.5)
    s.line(x0 + 50 / 70 * w, y0 + h, x0 + 50 / 70 * w, y0, RED, 1.2, dash="4,3")
    return s.render()


def fig_msf():
    s = Svg(760, 330)
    s.ar(380, 20, "مخطط عملية التبخير الوميضي متعدد المراحل (MSF)", 15, NAVY, weight="700")
    s.en(380, 36, "Multi-Stage Flash (MSF): once-through principle with brine recirculation", 10)
    n = 5
    x0, y0, w, h = 90, 90, 480, 120
    s.rect(x0, y0, w, h, "#EEF7FA", NAVY, 2, 4)
    sw = w / n
    for i in range(n):
        xs = x0 + i * sw
        if i: s.line(xs, y0, xs, y0 + h, NAVY, 1.5)
        s.line(xs + 12, y0 + 52, xs + sw - 12, y0 + 52, TEAL, 2.5)   # condenser tubes
        s.add(f'<path d="M {xs+20} {y0+95} q {sw/2-20} 12 {sw-40} 0" stroke="{AQUA}" stroke-width="3" fill="none"/>')
        s.en(xs + sw / 2, y0 + 20, f"stage {i+1}", 9.5, NAVY)
        s.line(xs + sw / 2, y0 + 88, xs + sw / 2, y0 + 62, ORANGE, 1.5, "ar")
        s.line(xs + 14, y0 + h + 2, xs + sw - 14, y0 + h + 2, GREEN, 3)
    s.ar(x0 + w / 2, y0 + h + 22, "تجميع الناتج المقطَّر (Distillate tray)", 11, GREEN)
    s.box(10, 220, 90, 44, "سخّان الملح", "Brine heater", "#F7DAD6", RED, 12)
    s.ar(660, 100, "بخار التسخين", 11, RED); s.en(660, 113, "heating steam", 9)
    s.poly([(630, 120), (55, 120 + 0), (55, 220)], stroke="none")  # placeholder none
    s.poly([(630, 108), (50, 108 + 0)], stroke="none")
    s.line(615, 126, 100, 245, RED, 0.0)
    s.poly([(640, 128), (640, 242), (100, 242)], stroke=RED, sw=2.2, arrow="arr")
    s.ar(660, 190, "ماء بحر مُسخَّن", 10.5, RED)
    s.ar(380, 291, "تدخل مياه البحر من اليمين عبر أنابيب المكثفات (تسخين مسبق) ثم سخّان الملح فتتبخّر وميضيًا في كل مرحلة بضغط أقل", 10.5, GRAY)
    s.poly([(x0 + w, y0 + 30), (x0 + w + 60, y0 + 30)], stroke="none")
    s.line(x0 + w + 20, 60, x0 + 20, 60, TEAL, 2.5, "arb")
    s.ar(380, 56, "ماء بحر تغذية (يسخَّن في أنابيب المكثفات)", 11, TEAL)
    s.line(x0, y0 + h + 30, x0 - 55, y0 + h + 30, GREEN, 2.5, "ar")
    s.ar(x0 - 10, y0 + h + 52, "ماء عذب", 10.5, GREEN)
    s.line(x0 + w, y0 + h + 30, x0 + w + 60, y0 + h + 30, RED, 2.5, "arr")
    s.ar(x0 + w + 30, y0 + h + 52, "محلول ملحي", 10.5, RED)
    s.ar(x0 + w + 20, 74, "", 1)
    return s.render()


def fig_med():
    s = Svg(760, 320)
    s.ar(380, 20, "مخطط التقطير متعدد التأثير (MED)", 15, NAVY, weight="700")
    s.en(380, 36, "Multi-Effect Distillation (MED): vapor from each effect heats the next at lower pressure/temperature", 10)
    n = 4
    x0, y0, bw, h, gap = 60, 80, 120, 130, 22
    for i in range(n):
        x = x0 + i * (bw + gap)
        s.rect(x, y0, bw, h, "#EEF7FA", NAVY, 2, 6)
        s.line(x + 14, y0 + 40, x + bw - 14, y0 + 40, TEAL, 2.5)
        s.line(x + 14, y0 + 48, x + bw - 14, y0 + 48, TEAL, 2.5)
        for k in range(4):
            s.line(x + 24 + k * 24, y0 + 62, x + 24 + k * 24, y0 + 80, AQUA, 2, "ar")
        s.ar(x + bw / 2, y0 + 105, f"التأثير {i+1}", 11.5); s.en(x + bw / 2, y0 + 120, f"effect {i+1}", 9)
        s.en(x + bw / 2, y0 + 22, f"T{i+1} ↓" if i else "T1 (highest)", 9.5, [RED, ORANGE, SAND, TEAL][i], weight="700")
        if i < n - 1:
            s.line(x + bw - 14, y0 + 44, x + bw + gap + 14, y0 + 44, ORANGE, 2, "ar")
    s.line(30, y0 + 44, 52, y0 + 44, RED, 3, "arr"); s.ar(35, y0 + 28, "بخار", 10.5, RED); s.en(35, y0 + 18, "steam", 8.5)
    xl = x0 + (n - 1) * (bw + gap)
    s.box(xl + bw + 28, y0 + 20, 70, 50, "مكثّف نهائي", "Final condenser", PALE, NAVY, 11, 8.5)
    s.line(xl + bw, y0 + 44, xl + bw + 28, y0 + 44, ORANGE, 2, "ar")
    s.line(x0, y0 + h + 4, x0 + n * (bw + gap) - gap, y0 + h + 4, GREEN, 3)
    s.ar(300, y0 + h + 25, "ماء عذب مجمَّع من كل التأثيرات", 11, GREEN)
    s.line(40, y0 + 90, 40, y0 + h + 4, "none", 0)
    s.line(x0 + n * (bw + gap) + 30, y0 + 100, x0 + n * (bw + gap) + 82, y0 + 100, RED, 2.5, "arr"); s.ar(x0 + n * (bw + gap) + 60, y0 + 125, "محلول ملحي", 10.5, RED)
    s.rect(60, 268, 640, 38, "#F5F8F9", LGRAY, 1, 5)
    s.ar(380, 285, "في كل تأثير: بخار الأنابيب يتكثف فيعطي ماء عذبًا، وحرارته الكامنة تبخّر مياه بحر مرشوشة خارجها", 11.5)
    s.ar(380, 301, "تقل الحرارة والضغط من تأثير إلى التالي (T1 > T2 > T3 > T4)", 10.5, GRAY)
    return s.render()


def fig_tvc_mvc():
    s = Svg(760, 300)
    s.ar(380, 20, "ضغط البخار الحراري (TVC) والميكانيكي (MVC)", 15, NAVY, weight="700")
    s.en(380, 36, "Thermal and Mechanical Vapor Compression: recycling latent heat", 10)
    # TVC
    s.rect(30, 60, 330, 180, "#FAFCFD", LGRAY, 1, 8)
    s.ar(195, 82, "TVC: نافث بخاري", 12.5, NAVY, weight="700")
    s.rect(60, 110, 120, 100, "#EEF7FA", NAVY, 2, 5); s.ar(120, 168, "تأثير MED", 11.5)
    s.poly([(190, 122), (240, 122), (260, 137), (240, 152), (190, 152)], "#FBE9C6", NAVY, 2)
    s.ar(220, 175, "نافث (Thermocompressor)", 10.5)
    s.line(180, 120, 195, 130, ORANGE, 2.5, "ar"); s.line(180, 145, 195, 140, ORANGE, 2.5)
    s.line(290, 70, 215, 108, RED, 2.5, "arr"); s.ar(300, 70, "بخار عالي الضغط", 10, RED, "start")
    s.line(260, 137, 335, 137, RED, 2.5)
    s.ar(300, 130, "بخار مضغوط", 10, RED)
    s.line(335, 137, 335, 100, RED, 2.5); s.line(335, 100, 150, 100, RED, 2.5, "arr")
    # MVC
    s.rect(400, 60, 330, 180, "#FAFCFD", LGRAY, 1, 8)
    s.ar(565, 82, "MVC: ضاغط ميكانيكي", 12.5, NAVY, weight="700")
    s.rect(430, 110, 120, 100, "#EEF7FA", NAVY, 2, 5); s.ar(490, 168, "مبخّر", 11.5)
    s.circle(620, 135, 26, "#FBE9C6", NAVY, 2); s.ar(620, 139, "ضاغط", 11.5)
    s.line(550, 135, 594, 135, ORANGE, 2.5, "ar")
    s.line(646, 135, 690, 135, RED, 2.5); s.line(690, 135, 690, 100, RED, 2.5); s.line(690, 100, 470, 100, RED, 2.5, "arr")
    s.ar(620, 190, "كهرباء → ضاغط", 10.5, ORANGE)
    s.ar(380, 262, "في الاثنين يُعاد استخدام الحرارة الكامنة للبخار الناتج بدل رميها في مكثف التبريد", 11.5)
    s.ar(380, 281, "TVC تستفيد من بخار ضغط متوسط · MVC تعتمد على الكهرباء فقط ولا تحتاج بخارًا خارجيًّا", 10.5, GRAY)
    return s.render()


def fig_ed():
    s = Svg(760, 280)
    s.ar(380, 20, "مبدأ الفصل الكهربائي الغشائي (ED / EDR)", 15, NAVY, weight="700")
    s.en(380, 36, "Electrodialysis: ion-exchange membranes and an electric field remove ions (cell pairs)", 10)
    x0, y0, w, h = 110, 60, 540, 150
    s.rect(x0, y0, w, h, "#EEF7FA", NAVY, 2, 4)
    xs = [x0 + 90, x0 + 180, x0 + 270, x0 + 360, x0 + 450]
    for i, x in enumerate(xs):
        c = RED if i % 2 == 0 else TEAL
        s.rect(x - 4, y0, 8, h, c, c, 0, 0)
        s.en(x, y0 - 6, "CEM" if i % 2 == 0 else "AEM", 9, c, weight="700")
    s.rect(x0 - 40, y0, 36, h, "#8B96A0", INK, 1.5, 3); s.en(x0 - 22, y0 + h / 2, "−", 22, "white", weight="700")
    s.rect(x0 + w + 4, y0, 36, h, "#8B96A0", INK, 1.5, 3); s.en(x0 + w + 22, y0 + h / 2, "+", 22, "white", weight="700")
    for (cx, cy) in [(x0 + 45, y0 + 50), (x0 + 130, y0 + 110), (x0 + 225, y0 + 60)]:
        s.line(cx, cy, cx - 35, cy, RED, 2, "arr"); s.en(cx, cy - 6, "Na⁺", 9, RED)
    for (cx, cy) in [(x0 + 45, y0 + 100), (x0 + 130, y0 + 40), (x0 + 225, y0 + 110)]:
        s.line(cx, cy, cx + 35, cy, TEAL, 2, "arb"); s.en(cx, cy - 6, "Cl⁻", 9, TEAL)
    s.ar(x0 + 135, y0 + h + 22, "قناة مخفّفة (ناتج)", 11, GREEN); s.ar(x0 + 315, y0 + h + 22, "قناة مركّزة (محلول ملحي)", 11, RED)
    s.ar(380, 262, "CEM غشاء يمرّر الكاتيونات فقط · AEM غشاء يمرّر الأنيونات فقط · في EDR يُعكس القطبان دوريًّا لتقليل الترسّب", 10.5, GRAY)
    return s.render()


def fig_tech_energy():
    s = Svg(760, 330)
    s.ar(380, 20, "مقارنة استهلاك الطاقة الإرشادي للتقنيات (لكل م³ ماء ناتج)", 15, NAVY, weight="700")
    s.en(380, 36, "Indicative specific energy ranges (literature ranges; plant-specific values differ; thermal shown as electric-equivalent + heat)", 9)
    data = [("SWRO", "تناضح عكسي للبحر", 2.5, 4.0, 0, 0, TEAL), ("MED", "MED", 1.5, 2.5, 40, 65, ORANGE), ("MSF", "MSF", 3.0, 5.0, 60, 100, RED), ("MVC", "MVC", 7.0, 12.0, 0, 0, "#8E5BA8"),
            ("BWRO", "تناضح عكسي للمالحة", 0.5, 2.5, 0, 0, GREEN), ("EDR", "EDR", 0.5, 2.5, 0, 0, NAVY)]
    x0, y0, w = 190, 60, 480
    mx = 13
    for t in [0, 2, 4, 6, 8, 10, 12]:
        px = x0 + t / mx * w
        s.line(px, y0, px, y0 + 6 * 38 + 4, LGRAY, 0.8); s.en(px, y0 + 6 * 38 + 18, str(t), 10, INK)
    for i, (n, ar_, lo, hi, tl, th, col) in enumerate(data):
        y = y0 + i * 38 + 6
        s.en(x0 - 70, y + 17, n, 12.5, INK, "end", "700"); s.ar(x0 - 8, y + 17, ar_, 10.5, GRAY, "end")
        s.rect(x0 + lo / mx * w, y, (hi - lo) / mx * w, 22, col, col, 0, 3)
        s.en(x0 + hi / mx * w + 6, y + 16, f"{lo:g}–{hi:g} kWh_e/m³" + (f"  +  {tl}–{th} kWh_th/m³" if tl else ""), 9.5, INK, "start")
    s.ar(x0 + w / 2, y0 + 6 * 38 + 36, "الطاقة الكهربائية النوعية (kWh/m³)", 11.5)
    s.ar(380, 322, "الطاقة الحرارية لا تُقارَن مباشرةً بالكهربائية: راجع مفهوم الطاقة المكافئة في الفصل السادس", 10.5, RED)
    return s.render()


def fig_tech_map():
    s = Svg(760, 250)
    s.ar(380, 20, "اختيار التقنية حسب ملوحة التغذية", 15, NAVY, weight="700")
    s.en(380, 36, "Typical application windows by feed salinity (TDS, mg/L)", 10)
    x0, w, y0 = 150, 560, 54
    def X(v): return x0 + (math.log10(v) - 2.7) / (5 - 2.7) * w
    for v in [500, 1000, 5000, 10000, 35000, 100000]:
        s.line(X(v), y0, X(v), y0 + 160, LGRAY, 0.8); s.en(X(v), y0 + 175, f"{v:,}", 9.5, INK)
    rows = [("NF", 500, 10000, ORANGE), ("EDR/ED", 500, 12000, NAVY), ("BWRO", 1000, 15000, GREEN), ("SWRO", 15000, 50000, TEAL), ("MSF / MED", 20000, 70000, RED), ("MVC / ZLD", 5000, 100000, "#8E5BA8")]
    for i, (n, lo, hi, c) in enumerate(rows):
        y = y0 + 8 + i * 25
        s.rect(X(lo), y, X(hi) - X(lo), 16, c, c, 0, 3); s.en(x0 - 8, y + 13, n, 11, INK, "end", "700")
    s.ar(380, y0 + 200, "نطاقات إرشادية؛ الاختيار الفعلي يعتمد على الطاقة والكلفة والجودة المطلوبة والبيئة", 11, GRAY)
    return s.render()


def fig_intake_hint():
    s = Svg(760, 230)
    s.ar(380, 20, "أنواع مصادر المياه الخام وتأثير جودتها على التصميم", 15, NAVY, weight="700")
    s.en(380, 36, "Raw-water source types and their design implications", 10)
    cols = [("مياه بحر (مفتوحة)", "Open seawater", "TDS 35,000–45,000 · SDI مرتفع · عكارة وطحالب متغيرة", TEAL),
            ("آبار شاطئية", "Beach wells", "ترشيح طبيعي · SDI منخفض · قد تحوي حديدًا ومنجنيزًا", GREEN),
            ("مياه مالحة جوفية", "Brackish groundwater", "TDS 1,000–15,000 · ثبات جيد · خطر ترسّبات", ORANGE),
            ("مياه سطحية", "Surface water", "عكارة وعضويات موسمية · TDS منخفض", NAVY)]
    for i, (a, e, d, c) in enumerate(cols):
        x = 30 + i * 180
        s.rect(x, 56, 165, 150, "#FAFCFD", c, 2, 8)
        s.rect(x, 56, 165, 34, c, c, 0, 8)
        s.ar(x + 82, 78, a, 12.5, "white", weight="700")
        s.en(x + 82, 110, e, 10, c, weight="700")
        words = d.split(" · ")
        for j, wd in enumerate(words):
            s.ar(x + 82, 135 + j * 22, wd, 10.5, INK)
    return s.render()


# ----------------------------------------------------------------------------------------------
# Volume 5 figures
# ----------------------------------------------------------------------------------------------
def _fouling_curve(kind, days):
    """Normalised differential pressure (DP_t/DP_0) as a teaching model."""
    d = days / 365.0
    if kind == "bio":
        return 1.0 + 0.10 * d + 0.34 * d * d
    if kind == "scale":
        return 1.0 + 0.03 * d + 0.62 * max(0.0, d - 0.42) ** 1.5
    return 1.0 + (0.16 if days >= 120 else 0.0) + 0.05 * d


def fig_fouling_time():
    s = Svg(760, 360)
    x0, y0, w, h = 70, 46, 640, 250
    chart_axes(s, x0, y0, w, h, 0, 730, 1.0, 1.75, [0, 120, 240, 365, 480, 600, 730],
               [1.0, 1.15, 1.3, 1.45, 1.6, 1.75], "الزمن (يوم)", "هبوط الضغط المصحح / قيمته الابتدائية",
               "days", "DP / DP0", fmt=lambda v: f"{v:g}")
    for kind, col, lab in [("bio", TEAL, "تلوث حيوي"), ("scale", RED, "ترسب معدني"), ("part", ORANGE, "انسداد جسيمي")]:
        pts = [(x0 + i * w / 146, y0 + h - (_fouling_curve(kind, i * 5) - 1.0) / 0.75 * h) for i in range(147)]
        s.poly(pts, stroke=col, sw=3)
    s.line(x0, y0 + h - (0.15 / 0.75) * h, x0 + w, y0 + h - (0.15 / 0.75) * h, GRAY, 1.4, dash="7,5")
    s.en(x0 + 12, y0 + h - (0.15 / 0.75) * h - 7, "+15% = cleaning trigger", 9.5, GRAY, "start")
    for i, dd in enumerate([150, 300]):
        xx = x0 + dd / 730 * w
        yy = y0 + h - (_fouling_curve("bio", dd) - 1.0) / 0.75 * h
        s.circle(xx, yy, 5, "white", TEAL, 2.4)
        s.ar(xx + 4, yy - 12, "تنظيف", 10, TEAL)
    s.rect(x0 + w - 150, y0 + 8, 138, 66, "white", LGRAY, 1)
    for j, (col, lab) in enumerate([(TEAL, "تلوث حيوي"), (RED, "ترسب"), (ORANGE, "جسيمي")]):
        s.line(x0 + w - 140, y0 + 22 + j * 18, x0 + w - 118, y0 + 22 + j * 18, col, 3)
        s.ar(x0 + w - 112, y0 + 26 + j * 18, lab, 10.5, INK, "start")
    return s.render()


def _sec(R, erd=0.0, eta_p=0.85, pi_f=29.4, dp_net=12.0, aux=0.22):
    cf = 1.0 / (1.0 - R)
    pi_b = pi_f * cf
    p_f = pi_b + dp_net
    sec_hp = p_f / (36.0 * R * eta_p)
    rec = erd * (p_f - 2.0) * (1.0 - R) / (36.0 * R)
    return sec_hp - rec + aux, p_f


def fig_sec_recovery():
    s = Svg(760, 360)
    x0, y0, w, h = 70, 46, 640, 250
    chart_axes(s, x0, y0, w, h, 30, 60, 2.0, 8.0, [30, 35, 40, 45, 50, 55, 60],
               [2, 3, 4, 5, 6, 7, 8], "الاسترجاع (%)", "الاستهلاك النوعي (ك.و.س/م³)",
               "recovery %", "SEC kWh/m3", fmt=lambda v: f"{v:g}")
    for erd, col, lab in [(0.0, RED, "بلا استرجاع"), (0.80, ORANGE, "استرجاع 80%"), (0.95, TEAL, "استرجاع 95%")]:
        pts = []
        for i in range(0, 121):
            R = 0.30 + i * 0.0025
            v, _ = _sec(R, erd)
            pts.append((x0 + (R * 100 - 30) / 30 * w, y0 + h - (v - 2.0) / 6.0 * h))
        s.poly(pts, stroke=col, sw=3)
    s.rect(x0 + w - 152, y0 + 8, 140, 62, "white", LGRAY, 1)
    for j, (col, lab) in enumerate([(RED, "بلا استرجاع"), (ORANGE, "استرجاع 80%"), (TEAL, "استرجاع 95%")]):
        s.line(x0 + w - 142, y0 + 22 + j * 17, x0 + w - 120, y0 + 22 + j * 17, col, 3)
        s.ar(x0 + w - 114, y0 + 26 + j * 17, lab, 10.5, INK, "start")
    return s.render()


def fig_lcow_tech():
    s = Svg(760, 380)
    x0, y0, w, h = 80, 40, 620, 250
    bars = [("RO · 0.08 $/kWh", [(0.335, NAVY, "رأس المال"), (0.228, TEAL, "الطاقة"), (0.150, SAND, "تشغيل آخر")]),
            ("RO · 0.12 $/kWh", [(0.335, NAVY, "رأس المال"), (0.342, TEAL, "الطاقة"), (0.150, SAND, "تشغيل آخر")]),
            ("RO محسّن 2.60", [(0.335, NAVY, "رأس المال"), (0.208, TEAL, "الطاقة"), (0.150, SAND, "تشغيل آخر")]),
            ("حراري · حرارة مجانية", [(0.558, NAVY, "رأس المال"), (0.040, TEAL, "الطاقة"), (0.180, SAND, "تشغيل آخر")])]
    ymax = 0.90
    s.line(x0, y0 + h, x0 + w, y0 + h, INK, 1.6)
    s.line(x0, y0, x0, y0 + h, INK, 1.6)
    for v in [0.0, 0.2, 0.4, 0.6, 0.8]:
        yy = y0 + h - v / ymax * h
        s.line(x0, yy, x0 + w, yy, LGRAY, 1)
        s.en(x0 - 8, yy + 4, f"{v:.1f}", 10, GRAY, "end")
    bw = w / len(bars) * 0.5
    for i, (lab, comps) in enumerate(bars):
        cx = x0 + (i + 0.5) * w / len(bars)
        acc = 0.0
        for val, col, _ in comps:
            yb = y0 + h - acc / ymax * h
            hh = val / ymax * h
            s.rect(cx - bw / 2, yb - hh, bw, hh, col, "white", 1, 0)
            acc += val
        tot = sum(v for v, _, _ in comps)
        s.en(cx, y0 + h - tot / ymax * h - 8, f"{tot:.3f}", 10.5, INK, weight="700")
        s.ar(cx, y0 + h + 20, lab, 10.5, INK)
    s.en(28, y0 + h / 2, "LCOW $/m3", 10.5, GRAY, "middle", style='transform="rotate(-90 28 %d)"' % (y0 + h / 2))
    s.rect(x0 + w - 118, y0 + 6, 108, 60, "white", LGRAY, 1)
    for j, (col, lab) in enumerate([(NAVY, "رأس المال"), (TEAL, "الطاقة"), (SAND, "تشغيل آخر")]):
        s.rect(x0 + w - 110, y0 + 12 + j * 17, 14, 11, col, "white", 1, 2)
        s.ar(x0 + w - 90, y0 + 22 + j * 17, lab, 10.5, INK, "start")
    return s.render()


def fig_membrane_decision():
    s = Svg(780, 470)
    # (gate, exit label, outcome on exit) - "continue down" carries the opposite label
    chain = [("هبوط الضغط بعد تنظيف فعّال أعلى من 15%؟", "لا",
              "العنصر عاد بالتنظيف: أعد القياس بعد ثلاثة أشهر"),
             ("النفاذية المصححة أقل من 75% من قيمتها الأولى؟", "لا",
              "التلف في الطبقة المتراكمة: بروتوكول تنظيف آخر ثم قياس"),
             ("هل العناصر في المرحلة الأولى فقط؟", "نعم",
              "استبدل المرحلة الأولى وحدها"),
             ("عمر العناصر تجاوز 5 سنوات والنفاذية ثابتة؟", "لا",
              "أعد ترتيب العناصر بين المرحلتين قبل أي شراء"),
             ("هل التغذية مطابقة لحدود المعالجة الأولية؟", "لا",
              "أصلح المعالجة الأولية أولًا ثم أعد التقييم")]
    xq, wq = 150, 280
    xa, wa = 470, 300
    y0, step, h = 14, 74, 52
    for i, (q, lab, out) in enumerate(chain):
        y = y0 + i * step
        s.rect(xq, y, wq, h, PALE, NAVY, 2, 10)
        s.ar(xq + wq / 2, y + h / 2 + 5, q, 11, INK)
        s.rect(xa, y, wa, h, "#F3F8F1", GREEN, 2, 10)
        s.ar(xa + wa / 2, y + h / 2 + 5, out, 10.5, INK)
        s.line(xq + wq, y + h / 2, xa - 6, y + h / 2, NAVY, 1.8, "ar")
        s.ar(xq + wq + 10, y + h / 2 - 7, lab, 10, RED if lab == "نعم" else TEAL, "start")
        if i < len(chain) - 1:
            s.line(xq + wq / 2, y + h, xq + wq / 2, y + step - 6, NAVY, 1.8, "ar")
            s.ar(xq + wq / 2 + 12, y + h + 14, "لا" if lab == "نعم" else "نعم", 10, TEAL, "start")
    yb = y0 + len(chain) * step + 4
    s.rect(150, yb, 620, 52, "#FDF6EC", ORANGE, 1.5, 10)
    s.ar(460, yb + 21, "كل قرار يُسجَّل بالرقم: هبوط الضغط المصحح، النفاذية، الاسترجاع، ونتيجة آخر تنظيف.", 10.5, INK)
    s.ar(460, yb + 39, "بلا هذه الأرقام الأربعة يكون القرار رأيًا لا قياسًا.", 10.5, GRAY)
    s.ar(460, yb + 74, "القراءة: اتبع سهم «نعم» أو «لا» حسب جواب البوابة؛ والخروج إلى اليمين يعني إجراءً، والاستمرار لأسفل يعني بقاء الشك.", 10, GRAY)
    return s.render()


FIGS = {
    "plant_flow": fig_plant_flow, "salinity_scale": fig_salinity_scale, "water_molecule": fig_water_molecule,
    "properties": fig_properties, "osmosis_cell": fig_osmosis_cell, "composition": fig_composition, "carbonate": fig_carbonate,
    "sdi": fig_sdi, "lsi_scale": fig_lsi_scale, "filtration_spectrum": fig_filtration_spectrum, "cfs": fig_cfs,
    "media_filter": fig_media_filter, "ro_three": fig_ro_three, "solution_diffusion": fig_solution_diffusion,
    "flux_pressure": fig_flux_pressure, "recovery_energy": fig_recovery_energy, "msf": fig_msf, "med": fig_med,
    "tvc_mvc": fig_tvc_mvc, "ed": fig_ed, "tech_energy": fig_tech_energy, "tech_map": fig_tech_map, "sources": fig_intake_hint,
    "fouling_time": fig_fouling_time, "sec_recovery": fig_sec_recovery,
    "lcow_tech": fig_lcow_tech, "membrane_decision": fig_membrane_decision,
}

if __name__ == "__main__":
    os.makedirs("/downloads/v3/figs", exist_ok=True)
    for k, f in FIGS.items():
        open(f"/downloads/v3/figs/{k}.svg", "w", encoding="utf-8").write(f())
    print("ok", len(FIGS))
