# -*- coding: utf-8 -*-
from figkit import *
FIG={}

# ================= V4 figures =================
def f1_map():
    return wrap(
      '<div class="fcap-in">خريطة الفصل الأول: من جودة الخزان إلى قرار المعالجة</div>'
      + row([box('المياه الجوفية','Groundwater','fb fb-w'), arrow('l'), box('جودة الخزان','Aquifer Quality','fb fb-b')],gap='1mm',align='center')
      + band('المخاطر الصحية: زرنيخ، فلوريد، نيترات، ميكروبات')
      + band('المخاطر التشغيلية: حديد، منجنيز، أمونيا، كبريتيد، صلابة','fband fband-w')
      + row([box('قراءة التحليل','Water Analysis','fb fb-t'), arrow('l'), box('حماية البئر','Well Protection','fb fb-b'), arrow('l'), box('قرار المعالجة','Treatment Decision','fb fb-t')],gap='1mm',align='center')
      + note('الخريطة توضح تسلسل القراءة لا تفاصيل كل تقنية؛ التفاصيل في الفصول التالية.'))
FIG['f1_map']=f1_map

def f1_chain():
    return wrap(
      '<div class="fcap-in">سلسلة معالجة نموذجية لبئر مختزل</div>'
      + row([box('البئر','Well','fb fb-b'), arrow('l'), box('التهوية','Aeration','fb fb-t'), arrow('l'), box('الأكسدة','Oxidation','fb fb-t')],gap='1mm',align='center')
      + row([box('ترشيح','Filtration','fb fb-b'), arrow('l'), box('إزالة الأمونيا','Ammonia Removal','fb fb-b'), arrow('l'), box('تطهير','Disinfection','fb fb-t')],gap='1mm',align='center')
      + band('الحواجز: حماية المصدر ← أكسدة كافية ← ترشيح ← تطهير ومتبقٍ ← شبكة سليمة')
      + note('ترتيب الوحدات يختلف بحسب التحليل؛ فمرحلة إزالة الأمونيا قد تسبق الترشيح أو تُدمج فيه.'))
FIG['f1_chain']=f1_chain

# ================= V4 figures =================
def f1_map():
    return wrap(
      '<div class="fcap-in">خريطة الفصل الأول: من جودة الخزان إلى قرار المعالجة</div>'
      + row([box('المياه الجوفية','Groundwater','fb fb-w'), arrow('l'), box('جودة الخزان','Aquifer Quality','fb fb-b')],gap='1mm',align='center')
      + band('المخاطر الصحية: زرنيخ، فلوريد، نيترات، ميكروبات')
      + band('المخاطر التشغيلية: حديد، منجنيز، أمونيا، كبريتيد، صلابة','fband fband-w')
      + row([box('قراءة التحليل','Water Analysis','fb fb-t'), arrow('l'), box('حماية البئر','Well Protection','fb fb-b'), arrow('l'), box('قرار المعالجة','Treatment Decision','fb fb-t')],gap='1mm',align='center')
      + note('الخريطة توضح تسلسل القراءة لا تفاصيل كل تقنية؛ التفاصيل في الفصول التالية.'))
FIG['f1_map']=f1_map

def f1_chain():
    return wrap(
      '<div class="fcap-in">سلسلة معالجة نموذجية لبئر مختزل</div>'
      + row([box('البئر','Well','fb fb-b'), arrow('l'), box('التهوية','Aeration','fb fb-t'), arrow('l'), box('الأكسدة','Oxidation','fb fb-t')],gap='1mm',align='center')
      + row([box('ترشيح','Filtration','fb fb-b'), arrow('l'), box('إزالة الأمونيا','Ammonia Removal','fb fb-b'), arrow('l'), box('تطهير','Disinfection','fb fb-t')],gap='1mm',align='center')
      + band('الحواجز: حماية المصدر ← أكسدة كافية ← ترشيح ← تطهير ومتبقٍ ← شبكة سليمة')
      + note('ترتيب الوحدات يختلف بحسب التحليل؛ فمرحلة إزالة الأمونيا قد تسبق الترشيح أو تُدمج فيه.'))
FIG['f1_chain']=f1_chain

