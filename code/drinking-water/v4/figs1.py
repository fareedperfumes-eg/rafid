# -*- coding: utf-8 -*-
from figkit import *
FIG={}
# ---------- 1-1 source to tap chain ----------
def f1_chain():
    labels=[('المستهلك','Consumer','w'),('الشبكة','Network','b'),('الضخ','Pumping','b'),('الخزان','Clearwell','b'),
            ('المعالجة','Treatment','t'),('المأخذ','Intake','b'),('المصدر','Source','b')]
    items=[]
    for i,(ar,en,cl) in enumerate(labels):
        items.append(box(ar,en,'fb fb-'+cl))
        if i<len(labels)-1: items.append(arrow('l'))
    return wrap(
      f'<div class="fcap-in">سلسلة الإمداد من المصدر إلى الصنبور (Source-to-Tap Chain)</div>'
      + row(items,gap='1mm',align='center')
      + band('الحواجز المتعددة: حماية المصدر ← التخثير والترسيب ← الترشيح ← التطهير والمتبقي ← سلامة الشبكة ← ممارسات المستهلك')
      + band('يمكن أن يسقط حاجز واحد دون أن يعلم أحد، لذلك: رصد مستمر، وحواجز مستقلة، وخطة طوارئ مكتوبة','fband fband-w')
      + note('ترتيب الحلقات وعددها يختلف بحسب المصدر (سطحى، جوفي، محلى)؛ الرسم توضيحي.'))
FIG['f1_chain']=f1_chain
# ---------- 1-2 hazard ranking ----------
def f1_hazard():
    bars=[('الممرضات المعوية (بكتيريا، فيروسات، طفيليات)',92,'#be123c','حاد وسريع'),
          ('النترات والزرنيخ والفلوريد (طبيعية أو زراعية)',62,'#b45309','مزمن'),
          ('المركبات الثانوية للتطهير',48,'#b45309','مزمن'),
          ('الرصاص من الشبكة',40,'#b45309','مزمن'),
          ('الطعم والرائحة والعكارة',25,'#0f5d6e','ثقة وشكاوى')]
    out=[]
    for ar,v,c,kind in bars:
        out.append(f'<div class="hbar-row"><div class="hbar-lab">{E(ar)}</div><div class="hbar-track"><div class="hbar" style="width:{v}%;background:{c}"></div></div><div class="hbar-tag">{E(kind)}</div></div>')
    return wrap('<div class="fcap-in">ترتيب المخاطر في مياه الشرب: ما يقتل بسرعة أولاً</div>'+''.join(out)
      + note('الطول نسبي توضيحي لترتيب الأولوية في السياقات المعتادة، وليس مقياساً كمياً لاحتمال الضرر؛ الترتيب يتغير إذا كان المصدر يحتوي زرنيخاً أو فلوريداً بتركيز عالٍ.'))
FIG['f1_hazard']=f1_hazard
# ---------- 1-3 barriers and failure ----------
def f1_barriers():
    items=[box('حماية المصدر','Source protection'),arrow('l'),box('التخثير والترسيب','Coagulation'),arrow('l'),
           box('الترشيح','Filtration'),arrow('l'),box('التطهير','Disinfection'),arrow('l'),box('المتبقي','Residual')]
    return wrap('<div class="fcap-in">سلسلة الحواجز وموضع الفشل المشترك</div>'
      + row(items,gap='.6mm',align='center')
      + band('فشل واحد مشترك: انقطاع الكهرباء يوقف التخثير والترشيح والتطهير معاً','fband fband-w')
      + row([box('مولد احتياطي','Backup power','fb fb-g'),arrow('l'),box('خزان مياه منتَجة','Storage','fb fb-g')],gap='1mm',align='center')
      + note('الحاجز المستقل الحقيقي هو ما لا يسقط بسقوط غيره، لا مجرد حاجز إضافي على الورق.'))
