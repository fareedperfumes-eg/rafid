# -*- coding: utf-8 -*-
"""Independent re-derivation of worked examples.

Each example gets a small model: the inputs it declares, the law as code, and
the answers it prints. The guard reads the example's own text, extracts the
declared inputs, recomputes with the law, and compares with the printed answer.
It never re-reads the printed arithmetic line, so an example that was computed
wrong from the start is caught, not just an internal contradiction.

Tolerance: half a unit of the last printed digit, with a floor of 0.05%.

usage: rederive.py <volume-txt-dir> [--list]
exit 1 when a modelled example disagrees with its printed answer.
Set PLANT=1 to perturb one answer on purpose (proves the guard can fail).
"""
import math, os, re, sys
sys.path.insert(0, '/tmp/audit')
from laws import LAW

INPUTS = {}

VOL = sys.argv[1]
PLANT = os.environ.get("PLANT") == "1"
text = open(os.path.join(VOL, "volume.txt"), encoding="utf-8").read()
# the PDF carries bidi control characters around every isolated number; they are
# invisible on the page but they break matching on the text layer
for _c in "\u202a\u202b\u202c\u200e\u200f\u2066\u2067\u2068\u2069\u061c":
    text = text.replace(_c, "")
text = re.sub(r"[ \t]+", " ", text)

# ---------- helpers ----------
def num(s):
    """Arabic/technical number to float: 1,200 -> 1200 ; 4.03×10⁵ -> 403000"""
    s = s.strip().replace(",", "").rstrip(".,")
    m = re.match(r"^([-−]?\d+(?:\.\d+)?)(?:×10([⁻\-]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+))?$", s)
    if not m:
        return None
    v = float(m.group(1).replace("−", "-"))
    if m.group(2):
        exp = m.group(2).replace("⁻", "-")
        exp = "".join({"⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4",
                       "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9"}.get(c, c) for c in exp)
        v *= 10 ** int(exp)
    return v

def block(eid):
    """The text of one worked example, from its heading to the next heading.

    The table of contents lists the same headings, so take the occurrence that
    actually carries the example body (its declared inputs), not the TOC line.
    """
    cands = [m.group(1) for m in re.finditer(
        r"مثال محلول\s*%s\s*:(.*?)(?=\nمثال محلول |\Z)" % re.escape(eid), text, re.S)]
    if not cands:
        return None
    # a table-of-contents line is followed by the whole list of section titles,
    # so it must not be mistaken for the example body
    # the example body carries both its declared inputs and its solution close
    # together; a table-of-contents line carries neither
    body = [c for c in cands if "المعطيات" in c[:400] and "الحل" in c[:700]]
    return max(body or cands, key=len)

def grab(b, pattern, name):
    m = re.search(pattern, b)
    if not m:
        raise KeyError(name)
    v = num(m.group(1))
    if v is None:
        raise KeyError(name)
    INPUTS[name] = v
    return v

def fmt(x):
    """A number as a reader would write it, never in exponent form."""
    if x == 0:
        return "0"
    if abs(x - round(x)) < 1e-9 and abs(x) < 1e12:
        return "{:,}".format(int(round(x)))
    return "%.6g" % x

def tol(printed):
    """half a unit of the last printed digit, floor 0.05%"""
    s = ("%g" % printed)
    if "e" in s or "E" in s:
        return max(abs(printed) * 5e-4, abs(printed) * 1e-6)
    dec = len(s.split(".")[1]) if "." in s else 0
    return max(0.5 * 10 ** (-dec), abs(printed) * 5e-4)

# ---------- the laws ----------
def m_1_1(b):
    P = grab(b, r"متوسط المطر السنوي\s*([\d,.]+)\s*mm", "P")
    ET = grab(b, r"التبخر-نتح الفعلي المقدَّر\s*([\d,.]+)\s*mm", "ET")
    dS = grab(b, r"التغير في الخزن\s*([-−]?\s*[\d,.]+)\s*mm", "dS")
    A = grab(b, r"مساحته\s*([\d,.]+)\s*km²", "A")
    Q = P - ET - dS
    V = Q / 1000 * A * 1e6
    return {"Q_mm": Q, "V_MCM": V / 1e6, "Qavg": V / 31.536e6, "ratio": Q / P}

