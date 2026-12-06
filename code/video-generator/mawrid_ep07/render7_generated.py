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
        size = size * S
        fa = font(kind, size)
        fl = font(LAT.get(kind, "lat_r"), size)
        probe = ImageDraw.Draw(self.img)
        runs = split_runs(s)
        parts = []
        for txt, k in runs:
            f = fa if k == "ar" else fl
            d_ = "rtl" if k == "ar" else "ltr"
            try:
                w = probe.textlength(txt, font=f, direction=d_, language="ar")
                bb = probe.textbbox((0, 0), txt, font=f, anchor="la", direction=d_, language="ar")
            except Exception:
                w = probe.textlength(txt, font=f)
                bb = probe.textbbox((0, 0), txt, font=f, anchor="la")
            parts.append((txt, k, f, d_, w, bb))
        total = sum(p[4] for p in parts)
        asc = max(-p[5][1] for p in parts)
        desc = max(p[5][3] for p in parts)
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
        seq = parts if not rtl else list(reversed(parts))
        x_cursor = left if not rtl else left
        order = parts if not rtl else list(reversed(parts))
        for txt, k, f, d_, w, bb in order:
            pad = 4
            lay = Image.new("RGBA", (max(1, int(w) + 2 * pad), max(1, int(hgt) + 2 * pad)), (0, 0, 0, 0))
            dl = ImageDraw.Draw(lay)
            try:
                dl.text((pad - bb[0], pad - bb[1] + (asc + bb[1])), txt, font=f, fill=fill, anchor="la",
                        direction=d_, language="ar")
            except Exception:
                dl.text((pad - bb[0], pad - bb[1]), txt, font=f, fill=fill, anchor="la")
            self.img.alpha_composite(lay, (int(x_cursor) - pad, int(top) - pad))
            x_cursor += w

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
# MAWRID ep.7 - well depth and filter (rebuilt from script7.md)

def s1(cv, t, d):
    chrome(cv, "7 · المسافة والعمق")
    cv.text("رقمين قبل أي حساب: 10 - 30 متر · وضعف الهبوط", "kufi_b", 28, (640, 92), C["ink"], alpha=seg(t, .2, 1.2))
    a = seg(t, 1.2, 2.2)
    if a <= 0: return
    panel(cv, 60, 150, 1220, 600, alpha=a)
    gy = 300
    cv.line([(120, gy), (1180, gy)], (120, 134, 144, int(220 * a)), 2)
    for x in (240, 460, 680, 900, 1120):
        well(cv, x, gy, 470, 18, (128, 142, 151, int(230 * a)))
    cv.text("المسافة بين الآبار", "sans_m", 17, (680, 200), C["muted"], alpha=a)
    b = seg(t, 2.8, 4.4)
    if b > 0:
        arrow(cv, 240, 240, 460, 240, (232, 163, 61, int(230 * b)), 2)
        arrow(cv, 460, 240, 240, 240, (232, 163, 61, int(230 * b)), 2)
        cv.text("10 - 30 m", "sans_sb", 24, (350, 214), C["amber"], rtl=False, alpha=b)
    c = seg(t, 5.2, 7.2)
    if c > 0:
        cv.line([(120, 400), (1180, 400)], (56, 160, 200, int(160 * c)), 2)
        cv.text("الهبوط المطلوب", "sans_m", 16, (1080, 382), C["water_l"], alpha=c)
        arrow(cv, 680, 400, 680, 470, (232, 163, 61, int(230 * c)), 2)
        arrow(cv, 680, 470, 680, 400, (232, 163, 61, int(230 * c)), 2)
        cv.text("×2 على الأقل", "sans_sb", 20, (800, 436), C["amber"], alpha=c)
    e = seg(t, 8.6, 10.4)
    if e > 0:
        cv.text("الاختراق تحت المنسوب ضعف الهبوط · مش على قد الهبوط", "sans_sb", 21, (640, 556), C["ink"], alpha=e)
    cv.text("محاضرة 5 · سلايد عمق البئر", "sans_m", 15, (640, 664), C["muted"], alpha=0.9 * seg(t, 0.0, 0.35))