def f2_map():
    return wrap(
      '<div class="fcap-in">خريطة الفصل الثاني: وظائف التهوية وأشكالها</div>'
      + row([box('الوظائف','Functions','fb fb-w'), arrow('l'), box('انتقال الكتلة','Mass Transfer','fb fb-b'), arrow('l'), box('الأشكال','Configurations','fb fb-t')],gap='1mm',align='center')
      + band('رفع O2 | طرد CO2 | طرد H2S | طرد الميثان')
      + row([box('قوالب','Trays','fb fb-b'), box('رش','Spray','fb fb-b'), box('برج طرد','Packed Tower','fb fb-b')],gap='2mm',align='center')
      + band('الكفاءة تُقاس بنقل الأكسجين والكبريتيد لا بنسبة الهواء وحدها','fband fband-w')
      + note('اختيار الشكل يتبع المساحة والجوار والطاقة المتاحة، لا الكفاءة وحدها.'))
FIG['f2_map']=f2_map

def f3_map():
    return wrap(
      '<div class="fcap-in">خريطة الفصل الثالث: الحمل التأكسدي وقرار الوسيط</div>'
      + row([box('التحليل','Analysis','fb fb-w'), arrow('l'), box('الحمل التأكسدي','Oxidation Demand','fb fb-b'), arrow('l'), box('المؤكسد','Oxidant','fb fb-t')],gap='1mm',align='center')
      + band('الأمونيا أولاً ← الحديد ← المنجنيز ← المواد العضوية')
      + row([box('وسط محفز','Catalytic Media','fb fb-b'), arrow('l'), box('غسيل محسوب','Backwash','fb fb-b'), arrow('l'), box('قياس بعد المرشح','Post-filter Check','fb fb-t')],gap='1mm',align='center')
      + note('قرار الوسيط لا يُفصل عن قرار الغسيل وإدارة ماء الغسيل.'))
FIG['f3_map']=f3_map

def f4_map():
    return wrap(
      '<div class="fcap-in">خريطة الفصل الرابع: ثلاثة ملوثات، ثلاثة مسارات قرار</div>'
      + row([box('الزرنيخ','Arsenic','fb fb-w'), box('الفلوريد','Fluoride','fb fb-w'), box('النترات','Nitrate','fb fb-w')],gap='2mm',align='center')
      + band('الزرنيخ: الشكل الكيميائي أولاً ← أكسدة ← تخثير أو وسط امتزاز')
      + band('الفلوريد: الحموضة تحكم الامتزاز ← وسيط أو غشاء أو خلط')
      + band('النترات: لا يُحجز بل يُزال أو يُخفَّض ← تبادل أيوني أو غشاء أو خلط','fband fband-w')
      + row([box('مخلفات مركزة','Residuals','fb fb-b'), arrow('l'), box('اختبار وتشغيل','Testing','fb fb-b'), arrow('l'), box('قرار مكتوب','Decision','fb fb-t')],gap='1mm',align='center')
      + note('الثلاثة تُشترك في أن الكلفة الحقيقية تظهر في المخلفات والرصد لا في الوحدة نفسها.'))
FIG['f4_map']=f4_map

def f4_tech():
    rows=[('تخثير بأملاح الحديد ثم ترشيح','As(V)','حساسة للحموضة','حمأة تحتاج إدارة','رخيصة نسبياً للمحطات القائمة'),
          ('وسط امتزاز حبيبي (GFH/ألومينا)','As(V) وAs(III) جزئياً','حساسة جداً للحموضة','وسط يُستبدل أو يُنشَّط','بسيط التشغيل، يحتاج تجربة عمود'),
          ('تبادل أيوني','As(V)','متوسطة','محلول ملحي مركّز','مناسب للمياه العذبة القليلة الكبريتات'),
          ('أغشية NF/RO','الاثنان','منخفضة','ماء مركز يحتاج تصريفاً','يُستخدم حين تُطلب إزالة متعددة')]
    head='<div class="frow" style="gap:1mm"><div class="ft-h">التقنية</div><div class="ft-h">الفعالية</div><div class="ft-h">الحموضة</div><div class="ft-h">المخلفات</div><div class="ft-h">ملاحظة</div></div>'
    body=''
    for r in rows:
        body+='<div class="frow" style="gap:1mm">'+''.join(f'<div class="ft-c">{E(c)}</div>' for c in r)+'</div>'
    return wrap('<div class="fcap-in">مقارنة مسارات إزالة الزرنيخ: الفعالية وحدها لا تكفي للقرار</div>'+head+body
      + note('الجدول مقارنة مفاهيمية لا تصنيفاً نهائياً؛ الاختيار يتبع تجربة على الماء نفسه ومصير المخلفات.'))
FIG['f4_tech']=f4_tech