FIG['f1_barriers']=f1_barriers
# ---------- 1-4 decision loop ----------
def f1_decision():
    steps=['المسألة والقرار','المدخلات وعدم اليقين','البدائل','المعايير والأوزان','الحساب','أنماط الفشل',
           'الحاجز المستقل','القرار المكتوب','المراجعة والتوقيع','الرصد بعد التنفيذ']
    items=[]
    for i,s in enumerate(steps):
        items.append(f'<div class="fstep"><span class="fnum">{i+1}</span>{E(s)}</div>')
    return wrap('<div class="fcap-in">مسار القرار الهندسي الموثَّق (يطبَّق في كل حالة قرار)</div>'
      + '<div class="fgrid5">'+''.join(items)+'</div>'
      + note('الخطوات 1 إلى 4 تُنجز قبل أي حساب؛ والخطوة 8 لا تُعتمد إلا بعد 9.'))
FIG['f1_decision']=f1_decision
# ---------- 2-1 water cycle ----------
def f2_cycle():
    top=[box('هطول','Precipitation','fb'),arrow('d'),box('جريان سطحي','Runoff','fb')]
    return wrap('<div class="fcap-in">الدورة الطبيعية والهندسية: من الهطول إلى المصدر ثم عودة الماء إلى المصدر</div>'
      + row([box('الغلاف الجوي (هطول)','Atmosphere','fb'),arrow('l'),box('حوض التجميع','Catchment','fb'),arrow('l'),
             box('المصدر (نهر/بحيرة/خزان)','Source','fb fb-t'),arrow('l'),box('المأخذ والمعالجة','Intake & treatment','fb')],gap='.6mm',align='center')
      + row([box('المستهلك','Consumer','fb fb-w'),arrow('l'),box('مياه عادمة','Wastewater','fb'),arrow('l'),box('معالجة أو تصريف','Treatment/discharge','fb'),arrow('l'),box('عودة إلى المصدر','Return flow','fb fb-t')],gap='.6mm',align='center',extra='margin-top:2.5mm')
      + note('كل مأخذ هو في الحقيقة مأخذ لمزيج من مياه طبيعية ومياه عادمة من أعلى النهر؛ ولذلك يُحسب زمن الانتقال والتخفيف لا المسافة وحدها.'))
FIG['f2_cycle']=f2_cycle
# ---------- 2-2 seasonal turbidity ----------
def f2_turbidity_season():
    pts=[(0,20),(1,18),(2,25),(3,60),(4,180),(5,420),(6,900),(7,1200),(8,700),(9,260),(10,90),(11,35)]
    W,H=660,190; mx=max(p[1] for p in pts)
    poly=[]
    for x,v in pts:
        px=30+x*(W-60)/11; py=H-25-(v/mx)*(H-60)
        poly.append(f'{px:.1f},{py:.1f}')
    grid=''.join(f'<line x1="30" y1="{H-25-(f)*(H-60):.1f}" x2="{W-30}" y2="{H-25-(f)*(H-60):.1f}" stroke="#e3edef" stroke-width="1"/>' for f in (0.25,0.5,0.75,1))
    labs=''.join(f'<text x="{30+i*(W-60)/11:.0f}" y="{H-8}" font-size="8" fill="#52717a" text-anchor="middle" font-family="Liberation Sans">{m}</text>' for i,m in enumerate(['J','F','M','A','M','J','J','A','S','O','N','D']))
    ylab=f'<text x="6" y="{H-25-(1)*(H-60)+4:.0f}" font-size="7.5" fill="#52717a" font-family="Liberation Sans">max</text><text x="6" y="{H-22}" font-size="7.5" fill="#52717a" font-family="Liberation Sans">0</text>'
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="100%">{grid}<polyline points="{" ".join(poly)}" fill="none" stroke="#0f5d6e" stroke-width="2"/>{labs}{ylab}</svg>'
    return wrap('<div class="fcap-in">نمط عكارة موسمي افتراضي في مأخذ نهري (قيم توضيحية، ليست قياسات)</div>'+svg
      + note('الشكل يبيّن أن التصميم يجب أن يستوعب الذروة لا المتوسط؛ والذروة تختلف باختلاف الحوض والمناخ.'))