def s2(cv, t, d):
    chrome(cv, "7 · ليه ضعف")
    cv.text("البئر بينزل أكتر من اللي إنت عايزه في النص", "kufi_b", 28, (640, 92), C["ink"], alpha=seg(t, .2, 1.2))
    a = seg(t, 1.2, 2.2)
    if a <= 0: return
    panel(cv, 60, 150, 1220, 600, alpha=a)
    gy, wt = 250, 300
    cv.line([(120, gy), (1180, gy)], (120, 134, 144, int(220 * a)), 2)
    cv.line([(120, wt), (1180, wt)], (56, 160, 200, int(130 * a)), 2)
    well(cv, 380, gy, 520, 26, (128, 142, 151, int(235 * a)))
    b = seg(t, 2.8, 4.6)
    if b > 0:
        cv.line([(180, 340), (380, 470), (620, 400), (900, 380), (1160, 376)], (56, 170, 214, int(250 * b)), 3)
        arrow(cv, 620, wt, 620, 400, (232, 163, 61, int(220 * b)), 2)
        cv.text("7 m", "sans_sb", 19, (700, 360), C["amber"], rtl=False, alpha=b)
        cv.text("في النص", "sans_sb", 18, (800, 360), C["amber"], alpha=b)
    c = seg(t, 5.6, 7.6)
    if c > 0:
        cv.rect((340, 440, 420, 520), (40, 30, 20, int(200 * c)), r=3, outline=(232, 163, 61, int(220 * c)), width=2)
        cv.text("فواقد البئر", "sans_sb", 17, (300, 556), C["amber"], alpha=c)
        cv.text("مكان الطلمبة", "sans_sb", 17, (620, 556), C["muted"], alpha=c)
    e = seg(t, 8.6, 10.6)
    if e > 0:
        cv.text("عميق كفاية بعد الفواقد وبعد الطلمبة", "sans_sb", 21, (640, 612), C["ink"], alpha=e)
    cv.text("محاضرة 5 · سلايد عمق البئر", "sans_m", 15, (640, 664), C["muted"], alpha=0.9 * seg(t, 0.0, 0.35))


def s3(cv, t, d):
    chrome(cv, "7 · خزان رفيع")
    cv.text("لو في طبقة صمّاء تحت · متعمّقش · كثّر", "kufi_b", 28, (640, 92), C["ink"], alpha=seg(t, .2, 1.2))
    a = seg(t, 1.2, 2.2)
    if a <= 0: return
    panel(cv, 60, 150, 1220, 600, alpha=a)
    gy = 240
    cv.line([(120, gy), (1180, gy)], (120, 134, 144, int(220 * a)), 2)
    b = seg(t, 2.6, 4.2)
    if b > 0:
        cv.rect((120, 430, 1180, 520), (60, 48, 40, int(240 * b)), r=2, outline=(152, 110, 76, int(255 * b)), width=1.5)
        cv.text("طبقة صمّاء", "sans_sb", 18, (1050, 476), C["clay"], alpha=b)
        for x in (260, 420, 580, 740, 900, 1060):
            well(cv, x, gy, 428, 16, (128, 142, 151, int(230 * b)))
    c = seg(t, 6.0, 8.0)
    if c > 0:
        cv.text("عدد أكبر · عمق أقل · تصرف أقل", "sans_sb", 22, (640, 566), C["amber"], alpha=c)
    e = seg(t, 8.8, 10.6)
    if e > 0:
        cv.text("التصميم بيتعدّل · مش البئر بيتعمّق", "sans_sb", 21, (640, 616), C["ink"], alpha=e)
    cv.text("محاضرة 5 · سلايد عمق البئر", "sans_m", 15, (640, 664), C["muted"], alpha=0.9 * seg(t, 0.0, 0.35))


