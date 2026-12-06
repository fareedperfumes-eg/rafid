# -*- coding: utf-8 -*-
from svgkit import Svg
# Fig 1-1 system chain (RTL: source at right)
s=Svg(760,250)
labels=[('المصدر','Source'),('المأخذ','Intake'),('المعالجة','Treatment'),('الخزان','Clearwell'),('الضخ','Pumping'),('الشبكة','Network'),('المستهلك','Consumer')]
x=690
cols=['#dff1f4','#dff1f4','#c9e6ea','#dff1f4','#dff1f4','#dff1f4','#fde9d9']
for i,(ar,en) in enumerate(labels):
    s.box(x-85+ (0),40,85,52,ar,en,fill=cols[i],sz=12)
    if i<6: s.arrow(x-85-1,66,x-85-14,66)
    x-=105
s.text(380,24,'سلسلة الإمداد من المصدر إلى الصنبور (Source-to-Tap Chain)',13,weight='bold',fill='#0b3a4a')
# barriers bar
s.rect(25,125,710,36,'#f3f8f9','#9cc4cc')
s.text(380,148,'الحواجز المتعددة: حماية المصدر ← المعالجة ← التطهير والمتبقي ← سلامة الشبكة ← ممارسات المستهلك',11.5)
s.rect(25,172,710,34,'#fff7ed','#fdba74')
s.text(380,194,'يمكن أن يسقط حاجز واحد دون أن يعلم أحد ← لذلك: رصد مستمر + حواجز مستقلة + خطة طوارئ',11.5,fill='#9a3412')
s.text(380,232,'الشكل توضيحي: الحلقات والترتيب قد يختلفان بحسب المصدر (جوفي، سطحي، محلى)',9.5,fill='#52717a')
s.save('f1_chain')
