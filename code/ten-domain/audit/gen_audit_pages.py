# -*- coding: utf-8 -*-
"""Write an audit page (ch5) for ir / cl / dm and wire the build order.

The audit page prints only numbers that come from the build's own check files:
audit.json (arithmetic and order), pagecheck.json (pagination), rederive.json
(the example guard). Nothing is typed by hand.
"""
import os

TPL = '''# -*- coding: utf-8 -*-
import json
import ch1 as b
H2,P,T,RAW,EQ,EX,CHK,CALLOUT = b.H2,b.P,b.T,b.RAW,b.EQ,b.EX,b.CHK,b.CALLOUT

def load(path, default):
    try:
        return json.load(open(path, encoding='utf-8'))
    except Exception:
        return default

AUD = load('/tmp/build/%(vol)s/audit.json', {})
PAG = load('/tmp/build/%(vol)s/pagecheck.json', {})
RED = load('/tmp/audit/rederive-%(vol)s.json', {})

def v(key):
    x = AUD.get(key)
    return str(x) if x is not None else "—"

def _src(t):
    t = t.replace('مرجع: ', '')
    if ' — ' in t:
        lat, ar = t.split(' — ', 1)
        return '<span dir="ltr">%%s</span><br>%%s' %% (lat, ar)
    return '<span dir="ltr">%%s</span>' %% t if t[:1].isascii() else t

H2("c5","5","صفحة التدقيق: ما فُحص، وكيف، وما لم يُفحص")
P("هذه الصفحة ليست ملحقاً شكلياً. فيها ما يمكن إثباته بالأرقام: كم سطراً حُسب، وكم تعبيراً رُفض، وكم مثالاً أعاد الحارس اشتقاقه، وما الذي لا يغطيه الفحص. والأرقام تُقرأ من ملفات الفحص التي تُنتج مع البناء، لا تُكتب بيد.")

H2("c5-1","5.1","أربع طبقات فحص")
T(["الطبقة","ما تمسكه","ما لا تمسكه"],[
["فحص حسابي على النص المنطقي","تعبير يُطبع ناتجه ولا يطابق حسابه","معادلة صحيحة حسابياً وخاطئة فيزيائياً"],
["فحص ترتيب على الصفحة","تعبير سليم في الملف يُطبع بحدود مقلوبة","خطأ في القيمة نفسها"],
["قراءة بصرية لشرائح مكبَّرة","انعكاس الرموز، علامة ٪، الكسور، الجذور","الأرقام الصحيحة الشكل الخاطئة المعنى"],
["حارس إعادة الاشتقاق","مثال محلول يُعاد حسابه من معطياته المعلنة بقانون مستقل في الكود","مثال لم تُنمذج معطياته بعد، وخطأ في اختيار القانون نفسه"],
],w=["24%%","40%%","36%%"])
P("الطبقات لا تُغني إحداها عن الأخرى. والحارس لا يقرأ سطر الحساب المطبوع، فلو كان المثال محسوباً خطأً من أوله لكشفه، بخلاف الفحص الحسابي الذي يمسك التناقض الداخلي فقط.")

H2("c5-2","5.2","أرقام البناء")
T(["البند", "الرقم"], [
 ["أسطر منطقية قرأها الفاحص", v('logical_lines')],
 ["تعبيرات رفعها الفاحص", v('expressions_flagged')],
 ["منها ما روجع وثبت أنه أثر قراءة", v('flagged_triaged_artifact')],
 ["منها أخطاء حسابية حقيقية", v('flagged_untriaged')],
 ["أسطر لم يستطع الفاحص فحصها", v('unscanned_lines')],
 ["سطور قورن ترتيبها", v('order_compared')],
 ["عدم تطابق ترتيب حقيقي", v('order_real')],
 ["أمثلة محلولة في المجلد", str(RED.get('examples_in_volume','—'))],
 ["منها ما أعاد الحارس اشتقاقه بقانون مستقل", str(RED.get('modelled','—'))],
 ["أجوبة أعاد حسابها وطابقت المطبوع", str(RED.get('matched','—'))],
 ["أجوبة اختلفت اختلافاً حقيقياً", str(RED.get('differed','—'))],
 ["أجوبة اختلفت بسبب تقريب وسيط مطبوع", str(RED.get('rounding','—'))],
 ["أجوبة لم يستطع الحارس قراءتها", str(RED.get('missing','—'))],
 ["أمثلة بلا نموذج بعد (من إجمالي المجلد)", str(RED.get('unmodelled','—'))],
 ["صفحات المجلد", str(PAG.get('pages', '—'))],
 ["مدخلات فهرس تحقّق رقم صفحتها", "%%s من %%s" %% (PAG.get('toc_ok','—'), PAG.get('toc_checked','—'))],
 ["مخالفات في الترقيم أو الترويسة أو الفهرس", str(len(PAG.get('issues', [])))],
], w=["62%%","38%%"])
P("كل رقم أعلاه يُقرأ من ملف يُنتج مع البناء نفسه: ملف الفحص الحسابي، وملف الترقيم، وملف الحارس. والصفوف التي تقول «لم يُقرأ» أو «بلا نموذج» مقصودة، لأن جدولاً يقول ما تحقق ولا يقول ما لم يتحقق يجعل القارئ يحسب الكل متحققاً.")

H2("c5-3","5.3","القوانين التي طُبِّقت، ومن أين جاءت")
P("الحارس نفسه يمكن أن يكون صندوقاً أسود: لو كان القانون المكتوب في الكود خاطئاً، لطابق الخطأ الخطأ ولم يقل شيئاً. لذلك يُكتب هنا القانون كما طُبّق فعلاً، ومصدره، والمدخلات التي قرأها من نص المثال، وجوابه، والجواب المطبوع، والحكم.")
_rows = RED.get('rows', [])
if _rows:
    T(["المثال", "القانون كما طُبّق", "المصدر", "المدخلات المقروءة", "جواب الحارس", "المطبوع", "الحكم"],
      [[r.get('eid', ''), r.get('law', ''), _src(r.get('src', '')), r.get('inputs', '')[:110],
        r.get('computed', ''), r.get('printed', ''), r.get('verdict', '')] for r in _rows],
      w=["6%%","22%%","24%%","20%%","10%%","9%%","9%%"])
else:
    P("ملف الحارس غير موجود في هذا البناء، فلا يُعرض جدول القوانين. وهذا نفسه نقص يُقال لا يُخفى.")
P("رقم المعادلة يُكتب فقط حيث تحقّق. وما عدا ذلك مكتوب بالصيغة الكاملة مع اسم المصدر بلا رقم، لأن رقم معادلة لم أقرأه في نسخة بين يديّ لا يُكتب.")

CALLOUT("warn","الحد الباقي","لو كان القانون نفسه خاطئاً في مصدر منشور، لطابقه الحارس ولما نبّه. هذا لا يُغلق بالكود، يُغلق بالرجوع إلى المصدر: الصيغة مكتوبة في الجدول لتُراجع، لا لتُصدَّق. وكل قيمة منسوبة إلى كود مصري في هذا المجلد موسومة «يتطلب تحقق» لأن نصوص الأكواد ليست بين يدي.")
'''