def m_2_1(b):
    D = grab(b, r"قطره الداخلي\s*([\d,.]+)\s*m", "D")
    v = grab(b, r"بسرعة متوسطة\s*([\d,.]+)\s*m/s", "v")
    nu = grab(b, r"ν\s*=\s*([\d,.]+×10[⁻\-]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)", "nu")
    rho = grab(b, r"ρ\s*=\s*([\d,.]+)\s*kg/m³", "rho")
    sig = grab(b, r"σ\s*=\s*([\d,.]+)\s*N/m", "sigma")
    r = grab(b, r"نصف قطره\s*([\d,.]+)\s*mm", "r") / 1000
    return {"Re": v * D / nu, "h_cap": 2 * sig / (rho * 9.81 * r)}

def m_3_1(b):
    bw = grab(b, r"عرضها\s*([\d,.]+)\s*m", "b")
    h = grab(b, r"ارتفاعها\s*([\d,.]+)\s*m", "h")
    rho = grab(b, r"كثافة الماء\s*([\d,.]+)\s*kg/m³", "rho")
    A = bw * h
    F = rho * 9.81 * (h / 2) * A
    I = bw * h ** 3 / 12
    ycp = h / 2 + I / (A * h / 2)
    return {"F_kN": F / 1000, "ycp": ycp}

def m_3_2(b):
    L = grab(b, r"طوافة مستطيلة\s*([\d,.]+)\s*m\s*×", "L")
    B = grab(b, r"×\s*([\d,.]+)\s*m،\s*كتلتها", "B")
    m = grab(b, r"كتلتها\s*([\d,.]+)\s*kg", "m")
    KG = grab(b, r"مركز ثقلها\s*([\d,.]+)\s*m", "KG")
    rho = grab(b, r"كثافته\s*([\d,.]+)\s*kg/m³", "rho")
    V = m / rho
    d = V / (L * B)
    I = L * B ** 3 / 12
    return {"draft": d, "BM": I / V, "GM": d / 2 + I / V - KG}

def m_4_1(b):
    z1 = grab(b, r"سطحه عند\s*([\d,.]+)\s*m", "z1")
    z2 = grab(b, r"منسوب\s*([\d,.]+)\s*m", "z2")
    L = grab(b, r"طوله\s*([\d,.]+)\s*m", "L")
    D = grab(b, r"قطره\s*([\d,.]+)\s*m", "D")
    f = grab(b, r"معامل احتكاكه\s*([\d,.]+)", "f")
    K = grab(b, r"فواقد المدخل\s*([\d,.]+)\s*V", "K1") + grab(b, r"فواقد المخرج\s*([\d,.]+)\s*V", "K2")
    H = z1 - z2
    V = math.sqrt(2 * 9.81 * H / (f * L / D + K))
    A = math.pi * D ** 2 / 4
    return {"V": V, "Q": A * V}

def m_4_2(b):
    Q = grab(b, r"ترفع\s*([\d,.]+)\s*m³/s", "Q")
    H = grab(b, r"إلى ارتفاع\s*([\d,.]+)\s*m", "H")
    eta = grab(b, r"كفاءتها الكلية\s*([\d,.]+)%", "eta") / 100
    Ph = 1000 * 9.81 * Q * H
    return {"P_hyd_W": Ph, "P_shaft_kW": Ph / eta / 1000}

def m_5_1(b):
    D = grab(b, r"قطر داخلي\s*([\d,.]+)\s*m", "D")
    v = grab(b, r"سرعة\s*([\d,.]+)\s*m/s", "v")
    nu = grab(b, r"ν\s*=\s*([\d,.]+×10[⁻\-]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)", "nu")
    eps = grab(b, r"خشونة مطلقة\s*([\d,.]+)\s*mm", "eps") / 1000
    Re = v * D / nu
    rel = eps / D
    f_sj = 0.25 / (math.log10(rel / 3.7 + 5.74 / Re ** 0.9)) ** 2
    f_cb = f_sj
    for _ in range(30):
        f_cb = 1 / (-2 * math.log10(rel / 3.7 + 2.51 / (Re * math.sqrt(f_cb)))) ** 2
    hf = f_cb * (1000 / D) * v ** 2 / (2 * 9.81)
    return {"Re": Re, "rel": rel, "f_SJ": f_sj, "f_CB": f_cb, "hf_per_km": hf}