FIG['f2_turbidity_season']=f2_turbidity_season
# ---------- 3-1 turbidity meaning ----------
def f3_turbidity():
    return wrap('<div class="fcap-in">ثلاث نقاط قياس للعكارة، وما يقرره كل موقع</div>'
      + row([box('عكارة الخام','Raw','fb'),arrow('l'),box('بعد الترسيب','Settled','fb'),arrow('l'),
             box('بعد الترشيح','Filtered','fb fb-t'),arrow('l'),box('بعد التطهير','Disinfected','fb')],gap='.6mm',align='center')
      + row([box('حمل الجسيمات','تعديل الجرعة','fb fb-g'),box('كفاءة التخثير','ضبط الحموضة والجرعة','fb fb-g'),box('سلامة الحاجز','إيقاف المرشح','fb fb-w'),box('شرط التطهير','منع الضخ','fb fb-w')],gap='1mm',extra='margin-top:2.5mm')
      + note('العكارة تقيس تشتت الضوء لا كتلة الجسيمات، فتربط التشغيل بالسلامة لا بالمظهر.'))
FIG['f3_turbidity']=f3_turbidity
# ---------- 4-1 NOM path ----------
def f4_nom():
    return wrap('<div class="fcap-in">مسار المواد العضوية الطبيعية من الحوض إلى الشبكة</div>'
      + row([box('نباتات وتربة','Plants & soil','fb'),arrow('l'),box('أحماض دبالية وفولفية','Humic substances','fb'),arrow('l'),
             box('ماء الخام','Raw water','fb fb-t'),arrow('l'),box('التخثير والترشيح','Coagulation','fb')],gap='.6mm',align='center')
      + row([box('مواد متبقية','Residual NOM','fb'),arrow('l'),box('التطهير','Disinfection','fb'),arrow('l'),box('مركبات ثانوية','DBPs','fb fb-w'),arrow('l'),box('نمو حيوي في الشبكة','Biofilm','fb fb-w')],gap='.6mm',align='center',extra='margin-top:2.5mm')
      + note('التحكم يبدأ قبل نقطة التطهير: إزالة السلائف أرخص وأأمن من محاولة إزالة المركبات بعد تكوّنها.'))
FIG['f4_nom']=f4_nom
# ---------- 3-1 turbidity meaning ----------
def f3_turbidity():
    return wrap('<div class="fcap-in">ثلاث نقاط قياس للعكارة، وما يقرره كل موقع</div>'
      + row([box('عكارة الخام','Raw','fb'),arrow('l'),box('بعد الترسيب','Settled','fb'),arrow('l'),
             box('بعد الترشيح','Filtered','fb fb-t'),arrow('l'),box('بعد التطهير','Disinfected','fb')],gap='.6mm',align='center')
      + row([box('حمل الجسيمات','تعديل الجرعة','fb fb-g'),box('كفاءة التخثير','ضبط الحموضة والجرعة','fb fb-g'),box('سلامة الحاجز','إيقاف المرشح','fb fb-w'),box('شرط التطهير','منع الضخ','fb fb-w')],gap='1mm',extra='margin-top:2.5mm')
      + note('العكارة تقيس تشتت الضوء لا كتلة الجسيمات، فتربط التشغيل بالسلامة لا بالمظهر.'))
FIG['f3_turbidity']=f3_turbidity
# ---------- 4-1 NOM path ----------
def f4_nom():
    return wrap('<div class="fcap-in">مسار المواد العضوية الطبيعية من الحوض إلى الشبكة</div>'
      + row([box('نباتات وتربة','Plants & soil','fb'),arrow('l'),box('أحماض دبالية وفولفية','Humic substances','fb'),arrow('l'),
             box('ماء الخام','Raw water','fb fb-t'),arrow('l'),box('التخثير والترشيح','Coagulation','fb')],gap='.6mm',align='center')
      + row([box('مواد متبقية','Residual NOM','fb'),arrow('l'),box('التطهير','Disinfection','fb'),arrow('l'),box('مركبات ثانوية','DBPs','fb fb-w'),arrow('l'),box('نمو حيوي في الشبكة','Biofilm','fb fb-w')],gap='.6mm',align='center',extra='margin-top:2.5mm')
      + note('التحكم يبدأ قبل نقطة التطهير: إزالة السلائف أرخص وأأمن من محاولة إزالة المركبات بعد تكوّنها.'))