def f4_map():
    return wrap(
      '<div class="fcap-in">خريطة الفصل الرابع: ثلاثة ملوثات، ثلاثة مسارات قرار</div>'
      + row([box('الزرنيخ','Arsenic','fb fb-w'), box('الفلوريد','Fluoride','fb fb-w'), box('النترات','Nitrate','fb fb-w')],gap='2mm',align='center')
      + band('الزرنيخ: الشكل الكيميائي أولاً ← أكسدة ← تخثير أو وسط امتزاز')
      + band('الفلوريد: الحموضة تحكم الامتزاز ← وسيط أو غشاء أو خلط')
      + band('النترات: لا تُحجز بل تُزال أو تُخفَّض ← تبادل أيوني أو غشاء أو خلط','fband fband-w')
      + row([box('مخلفات مركزة','Residuals','fb fb-b'), arrow('l'), box('اختبار وتشغيل','Testing','fb fb-b'), arrow('l'), box('قرار مكتوب','Decision','fb fb-t')],gap='1mm',align='center')
      + note('الثلاثة تشترك في أن الكلفة الحقيقية تظهر في المخلفات والرصد لا في الوحدة نفسها.'))
FIG['f4_map']=f4_map

def f4_tech():
    rows=[('تخثير بأملاح الحديد ثم ترشيح','As(V)','حساسة للحموضة','حمأة تحتاج إدارة','رخيصة نسبياً للمحطات القائمة'),
          ('وسط امتزاز حبيبي','As(V) وجزئياً As(III)','حساسة جداً للحموضة','وسط يُستبدل أو يُنشَّط','بسيط التشغيل ويحتاج تجربة عمود'),
          ('تبادل أيوني','As(V)','متوسطة','محلول ملحي مركز','مناسب للمياه قليلة الكبريتات'),
          ('أغشية NF وRO','الاثنان','منخفضة','ماء مركز يحتاج تصريفاً','يُستخدم حين تُطلب إزالة متعددة')]
    head='<div class="frow" style="gap:1mm"><div class="ft-h">التقنية</div><div class="ft-h">الفعالية</div><div class="ft-h">الحموضة</div><div class="ft-h">المخلفات</div><div class="ft-h">ملاحظة</div></div>'
    body=''
    for r in rows:
        body+='<div class="frow" style="gap:1mm">'+''.join(f'<div class="ft-c">{E(c)}</div>' for c in r)+'</div>'
    return wrap('<div class="fcap-in">مقارنة مسارات إزالة الزرنيخ: الفعالية وحدها لا تكفي للقرار</div>'+head+body
      + note('الجدول مقارنة مفاهيمية لا تصنيفاً نهائياً؛ الاختيار يتبع تجربة على الماء نفسه ومصير المخلفات.'))
FIG['f4_tech']=f4_tech

def f5_map():
    return wrap(
      '<div class="fcap-in">خريطة الفصل الخامس: من نوع الصلابة إلى مسار الإزالة</div>'
      + row([box('تحليل الصلابة','Hardness Analysis','fb fb-w'), arrow('l'), box('كربوناتية؟','Carbonate?','fb fb-b'), arrow('l'), box('المسار','Pathway','fb fb-t')],gap='1mm',align='center')
      + band('كربوناتية ← جير أو حرارة أو راتنج')
      + band('غير كربوناتية ← صودا مع الجير أو راتنج أو غشاء')
      + band('الشبكة حساسة ← تليين جزئي وخلط مع إعادة كربنة','fband fband-w')
      + row([box('حمأة','Sludge','fb fb-b'), box('محلول ملحي','Brine','fb fb-b'), box('ماء مركز','Concentrate','fb fb-b')],gap='2mm',align='center')
      + note('كل مسار ينتج مخلفاً مختلفاً؛ والمخلف هو ما يحكم الجدوى في التشغيل.'))
FIG['f5_map']=f5_map

def f5_lime():
    return wrap(
      '<div class="fcap-in">تسلسل مراحل التليين بالجير وإعادة الكربنة</div>'
      + row([box('ماء خام','Raw Water','fb fb-w'), arrow('l'), box('جير أول','Primary Lime','fb fb-t'), arrow('l'), box('ترسيب الكالسيوم','Ca Removal','fb fb-b')],gap='1mm',align='center')
      + row([box('جير زائد للمغنيسيوم','Excess Lime','fb fb-t'), arrow('l'), box('إعادة كربنة','Recarbonation','fb fb-t'), arrow('l'), box('ترسيب وترشيح','Settle & Filter','fb fb-b')],gap='1mm',align='center')
      + band('الهدف: صلابة مستهدفة + قلوية غير عدوانية على الشبكة')
      + band('إغفال إعادة الكربنة يحوّل مشكلة الترسب إلى مشكلة تآكل','fband fband-w')
      + note('عدد المراحل وموضع إعادة الكربنة يختلفان بحسب الصلابة الكربوناتية والمغنيسيوم المطلوب إزالته.'))
