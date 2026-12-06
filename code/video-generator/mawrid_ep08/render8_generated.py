# -*- coding: utf-8 -*-
"""MAWRID groundwater series - frame renderer (rebuilt)."""
import math
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS = 1280, 720, 25
ND = "/usr/share/fonts/truetype/noto/"
DV = "/usr/share/fonts/truetype/dejavu/"
FA = {
    "kufi_b": ND + "NotoKufiArabic-Bold.ttf",
    "kufi_m": ND + "NotoKufiArabic-Medium.ttf",
    "sans_b": ND + "NotoSansArabic-Bold.ttf",
    "sans_sb": ND + "NotoSansArabic-SemiBold.ttf",
    "sans_m": ND + "NotoSansArabic-Medium.ttf",
    "sans_r": ND + "NotoSansArabic-Regular.ttf",
    "lat_b": DV + "DejaVuSans-Bold.ttf",
    "lat_r": DV + "DejaVuSans.ttf",
}
_fc = {}
def font(kind, size):
    key = (kind, int(size))
    if key not in _fc:
        _fc[key] = ImageFont.truetype(FA[kind], int(size))
    return _fc[key]

C = dict(
    bg=(10, 21, 27), bg2=(14, 31, 39), panel=(17, 36, 45), panel2=(22, 45, 56),
    ink=(238, 244, 246), muted=(142, 166, 177), dim=(96, 120, 130),
    water=(58, 170, 214), water_d=(26, 100, 132), water_l=(126, 208, 236),
    clay=(152, 110, 76), clay_d=(104, 74, 50), granite=(128, 142, 151), granite_d=(84, 96, 104),
    amber=(232, 163, 61), red=(214, 92, 78), green=(96, 186, 130), line=(48, 76, 88),
)

