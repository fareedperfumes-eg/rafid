# -*- coding: utf-8 -*-
import io

# 1) dir="ltr" على نطاق العزل نفسه، لا خاصية CSS وحدها
for tree in ('gw_vol1_bidi', 'gw_vol2_figs', 'gw_vol3'):
    p = f'{tree}/vbuild.py'
    s = io.open(p, encoding='utf-8').read()
    s = s.replace("'<span class=\"arith\">'", "'<span class=\"arith\" dir=\"ltr\">'")
    s = s.replace('"span class=\\"cnt\\""', '"span class=\\"cnt\\" dir=\\"ltr\\""')
    s = s.replace('.arith,.cnt{direction:ltr;unicode-bidi:bidi-override;',
                  '.arith,.cnt{unicode-bidi:isolate;')
    io.open(p, 'w', encoding='utf-8').write(s)
    print(tree, 'dir=ltr:', s.count('class="arith" dir="ltr"') + s.count('class=\\"cnt\\" dir=\\"ltr\\"'))

# 2) جدول التدقيق من البناء
V1_APPX = '''
<h1 class="chap"><span class="num">ملحق د</span><span class="mk">MKAPPDZ</span>تقرير التدقيق</h1>
<p>هذا الملحق يعرض ما فُحص في المجلد وما لم يُفحص. والأرقام فيه مولَّدة من النسخة النهائية نفسها وقت البناء، لا مقدَّرة.</p>
__AUDITH4__
<p><b>ما تم التحقق منه:</b> كل مبدأ فيزيائي وحسابي نُسب إلى مصدر قُرئ نصه أو إلى اشتقاق ظاهر، وكل رقم تدريبي وُسم افتراضيًّا في موضعه، وكل قاعدة تصميمية وُسمت «ممارسة مهنية».</p>
<p><b>ما لم يتم التحقق منه:</b> (1) أرقام الجهات المصرية تُذكر كنطاقات أو مع ملاحظة تحقق، ولا تُقدَّم كأرقام مؤكدة. (2) لم تُفتح مصادر تجارية مغلقة، فالمجلد لا يستند إليها. (3) القواعد التصميمية أعراف مهنية لا مواصفات ملزمة، وتُثبَّت في كل مشروع بقرار مكتوب.</p>
<p><b>الفجوة الأوضح:</b> بعض الفصول أقل من عدد الصفحات المخطط، وهي كاملة في تغطية مواضيعها وأقل عمقًا من غيرها؛ ويُوصى بتعميدها داخل أقسامها القائمة لا بإضافة فصول.</p>
"""
'''
p = 'gw_vol1_bidi/back.py'
s = io.open(p, encoding='utf-8').read()
if '__AUDITH4__' not in s:
    s = s.rstrip() + '\n\nBACK += ' + V1_APPX
    io.open(p, 'w', encoding='utf-8').write(s)
    print('v1 back.py: appendix د added')
p = 'gw_vol1_bidi/vbuild.py'
s = io.open(p, encoding='utf-8').read()
if 'APPD' not in s:
    s = s.replace('("APPC", "ملحق ج: المراجع المجمّعة")]',
                  '("APPC", "ملحق ج: المراجع المجمّعة"), ("APPD", "ملحق د: تقرير التدقيق")]')
    io.open(p, 'w', encoding='utf-8').write(s)
    print('v1 vbuild: APPD bookmark added')

# V2/V3: استبدال البندين المكتوبين بيد بالكتلة المولدة
import re
for tree in ('gw_vol2_figs', 'gw_vol3'):
    p = f'{tree}/back.py'
    s = io.open(p, encoding='utf-8').read()
    s2 = re.sub(r'<p><b>بند مستقل — مسح اتجاه الصيغ السطرية:</b>.*?</p>\n<p><b>بند مستقل — فحص حساب الأمثلة المحلولة:</b>.*?</p>\n',
                '__AUDITH4__\n', s, flags=re.S)
    if s2 == s:
        print(tree, 'back.py: no typed paragraphs found')
    else:
        io.open(p, 'w', encoding='utf-8').write(s2)
        print(tree, 'back.py: typed paragraphs -> __AUDITH4__')
