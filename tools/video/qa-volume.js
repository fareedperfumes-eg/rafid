// قاعدة حجم المحتوى: بيعد كلمات كل عمود من نداءات fillText نفسها
const puppeteer=require('/tmp/vid/node_modules/puppeteer-core');
const fs=require('fs'),path=require('path');
const files=process.argv.slice(2);
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',
    args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none','--force-device-scale-factor=1','--disable-lcd-text']});
  const rows=[];
  for(const f of files){
    const p=await b.newPage(); await p.setViewport({width:1920,height:1080});
    try{ await p.goto('file://'+f,{waitUntil:'networkidle0'}); }catch(e){ rows.push({file:path.basename(f),error:'goto'}); await p.close(); continue; }
    const tlPath=f.replace('/videos/','/timelines/').replace('.html','_timeline.json');
    let tl=null; try{tl=JSON.parse(fs.readFileSync(tlPath,'utf8'));}catch(e){}
    const n=await p.evaluate(async()=>{await document.fonts.ready;return (window.SCENES||[]).length;});
    for(let i=0;i<n;i++){
      const dur=tl&&tl.scenes[i]?tl.scenes[i].dur:10;
      const r=await p.evaluate((i,dur)=>{
        window.SCENES[i].dur=dur;
        const c=document.getElementById('c'), ctx=c.getContext('2d');
        const orig=ctx.fillText.bind(ctx); const log=[];
        ctx.fillText=function(t,x,y){ log.push([String(t),x,y]); return orig(t,x,y); };
        try{ window.renderFrame(i,dur*0.95); } finally { ctx.fillText=orig; }
        let wl=0,wr=0,nl=0,nr=0; const txtL=[],txtR=[];
        for(const [t,x,y] of log){
          if(y<240||y>836)continue;                       // جوه اللوحة بس
          const words=String(t).trim().split(/\s+/).filter(Boolean);
          if(!words.length)continue;
          const side=x<975?'l':'r';
          const nums=words.filter(w=>/[0-9]/.test(w)).length;
          if(side==='l'){wl+=words.length;nl+=nums;txtL.push(t);} else {wr+=words.length;nr+=nums;txtR.push(t);}
        }
        return {wl,wr,nl,nr,txtL,txtR};
      },i,dur);
      const statement=(r.wl<6&&r.wr<6);
      rows.push({file:path.basename(f),scene:i+1,wl:r.wl,wr:r.wr,nl:r.nl,nr:r.nr,statement,
        sample:[r.txtL.join(' | ').slice(0,70),r.txtR.join(' | ').slice(0,70)]});
    }
    await p.close();
  }
  await b.close();
  fs.writeFileSync('/tmp/volume.json',JSON.stringify(rows,null,1));
  const st=rows.filter(r=>r.statement);
  console.log('scenes',rows.length,'would_be_statement',st.length);
  const byFile={}; for(const r of st){byFile[r.file]=(byFile[r.file]||0)+1;}
  console.log(JSON.stringify(byFile));
  for(const r of st.slice(0,10)) console.log(`${r.file} s${r.scene} L=${r.wl}w/${r.nl}n R=${r.wr}w/${r.nr}n :: ${r.sample[0]} || ${r.sample[1]}`);
})();