def s4(cv, t, d):
    chrome(cv, "7 · طول الشبكة")
    cv.text("البئر بيدي على قد الشبكة المبللة", "kufi_b", 29, (640, 92), C["ink"], alpha=seg(t, .2, 1.2))
    a = seg(t, 1.2, 2.2)
    if a <= 0: return
    panel(cv, 60, 150, 1220, 600, alpha=a)
    gy = 230
    cv.line([(120, gy), (700, gy)], (120, 134, 144, int(220 * a)), 2)
    well(cv, 400, gy, 540, 34, (60, 72, 80, int(255 * a)))
    b = seg(t, 2.8, 4.6)
    if b > 0:
        cv.rect((383, 400, 417, 540), (26, 100, 132, int(240 * b)), r=3, outline=(126, 208, 236, int(255 * b)), width=2)
        cv.text("lw", "sans_sb", 22, (330, 470), C["water_l"], rtl=False, alpha=b)
        cv.text("الجزء المبلل", "sans_sb", 18, (330, 512), C["muted"], alpha=b)
        cv.text("r", "sans_sb", 20, (450, 300), C["granite"], rtl=False, alpha=b)
    c = seg(t, 5.4, 7.4)
    if c > 0:
        cv.text("q = 2π r lw k i", "sans_sb", 34, (950, 300), C["ink"], rtl=False, alpha=c)
        cv.text("q", "sans_sb", 20, (790, 370), C["amber"], rtl=False, alpha=c)
        cv.text("تصرف البئر الواحد", "sans_m", 17, (900, 370), C["muted"], alpha=c)
        cv.text("r", "sans_sb", 20, (790, 412), C["amber"], rtl=False, alpha=c)
        cv.text("نصف قطر الحفر", "sans_m", 17, (900, 412), C["muted"], alpha=c)
        cv.text("lw", "sans_sb", 20, (790, 454), C["amber"], rtl=False, alpha=c)
        cv.text("طول الشبكة المبلل", "sans_m", 17, (900, 454), C["muted"], alpha=c)
        cv.text("i", "sans_sb", 20, (790, 496), C["amber"], rtl=False, alpha=c)
        cv.text("الميل عند المدخل", "sans_m", 17, (900, 496), C["muted"], alpha=c)
    e = seg(t, 8.8, 10.6)
    if e > 0:
        cv.text("الطول المبلل هو اللي بيحدد التصرف · مش طول الماسورة", "sans_sb", 21, (640, 620), C["ink"], alpha=e)
    cv.text("محاضرة 5 · سلايد طول الشبكة المبلل", "sans_m", 15, (640, 664), C["muted"], alpha=0.9 * seg(t, 0.0, 0.35))


def s5(cv, t, d):
    chrome(cv, "7 · الميل عند المدخل")
    cv.text("الميل ليه سقف · سيكاردت", "kufi_b", 30, (640, 92), C["ink"], alpha=seg(t, .2, 1.2))
    a = seg(t, 1.2, 2.4)
    if a <= 0: return
    panel(cv, 100, 160, 1180, 380, alpha=a)
    cv.text("i(max) = 1 / (15 × √k)", "sans_sb", 40, (640, 270), C["ink"], rtl=False, alpha=a)
    b = seg(t, 3.0, 4.8)
    if b > 0:
        cv.text("k أكبر", "sans_sb", 20, (900, 330), C["granite"], alpha=b)
        cv.text("الميل المسموح أقل", "sans_m", 18, (520, 330), C["muted"], alpha=b)
    c = seg(t, 5.4, 7.4)
    if c > 0:
        cv.rect((100, 410, 1180, 560), (22, 45, 56, int(255 * c)), r=10, outline=(48, 76, 88, int(255 * c)), width=1.5)
        cv.text("المرجع في المحاضرة", "sans_m", 17, (1080, 442), C["muted"], alpha=c)
        cv.text("Powers (1992) · Hausmann (1990)", "sans_sb", 22, (640, 486), C["ink"], rtl=False, alpha=c)
        cv.text("بينقلوا معادلة سيكاردت للميل الأقصى", "sans_m", 18, (640, 526), C["muted"], alpha=c)
    e = seg(t, 8.4, 10.2)
    if e > 0:
        cv.text("بدون الميل · المعادلة بتدي تصرف مش موجود", "sans_sb", 21, (640, 614), C["ink"], alpha=e)
    cv.text("محاضرة 5 · سلايد طول الشبكة المبلل", "sans_m", 15, (640, 664), C["muted"], alpha=0.9 * seg(t, 0.0, 0.35))


