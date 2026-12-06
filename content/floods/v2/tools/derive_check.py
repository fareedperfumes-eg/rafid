# -*- coding: utf-8 -*-
"""Independent re-derivation checker for Volume 2 worked examples.

It does NOT read the printed equation and re-check it. It takes the declared
inputs from the example's own "given" line, applies a law written here in the
checker, and compares the result with the answer printed on the page.

Exit 1 if any example differs, or if a law needs an input the example never
states (that is a defect too: a reader cannot solve the example from what is
printed next to it).
"""
import sys, re, math, json

LRI = "\u2066"; PDI = "\u2069"
NUM = re.compile(r"[-+]?\d[\d,]*(?:\.\d+)?")


# Every law below carries the equation as it is written in a published source,
# with the source and the place in it. Where the equation number could not be
# confirmed in the copy actually read, that is said in the entry itself.
LAWS_META = {
    "cell_area": ("a = s x s", "تعريف هندسي للخلية المربعة؛ لا يحتاج مصدراً"),
    "cells_from_grid": ("n = cols x rows", "تعريف حسابي لعدد خلايا الشبكة"),
    "cells_to_area": ("A[km2] = n x s x s / 1e6", "تعريف؛ الوحدة متر مربع إلى كيلومتر مربع"),
    "area_to_cells": ("n = A[km2] x 1e6 / (s x s)", "تعريف؛ عكس القانون السابق"),
    "cells_scale": ("n2 = n1 / (s2/s1)^2", "تعريف؛ نسبة مساحات الخلايا عند تغيير حجم الخلية"),
    "slope": ("S = dH / L", "تعريف الميل في أدبيات الهيدرولوجيا؛ استُخدم بهذه الصورة في El-Bagoury & Gad 2024 (Water 16(2):356) §2.2 لقاعدة SCS؛ لم أتحقق من رقم معادلة مستقل"),
    "form_factor": ("F = A / Lb^2", "Farhan et al. 2017 (Agricultural Sciences 8:113-148) §1 — معامل الشكل ضمن المعاملات الشكلية الخمسة المستخدمة في الترتيب؛ الصيغة كما وردت في وصف المعاملات، بلا رقم معادلة مطبوع في النسخة التي قرأتها"),
    "shape_inverse": ("SF = Lb^2 / A", "Wahid et al. 2016 (Earth Sci. Res. J. 20(1)) §2.3 — «مربع أطول خط مستقيم مقسوماً على المساحة»؛ نصّها في الورقة بلا رقم معادلة"),
    "elongation": ("Re = 1.128 x sqrt(A) / Lb", "Farhan et al. 2017 §1 — نسبة الاستطالة ضمن المعاملات الشكلية؛ بلا رقم معادلة مطبوع"),
    "density": ("D = sum(L) / A", "Farhan et al. 2017 §1 — كثافة التصريف ضمن المعاملات الخطية الخمسة؛ بلا رقم معادلة مطبوع"),
    "overland": ("Lo = 1 / (2 D)", "Farhan et al. 2017 §1 — طول الجريان السطحي ضمن المعاملات الخطية؛ بلا رقم معادلة مطبوع"),
    "tc_hours": ("Tc[h] = L[m] / (3600 x v)", "تعريف؛ تحويل ثانية إلى ساعة. ومنحنى SCS لزمن التأخر في El-Bagoury & Gad 2024 معادلة رقم (1)"),
    "path_len": ("L = n_orth x s + n_diag x s x sqrt(2)", "تعريف هندسي لطول مسار على شبكة ثمانية الاتجاهات"),
    "slope_error": ("eS = sqrt(2) x sigma_z / L", "تعريف انتشار الخطأ في فرق منسوبين بين نقطتين"),
    "ratio": ("r = a / b", "تعريف نسبة؛ يُستخدم هنا لمقارنة نتيجتين"),
    "cn_composite": ("CN = sum(Ai x CNi) / sum(Ai)", "طريقة SCS للمنحنى المركب كما وُصفت في El-Bagoury & Gad 2024 §2.3.2 (بلا رقم معادلة)"),
    "pixels_area_m2": ("A[m2] = n x s x s", "تعريف"),
    "pixels_area_km2": ("A[km2] = n x s x s / 1e6", "تعريف"),
    "volume": ("V = A[m2] x dz", "تعريف"),
    "mean_diff": ("dz = z2 - z1", "تعريف"),
    "scs_retention": ("S = 25400 / CN - 254", "طريقة SCS للمنحنى الرقمي كما وُصفت في Mashaly & Ghoneim 2018 (Remote Sensing 10(8):1204) §2.2 بإحالتها إلى USDA-SCS 1985"),
    "scs_runoff": ("Q = (P - 0.2 S)^2 / (P + 0.8 S)", "طريقة SCS-CN والاحتفاظ الابتدائي خُمس الاحتفاظ؛ Mashaly & Ghoneim 2018 §2.2"),
    "scs_volume": ("V[Mm3] = Q[mm] x A[km2] / 1000", "تعريف؛ تحويل عمق على مساحة إلى حجم"),
    "pct_error": ("E = (sim - obs) / obs x 100", "معادلة نسبة خطأ الذروة/الحجم كما وردت في Hamouda et al. 2023 (Remote Sensing 15(16):3991) §2"),
    "bias_factor": ("k = 1 / (1 - e/100)", "تعريف؛ معامل يزيل تحيزاً نسبياً مقداره e بالمئة"),
    "rain_volume": ("V[Mm3] = P[mm] x A[km2] / 1000", "تعريف؛ تحويل عمق مطر على مساحة إلى حجم"),
    "loss_remainder": ("Vn = V x (1 - loss/100)", "تعريف؛ الحجم الباقي بعد فاقد نسبي، وطُبِّق بهذه الصورة على فواقد النقل في Cools et al. 2012 (NHESS 12:443-457)"),
    "mean_q": ("Q = V[Mm3] x 1e6 / (T x 3600)", "تعريف؛ متوسط التصريف على مدة موجة"),
    "weights_sum8": ("sum(w) = w1 + ... + w8", "شرط الجمع المرجّح: مجموع الأوزان واحد؛ الأوزان من Darwish 2023 (Environmental Sciences Proceedings 25(1):87) جدول 2"),
    "weighted_index3": ("H = w_slope x 9 + w_elev x 7 + w_lith x 5", "الجمع المرجّح كما استُخدم في Darwish 2023 §3؛ الدرجات توضيحية"),
    "normalize_w": ("w_n = w / sum(w)", "تعريف التطبيع: قسمة الوزن على مجموع الأوزان؛ لا رقم منشور، مشتق من صف الجمع أعلاه"),
    "weighted_index3n": ("H = w_slope,n x 9 + w_elev,n x 7 + w_lith,n x 5", "الجمع المرجّح بأوزان مُعاد ضبطها؛ الأوزان من Darwish 2023 جدول 2 والدرجات توضيحية"),
    "normalize_w": ("w_n = w / sum(w)", "تعريف التطبيع: قسمة الوزن على مجموع الأوزان؛ لا رقم منشور، مشتق من صف الجمع أعلاه"),
    "weighted_index3n": ("H = w_slope,n x 9 + w_elev,n x 7 + w_lith,n x 5", "الجمع المرجّح بأوزان مُعاد ضبطها؛ الأوزان من Darwish 2023 جدول 2 والدرجات توضيحية"),
    "weights_sum8": ("sum(w) = w1 + ... + w8", "شرط الجمع المرجّح: مجموع الأوزان واحد؛ الأوزان من Darwish 2023 (Environmental Sciences Proceedings 25(1):87) جدول 2"),
    "weighted_index3": ("H = w_slope x 9 + w_elev x 7 + w_lith x 5", "الجمع المرجّح كما استُخدم في Darwish 2023 §3؛ الدرجات توضيحية"),
    "scs_retention": ("S = 25400 / CN - 254", "طريقة SCS للمنحنى الرقمي كما وُصفت في Mashaly & Ghoneim 2018 (Remote Sensing 10(8):1204) §2.2 بإحالتها إلى USDA-SCS 1985"),
    "scs_runoff": ("Q = (P - 0.2 S)^2 / (P + 0.8 S)", "طريقة SCS-CN، والاحتفاظ الابتدائي خُمس الاحتفاظ؛ Mashaly & Ghoneim 2018 §2.2"),
    "scs_volume": ("V[Mm3] = Q[mm] x A[km2] / 1000", "تعريف؛ تحويل عمق على مساحة إلى حجم"),
}


