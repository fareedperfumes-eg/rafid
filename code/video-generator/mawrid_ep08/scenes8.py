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
