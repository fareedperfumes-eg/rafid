HEAD = r"""<!doctype html><html dir="rtl"><head><meta charset="utf-8">
<style>html,body{margin:0;background:#0B1622}canvas{display:block}</style></head>
<body><canvas id="c" width="1920" height="1080"></canvas>
<script src="../engine.js"></script>
<script src="../layout.js"></script>
<script src="../drawlib.js"></script>
<script>
const c=document.getElementById('c'), ctx=c.getContext('2d');
const META={series:'مَجْرَى · شبكات الري · ir-s1',ep:'ir-s1 · __EP__',
 title:'__TITLE__',en:'__EN__',
 src:'__SRC__',src2:'__SRC2__',
 next:{label:'الحلقة الجاية',title:'__NEXT__'}};
const BG='#0B1622', CARD='#132437', GOLD='#D6A756', TQ='#4FC3C0', WH='#F6F3EC', SOFT='#9AB0C2';
let _db=null;
// --- screen rule: Latin digits only, numeric runs isolated LTR inside RTL lines ---
const _TXT=txt;
function fixNums(s){
  if(typeof s!=='string')return s;
  s=s.replace(/[\u0660-\u0669]/g,d=>String(d.charCodeAt(0)-0x0660)).replace(/\u066B/g,'.').replace(/\u066A/g,'%');
  if(!/[A-Za-z0-9]/.test(s)) return s;
  const T='[A-Za-z0-9\\u00B2\\u00B3\\u00B5\\u00B0%][A-Za-z0-9\\u0027\\u2019_\\u00B2\\u00B3\\u00B5\\u00B0%.,:\\/\\u2013-]*', R=new RegExp(T+'(?: (?:[\\u00D7\\u00F7=+\\u2212] )?'+T+')*','g');
  return s.replace(R,m=>{const t=m.replace(/[.,:+\/\u2013\u2212-]+$/,'');return t?('\u2066'+t+'\u2069'+m.slice(t.length)):m;});
}
txt=function(ctx,s,x,y,o){return _TXT(ctx,fixNums(s),x,y,Object.assign({},o,{iso:false,family:((o&&o.family)||AR)+",'Noto Sans'"}));};
function _capDup(cn,ct,tt){
  if(!cn) return true;
  if(tt===cn) return true;
  if(ct.indexOf(cn)>=0) return true;
  if(typeof _nearDup==='function' && _nearDup(cn,ct)) return true;
  return false;
}

function darkBg(){
  if(_db){ctx.drawImage(_db,0,0);return;}
  const off=document.createElement('canvas');off.width=1920;off.height=1080;
  const g=off.getContext('2d'); g.fillStyle=BG;g.fillRect(0,0,1920,1080);
  const rg=g.createRadialGradient(960,420,120,960,560,1300);
  rg.addColorStop(0,'rgba(214,167,86,0.10)');rg.addColorStop(1,'rgba(11,22,34,0)');
  g.fillStyle=rg;g.fillRect(0,0,1920,1080);
  g.strokeStyle='rgba(214,167,86,0.07)';g.lineWidth=1;
  for(let y=0;y<1080;y+=72){g.beginPath();g.moveTo(0,y);g.lineTo(1920,y);g.stroke();}
  _db=off; ctx.drawImage(_db,0,0);
}
function card(x,y,w,h,a,accent){
  if(a<=0.01)return;
  ctx.save();ctx.globalAlpha=ctx.globalAlpha*a;
  rrect(ctx,x,y,w,h,22,CARD,accent||'rgba(214,167,86,0.45)',2.5);
  ctx.restore();
}
function topBar(i,total){
  txt(ctx,META.series,1840,64,{size:24,weight:600,family:ARB,color:SOFT,align:'right'});
  ctx.save();ctx.beginPath();ctx.arc(96,80,42,0,Math.PI*2);ctx.lineWidth=3;ctx.strokeStyle=GOLD;ctx.stroke();ctx.restore();
  num(ctx,META.ep.split('·').pop().trim(),96,90,{size:28,weight:700,color:WH});
  let ts=46; const tw=measure(ctx,META.title,ts,700,AR); if(tw>980) ts=Math.floor(ts*980/tw);
  txt(ctx,META.title,1840,164,{size:ts,weight:700,color:WH,align:'right'});
  // EN_FIT: العنوان الإنجليزي يصغّر نفسه لحد ما يدخل الكادر (مفيش قص ولا بتر)
  (function(){ let sz=18, ls=5;
    const wOf=s=>{ctx.save();ctx.font="600 "+s+"px 'Noto Sans'";try{ctx.letterSpacing=(ls*sz/18).toFixed(2)+'px';}catch(e){}
      const w=ctx.measureText(String(META.en||'')).width;ctx.restore();return w;};
    const limit=1840-170;
    while(sz>8 && wOf(sz)>limit) sz-=1;
    num(ctx,META.en,1840,204,{size:sz,weight:600,color:GOLD,align:'right',ls:Math.max(1,Math.round(ls*sz/18))});
  })();
}
function cap(t,a){
  if(a<=0.01)return;
  const maxW=1700; let size=52;
  const w=measure(ctx,t,size,700,AR);
  if(w>maxW) size=Math.max(30,Math.floor(size*maxW/w));
  txt(ctx,t,960,984,{size,weight:700,color:WH,alpha:a});
}
function row(xr,y,text,color,a,size,minX){
  if(a<=0.01)return;
  let sz=size||34;
  const leftB = (minX==null) ? (xr>1200 ? 985 : 90) : minX;
  const maxW = Math.max(240, xr - leftB - 10);
  const w=t=>measure(ctx,t,sz,700,AR);
  if(w(text)<=maxW){ txt(ctx,text,xr,y,{size:sz,weight:700,family:AR,color:color||WH,align:'right',alpha:a}); return; }
  while(sz>26 && w(text)>maxW) sz-=1;
  if(w(text)<=maxW){ txt(ctx,text,xr,y,{size:sz,weight:700,family:AR,color:color||WH,align:'right',alpha:a}); return; }
  const words=String(text).split(/\s+/);
  const wrapAt=z=>{ const W=t=>measure(ctx,t,z,700,AR); const ls=[]; let cur='';
    for(const wd of words){ const t=cur?cur+' '+wd:wd; if(W(t)>maxW && cur){ ls.push(cur); cur=wd; } else cur=t; }
    if(cur) ls.push(cur); return ls; };
  const isWid=ls=>ls.length>1 && ls[ls.length-1].split(/\s+/).filter(Boolean).length===1;
  const fixWid=ls=>{ if(!isWid(ls)) return ls;
    const a=ls[ls.length-2].split(/\s+/).filter(Boolean);
    if(a.length<=2) return ls;
    ls[ls.length-2]=a.slice(0,-1).join(' ');
    ls[ls.length-1]=a[a.length-1]+' '+ls[ls.length-1];
    return ls; };
  let lines=fixWid(wrapAt(sz,maxW));
  // WIDOW_MAX3: الحل الأول إعادة توزيع؛ الصغر درجة واحدة بس وكحل أخير — مفيش تصغير تدريجي
  if(isWid(lines) || lines.length>3){
    const z2=Math.max(24, sz-2);
    if(z2<sz){ const l2=fixWid(wrapAt(z2,maxW));
      if((!isWid(l2) && l2.length<=3) || (lines.length>3 && l2.length<lines.length)){ sz=z2; lines=l2; } }
  }
  lines.forEach((ln,k)=>txt(ctx,ln,xr,y+k*44,{size:sz,weight:700,family:AR,color:color||WH,align:'right',alpha:a}));
  return lines.length;
}
function sub(xr,y,text,a,minX){
  if(a<=0.01)return;
  let sz=26, t=String(text);
  if(minX!=null){
    const maxW = Math.max(120, xr - minX - 10);
    while(sz>18 && measure(ctx,t,sz,600,ARB)>maxW) sz-=1;
    if(measure(ctx,t,sz,600,ARB)>maxW){
      while(t.length>4 && measure(ctx,t+'…',sz,600,ARB)>maxW) t=t.slice(0,-1);
      t+='…';
    }
  }
  // SUB_BB: سطر الـsub لونه SOFT وقياس البكسل بيعديه (تحت ١٢٠ سطوع) — نسجّل حدوده بإيدينا
  const wS=measure(ctx,t,sz,600,ARB);
  if(typeof markBB==='function') markBB(xr-wS, y-sz, wS, sz+10);
  txt(ctx,t,xr,y,{size:sz,weight:600,family:ARB,color:SOFT,align:'right',alpha:a});
}
function eqRow(y,sign,numTxt,arTxt,color,a,size){
  if(a<=0.01)return;
  const XR=1790, gap=16, MAXW=805;
  let sz=size||48;
  const wS=z=>measure(ctx,sign,z,700,LA), wN=z=>measure(ctx,numTxt,z,700,LA), wA=z=>measure(ctx,arTxt,z,700,AR);
  const wOf=z=>wA(z)+wS(z)+wN(z)+gap*2;
  while(sz>40 && wOf(sz)>MAXW) sz-=2;
  if(wOf(sz)<=MAXW){
    let x=XR;
    txt(ctx,arTxt,x,y,{size:sz,weight:700,family:AR,color:color,align:'right',alpha:a}); x-=wA(sz)+gap;
    txt(ctx,sign,x,y,{size:sz,weight:700,family:LA,color:color,align:'right',dir:'ltr',alpha:a}); x-=wS(sz)+gap;
    txt(ctx,numTxt,x,y,{size:sz,weight:700,family:LA,color:color,align:'right',dir:'ltr',alpha:a});
    return;
  }
  txt(ctx,arTxt,XR,y,{size:sz,weight:700,family:AR,color:color,align:'right',alpha:a});
  let x=XR, yy=y+52;
  txt(ctx,sign,x,yy,{size:sz,weight:700,family:LA,color:color,align:'right',dir:'ltr',alpha:a}); x-=wS(sz)+gap;
  txt(ctx,numTxt,x,yy,{size:sz,weight:700,family:LA,color:color,align:'right',dir:'ltr',alpha:a});
}
function rowc(y,text,color,a,size){
  if(a<=0.01)return;
  let sz=size||34;
  const CX=960, maxW=1640;
  const w=t=>measure(ctx,t,sz,700,AR);
  if(w(text)>maxW){
    const words=String(text).split(/\s+/), lines=[]; let cur='';
    for(const wd of words){ const t=cur?cur+' '+wd:wd; if(w(t)>maxW && cur){ lines.push(cur); cur=wd; } else cur=t; }
    if(cur) lines.push(cur);
    lines.slice(0,4).forEach((ln,k)=>txt(ctx,ln,CX,y+k*62,{size:sz,weight:700,family:AR,color:color||WH,align:'center',alpha:a}));
    return;
  }
  txt(ctx,text,CX,y,{size:sz,weight:700,family:AR,color:color||WH,align:'center',alpha:a});
}
function subc(y,text,a){
  if(a<=0.01)return;
  txt(ctx,text,960,y,{size:26,weight:600,family:ARB,color:SOFT,align:'center',alpha:a});
}
function box(x,y,w,h,label,color,a,size){
  if(window.markBB) window.markBB(x,y,w,h);
  card(x,y,w,h,a,color);
  txt(ctx,label,x+w/2,y+h/2+((size||32)*0.35),{size:size||32,weight:700,family:AR,color:color||WH,alpha:a});
}
function divider(a){
  if(a<=0.01)return;
  ctx.save();ctx.globalAlpha=ctx.globalAlpha*a*0.35;
  ctx.beginPath();ctx.moveTo(975,300);ctx.lineTo(975,770);ctx.lineWidth=2;ctx.strokeStyle='rgba(214,167,86,0.8)';ctx.stroke();ctx.restore();
}
function dots(idx,total){
  const w=44,gap=12,tot=total*w+(total-1)*gap,x0=960-tot/2,y=1038;
  for(let i=0;i<total;i++){ctx.save();ctx.globalAlpha=(i===idx?1:0.28);
    rrect(ctx,x0+i*(w+gap),y,w,7,3.5,i<=idx?WH:SOFT,null);ctx.restore();}
}
function bar(x,y,w,h,frac,color,a,label){
  if(window.markBB) window.markBB(x,y,w,h);
  ctx.save();ctx.globalAlpha=ctx.globalAlpha*a;
  rrect(ctx,x,y,w,h,8,'rgba(246,243,236,0.10)',null);
  rrect(ctx,x,y,w*frac,h,8,color,null);
  ctx.restore();
  if(label) txt(ctx,label,x+w+18,y+h*0.72,{size:26,weight:700,family:ARB,color:color,align:'right',alpha:a});
}
// --- diagram helpers ---
function rectFill(x,y,w,h,fill,stroke,a){
  if(window.markBB) window.markBB(x,y,w,h);
  ctx.save();ctx.globalAlpha=ctx.globalAlpha*(a==null?1:a);
  rrect(ctx,x,y,w,h,8,fill,stroke||null,3);ctx.restore();
}
function lbl(t,x,y,color,size,a,align){
  txt(ctx,t,x,y,{size:size||26,weight:700,family:ARB,color:color||WH,alpha:(a==null?1:a),align:align||'center'});
}
function line2(x1,y1,x2,y2,color,w,a){
  if(window.markBB) window.markBB(Math.min(x1,x2),Math.min(y1,y2),Math.abs(x2-x1),Math.abs(y2-y1));
  ctx.save();ctx.globalAlpha=ctx.globalAlpha*(a==null?1:a);
  ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineWidth=w||4;ctx.strokeStyle=color;ctx.lineCap='round';ctx.stroke();ctx.restore();
}
function dash(x1,y1,x2,y2,color,w,a){
  if(window.markBB) window.markBB(Math.min(x1,x2),Math.min(y1,y2),Math.abs(x2-x1),Math.abs(y2-y1));
  ctx.save();ctx.globalAlpha=ctx.globalAlpha*(a==null?1:a);ctx.setLineDash([12,12]);
  ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineWidth=w||3;ctx.strokeStyle=color;ctx.stroke();ctx.restore();
}
function arw(x1,y1,x2,y2,color,w,head,a){
  if(window.markBB){ const hd=head||16;
    window.markBB(Math.min(x1,x2)-hd,Math.min(y1,y2)-hd,Math.abs(x2-x1)+2*hd,Math.abs(y2-y1)+2*hd); }
  ctx.save();ctx.globalAlpha=ctx.globalAlpha*(a==null?1:a);
  arrow(ctx,x1,y1,x2,y2,color,w||5,head||16);ctx.restore();
}
"""

