# build_series.py — نفس build.py بس بيشتغل لأي سلسلة ولأي عدد مشاهد.
# build.py الأصلي بيكتب ir-s1-<ep>.html وبيفترض ٦ مشاهد بالظبط؛ ده نسخة معمّمة
# لسلسلتي (cl-s1 · ds-s1 · fl-s1 · hs-s1 · pp-s1 · wd-s1) من غير ما نلمس build.py.
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path: sys.path.insert(0, HERE)
from tpl_head import HEAD, FOOT

WH='WH'; TQ='TQ'; GOLD='GOLD'; SOFT='SOFT'
V='/tmp/mp-main/tools/video/videos'

LABELS = {
 'cl-s1': 'تبطين الترع من التقرير',
 'ds-s1': 'التحلية من الصفر',
 'fl-s1': 'السيول من الصفر',
 'hs-s1': 'المنشآت الهيدروليكية من الكتاب',
 'pp-s1': 'الأنابيب من الصفر',
 'wd-s1': 'شبكات المياه من الكود',
}

def win(n): return "seg(p,%.2f,%.2f)" % (0.06+0.055*n, 0.28+0.055*n)

def scene_body(sc):
    out=[]; n=0
    rows_all = sc.get('rows',[])
    # مشهد محتواه جملتين قصيرتين: «تصريح» — نص كبير في نص الكادر، من غير لوحة ولا فاصل
    statement = (not sc.get('js')) and (not sc.get('boxes')) and (not sc.get('eqs')) and len(rows_all)<=2
    if statement:
        ys = [440, 620] if len(rows_all)==2 else [520]
        mx = max(len(t) for (_,t,_,_) in rows_all) if rows_all else 0
        sz = 68 if mx<=34 else (58 if mx<=48 else 50)   # كل سطور التصريح بحجم واحد
        for i,(y,text,color,size) in enumerate(sorted(rows_all, key=lambda r: r[0])):
            a=win(n); n+=1
            out.append("   txt(ctx,'%s',960,%d,{size:%d,weight:700,family:AR,color:%s,align:'center',alpha:%s});" % (text,ys[i],sz,color,a))
        for (y,text) in sc.get('subs',[]):
            a=win(n); n+=1
            out.append("   txt(ctx,'%s',960,780,{size:36,weight:600,family:ARB,color:SOFT,align:'center',alpha:%s});" % (text,a))
        return "\n".join(out)
    # الكارد بيحضن المحتوى لما الصفوف ٤ أو أقل: 100 + 90×عدد الصفوف
    nrows = len(rows_all)
    compact = nrows <= 4 and not sc.get('js') and not sc.get('boxes') and not sc.get('eqs')
    if compact:
        ch = 100 + 90*max(nrows,1)
        pass  # الكارت بيترسم في layout.js
        out.append("   {const a=seg(p,0.08,0.30);if(a>0.01){line2(975,256,975,%d,'rgba(214,167,86,0.8)',2,a);}}" % (232+ch-24))
    else:
        pass  # الكارت بيترسم في layout.js
        pass  # الفاصل بيترسم في layout.js
    # MARKBB: الرسمة الشمال لازم تتسجّل، وإلا layout بيحسب المشهد «من غير رسمة» ويرمي صف شمال فوقها
    if sc.get('js') or sc.get('boxes') or sc.get('eqs'):
        out.append("   markBB(480,540,2,2);")
    for code in sc.get('js',[]):
        a=win(n); n+=1
        out.append("   {const a=%s;\n%s\n   }" % (a, code.replace('{a}','a')))
    for (x,y,w,h,label,color,size) in sc.get('boxes',[]):
        a=win(n); n+=1
        out.append("   box(%d,%d,%d,%d,'%s',%s,%s,%d);" % (x,y,w,h,label,color,a,size))
    rows=sorted(sc.get('rows',[]), key=lambda r: r[0])
    # المشهد اللي مالوش رسمة شمال: الصفوف بتتوزع على العمودين — ceil(n/2) يمين والباقي شمال
    two_col = (not sc.get('js')) and (not sc.get('boxes')) and len(rows)>=2
    half = (len(rows)+1)//2 if two_col else len(rows)
    for i,(y,text,color,size) in enumerate(rows):
        a=win(n); n+=1
        if compact:
            ri = i if i<half else i-half
            yy = 232 + 80 + ri*90
            x = 1790 if i<half else 910
            out.append("   row(%d,%d,'%s',%s,%s,%d);" % (x,yy,text,color,a,size))
        elif two_col and i>=half:
            yy = rows[i-half][0]
            out.append("   row(910,%d,'%s',%s,%s,%d);" % (yy,text,color,a,size))
        else:
            out.append("   row(1790,%d,'%s',%s,%s,%d);" % (y,text,color,a,size))
    for (y,text) in sc.get('subs',[]):
        a=win(n); n+=1
        sy = (232+ch+46) if compact else y
        out.append("   sub(1790,%d,'%s',%s);" % (sy,text,a))
    for (y,sign,numt,label,color) in sc.get('eqs',[]):
        a=win(n); n+=1
        out.append("   eqRow(%d,'%s','%s','%s',%s,%s);" % (y,sign,numt,label,color,a))
    return "\n".join(out)

def build(series, ep, meta, scenes):
    head = HEAD.replace("مَجْرَى · شبكات الري · ir-s1", "مَجْرَى · %s · %s" % (LABELS[series], series))
    head = head.replace("ep:'ir-s1 · __EP__'", "ep:'%s · __EP__'" % series)
    body = "const SCENES=[\n" + ",\n".join(
        " {caption:'%s', draw(p){\n%s\n }}" % (s['cap'], scene_body(s)) for s in scenes) + "\n];\n"
    h = head
    for k,v in (('__EP__',ep),('__TITLE__',meta['title']),('__EN__',meta['en']),
                ('__SRC__',meta['src']),('__SRC2__',meta['src2']),('__NEXT__',meta.get('next',''))):
        h = h.replace(k,v)
    p = os.path.join(V, "%s-%s.html" % (series, ep))
    open(p,'w',encoding='utf-8').write(h+body+FOOT)
    print('wrote', p, len(h+body+FOOT))

# --- قاعدة ترتيب الأرقام في الصفوف (RTL) ---
# في نص عربي اتجاهه من اليمين، الصف اللي بيتكتب «0.25 متر · قطر الأنبوب»
# بيتعرض «قطر الأنبوب · متر 0.25» — الوحدة قبل الرقم. الصح إن التسمية تيجي الأول
# في السورس: «قطر الأنبوب · 0.25 متر». الدالة دي بتطبع بالترتيب الصح دايمًا.
def rowkv(y, label, value, unit='', color=None, size=36):
    t = "%s · %s" % (label, value)
    if unit: t += " " + unit
    return (y, t, color or WH, size)

def subkv(label, value, unit=''):
    t = "%s · %s" % (label, value)
    if unit: t += " " + unit
    return t