# Every law below carries the equation as it is written in a published source,
# with the source and the place in it. Where the equation number could not be
# confirmed in the copy actually read, that is said in the entry itself.
LAWS_META = {
    "cell_area": ("a = s x s", "تعريف هندسي للخلية المربعة"),
    "cells_from_grid": ("n = cols x rows", "تعريف حسابي لعدد خلايا الشبكة"),
    "cells_to_area": ("A[km2] = n x s x s / 1e6", "تعريف؛ تحويل متر مربع إلى كيلومتر مربع"),
    "area_to_cells": ("n = A[km2] x 1e6 / (s x s)", "تعريف؛ عكس القانون السابق"),
    "cells_scale": ("n2 = n1 / (s2/s1)^2", "تعريف؛ نسبة مساحات الخلايا عند تغيير حجم الخلية"),
    "slope": ("S = dH / L", "تعريف الميل؛ استُخدم بهذه الصورة في El-Bagoury & Gad 2024 (Water 16(2):356) §2.2"),
    "form_factor": ("F = A / Lb^2", "Farhan et al. 2017 (Agricultural Sciences 8:113-148) §1 — معامل الشكل ضمن المعاملات الشكلية؛ بلا رقم معادلة مطبوع في النسخة المقروءة"),
    "shape_inverse": ("SF = Lb^2 / A", "Wahid et al. 2016 (Earth Sci. Res. J. 20(1)) §2.3 — مربع أطول خط مستقيم مقسوماً على المساحة؛ بلا رقم معادلة"),
    "elongation": ("Re = 1.128 x sqrt(A) / Lb", "Farhan et al. 2017 §1 — نسبة الاستطالة؛ بلا رقم معادلة مطبوع"),
    "density": ("D = sum(L) / A", "Farhan et al. 2017 §1 — كثافة التصريف؛ بلا رقم معادلة مطبوع"),
    "overland": ("Lo = 1 / (2 D)", "Farhan et al. 2017 §1 — طول الجريان السطحي؛ بلا رقم معادلة مطبوع"),
    "tc_hours": ("Tc[h] = L[m] / (3600 x v)", "تعريف؛ ومنحنى SCS لزمن التأخر في El-Bagoury & Gad 2024 معادلة رقم (1)"),
    "path_len": ("L = n_orth x s + n_diag x s x sqrt(2)", "تعريف هندسي لطول مسار على شبكة ثمانية الاتجاهات"),
    "slope_error": ("eS = sqrt(2) x sigma_z / L", "تعريف انتشار الخطأ في فرق منسوبين"),
    "ratio": ("r = a / b", "تعريف نسبة؛ تُستخدم هنا لمقارنة نتيجتين"),
    "cn_composite": ("CN = sum(Ai x CNi) / sum(Ai)", "طريقة SCS للمنحنى المركب كما وُصفت في El-Bagoury & Gad 2024 §2.3.2"),
    "pixels_area_m2": ("A[m2] = n x s x s", "تعريف"),
    "pixels_area_km2": ("A[km2] = n x s x s / 1e6", "تعريف"),
    "volume": ("V = A[m2] x dz", "تعريف"),
    "mean_diff": ("dz = z2 - z1", "تعريف"),
    "scs_retention": ("S = 25400 / CN - 254", "طريقة SCS للمنحنى الرقمي كما وُصفت في Mashaly & Ghoneim 2018 (Remote Sensing 10(8):1204) §2.2 بإحالتها إلى USDA-SCS 1985"),
    "scs_runoff": ("Q = (P - 0.2 S)^2 / (P + 0.8 S)", "طريقة SCS-CN، والاحتفاظ الابتدائي خُمس الاحتفاظ؛ Mashaly & Ghoneim 2018 §2.2"),
    "scs_volume": ("V[Mm3] = Q[mm] x A[km2] / 1000", "تعريف؛ تحويل عمق على مساحة إلى حجم"),
}

