const puppeteer=require('/tmp/vid/node_modules/puppeteer-core');
(async()=>{
 const [html,scene]=process.argv.slice(2);
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
 const p=await b.newPage(); await p.setViewport({width:1920,height:1080});
 await p.goto('file://'+html,{waitUntil:'networkidle0'});
 const r=await p.evaluate(async(i)=>{
   await document.fonts.ready;
   const P=CanvasRenderingContext2D.prototype; const orig=P.fillText; const calls=[];
   P.fillText=function(t,x,y){calls.push([String(t),Math.round(x),Math.round(y)]); return orig.apply(this,arguments);};
   renderFrame(i,(SCENES[i].dur||8)*0.9);
   P.fillText=orig;
   const byText={}; for(const [t] of calls){ byText[t]=(byText[t]||0)+1; }
   const dup=Object.entries(byText).filter(([t,c])=>c>1&&t.trim().length>1);
   return {total:calls.length, distinct:Object.keys(byText).length, dups:dup.slice(0,5)};
 }, Number(scene||0));
 await b.close(); console.log(JSON.stringify(r));
})();