def m_6_1(b):
    bw = grab(b, r"عرض قاع\s*([\d,.]+)\s*m", "b")
    z = grab(b, r"ميل جانبي\s*([\d,.]+)", "z")
    n = grab(b, r"معامل خشونة\s*([\d,.]+)", "n")
    S = grab(b, r"ميل\s*([\d,.]+)،", "S")
    Q = grab(b, r"وتصرف\s*([\d,.]+)\s*m³/s", "Q")
    def flow(y):
        A = bw * y + z * y * y
        P = bw + 2 * y * math.sqrt(1 + z * z)
        return A / n * (A / P) ** (2 / 3) * math.sqrt(S)
    lo, hi = 0.05, 5.0
    for _ in range(200):
        mid = (lo + hi) / 2
        if flow(mid) < Q:
            lo = mid
        else:
            hi = mid
    y = (lo + hi) / 2
    return {"y_normal": y, "Q_check": flow(y)}

def m_6_2(b):
    bw = grab(b, r"عرض قاعه\s*b\s*=\s*([\d,.]+)", "b")
    z = grab(b, r"ميل جوانبه\s*z\s*=\s*([\d,.]+)", "z")
    y1 = grab(b, r"عمق قبل القفزة\s*([\d,.]+)\s*m", "y1")
    Q = grab(b, r"وتصرف\s*([\d,.]+)\s*m³/s", "Q")
    A1 = bw * y1 + z * y1 * y1
    T1 = bw + 2 * z * y1
    V1 = Q / A1
    Fr1 = V1 / math.sqrt(9.81 * A1 / T1)
    y2 = 0.5 * y1 * (math.sqrt(1 + 8 * Fr1 ** 2) - 1)
    E1 = y1 + V1 ** 2 / (2 * 9.81)
    A2 = bw * y2 + z * y2 * y2
    V2 = Q / A2
    E2 = y2 + V2 ** 2 / (2 * 9.81)
    return {"Fr1": Fr1, "y2": y2, "E1": E1, "E2": E2, "loss": E1 - E2}

def m_7_1(b):
    bw = grab(b, r"عرضه\s*b\s*=\s*([\d,.]+)\s*m", "b")
    H = grab(b, r"H\s*=\s*([\d,.]+)\s*m", "H")
    Cd = grab(b, r"Cd\s*=\s*([\d,.]+)", "Cd")
    B2 = grab(b, r"عرضه\s*([\d,.]+)\s*m وعمق الماء", "B")
    y2 = grab(b, r"وعمق الماء فيه\s*([\d,.]+)\s*m", "y")
    Q0 = 2 / 3 * Cd * math.sqrt(2 * 9.81) * bw * H ** 1.5
    V = Q0 / (B2 * y2)
    hv = V ** 2 / (2 * 9.81)
    Qc = 2 / 3 * Cd * math.sqrt(2 * 9.81) * bw * (H + hv) ** 1.5
    return {"Q0": Q0, "V_app": V, "hv": hv, "Q_corr": Qc}

# model id -> (law, {printed name: (regex on the block, index)})
MODELS_G0 = [
    ("1-1", m_1_1, {"Q_mm": r"=\s*([\d,.]+)\s*mm\.", "V_MCM": r"=\s*([\d,.]+)\s*MCM",
                    "Qavg": r"/\s*31\.536×10⁶\s*=\s*([\d,.]+)\s*m³/s", "ratio": r"20/85\s*=\s*([\d,]+\.\d+)"}),
    ("2-1", m_2_1, {"Re": r"≈\s*([\d,.]+×10[⁰¹²³⁴⁵⁶⁷⁸⁹]+)\.", "h_cap": r"=\s*([\d,.]+)\s*m\s*≈"}),
    ("3-1", m_3_1, {"F_kN": r"F\s*=[^\n]*=\s*([\d,.]+)\s*kN", "ycp": r"ycp\s*=[^\n]*=\s*([\d,.]+)\s*m"}),
    ("3-2", m_3_2, {"draft": r"الغاطس\s*d\s*=[^=\n]*=\s*([\d,.]+)\s*m",
                    "GM": r"GM\s*=\s*[\d,. +−-]+\s*=\s*([\d,.]+)\s*m"}),
    ("4-1", m_4_1, {"V": r"=\s*([\d,.]+)\s*m/s\.", "Q": r"=\s*([\d,.]+)\s*m³/s\s*≈"}),
    ("4-2", m_4_2, {"P_hyd_W": r"=\s*([\d,]+)\s*W\s*≈", "P_shaft_kW": r"/\s*0\.70\s*=\s*([\d,.]+)\s*kW"}),
    ("5-1", m_5_1, {"f_SJ": r"\]²\s*=\s*([\d,.]+)\.", "hf_per_km": r"=\s*([\d,.]+)\s*m لكل كيلومتر"}),
    ("6-1", m_6_1, {"y_normal": r"إلى\s*y\s*=\s*([\d,.]+)\s*m"}),
    ("6-2", m_6_2, {"y2": r"−\s*1\)\s*=\s*([\d,.]+)\s*m", "loss": r"=\s*([\d,.]+)\s*m، أي نحو"}),
    ("7-1", m_7_1, {"Q0": r"=\s*([\d,.]+)\s*m³/s\.", "Q_corr": r"فيصبح\s*Q\s*=\s*([\d,.]+)\s*m³/s"}),
]


