# -*- coding: utf-8 -*-
"""Plant two known cases in front of exprcheck and check it classifies them."""
import importlib.util
import re
import sys

spec = importlib.util.spec_from_file_location('ec', '/tmp/audit/exprcheck.py')
ec = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ec)

html = '''<html><body>
<p>سطر مكشوف: Qloss = Q1 − Q2 = 10 − 4 = 6 m³/s داخل نص عربي.</p>
<p>سطر معزول: <span dir="ltr">Qloss = Q1 − Q2 = 10 − 4 = 6 m³/s</span> داخل نص عربي.</p>
<table><tr><td dir="ltr">Qloss = Q1 − Q2 = 10 − 4 = 6 m³/s</td></tr></table>
<p>نثر عربي: جوفي + رطوبة تربة + بحيرات، وهذا ليس تعبيراً.</p>
</body></html>'''
open('/tmp/selftest.html', 'w', encoding='utf-8').write(html)
total, iso, exposed = ec.scan('/tmp/selftest.html')
print('total', total, 'isolated', iso, 'exposed', len(exposed))
ok = (total == 6 and iso == 4 and len(exposed) == 2)
print('selftest:', 'classifies exposed and isolated correctly' if ok else 'FAILED')
sys.exit(0 if ok else 1)
