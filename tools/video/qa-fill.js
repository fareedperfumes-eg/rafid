// بوابة التوزيع: تقيس bounding box للمحتوى جوه لوحة المشهد (يسار الفاصل / يمينه)
// من البكسل نفسه، مش من الكود.
const puppeteer=require('/tmp/vid/node_modules/puppeteer-core');
const fs=require('fs'),path=require('path');
const files=process.argv.slice(2);
const X0=88,Y0=240,PW=1744,PH=588;      // داخل حدود الكارت
const DIVL=880,DIVR=895;                 // الفاصل عند x=975 (+هامش)
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',
    args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none','--force-device-scale-factor=1','--disable-lcd-text']});
  const rows=[];
  for(const f of files){
    const p=await b.newPage(); await p.setViewport({width:1920,height:1080});
    try{
      await p.goto('file://'+f,{waitUntil:'networkidle0'});
    }catch(e){ rows.push({file:path.basename(f),error:'goto'}); await p.close(); continue; }
    const tlPath=f.replace('/videos/','/timelines/').replace('.html','_timeline.json');
    let tl=null; try{tl=JSON.parse(fs.readFileSync(tlPath,'utf8'));}catch(e){}
    const n=await p.evaluate(async()=>{await document.fonts.ready;return (window.SCENES||[]).length;});
    for(let i=0;i<n;i++){
      const dur=tl&&tl.scenes[i]?tl.scenes[i].dur:10;
      const r=await p.evaluate((i,dur,X0,Y0,PW,PH,DIVL,DIVR)=>{
        window.SCENES[i].dur=dur;
        window.renderFrame(i,dur*0.95);
        const ctx=document.getElementById('c').getContext('2d');
        const d=ctx.getImageData(X0,Y0,PW,PH).data;
        const box={l:[1e9,1e9,-1,-1],r:[1e9,1e9,-1,-1]}, cnt={l:0,r:0};
        for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){
          if(x>=DIVL&&x<DIVR)continue;
          const k=(y*PW+x)*4;
          const m=Math.max(d[k],d[k+1],d[k+2]);
          if(m<120)continue;
          const side=x<DIVL?'l':'r';
          cnt[side]++;
          const bx=box[side];
          if(x<bx[0])bx[0]=x; if(y<bx[1])bx[1]=y; if(x>bx[2])bx[2]=x; if(y>bx[3])bx[3]=y;
        }
        const frac=s=>box[s][2]<0?{h:0,w:0,n:0,box:null}:
          {h:(box[s][3]-box[s][1]+1)/PH,w:(box[s][2]-box[s][0]+1)/PW,n:cnt[s],
           box:[box[s][0]+X0,box[s][1]+Y0,box[s][2]+X0,box[s][3]+Y0]};
        return {left:frac('l'),right:frac('r')};
      },i,dur,X0,Y0,PW,PH,DIVL,DIVR);
      const L=r.left,R=r.right;
      const reject=(L.h<0.40||L.w<0.30)&&(R.h>=0.60||R.w>=0.60);
      rows.push({file:path.basename(f),scene:i+1,
        lh:+L.h.toFixed(2),lw:+L.w.toFixed(2),rh:+R.h.toFixed(2),rw:+R.w.toFixed(2),
        lpx:L.n,rpx:R.n,lbox:L.box,reject:reject});
    }
    await p.close();
  }
  await b.close();
  fs.writeFileSync('/tmp/fill.json',JSON.stringify(rows,null,1));
  const bad=rows.filter(r=>r.reject);
  console.log('scenes',rows.length,'rejected',bad.length);
  const byFile={}; for(const r of bad){byFile[r.file]=(byFile[r.file]||0)+1;}
  console.log(JSON.stringify(byFile));
  for(const r of bad.slice(0,12)) console.log(`${r.file} s${r.scene} L h=${r.lh} w=${r.lw} px=${r.lpx} box=${JSON.stringify(r.lbox)} | R h=${r.rh} w=${r.rw}`);
})();