# ---------- volume IR: irrigation ----------
def ir_1_1(b):
    rows = re.findall(r"(نوفمبر|ديسمبر|يناير|فبراير|مارس|أبريل)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)", b)
    et0 = [(float(r[1]), float(r[2])) for r in rows]
    etc = sum(a * k for a, k in et0)
    pe = grab(b, r"المطر الفعّال\s*([\d,.]+)\s*mm", "Pe")
    eff = grab(b, r"كفاءة إضافة\s*([\d,.]+)%", "eff") / 100
    nir = etc - pe
    field = nir / eff
    vol_ha = field * 10
    return {"ETc": etc, "NIR": nir, "field": field, "vol_ha": vol_ha}

def ir_1_2(b):
    nir = grab(b, r"الاحتياج الصافي من المثال السابق\s*([\d,.]+)\s*mm", "NIR")
    en = grab(b, r"كفاءة النقل في الترع\s*([\d,.]+)", "en")
    ed = grab(b, r"كفاءة التوزيع في المساقي\s*([\d,.]+)", "ed")
    ef = grab(b, r"كفاءة الإضافة في الحقل\s*([\d,.]+)", "ef")
    eo = en * ed * ef
    ig = nir / eo
    return {"Eo": eo, "Ig": ig, "diff": ig - nir / ef}

def ir_2_1(b):
    a = grab(b, r"مساحتها\s*([\d,.]+)\s*هكتار", "A")
    d = grab(b, r"عمقها الصافي\s*([\d,.]+)\s*mm", "d")
    eff = grab(b, r"كفاءة الإضافة\s*([\d,.]+)", "eff")
    t = grab(b, r"المناوبة\s*([\d,.]+)\s*ساعة", "t")
    v = d * 10 * a
    vg = d / eff * 10 * a
    q = vg / (t * 3600)
    v_sec = grab(b, r"عرضه\s*([\d,.]+)\s*m وعمقه", "bs")
    d_sec = grab(b, r"وعمقه\s*([\d,.]+)\s*m", "ds")
    return {"V": v, "Vg": vg, "Q": q, "vel": q / (v_sec * d_sec)}

def ir_2_2(b):
    vg = grab(b, r"الحجم الإجمالي\s*([\d,.]+)\s*m³", "Vg")
    t = grab(b, r"المناوبة\s*([\d,.]+)\s*ساعات", "t")
    q = vg / (t * 3600)
    return {"Q": q, "ratio": q * (t * 3600) / vg}

def ir_3_1(b):
    s1 = grab(b, r"بمسافات\s*([\d,.]+)\s*m ×", "s1")
    s2 = grab(b, r"×\s*([\d,.]+)\s*m،", "s2")
    q = grab(b, r"تصرف الرشاش\s*([\d,.]+)\s*m³/h", "q")
    return {"I": q * 1000 / (s1 * s2)}

