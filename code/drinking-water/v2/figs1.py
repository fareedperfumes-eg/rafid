# -*- coding: utf-8 -*-
from figkit import *
FIG={}

# ================= figures added after the compliance matrix (all numbers from the chapter) =================
# ---------- 3-2 zeta potential scale ----------
def f3_zeta():
    zones=[('-40 إلى -30','مستقر: تنافر كافٍ، لا تكتل','#be123c',34),
           ('-30 إلى -25','يحتاج تثبيتاً: المدى المقاس في هذا الفصل','#b45309',12),
           ('-5 إلى +5','معادلة الشحنة تعمل','#0f8a5f',12),
           ('أعلى من +5','جرعة زائدة: إعادة استقرار','#b45309',12)]
    out=[]
    for rng,txt,c,w in zones:
        out.append(f'<div class="hbar-row"><div class="hbar-lab">{E(rng)} م.ف</div>'
                   f'<div class="hbar-track"><div class="hbar" style="width:{w}%;background:{c}"></div></div>'
                   f'<div class="hbar-tag">{E(txt)}</div></div>')
    return wrap('<div class="fcap-in">مقياس جهد زيتا: أين يقف الماء، وماذا يعني الموضع</div>'+''.join(out)
      + band('القراءة من الفصل: -25 إلى -30 م.ف يعني جسيمات مستقرة تحتاج تثبيتاً؛ بين -5 و+5 يعني أن معادلة الشحنة تعمل؛ سالب صغير مع جرعة عالية يعني أن الآلية العاملة هي الترسيب الكاسح لا معادلة الشحنة')
      + note('المحور نسبي توضيحي لعرض المدى؛ القيم بالميللي فولت كما وردت في الفصل، والمسافات بين المناطق ليست بمقياس.'))
FIG['f3_zeta']=f3_zeta

# ---------- 4-2 mixing power against velocity gradient ----------
def f4_gpower():
    mu=1.002e-3; V=15.0
    gs=[200,300,400,500,600,700,800]
    ps=[mu*V*g*g for g in gs]
    mx=max(ps)
    out=[]
    for g,p in zip(gs,ps):
        mark=' ← نقطة الفصل' if g in (300,800) else ''
        c='#0f5d6e' if g in (300,800) else '#8fb0b8'
        out.append(f'<div class="hbar-row"><div class="hbar-lab">G = {g} 1/s{mark}</div>'
                   f'<div class="hbar-track"><div class="hbar" style="width:{100*p/mx:.1f}%;background:{c}"></div></div>'
                   f'<div class="hbar-tag">{p:,.0f} W</div></div>')
    return wrap('<div class="fcap-in">القدرة المطلوبة للخلط مع تدرج السرعة: P = μ·V·G² في حوض 15 م³</div>'+''.join(out)
      + band('من مثال الفصل: عند G = 800 القدرة 9.6 ك.و، وعند G = 300 القدرة 1.35 ك.و — أي 86% أقل. والمحرك بـ85% كفاءة يعني 11.3 ك.و مركّبة عند 800.')
      + note('الحساب من قانون القدرة نفسه المذكور في الفصل (لزوجة 1.002×10⁻³ بوازييه عند 20°، وحجم 15 م³). القيم المحسوبة، وليست قياسات محطة.'))
FIG['f4_gpower']=f4_gpower

# ---------- 6-2 surface loading: area against critical settling velocity ----------
def f6_sor():
    Q=55000.0
    cases=[('30 م³/م²/يوم (المختار)',30.0,'#0f5d6e'),('50 م³/م²/يوم (البديل)',50.0,'#b45309')]
    out=[]
    for lbl,sor,c in cases:
        A=Q/sor
        out.append(f'<div class="hbar-row"><div class="hbar-lab">{E(lbl)}</div>'
                   f'<div class="hbar-track"><div class="hbar" style="width:{100*A/(Q/30):.1f}%;background:{c}"></div></div>'
                   f'<div class="hbar-tag">{A:,.0f} م² · {sor/24:.2f} م/س</div></div>')
    return wrap('<div class="fcap-in">معدل التحميل السطحي: المساحة المطلوبة وسرعة الترسيب الحرجة لتصرف 55,000 م³/يوم</div>'+''.join(out)
      + band('رفع المعدل من 30 إلى 50 يقلل المساحة 40%، لكنه يرفع سرعة الترسيب الحرجة من 1.25 إلى 2.1 م/ساعة — أعلى من سرعة معظم الندف في محطة تقليدية، فتخرج الندف مع الماء وتنتقل المشكلة إلى المرشحات.')
      + note('المساحة = التصرف ÷ المعدل، كما في مثال الفصل. الأرقام افتراضية للتدريب.'))