FIG['f4_nom']=f4_nom
# ---------- 6-1 pathogen sizes ----------
def f6_sizes():
    rows=[('طفيليات أولية (جيارديا، كريبتو)','1 - 10 ميكرومتر','ترشيح + تعطيل','fb-w'),
          ('بكتيريا','0.5 - 5 ميكرومتر','تطهير + ترشيح','fb'),
          ('فيروسات','0.02 - 0.3 ميكرومتر','تطهير قوي + ترشيح','fb-t')]
    out=[]
    for ar,sz,hb,cl in rows:
        out.append(f'<div class="hbar-row"><div class="hbar-lab">{E(ar)}</div><div class="hbar-track"><div class="hbar" style="width:100%;background:#e1eef1"></div></div><div class="hbar-tag">{E(sz)}</div></div>')
    return wrap('<div class="fcap-in">أحجام الممرضات ومقاومتها النسبية للتطهير</div>'
      + ''.join(out)
      + band('كلما صغر الحجم احتاج الترشيح دقة أكبر، وكلما زادت مقاومة الطفيليات للكلور اعتمد الحاجز على الترشيح والتعطيل')
      + note('النطاقات تقريبية وشائعة في المراجع؛ وتختلف بحسب النوع والسلالة وحالة الكائن.'))
FIG['f6_sizes']=f6_sizes
# ---------- mind maps ----------
def f9_mindmap():
    from figkit import mindmap
    return mindmap('برنامج الرصد وأخذ العينات',[
      ('الهدف والقرار',['ما القرار الذي يخدمه الرصد','مؤشرات قصيرة مرتبطة بالخطر']),
      ('المواقع',['المصدر والمأخذ','بعد كل وحدة','مخرج المحطة','أطراف الشبكة والخزانات']),
      ('التكرار',['تشغيلي يومي','دوري شهري','موسمي شامل']),
      ('الأخذ والحفظ',['حاويات معقمة','تبريد وزمن نقل','تحميض للمعادن']),
      ('التوثيق',['سلسلة حيازة','ملاحظات ميدانية','سجل مركزي']),
      ('الأجهزة',['معايرة دورية','قياس مستمر','تحقق مستقل']),
    ],3)
FIG['f9_mindmap']=f9_mindmap
def f10_mindmap():
    from figkit import mindmap
    return mindmap('من بيانات الخام إلى قيم التصميم',[
      ('جمع البيانات',['سنة كاملة على الأقل','تغطية موسمية','تحاليل متزنة']),
      ('التحليل',['متوسط ووسيط','مئينات P90/P95/P99','معامل التغير']),
      ('قيمة التصميم',['مئين عالٍ','خطة للذروة','مخاطرة معلنة']),
      ('ظرف التصميم',['تصرف + عكارة + حرارة','ملوحة وعضوية','تركيبة تعمل معاً']),
      ('اختبارات المعالجة',['تجربة جرة','عمود ترسيب','ترشيح تجريبي']),
      ('التحقق',['ميزان شحنات','توصيل مقابل أيونات','إعادة تحليل']),
    ],3)
FIG['f10_mindmap']=f10_mindmap
def f12_mindmap():
    from figkit import mindmap
    return mindmap('اختيار قطار المعالجة',[
      ('توصيف الخام',['ملوثات ذات أولوية','تغير موسمي','ظرف تصميم']),
      ('الأهداف',['إزالة لوغاريتمية','تركيزات مستهدفة','مركبات ثانوية']),
      ('الوحدات',['تخثير وترسيب','ترشيح','كربون/أكسدة','تطهير']),
      ('الاستقلال',['ارتباط طاقة','ارتباط كاشف','ارتباط تشغيلي']),
      ('التشغيل',['مهارة متاحة','مواد كيميائية','صيانة']),
      ('الكلفة',['استثمار','تشغيل وطاقة','استبدال ومخالفة']),
    ],3)