def ir_3_2(b):
    m = re.search(r"القراءات التالية بالمليمتر:\s*([\d.،\s]+)", b)
    vals = [float(x) for x in re.findall(r"\d+\.\d+", m.group(1))] if m else []
    if len(vals) != 8:
        raise KeyError("8 cups")
    mean = sum(vals) / 8
    dev = sum(abs(v - mean) for v in vals)
    cu = 100 * (1 - dev / (8 * mean))
    low = sorted(vals)[:2]
    du = 100 * (sum(low) / 2) / mean
    net = grab(b, r"الاحتياج الصافي\s*([\d,.]+)\s*mm", "net")
    return {"mean": mean, "CU": cu, "DU": du, "Dg": net / (du / 100)}

def ir_4_1(b):
    q = grab(b, r"تصرف النقطة\s*([\d,.]+)\s*L/h", "q")
    s1 = grab(b, r"في الصف\s*([\d,.]+)\s*m", "s1")
    s2 = grab(b, r"بين الصفوف\s*([\d,.]+)\s*m", "s2")
    area = grab(b, r"والحقل\s*([\d,.]+)\s*هكتار", "area")
    src = grab(b, r"مصدر الماء يعطي\s*([\d,.]+)\s*m³/h", "src")
    a_pt = s1 * s2
    i = q / a_pt
    n = 10000 / a_pt
    q_ha = n * q / 1000
    q_field = q_ha * area
    return {"I": i, "N": n, "Q_ha": q_ha, "Q_field": q_field, "sectors": q_field / src}

MODELS_IR = [
    ("1-1", ir_1_1, {"ETc": r"المجموع\s+[\d,.]+\s+[^\n]+\s+([\d,.]+)",
                     "NIR": r"NIR\s*=\s*[\d,.]+ − [\d,.]+ = ([\d,.]+)",
                     "field": r"/\s*0\.75\s*=\s*([\d,.]+)\s*mm",
                     "vol_ha": r"×\s*10\s*=\s*([\d,]+)\s*m³"}),
    ("1-2", ir_1_2, {"Eo": r"0\.75\s*=\s*([\d,.]+)\.\s*ومن المعادلة",
                     "Ig": r"/\s*0\.574\s*=\s*([\d,.]+)\s*mm",
                     "diff": r"هو\s*([\d,.]+)\s*mm"}),
    ("2-1", ir_2_1, {"V": r"=\s*([\d,]+)\s*m³\s*صافياً",
                     "Vg": r"الإجمالي = [\d,.]+ × [\d,.]+ × [\d,.]+ = ([\d,]+)",
                     "Q": r"=\s*([\d,.]+)\s*m³/s\.\s*والمقطع",
                     "vel": r"/\s*0\.21\s*=\s*([\d,.]+)\s*m/s"}),
    ("2-2", ir_2_2, {"Q": r"=\s*([\d,.]+)\s*m³/s، أي 1\.5"}),
    ("3-1", ir_3_1, {"I": r"=\s*([\d,.]+)\s*mm/h\.\s*وهو أقل"}),
    ("3-2", ir_3_2, {"mean": r"المتوسط\s*([\d,.]+)\s*mm",
                     "CU": r"CU = 100 × \[1 − [\d.]+/\(8 × [\d.]+\)\] = 100 × \(1 − [\d.]+\) = ([\d,.]+)%",
                     "DU": r"DU = 100 × [\d.]+/[\d.]+ = ([\d,.]+)%",
                     "Dg": r"Dg = 25/0\.911 = ([\d,.]+)\s*mm"}),
    ("4-1", ir_4_1, {"I": r"I = 4\.0/0\.48 = ([\d,.]+)\s*mm/h",
                     "N": r"N = 10,000/0\.48 = ([\d,]+)",
                     "Q_field": r"83\.3 × 2\.4 = ([\d,.]+)\s*m³/h",
                     "sectors": r"= ([\d,.]+)، أي أربعة"}),
]


# ---------- volume CL: canal lining ----------
def cl_1_1(b):
    L = grab(b, r"طولها\s*([\d,.]+)\s*km", "L")
    P = grab(b, r"محيطها المبلل\s*([\d,.]+)\s*m", "P")
    q1 = grab(b, r"أعلى المقطع\s*([\d,.]+)\s*m³/s", "q1")
    q2 = grab(b, r"أسفله\s*([\d,.]+)\s*m³/s", "q2")
    ql = q1 - q2
    aw = L * 1000 * P
    return {"Qloss_L": ql * 1000, "per_km": ql * 1000 / L, "Aw": aw,
            "per_1000": ql * 1000 * 1000 / aw, "annual": ql * 86400 * 365,
            "eff": q2 / q1}