FIG['f6_sor']=f6_sor

# ---------- 12-2 equivalent dose of the two coagulants ----------
def f12_dose():
    rows=[('شبّة سائلة: 30 ملجم/لتر × 8% مادة فعالة','30 × 0.08',2.4,'#0f5d6e'),
          ('بولي كلوريد ألومنيوم: 22 ملجم/لتر × 10% مادة فعالة','22 × 0.10',2.2,'#0f8a5f')]
    out=[]
    for lbl,calc,val,c in rows:
        out.append(f'<div class="hbar-row"><div class="hbar-lab">{E(lbl)}</div>'
                   f'<div class="hbar-track"><div class="hbar" style="width:{100*val/2.4:.1f}%;background:{c}"></div></div>'
                   f'<div class="hbar-tag">{val} ملجم/ل كـAl2O3</div></div>'
                   f'<div class="fnote" dir="ltr">{E(calc)} = {val} mg/L as Al2O3</div>')
    return wrap('<div class="fcap-in">الجرعة المكافئة على أساس المادة الفعالة: منتجان بتركيزين مختلفين</div>'+''.join(out)
      + band('الفرق في المادة الفعالة 0.2 ملجم/لتر فقط، لكن الفرق الحقيقي في الحمأة والغسيل لا في فاتورة الكيماويات — ولذلك لا تُقارن المندّفات بالسعر وحده.')
      + note('الأرقام من مثال الفصل وهي افتراضية؛ الرسم يقارن الأساس المشترك لا الأداء.'))
FIG['f12_dose']=f12_dose

# ---------- 14-2 plant hydraulic profile ----------
def f14_profile():
    nodes=[('المدخل (المصدر)','',12.00,'#0f5d6e'),
           ('المصافي','0.15',11.85,'#52717a'),
           ('إلى الخلط السريع','0.35',11.50,'#52717a'),
           ('إلى التلبيد','0.20',11.30,'#52717a'),
           ('إلى الترسيب','0.25',11.05,'#52717a'),
           ('هدار الترسيب إلى المرشح','0.45',10.60,'#52717a'),
           ('طبقة المرشح (متسخة)','1.80',8.80,'#b45309'),
           ('المرشح إلى الخزان','0.35',8.45,'#52717a'),
           ('المنسوب المطلوب عند الخزان','',4.00,'#0f5d6e')]
    out=[]
    for lbl,loss,el,c in nodes:
        out.append(f'<div class="hbar-row"><div class="hbar-lab">{E(lbl)}{(" − "+loss+" م") if loss else ""}</div>'
                   f'<div class="hbar-track"><div class="hbar" style="width:{100*el/12:.1f}%;background:{c}"></div></div>'
                   f'<div class="hbar-tag">{el:.2f} م</div></div>')
    return wrap('<div class="fcap-in">البروفيل الهيدروليكي لمحطة 55,000 م³/يوم: من 12.0 م إلى 4.0 م</div>'+''.join(out)
      + band('مجموع الفواقد 3.55 م · المتاح 8.00 م · الهامش 4.45 م. أكبر بند منفرد هو طبقة المرشح في نهايتها (1.80 م)، وهو الذي يجب أن يستوعب الفقد المتزايد قبل الغسيل.')
      + note('الأرقام من مثال الفصل وهي افتراضية. الأطوال نسبية إلى 12.0 م؛ الرسم يوضح الفواقد المتراكمة لا أبعاداً إنشائية.'))
FIG['f14_profile']=f14_profile

def _auto(n):
    import re
    from figkit import mindmap
    txt=open(f'/tmp/v2/ch/ch{n:02d}.txt',encoding='utf-8').read().split('\n')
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
    for n in range(1,19):
        FIG[f'f{n}_map']=(lambda k: (lambda: _auto(k)))(n)
make_auto()