FIG['f12_mindmap']=f12_mindmap
def f13_balance():
    return wrap('<div class="fcap-in">ميزان الكتلة حول وحدة معالجة</div>'
      + row([box('داخل: تصرف + تركيز','IN','fb'),arrow('l'),box('الوحدة','Process','fb fb-t'),arrow('l'),box('خارج: ماء + حمأة','OUT','fb')],gap='1mm',align='center')
      + band('IN = OUT (مع الماء + مع الحمأة) + التراكم داخل الوحدة')
      + note('التراكم مهم في الوحدات الدورية (مرشحات، أحواض) ويُهمل في التشغيل المستقر.'))
FIG['f13_balance']=f13_balance
def f14_rtd():
    W,H=660,200
    def curve(pts,color,w=2):
        p=' '.join(f'{30+x*(W-60)/60:.1f},{H-25-(y/100)*(H-55):.1f}' for x,y in pts)
        return f'<polyline points="{p}" fill="none" stroke="{color}" stroke-width="{w}"/>'
    ideal=[(0,0),(10,0),(12,100),(14,0),(60,0)]
    short=[(0,0),(3,0),(4,85),(6,30),(9,15),(20,8),(40,4),(60,2)]
    grid=''.join(f'<line x1="30" y1="{H-25-(f/100)*(H-55):.1f}" x2="{W-30}" y2="{H-25-(f/100)*(H-55):.1f}" stroke="#e3edef"/>' for f in (25,50,75,100))
    xl=''.join(f'<text x="{30+i*(W-60)/6:.0f}" y="{H-8}" font-size="8" fill="#52717a" text-anchor="middle" font-family="Liberation Sans">{v}</text>' for i,v in enumerate(['0','10','20','30','40','50','60']))
    yl='<text x="8" y="20" font-size="8" fill="#52717a" font-family="Liberation Sans">C/C0</text><text x="10" y="' + f'{H-25}' + '" font-size="8" fill="#52717a" font-family="Liberation Sans">0</text>' + f'<text x="{W-30}" y="{H-8}" font-size="8" fill="#52717a" font-family="Liberation Sans" text-anchor="end">min</text>'
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="100%"><rect x="30" y="150" width="900" height="20"/><text x="500" y="190" font-size="8">ليبل متعمد طويل جداً يخرج عن الكادر بمسافة واضحة</text>{grid}{curve(ideal,"#94a3b8",1.6)}{curve(short,"#0f5d6e",2.2)}{xl}{yl}</svg>'
    return wrap('<div class="fcap-in">منحنى توزيع أزمنة المكوث: تدفق مثالي (رمادي) مقابل خزان بقناة قصيرة ومنطقة راكدة (أزرق)</div>'+svg
      + note('القمة المبكرة الحادة تعني قناة قصيرة، والذيل الطويل يعني مناطق راكدة؛ وكلاهما يقلل الزمن الفعلي المتاح للتطهير.'))
FIG['f14_rtd']=f14_rtd
def f15_mindmap():
    from figkit import mindmap
    return mindmap('حماية المصدر',[
      ('تحديد المساحة',['حوض أعلى المأخذ','منطقة تغذية البئر','مسارات جريان']),
      ('المخاطر',['صرف صحي وزراعي','صناعة ووقود','حيوانات وأنشطة']),
      ('الأدوات',['تنظيمية','هندسية','زراعية','تشغيلية']),
      ('المسح الصحي',['خريطة وقائمة تحقق','تكرار سنوي','توثيق بالموقع']),
      ('الرصد المبكر',['توصيل وعكارة','أمونيا ومؤشرات','زمن استجابة']),
      ('المسؤولية',['جهة مختصة','وثيقة والتزام','تمويل مستقر']),
    ],3)
FIG['f15_mindmap']=f15_mindmap

