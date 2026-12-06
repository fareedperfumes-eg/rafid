# -*- coding: utf-8 -*-
"""Give chapters 2.3 and 2.4 their own opened papers."""

# ---- chapter 2.3: Lindsay 2016 on stream burning ----
p = 'ch03.py'
s = open(p, encoding='utf-8').read()
old = '''<p>• <b>قُرئ كاملاً:</b> Mashimbye, Z.E., De Clercq, W.P., Van Niekerk, A. (2019). Assessing the influence of DEM source on derived streamline and catchment boundary accuracy. <i>Water SA</i>, 45(4). — من نتائجه أن طريقة إعادة التقطيع تؤثر في دقة المجاري والحدود كما يؤثر مصدر النموذج، وهو الأساس الذي يقوم عليه تنبيه هذا الفصل إلى أن إعادة التقطيع لا تزيد الدقة.</p>
<p class="ent">http://www.scielo.org.za/scielo.php?pid=S1816-79502019000400015&amp;script=sci_arttext</p>'''
new = '''<p>• <b>قُرئت أقسامه الأساسية:</b> Lindsay, J.B. (2016). The practice of DEM stream burning revisited. <i>Earth Surface Processes and Landforms</i>, 41, 658–668. — يعرض مشكلات «حرق المجاري» (stream burning): تعديل مناسيب خلايا النموذج عند خطوط المجاري المرسومة، ثم تعبئة المنخفضات، كما في طريقة FillBurn. ويبيّن أن أثر الحرق يتوقف على تطابق مقياس خط المجاري مع حجم الخلية، وأن أخطاء الالتقاء والالتصاق في التقطيع تنتج سرقات مياه وهمية. ويقترح بديلاً يستخدم طول المجرى الأعلى التراكمي لتقليم الشبكة قبل الحرق. ونتيجته المقاسة: اتفاق حدود أربعة أحواض كبيرة مع الحدود الرسمية بمعامل كابا بين 0.921 و0.952 بعد المعالجة الجديدة، مقابل 0.490 إلى 0.953 للطريقة التقليدية، أي أن دقة الطريقة التقليدية تنهار كلما خشن حجم الخلية.</p>
<p class="ent">https://jblindsay.github.io/ghrg/pubs/2016_Lindsay_ESPL.pdf</p>
<p>• <b>نتيجة تُستخدم في هذا الفصل:</b> الورقة تنقل عن أعمال سابقة أن النموذج المحروق لا يصلح لقياس الميل والتقوس والأشكال المورفومترية، وأن الأصلح لذلك هو النموذج الأصلي. وهذا هو أساس قاعدتي في هذا الفصل: نسختان محفوظتان، ولا يُنشر ميل من نسخة معدّلة بلا تصريح.</p>'''
assert old in s
s = s.replace(old, new)
s = s.replace('''"Mashimbye, Z.E., De Clercq, W.P., Van Niekerk, A. (2019). Assessing the influence of DEM source on derived streamline and catchment boundary accuracy. <i>Water SA</i>, 45(4). — قُرئ كاملاً؛ استُخدم في أثر إعادة التقطيع على دقة المجاري والحدود.",''',
'''"Lindsay, J.B. (2016). The practice of DEM stream burning revisited. <i>Earth Surface Processes and Landforms</i>, 41, 658–668. DOI 10.1002/esp.3888. — قُرئت أقسامه الأساسية (الملخص والمقدمة وطرق الحرق والبديل المقترح والنتائج)؛ استُخدم في أثر الحرق والتعبئة على الميل، وفي قاعدة النسختين.",''')
s = s.replace('''src=[("Mashimbye et al. 2019, Water SA 45(4)", "بحث محكّم مفتوح", "قُرئ كاملاً", "أثر إعادة التقطيع على دقة المجاري والحدود"),''',
'''src=[("Lindsay 2016, ESPL 41:658-668", "بحث محكّم مفتوح", "قُرئت أقسامه الأساسية", "حرق المجاري والتعبئة وأثرها على الميل ودقة الحدود"),''')
open(p, 'w', encoding='utf-8').write(s)

