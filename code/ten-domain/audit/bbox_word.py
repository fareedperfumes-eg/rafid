import re
import subprocess

xml = subprocess.run(['pdftotext', '-bbox', '-f', '75', '-l', '75',
                      '/tmp/build/g0/g0.pdf', '-'], capture_output=True, text=True).stdout
for m in re.finditer(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</word>', xml):
    x0, y0, x1, y1, w = m.groups()
    if w.strip() in ('1.79', 'm', '5.0', '0.69'):
        print(w.strip(), 'x', x0, x1, 'y', y0, y1)