def s6(cv, t, d):
    chrome(cv, "7 · المنحنى")
    cv.text("منحنى جاهز: نفاذية داخلة · طول شبكة خارجة", "kufi_b", 27, (640, 92), C["ink"], alpha=seg(t, .2, 1.2))
    a = seg(t, 1.2, 2.2)
    if a <= 0: return
    panel(cv, 60, 150, 1220, 600, alpha=a)
    x0, x1, y0, y1 = 420, 1120, 520, 250
    lo, hi = math.log10(0.01), math.log10(20)
    def yy(v):
        return y0 - (math.log10(v) - lo) / (hi - lo) * (y0 - y1)
    cv.line([(x0, y0), (x1, y0)], (120, 134, 144, int(230 * a)), 2)
    cv.line([(x0, y0), (x0, y1 - 34)], (120, 134, 144, int(230 * a)), 2)
    for lab, v in (("0.01", 0.01), ("0.1", 0.1), ("1", 1.0), ("10", 10.0), ("20", 20.0)):
        py = yy(v)
        cv.line([(x0 - 6, py), (x0, py)], (120, 134, 144, int(200 * a)), 1.4)
        cv.text(lab, "sans_m", 14, (x0 - 40, py), C["dim"], rtl=False, alpha=a)
    for i, lab in enumerate(["10^-6", "10^-5", "10^-4", "10^-3"]):
        px = x0 + i / 3 * (x1 - x0)
        cv.text(lab, "sans_m", 14, (px, y0 + 20), C["dim"], rtl=False, alpha=a)
    cv.text("النفاذية", "sans_m", 16, (750, 566), C["muted"], alpha=a)
    cv.text("k", "sans_sb", 16, (820, 566), C["muted"], rtl=False, alpha=a)
    cv.text("i = 6", "sans_sb", 17, (x0 + 62, 214), C["muted"], rtl=False, alpha=a)
    cv.text("i = 1 / (15√k)", "sans_sb", 17, (x1 - 132, 214), C["muted"], rtl=False, alpha=a)
    b = seg(t, 2.8, 5.0)
    if b > 0:
        ks = [1e-6, 3e-6, 1e-5, 3e-5, 1e-4, 3e-4, 1e-3]
        vs = [0.03, 0.12, 0.5, 1.1, 4.0, 8.0, 15.0]
        pts = []
        for k_, v_ in zip(ks, vs):
            px = x0 + (math.log10(k_) + 6) / 3 * (x1 - x0)
            pts.append((px, yy(v_)))
        for k in range(len(pts) - 1):
            cv.line([pts[k], pts[k + 1]], (56, 170, 214, int(255 * b)), 4)
        cv.line([(x0 + 132, y1 - 26), (x0 + 132, y0)], (120, 134, 144, int(150 * b)), 1.2)
        cv.text("الجزء ده بميل ثابت 6", "sans_m", 15, (x0 + 232, 268), C["muted"], alpha=b)
        cv.text("والجزء ده بمعادلة سيكاردت", "sans_m", 15, (x1 - 172, 268), C["muted"], alpha=b)
    e = seg(t, 8.4, 10.4)
    if e > 0:
        cv.text("الرأسي لوغاريتمي · كل خطوة = عشرة أضعاف", "sans_sb", 20, (640, 628), C["amber"], alpha=e)
    cv.text("محاضرة 5 · سلايد المنحنى", "sans_m", 15, (640, 664), C["muted"], alpha=0.9 * seg(t, 0.0, 0.35))


def s7(cv, t, d):
    chrome(cv, "7 · حدود المنحنى")
    cv.text("المنحنى ليه حدود · والمحاضرة كاتباهم", "kufi_b", 28, (640, 92), C["ink"], alpha=seg(t, .2, 1.2))
    a = seg(t, 1.2, 2.2)
    if a <= 0: return
    cv.rect((100, 180, 1180, 380), (22, 45, 56, int(255 * a)), r=10, outline=(48, 76, 88, int(255 * a)), width=1.5)
    cv.text("k > 10^-3", "sans_sb", 26, (950, 240), C["amber"], rtl=False, alpha=a)
    cv.text("البئر يدي أكتر من قدرة الطلمبة", "sans_sb", 20, (560, 240), C["ink"], alpha=a)
    cv.text("التصرف بيتحكم فيه الطلمبة · مش البئر", "sans_m", 18, (640, 300), C["muted"], alpha=a)
    b = seg(t, 4.0, 6.0)
    if b > 0:
        cv.rect((100, 410, 1180, 610), (22, 45, 56, int(255 * b)), r=10, outline=(48, 76, 88, int(255 * b)), width=1.5)
        cv.text("k < 10^-4", "sans_sb", 26, (950, 470), C["amber"], rtl=False, alpha=b)
        cv.text("المعادلة بتدي ميل أعلى من الواقع", "sans_sb", 20, (560, 470), C["ink"], alpha=b)
        cv.text("يعني طول شبكة مش منطقي", "sans_m", 18, (640, 530), C["muted"], alpha=b)
        cv.text("نفاذية ضعيفة · الميل المسموح كبير · والشبكة بتطول بلا فايدة", "sans_m", 17, (640, 572), C["muted"], alpha=b)
    cv.text("محاضرة 5 · سلايد طول الشبكة المبلل", "sans_m", 15, (640, 664), C["muted"], alpha=0.9 * seg(t, 0.0, 0.35))