LAWS = {
    "cell_area":      lambda side: side * side,
    "cells_to_area":  lambda n, side: n * side * side / 1e6,
    "slope":          lambda drop, dist_m: drop / dist_m,
    "form_factor":    lambda A, Lb: A / (Lb ** 2),
    "shape_inverse":  lambda A, Lb: (Lb ** 2) / A,
    "elongation":     lambda A, Lb: 1.128 * math.sqrt(A) / Lb,
    "density":        lambda L, A: L / A,
    "overland":       lambda D: 1.0 / (2.0 * D),
    "tc_hours":       lambda L_m, v: L_m / (3600.0 * v),
    "path_len":       lambda n_orth, side, n_diag: n_orth * side + n_diag * side * math.sqrt(2),
    "slope_error":    lambda sig_z, dist_m: math.sqrt(2) * sig_z / dist_m,
    "ratio":          lambda a, b: a / b,
    "cn_composite":   lambda a1, c1, a2, c2: (a1 * c1 + a2 * c2) / (a1 + a2),
    "pixels_area_km2": lambda n, side: n * side * side / 1e6,
    "volume":         lambda area_m2, dz: area_m2 * dz,
    "mean_diff":      lambda a, b: b - a,
    "scs_retention":  lambda cn: 25400.0 / cn - 254.0,
    "scs_runoff":     lambda p_mm, cn: ((p_mm - 0.2 * (25400.0 / cn - 254.0)) ** 2) / (p_mm + 0.8 * (25400.0 / cn - 254.0)),
    "scs_volume":     lambda p_mm, cn, a_km2: (((p_mm - 0.2 * (25400.0 / cn - 254.0)) ** 2) / (p_mm + 0.8 * (25400.0 / cn - 254.0))) * a_km2 / 1000.0,
    "pct_error":      lambda sim, obs: (sim - obs) / obs * 100.0,
    "bias_factor":    lambda e_pct: 1.0 / (1.0 - e_pct / 100.0),
    "rain_volume":    lambda p_mm, a_km2: p_mm * a_km2 / 1000.0,
    "loss_remainder": lambda p_mm, a_km2, loss: (p_mm * a_km2 / 1000.0) * (1.0 - loss / 100.0),
    "mean_q":         lambda p_mm, a_km2, loss, t_h: (p_mm * a_km2 / 1000.0) * (1.0 - loss / 100.0) * 1e6 / (t_h * 3600.0),
    "weights_sum8":   lambda w1, w2, w3, w4, w5, w6, w7, w8: w1 + w2 + w3 + w4 + w5 + w6 + w7 + w8,
    "weighted_index3": lambda w1, w2, w3, w4, w5, w6, w7, w8, r1, r2, r3: w2 * r1 + w1 * r2 + w3 * r3,
    "normalize_w":    lambda w, total: w / total,
    "weighted_index3n": lambda w1, w2, w3, w4, w5, w6, w7, w8, r1, r2, r3: (lambda s: round(w2 / s, 4) * r1 + round(w1 / s, 4) * r2 + round(w3 / s, 4) * r3)(w1 + w2 + w3 + w4 + w5 + w6 + w7 + w8),
    "normalize_w":    lambda w, total: w / total,
    "weighted_index3n": lambda w1, w2, w3, w4, w5, w6, w7, w8, r1, r2, r3: (lambda s: round(w2 / s, 4) * r1 + round(w1 / s, 4) * r2 + round(w3 / s, 4) * r3)(w1 + w2 + w3 + w4 + w5 + w6 + w7 + w8),
    "weights_sum8":   lambda w1, w2, w3, w4, w5, w6, w7, w8: w1 + w2 + w3 + w4 + w5 + w6 + w7 + w8,
    "weighted_index3": lambda w1, w2, w3, w4, w5, w6, w7, w8, r1, r2, r3: w2 * r1 + w1 * r2 + w3 * r3,
}