def _auto(n):
    import re
    from figkit import mindmap
    txt=open(f'/tmp/v4b/ch/ch{n:02d}.txt',encoding='utf-8').read().split('\n')
    center=None; branches=[]; cur=None
    for l in txt:
        if l.startswith('@ch ') and center is None:
            center=l[4:].split('|')[1]
        elif l.startswith('## '):
            t=l[3:].strip()
            if any(k in t for k in ('خلاصة','أسئلة المراجعة')): cur=None; continue
            cur=[t,[]]; branches.append(cur)
        elif l.startswith('### ') and cur is not None:
            cur[1].append(l[4:].strip())
    branches=[(t,subs[:3]) for t,subs in branches if subs][:6]
    if not branches:
        branches=[(t,[]) for t,subs in [(b[0],b[1]) for b in branches]]
    return mindmap(center or '', branches, 3)

def make_auto():
    for n in range(1,15):
        FIG[f'f{n}_map']=(lambda k: (lambda: _auto(k)))(n)
make_auto()

def _auto(n):
    import re
    from figkit import mindmap
    txt=open(f'/tmp/v4b/ch/ch{n:02d}.txt',encoding='utf-8').read().split('\n')
    center=None; branches=[]; cur=None
    for l in txt:
        if l.startswith('@ch ') and center is None:
            center=l[4:].split('|')[1]
        elif l.startswith('## '):
            t=l[3:].strip()
            if any(k in t for k in ('خلاصة','أسئلة المراجعة')): cur=None; continue
            cur=[t,[]]; branches.append(cur)
        elif l.startswith('### ') and cur is not None:
            cur[1].append(l[4:].strip())
    branches=[(t,subs[:3]) for t,subs in branches][:6]
    return mindmap(center or '', branches, 3)

def make_auto():
    for n in range(1,15):
        FIG[f'f{n}_map']=(lambda k: (lambda: _auto(k)))(n)
make_auto()

def f11_mindmap():
    from figkit import mindmap
    return mindmap('الحواجز المتعددة واعتمادات الإزالة',[
      ('مبدأ الحواجز',['حاجز لا يكفي','فشل متتابع','تكرار مقصود']),
      ('أنواع الحواجز',['حجز جسيمات','تطهير','حماية شبكة']),
      ('اعتماد الإزالة',['لوغاريتمات','مرجع الممرض','شروط الحساب']),
      ('التحقق',['أداء مقاس','لا افتراض','سجل تشغيل']),
      ('الفشل المشترك',['كهرباء','جرعة','كوادر']),
      ('ما يُكتب',['الاعتمادات','مصدرها','حدودها']),
    ],3)
FIG['f11_mindmap']=f11_mindmap

def f16_mindmap():
    from figkit import mindmap
    return mindmap('البيانات وعدم اليقين وقرار الظرف الناقص',[
      ('أنواع عدم اليقين',['قياس','عينة','نموذج']),
      ('ما يُقاس',['مباشر','بديل','مستنتج']),
      ('الأرقام',['دقة','معنوية','نطاق']),
      ('البيانات الناقصة',['الفرض المعلن','الحساسية','الحد الأدنى']),
      ('القرار',['عتبة','مرونة','توقيع المسؤول']),
      ('التوثيق',['الافتراضات','مصدرها','تاريخها']),
    ],3)
FIG['f16_mindmap']=f16_mindmap

def f17_mindmap():
    from figkit import mindmap
    return mindmap('كيف تُقرأ حالة الفن وتُحوَّل إلى قرار',[
      ('قراءة الورقة',['ما قاسته','على أي ماء','لأي مدة']),
      ('ما لم تقله',['حجم العينة','الظرف','الكلفة']),
      ('الاتجاهات',['عبء المرض','الشبكة نفسها','الرصد الرخيص']),
      ('الفجوات',['بيانات محلية','كلفة التشغيل','الكوادر']),
      ('التبني',['تجربة محدودة','معايير سلفاً','قرار موثق']),
      ('الحدود',['لا تعميم بلا دليل','لا رفض بلا سبب']),
    ],3)
FIG['f17_mindmap']=f17_mindmap

try:
    from figs4 import FIG as _F4
    FIG.update(_F4)
except Exception as e:
    print("figs4 merge failed:", e)
