# -*- coding: utf-8 -*-
import html
def esc(s): return html.escape(s, quote=False)
class Svg:
    def __init__(s,w=760,h=300):
        s.w=w;s.h=h;s.p=[]
    def rect(s,x,y,w,h,fill='#e1eef1',stroke='#1b8a9a',rx=6,sw=1.2):
        s.p.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')
    def text(s,x,y,t,size=12,fill='#17262b',anchor='middle',weight='normal',font='Noto Sans Arabic'):
        s.p.append(f'<text x="{x}" y="{y}" font-size="{size}" fill="{fill}" text-anchor="{anchor}" font-weight="{weight}" font-family="{font}, Liberation Sans">{esc(t)}</text>')
    def box(s,x,y,w,h,ar,en='',fill='#e1eef1',stroke='#1b8a9a',sz=12):
        s.rect(x,y,w,h,fill,stroke)
        if en:
            s.text(x+w/2,y+h/2-3,ar,sz,weight='bold'); s.text(x+w/2,y+h/2+14,en,sz-3,fill='#52717a',font='Liberation Sans')
        else: s.text(x+w/2,y+h/2+4,ar,sz,weight='bold')
    def arrow(s,x1,y1,x2,y2,color='#0f5d6e',sw=1.6):
        import math
        s.p.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="{sw}"/>')
        a=math.atan2(y2-y1,x2-x1); L=8
        p1=(x2-L*math.cos(a-0.4),y2-L*math.sin(a-0.4)); p2=(x2-L*math.cos(a+0.4),y2-L*math.sin(a+0.4))
        s.p.append(f'<polygon points="{x2},{y2} {p1[0]:.1f},{p1[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}" fill="{color}"/>')
    def line(s,x1,y1,x2,y2,color='#7a929a',sw=1,dash=''):
        d=f' stroke-dasharray="{dash}"' if dash else ''
        s.p.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="{sw}"{d}/>')
    def circ(s,x,y,r,fill='#e1eef1',stroke='#1b8a9a'):
        s.p.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="1.2"/>')
    def poly(s,pts,fill='none',stroke='#0f5d6e',sw=1.6):
        s.p.append(f'<polyline points="{" ".join(f"{a},{b}" for a,b in pts)}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')
    def save(s,name):
        out=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {s.w} {s.h}" width="{s.w}" height="{s.h}">'+''.join(s.p)+'</svg>'
        open(f'/tmp/v1/figs/{name}.svg','w',encoding='utf-8').write(out)
