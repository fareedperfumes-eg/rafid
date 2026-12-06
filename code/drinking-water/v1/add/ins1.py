# -*- coding: utf-8 -*-
import json, re
B=json.load(open('/tmp/v1/add/blocks1.json'))
def parts(txt):
    return re.split(r'\n(?=### )', txt.strip())
def insert(ch, anchor, block):
    p=f'/tmp/v1/ch/{ch}.txt'
    s=open(p,encoding='utf-8').read()
    if block.strip()[:60] in s:
        print('skip dup',ch); return
    assert anchor in s, (ch,anchor)
    s=s.replace(anchor, block.strip()+'\n'+anchor, 1)
    open(p,'w',encoding='utf-8').write(s)
    print('inserted',ch,len(block))
p3=parts(B['ch03'][1]); print(len(p3),[x[:25] for x in p3])
insert('ch03','## مثال محلول: أثر درجة الحرارة على الترسيب', p3[0])
insert('ch03','## قياسات فيزيائية أخرى تُهم التصميم', p3[1])
insert('ch04','## المواد العضوية الطبيعية', B['ch04'][1])
p5=parts(B['ch05'][1]); print(len(p5),[x[:25] for x in p5])
insert('ch05','## تفاعلات الأكسدة والاختزال', p5[0])
insert('ch05','## الترسيب والذوبان', p5[1])
insert('ch05','## الحموضة والحرارة والسرعة', p5[2])
