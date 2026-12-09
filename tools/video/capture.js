const puppeteer=require('/tmp/vid/node_modules/puppeteer-core');
const {spawn}=require('child_process'); const fs=require('fs');
(async()=>{
  const args=process.argv.slice(2); const html=args[0],tlPath=args[1],outPath=args[2];
  const g=(n,d)=>{const i=args.indexOf(n);return i>0?parseFloat(args[i+1]):d;};
  const T0=g('--start',0), T1=g('--end',1e9);
  const tl=JSON.parse(fs.readFileSync(tlPath,'utf8'));
  const fps=tl.fps||30;
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',
    args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none','--force-device-scale-factor=1','--disable-lcd-text']});
  const p=await b.newPage(); await p.setViewport({width:1080,height:1920});
  await p.goto('file://'+html,{waitUntil:'networkidle0'});
  const dim=await p.evaluate(()=>{const cv=document.querySelector('canvas');return [cv.width,cv.height];});
  if(dim[0]!==1080||dim[1]!==1920) await p.setViewport({width:dim[0],height:dim[1]});
  await p.evaluate(async(tl)=>{await document.fonts.ready;
    for(const f of ["700 64px 'Noto Kufi Arabic'","600 34px 'Noto Sans Arabic'","700 40px 'Noto Sans'","600 26px 'Noto Sans'"]) await document.fonts.load(f);
    tl.scenes.forEach((s,i)=>{SCENES[i].dur=s.dur;});},tl);
  const totalAll=tl.scenes.reduce((a,s)=>a+s.dur,0);
  const total=Math.min(T1,totalAll)-T0;
  const frames=Math.round(total*fps);
  const ff=spawn('ffmpeg',['-v','error','-f','image2pipe','-vcodec','mjpeg','-r',String(fps),'-i','-',
    '-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-preset','veryfast','-movflags','+faststart',outPath,'-y'],
    {stdio:['pipe','inherit','inherit']});
  const t0=Date.now(); let idx=0;
  for(let f=0;f<frames;f++){
    const t=T0+f/fps;
    let acc=0,si=0,lt=t;
    for(let i=0;i<tl.scenes.length;i++){ if(t<acc+tl.scenes[i].dur){si=i;lt=t-acc;break;} acc+=tl.scenes[i].dur; si=i; lt=tl.scenes[i].dur; }
    await p.evaluate((si,lt)=>window.renderFrame(si,lt),si,lt);
    const buf=await p.screenshot({type:'jpeg',quality:95});
    if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r));
    idx++;
    if(f%450===0) process.stderr.write(`  frame ${f}/${frames} (${((Date.now()-t0)/1000).toFixed(0)}s)\n`);
  }
  ff.stdin.end();
  await new Promise(r=>ff.on('close',r));
  await b.close();
  console.log(JSON.stringify({frames:idx,seconds:total,render_secs:((Date.now()-t0)/1000).toFixed(1)}));
})();