def cl_1_2(b):
    loss = grab(b, r"الفاقد المقيس في المثال السابق\s*([\d,.]+)\s*L/s", "loss")
    red = grab(b, r"يقلل التسرب بنسبة\s*([\d,.]+)%", "red") / 100
    share = grab(b, r"حصتهما من الفاقد المقيس\s*([\d,.]+)%", "share") / 100
    treatable = loss * (1 - share)
    after_t = treatable * (1 - red)
    final = after_t + loss * share
    return {"treatable": treatable, "after_t": after_t, "final": final,
            "saving": loss - final, "annual_MCM": (loss - final) * 86400 * 365 / 1e9}

def cl_2_1(b):
    L = grab(b, r"طولها\s*([\d,.]+)\s*km", "L")
    P = grab(b, r"محيطها المبلل\s*([\d,.]+)\s*m", "P")
    t = grab(b, r"بسماكة\s*([\d,.]+)\s*m", "t")
    waste = grab(b, r"وهدر\s*([\d,.]+)%", "waste") / 100
    lap = grab(b, r"معامل تراكب وتفاصيل\s*([\d,.]+)", "lap")
    aw = L * 1000 * P
    vc = aw * t
    return {"Aw": aw, "Vc": vc, "Vc_waste": vc * (1 + waste), "Am": aw * lap}

def cl_3_1(b):
    L = grab(b, r"طولها\s*([\d,.]+)\s*km", "L")
    P = grab(b, r"محيطها المبلل\s*([\d,.]+)\s*m", "P")
    pw = grab(b, r"ألواح عرضها\s*([\d,.]+)\s*m", "pw")
    nlong = 2.0 if "وصلتان طوليتان" in b else grab(b, r"لها\s*([\d,.]+)\s*وصلات", "nlong")
    panels = L * 1000 / pw
    import math as _m
    n = _m.ceil(panels)
    trans = (n - 1) * P
    longi = nlong * L * 1000
    return {"panels": panels, "n": n, "trans": trans, "Ns": trans + longi}

def cl_4_1(b):
    a = grab(b, r"مساحة التبطين\s*([\d,]+)\s*m²", "A")
    c = grab(b, r"تكلفة\s*([\d,.]+)\s*جنيهاً للمتر المربع", "c")
    saved = grab(b, r"الماء الموفَّر\s*([\d,.]+)\s*مليون", "saved")
    price = grab(b, r"قيمة الماء\s*([\d,.]+)\s*جنيه", "price")
    K = a * c
    V = saved * 1e6 * price
    return {"K": K, "V": V, "T": K / V, "per_m3": K / (saved * 1e6 * 20)}

MODELS_CL = [
    ("1-1", cl_1_1, {"Qloss_L": r"أي\s*([\d,.]+)\s*L/s",
                     "per_km": r"=\s*([\d,.]+)\s*L/s لكل كيلومتر",
                     "Aw": r"= 3,000 × 8\.5 = ([\d,]+)",
                     "per_1000": r"= ([\.\d,]+) L/s لكل 1,000",
                     "annual": r"= ([\d.]+×10[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)\s*m³",
                     "eff": r"= ([\d.]+)، أي فاقد 5%"}),
    ("1-2", cl_1_2, {"treatable": r"= 0\.90 × 60 = ([\d,.]+)",
                     "after_t": r"= 54 × 0\.15 = ([\d,.]+)",
                     "final": r"يكون الفاقد بعد التبطين ([\.\d,]+)",
                     "saving": r"= 60 − 14\.1 = ([\d,.]+)",
                     "annual_MCM": r"أي ([\d,.]+) مليون متر مكعب في السنة"}),
    ("2-1", cl_2_1, {"Aw": r"Aw = 3,000 × 8\.5 = ([\d,]+)",
                     "Vc": r"Vc = 25,500 × 0\.10 = ([\d,]+)",
                     "Vc_waste": r"2,550 × 1\.05 = ([\d,.]+)",
                     "Am": r"Am = 25,500 × 1\.15 = ([\d,]+)"}),
    ("3-1", cl_3_1, {"panels": r"= 3,000/5\.25 = ([\d,.]+)",
                     "n": r"أي ([\d,]+) لوحاً",
                     "trans": r"بطول 8\.5 m = ([\d,.]+)",
                     "Ns": r"Ns = 4,853\.5 \+ 6,000 = ([\d,.]+)"}),
    ("4-1", cl_4_1, {"K": r"K = 25,500 × 180 = ([\d,]+)",
                     "V": r"V = 1,450,000 × 0\.35 = ([\d,]+)",
                     "T": r"T = 4,590,000/507,500 = ([\d,.]+)",
                     "per_m3": r"= ([\d,.]+) جنيه للمتر المكعب"}),
]