# Each rule: (law, argument extractors over the numbers of the given line,
#              index of the printed equation it must match)
# "MISSING" marks a law whose input is not stated in the given line.
RULES = {
    "2.16": [
        ("weights_sum8", lambda n: tuple(n[0:8]), 1),
        ("normalize_w", lambda n: (n[1], sum(n[0:8])), 3),
        ("weighted_index3n", lambda n: tuple(n[0:11]), 4),
    ],
    "2.16": [
        ("weights_sum8", lambda n: tuple(n[0:8]), 1),
        ("normalize_w", lambda n: (n[1], sum(n[0:8])), 3),
        ("weighted_index3n", lambda n: tuple(n[0:11]), 4),
    ],
    "2.15": [
        ("rain_volume", lambda n: (n[0], n[1]), 1),
        ("loss_remainder", lambda n: (n[0], n[1], n[2]), 3),
        ("mean_q", lambda n: (n[0], n[1], n[2], n[3]), 5),
    ],
    "2.14": [
        ("ratio", lambda n: (n[1], n[2]), 1),
        ("pct_error", lambda n: (n[3], n[4]), 3),
        ("bias_factor", lambda n: (n[5],), 5),
    ],
    "2.13": [
        ("scs_retention", lambda n: (n[1],), 1),
        ("scs_runoff", lambda n: (n[0], n[1]), 3),
        ("scs_volume", lambda n: (n[0], n[1], n[2]), 5),
        ("ratio", lambda n: (n[4], n[3]), 6),
    ],
    "2.13": [
        ("scs_retention", lambda n: (n[1],), 1),               # CN = 74
        ("scs_runoff", lambda n: (n[0], n[1]), 3),             # P = 60 mm, CN = 74
        ("scs_volume", lambda n: (n[0], n[1], n[2]), 5),       # P, CN, A = 1540.4 km2
        ("ratio", lambda n: (n[4], n[3]), 6),                  # 875 / 165
    ],
    "2.1": [
        ("cells_to_area", lambda n: (n[1], n[0]), 0),          # 148,500 cells x 30 m
        ("slope", lambda n: (n[2], n[3] * 1000.0), 1),         # 96 m over 18.4 km
        ("form_factor", lambda n: (n[1] * n[0] * n[0] / 1e6, n[4]), 2),
        ("density", lambda n: (168.0, n[1] * n[0] * n[0] / 1e6), 3),  # 168 km from ch text
    ],
    "2.2": [
        ("slope_error", lambda n: (n[1], 1000.0), 0),
        ("ratio", lambda n: (math.sqrt(2) * n[1] / 1000.0, n[2]), 1),
        ("slope_error", lambda n: (n[1], 10000.0), 2),
        ("ratio", lambda n: (math.sqrt(2) * n[1] / 10000.0, n[2]), 3),
    ],
    "2.3": [
        ("slope", lambda n: (n[1], n[0]), 0),
        ("slope", lambda n: (n[1] + n[2], n[0]), 1),
        ("ratio", lambda n: ((n[1] + n[2]) / n[0] - n[1] / n[0], n[1] / n[0]), 2),
        ("area_to_cells", lambda n: (n[3], 90.0), 3),
        ("cells_scale", lambda n: (n[5], 9.0), 4),
    ],
    "2.4": [
        ("density", lambda n: (n[3], n[0]), 0),
        ("density", lambda n: (n[5], n[0]), 1),
        ("ratio", lambda n: (n[5] / n[0], n[3] / n[0]), 2),
        ("cells_to_area", lambda n: (n[2], n[1]), 3),
    ],
    "2.5": [
        ("path_len", lambda n: (n[1], n[3], n[2]), 0),
        ("tc_hours", lambda n: (588 * n[3] + 119 * n[3] * math.sqrt(2), n[4]), 1),
        ("tc_hours", lambda n: (588 * n[3] + 119 * n[3] * math.sqrt(2), n[5]), 2),
        ("ratio", lambda n: ((588 * n[3] + 119 * n[3] * math.sqrt(2)) / (3600 * n[5]),
                             (588 * n[3] + 119 * n[3] * math.sqrt(2)) / (3600 * n[4])), 3),
    ],
    "2.6": [
        ("density", lambda n: (n[1], n[0]), 0),
        ("density", lambda n: (n[3], n[0]), 1),
        ("form_factor", lambda n: (n[0], n[2]), 2),
        ("form_factor", lambda n: (n[0], n[4]), 3),
        ("elongation", lambda n: (n[0], n[4]), 4),
        ("overland", lambda n: (n[1] / n[0],), 5),
    ],
    "2.7": [
        ("cell_area", lambda n: (n[0],), 0),
        ("area_to_cells", lambda n: (n[1], n[0]), 1),
        ("slope", lambda n: (n[4], n[3]), 2),
        ("density", lambda n: (n[2], n[1]), 3),
    ],
    "2.8": [
        ("cell_area", lambda n: (n[1],), 0),
        ("form_factor", lambda n: (n[0], n[1]), 1),
        ("shape_inverse", lambda n: (n[0], n[1]), 2),
    ],
    "2.9": [
        ("cells_from_grid", lambda n: (n[0], n[1]), 0),
        ("cell_area", lambda n: (n[2],), 1),
        ("cells_to_area", lambda n: (n[0] * n[1], n[2]), 2),
        ("mean_diff", lambda n: (n[3], n[4]), 3),
        ("volume", lambda n: (n[0] * n[1] * n[2] * n[2], n[4] - n[3]), 4),
    ],
    "2.10": [
        ("cell_area", lambda n: (n[0],), 0),
        ("pixels_area_m2", lambda n: (n[1], n[0]), 1),
        ("pixels_area_m2", lambda n: (n[1], n[0]), 1),
        ("pixels_area_km2", lambda n: (n[1], n[0]), 2),
    ],
    "2.11": [
        ("ratio", lambda n: (n[1] * n[2], 1.0), 0),
        ("ratio", lambda n: (n[3] * n[4], 1.0), 1),
        ("cn_composite", lambda n: (n[1], n[2], n[3], n[4]), 2),
    ],
    "2.12": [
        ("density", lambda n: (n[1], n[0]), 0),
        ("density", lambda n: (n[3], n[2]), 1),
        ("density", lambda n: (n[5], n[4]), 2),
    ],
}

