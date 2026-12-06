import re, pymupdf
def compute(pdf):
    d=pymupdf.open(pdf)
    AR=re.compile(r'[\u0600-\u06FF]')
    DIG=re.compile(r'\d')
    OPS=['=','×','÷','≈','±']
    GR=re.compile(r'[\u0370-\u03ff\u1f00-\u1fff]')
    AI=re.compile(r'[\u0660-\u0669]')
    FA=re.compile(r'[\u06A9\u06CC\u06C1\u06D2]')
    NUM=re.compile(r'^[\s0-9.,+\-−×÷*/^()%=]+$')
    SPLIT=re.compile(r'[\u0600-\u06FF\u2066-\u2069\u200e\u200f]+')
    mixed=0; greek_lines=0; greek_pages=set(); persian=0; ai_lines=0
    pct=0; margin=0; flags=0; coll=0
    def ev(e):
        e=e.replace('×','*').replace('÷','/').replace('−','-').replace('^','**')
        e=re.sub(r'(?<=\d),(?=\d{3})','',e); e=re.sub(r'(\d)\s*%',r'(\1/100)',e)
        if not re.match(r'^[\s0-9.+\-*/()]+$',e): return None
        try: return float(eval(e))
        except Exception: return None
    for i in range(len(d)):
        p=d[i]; W,H=p.rect.width,p.rect.height; lines=[]
        txt=p.get_text()
        persian+=len(FA.findall(txt)); pct+=txt.count('%')
        for b in p.get_text('dict')['blocks']:
            if b.get('type')!=0: continue
            for l in b['lines']:
                t=''.join(s['text'] for s in l['spans']).strip()
                if not t: continue
                x0,y0,x1,y1=l['bbox']
                if x0<30 or x1>W-30 or y0<20 or y1>H-18: margin+=1
                lines.append((pymupdf.Rect(l['bbox']),t))
                has_ar=bool(AR.search(t)); has_d=bool(DIG.search(t))
                if has_ar and (has_d or any(o in t for o in OPS)): mixed+=1
                if GR.search(t) and (has_d or any(o in t for o in OPS)):
                    greek_lines+=1; greek_pages.add(i+1)
                if AI.search(t) and re.search(r'[0-9]',AI.sub('',t)): ai_lines+=1
                if has_ar and '=' in t:
                    for seg in SPLIT.split(t):
                        s=seg.strip()
                        if '=' not in s or not NUM.match(s): continue
                        vals=[ev(x) for x in re.split(r'=',s) if x.strip()]
                        if len(vals)<2 or any(v is None for v in vals): continue
                        if not all(abs(v-vals[0])<=max(0.02,abs(vals[0])*0.01) for v in vals[1:]): flags+=1
            for a in range(len(lines)):
                ra,ta=lines[a]
                for b2 in range(a+1,len(lines)):
                    rb,tb=lines[b2]
                    vo=min(ra.y1,rb.y1)-max(ra.y0,rb.y0); ho=min(ra.x1,rb.x1)-max(ra.x0,rb.x0)
                    if vo>0.45*min(ra.height,rb.height) and ho>0.25*min(ra.width,rb.width) and ho>8 and vo>2: coll+=1
    n=len(d)
    return {"pages_body":n,"pages_total":n+1,"mixed_lines":mixed,"greek_lines":greek_lines,
            "greek_pages":len(greek_pages),"percent":pct,"persian":persian,"ai_lines":ai_lines,
            "margin":margin,"arith_flags":flags,"collisions":coll}
if __name__=="__main__":
    import json,sys
    j=compute(sys.argv[1] if len(sys.argv)>1 else "out/body2.pdf")
    json.dump(j,open("out/audit.json","w"),ensure_ascii=False,indent=1); print(j)