def mix(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

def ease(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)

def seg(t, a, b):
    if b <= a:
        return 1.0 if t >= b else 0.0
    return ease((t - a) / (b - a))

_AR = "٠١٢٣٤٥٦٧٨٩"
_AW = "0123456789"
_TT = str.maketrans(_AR, _AW)
_TT[ord("٫")] = "."
_TT[ord("٬")] = ","

ARABIC_RANGE = lambda ch: ('\u0600' <= ch <= '\u06ff') or ('\u0750' <= ch <= '\u077f') \
    or ('\ufb50' <= ch <= '\ufdff') or ('\ufe70' <= ch <= '\ufeff')

def split_runs(s):
    runs = []
    for ch in s:
        k = "ar" if ARABIC_RANGE(ch) else "lat"
        if runs and runs[-1][1] == k:
            runs[-1][0] += ch
        else:
            runs.append([ch, k])
    return [(r[0], r[1]) for r in runs]

def layout_runs(s):
    items = []
    cur = ""
    kind = None
    pending = False
    sp = ""
    for ch in s:
        if ch.isspace():
            sp += " "
            continue
        k = "ar" if ARABIC_RANGE(ch) else "lat"
        if cur and k != kind:
            items.append([cur, kind, pending])
            cur = ""
            pending = bool(sp)
            sp = ""
        elif not cur and sp:
            pending = bool(sp)
            sp = ""
        if not cur:
            kind = k
        cur += sp + ch
        sp = ""
    if cur:
        items.append([cur, kind, pending])
    return items


LAT = {"kufi_b": "lat_b", "kufi_m": "lat_r", "sans_b": "lat_b", "sans_sb": "lat_b",
       "sans_m": "lat_r", "sans_r": "lat_r", "lat_b": "lat_b", "lat_r": "lat_r"}

_BG = {}

class Cv:
    def __init__(self, S=1.0, bg=True):
        self.S = S
        self.W = int(W * S)
        self.H = int(H * S)
        if bg:
            if S not in _BG:
                _BG[S] = self._make_bg()
            self.img = _BG[S].copy()
        else:
            self.img = Image.new("RGBA", (self.W, self.H), C["bg"] + (255,))

    def _make_bg(self):
        im = Image.new("RGB", (self.W, self.H), C["bg"])
        d = ImageDraw.Draw(im)
        for y in range(self.H):
            f = y / max(1, self.H - 1)
            d.line([(0, y), (self.W, y)], fill=mix(C["bg"], C["bg2"], f * 0.9))
        glow = Image.new("L", (self.W, self.H), 0)
        gd = ImageDraw.Draw(glow)
        gd.ellipse((-int(self.W * 0.25), -int(self.H * 0.6), int(self.W * 0.9), int(self.H * 0.55)), fill=26)
        glow = glow.filter(ImageFilter.GaussianBlur(int(90 * self.S) + 1))
        tint = Image.new("RGB", (self.W, self.H), (18, 44, 54))
        im = Image.composite(tint, im, glow.point(lambda v: int(v * 0.55)))
        return im.convert("RGBA")

    # ---------- primitives ----------
    def _blend(self, bbox, fn):
        x0 = int(math.floor(bbox[0])); y0 = int(math.floor(bbox[1]))
        x1 = int(math.ceil(bbox[2])); y1 = int(math.ceil(bbox[3]))
        x0 = max(0, x0); y0 = max(0, y0)
        x1 = min(self.W, x1); y1 = min(self.H, y1)
        if x1 <= x0 or y1 <= y0:
            return
        lay = Image.new("RGBA", (x1 - x0, y1 - y0), (0, 0, 0, 0))
        fn(ImageDraw.Draw(lay), x0, y0)
        self.img.alpha_composite(lay, (x0, y0))

    def _col(self, col):
        col = tuple(col)
        if len(col) == 3:
            col = col + (255,)
        return col

    def line(self, pts, col, width=1):
        col = self._col(col)
        S = self.S
        p = [(x * S, y * S) for (x, y) in pts]
        xs = [q[0] for q in p]; ys = [q[1] for q in p]
        m = width * S + 2
        bb = (min(xs) - m, min(ys) - m, max(xs) + m, max(ys) + m)
        def draw(d, ox, oy):
            d.line([(x - ox, y - oy) for (x, y) in p], fill=col, width=max(1, int(round(width * S))), joint="curve")
        self._blend(bb, draw)

    def rect(self, box, fill=None, r=0, outline=None, width=1):
        S = self.S
        x0, y0, x1, y1 = [v * S for v in box]
        bb = (x0 - width * S - 2, y0 - width * S - 2, x1 + width * S + 2, y1 + width * S + 2)
        f = self._col(fill) if fill is not None else None
        o = self._col(outline) if outline is not None else None
        w = max(1, int(round(width * S)))
        rr = r * S
        def draw(d, ox, oy):
            d.rounded_rectangle((x0 - ox, y0 - oy, x1 - ox, y1 - oy), radius=rr, fill=f, outline=o, width=w)
        self._blend(bb, draw)

    def ellipse(self, box, fill=None, outline=None, width=1):
        S = self.S
        x0, y0, x1, y1 = [v * S for v in box]
        bb = (x0 - width * S - 2, y0 - width * S - 2, x1 + width * S + 2, y1 + width * S + 2)
        f = self._col(fill) if fill is not None else None
        o = self._col(outline) if outline is not None else None
        w = max(1, int(round(width * S)))
        def draw(d, ox, oy):
            d.ellipse((x0 - ox, y0 - oy, x1 - ox, y1 - oy), fill=f, outline=o, width=w)
        self._blend(bb, draw)

    def text(self, s, kind, size, xy, col, anchor="mm", alpha=1.0, rtl=True):
        if alpha <= 0.004 or not s:
            return
        s = s.translate(_TT)
        S = self.S
        sz = size * S
        fa = font(kind, sz)
        fl = font(LAT.get(kind, "lat_r"), sz)
        probe = ImageDraw.Draw(self.img)
        parts = []
        for txt, k, gsp in layout_runs(s):
            gap = 0.26 * sz if gsp else 0.0
            if not txt:
                continue
            f = fa if k == "ar" else fl
            d_ = "rtl" if k == "ar" else "ltr"
            try:
                bb = probe.textbbox((0, 0), txt, font=f, anchor="la", direction=d_, language="ar")
            except Exception:
                bb = probe.textbbox((0, 0), txt, font=f, anchor="la")
            parts.append((txt, k, f, d_, bb, gap))
        total = sum(p[4][2] + p[5] for p in parts)
        asc = max(-p[4][1] for p in parts)
        desc = max(p[4][3] for p in parts)
        hgt = asc + desc
        X = xy[0] * S; Y = xy[1] * S
        ax = anchor[0] if len(anchor) > 0 else "m"
        ay = anchor[1] if len(anchor) > 1 else "m"
        if ax == "l":
            left = X
        elif ax == "r":
            left = X - total
        else:
            left = X - total / 2.0
        if ay in ("a", "t"):
            top = Y
        elif ay in ("s", "b"):
            top = Y - hgt
        else:
            top = Y - hgt / 2.0
        col = self._col(col)
        fill = (col[0], col[1], col[2], int(max(0, min(255, col[3] * alpha))))
        pad = 6
        lay = Image.new("RGBA", (max(1, int(total) + 2 * pad), max(1, int(hgt) + 2 * pad)), (0, 0, 0, 0))
        dl = ImageDraw.Draw(lay)
        if rtl:
            cursor = pad + total
            for txt, k, f, d_, bb, gap in parts:
                cursor -= gap
                x = cursor - bb[2]
                try:
                    dl.text((x - bb[0], pad + asc - bb[1]), txt, font=f, fill=fill, anchor="la",
                            direction=d_, language="ar")
                except Exception:
                    dl.text((x - bb[0], pad + asc - bb[1]), txt, font=f, fill=fill, anchor="la")
                cursor = x
        else:
            x = pad
            for txt, k, f, d_, bb, gap in parts:
                x += gap
                try:
                    dl.text((x - bb[0], pad + asc - bb[1]), txt, font=f, fill=fill, anchor="la",
                            direction=d_, language="ar")
                except Exception:
                    dl.text((x - bb[0], pad + asc - bb[1]), txt, font=f, fill=fill, anchor="la")
                x += bb[2]
        self.img.alpha_composite(lay, (int(left) - pad, int(top) - pad))

def chrome(cv, title):
    cv.text("مورد", "kufi_b", 20, (1210, 42), C["muted"], anchor="rm", alpha=0.9)
    cv.line([(1122, 54), (1206, 54)], C["water_d"], 1.6)
    cv.text(title, "sans_m", 18, (1110, 42), C["dim"], anchor="rm", alpha=0.9)

def panel(cv, x0, y0, x1, y1, alpha=1.0):
    cv.rect((x0, y0, x1, y1), (17, 36, 45, int(255 * alpha)), r=10, outline=(48, 76, 88, int(255 * alpha)), width=1.5)

def arrow(cv, x0, y0, x1, y1, col, w=2.4, head=11):
    cv.line([(x0, y0), (x1, y1)], col, w)
    a = math.atan2(y1 - y0, x1 - x0)
    for s in (+1, -1):
        cv.line([(x1, y1), (x1 - head * math.cos(a - s * 0.45), y1 - head * math.sin(a - s * 0.45))], col, w)

def well(cv, x, top, bot, w=26, col=(128, 142, 151, 170)):
    cv.rect((x - w / 2, top, x + w / 2, bot), col, r=4)

def grains(cv, x0, y0, x1, y1, r, col, fill_col, gap=0.0, jitter=0):
    step = 2 * r + gap
    yy = y0 + r
    row = 0
    while yy < y1 - r:
        xx = x0 + r + (r if row % 2 else 0)
        while xx < x1 - r:
            cv.ellipse((xx - r, yy - r, xx + r, yy + r), fill_col, outline=col, width=1.2)
            xx += step
        yy += step * 0.88
        row += 1


# -*- coding: utf-8 -*-
# MAWRID ep.8 - analytical models and superposition

def s1(cv, t, d):
    chrome(cv, "8 · الحفرة والهدف")
    cv.text("25 في 15 متر · والمية على متر", "kufi_b", 29, (640, 92), C["ink"], alpha=seg(t, .2, 1.2))
    a = seg(t, 1.2, 2.2)
    if a <= 0: return
    panel(cv, 60, 150, 1220, 590, alpha=a)
    gy = 250
    cv.line([(120, gy), (1180, gy)], (120, 134, 144, int(230 * a)), 3)
    cv.text("سطح الأرض", "sans_m", 15, (1090, gy - 20), C["muted"], alpha=a)
    b = seg(t, 2.8, 4.0)
    if b > 0:
        cv.line([(120, 290), (1180, 290)], (56, 160, 200, int(190 * b)), 2)
        cv.text("منسوب المية · عمق 1.00 m", "sans_m", 17, (1000, 272), C["water_l"], alpha=b)
    c = seg(t, 4.8, 6.4)
    if c > 0:
        cv.rect((420, gy, 860, 470), (24, 46, 56, int(255 * c)), r=4, outline=(200, 150, 60, int(220 * c)), width=2.5)
        cv.text("الحفرة 25 × 15", "sans_sb", 20, (640, 360), C["muted"], alpha=c)
        cv.text("k = 5×10^-4 m/s", "sans_sb", 20, (640, 410), C["ink"], rtl=False, alpha=c)
        cv.text("رمل", "sans_m", 16, (640, 440), C["granite"], alpha=c)
    e = seg(t, 7.6, 9.2)
    if e > 0:
        arrow(cv, 960, 290, 960, 470, (232, 163, 61, int(240 * e)), 3)
        arrow(cv, 960, 470, 960, 290, (232, 163, 61, int(240 * e)), 3)
        cv.text("5.5 m", "sans_sb", 24, (1010, 380), C["amber"], rtl=False, alpha=e)
        cv.text("هبوط مطلوب", "sans_m", 17, (1020, 420), C["muted"], alpha=e)
    f = seg(t, 10.0, 11.4)
    if f > 0:
        cv.text("كام بئر يعملوا الهبوط ده · وكل بئر ياخد كام؟", "sans_sb", 21, (640, 552), C["amber"], alpha=f)
    cv.text("Dewatering Design · سلايد 8 و9", "sans_m", 15, (640, 664), C["muted"], alpha=0.9 * seg(t, 0.0, 0.35))


def s2(cv, t, d):
    chrome(cv, "8 · البئر المكافئ")
    cv.text("نصف القطر المكافئ · زي الحلقة 6", "kufi_b", 29, (640, 92), C["ink"], alpha=seg(t, .2, 1.2))
    a = seg(t, 1.2, 2.2)
    if a <= 0: return
    panel(cv, 60, 150, 1220, 470, alpha=a)
    cv.rect((400, 230, 780, 420), (24, 46, 56, int(255 * a)), r=4, outline=(128, 142, 151, int(210 * a)), width=2)
    cv.text("الحفرة", "sans_sb", 18, (590, 300), C["muted"], alpha=a)
    b = seg(t, 2.8, 4.4)
    if b > 0:
        cv.ellipse((590 - 150, 325 - 150, 590 + 150, 325 + 150), None, outline=(232, 163, 61, int(255 * b)), width=3)
        cv.line([(590, 325), (740, 325)], (232, 163, 61, int(230 * b)), 2)
        cv.text("r = 12.09 m", "sans_sb", 20, (900, 300), C["amber"], rtl=False, alpha=b)
        cv.text("√(a × b / π)", "sans_sb", 22, (900, 348), C["ink"], rtl=False, alpha=b)
        cv.text("√(17 × 27 / π) = 12.09", "sans_sb", 20, (900, 392), C["water_l"], rtl=False, alpha=b)
    c = seg(t, 6.4, 8.4)
    if c > 0:
        cv.rect((100, 486, 1180, 596), (40, 26, 26, int(255 * c)), r=10, outline=(214, 92, 78, int(255 * c)), width=2)
        cv.text("تعارض على السلايد", "sans_sb", 18, (1080, 512), C["red"], alpha=c)
        cv.text("الحفرة مرسومة 25 × 15 · والحساب معوّض 17 × 27", "sans_sb", 20, (640, 552), C["ink"], alpha=c)
        cv.text("الرقمين مش من نفس المستطيل · بنستخدم اللي السلايد حسبت بيه ونقول", "sans_m", 16, (640, 580), C["muted"], alpha=c)
    cv.text("Dewatering Design · سلايد 9", "sans_m", 15, (640, 664), C["muted"], alpha=0.9 * seg(t, 0.0, 0.35))


def s3(cv, t, d):
    chrome(cv, "8 · مدى التأثير")
    cv.text("نفس معادلة سيكاردت · بفرق منسوب 5.5", "kufi_b", 27, (640, 92), C["ink"], alpha=seg(t, .2, 1.2))
    a = seg(t, 1.2, 2.2)
    if a <= 0: return
    panel(cv, 60, 150, 1220, 400, alpha=a)
    cv.text("R0 = 3000 × (H − h) × √k", "sans_sb", 32, (640, 240), C["ink"], rtl=False, alpha=a)
    b = seg(t, 3.0, 4.6)
    if b > 0:
        cv.text("3000 × (19 − 13.5) × √(5×10^-4)", "sans_sb", 24, (640, 306), C["water_l"], rtl=False, alpha=b)
    c = seg(t, 5.4, 7.0)
    if c > 0:
        cv.text("= 368.95 m", "sans_sb", 40, (640, 366), C["amber"], rtl=False, alpha=c)
    e = seg(t, 7.8, 9.4)
    if e > 0:
        cv.rect((100, 420, 1180, 560), (22, 45, 56, int(255 * e)), r=10, outline=(48, 76, 88, int(255 * e)), width=1.5)
        cv.text("3000", "sans_sb", 20, (960, 470), C["amber"], rtl=False, alpha=e)
        cv.text("للآبار النقطية", "sans_m", 17, (830, 470), C["muted"], alpha=e)
        cv.text("1500 – 2000", "sans_sb", 20, (520, 470), C["amber"], rtl=False, alpha=e)
        cv.text("للخنادق وخطوط الإبر", "sans_m", 17, (320, 470), C["muted"], alpha=e)
        cv.text("فرق المنسوب هنا 5.5 m · مش 7 زي الحلقة 6", "sans_m", 17, (640, 524), C["ink"], alpha=e)
    cv.text("Dewatering Design · سلايد 9", "sans_m", 15, (640, 664), C["muted"], alpha=0.9 * seg(t, 0.0, 0.35))


def s4(cv, t, d):
    chrome(cv, "8 · التصرف")
    cv.text("خزان حر · المعادلة بالسماكة والعمق", "kufi_b", 28, (640, 92), C["ink"], alpha=seg(t, .2, 1.2))
    a = seg(t, 1.2, 2.4)
    if a <= 0: return
    panel(cv, 80, 150, 1200, 300, alpha=a)
    cv.text("Q = π k (H² − h²) / ln(R0 / r)", "sans_sb", 30, (640, 226), C["ink"], rtl=False, alpha=a)
    b = seg(t, 3.0, 4.8)
    if b > 0:
        cv.text("π × 5×10^-4 × (19² − 13.5²) / ln(368.95 / 12.09)", "sans_sb", 21, (640, 280), C["water_l"], rtl=False, alpha=b)
    c = seg(t, 5.6, 7.4)
    if c > 0:
        cv.rect((80, 320, 1200, 470), (22, 45, 56, int(255 * c)), r=10, outline=(48, 76, 88, int(255 * c)), width=1.5)
        cv.text("= 0.082 m³/s", "sans_sb", 34, (900, 372), C["amber"], rtl=False, alpha=c)
        cv.text("= 296 m³/h", "sans_sb", 34, (900, 424), C["water_l"], rtl=False, alpha=c)
        cv.text("التصرف المطلوب", "sans_m", 19, (420, 372), C["muted"], alpha=c)
        cv.text("يعني 296 متر مكعب كل ساعة", "sans_m", 18, (420, 424), C["ink"], alpha=c)
    e = seg(t, 8.4, 10.2)
    if e > 0:
        cv.text("296 متر مكعب في الساعة · ده إجمالي الموقع", "sans_sb", 21, (640, 550), C["amber"], alpha=e)
    cv.text("Dewatering Design · سلايد 9", "sans_m", 15, (640, 664), C["muted"], alpha=0.9 * seg(t, 0.0, 0.35))


def s5(cv, t, d):
    chrome(cv, "8 · تعارض السماكة")
    cv.text("السلايد بتقول 20 · والحساب بـ19", "kufi_b", 29, (640, 92), C["ink"], alpha=seg(t, .2, 1.2))
    a = seg(t, 1.2, 2.2)
    if a <= 0: return
    cv.rect((100, 170, 1180, 300), (22, 45, 56, int(255 * a)), r=10, outline=(48, 76, 88, int(255 * a)), width=1.5)
    cv.text("Assume: H = 20 m", "sans_sb", 26, (960, 236), C["ink"], rtl=False, alpha=a)
    cv.text("مكتوبة على السلايد 9", "sans_m", 17, (520, 236), C["muted"], alpha=a)
    b = seg(t, 3.2, 5.0)
    if b > 0:
        cv.rect((100, 320, 1180, 450), (22, 45, 56, int(255 * b)), r=10, outline=(48, 76, 88, int(255 * b)), width=1.5)
        cv.text("π × 5×10^-4 × (19² − 13.5²)", "sans_sb", 24, (960, 386), C["water_l"], rtl=False, alpha=b)
        cv.text("المعادلة معوّضة 19", "sans_m", 17, (500, 386), C["muted"], alpha=b)
    c = seg(t, 5.6, 7.4)
    if c > 0:
        cv.rect((100, 470, 1180, 600), (22, 45, 56, int(255 * c)), r=10, outline=(48, 76, 88, int(255 * c)), width=1.5)
        cv.text("H = 19 m", "sans_sb", 26, (960, 536), C["amber"], rtl=False, alpha=c)
        cv.text("سلايد 11 كاتبة 19", "sans_m", 17, (520, 536), C["muted"], alpha=c)
    e = seg(t, 8.0, 9.6)
    if e > 0:
        cv.text("السماكة المستخدمة فعلًا 19 · والعشرين سطر مكتوب مش مستعمل", "sans_sb", 20, (640, 630), C["amber"], alpha=e)
    cv.text("Dewatering Design · سلايد 9 و11", "sans_m", 15, (640, 664), C["muted"], alpha=0.9 * seg(t, 0.0, 0.35))


def s6(cv, t, d):
    chrome(cv, "8 · كام بئر")
    cv.text("التصرف على نصيب البئر", "kufi_b", 30, (640, 92), C["ink"], alpha=seg(t, .2, 1.2))
    a = seg(t, 1.2, 2.4)
    if a <= 0: return
    cv.rect((100, 180, 1180, 340), (22, 45, 56, int(255 * a)), r=10, outline=(48, 76, 88, int(255 * a)), width=1.5)
    cv.text("296 m³/h", "sans_sb", 30, (900, 260), C["water_l"], rtl=False, alpha=a)
    cv.text("التصرف المطلوب للموقع", "sans_m", 18, (440, 260), C["muted"], alpha=a)
    b = seg(t, 3.4, 5.2)
    if b > 0:
        cv.rect((100, 360, 1180, 500), (22, 45, 56, int(255 * b)), r=10, outline=(48, 76, 88, int(255 * b)), width=1.5)
        cv.text("50 m³/h", "sans_sb", 30, (900, 430), C["ink"], rtl=False, alpha=b)
        cv.text("نصيب البئر الواحد", "sans_m", 18, (440, 430), C["muted"], alpha=b)
    c = seg(t, 5.8, 7.8)
    if c > 0:
        cv.text("296 ÷ 50 = 6", "sans_sb", 46, (640, 560), C["amber"], rtl=False, alpha=c)
        cv.text("آبار", "kufi_b", 26, (430, 560), C["amber"], alpha=c)
    e = seg(t, 8.6, 10.2)
    if e > 0:
        cv.text("ستة آبار · ده رقم الحلقة", "sans_sb", 21, (640, 618), C["muted"], alpha=e)
    cv.text("Dewatering Design · سلايد 9", "sans_m", 15, (640, 664), C["muted"], alpha=0.9 * seg(t, 0.0, 0.35))


def s7(cv, t, d):
    chrome(cv, "8 · ليه التراكب")
    cv.text("الستة مش بئر واحد · الهبوط بيتجمع", "kufi_b", 28, (640, 92), C["ink"], alpha=seg(t, .2, 1.2))
    a = seg(t, 1.2, 2.2)
    if a <= 0: return
    panel(cv, 60, 150, 1220, 590, alpha=a)
    cv.rect((420, 250, 860, 470), (24, 46, 56, int(255 * a)), r=4, outline=(128, 142, 151, int(210 * a)), width=2)
    cv.text("الحفرة", "sans_sb", 18, (640, 360), C["muted"], alpha=a)
    b = seg(t, 2.8, 4.6)
    pts = [(360, 210), (640, 210), (920, 210), (360, 510), (640, 510), (920, 510)]
    if b > 0:
        for (x, y) in pts:
            cv.ellipse((x - 12, y - 12, x + 12, y + 12), (26, 100, 132, int(255 * b)), outline=(126, 208, 236, int(255 * b)), width=2)
        cv.text("6 آبار على مستطيل", "sans_sb", 18, (640, 176), C["water_l"], alpha=b)
    c = seg(t, 6.0, 8.2)
    if c > 0:
        for (x, y) in pts:
            for rr in (48, 84, 120):
                cv.ellipse((x - rr, y - rr, x + rr, y + rr), None, outline=(56, 170, 214, int(70 * c)), width=1.6)
        cv.text("كل بئر بيعمل مخروطه · والنقطة بتجمع من الستة", "sans_m", 18, (640, 560), C["muted"], alpha=c)
    e = seg(t, 9.4, 11.0)
    if e > 0:
        cv.text("الطريقة اسمها التراكب · superposition", "sans_sb", 21, (640, 612), C["amber"], alpha=e)
    cv.text("Dewatering Design · سلايد 7 و8", "sans_m", 15, (640, 664), C["muted"], alpha=0.9 * seg(t, 0.0, 0.35))


def s8(cv, t, d):
    chrome(cv, "8 · معادلة التراكب")
    cv.text("بدل لوغاريتم واحد · مجموع لوغاريتمات", "kufi_b", 28, (640, 92), C["ink"], alpha=seg(t, .2, 1.2))
    a = seg(t, 1.2, 2.4)
    if a <= 0: return
    panel(cv, 60, 170, 1220, 360, alpha=a)
    cv.text("H − h = H − [ H² − (Q / πk) Σ ln(R / r) ]^0.5", "sans_sb", 27, (640, 264), C["ink"], rtl=False, alpha=a)
    b = seg(t, 3.4, 5.4)
    if b > 0:
        cv.text("Σ", "sans_sb", 34, (900, 470), C["amber"], rtl=False, alpha=b)
        cv.text("مجموع كل بئر", "sans_sb", 19, (740, 470), C["muted"], alpha=b)
        cv.text("ln(R / r)", "sans_sb", 30, (520, 470), C["water_l"], rtl=False, alpha=b)
        cv.text("لوغاريتم المدى على مسافة البئر", "sans_m", 18, (280, 470), C["muted"], alpha=b)
    c = seg(t, 6.2, 8.2)
    if c > 0:
        cv.text("الهبوط في أي نقطة = مجموع اللي كل بئر بيعمله فيها", "sans_sb", 21, (640, 560), C["ink"], alpha=c)
    e = seg(t, 8.8, 10.4)
    if e > 0:
        cv.text("عشان كده محتاج جدول · بئر بئر", "sans_sb", 21, (640, 612), C["amber"], alpha=e)
    cv.text("Dewatering Design · سلايد 11", "sans_m", 15, (640, 664), C["muted"], alpha=0.9 * seg(t, 0.0, 0.35))


def s9(cv, t, d):
    chrome(cv, "8 · جدول الآبار")
    cv.text("لكل بئر: مسافته · ولوغاريتم المدى عليها", "kufi_b", 27, (640, 92), C["ink"], alpha=seg(t, .2, 1.2))
    a = seg(t, 1.2, 2.2)
    if a <= 0: return
    cv.rect((120, 160, 1160, 216), (22, 45, 56, int(255 * a)), r=8, outline=(48, 76, 88, int(255 * a)), width=1.5)
    cv.text("r (m)", "sans_sb", 18, (760, 188), C["muted"], rtl=False, alpha=a)
    cv.text("ln(R / r)", "sans_sb", 18, (400, 188), C["muted"], rtl=False, alpha=a)
    cv.text("البئر", "sans_sb", 18, (1020, 188), C["muted"], alpha=a)
    rows = [("w1", "17.35", "3.05707"), ("w2", "15.9", "3.14435"), ("w3", "9.62", "3.64682"),
            ("w4", "17.35", "3.05707"), ("w5", "15.9", "3.14435"), ("w6", "9.62", "3.64682")]
    for i, (w, r, ln) in enumerate(rows):
        y = 228 + i * 56
        v = seg(t, 2.4 + i * 1.2, 3.4 + i * 1.2)
        if v <= 0: continue
        cv.rect((120, y, 1160, y + 48), (17, 36, 45, int(255 * v)), r=6, outline=(48, 76, 88, int(255 * v)), width=1.2)
        cv.text(r, "sans_sb", 20, (760, y + 24), C["ink"], rtl=False, alpha=v)
        cv.text(ln, "sans_sb", 20, (400, y + 24), C["water_l"], rtl=False, alpha=v)
        cv.text(w, "sans_sb", 20, (1020, y + 24), C["muted"], rtl=False, alpha=v)
    e = seg(t, 10.4, 12.0)
    if e > 0:
        cv.text("المجموع  Σ ln(R / r) = 19.6965", "sans_sb", 26, (640, 610), C["amber"], rtl=False, alpha=e)
    cv.text("Dewatering Design · سلايد 10 و11", "sans_m", 15, (640, 664), C["muted"], alpha=0.9 * seg(t, 0.0, 0.35))


def s10(cv, t, d):
    chrome(cv, "8 · الهبوط الكلي")
    cv.text("تحط المجموع في المعادلة", "kufi_b", 30, (640, 92), C["ink"], alpha=seg(t, .2, 1.2))
    a = seg(t, 1.2, 2.4)
    if a <= 0: return
    cv.rect((100, 170, 1180, 330), (22, 45, 56, int(255 * a)), r=10, outline=(48, 76, 88, int(255 * a)), width=1.5)
    cv.text("Total Drawdown = 5.98723 m", "sans_sb", 30, (640, 250), C["amber"], rtl=False, alpha=a)
    b = seg(t, 3.2, 5.2)
    if b > 0:
        cv.rect((100, 350, 1180, 500), (22, 45, 56, int(255 * b)), r=10, outline=(48, 76, 88, int(255 * b)), width=1.5)
        cv.text("1.00 + 5.99 = 6.99 m", "sans_sb", 28, (880, 424), C["ink"], rtl=False, alpha=b)
        cv.text("العمق من سطح الأرض", "sans_m", 18, (420, 424), C["muted"], alpha=b)
    e = seg(t, 6.0, 8.6)
    if e > 0:
        cv.text("أعمق من 5.5 اللي طلبناها", "sans_sb", 23, (640, 566), C["ink"], alpha=e)
        cv.text("وده اللي بيدي الأمان", "sans_sb", 23, (640, 616), C["amber"], alpha=e)
    cv.text("Dewatering Design · سلايد 11", "sans_m", 15, (640, 664), C["muted"], alpha=0.9 * seg(t, 0.0, 0.35))


def s11(cv, t, d):
    chrome(cv, "8 · طول الشبكة")
    cv.text("بعد التصرف · تحدد طول الشبكة", "kufi_b", 29, (640, 92), C["ink"], alpha=seg(t, .2, 1.2))
    a = seg(t, 1.2, 2.4)
    if a <= 0: return
    panel(cv, 60, 160, 1220, 300, alpha=a)
    cv.text("L = Qw / [ 24.91 × rw × √k ]", "sans_sb", 30, (640, 232), C["ink"], rtl=False, alpha=a)
    b = seg(t, 3.0, 4.8)
    if b > 0:
        cv.rect((80, 320, 1200, 450), (22, 45, 56, int(255 * b)), r=10, outline=(48, 76, 88, int(255 * b)), width=1.5)
        cv.text("Qw = 917 L/min", "sans_sb", 22, (960, 358), C["water_l"], rtl=False, alpha=b)
        cv.text("rw = 400 mm", "sans_sb", 22, (960, 396), C["ink"], rtl=False, alpha=b)
        cv.text("k = 0.0005 m/s", "sans_sb", 22, (960, 430), C["water_l"], rtl=False, alpha=b)
        cv.text("نفس أرقام السلايد", "sans_m", 17, (400, 396), C["muted"], alpha=b)
    c = seg(t, 5.6, 7.6)
    if c > 0:
        cv.text("طول الشبكة = 15 m", "sans_sb", 34, (640, 520), C["amber"], rtl=False, alpha=c)
    e = seg(t, 8.2, 10.0)
    if e > 0:
        cv.text("وفحص السرعة عند المدخل: 0.000403 m/s · مقبول", "sans_sb", 21, (640, 590), C["ink"], rtl=False, alpha=e)
        cv.text("السرعة أقل من الحد · الشبكة مش هتسحب رمل", "sans_m", 17, (640, 626), C["muted"], alpha=e)
    cv.text("Dewatering Design · سلايد 11", "sans_m", 15, (640, 664), C["muted"], alpha=0.9 * seg(t, 0.0, 0.35))


def s12(cv, t, d):
    chrome(cv, "8 · تعارض وسؤال")
    cv.text("آخر تعارض على السلايدات", "kufi_b", 30, (640, 92), C["ink"], alpha=seg(t, .2, 1.2))
    a = seg(t, 1.2, 2.4)
    if a <= 0: return
    cv.rect((100, 170, 1180, 300), (40, 26, 26, int(255 * a)), r=10, outline=(214, 92, 78, int(255 * a)), width=2)
    cv.text("50 m³/h لكل بئر  ←→  55 m³/h تشغيلي", "sans_sb", 25, (640, 236), C["ink"], rtl=False, alpha=a)
    b = seg(t, 3.4, 5.4)
    if b > 0:
        cv.text("في الأول 296 ÷ 50 = 6 آبار", "sans_sb", 22, (900, 350), C["water_l"], alpha=b)
        cv.text("وفي الآخر 55 m³/h = 917 L/min", "sans_sb", 22, (900, 400), C["water_l"], rtl=False, alpha=b)
        cv.text("على نفس السلايدات · ومحدش بيقول ليه اتغير", "sans_m", 18, (640, 450), C["muted"], alpha=b)
    c = seg(t, 6.0, 8.6)
    if c > 0:
        cv.text("بس فيه حاجة لسه ما اتحلتش", "sans_sb", 24, (640, 510), C["ink"], alpha=c)
        cv.text("الطريقة كلها بتفترض آبار على مستطيل منتظم", "sans_sb", 22, (640, 556), C["muted"], alpha=c)
        cv.text("لو الموقع مش مستطيل · أو الآبار مش على خط واحد؟", "sans_sb", 24, (640, 606), C["amber"], alpha=c)
    cv.text("Dewatering Design · سلايد 9 و11", "sans_m", 15, (640, 664), C["muted"], alpha=0.9 * seg(t, 0.0, 0.35))


SCENES = {k: globals()[k] for k in ["s%d" % n for n in range(1, 20)] if k in globals()}
