// qa-panels3.js — أكبر مستطيل فاضي جوّه اللوحة (مقياس «الفراغ»).
// usage: node qa-panels3.js <ep> [<ep>...]
const puppeteer=require('puppeteer-core'), fs=require('fs'), path=require('path');
const V=__dirname, DEF=[80,232,1760,604];
function rectsOf(H){
  return H.split(/\{caption:/).slice(1).map(function(b){
    const out=[]; const rx=/card\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/g; let m;
    while((m=rx.exec(b))) out.push([+m[1],+m[2],+m[3],+m[4]]);
    return out.length?out:[DEF];
  });
}
(async()=>{
  const eps=process.argv.slice(2).filter(a=>!a.startsWith('--'));
  const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
  const p=await br.newPage(); await p.setViewport({width:1920,height:1080});
  const out={};
  for(const ep of eps){
    const htmlPath=path.join(V,'videos',ep+'.html');
    if(!fs.existsSync(htmlPath)){ out[ep]={error:'no html'}; continue; }
    const panels=rectsOf(fs.readFileSync(htmlPath,'utf8'));
    await p.goto('file://'+htmlPath,{waitUntil:'networkidle0'});
    out[ep]=await p.evaluate(async function(panels){
      await document.fonts.ready;
      const cv=document.querySelector('canvas'), ctx=cv.getContext('2d'), W=cv.width, Hh=cv.height;
      function maxEmpty(cells, C, R){ // largest all-zero rectangle, area in cells
        const h=new Array(C).fill(0); let best=0, bw=0, bh=0;
        for(let r=0;r<R;r++){
          for(let c=0;c<C;c++) h[c]=cells[r*C+c]?0:h[c]+1;
          const st=[];
          for(let c=0;c<=C;c++){
            const cur=(c===C)?0:h[c];
            while(st.length && h[st[st.length-1]]>=cur){
              const top=st.pop(); const left=st.length?st[st.length-1]+1:0;
              const area=h[top]*(c-left);
              if(area>best){best=area;bw=c-left;bh=h[top];}
            }
            st.push(c);
          }
        }
        return {cells:best,w:bw,h:bh};
      }
      
      const scenes=[];
      for(let i=0;i<SCENES.length;i++){
        window.renderFrame(i,(SCENES[i].dur||10)*0.5);
        const img=ctx.getImageData(0,0,W,Hh).data;
        const rects=(panels[i]&&panels[i].length)?panels[i]:[[80,232,1760,604]];
        const cards=[];
        for(const r of rects){
          const x0=Math.round(r[0])+20, y0=Math.round(r[1])+20;
          const x1=Math.round(r[0]+r[2])-20, y1=Math.round(r[1]+r[3])-20;
          const counts={};
          for(let y=y0;y<y1;y+=4) for(let x=x0;x<x1;x+=4){const o=(y*W+x)*4;const k=img[o]+','+img[o+1]+','+img[o+2];counts[k]=(counts[k]||0)+1;}
          let bg=null,bn=-1; for(const k in counts) if(counts[k]>bn){bn=counts[k];bg=k;}
          const bc=bg.split(',').map(Number);
          const C=40, R=20, cells=new Uint8Array(C*R);
          let n=0, strong=0;
          for(let y=y0;y<y1;y+=2) for(let x=x0;x<x1;x+=2){
            const o=(y*W+x)*4; n++;
            const d=Math.abs(img[o]-bc[0])+Math.abs(img[o+1]-bc[1])+Math.abs(img[o+2]-bc[2]);
            if(d>160){
              strong++;
              const cc=Math.min(C-1,Math.floor((x-x0)*C/(x1-x0)));
              const rr=Math.min(R-1,Math.floor((y-y0)*R/(y1-y0)));
              cells[rr*C+cc]=1;
            }
          }
          const e=maxEmpty(cells,C,R);
          let used=0; for(let k=0;k<C*R;k++) if(cells[k]) used++;
          cards.push({ink:+(100*strong/n).toFixed(2), empty:+(100*e.cells/(C*R)).toFixed(1),
                      ew:+(100*e.w/C).toFixed(1), eh:+(100*e.h/R).toFixed(1), used:+(100*used/(C*R)).toFixed(1)});
        }
        scenes.push({scene:i+1,cards:cards});
      }
      return scenes;
    },panels);
  }
  await br.close();
  console.log(JSON.stringify(out));
})();
