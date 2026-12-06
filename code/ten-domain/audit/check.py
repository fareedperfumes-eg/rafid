# -*- coding: utf-8 -*-
import re,sys,os,math
SUP={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9'}
def sup2digits(s): return ''.join(SUP.get(c,c) for c in s)
def norm_expr(e):
    e=e.replace('×','*').replace('÷','/').replace('−','-').replace('–','-')
    e=re.sub(r'10\s*⁻\s*([0-9⁰¹²³⁴⁵⁶⁷⁸⁹]+)', lambda m:'1e-'+sup2digits(m.group(1)), e)
    e=re.sub(r'10\s*([⁰¹²³⁴⁵⁶⁷⁸⁹]+)', lambda m:'1e'+sup2digits(m.group(1)), e)
    e=re.sub(r'([0-9.])\s*([⁰¹²³⁴⁵⁶⁷⁸⁹]+)', lambda m:m.group(1)+'**'+sup2digits(m.group(2)), e)
    e=re.sub(r'(?<=\d),(?=\d{3})','',e)
    e=e.replace('π','math.pi').replace('%','/100')
    return e
UNIT=re.compile(r'(?:m³|m²|m3|m2|cm|mm|km|kg|kN|kPa|MPa|Pa|mL|L|ha|m|s|h|min|dS|mg|meq|ppm|MCM|°|g)')
def clean(e): return UNIT.sub(' ',e)
TOK=re.compile(r'[0-9π][0-9.,×÷/+\-−^⁰¹²³⁴⁵⁶⁷⁸⁹ ()=π]*')
def evals(side):
    s=clean(norm_expr(side)).strip()
    if not s: return None
    try: return float(eval(s,{"__builtins__":{},"math":math},{}))
    except Exception: return None
SUPMAP={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'}
def pre(html):
    html=re.sub(r'<sub>.*?</sub>','',html,flags=re.S)
    def f(m):
        t=re.sub(r'<[^>]+>','',m.group(1)).strip()
        if re.fullmatch(r'[-0-9]+',t): return ''.join(SUPMAP[c] for c in t)
        return '^('+t+')'
    html=re.sub(r'<sup>(.*?)</sup>',f,html,flags=re.S)
    return re.sub(r'<[^>]+>',' ',html)
def check_file(path):
    txt=pre(open(path,encoding='utf-8').read())
    total=0; bad=[]
    for m in TOK.finditer(txt):
        seg=m.group(0).strip()
        if '=' not in seg or not re.search(r'\d',seg): continue
        parts=seg.split('=')
        for i in range(len(parts)-1):
            a,b=parts[i],parts[i+1]
            va,vb=evals(a),evals(b)
            if va is None or vb is None: continue
            total+=1
            if abs(va-vb)>max(0.02*abs(va),0.02):
                bad.append((seg,a.strip(),b.strip(),va,vb))
    return total,bad
tot=0;allbad=[]
for f in sys.argv[1:]:
    t,b=check_file(f); tot+=t
    for seg,a,bb,va,vb in b: allbad.append((os.path.basename(f),seg,a,bb,va,vb))
print('chains',tot,'flagged',len(allbad))
for f,seg,a,bb,va,vb in allbad[:40]:
    print(f,'|',a,'=',round(va,4),'vs',bb,'=',round(vb,4))
