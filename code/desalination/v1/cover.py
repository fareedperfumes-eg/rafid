# -*- coding: utf-8 -*-
"""Cover art (vector illustration of a modern SWRO plant at dawn) for Volume N."""
import random, math

def cover_svg(vol_ar, vol_num, title_ar, title_en, volume_label_en):
    W, H = 840, 1188
    random.seed(11)
    p = []
    p.append(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">')
    p.append('''<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071E33"/><stop offset=".45" stop-color="#14506F"/><stop offset=".75" stop-color="#4FA3B8"/><stop offset="1" stop-color="#F2D9A8"/></linearGradient>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2C7C93"/><stop offset=".5" stop-color="#0F4C69"/><stop offset="1" stop-color="#082D45"/></linearGradient>
<linearGradient id="bld" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EAF1F4"/><stop offset="1" stop-color="#B9C8D0"/></linearGradient>
<linearGradient id="bld2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C7D6DD"/><stop offset="1" stop-color="#8FA5B0"/></linearGradient>
<linearGradient id="tank" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9FB3BE"/><stop offset=".45" stop-color="#F4F8FA"/><stop offset="1" stop-color="#8CA2AE"/></linearGradient>
<linearGradient id="panel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06263D" stop-opacity=".92"/><stop offset="1" stop-color="#0B3C5D" stop-opacity=".96"/></linearGradient>
<radialGradient id="sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF3CF"/><stop offset=".4" stop-color="#FBD88E" stop-opacity=".75"/><stop offset="1" stop-color="#FBD88E" stop-opacity="0"/></radialGradient>
</defs>''')
    p.append(f'<rect width="{W}" height="{H}" fill="url(#sky)"/>')
    p.append('<circle cx="600" cy="640" r="230" fill="url(#sun)"/>')
    # stars / clouds
    for _ in range(40):
        p.append(f'<circle cx="{random.randint(0,W)}" cy="{random.randint(0,330)}" r="{random.random()*1.3+.3}" fill="#fff" opacity="{random.random()*.6+.2}"/>')
    for (cx, cy, w) in [(150, 480, 260), (640, 430, 300), (330, 560, 200)]:
        p.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{w}" ry="9" fill="#fff" opacity=".13"/>')
    hy = 700  # horizon
    p.append(f'<rect y="{hy}" width="{W}" height="{H-hy}" fill="url(#sea)"/>')
    # sun reflection
    for i in range(14):
        y = hy + 6 + i * 12
        w = 90 - i * 4 + random.randint(-8, 8)
        p.append(f'<rect x="{600-w/2}" y="{y}" width="{w}" height="3" rx="1.5" fill="#FBE3A9" opacity="{.55-i*.03}"/>')
    # waves
    for i in range(30):
        y = hy + 14 + i * 14
        for _ in range(6):
            x = random.randint(0, W)
            w = random.randint(30, 110)
            p.append(f'<rect x="{x}" y="{y}" width="{w}" height="1.6" rx=".8" fill="#fff" opacity="{random.random()*.12+.04}"/>')
    # far headland
    p.append(f'<path d="M0 {hy} L0 {hy-24} Q120 {hy-48} 260 {hy-18} T420 {hy} Z" fill="#1B4E66" opacity=".85"/>')
    # land platform
    gy = 800
    p.append(f'<path d="M0 {gy-30} L840 {gy-60} L840 {gy+16} L0 {gy+30} Z" fill="#5C6E78"/>')
    p.append(f'<path d="M0 {gy+30} L840 {gy+16} L840 {gy+30} L0 {gy+46} Z" fill="#3B4A53"/>')
    base_y = gy - 30
    # intake pier into sea
    p.append(f'<rect x="40" y="{base_y+36}" width="300" height="9" fill="#33434C"/>')
    for i in range(10):
        p.append(f'<rect x="{50+i*30}" y="{base_y+44}" width="5" height="40" fill="#26343C"/>')
    p.append(f'<rect x="240" y="{base_y+22}" width="64" height="24" rx="3" fill="#B03A2E"/><rect x="246" y="{base_y+28}" width="52" height="8" fill="#F4F4F4"/>')
    # tanks
    for (x, w, h) in [(30, 80, 78), (118, 80, 66)]:
        p.append(f'<rect x="{x}" y="{base_y-h}" width="{w}" height="{h}" fill="url(#tank)"/><ellipse cx="{x+w/2}" cy="{base_y-h}" rx="{w/2}" ry="9" fill="#EEF4F7"/>')
        p.append(f'<ellipse cx="{x+w/2}" cy="{base_y}" rx="{w/2}" ry="9" fill="#8CA2AE" opacity=".6"/>')
    # main buildings
    def building(x, y, w, h, fill="url(#bld)", windows=True, roof="#35505F", rows=2):
        p.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}"/>')
        p.append(f'<polygon points="{x-4},{y} {x+w+4},{y} {x+w},{y-14} {x},{y-14}" fill="{roof}"/>')
        if windows:
            for r in range(rows):
                for c in range(int(w / 26)):
                    on = random.random() > .35
                    p.append(f'<rect x="{x+10+c*26}" y="{y+14+r*28}" width="14" height="14" fill="{"#FFE7A3" if on else "#5E7A89"}" opacity="{.95 if on else .55}"/>')
    building(215, base_y - 118, 190, 118, rows=3)
    building(412, base_y - 150, 140, 150, "url(#bld2)", rows=4)
    building(560, base_y - 96, 200, 96, rows=2)
    # RO hall roof saw-tooth
    for i in range(7):
        x = 560 + i * 28
        p.append(f'<polygon points="{x},{base_y-96} {x+28},{base_y-96} {x+28},{base_y-128} {x},{base_y-110}" fill="#2F5F78"/>')
    # pipe rack
    p.append(f'<rect x="200" y="{base_y-14}" width="580" height="5" fill="#2F4F5F"/><rect x="200" y="{base_y-24}" width="580" height="4" fill="#E0A431"/>')
    for i in range(20):
        p.append(f'<rect x="{208+i*30}" y="{base_y-26}" width="4" height="26" fill="#243842"/>')
    # stacks / DAF circles
    for (x, r) in [(790, 16), (820, 12)]:
        p.append(f'<rect x="{x-r/2}" y="{base_y-100}" width="{r}" height="100" fill="url(#tank)"/>')
    p.append(f'<circle cx="188" cy="{base_y-8}" r="22" fill="#D7E2E8" stroke="#8CA2AE" stroke-width="2"/><circle cx="188" cy="{base_y-8}" r="12" fill="#4FA3B8"/>')
    # reflections in water
    p.append(f'<rect x="200" y="{base_y+46}" width="580" height="60" fill="#E7C98F" opacity=".12"/>')
    for i in range(10):
        p.append(f'<rect x="{230+i*55}" y="{base_y+52+random.randint(0,40)}" width="{random.randint(20,60)}" height="3" fill="#FFE7A3" opacity=".22"/>')
    # RO stripe at bottom with membrane pattern (subtle)
    p.append(f'<rect y="{H-210}" width="{W}" height="210" fill="url(#panel)"/>')
    p.append(f'<rect y="{H-214}" width="{W}" height="4" fill="#D9B26F"/>')
    # title block (top)
    p.append(f'<rect x="0" y="0" width="{W}" height="296" fill="url(#panel)" opacity=".92"/>')
    p.append(f'<rect x="0" y="296" width="{W}" height="4" fill="#D9B26F"/>')
    F = "font-family=\"'Noto Kufi Arabic','Noto Naskh Arabic','Noto Sans',sans-serif\""
    FE = "font-family=\"'Noto Sans','DejaVu Sans',sans-serif\""
    p.append(f'<text x="{W/2}" y="64" {F} font-size="23" font-weight="600" fill="#D9B26F" text-anchor="middle" direction="rtl">الموسوعة الهندسية الشاملة لتحلية مياه البحر ومحطات إنتاج مياه الشرب</text>')
    p.append(f'<text x="{W/2}" y="90" {FE} font-size="12.5" letter-spacing="2" fill="#B9D6E0" text-anchor="middle">DESALINATION ENGINEERING MASTER ENCYCLOPEDIA</text>')
    p.append(f'<line x1="250" y1="108" x2="590" y2="108" stroke="#D9B26F" stroke-width="1.5"/>')
    p.append(f'<text x="{W/2}" y="178" {F} font-size="66" font-weight="800" fill="#fff" text-anchor="middle" direction="rtl">{vol_ar}</text>')
    p.append(f'<text x="{W/2}" y="212" {FE} font-size="19" font-weight="700" letter-spacing="6" fill="#6CC3D5" text-anchor="middle">{volume_label_en}</text>')
    # volume number badge
    p.append(f'<circle cx="{W-110}" cy="150" r="0" fill="#D9B26F"/>')
    # bottom title
    lines = title_ar
    y = H - 150
    for i, ln in enumerate(lines):
        p.append(f'<text x="{W/2}" y="{y+i*40}" {F} font-size="28" font-weight="700" fill="#fff" text-anchor="middle" direction="rtl">{ln}</text>')
    p.append(f'<text x="{W/2}" y="{H-36}" {FE} font-size="13" letter-spacing=".5" fill="#B9D6E0" text-anchor="middle">{title_en}</text>')
    p.append('</svg>')
    return "".join(p)
