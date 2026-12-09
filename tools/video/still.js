const puppeteer=require('/tmp/vid/node_modules/puppeteer-core');const fs=require('fs');
(async()=>{const [html,tlPath,spec,out]=process.argv.slice(2); // spec "si:frac,si:frac"
const tl=JSON.parse(fs.readFileSync(tlPath,'utf8'));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none','--force-device-scale-factor=1','--disable-lcd-text']});
const p=await b.newPage(); await p.setViewport({width:1920,height:1080});
await p.goto('file://'+html,{waitUntil:'networkidle0'});
await p.evaluate(async(tl)=>{await document.fonts.ready;for(const f of ["700 64px 'Noto Kufi Arabic'","600 34px 'Noto Sans Arabic'","700 40px 'Noto Sans'","600 20px 'Noto Sans'"]) await document.fonts.load(f);
 tl.scenes.forEach((s,i)=>{SCENES[i].dur=s.dur;});},tl);
for(const s of spec.split(',')){const [si,fr]=s.split(':').map(Number);
 const lt=tl.scenes[si].dur*fr;
 await p.evaluate((si,lt)=>window.renderFrame(si,lt),si,lt);
 await p.screenshot({path:out.replace('{si}',si),type:'png'});}
await b.close();console.log('ok');})();
