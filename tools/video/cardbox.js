// cardbox.js <ep> — إحداثيات حدود الكارد المرسومة فعلًا (بكسل) لكل مشهد
const puppeteer=require('/tmp/vid/node_modules/puppeteer-core');
(async()=>{
 const ep=process.argv[2];
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
 const p=await b.newPage(); await p.setViewport({width:1920,height:1080});
 await p.goto('file://'+`${__dirname}/videos/${ep}.html`,{waitUntil:'networkidle0'});
 await p.evaluate(async()=>{await document.fonts.ready;});
 const out=await p.evaluate(()=>{
  const res=[];
  const cv=document.querySelector('canvas'); const ctx=cv.getContext('2d');
  for(let i=0;i<SCENES.length;i++){
   renderFrame(i,(SCENES[i].dur||8)*0.95);
   const d=ctx.getImageData(0,0,cv.width,cv.height).data;
   const W=cv.width,H=cv.height;
   const isLine=(x,y)=>{const k=(y*W+x)*4;const r=d[k],g=d[k+1],bl=d[k+2];
     return r>140&&r<235&&g>110&&g<200&&bl<120&&(r-bl)>70;}; // ذهبي
   let x0=1e9,x1=-1,y0=1e9,y1=-1;
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){ if(isLine(x,y)){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; } }
   // خطوط رأسية طويلة = حدود كارد
   const vs=[]; for(let x=0;x<W;x++){let c=0;for(let y=0;y<H;y++)if(isLine(x,y))c++; if(c>H*0.25)vs.push(x);}
   const hs=[]; for(let y=0;y<H;y++){let c=0;for(let x=0;x<W;x++)if(isLine(x,y))c++; if(c>W*0.25)hs.push(y);}
   res.push({s:i+1,bbox:[x0,y0,x1,y1],vlines:vs.slice(0,8),hlines:hs.slice(0,8)});
  }
  return res;});
 await b.close(); console.log(JSON.stringify(out));})();