# ---- chapter 2.4: Zhang et al. 2021 on the flow accumulation threshold ----
p = 'ch04.py'
s = open(p, encoding='utf-8').read()
old = '''<p>• <b>قُرئ كاملاً:</b> Mashimbye, Z.E., De Clercq, W.P., Van Niekerk, A. (2019). Assessing the influence of DEM source on derived streamline and catchment boundary accuracy. <i>Water SA</i>, 45(4). — قارن حدوداً ومجارياً مستخرجة من نماذج مختلفة مقابل مرجع عالي الدقة، وبيّن أن اختلاف المصدر وطريقة إعادة التقطيع يظهر في الحدود وفي المجاري معاً.</p>
<p class="ent">http://www.scielo.org.za/scielo.php?pid=S1816-79502019000400015&amp;script=sci_arttext</p>'''
new = '''<p>• <b>قُرئت مقدمته وملخصه كاملين:</b> Zhang, H., Loáiciga, H.A., Feng, L., He, J., Du, Q. (2021). Setting the Flow Accumulation Threshold Based on Environmental and Morphologic Features to Extract River Networks from DEMs. <i>ISPRS International Journal of Geo-Information</i>, 10(3), 186. — يصف عتبة التراكم بأنها معامل يحدده المستخدم ويؤثر مباشرة في بنية الشبكة المستخرجة وكثافتها، وأن العتبة الكبيرة تُسقط تفاصيل والزائدة الصغر تستخرج مجاري وهمية. ويذكر أن كثيراً من أدوات GIS تستخدم واحداً في المئة من أعلى قيمة تراكم كعتبة افتراضية. ثم يقترح طريقتين لتقدير العتبة: نموذج إحصائي بـ47 عاملاً تفسيرياً وتحليل مصفوفات غير سالبة، وطريقة هندسة كسرية للمقاييس الإقليمية، ويختبرهما في مقاطعتي هوبي وتشينغهاي في الصين.</p>
<p class="ent">https://www.mdpi.com/2220-9964/10/3/186</p>
<p>• <b>ما تدعمه الورقة في هذا الفصل:</b> أن العتبة قرار لا قيمة افتراضية تُترك للبرنامج، وأن الرقم المنشور يجب أن يحمل عتبته. أما أرقام المثال 2.4 فهي بيانات تجريبية، لا مأخوذة من الورقة.</p>'''
assert old in s
s = s.replace(old, new)
s = s.replace('''"Mashimbye, Z.E., De Clercq, W.P., Van Niekerk, A. (2019). Assessing the influence of DEM source on derived streamline and catchment boundary accuracy. <i>Water SA</i>, 45(4). — قُرئ كاملاً؛ أساس المقارنة بين حدود ومجارٍ مستخرجة من مصادر مختلفة.",''',
'''"Zhang, H., Loáiciga, H.A., Feng, L., He, J., Du, Q. (2021). Setting the Flow Accumulation Threshold Based on Environmental and Morphologic Features to Extract River Networks from DEMs. <i>ISPRS Int. J. Geo-Inf.</i>, 10(3), 186. DOI 10.3390/ijgi10030186. — قُرئت المقدمة والملخص كاملين؛ أساس القول إن العتبة معامل يحدده المستخدم ويغيّر بنية الشبكة وكثافتها.",''')
s = s.replace('''src=[("Mashimbye et al. 2019, Water SA 45(4)", "بحث محكّم مفتوح", "قُرئ كاملاً", "مقارنة الحدود والمجاري بين مصادر النماذج"),''',
'''src=[("Zhang et al. 2021, ISPRS IJGI 10(3):186", "بحث محكّم مفتوح", "قُرئت المقدمة والملخص كاملين", "عتبة التراكم كقرار يغيّر بنية الشبكة وكثافتها"),''')
open(p, 'w', encoding='utf-8').write(s)
print('patched ch03 and ch04')
