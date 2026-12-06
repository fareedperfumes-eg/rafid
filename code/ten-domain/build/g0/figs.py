# -*- coding: utf-8 -*-
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
matplotlib.rcParams["font.family"]=["DejaVu Sans","Noto Naskh Arabic"]
import matplotlib.patches as mp
from matplotlib.font_manager import FontProperties
import arabic_reshaper
from bidi.algorithm import get_display
import math, os

FP = FontProperties(family=["DejaVu Sans","Noto Naskh Arabic"])
def ar(t): return get_display(arabic_reshaper.reshape(t))
def L(t): return t  # latin runs kept as is

def canal_section(path):
    fig,ax=plt.subplots(figsize=(7.2,3.4),dpi=220)
    b,z,y=5.0,1.5,1.791
    pts=[(-b/2-z*y,y),(-b/2,0),(b/2,0),(b/2+z*y,y)]
    ax.fill([p[0] for p in pts]+[pts[0][0]],[p[1] for p in pts]+[pts[0][1]],
            facecolor="#dff0f3",edgecolor="#0f4c5c",lw=2)
    ax.fill([p[0] for p in pts]+[pts[0][0]],[p[1] for p in pts]+[pts[0][1]],
            facecolor="#dff0f3",alpha=0.9)
    ax.plot([-b/2-z*y,b/2+z*y],[y,y],color="#12596b",lw=1)
    ax.annotate("",xy=(-b/2,-0.18),xytext=(b/2,-0.18),arrowprops=dict(arrowstyle="<->",color="#a63a2a",lw=1.2))
    ax.text(0,-0.42,ar("عرض القاع")+"  b = 5.0 m",ha="center",fontproperties=FP,fontsize=9,color="#a63a2a")
    ax.annotate("",xy=(-b/2-0.15,0),xytext=(-b/2-0.15,y),arrowprops=dict(arrowstyle="<->",color="#0f4c5c",lw=1.2))
    ax.text(-b/2-0.5,y/2,ar("العمق y"),ha="center",va="center",rotation=90,fontproperties=FP,fontsize=9,color="#0f4c5c")
    ax.text(b/2+z*y+0.15,y/2,ar("الميل الجانبي")+"  1.5H : 1V",ha="left",va="center",fontproperties=FP,fontsize=9,color="#1d2a2e")
    ax.set_xlim(-b/2-z*y-1.4,b/2+z*y+2.2); ax.set_ylim(-0.6,y+0.9)
    ax.set_aspect("equal"); ax.axis("off")
    fig.tight_layout(pad=0.2); fig.savefig(path,bbox_inches="tight",facecolor="white"); plt.close(fig)

def specific_energy(path,Q=10.0,b=5.0,z=1.5):
    fig,ax=plt.subplots(figsize=(6.6,3.6),dpi=220)
    ys=[0.05+i*0.01 for i in range(1,300)]
    Es=[]; 
    for y in ys:
        A=b*y+z*y*y; V=Q/A; Es.append(y+V*V/(2*9.81))
    ax.plot(Es,ys,color="#0f4c5c",lw=2)
    ax.axhline(0.690,color="#a63a2a",ls="--",lw=1)
    ax.plot([min(Es)],[0.690],"o",color="#a63a2a")
    ax.text(min(Es)+0.15,0.80,ar("العمق الحرج")+"  yc = 0.69 m",fontproperties=FP,fontsize=9,color="#a63a2a")
    ax.text(min(Es)+0.9,0.35,ar("سريان سريع (Fr>1)"),fontproperties=FP,fontsize=8.5,color="#5c6b70")
    ax.text(min(Es)+0.9,2.2,ar("سريان هادئ (Fr<1)"),fontproperties=FP,fontsize=8.5,color="#5c6b70")
    ax.set_xlabel(ar("الطاقة النوعية (متر)"),fontproperties=FP,fontsize=9)
    ax.set_ylabel(ar("العمق (متر)"),fontproperties=FP,fontsize=9)
    ax.set_xlim(0.6,3.2); ax.set_ylim(0,3.0); ax.grid(alpha=0.25)
    for t in ax.get_xticklabels()+ax.get_yticklabels(): t.set_fontproperties(FP)
    fig.tight_layout(pad=0.3); fig.savefig(path,bbox_inches="tight",facecolor="white"); plt.close(fig)

if __name__=="__main__":
    canal_section("fig_canal.png"); specific_energy("fig_energy.png"); print("ok", os.path.getsize("fig_canal.png"), os.path.getsize("fig_energy.png"))