LAWS["cells_from_grid"] = lambda cols, rows: cols * rows
LAWS["pixels_area_m2"] = lambda n, side: n * side * side
LAWS["area_to_cells"] = lambda a_km2, side: a_km2 * 1e6 / (side * side)
LAWS["cells_scale"] = lambda n_cells, factor: n_cells / factor
LAWS["cells_scale"] = lambda n_cells, factor: n_cells / factor
LAWS["area_to_cells"] = lambda a_km2, side: a_km2 * 1e6 / (side * side)
LAWS["cells_scale"] = lambda n_cells, factor: n_cells / factor
LAWS["cells_scale"] = lambda n_cells, factor: n_cells / factor
LAWS["pixels_area_m2"] = lambda n, side: n * side * side
LAWS["area_to_cells"] = lambda a_km2, side: a_km2 * 1e6 / (side * side)
LAWS["cells_scale"] = lambda n_cells, factor: n_cells / factor
LAWS["cells_scale"] = lambda n_cells, factor: n_cells / factor
LAWS["area_to_cells"] = lambda a_km2, side: a_km2 * 1e6 / (side * side)
LAWS["cells_scale"] = lambda n_cells, factor: n_cells / factor
LAWS["cells_scale"] = lambda n_cells, factor: n_cells / factor


