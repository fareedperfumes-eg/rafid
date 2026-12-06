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