FIG['f5_lime']=f5_lime

def f6_map():
    return wrap(
      '<div class="fcap-in">خريطة الفصل السادس: من الصنف إلى قرار المساحة والغسيل</div>'
      + row([box('MF','Microfiltration','fb fb-w'), arrow('l'), box('UF','Ultrafiltration','fb fb-b'), arrow('l'), box('NF','Nanofiltration','fb fb-b'), arrow('l'), box('RO','Reverse Osmosis','fb fb-t')],gap='1mm',align='center')
      + band('المسام يضيق ← الضغط يرتفع ← ما يُحجز يتغير')
      + band('التدفق J = Q/A | الضغط TMP | الاسترجاع r = Qp/Qf')
      + row([box('اتساخ','Fouling','fb fb-b'), arrow('l'), box('غسيل','Cleaning','fb fb-t'), arrow('l'), box('اختبار سلامة','Integrity Test','fb fb-t')],gap='1mm',align='center')
      + note('الغشاء حاجز معتمد فقط حين يمكن إثبات سلامته باختبار، لا بورقة بيانات.'))
FIG['f6_map']=f6_map

def f6_flow():
    return wrap(
      '<div class="fcap-in">مسارات الماء في وحدة غشائية: تغذية ومنتج وغسيل</div>'
      + row([box('تغذية','Feed','fb fb-w'), arrow('l'), box('ترشيح مبدئي','Pretreatment','fb fb-b'), arrow('l'), box('وحدة الأغشية','Membrane Unit','fb fb-t')],gap='1mm',align='center')
      + row([box('منتج','Permeate','fb fb-g'), box('غسيل عكسي','Backwash','fb fb-b'), box('ماء مركز أو مرتجع','Concentrate','fb fb-b')],gap='2mm',align='center',extra='margin-top:2mm')
      + band('التدفق والضغط والحرارة تُقرأ معاً؛ رقم واحد لا يصف حالة الغشاء')
      + band('الغسيل بجدول ثابت يستهلك الأغشية؛ والغسيل المبني على الاتساخ يحفظها','fband fband-w')
      + note('مسارات الغسيل والتصريف تختلف بين MF/UF وبين RO؛ الرسم توضيحي للمبدأ.'))
FIG['f6_flow']=f6_flow

def f7_map():
    return wrap(
      '<div class="fcap-in">خريطة الفصل السابع: الملوحة والاسترجاع ومصير المركز</div>'
      + row([box('ملوحة التغذية','Feed Salinity','fb fb-w'), arrow('l'), box('ضغط أسموزي','Osmotic Pressure','fb fb-b'), arrow('l'), box('استرجاع','Recovery','fb fb-t')],gap='1mm',align='center')
      + band('استرجاع أعلى ← مركز أعلى تركيزاً ← حدود ترسب أقرب')
      + band('مركز ← تصريف أو حقن أو تبخير أو إعادة استخدام')
      + band('منتج ← تثبيت قلوية وحموضة قبل الشبكة','fband fband-w')
      + note('مصير المركز قد يُسقط المشروع قبل أي حساب أغشية؛ ويُسأل عنه أولاً.'))
FIG['f7_map']=f7_map

def f7_balance():
    return wrap(
      '<div class="fcap-in">توازن الكتلة في وحدة RO: تغذية ومنتج ومركز</div>'
      + row([box('تغذية','Feed','fb fb-w'), arrow('l'), box('وحدة RO','RO Unit','fb fb-t')],gap='1mm',align='center')
      + row([box('منتج منخفض الملوحة','Permeate','fb fb-g'), box('مركز عالي الملوحة','Concentrate','fb fb-b')],gap='3mm',align='center',extra='margin-top:2mm')
      + band('C_c = (C_f - r x C_p) / (1 - r)')
      + band('الاسترجاع يرفع تركيز المركز؛ وحدود الترسب هي السقف العملي','fband fband-w')
      + note('المعادلة تفترض ثبات نسبة الرفض؛ والتصميم يستخدم القيمة المحافظة.'))
FIG['f7_balance']=f7_balance