def s8(cv, t, d):
    chrome(cv, "7 · الفلتر")
    cv.text("الفلتر من تحليل المناخل · بس العينة مش التربة", "kufi_b", 27, (640, 92), C["ink"], alpha=seg(t, .2, 1.2))
    a = seg(t, 1.2, 2.4)
    if a <= 0: return
    panel(cv, 60, 160, 1220, 430, alpha=a)
    for i, r in enumerate((14, 10, 7, 5, 4)):
        cv.line([(200 + i * 180, 380), (340 + i * 180, 380)], (120, 134, 144, int(200 * a)), 3)
    cv.text("عينة من الموقع", "sans_m", 17, (300, 250), C["muted"], alpha=a)
    cv.text("تحليل مناخل", "sans_m", 17, (760, 250), C["muted"], alpha=a)
    arrow(cv, 480, 300, 640, 300, (56, 170, 214, int(230 * a)), 3)
    b = seg(t, 4.0, 6.4)
    if b > 0:
        cv.rect((100, 452, 1180, 596), (40, 26, 26, int(255 * b)), r=10, outline=(214, 92, 78, int(255 * b)), width=2)
        cv.text("تحذير المحاضرة", "sans_sb", 19, (1080, 486), C["red"], alpha=b)
        cv.text("أغلب الناعم بيتغسل من العينة أثناء الحفر", "sans_sb", 21, (640, 524), C["ink"], alpha=b)
        cv.text("يعني العينة اللي في إيدك أنعم من التربة اللي في الأرض", "sans_m", 18, (640, 562), C["muted"], alpha=b)
    cv.text("محاضرة 5 · سلايد تصميم الفلتر", "sans_m", 15, (640, 664), C["muted"], alpha=0.9 * seg(t, 0.0, 0.35))


def s9(cv, t, d):
    chrome(cv, "7 · مواصفات الفلتر")
    cv.text("أربع صفات للفلتر الكويس", "kufi_b", 30, (640, 92), C["ink"], alpha=seg(t, .2, 1.2))
    a = seg(t, 1.2, 2.2)
    if a <= 0: return
    rows = [("نضيف", "وقت تطوير أقل"), ("حبيبات مدوّرة", "نفاذية ومسامية أعلى"),
            ("90 - 95% كوارتز", "ما بيدوبش"), ("معامل انتظام 2.5 أو أقل", "فصل أقل · فواقد أقل")]
    for i, (n, adv) in enumerate(rows):
        y = 200 + i * 108
        v = seg(t, 2.4 + i * 1.8, 3.6 + i * 1.8)
        if v <= 0: continue
        cv.rect((100, y, 1180, y + 92), (17, 36, 45, int(255 * v)), r=8, outline=(48, 76, 88, int(255 * v)), width=1.5)
        cv.text(n, "kufi_b", 24, (1010, y + 46), C["amber"], alpha=v)
        cv.text(adv, "sans_m", 19, (520, y + 46), C["ink"], alpha=v)
    e = seg(t, 10.0, 11.8)
    if e > 0:
        cv.text("كل صفة ليها سبب · مش شكل", "sans_sb", 21, (640, 632), C["muted"], alpha=e)
    cv.text("محاضرة 5 · سلايد تصميم الفلتر", "sans_m", 15, (640, 664), C["muted"], alpha=0.9 * seg(t, 0.0, 0.35))


def s10(cv, t, d):
    chrome(cv, "7 · مثال التصميم")
    cv.text("مقاسات المناخل من المثال", "kufi_b", 30, (640, 92), C["ink"], alpha=seg(t, .2, 1.2))
    a = seg(t, 1.2, 2.2)
    if a <= 0: return
    cv.rect((100, 170, 1180, 226), (22, 45, 56, int(255 * a)), r=8, outline=(48, 76, 88, int(255 * a)), width=1.5)
    cv.text("فتحة المنخل", "sans_sb", 18, (1010, 198), C["muted"], alpha=a)
    cv.text("النسبة المارّة %", "sans_sb", 18, (400, 198), C["muted"], alpha=a)
    rows = [("0.065", "0 - 8"), ("0.046", "10 - 26"), ("0.033", "37 - 53"), ("0.023", "72 - 88"), ("0.016", "90 - 100")]
    for i, (sz, pc) in enumerate(rows):
        y = 238 + i * 76
        v = seg(t, 2.4 + i * 1.6, 3.6 + i * 1.6)
        if v <= 0: continue
        cv.rect((100, y, 1180, y + 66), (17, 36, 45, int(255 * v)), r=8, outline=(48, 76, 88, int(255 * v)), width=1.5)
        cv.text(sz + " in", "sans_sb", 22, (1010, y + 33), C["ink"], rtl=False, alpha=v)
        cv.text(pc, "sans_sb", 22, (400, y + 33), C["water_l"], rtl=False, alpha=v)
    e = seg(t, 10.6, 12.4)
    if e > 0:
        cv.text("الفلتر لازم يعدي المقاسات دي في الحدود دي", "sans_sb", 20, (640, 636), C["muted"], alpha=e)
    cv.text("محاضرة 5 · سلايد مثال التصميم", "sans_m", 15, (640, 664), C["muted"], alpha=0.9 * seg(t, 0.0, 0.35))


