// drawlib.js — أشكال أولية بسيطة للمولّد. كل شكل بياخد (ctx, spec, alpha) ويرسم جوه مستطيل.
// الأشكال: box · arrow · bar · axis · flow · compare · grid · numberline · table · level
(function(){
  const ARf = (typeof AR!=='undefined')?AR:"'Noto Kufi Arabic'";
  const ARBf= (typeof ARB!=='undefined')?ARB:"'Noto Sans Arabic'";
  const WHc = (typeof WH!=='undefined')?WH:'#fff';
  const SFc = (typeof SOFT!=='undefined')?SOFT:'#9fb3c8';
  const GDc = (typeof GOLD!=='undefined')?GOLD:'#d9a94a';
  function T(ctx,s,x,y,size,color,align,weight,family){
    ctx.save();
    ctx.globalAlpha=(ctx.globalAlpha);
    ctx.fillStyle=color||WHc;
    ctx.textAlign=align||'center';
    ctx.textBaseline='middle';
    ctx.font=(weight||600)+' '+size+'px '+(family||ARf);
    ctx.fillText(String(s),x,y);
    ctx.restore();
  }
  function frame(ctx,r,color,lw){
    ctx.save();ctx.strokeStyle=color||GDc;ctx.lineWidth=lw||2;ctx.globalAlpha=(ctx.globalAlpha);
    ctx.strokeRect(r.x,r.y,r.w,r.h);ctx.restore();
  }
  function head(ctx,x,y,ang,size,color){
    ctx.save();ctx.fillStyle=color||WHc;ctx.translate(x,y);ctx.rotate(ang);
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-size,-size*0.45);ctx.lineTo(-size,size*0.45);ctx.closePath();ctx.fill();ctx.restore();
  }
  const D={
    box(ctx,s,a){ const r=s; ctx.save();ctx.globalAlpha=a;
      ctx.fillStyle=s.fill||'rgba(24,38,56,.85)';ctx.fillRect(r.x,r.y,r.w,r.h);
      ctx.strokeStyle=s.color||GDc;ctx.lineWidth=2;ctx.strokeRect(r.x,r.y,r.w,r.h);
      ctx.restore(); if(s.label) T(ctx,s.label,r.x+r.w/2,r.y+r.h/2,s.size||34,s.color||WHc,'center',700);
      if(s.sub) T(ctx,s.sub,r.x+r.w/2,r.y+r.h-28,22,SFc,'center',600,ARBf);
    },
    arrow(ctx,s,a){ ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=s.color||WHc;ctx.lineWidth=s.lw||4;
      ctx.beginPath();ctx.moveTo(s.x1,s.y1);
      if(s.cx!=null&&s.cy!=null){ctx.quadraticCurveTo(s.cx,s.cy,s.x2,s.y2);}else{ctx.lineTo(s.x2,s.y2);}
      ctx.stroke();ctx.restore();
      const ang=Math.atan2(s.y2-(s.cy!=null?s.cy:s.y1), s.x2-(s.cx!=null?s.cx:s.x1));
      head(ctx,s.x2,s.y2,ang,s.head||16,s.color||WHc);
      if(s.label) T(ctx,s.label,(s.x1+s.x2)/2+(s.lx||0),(s.y1+s.y2)/2+(s.ly||0),s.size||28,s.color||WHc,'center',700);
    },
    level(ctx,s,a){ // سطحين ماء + سهم فرق المنسوب
      ctx.save();ctx.globalAlpha=a;
      const x0=s.x||160,x1=(s.x||160)+(s.w||720), ya=s.ya, yb=s.yb;
      ctx.strokeStyle=s.color||'#3ea0c8';ctx.lineWidth=5;
      ctx.beginPath();ctx.moveTo(x0,ya);ctx.lineTo(x1,ya);ctx.stroke();
      ctx.beginPath();ctx.moveTo(x0,yb);ctx.lineTo(x1,yb);ctx.stroke();
      if(s.mid){ctx.fillStyle='rgba(20,60,80,.35)';ctx.fillRect(x0,yb,x1-x0,140);}
      ctx.restore();
      D.arrow(ctx,{x1:x0-10,y1:ya,x2:x0-10,y2:yb,color:s.color||'#3ea0c8',lw:3,head:14},a);
      T(ctx,s.dh||'Δh',x0-46,(ya+yb)/2,30,WHc,'center',700);
      if(s.labelA) T(ctx,s.labelA,x1+8,ya,24,SFc,'left',600,ARBf);
      if(s.labelB) T(ctx,s.labelB,x1+8,yb,24,SFc,'left',600,ARBf);
      if(s.pipe){ D.box(ctx,{x:s.pipe.x,y:s.pipe.y,w:s.pipe.w,h:s.pipe.h,label:s.pipe.label,size:24,color:GDc},a); }
    },
    bar(ctx,s,a){ // شريط مقسّم بخانات مسمّاة
      const r={x:s.x,y:s.y,w:s.w,h:s.h||64}; const cells=s.cells||[];
      ctx.save();ctx.globalAlpha=a;
      let cx=r.x;
      const tot=cells.reduce((p,c)=>p+(c.w||1),0);
      cells.forEach((c,i)=>{ const w=r.w*((c.w||1)/tot);
        ctx.fillStyle=c.color||(i%2?'rgba(40,70,100,.85)':'rgba(28,52,78,.85)');
        ctx.fillRect(cx,r.y,w-3,r.h);
        ctx.strokeStyle=GDc;ctx.lineWidth=2;ctx.strokeRect(cx,r.y,w-3,r.h);
        cx+=w; });
      ctx.restore();
      cx=r.x;
      cells.forEach((c,i)=>{ const w=r.w*((c.w||1)/tot);
        if(c.label) T(ctx,c.label,cx+w/2,r.y+r.h/2,26,WHc,'center',700);
        if(c.sub) T(ctx,c.sub,cx+w/2,r.y+r.h+26,20,SFc,'center',600,ARBf);
        cx+=w; });
      if(s.title) T(ctx,s.title,r.x+r.w/2,r.y-34,26,SFc,'center',600,ARBf);
    },
    axis(ctx,s,a){ // محور بعلامات
      ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=WHc;ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x+(s.w||700),s.y);ctx.stroke();ctx.restore();
      D.arrow(ctx,{x1:s.x+(s.w||700)-6,y1:s.y,x2:s.x+(s.w||700),y2:s.y,head:12},a);
      (s.ticks||[]).forEach((t,i,n)=>{ const x=s.x+(s.w||700)*(i/(Math.max(1,n.length-1)));
        ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=WHc;ctx.lineWidth=2;
        ctx.beginPath();ctx.moveTo(x,s.y-10);ctx.lineTo(x,s.y+10);ctx.stroke();ctx.restore();
        T(ctx,t.label!=null?t.label:t,x,s.y+40,24,SFc,'center',600,ARBf); });
      if(s.title) T(ctx,s.title,s.x+(s.w||700)/2,s.y-56,26,SFc,'center',600,ARBf);
    },
    flow(ctx,s,a){ // سلسلة صناديق بأسهم + سهم رجوع اختياري
      const steps=s.steps||[], n=steps.length, gap=s.gap||24;
      const vertical=!!s.vertical;
      const bw=vertical?(s.w||700):((s.w||700)-2*gap)/3;
      const bh=s.h||100, x0=s.x||160, y0=s.y||320;
      const pos=steps.map((st,i)=> vertical
        ? {x:x0, y:y0+i*(bh+gap), w:bw, h:bh}
        : {x:x0+(i%3)*(bw+gap), y:y0+Math.floor(i/3)*(bh+gap), w:bw, h:bh});
      pos.forEach((p,i)=>{
        D.box(ctx,{x:p.x,y:p.y,w:p.w,h:p.h,label:(s.num!==false?(i+1)+'. ':'')+steps[i],size:s.size||26},a);
        if(i<n-1){
          if(vertical) D.arrow(ctx,{x1:p.x+p.w/2,y1:p.y+p.h,x2:p.x+p.w/2,y2:pos[i+1].y-2,head:10},a);
          else D.arrow(ctx,{x1:p.x-2,y1:p.y+p.h/2,x2:pos[i+1].x+pos[i+1].w+2,y2:p.y+p.h/2,head:10},a);
        }
      });
      if(s.back && n>=2){ // سهم رجوع من الأخير للتاني
        const b=pos[n-1], t=pos[1];
        if(vertical){
          D.arrow(ctx,{x1:b.x+b.w-30,y1:b.y+b.h/2,x2:t.x+b.w-30,y2:t.y+t.h/2,
                       cx:b.x+b.w+70,cy:(b.y+t.y)/2,color:s.backColor||GDc,lw:3,head:14},a);
          if(s.backLabel) T(ctx,s.backLabel,b.x+b.w+70,(b.y+t.y)/2-26,20,GDc,'left',600,ARBf);
        } else {
          D.arrow(ctx,{x1:b.x+b.w/2,y1:b.y+b.h,x2:t.x+t.w/2,y2:t.y+t.h+6,
                       cx:(b.x+t.x)/2,cy:b.y+b.h+70,color:s.backColor||GDc,lw:3,head:14},a);
          if(s.backLabel) T(ctx,s.backLabel,(b.x+t.x)/2,b.y+b.h+96,20,GDc,'center',600,ARBf);
        }
      }
    },
    compare(ctx,s,a){ // اتنين جنب بعض بفرق مظلّل
      const l=s.left,r2=s.right,w=s.w||320,h=s.h||220,y=s.y||320;
      D.box(ctx,{x:(s.x||160),y:y,w:w,h:h,label:l.label,sub:l.sub,color:l.color},a);
      D.box(ctx,{x:(s.x||160)+w+90,y:y,w:w,h:h,label:r2.label,sub:r2.sub,color:r2.color},a);
      if(s.note) T(ctx,s.note,(s.x||160)+w+45,y+h+44,26,SFc,'center',600,ARBf);
    },
    grid(ctx,s,a){ // شبكة بخلايا مظلّلة
      const rows=s.rows||3, cols=s.cols||4, cw=(s.w||600)/cols, ch=(s.h||300)/rows;
      for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
        const on=(s.on||[]).some(([rr,cc])=>rr===r&&cc===c);
        D.box(ctx,{x:(s.x||160)+c*cw,y:(s.y||320)+r*ch,w:cw-6,h:ch-6,fill:on?'rgba(62,160,200,.45)':'rgba(24,38,56,.7)',color:on?'#3ea0c8':'#2a4560',size:20,label:(s.labels&&s.labels[r]&&s.labels[r][c])||''},a);
      }
    },
    numberline(ctx,s,a){ // نقطة/مدى على خط
      D.axis(ctx,{x:s.x,y:s.y,w:s.w,ticks:s.ticks,title:s.title},a);
      (s.marks||[]).forEach(m=>{ const x=(s.x||160)+(s.w||700)*m.at;
        ctx.save();ctx.globalAlpha=a;ctx.fillStyle=m.color||GDc;ctx.beginPath();ctx.arc(x,s.y,10,0,Math.PI*2);ctx.fill();ctx.restore();
        if(m.label) T(ctx,m.label,x,s.y-40,24,WHc,'center',700); });
    },
    table(ctx,s,a){ // جدول صغير
      const head=s.head||[], rows=s.rows||[], cw=(s.w||640)/(head.length||1), rh=52;
      head.forEach((h,i)=>T(ctx,h,(s.x||160)+i*cw+cw/2,(s.y||320),26,GDc,'center',700));
      rows.forEach((row,ri)=>{ row.forEach((cell,ci)=>T(ctx,cell,(s.x||160)+ci*cw+cw/2,(s.y||320)+rh*(ri+1),24,WHc,'center',600,ARBf)); });
      ctx.save();ctx.globalAlpha=a;ctx.strokeStyle='#2a4560';ctx.lineWidth=1;
      for(let ri=0;ri<=rows.length;ri++){ctx.beginPath();ctx.moveTo((s.x||160),(s.y||320)+rh*ri-20);ctx.lineTo((s.x||160)+(s.w||640),(s.y||320)+rh*ri-20);ctx.stroke();}
      ctx.restore();
    }
  };
  function bboxOf(s){
    const xs=[],ys=[];
    if(s.x!=null){xs.push(s.x,s.x+(s.w||0));}
    if(s.x1!=null){xs.push(s.x1,s.x2);}
    if(s.y!=null){ys.push(s.y,s.y+(s.h||0));}
    if(s.y1!=null){ys.push(s.y1,s.y2);}
    if(s.cx!=null)xs.push(s.cx);
    if(s.cy!=null)ys.push(s.cy);
    if(s.pipe){xs.push(s.pipe.x,s.pipe.x+s.pipe.w);ys.push(s.pipe.y,s.pipe.y+s.pipe.h);}
    if(!xs.length||!ys.length)return null;
    const x0=Math.min.apply(null,xs),x1=Math.max.apply(null,xs);
    const y0=Math.min.apply(null,ys),y1=Math.max.apply(null,ys);
    return [x0,y0,x1-x0,y1-y0];
  }
  for(const k in D){ const f=D[k]; D[k]=function(ctx,s,a){
      if(window.markBB){ const b=bboxOf(s||{}); if(b) window.markBB(b[0],b[1],b[2],b[3]); }
      return f(ctx,s,a); }; }
  // eq: غلاف حوالين eqRow الموجود في القالب
  D.eq=function(ctx,s,a){
    if(window.markBB) window.markBB(s.x||160,s.y||420,s.w||740,(s.rows||[]).length*72+40);
    (s.rows||[]).forEach((r,i)=>{
      const y=(s.y||420)+i*72;
      if(typeof eqRow==='function') eqRow(y,r.sign||'=',r.num||'',r.label||'',r.color||GDc,a);
      else T(ctx,(r.sign||'')+' '+(r.num||'')+' '+(r.label||''),960,y,40,WHc,'center',700);
    });
  };
  window.DRAW=D;
})();