def f8_map():
    return wrap(
      '<div class="fcap-in">خريطة الفصل الثامن: من المؤشر إلى مسار التثبيت</div>'
      + row([box('ماء الغشاء','Membrane Permeate','fb fb-w'), arrow('l'), box('مؤشر التشبع','LSI','fb fb-b'), arrow('l'), box('مسار التثبيت','Stabilization','fb fb-t')],gap='1mm',align='center')
      + band('سالب ← ماء عدواني ← تثبيت لازم | قريب من الصفر ← متوازن')
      + row([box('كربونات وثاني أكسيد كربون','Limestone + CO2','fb fb-b'), box('ماء جيري','Lime Water','fb fb-b'), box('خلط','Blending','fb fb-b'), box('أملاح جاهزة','Minerals','fb fb-b')],gap='2mm',align='center')
      + band('الرصد عند المستهلك لا عند المخرج فقط','fband fband-w')
      + note('المسار يتبع توفر المواد والمساحة ودقة التحكم، لا الكلفة الإنشائية وحدها.'))
FIG['f8_map']=f8_map

def f8_train():
    return wrap(
      '<div class="fcap-in">قطار التثبيت: من الغشاء إلى الشبكة</div>'
      + row([box('منتج RO','RO Permeate','fb fb-w'), arrow('l'), box('حقن ثاني أكسيد كربون','CO2','fb fb-t'), arrow('l'), box('فراش كربوناتي','Limestone Bed','fb fb-b')],gap='1mm',align='center')
      + row([box('ضبط حموضة','pH Trim','fb fb-t'), arrow('l'), box('تطهير ومتبقٍ','Disinfection','fb fb-t'), arrow('l'), box('شبكة','Network','fb fb-b')],gap='1mm',align='center')
      + band('الهدف: قلوية كافية + مؤشر تشبع قريب من الصفر + متبقٍ مطهر')
      + band('إغفال نقطة خلط جيدة يحوّل الحساب الدقيق إلى ترسب موضعي','fband fband-w')
      + note('ترتيب الوحدات يختلف بحسب مسار التثبيت المختار؛ الرسم توضيحي للمبدأ.'))
FIG['f8_train']=f8_train

# ---------- 9-1 package units mind map ----------
def f9_map():
    from figkit import mindmap
    return mindmap('الوحدات المدمجة والحزمية',[
      ('أنواع الوحدات',['مرشح ضغطي للحديد والمنجنيز','أغشية دقيقة وفائقة','تناضح عكسي','تخثير وترسيب مدمج','امتزاز على وسط']),
      ('حدود المحطة الصغيرة',['كهرباء متقطعة','مهارة المشغّل','قطع غيار بعيدة','رصد محدود']),
      ('الحساب',['مساحة من سرعة سطحية','عدد وحدات واحتياط','طاقة نوعية','هامش 80% من المعلن']),
      ('ملف التسليم',['أساس تصميم بتحليل ماء','مخططات مرقمة','دليل عربي','اختبار قبول','قطع غيار سنتين']),
      ('التشغيل',['تناوب الاحتياط','غسيل مبرمج','تشغيل يدوي عند العطل','سجل أعطال']),
      ('القرار',['مدمجة أم تقليدية','نوع المؤكسد','مقارنة دورة الحياة']),
    ],3)
FIG['f9_map']=f9_map
# ---------- 9-2 package skid train ----------
def f9_skid():
    return wrap(
      '<div class="fcap-in">قطار وحدة مدمجة للحديد والمنجنيز: من البئر إلى الشبكة</div>'
      + row([box('بئر','Well','fb fb-b'), arrow('l'), box('مضخة تغذية','Feed Pump','fb fb-b'), arrow('l'), box('حقن مؤكسد','Oxidant Dosing','fb fb-t')],gap='1mm',align='center')
      + row([box('مرشح ضغطي','Pressure Filter','fb fb-t'), arrow('l'), box('خزان أرضي','Ground Storage','fb fb-b'), arrow('l'), box('تطهير','Disinfection','fb fb-t')],gap='1mm',align='center')
      + band('الاحتياط: وحدتان تعملان بالتناوب + مولد احتياطي + خزان يكفي ساعتي ذروة')
      + band('ماء الغسيل يحتاج خزاناً وتصريفاً مرخصاً، وإغفاله أول ما يوقف محطة قرية','fband fband-w')
      + note('ترتيب الوحدات يختلف بحسب الملوث (أمونيا، زرنيخ، عكارة)؛ الرسم توضيحي للمبدأ.'))
FIG['f9_skid']=f9_skid