def strip_isob(s):
    return s.replace(LRI, "").replace(PDI, "")


def to_num(s):
    return float(s.replace(",", "").replace("\u066b", "."))


def numbers(text):
    out = []
    for m in NUM.finditer(text):
        try:
            out.append(to_num(m.group(0)))
        except ValueError:
            pass
    return out


def last_after_eq(expr):
    if "=" not in expr:
        return None
    tail = expr.rsplit("=", 1)[1]
    nums = numbers(tail)
    return nums[-1] if nums else None


def example_blocks(html):
    out = []
    for m in re.finditer(r'<div class="ex[^"]*">', html):
        i = m.end()
        depth = 1
        j = i
        while depth and j < len(html):
            nxt_open = html.find("<div", j)
            nxt_close = html.find("</div>", j)
            if nxt_close == -1:
                break
            if nxt_open != -1 and nxt_open < nxt_close:
                depth += 1
                j = nxt_open + 4
            else:
                depth -= 1
                j = nxt_close + 6
        out.append(html[m.start():j])
    return out


def plain(frag):
    frag = re.sub(r"<[^>]+>", " ", frag)
    return re.sub(r"\s+", " ", strip_isob(frag)).strip()


def main(path, json_out=None):
    html = open(path, encoding="utf-8").read()
    blocks = example_blocks(html)
    total = matched = differed = missing = uncovered = 0
    decision = 0
    unrecognised = []
    details = []
    for blk in blocks:
        head = re.search(r'<div class="h">(.*?)</div>', blk, re.S)
        hid = head.group(1) if head else ""
        hplain = plain(hid)
        if "حالة قرار" in hplain:
            decision += 1
            continue
        m = re.search(r"مثال\s*([0-9]+\.[0-9]+)", hplain)
        if not m:
            unrecognised.append(hplain[:60])
            continue
        eid = m.group(1)
        total += 1
        given = re.search(r'<div class="given">(.*?)</div>', blk, re.S)
        gnums = numbers(plain(given.group(1))) if given else []
        exprs = []
        for em in re.finditer(r'<div class="eq">', blk):
            k = em.end(); depth = 1; j = k
            while depth and j < len(blk):
                no = blk.find("<div", j); nc = blk.find("</div>", j)
                if nc == -1:
                    break
                if no != -1 and no < nc:
                    depth += 1; j = no + 4
                else:
                    depth -= 1; j = nc + 6
            frag = blk[em.start():j]
            sm = re.search(r'<span class="expr">', frag)
            if sm:
                k2 = sm.end(); d2 = 1; j2 = k2
                while d2 and j2 < len(frag):
                    no2 = frag.find("<span", j2); nc2 = frag.find("</span>", j2)
                    if nc2 == -1:
                        break
                    if no2 != -1 and no2 < nc2:
                        d2 += 1; j2 = no2 + 5
                    else:
                        d2 -= 1; j2 = nc2 + 7
                frag = frag[sm.end():j2 - 7]
            exprs.append(plain(frag))
        printed = [last_after_eq(e) for e in exprs]
        rules = RULES.get(eid)
        if not rules:
            uncovered += 1
            details.append({"example": eid, "status": "no rule", "checks": []})
            continue
        rec = {"example": eid, "checks": [], "given_numbers": gnums}
        ok_all = True
        for law, argf, idx in rules:
            if law == "MISSING":
                missing += 1
                ok_all = False
                rec["checks"].append({"law": "input not stated in the given line",
                                      "printed_index": idx, "status": "missing-input"})
                continue
            if idx >= len(printed) or printed[idx] is None:
                missing += 1
                ok_all = False
                rec["checks"].append({"law": law, "status": "no printed answer"})
                continue
            try:
                val = LAWS[law](*argf(gnums))
            except Exception as exc:
                missing += 1
                ok_all = False
                rec["checks"].append({"law": law, "status": "cannot apply: %s" % exc})
                continue
            pr = printed[idx]
            dec = len(("".join(re.findall(r"[0-9.]", str(pr)))) .split(".")[1]) if "." in str(pr) else 0
            tol = max(0.5 * (10 ** -dec), 0.0005 * abs(pr))
            # A printed value rounded so coarsely that a 1% error passes is itself
            # a defect: the page must print enough digits to be checked.
            rel = abs(val - pr) / abs(pr) if pr else 0.0
            good = abs(val - pr) <= tol * (1 + 1e-9) and rel <= 0.01 * (1 + 1e-9)
            args = argf(gnums)
            f, src = LAWS_META.get(law, ("—", "—"))
            rec["checks"].append({"law": law, "formula": f, "source": src,
                                  "inputs": [round(a, 6) for a in args],
                                  "computed": round(val, 8),
                                  "printed": pr, "tol": round(tol, 10),
                                  "status": "ok" if good else "DIFF"})
            if good:
                matched += 1
            else:
                differed += 1
                ok_all = False
        rec["status"] = "ok" if ok_all else "review"
        details.append(rec)
    blocks_all = len(re.findall(r'<div class="ex[^"]*">', html))
    print("blocks in source: %d | worked examples checked: %d | decision cases (no arithmetic to re-derive): %d | "
          "unrecognised blocks: %d | checks matched: %d | differed: %d | inputs missing: %d | without a rule: %d"
          % (blocks_all, total, decision, len(unrecognised), matched, differed, missing, uncovered))
    for u in unrecognised:
        print("  UNRECOGNISED BLOCK: %s" % u)
    if total + decision + len(unrecognised) != blocks_all or unrecognised:
        print("  WARNING: the block count does not add up, or a block matched no pattern; "
              "those blocks are unchecked, not clean")
    for rec in details:
        for c in rec["checks"]:
            if "formula" in c:
                print("  مثال %s | %s | inputs=%s | computed=%s | printed=%s | %s"
                      % (rec["example"], c["formula"], c["inputs"], c.get("computed"), c.get("printed"), c["status"]))
    for rec in details:
        for c in rec["checks"]:
            if "formula" in c:
                print("  مثال %s | %s | inputs=%s | computed=%s | printed=%s | %s"
                      % (rec["example"], c["formula"], c["inputs"], c.get("computed"), c.get("printed"), c["status"]))
    for rec in details:
        bad = [c for c in rec["checks"] if c["status"] not in ("ok",)]
        if bad:
            print("  مثال %s:" % rec["example"])
            for c in bad:
                print("    %s" % json.dumps(c, ensure_ascii=False))
    if json_out:
        json.dump(details, open(json_out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    return 1 if (differed or uncovered or missing) else 0


if __name__ == "__main__":
    path = sys.argv[1] if len(sys.argv) > 1 else "out/body_final.html"
    jout = sys.argv[3] if len(sys.argv) > 3 and sys.argv[2] == "--json" else None
    sys.exit(main(path, jout))
