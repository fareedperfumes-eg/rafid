# -*- coding: utf-8 -*-
"""Build an index: for each term, the pages it appears on, from the printed PDF."""
import json
import re
import subprocess
import sys

vol = sys.argv[1] if len(sys.argv) > 1 else 'g0'
pdf = '/tmp/build/%s/%s.pdf' % (vol, vol)
BIDI = dict.fromkeys(map(ord, '\u202a\u202b\u202c\u202d\u202e\u200e\u200f'), None)

TERMS = [
    'الوزن النوعي', 'اللزوجة', 'التوتر السطحي', 'الضغط الساكن', 'مركز الضغط',
    'الطفو', 'الاستقرار', 'معادلة الطاقة', 'معادلة الاستمرارية', 'خط الطاقة',
    'خط الضغط', 'الفاقد', 'معامل الاحتكاك', 'رقم رينولدز', 'التدفق الصفحي',
    'التدفق المضطرب', 'المقطع الهيدروليكي', 'نصف القطر الهيدروليكي', 'ماننج',
    'العمق الحرج', 'الطاقة النوعية', 'القفزة الهيدروليكية', 'معامل التصريف',
    'الهيدروغراف', 'زمن التركيز', 'رقم المنحنى', 'معامل الجريان', 'دارسي',
    'التوصيل الهيدروليكي', 'فترة الإرجاع', 'التوزيع الطبيعي', 'معامل التكرار',
    'نقل الرواسب', 'إجهاد القص', 'الانتفاخ', 'التربة الطينية', 'التحليل الحبيبي',
    'الجيوسينثيتيك', 'التبطين', 'الأس الهيدروجيني', 'الملوحة', 'الأكسجين المذاب',
    'عدم اليقين', 'الأرقام المعنوية', 'القيمة الحالية', 'سعر الخصم',
]

info = subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout
total = int(re.search(r'Pages:\s+(\d+)', info).group(1))
pages = []
for i in range(1, total + 1):
    t = subprocess.run(['pdftotext', '-f', str(i), '-l', str(i), pdf, '-'],
                       capture_output=True, text=True).stdout.translate(BIDI)
    pages.append(re.sub(r'\s+', ' ', t))

# a term listed in the contents or in the appendix is not an index reference
skip = set()
for i, p in enumerate(pages, 1):
    if 'المحتويات' in p[:200]:
        skip.add(i)
app = next((i for i, p in enumerate(pages, 1) if 'الملحق أ' in p and i not in skip), total + 1)
skip |= {i for i in range(app, total + 1)}

out = []
for term in TERMS:
    hits = [i for i, p in enumerate(pages, 1) if term in p and i not in skip]
    if hits:
        out.append({'term': term, 'pages': hits})

json.dump(out, open('/tmp/build/%s/index.json' % vol, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(vol, 'terms', len(TERMS), 'with hits', len(out), 'total page refs', sum(len(o['pages']) for o in out))
for o in out[:8]:
    print('  ', o['term'], o['pages'])