FOOT = r"""
// --- بوابة الأشكال الفاضية: مستطيل جواه تسمية ومفيش أي رسم جواه = متترسمش (التسمية تفضل نص عادي) ---
function _gateEmptyShapes(){
  const INK=/\b(line2|line|dash|arw|arrow|bar|dots|divider|poly|curve|grid|axes|rrect|roundRect|rect|strokeRect|srect|circle|cir|ellipse|polygon|path|paper|chip|stamp|rule|sline|arc|arcTo|moveTo|lineTo|fillRect|drawImage|fill|stroke|quadraticCurveTo|bezierCurveTo)\s*\(/;
  SCENES.forEach(function(s){
    var src=''; try{src=s.draw.toString();}catch(e){return;}
    if(INK.test(src)) return;
    var orig=s.draw;
    s.draw=function(p){
      var b=window.box, rf=window.rectFill, rre=window.rrect;
      window.box=function(x,y,w,h,label,color,a,size){
        if(typeof lbl==='function') lbl(label,x+w/2,y+h/2+((size||32)*0.35),color,size||32,a,'center');
      };
      window.rectFill=function(){}; window.rrect=function(){};
      try{ return orig.call(this,p); } finally { window.box=b; window.rectFill=rf; window.rrect=rre; }
    };
  });
}
window.renderFrame=(i,t)=>{
  if(!window._shapeGate){window._shapeGate=1;_gateEmptyShapes();}
  const s=SCENES[i], dur=s.dur;
  if(!_BB[i]){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,1920,1080);measureScene(i);}
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,1920,1080);
  darkBg(); topBar(i,SCENES.length);
  srcLine(ctx,META.src,1840,872,{size:26,weight:700,family:ARB,color:'rgba(246,243,236,0.92)',maxW:1600});
  srcLine(ctx,META.src2,1840,906,{size:24,weight:700,family:ARB,color:'rgba(214,167,86,0.95)',maxW:1600});
  ctx.save();ctx.globalAlpha=0.55;sline(ctx,130,918,1840,918,11,{w:2.5,color:GOLD,jit:1});ctx.restore();
  drawSceneInPanel(s,i,clamp(t/dur),t,dur);
  // CAP_DUP: الكابشن اللي هو نفسه نص الكارت مش بيتكرر على الشاشة
  (function(){ const ct=(window.__CARDTXT&&window.__CARDTXT[i])||'';
    const cn=String(s.caption||'').replace(/[\u2066\u2069]/g,'').replace(/\s+/g,' ').trim();
    const tt=String(META.title||'').replace(/[\u2066\u2069]/g,'').replace(/\s+/g,' ').trim();
    if(!_capDup(cn,ct,tt)) cap(s.caption,eo(seg(t,0.05,0.45))); })();
  dots(i,SCENES.length);
};
window.META=META; window.SCENES=SCENES;
</script></body></html>
"""
