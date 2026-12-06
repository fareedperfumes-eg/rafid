# -*- coding: utf-8 -*-
import re
p = '/tmp/audit/rederive.py'
s = open(p, encoding='utf-8').read()

# IR 1-1: the total row of the table now reads 650 | لا ينطبق | 491.9
s = s.replace(r'"ETc": r"المجموع\s+[\d,.]+\s+—\s+([\d,.]+)"',
              r'"ETc": r"المجموع\s+[\d,.]+\s+\S+\s+([\d,.]+)"')
s = s.replace('"ETc": r"المجموع\\s+[\\d,.]+\\s+—\\s+([\\d,.]+)"',
              '"ETc": r"المجموع\\s+[\\d,.]+\\s+\\S+\\s+([\\d,.]+)"')

# DM 2-2: accept "معامل التصريف C = 2.0" as well as "معامل التصريف 2.0"
s = s.replace(r'C = grab(b, r"معامل التصريف\s*C?\s*=?\s*([\d,.]+)", "C")',
              r'C = grab(b, r"معامل التصريف[^\d\n]{0,14}([\d,.]+)", "C")')
s = s.replace('C = grab(b, r"معامل التصريف\\s*C?\\s*=?\\s*([\\d,.]+)", "C")',
              'C = grab(b, r"معامل التصريف[^\\d\\n]{0,14}([\\d,.]+)", "C")')

open(p, 'w', encoding='utf-8').write(s)
print('ETc patched:', 'S+\\\\s+([\\\\d,.]+)' in s or '\\S+\\s+([\\d,.]+)' in s)
print('C patched:', 'معامل التصريف[^' in s)

t = open('/tmp/audit/txt-dm/volume.txt', encoding='utf-8').read()
m = re.search(r"مثال محلول\s*2-2\s*:(.*?)(?=\nمثال محلول |\Z)", t, re.S)
print(repr(m.group(1)[:220]) if m else 'no block')
