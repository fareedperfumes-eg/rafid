import re, subprocess, pymupdf, os
import vbuild

cases = [
 "ونسبة التصريف إلى الإجمالي 63/105 = 0.6 من الماء المخصص للري.",
 "ونسبة التصريف إلى الإجمالي 63 / 105 = 0.6 من الماء المخصص للري.",
 "ومعامل الترشيح I = 1.2×1000/(12×18) = 1,200/216 = 5.56 mm/s عند السطح.",
 "والمساحة 40 / 8 = 5 أمتار لكل جانب.",
]
def page(texts, fixed):
    body = "".join('<p style="font-family:\'Noto Sans Arabic\';font-size:11pt;direction:rtl">%s</p>' % t for t in texts)
    html = ('<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"></head><body>%s</body></html>' % body)
    if fixed:
        html = vbuild.fix_bidi(html)
    open('/tmp/probe.html', 'w', encoding='utf-8').write(html)
    subprocess.run(["google-chrome","--headless","--disable-gpu","--no-sandbox",
                    "--no-pdf-header-footer","--print-to-pdf-no-header",
                    "--print-to-pdf=/tmp/probe_%s.pdf" % ("fix" if fixed else "raw"),
                    "file:///tmp/probe.html"], check=True, capture_output=True)
    d = pymupdf.open("/tmp/probe_%s.pdf" % ("fix" if fixed else "raw"))
    return d[0].get_text()

for fixed in (False, True):
    t = page(cases, fixed)
    print("=== fixed" if fixed else "=== RAW")
    for line in t.split("\n"):
        if any(ch.isdigit() for ch in line):
            print("   ", line.strip())