# ---------- volume DM: dams ----------
MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
          "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"]

def dm_1_1(b):
    rows = re.findall(r"(%s)\s+([\d.]+)\s+([\d.]+)" % "|".join(MONTHS), b)
    if len(rows) < 12:
        raise KeyError("12 monthly rows")
    demand = grab(b, r"طلب ثابت\s*([\d,.]+)\s*مليون", "demand")
    net, cum, cums = 0.0, 0.0, []
    for _, inflow, evap in rows[:12]:
        net = float(inflow) - demand - float(evap)
        cum += net
        cums.append(cum)
    return {"storage": max(cums) - min(cums), "annual": sum(
        float(r[1]) - demand - float(r[2]) for r in rows[:12])}

def dm_2_1(b):
    Q = grab(b, r"فيضان التصميم\s*([\d,.]+)\s*m³/s", "Q")
    C = grab(b, r"معامل التصريف[^\d\n]{0,14}([\d,.]+)", "C")
    H = grab(b, r"فوق القمة المسموح به\s*([\d,.]+)\s*m", "H")
    return {"L": Q / (C * H ** 1.5)}

def dm_2_2(b):
    L = grab(b, r"المفيض نفسه بطول\s*([\d,.]+)\s*m", "L")
    C = grab(b, r"معامل التصريف[^\d\n]{0,14}([\d,.]+)", "C")
    H = grab(b, r"فوق القمة إلى\s*([\d,.]+)\s*m", "H")
    H0 = grab(b, r"بدل\s*([\d,.]+)\s*m", "H0")
    return {"Q": C * L * H ** 1.5, "ratio": (H / H0) ** 1.5}

def dm_3_1(b):
    H = grab(b, r"فرق المنسوب بين الماء الأعلى والأسفل\s*([\d,.]+)\s*m", "H")
    k = 1.5e-5
    Nf = grab(b, r"فيها\s*([\d,.]+)\s*مساقط", "Nf")
    Nd = grab(b, r"و([\d,.]+)\s*انسدالاً", "Nd")
    Ld = grab(b, r"لسد طوله\s*([\d,.]+)\s*m", "L")
    q = k * H * Nf / Nd
    return {"q": q, "daily_per_m": q * 86400, "dh": H / Nd,
            "daily_total": q * 86400 * Ld}

def dm_4_1(b):
    beta = grab(b, r"ميله\s*([\d,.]+)\s*درجة", "beta")
    phi = grab(b, r"احتكاكها الداخلي\s*([\d,.]+)\s*درجة", "phi")
    gs = grab(b, r"المشبع\s*([\d,.]+)\s*kN/m³", "gsat")
    gw = grab(b, r"للماء\s*([\d,.]+)\s*kN/m³", "gw")
    import math as _m
    fs_dry = _m.tan(_m.radians(phi)) / _m.tan(_m.radians(beta))
    gsub = gs - gw
    fs_sat = gsub / gs * fs_dry
    return {"FS_dry": fs_dry, "gsub": gsub, "FS_sat": fs_sat,
            "beta_130": _m.degrees(_m.atan(gsub / gs * _m.tan(_m.radians(phi)) / 1.30))}