# ---------- 10-1 advanced oxidation mind map ----------
def f10_map():
    from figkit import mindmap
    return mindmap('عمليات الأكسدة المتقدمة وخياراتها',[
      ('المشكلة',['ملوث بتركيز منخفض','طعم ورائحة','مركبات مقاومة','ضرر محسوس لا حد صحي فقط']),
      ('المبدأ',['شق الهيدروكسيل','لا انتقاء للملوث','تحويل لا إزالة كتلة','القلوية تستهلك الشق']),
      ('العمليات',['أوزون مع فوق أكسيد','أشعة مع فوق أكسيد','أوزون وحده','كربون منشط','أكسدة كهروكيميائية']),
      ('الحساب',['جرعة من انتقال فعلي','نسبة فوق أكسيد إلى أوزون','زمن تلامس فعلي','طاقة لكل رتبة']),
      ('الحدود',['نفاذية ضوئية','عكارة وحديد','بروميد ونترات','مناولة كيماويات']),
      ('القرار',['هدف مكتوب','بديل أبسط','منتجات ثانوية','كلفة تشغيل سنوية']),
    ],3)
FIG['f10_map']=f10_map
# ---------- 10-2 radical competition ----------
def f10_radical():
    return wrap(
      '<div class="fcap-in">مصير الشق في الماء: من يستهلكه أولاً يحدد الإزالة</div>'
      + row([box('توليد الشق','OH Radical','fb fb-t'), arrow('l'), box('وسط التنافس','Competition','fb')],gap='1mm',align='center')
      + row([box('الملوث الهدف','Target','fb fb-w'), arrow('r'), box('قلوية وكربونات','Scavengers','fb fb-g'), arrow('r'), box('مادة عضوية طبيعية','NOM','fb fb-g')],gap='1mm',align='center')
      + band('ما يصل إلى الملوث = الشق المتولد ناقص ما تستهلكه القلوية والمادة العضوية')
      + band('قلوية عالية أو عكارة تعني جرعة أعلى بلا إزالة أعلى: كلفة تُدفع بلا مقابل','fband fband-w')
      + note('الرسم يوضح المبدأ لا نسبة رقمية؛ توزيع الشق بين الملوث والمستهلكات يُقاس تجريبياً على الماء نفسه.'))
FIG['f10_radical']=f10_radical

# ---------- 10-1 advanced oxidation mind map ----------
def f10_map():
    from figkit import mindmap
    return mindmap('عمليات الأكسدة المتقدمة وخياراتها',[
      ('المشكلة',['ملوث بتركيز منخفض','طعم ورائحة','مركبات مقاومة','ضرر محسوس لا حد صحي فقط']),
      ('المبدأ',['شق الهيدروكسيل','لا انتقاء للملوث','تحويل لا إزالة كتلة','القلوية تستهلك الشق']),
      ('العمليات',['أوزون مع فوق أكسيد','أشعة مع فوق أكسيد','أوزون وحده','كربون منشط','أكسدة كهروكيميائية']),
      ('الحساب',['جرعة من انتقال فعلي','نسبة فوق أكسيد إلى أوزون','زمن تلامس فعلي','طاقة لكل رتبة']),
      ('الحدود',['نفاذية ضوئية','عكارة وحديد','بروميد ونترات','مناولة كيماويات']),
      ('القرار',['هدف مكتوب','بديل أبسط','منتجات ثانوية','كلفة تشغيل سنوية']),
    ],3)
FIG['f10_map']=f10_map
# ---------- 10-2 radical competition ----------
def f10_radical():
    return wrap(
      '<div class="fcap-in">مصير الشق في الماء: من يستهلكه أولاً يحدد الإزالة</div>'
      + row([box('توليد الشق','OH Radical','fb fb-t'), arrow('l'), box('وسط التنافس','Competition','fb')],gap='1mm',align='center')
      + row([box('الملوث الهدف','Target','fb fb-w'), arrow('r'), box('قلوية وكربونات','Scavengers','fb fb-g'), arrow('r'), box('مادة عضوية طبيعية','NOM','fb fb-g')],gap='1mm',align='center')
      + band('ما يصل إلى الملوث = الشق المتولد ناقص ما تستهلكه القلوية والمادة العضوية')
      + band('قلوية عالية أو عكارة تعني جرعة أعلى بلا إزالة أعلى: كلفة تُدفع بلا مقابل','fband fband-w')
      + note('الرسم يوضح المبدأ لا نسبة رقمية؛ توزيع الشق بين الملوث والمستهلكات يُقاس تجريبياً على الماء نفسه.'))