def s11(cv, t, d):
    chrome(cv, "7 · المقاس الفعّال")
    cv.text("المقاس الفعّال ومعامل الانتظام", "kufi_b", 29, (640, 92), C["ink"], alpha=seg(t, .2, 1.2))
    a = seg(t, 1.2, 2.4)
    if a <= 0: return
    cv.rect((100, 180, 1180, 380), (22, 45, 56, int(255 * a)), r=10, outline=(48, 76, 88, int(255 * a)), width=1.5)
    cv.text("Effective size = 0.020 in", "sans_sb", 30, (640, 250), C["amber"], rtl=False, alpha=a)
    cv.text("المقاس اللي بيحدد إذا كان الرمل هيعدي", "sans_m", 18, (640, 306), C["muted"], alpha=a)
    b = seg(t, 4.0, 6.0)
    if b > 0:
        cv.rect((100, 410, 1180, 610), (22, 45, 56, int(255 * b)), r=10, outline=(48, 76, 88, int(255 * b)), width=1.5)
        cv.text("Uniformity coefficient = 1.75", "sans_sb", 30, (640, 480), C["amber"], rtl=False, alpha=b)
        cv.text("الفلتر متجانس · مش مقاسات مبعترة", "sans_m", 18, (640, 536), C["muted"], alpha=b)
        cv.text("والمحاضرة بتطلب 2.5 أو أقل", "sans_m", 17, (640, 574), C["muted"], alpha=b)
    cv.text("محاضرة 5 · سلايد مثال التصميم", "sans_m", 15, (640, 664), C["muted"], alpha=0.9 * seg(t, 0.0, 0.35))


def s12(cv, t, d):
    chrome(cv, "7 · 17 بئر مع بعض")
    cv.text("بئر واحد خلص · 17 بئر بيتجمعوا", "kufi_b", 30, (640, 92), C["ink"], alpha=seg(t, .2, 1.2))
    a = seg(t, 1.2, 2.2)
    if a <= 0: return
    panel(cv, 60, 160, 1220, 560, alpha=a)
    gy = 260
    cv.line([(120, gy), (1180, gy)], (120, 134, 144, int(220 * a)), 2)
    for i, x in enumerate((240, 400, 560, 720, 880, 1040)):
        well(cv, x, gy, 420, 16, (128, 142, 151, int(220 * a)))
        cv.line([(x, 420), (x, 470)], (56, 170, 214, int(150 * a)), 1.6)
    b = seg(t, 3.0, 5.2)
    if b > 0:
        for i in range(6):
            x = 240 + i * 160
            cv.ellipse((x - 62, 470 - 22, x + 62, 470 + 22), None, outline=(56, 170, 214, int(170 * b)), width=2)
            cv.ellipse((x - 38, 470 - 14, x + 38, 470 + 14), None, outline=(56, 170, 214, int(110 * b)), width=1.4)
        cv.text("6 من 17 · والباقي نفس الفكرة", "sans_sb", 18, (640, 196), C["water_l"], alpha=b)
        cv.text("الهبوط بيتجمع في النص", "sans_sb", 18, (640, 228), C["muted"], alpha=b)
    e = seg(t, 6.0, 8.4)
    if e > 0:
        cv.text("كل بئر لوحده حساب · والـ17 مع بعض حساب تاني", "sans_sb", 22, (640, 596), C["ink"], alpha=e)
        cv.text("إزاي يتحسب هبوط 17 بئر شغالين في نفس الوقت؟", "sans_sb", 22, (640, 638), C["amber"], alpha=e)
    cv.text("محاضرة 5 · سلايد عمق البئر", "sans_m", 15, (640, 664), C["muted"], alpha=0.9 * seg(t, 0.0, 0.35))


SCENES = {k: globals()[k] for k in ["s%d" % n for n in range(1, 20)] if k in globals()}