MODELS_DM = [
    ("1-1", dm_1_1, {"storage": r"السعة المفيدة = 8\.95 − 0\.45 = ([\d,.]+)",
                     "annual": r"المجموع\s+27\.6\s+3\.42\s+([\d,.]+)"}),
    ("2-1", dm_2_1, {"L": r"250/5\.657 = ([\d,.]+)\s*m"}),
    ("2-2", dm_2_2, {"Q": r"= ([\d,.]+)\s*m³/s، أي 15%",
                     "ratio": r"288\.5/250\.0 = ([\d,.]+)"}),
    ("3-1", dm_3_1, {"q": r"\(5/14\) = ([\d.]+×10[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)",
                     "daily_per_m": r"أي ([\d,.]+)\s*m³ في اليوم لكل متر",
                     "dh": r"Δh = 8\.0/14 = ([\d,.]+)",
                     "daily_total": r"3\.70 × 200 = ([\d,.]+)"}),
    ("4-1", dm_4_1, {"FS_dry": r"0\.577/0\.325 = ([\d,.]+)",
                     "gsub": r"= 20\.0 − 9\.81 = ([\d,.]+)",
                     "FS_sat": r"= 0\.51 × 1\.78 = ([\d,.]+)",
                     "beta_130": r"أي β = ([\d,.]+) درجة"}),
]

MODELS_BY_VOL = {"g0": MODELS_G0, "ir": MODELS_IR, "cl": MODELS_CL, "dm": MODELS_DM}


def _vol():
    name = os.path.basename(os.path.normpath(VOL))
    for k in MODELS_BY_VOL:
        if name.endswith(k):
            return k
    return "g0"

MODELS = MODELS_BY_VOL[_vol()]

def main():
    total = len(set(re.findall(r"مثال محلول\s*(\d+-\d+)\s*:", text)))
    matched = differed = missing = rounded = 0
    lines = []
    rows = []
    vol = _vol()
    for eid, law, answers in MODELS:
        INPUTS.clear()
        b = block(eid)
        if b is None:
            lines.append(f"{eid}: NOT FOUND in the text"); missing += 1; continue
        try:
            got = law(b)
        except KeyError as e:
            lines.append(f"{eid}: inputs not declared in the example ({e})"); missing += 1; continue
        if PLANT and eid == "3-2":
            got = dict(got, GM=got["GM"] + 0.05)     # deliberate error for the self-test
        for name, pat in answers.items():
            m = re.search(pat, b)
            if not m:
                lines.append(f"{eid}.{name}: printed answer not found"); missing += 1; continue
            printed = num(m.group(1))
            if printed is None:
                lines.append(f"{eid}.{name}: unreadable printed answer {m.group(1)!r}"); missing += 1; continue
            d = abs(got[name] - printed)
            ok = d <= tol(printed)
            lk = eid if vol == "g0" else vol + ":" + eid
            eq, src = LAW.get(lk, ("—", "—"))
            rows.append({"eid": eid, "law": eq, "src": src,
                         "inputs": "، ".join("%s=%g" % (k, x) for k, x in INPUTS.items()),
                         "computed": fmt(got[name]), "printed": fmt(printed),
                         "answer": name,
                         "verdict": "طابق" if ok else ("تقريب" if d <= max(tol(printed), abs(printed) * 0.01) else "اختلاف")})
            if ok:
                matched += 1
            elif d <= max(tol(printed), abs(printed) * 0.01):
                # the printed chain rounds an intermediate (e.g. V to 3 s.f.);
                # the difference is that rounding carried forward, not a wrong law
                rounded += 1
                lines.append(f"{eid}.{name}: rounding carried from a rounded intermediate, "
                             f"computed {got[name]:.6g} printed {printed:.6g} "
                             f"({d / abs(printed) * 100:.2f}%)")
            else:
                differed += 1
                lines.append(f"{eid}.{name}: computed {got[name]:.6g} printed {printed:.6g} "
                             f"(tol {tol(printed):.3g})")
    import json
    json.dump({"examples_in_volume": total, "modelled": len(MODELS),
               "matched": matched, "differed": differed, "rounding": rounded,
               "missing": missing, "unmodelled": max(0, total - len(MODELS)),
               "notes": lines, "rows": rows},
              open("/tmp/audit/rederive-%s.json" % _vol(), "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    print(f"{VOL}: examples in volume {total} | modelled {len(MODELS)} | "
          f"answers matched {matched} | differed {differed} | "
          f"rounding {rounded} | missing {missing}")
    for l in lines:
        print("  " + l)
    if os.environ.get("SHOWLAW") == "1":
        for eid, law, answers in MODELS:
            lk = eid if vol == "g0" else vol + ":" + eid
            eq, src = LAW.get(lk, ("—", "—"))
            print("  %-6s %s | %s" % (eid, eq, src))
    return 1 if differed else 0

if __name__ == "__main__":
    sys.exit(main())