FIG['f10_radical']=f10_radical
# ---------- 11-1 mass balance ----------
def f11_balance():
    rows=[('حديد في الماء الخام','Iron in raw water',16.0,'#0f5d6e','16.0 kg/d'),
          ('هيدروكسيد الحديد بعد الأكسدة','Ferric hydroxide',30.6,'#0f5d6e','30.6 kg/d'),
          ('منجنيز في الماء الخام','Manganese in raw water',3.0,'#b45309','3.0 kg/d'),
          ('ثاني أكسيد المنجنيز بعد الأكسدة','Manganese dioxide',4.7,'#b45309','4.7 kg/d')]
    out=[]
    for ar,en,v,c,tag in rows:
        w=v/30.6*100
        out.append(f'<div class="hbar-row"><div class="hbar-lab">{E(ar)}</div><div class="hbar-track"><div class="hbar" style="width:{w:.0f}%;background:{c}"></div></div><div class="hbar-tag">{E(tag)}</div></div>')
    return wrap('<div class="fcap-in">الميزان الكتلي اليومي: كتلة المعدن وكتلة المركب الناتج عنه</div>'+''.join(out)
      + band('مجموع المواد الصلبة الجافة 35.3 كجم/يوم، منها 87% من الحديد وحده')
      + band('الحمأة عند 3% بعد التكثيف = 1.2 م³/يوم، أي نزح أسبوعي لا يومي','fband fband-w')
      + note('المعاملان 1.91 للهيدروكسيد و1.58 للأكسيد من نسبة الكتل الجزيئية؛ والأرقام افتراضية.'))
FIG['f11_balance']=f11_balance
# ---------- 11-2 plant train ----------
def f11_train():
    return wrap(
      '<div class="fcap-in">قطار المحطة: من البئر إلى الخزان، مع مساري الغسيل والحمأة</div>'
      + row([box('آبار','Wells','fb fb-b'), arrow('l'), box('مضخات خام','Feed Pumps','fb fb-b'), arrow('l'), box('تهوية متتالية','Cascade Aeration','fb fb-t'), arrow('l'), box('خزان تلامس 90 م³','Contact Tank','fb fb-t')],gap='.6mm',align='center')
      + row([box('مرشحات 4 × 8.5 م²','4 Filters','fb fb-t'), arrow('l'), box('خزان نظيف 500 م³','Clear Well','fb fb-b'), arrow('l'), box('كلور','Chlorination','fb fb-t'), arrow('l'), box('شبكة','Network','fb fb-b')],gap='.6mm',align='center')
      + band('مسارات جانبية: ماء الغسيل يُعاد إلى رأس المحطة، والحمأة إلى التكثيف ثم التجفيف')
      + band('البرمنجنات تُحقن قبل المرشحات وتعمل عند الذروة فقط، وتُقاس بالمتبقي واللون','fband fband-w')
      + note('الرسم توضيحي للمبدأ والترتيب؛ ولا يُغني عن مخطط P&ID تفصيلي بأرقام الوسم.'))
FIG['f11_train']=f11_train
# ---------- 12-1 RO mind map ----------
def f12_ro_map():
    from figkit import mindmap
    return mindmap('محطة تناضح عكسي: من التحليل إلى الراشح',[
      ('التحليل',['اتزان أيوني','سيليكا وصلابة','مؤشر طمي']),
      ('الاسترجاع',['ميزان ماء','تركيز الراشح','حد السيليكا']),
      ('الضغط',['أسموزي متوسط','فقد المسار','ضغط صافي']),
      ('الأغشية',['تدفق لكل عنصر','صفّان','استرجاع طاقة']),
      ('المعالجة المسبقة',['خرطوشي 5 ميكرون','مضاد ترسبات','إزالة حديد']),
      ('الراشح',['مصرف أو بئر','ترخيص','أثر ملحي']),
    ],3)
FIG['f12_ro_map']=f12_ro_map
# ---------- 12-2 RO train ----------
def f12_train():
    return wrap(
      '<div class="fcap-in">قطار محطة التناضح العكسي: تغذية، معالجة مسبقة، صفّان، وراشح</div>'
      + row([box('بئر','Well','fb fb-b'), arrow('l'), box('خرطوشي 5 ميكرون','Cartridge','fb fb-t'), arrow('l'), box('مضاد ترسبات','Antiscalant','fb fb-t'), arrow('l'), box('مضخة ضغط عالٍ','HP Pump','fb fb-b')],gap='.6mm',align='center')
      + row([box('صف أول 14 وعاء','Stage 1','fb fb-t'), arrow('l'), box('صف ثانٍ 7 أوعية','Stage 2','fb fb-t'), arrow('l'), box('استرجاع طاقة','ERD','fb fb-g'), arrow('l'), box('خزان منتج 500 م³','Product','fb fb-b')],gap='.6mm',align='center')
      + band('الراشح 667 م³/يوم بتركيز يقارب 10,400 ملجم/لتر: مخرجه قرار ترخيصي لا بند لاحق')
      + band('قياس فرق الضغط على كل وعاء هو أداة التشخيص الأولى قبل أي غسيل كيميائي','fband fband-w')
      + note('الرسم توضيحي للمبدأ؛ ولا يُغني عن مخطط P&ID تفصيلي بأرقام الوسم.'))
