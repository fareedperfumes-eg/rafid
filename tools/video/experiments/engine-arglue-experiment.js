// ---- MAJRA explainer engine (canvas, 1080x1920) ----
const W=1080, H=1920;
const PAL={paper:'#F6F0E4',grid:'rgba(36,31,26,0.075)',ink:'#241F1A',inkSoft:'rgba(36,31,26,0.5)',
  water:'#2E7F96',waterLt:'#A9CBD5',accent:'#B8533A',sand:'#E6D8BA',green:'#4C7A54',white:'#FFFCF5'};
const AR="'Noto Kufi Arabic'", ARB="'Noto Sans Arabic'", LA="'Noto Sans'";

function hash(n){const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);}
const rnd=s=>hash(s);
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const eo=t=>1-Math.pow(1-clamp(t),3);
const eio=t=>{t=clamp(t);return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
const seg=(p,a,b)=>clamp((p-a)/(b-a));

let _paperCache=null;
function paper(ctx){
  if(_paperCache){ctx.drawImage(_paperCache,0,0);return;}
  const off=document.createElement('canvas'); off.width=W; off.height=H;
  const g2=off.getContext('2d'); paperDraw(g2); _paperCache=off; ctx.drawImage(off,0,0);
}
function paperDraw(ctx){
  ctx.fillStyle='#FCFBF6'; ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='rgba(36,31,26,0.045)'; ctx.lineWidth=1;
  for(let x=60;x<W;x+=60){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
  for(let y=60;y<H;y+=60){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
  const g=ctx.createRadialGradient(W/2,700,200,W/2,900,1400);
  g.addColorStop(0,'rgba(255,255,255,0.55)');g.addColorStop(1,'rgba(120,95,60,0.07)');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
}
function sline(ctx,x1,y1,x2,y2,seed,o={}){
  const w=o.w??4, color=o.color??PAL.ink, jit=o.jit??1.8;
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
  const n=Math.max(2,Math.round(len/110));
  ctx.beginPath();
  for(let i=0;i<=n;i++){const t=i/n;const off=(i===0||i===n)?0:(rnd(seed+i*7.31)-0.5)*2*jit;
    const x=x1+dx*t+nx*off,y=y1+dy*t+ny*off; i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
  ctx.lineWidth=w;ctx.strokeStyle=color;ctx.lineCap='round';ctx.stroke();
}
function srect(ctx,x,y,w,h,seed,o={}){
  sline(ctx,x,y,x+w,y,seed,o); sline(ctx,x+w,y,x+w,y+h,seed+11,o);
  sline(ctx,x+w,y+h,x,y+h,seed+23,o); sline(ctx,x,y+h,x,y,seed+37,o);
}
function rrect(ctx,x,y,w,h,r,fill,stroke,lw=4){
  ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();} if(stroke){ctx.lineWidth=lw;ctx.strokeStyle=stroke;ctx.stroke();}
}
function isoWrap(s){
  if(typeof s!=='string') return s;
  if(!/[\u0600-\u06FF]/.test(s) || !/[A-Za-z]/.test(s)) return s;
  return s.replace(/[A-Za-z0-9\u00B5\u00B0%][A-Za-z0-9\u00B5\u00B0%.,:+\/\u2013\u2212-]*(?:[ ][A-Za-z0-9\u00B5\u00B0%][A-Za-z0-9\u00B5\u00B0%.,:+\/\u2013\u2212-]*)*/g, m=>'\u2066'+m+'\u2069');
}
function txt(ctx,s,x,y,o={}){
  const size=o.size??40,weight=o.weight??700,color=o.color??PAL.ink,align=o.align??'center',
    family=o.family??AR,dir=o.dir??'rtl',alpha=o.alpha??1,ls=o.ls??0;
  ctx.save();ctx.globalAlpha=ctx.globalAlpha*alpha;ctx.direction=dir;ctx.textAlign=align;ctx.textBaseline='alphabetic';
  ctx.font=`${weight} ${size}px ${family}`;ctx.fillStyle=color;
  if(ls){ctx.letterSpacing=ls+'px';}
  // ARGLUE: حرف عربي منفصل ملزوق بلاتيني/رقم بيتقري لاتيني في خط الكوفي — نرسمه هو بس بخط النسخ
  const str=o.iso===false?s:isoWrap(s);
  const parts=_arglue(str);
  if(!parts){ctx.fillText(str,x,y);ctx.restore();return;}
  let cx=x;
  for(const part of parts){
    const sz=part.alt?Math.round(size*1.3):size;
    ctx.font=`${weight} ${sz}px ${part.alt?ARB:family}`;
    ctx.fillText(part.t,cx,y);
    cx-=measure(ctx,part.t,sz,weight,part.alt?ARB:family);
  }
  ctx.restore();
}
// بيرجّع أجزاء النص لو فيه حرف عربي منفصل جنبه لاتيني/رقم — وإلا null (المسار القديم زي ما هو)
function _arglue(str){
  if(!/[\u0621-\u064A]/.test(str)) return null;
  if(!/[A-Za-z0-9\u0660-\u0669]/.test(str)) return null;
  const re=/(?:^|[\s\u2066-\u2069])(و)(?=$|[\s\u2066-\u2069])/g;
  let m,out=[],last=0,hit=false;
  while((m=re.exec(str))){
    const at=m.index+(m[1]?m[0].length-m[1].length:0);
    if(at>last) out.push({t:str.slice(last,at),alt:false});
    out.push({t:m[1]||m[2],alt:true});
    last=at+(m[1]||m[2]).length;
    hit=true;
    re.lastIndex=last;
  }
  if(!hit) return null;
  if(last<str.length) out.push({t:str.slice(last),alt:false});
  return out;
}
function num(ctx,s,x,y,o={}){txt(ctx,s,x,y,{...o,family:o.family??LA,dir:'ltr',weight:o.weight??700});}
function measure(ctx,s,size,weight,family){ctx.save();ctx.font=`${weight||700} ${size}px ${family||AR}`;const w=ctx.measureText(s).width;ctx.restore();return w;}
function header(ctx,series,code,alpha=1){
  txt(ctx,series,W-64,104,{size:26,weight:600,family:ARB,color:PAL.inkSoft,align:'right',alpha});
  num(ctx,code,64,104,{size:26,weight:600,color:PAL.inkSoft,align:'left',alpha});
}
function frameTop(ctx,meta,idx,total){
  txt(ctx,meta.series,W/2,84,{size:24,weight:600,family:ARB,color:PAL.inkSoft});
  txt(ctx,meta.title,W-96,192,{size:52,weight:700,color:PAL.ink,align:'right'});
  num(ctx,meta.en,W-96,234,{size:19,weight:600,color:PAL.inkSoft,align:'right',ls:5});
  const ar=n=>String(n).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
  ctx.save();ctx.beginPath();ctx.arc(116,180,52,0,Math.PI*2);
  ctx.lineWidth=3;ctx.strokeStyle='rgba(30,30,30,0.75)';ctx.stroke();ctx.restore();
  txt(ctx,ar(idx+1)+' / '+ar(total),116,192,{size:30,weight:700,family:ARB,color:PAL.ink});
}
function rule(ctx,y,alpha=1){ctx.save();ctx.globalAlpha=alpha;sline(ctx,64,y,W-64,y,99,{w:3,color:PAL.ink,jit:1.6});ctx.restore();}

function caption(ctx,text,alpha=1,y=1600){
  const size=64; const maxW=W-140;
  ctx.save();ctx.globalAlpha=alpha;
  let words=text.split(' '),lines=[],cur='';
  for(const w of words){const t=cur?cur+' '+w:w;
    if(measure(ctx,t,size,700,AR)>maxW&&cur){lines.push(cur);cur=w;}else cur=t;}
  if(cur)lines.push(cur);
  const lh=size*1.28;
  lines.forEach((l,i)=>txt(ctx,l,W/2,y+i*lh,{size,weight:700,color:PAL.ink}));
  ctx.restore();
  return lines.length;
}
function chip(ctx,x,y,ar,en,color=PAL.water,alpha=1,scale=1){
  if(alpha<=0.01)return;
  ctx.save();ctx.globalAlpha=ctx.globalAlpha*alpha;ctx.translate(x,y);ctx.scale(scale,scale);
  const wAr=measure(ctx,ar,30,700,ARB), wEn=measure(ctx,en,20,600,LA);
  const w=Math.max(wAr,wEn)+46, h=92;
  rrect(ctx,-w/2,-h/2,w,h,16,'rgba(255,252,245,0.92)',color,3.5);
  ctx.beginPath();ctx.moveTo(-w/2+16,-6);ctx.lineTo(w/2-16,-6);ctx.lineWidth=2;ctx.strokeStyle=color+'66';ctx.stroke();
  txt(ctx,ar,0,-14,{size:30,weight:700,family:ARB,color:PAL.ink});
  num(ctx,en,0,26,{size:20,weight:600,color,align:'center'});
  ctx.restore();
}
function drop(ctx,x,y,s,color=PAL.water,alpha=1){
  ctx.save();ctx.globalAlpha=ctx.globalAlpha*alpha;ctx.beginPath();
  ctx.moveTo(x,y-s); ctx.bezierCurveTo(x+s*0.95,y-s*0.15,x+s*0.72,y+s*0.78,x,y+s*0.78);
  ctx.bezierCurveTo(x-s*0.72,y+s*0.78,x-s*0.95,y-s*0.15,x,y-s);
  ctx.fillStyle=color;ctx.fill();ctx.restore();
}
function arrow(ctx,x1,y1,x2,y2,color,w=5,head=16){
  sline(ctx,x1,y1,x2,y2,Math.round(x1+y1),{w,color});
  const a=Math.atan2(y2-y1,x2-x1);
  ctx.save();ctx.beginPath();ctx.moveTo(x2,y2);
  ctx.lineTo(x2-head*Math.cos(a-0.42),y2-head*Math.sin(a-0.42));
  ctx.lineTo(x2-head*Math.cos(a+0.42),y2-head*Math.sin(a+0.42));
  ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.restore();
}
function progress(ctx,idx,total,alpha=1){
  const y=1852,w=54,gap=14,tot=total*w+(total-1)*gap,x0=W/2-tot/2;
  for(let i=0;i<total;i++){ctx.save();ctx.globalAlpha=alpha*(i===idx?1:0.28);
    rrect(ctx,x0+i*(w+gap),y,w,7,3.5,i<=idx?PAL.ink:PAL.inkSoft,null);ctx.restore();}
}
function stamp(ctx,text,x,y,color=PAL.accent,alpha=1,rot=-0.06){
  if(alpha<=0.01)return;
  ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.rotate(rot);
  const w=measure(ctx,text,52,700,AR)+70,h=104;
  rrect(ctx,-w/2,-h/2,w,h,10,'rgba(184,83,58,0.06)',color,7);
  txt(ctx,text,0,18,{size:52,weight:700,color});
  ctx.restore();
}

// ---- source line (footer): per-segment direction, measured, never overflows ----
// السطر بيتقسم لسجلات عربي/لاتيني، وكل سجل بيترسم باتجاهه وموضعه محسوب من اليمين،
// والفاصل بين السجلات بيترسم زي ما هو (مسافة أو شرطة أو قوس) — مش بيتحسب مسافة عمياء.
function srcSegs(s){
  s=String(s||'');
  const isAR=ch=>/[\u0600-\u06FF\u0750-\u077F]/.test(ch);
  const isLAT=ch=>/[A-Za-z0-9]/.test(ch);
  const runs=[]; let cur='', dir=null;
  for(const ch of s){
    const d=isAR(ch)?'rtl':(isLAT(ch)?'ltr':(/[()\[\]\u00a7%\/\-]/.test(ch)&&dir?dir:'n')); // PARENS_GLUE
    if(dir && d!==dir){runs.push({t:cur,dir:dir});cur='';dir=d;}
    if(!dir)dir=d;
    cur+=ch;
  }
  if(cur)runs.push({t:cur,dir:dir});
  // rebuild separators aligned: seps[i] sits between segs[i] and segs[i+1]
  const out=[], sp=[];
  const order=[]; let lastDir=null, sepAcc='';
  for(const r of runs){
    if(r.dir==='n'){sepAcc+=r.t;continue;}
    if(lastDir!==null && r.dir!==lastDir){order.push({t:sepAcc,sep:true});sepAcc='';}
    else if(lastDir!==null){/* same dir merged below */}
    if(order.length && !order[order.length-1].sep && order[order.length-1].dir===r.dir){
      order[order.length-1].t+=sepAcc+r.t; sepAcc='';
    } else {
      if(sepAcc){order.push({t:sepAcc,sep:true});sepAcc='';}
      order.push({t:r.t,dir:r.dir});
    }
    lastDir=r.dir;
  }
  // NEUTRAL_GLUE: neutral في الآخر يتلزق بآخر مجموعة حقيقية (وإلا بيتقسم run لوحده)
  if(sepAcc){
    let k=order.length-1; while(k>=0&&order[k].sep)k--;
    if(k>=0) order[k].t+=sepAcc; else order.push({t:sepAcc,sep:true});
    sepAcc='';
  }
  return order.map(g=>g.sep?({t:g.t,dir:'ltr',sep:true}):({t:'\u2066'+g.t+'\u2069',dir:g.dir||'ltr',sep:false}));
}
function _cleanSrc(s){
  s=String(s||'');
  s=s.replace(/\u00a7{2,}/g,'\u00a7').replace(/\s*[|]\s*$/,'').replace(/\s{2,}/g,' ').trim();
  const parts=s.split(/\s*\u00b7\s*/), seen=new Set(), uniq=[];
  for(const p of parts){ const k=p.trim(); if(!k||seen.has(k)) continue; seen.add(k); uniq.push(k); }
  return uniq.join(' \u00b7 ');
}
function srcLine(ctx,s,xRight,y,o){
  s=_cleanSrc(s);
  o=o||{};
  const fam=o.family||ARB, weight=o.weight||700, color=o.color||'rgba(246,243,236,0.92)',
        maxW=o.maxW||1600, minSize=o.minSize||15;
  let parts=srcSegs(s);
  let size=o.size||26;
  const fontOf=sz=>`${weight} ${sz}px ${fam},'Noto Sans'`;
  const wOf=(g,sz)=>{ctx.save();ctx.font=fontOf(sz);ctx.direction=g.sep?'ltr':g.dir;const w=ctx.measureText(g.t).width;ctx.restore();return w;};
  const totalOf=sz=>parts.reduce((a,g)=>a+wOf(g,sz),0);
  let total=totalOf(size);
  while(size>minSize && total>maxW){size-=1;total=totalOf(size);}
  while(total>maxW && parts.filter(g=>!g.sep).length>1){
    let k=parts.length-1; while(k>=0 && parts[k].sep)k--; parts.splice(k,1);
    let j=parts.length-1; while(j>=0 && parts[j].sep)j--;
    if(j>=0)parts[j].t+='\u2026';
    total=totalOf(size);
  }
  ctx.save();ctx.globalAlpha=ctx.globalAlpha*(o.a==null?1:o.a);ctx.fillStyle=color;ctx.textBaseline='alphabetic';
  let x=xRight;const placed=[];
  for(const g of parts){
    const w=wOf(g,size);
    ctx.save();ctx.font=fontOf(size);ctx.direction=g.sep?'ltr':g.dir;ctx.textAlign='right';
    ctx.fillText(g.t,x,y);ctx.restore();
    placed.push({t:g.t,dir:g.sep?'sep':g.dir,xRight:x,w:w});
    x-=w;
  }
  ctx.restore();
  return {segs:placed,size:size,total:total,left:x};
}
