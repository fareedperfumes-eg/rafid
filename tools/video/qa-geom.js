// كشف «الهندسة المرسومة» + عدد الكلمات: رندر واحد، النص متمنع من الرسم وبنسجّل كلماته
const puppeteer=require('/tmp/vid/node_modules/puppeteer-core');
const fs=require('fs'),path=require('path');
const files=process.argv.slice(2);
const X0=88,Y0=240,PW=1744,PH=588,DIVL=880,DIVR=895;
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',
    args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none','--force-device-scale-factor=1','--disable-lcd-text']});
  const rows=[];
  for(const f of files){
    const p=await b.newPage(); await p.setViewport({width:1920,height:1080});
    try{ await p.goto('file://'+f,{waitUntil:'networkidle0'}); }catch(e){ await p.close(); continue; }
    const tlPath=f.replace('/videos/','/timelines/').replace('.html','_timeline.json');
    let tl=null; try{tl=JSON.parse(fs.readFileSync(tlPath,'utf8'));}catch(e){}
    const n=await p.evaluate(async()=>{await document.fonts.ready;return (window.SCENES||[]).length;});
    for(let i=0;i<n;i++){
      const dur=tl&&tl.scenes[i]?tl.scenes[i].dur:10;
      const r=await p.evaluate((i,dur,X0,Y0,PW,PH,DIVL,DIVR)=>{
        window.SCENES[i].dur=dur;
        const ctx=document.getElementById('c').getContext('2d');
        const orig=ctx.fillText.bind(ctx); const log=[];
        ctx.fillText=function(t,x,y){ log.push([String(t),x,y]); };   // نص متسجّل ومش مرسوم
        try{ window.renderFrame(i,dur*0.95); } finally { ctx.fillText=orig; }
        const d=ctx.getImageData(X0,Y0,PW,PH).data;
        let geo=0;
        for(let y=6;y<PH-6;y++)for(let x=6;x<PW-6;x++){
          if(x>=DIVL&&x<DIVR)continue;
          const k=(y*PW+x)*4;
          if(Math.max(d[k],d[k+1],d[k+2])>120)geo++;
        }
        let words=0, lines=0;
        for(const [t,x,y] of log){
          if(y<240||y>836)continue;
          const w=String(t).trim().split(/\s+/).filter(Boolean);
          if(!w.length)continue;
          words+=w.length; lines++;
        }
        return {geo,words,lines};
      },i,dur,X0,Y0,PW,PH,DIVL,DIVR);
      rows.push({file:path.basename(f),scene:i+1,geo:r.geo,words:r.words,lines:r.lines});
    }
    await p.close();
  }
  await b.close();
  fs.writeFileSync('/tmp/geom.json',JSON.stringify(rows,null,1));
  const noGeo=rows.filter(r=>r.geo<200);
  const st=noGeo.filter(r=>r.words<=12);
  console.log('scenes',rows.length,'no_geometry',noGeo.length,'statement_candidates',st.length);
  const by={}; for(const r of st){by[r.file]=(by[r.file]||0)+1;}
  console.log(JSON.stringify(by));
  for(const r of st.slice(0,8)) console.log(`${r.file} s${r.scene} geo=${r.geo} words=${r.words} lines=${r.lines}`);
})();