FIG['f12_train']=f12_train
# ---------- 13-1 fault tree ----------
def f13_faults():
    return wrap(
      '<div class="fcap-in">شجرة تشخيص: ضغط يرتفع — أي مسار نتخذ؟</div>'
      + row([box('فرق الضغط يرتفع','DP up','fb fb-t'), arrow('l'), box('اقرأ نفاذية الملح','Check salt passage','fb')],gap='1mm',align='center')
      + row([box('ثابتة ← انسداد','Constant → fouling','fb fb-g'), arrow('l'), box('افحص الخرطوشي والنمو الحيوي','Check cartridge','fb fb-g')],gap='1mm',align='center')
      + row([box('مرتفعة ← ترسب أو تلف','Rising → scaling','fb fb-w'), arrow('l'), box('حلّل الرواسب واختبر السلامة','Analyse & test','fb fb-w')],gap='1mm',align='center')
      + band('الغسيل قبل التشخيص يستهلك عمر الغشاء ويخفي السبب')
      + note('الشجرة ترتيب قرار لا تشخيص آلي؛ والقراءة تُعاير على تصرف وحرارة مرجعيين.'))
FIG['f13_faults']=f13_faults
# ---------- 13-2 well decline ----------
def f13_well():
    return wrap(
      '<div class="fcap-in">تدهور البئر: من قياس السعة النوعية إلى القرار</div>'
      + row([box('قياس التصرف والهبوط','Q and drawdown','fb fb-b'), arrow('l'), box('سعة نوعية','Specific capacity','fb fb-t'), arrow('l'), box('مقارنة بالمرجع','Compare','fb')],gap='1mm',align='center')
      + row([box('هبوط أقل من 20% ← رصد','<20% → monitor','fb fb-g'), arrow('l'), box('هبوط أكثر ← كاميرا وضخ رملي','>20% → inspect','fb fb-w'), arrow('l'), box('تأهيل أو استبدال','Rehab or replace','fb fb-w')],gap='1mm',align='center')
      + band('الضخ الرملي ليس مشكلة تشغيل: هو دليل تلف مصفاة أو تغليف')
      + note('القياس عند تصرف ثابت وبعد استقرار الهبوط، وفي الموسم نفسه للمقارنة.'))
FIG['f13_well']=f13_well
# ---------- 14-1 state of knowledge ----------
def f14_map():
    from figkit import mindmap
    return mindmap('حالة المعرفة في معالجة مياه الشرب',[
      ('ما استقر',['حواجز متعددة','عكارة وترشيح','مضروب تركيز','سلامة أغشية']),
      ('ما اختلف',['قيمة المنجنيز','أكسدة متقدمة','ترشيح حيوي','رصاص الشبكة']),
      ('ما ينقص',['حدود مصرية','بيانات محلية','مصطلح عربي','حمأة وراشح']),
      ('الدلالات',['اكتب الظرف','اكتب السبب','اكتب ما يحتاج تحققاً']),
      ('القراءة',['وصف','معادلة','حالة']),
      ('التوثيق',['مصدر مفتوح','حالة التحقق','تاريخ المراجعة']),
    ],3)
FIG['f14_map']=f14_map
# ---------- 14-2 reading path ----------
def f14_path():
    return wrap(
      '<div class="fcap-in">مسار القراءة: ثلاث مراحل، وسؤال واحد لكل مرحلة</div>'
      + row([box('1) ماذا يحدث','What happens','fb fb-b'), arrow('l'), box('2) لماذا يحدث','Why','fb fb-t'), arrow('l'), box('3) متى أفشل','When do I fail','fb fb-w')],gap='1mm',align='center')
      + band('المرحلة الأولى: صف المحطة من مخططها. الثانية: أعد حساب مثال من مدخلاته. الثالثة: اكتب قراراً كان يجب أن يُتخذ قبل العطل')
      + note('الانتقال بلا إجابة سؤال المرحلة يعطي حفظاً لا معرفة.'))
FIG['f14_path']=f14_path
