# -*- coding: utf-8 -*-
"""The law behind each guard model, written out, with its published source.

Rule: an equation number is written only where it is verified. Where the number
is not verified in a copy I hold, the equation is written out in full and the
source is named without a number, so the reader can check it against any
edition instead of trusting a number I made up.
"""

LAW = {
    # ---- G0 ----
    "1-1": ("Q[m³/s] = V[MCM]·10⁶/(365.25×86400) ؛ النسبة = التصرف/المتوسط",
            "تعريف الوحدات وسنة 365.25 يوماً (لا معادلة مصدر)"),
    "2-1": ("Re = V·D/ν ؛ hf = f·(L/D)·V²/(2g)",
            "مرجع: Colebrook, 1939, و Darcy–Weisbach — نص قياسي بلا رقم معادلة"),
    "3-1": ("F = γ·h̄·A ؛ ycp = ȳ + I/(ȳ·A)",
            "ميكانيكا الموائع: الضغط الهيدروستاتيكي — نص قياسي بلا رقم معادلة"),
    "3-2": ("الغاطس = W/(γ·Aw) ؛ GM = BM − BG + …",
            "اتزان الأجسام الطافية — نص قياسي بلا رقم معادلة"),
    "4-1": ("Q = (1/n)·A·R^(2/3)·S^(1/2)",
            "مرجع: Chow, 1959, Open-Channel Hydraulics — Manning، بلا رقم معادلة"),
    "4-2": ("P = ρ·g·Q·H/η",
            "تعريف القدرة الهيدروليكية والقدرة على عمود المضخة"),
    "5-1": ("f = 0.25/[log10(ε/(3.7D) + 5.74/Re^0.9)]²",
            "مرجع: Swamee and Jain, 1976, J. Hydraul. Div. ASCE — بلا رقم معادلة"),
    "6-1": ("Manning بالحل التكراري للعمق الطبيعي",
            "مرجع: Chow, 1959, Open-Channel Hydraulics — Manning، بلا رقم معادلة"),
    "6-2": ("y2/y1 = 0.5·(√(1 + 8·Fr1²) − 1)",
            "مرجع: Chow, 1959, Open-Channel Hydraulics — Belanger، بلا رقم معادلة"),
    "7-1": ("Q = (2/3)·Cd·√(2g)·b·H^(3/2)",
            "مرجع: Bos, 1989, Discharge Measurement Structures; ISO 1438 — صيغة الهدار الحاد"),
    # ---- IR ----
    "ir:1-1": ("ETc = Kc·ET0 ؛ NIR = ETc − Pe ؛ Ig = NIR/ηf",
               "مرجع: FAO-56, 1998, المعادلة 56 — رقمها مؤكَّد باستشهاد منشور FAO آخر بها"),
    "ir:1-2": ("Eo = ηn·ηd·ηf ؛ Ig = NIR/Eo",
               "سلسلة الكفاءات في نظم الري السطحي — FAO و ICID، بلا رقم معادلة"),
    "ir:2-1": ("V = d·10·A ؛ Q = Vg/(t·3600)",
               "mm على هكتار = 10 m³ — تعريف، وتحويل الزمن"),
    "ir:2-2": ("Q = Vg/(t·3600) ؛ الفواقد ∝ V²",
               "مرجع: Darcy–Weisbach: hf ∝ V² في مقطع ثابت"),
    "ir:3-1": ("I = q·1000/(Se·Sl)",
               "مرجع: Merriam and Keller, 1978 — معدل إضافة الرشاشات، بلا رقم معادلة"),
    "ir:3-2": ("CU = 100·[1 − Σ|di|/(n·mean)] ؛ DU = 100·(أدنى ربع)/mean ؛ Dg = dn/DU",
               "مرجع: Christiansen, 1942, لمعامل الانتظام؛ Merriam and Keller, 1978, لـ DU"),
    "ir:4-1": ("I = q/(Se·Sl) ؛ N = 10⁴/(Se·Sl) ؛ القطاعات = Qحقل/Qمصدر",
               "هندسة شبكة التنقيط — Merriam and Keller, 1978"),
    # ---- CL ----
    "cl:1-1": ("Qloss = Q1 − Q2 ؛ الفاقد لكل كم = Qloss/L ؛ Aw = L·P",
               "ميزان الكتلة بين مقطعين مقيسين — لا معادلة مصدر"),
    "cl:1-2": ("الجزء القابل للعلاج = (1−حصة غير المتأثر)·الفاقد ؛ الباقي = ×(1−نسبة الخفض)",
               "ميزان كتلة الفاقد بعد التبطين"),
    "cl:2-1": ("Aw = L·P ؛ Vc = Aw·t·(1+هدر) ؛ Am = Aw·معامل التراكب",
               "هندسة الكميات — لا معادلة مصدر"),
    "cl:3-1": ("عدد الألواح = L/عرض اللوح ؛ Ns = (n−1)·P + 2L",
               "هندسة ألواح التبطين والوصلات"),
    "cl:4-1": ("K = A·c ؛ V = ΔV·p ؛ T = K/V ؛ تكلفة/m³ = K/(ΔV·20)",
               "حساب فترة الاسترداد — أرقام السعر افتراضية لا سوقية"),
    # ---- DM ----
    "dm:1-1": ("صافي الشهر = وارد − طلب − تبخر ؛ السعة = أعلى تراكمي − أدنى تراكمي",
               "مرجع: Rippl, 1883 — منحنى الكتل التراكمي"),
    "dm:2-1": ("Q = C·L·H^(3/2) ⇒ L = Q/(C·H^1.5)",
               "مرجع: Bos, 1989 — صيغة المفيض، بلا رقم معادلة"),
    "dm:2-2": ("Q = C·L·H^(3/2) ؛ النسبة = (H/H0)^1.5",
               "مرجع: Bos, 1989 — صيغة المفيض، بلا رقم معادلة"),
    "dm:3-1": ("q = k·H·(Nf/Nd) ؛ Δh = H/Nd",
               "مرجع: Casagrande, 1937, و Cedergren, 1989 — شبكات السريان، بلا رقم معادلة"),
    "dm:4-1": ("FS = tanφ/tanβ ؛ مشبع: FS = (γ′/γsat)·FSجاف",
               "مرجع: Taylor, 1937 — المنحدر اللانهائي، بلا رقم معادلة"),
}