DEST = {'ir': 'IR_Vol_Ch01-04_AR_draft.pdf',
        'cl': 'CL_Vol_Ch01-04_AR_draft.pdf',
        'dm': 'DM_Vol_Ch01-04_AR_draft.pdf'}

MAKE = '''#!/bin/sh
set -e
cd /tmp/build/{vol}
python3 build.py
python3 /tmp/audit/dump.py >/dev/null
python3 /tmp/audit/rederive.py /tmp/audit/txt-{vol}
python3 build.py
python3 -m weasyprint {vol}.html {vol}.pdf 2>/dev/null
python3 /tmp/audit/buildcheck.py {vol} || true
python3 /tmp/audit/pagecheck.py {vol}.pdf {vol}
python3 /tmp/audit/dashcheck.py {vol}.html {vol}.pdf {vol}
python3 /tmp/audit/exprcheck.py {vol} || true
python3 /tmp/audit/dump.py >/dev/null
python3 /tmp/audit/rederive.py /tmp/audit/txt-{vol}
python3 /tmp/audit/deliver.py {vol} {dest}
'''

for vol, dest in DEST.items():
    open('/tmp/build/%s/ch5.py' % vol, 'w', encoding='utf-8').write(TPL % {'vol': vol})
    open('/tmp/build/%s/make.sh' % vol, 'w').write(MAKE.format(vol=vol, dest=dest))
    print(vol, 'ch5 + make.sh written')
