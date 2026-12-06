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
