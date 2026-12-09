const puppeteer=require('/tmp/vid/node_modules/puppeteer-core');
(async()=>{
  const f=process.argv[2];
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
  const p=await b.newPage(); await p.setViewport({width:1920,height:1080});
  const errs=[];
  p.on('pageerror',e=>errs.push('pageerror: '+e.message));
  p.on('console',m=>{ if(m.type()==='error') errs.push('console: '+m.text()); });
  await p.goto('file://'+f,{waitUntil:'networkidle0'});
  const n=await p.evaluate(async()=>{await document.fonts.ready; return SCENES.length;});
  const out=await p.evaluate((n)=>{
    const r=[];
    for(let i=0;i<n;i++){
      try{ window.renderFrame(i,(SCENES[i].dur||8)*0.95);
        const m=_BB[i];
        r.push({s:i+1,stmt:!!(m&&m.statement),gap:!!(m&&m.gap),rows:m?m.rows:-1});
      }catch(e){ r.push({s:i+1,error:String(e)}); }
    }
    return r;
  },n);
  await b.close();
  console.log(JSON.stringify({file:f.split('/').pop(),scenes:n,errors:errs,scenes_out:out},null,1));
})();
