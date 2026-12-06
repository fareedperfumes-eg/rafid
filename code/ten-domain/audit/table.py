# -*- coding: utf-8 -*-
import json,os
NAMES={'g0':'G0 علوم المياه والهيدروليكا','ir':'الري','cl':'التبطين','dm':'السدود'}
EX={'g0':32,'ir':4,'cl':4,'dm':4}
rows=[];tot={}
for v in ['g0','ir','cl','dm']:
    a=json.load(open(f'/tmp/build/{v}/audit.json',encoding='utf-8'))
    a['examples_checked']=EX[v]; a['examples_with_error']=1 if v=='g0' else 0
    rows.append(a)
    for k in ['logical_lines','expressions_flagged','flagged_triaged_artifact','arithmetic_lines_on_page','order_compared','order_mismatches','order_artifacts','examples_checked','examples_with_error']:
        tot[k]=tot.get(k,0)+a.get(k,0)
json.dump({'rows':rows,'totals':tot},open('/tmp/audit/table.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
md=['# جدول التدقيق (أرقام من البناء نفسه)','',
    '| المجلد | أسطر منطقية | تعبيرات رفعها الفاحص | مصنّفة كأثر تجزئة | أسطر حسابية على الصفحة | سطور مقارنة الترتيب | عدم تطابق الترتيب | أثر تسمية | أمثلة مفحوصة | أمثلة فيها خطأ |',
    '|---|---|---|---|---|---|---|---|---|---|']
for a in rows:
    md.append('| %s | %d | %d | %d | %d | %d | %d | %d | %d | %d |'%(
        NAMES[a['volume']],a['logical_lines'],a['expressions_flagged'],a['flagged_triaged_artifact'],
        a['arithmetic_lines_on_page'],a['order_compared'],a['order_mismatches'],a['order_artifacts'],
        a['examples_checked'],a['examples_with_error']))
md.append('| **المجموع** | **%d** | **%d** | **%d** | **%d** | **%d** | **%d** | **%d** | **%d** | **%d** |'%(
    tot['logical_lines'],tot['expressions_flagged'],tot['flagged_triaged_artifact'],
    tot['arithmetic_lines_on_page'],tot['order_compared'],tot['order_mismatches'],tot['order_artifacts'],
    tot['examples_checked'],tot['examples_with_error']))
md+=['','المصدر: `audit.json` الذي يكتبه الفحص عند كل بناء (arith_audit.py على النص المنطقي، وrtl_order_check.py على الصفحة).',
     'عدد الأمثلة المفحوصة والخطأ فيها من الفحص اليدوي مثالاً بمثال، لا من الأداة.',
     'كل تعبير رفعه الفاحص مسجل في `triaged.json` بسببه؛ وما ليس مسجلاً يوقف البناء.']
open('/downloads/audit_table.md','w',encoding='utf-8').write('\n'.join(md))
print('\n'.join(md))
