// qa-geo.js <ep> — فحص هندسي ونصي على اللي اترسم فعلًا:
// (١) كل شكل/نص لازم يكون جوه إطار المحتوى card(80,232,1760,604).
// (٢) نص أطول من الصندوق المخصص له (maxWidth) = فشل، مش قص صامت.
// (٣) حرف عربي ملزوق بحرف لاتيني = فشل (bidi بيكسر الترتيب).
// قائمة عناصر القالب مكتوبة صريحة هنا — مش مستنتجة من التكرار.
const puppeteer=require('puppeteer-core');
const FR={x0:80,y0:232,x1:1840,y1:836};
const TOL=6;
const TEMPLATE={
  rects:[[80,232,1760,604]],
  paths:[[975,300,975,770],[54,38,138,122],[130,917,1840,919]],
  progressBand:[1020,1045],
  textBands:[[0,0,1920,232],[0,836,1920,1080]],
};
(async()=>{
 const ep=process.argv[2]; const V=__dirname;
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
 const p=await b.newPage(); await p.setViewport({width:1920,height:1080});
 await p.goto('file://'+`${V}/videos/${ep}.html`,{waitUntil:'networkidle0'});
 await p.evaluate(async()=>{await document.fonts.ready;});
 const res=await p.evaluate((FR,TOL,TEMPLATE)=>{
  const P=CanvasRenderingContext2D.prototype;
  const near=(a,b)=>Math.abs(a-b)<=TOL;
  let out=[],txts=[],cur=null;
  const add=(t,x0,y0,x1,y1)=>out.push({t,x0:Math.round(x0),y0:Math.round(y0),x1:Math.round(x1),y1:Math.round(y1)});
  const o={fillRect:P.fillRect,strokeRect:P.strokeRect,arc:P.arc,beginPath:P.beginPath,moveTo:P.moveTo,lineTo:P.lineTo,stroke:P.stroke,fill:P.fill,fillText:P.fillText};
  P.fillRect=function(x,y,w,h){add('rect',Math.min(x,x+w),Math.min(y,y+h),Math.max(x,x+w),Math.max(y,y+h));return o.fillRect.apply(this,arguments);};
  P.strokeRect=function(x,y,w,h){add('rect',Math.min(x,x+w),Math.min(y,y+h),Math.max(x,x+w),Math.max(y,y+h));return o.strokeRect.apply(this,arguments);};
  P.beginPath=function(){cur=null;return o.beginPath.apply(this,arguments);};
  P.moveTo=function(x,y){cur=cur||{x0:x,y0:y,x1:x,y1:y};cur.x0=Math.min(cur.x0,x);cur.x1=Math.max(cur.x1,x);cur.y0=Math.min(cur.y0,y);cur.y1=Math.max(cur.y1,y);return o.moveTo.apply(this,arguments);};
  P.lineTo=function(x,y){cur=cur||{x0:x,y0:y,x1:x,y1:y};cur.x0=Math.min(cur.x0,x);cur.x1=Math.max(cur.x1,x);cur.y0=Math.min(cur.y0,y);cur.y1=Math.max(cur.y1,y);return o.lineTo.apply(this,arguments);};
  P.arc=function(cx,cy,r){cur=cur||{x0:cx-r,y0:cy-r,x1:cx+r,y1:cy+r};cur.x0=Math.min(cur.x0,cx-r);cur.x1=Math.max(cur.x1,cx+r);cur.y0=Math.min(cur.y0,cy-r);cur.y1=Math.max(cur.y1,cy+r);return o.arc.apply(this,arguments);};
  P.stroke=function(){if(cur)add('path',cur.x0,cur.y0,cur.x1,cur.y1);return o.stroke.apply(this,arguments);};
  P.fill=function(){if(cur)add('path',cur.x0,cur.y0,cur.x1,cur.y1);return o.fill.apply(this,arguments);};
  P.fillText=function(t,x,y,maxW){
    const w=this.measureText(t).width,a=this.textAlign;
    const l=a==='right'?x-w:a==='center'?x-w/2:x;
    txts.push({t:String(t),w:Math.round(w),maxW:maxW||0,x:Math.round(x),y:Math.round(y),l:Math.round(l)});
    add('text:'+String(t).replace(/[\u2066\u2069]/g,'').slice(0,24),l,y-14,l+w,y+6);
    return o.fillText.apply(this,arguments);};
  const inTpl=(t,b)=>{const [x0,y0,x1,y1]=b;
    if(t==='rect') return TEMPLATE.rects.some(r=>near(x0,r[0])&&near(y0,r[1])&&near(x1-x0,r[2])&&near(y1-y0,r[3]));
    if(t==='path') return TEMPLATE.paths.some(pp=>near(x0,pp[0])&&near(y0,pp[1])&&near(x1,pp[2])&&near(y1,pp[3]))
      || (y0>=TEMPLATE.progressBand[0]&&y1<=TEMPLATE.progressBand[1]);
    if(t.startsWith('text:')) return TEMPLATE.textBands.some(bd=>x0>=bd[0]-TOL&&x1<=bd[2]+TOL&&y0>=bd[1]-TOL&&y1<=bd[3]+TOL);
    return false;};
  const rep=[];
  for(let si=0;si<SCENES.length;si++){
    out=[]; txts=[];
    window.renderFrame(si,(SCENES[si].dur||6)*0.95);
    for(const k of out){
      const w=k.x1-k.x0,h=k.y1-k.y0;
      if(w>1880||h>1040) continue;
      if(inTpl(k.t,[k.x0,k.y0,k.x1,k.y1])) continue;
      const inside=k.x0>=FR.x0-TOL&&k.x1<=FR.x1+TOL&&k.y0>=FR.y0-TOL&&k.y1<=FR.y1+TOL;
      if(!inside) rep.push({s:si+1,kind:'geo',t:k.t,b:[k.x0,k.y0,k.x1,k.y1]});
    }
    for(const x of txts){
      const plain=x.t.replace(/[\u2066\u2069]/g,'');
      if(x.maxW && x.w > x.maxW+1) rep.push({s:si+1,kind:'trunc',t:plain.slice(0,40),w:x.w,maxW:x.maxW});
      if(/[\u0600-\u06FF][A-Za-z]|[A-Za-z][\u0600-\u06FF]/.test(plain)) rep.push({s:si+1,kind:'bidi',t:plain.slice(0,60)});
    }
  }
  Object.assign(P,o);
  return rep;
 },FR,TOL,TEMPLATE);
 await b.close();
 console.log(JSON.stringify(res));
})();
