# Coordinate-ordered arithmetic checker (v2).
# Reads spans in VISUAL order (by x), glues superscript/subscript spans onto the
# token they belong to, splits at Arabic text, then tests every '=' chain.
# Prints tested / flags / not-testable so the report can state what it cannot see.
import re, sys, pymupdf, statistics
PDF = sys.argv[1] if len(sys.argv) > 1 else "out/body2.pdf"
d = pymupdf.open(PDF)
AR = re.compile(r'[\u0600-\u06FF]')
NUM = re.compile(r'^[\s0-9.,+\-−×÷*/^()%=]+$')
def ev(e):
    e = e.replace('×','*').replace('÷','/').replace('−','-').replace('^','**')
    e = re.sub(r'(?<=\d),(?=\d{3})','',e); e = re.sub(r'(\d)\s*%',r'(\1/100)',e)
    if not re.match(r'^[\s0-9.+\-*/()]+$',e): return None
    try: return float(eval(e))
    except Exception: return None
tested=flags=untestable=0; bad=[]
for i in range(len(d)):
    for b in d[i].get_text('dict')['blocks']:
        if b.get('type')!=0: continue
        for l in b['lines']:
            spans=[s for s in l['spans'] if s['text'].strip()]
            if len(spans)<2: continue
            med=statistics.median(s['size'] for s in spans)
            spans.sort(key=lambda s:s['bbox'][0])
            toks=[]
            for s in spans:
                small = s['size'] < 0.86*med
                if small and toks:
                    t,x0,x1,sz=toks[-1]
                    toks[-1]=(t+"^("+s['text'].strip()+")",x0,max(x1,s['bbox'][2]),sz)
                else:
                    toks.append((s['text'],s['bbox'][0],s['bbox'][2],s['size']))
            vis=''.join(t for t,_,_,_ in toks)
            if '=' not in vis: continue
            for seg in re.split(r'[\u0600-\u06FF\u2066-\u2069\u200e\u200f]+',vis):
                q=seg.strip()
                if '=' not in q or not NUM.match(q): continue
                vals=[ev(x) for x in re.split(r'=',q) if x.strip()]
                if len(vals)<2 or any(v is None for v in vals): untestable+=1; continue
                tested+=1
                if not all(abs(v-vals[0])<=max(0.02,abs(vals[0])*0.01) for v in vals[1:]):
                    flags+=1; bad.append((i+1,q[:90]))
print("chains tested",tested,"| flags",flags,"| not testable",untestable)
for b in bad[:12]: print("  p%d | %s"%b)
