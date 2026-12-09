// qa-panels3: أكبر مستطيل فاضي جوه اللوحة، من البكسل. نسبة المساحة للوحة.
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
        window.SCENES[i].dur=dur; window.renderFrame(i,dur*0.95);
        const ctx=document.getElementById('c').getContext('2d');
        const d=ctx.getImageData(X0,Y0,PW,PH).data;
        const empty=new Uint8Array(PW*PH);
        for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){
          const k=(y*PW+x)*4;
          const lit=Math.max(d[k],d[k+1],d[k+2])>=120;
          empty[y*PW+x]=(x>=DIVL&&x<DIVR)?0:(lit?0:1);
        }
        // أكبر مستطيل فاضي (histogram + stack)
        const h=new Int32Array(PW); let best=0,bx=0,by=0,bw=0,bh=0;
        for(let y=0;y<PH;y++){
          for(let x=0;x<PW;x++){ h[x]=empty[y*PW+x]?(h[x]+1):0; }
          const st=[];
          for(let x=0;x<=PW;x++){
            const cur=x<PW?h[x]:0;
            while(st.length && h[st[st.length-1]]>=cur){
              const idx=st.pop(); const hh=h[idx];
              const left=st.length?st[st.length-1]+1:0;
              const w=x-left; const area=hh*w;
              if(area>best){best=area;bx=left;by=y-hh+1;bw=w;bh=hh;}
            }
            st.push(x);
          }
        }
        const total=PW*PH;
        return {ratio:best/total, area:best, box:[bx+X0,by+Y0,bx+bw+X0,by+bh+Y0], total};
      },i,dur,X0,Y0,PW,PH,DIVL,DIVR);
      rows.push({file:path.basename(f),scene:i+1,ratio:+r.ratio.toFixed(3),box:r.box,area:r.area});
    }
    await p.close();
  }
  await b.close();
  fs.writeFileSync('/tmp/panels3.json',JSON.stringify(rows,null,1));
  const byFile={};
  for(const r of rows){ (byFile[r.file]=byFile[r.file]||[]).push(r); }
  console.log('file,scenes,pass40,max_ratio');
  for(const k of Object.keys(byFile)){
    const a=byFile[k];
    console.log([k,a.length,a.filter(r=>r.ratio<=0.40).length,Math.max(...a.map(r=>r.ratio)).toFixed(3)].join(','));
  }
  console.log('TOTAL scenes',rows.length,'pass40',rows.filter(r=>r.ratio<=0.40).length,'worst',Math.max(...rows.map(r=>r.ratio)).toFixed(3));
})();
