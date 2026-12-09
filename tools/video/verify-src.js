const puppeteer=require('/tmp/vid/node_modules/puppeteer-core');
const fs=require('fs'), path=require('path');
const files=process.argv.slice(2);
const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',
    args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none','--force-device-scale-factor=1','--disable-lcd-text']});
  const out=[];
  for(const f of files){
    const p=await b.newPage(); await p.setViewport({width:1920,height:1080});
    await p.goto('file://'+f,{waitUntil:'networkidle0'});
    const r=await p.evaluate(async()=>{
      await document.fonts.ready;
      for(const q of ["700 26px 'Noto Sans Arabic'","700 24px 'Noto Sans Arabic'"]) await document.fonts.load(q);
      window.renderFrame(0,1);
      const a=srcLine(ctx,META.src,1840,872,{size:26,weight:700,family:ARB,color:'rgba(246,243,236,0.92)',maxW:1600});
      const c=srcLine(ctx,META.src2,1840,906,{size:24,weight:700,family:ARB,color:'rgba(214,167,86,0.95)',maxW:1600});
      window.renderFrame(0,1);
      return {src:META.src,src2:META.src2,segs:a.segs,size:a.size,total:a.total,left:a.left,
              segs2:c.segs,size2:c.size,total2:c.total,left2:c.left};
    });
    const sq=t=>String(t||'').replace(/\s+/g,'');
    const joined=sq(r.segs.map(s=>s.t).join(''));
    const orig=sq(r.src);
    const dirOK=r.segs.every(s=>s.dir==='sep'?true:s.dir===(/[A-Za-z0-9]/.test(s.t)?'ltr':'rtl'));
    const inFrame=r.left>=140 && r.total<=1600 && r.segs.every(s=>s.xRight<=1840.5);
    const truncated=/…$/.test(r.segs[r.segs.length-1].t);
    const rec={file:path.basename(f),orig,joined,match:joined===orig,dirOK,inFrame,truncated,
      size:r.size,total:Math.round(r.total),left:Math.round(r.left),
      segs:r.segs.map(s=>[s.dir,Math.round(s.xRight),s.t]),
      src2ok:sq(r.segs2.map(s=>s.t).join(''))===sq(r.src2) && r.left2>=140 && r.total2<=1600};
    const name=path.basename(f).replace('.html','');
    await p.screenshot({path:`/downloads/frames/srcfix/${name}.png`,clip:{x:100,y:838,width:1740,height:96}});
    out.push(rec); await p.close();
  }
  await b.close();
  fs.writeFileSync('/tmp/srcverify.json',JSON.stringify(out,null,1));
  for(const r of out) console.log(`${r.match&&r.dirOK&&r.inFrame&&r.src2ok?'OK  ':'FAIL'} ${r.file} size=${r.size} total=${r.total} left=${r.left} trunc=${r.truncated} match=${r.match} dir=${r.dirOK} frame=${r.inFrame} src2=${r.src2ok} | ${r.joined}`);
})();
