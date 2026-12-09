// qa-load.test.js — بوابة التحميل: الصفحة لازم تحمّل فعلًا وSCENES/META معرّفين.
//   node qa-load.test.js <series-ep>     يفحص videos/<series-ep>.html
//   node qa-load.test.js --self-test     يثبت إن البوابة بترفض صفحة واقعة (اختبار الرفض)
// بيرجّع [] وexit 0 لو سليم، وarray فيها أسباب الفشل وexit 1 لو لأ.
const fs=require('fs'),path=require('path'),os=require('os');
const puppeteer=require('puppeteer-core');

async function checkPage(file){
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',
    args:['--no-sandbox','--disable-dev-shm-usage']});
  const p=await b.newPage();
  const errs=[];
  p.on('pageerror',e=>errs.push(String((e&&e.message)||e)));
  await p.goto('file://'+file,{waitUntil:'load'});
  const info=await p.evaluate(()=>({
    scenes:typeof window.SCENES, meta:typeof window.META,
    n:(window.SCENES||[]).length,
    caps:(window.SCENES||[]).map(s=>s&&s.caption).filter(Boolean).length,
    draws:(window.SCENES||[]).filter(s=>s&&typeof s.draw==='function').length}));
  await b.close();
  const out=[];
  if(errs.length) out.push({kind:'pageerror',m:errs.slice(0,3)});
  if(info.scenes!=='object') out.push({kind:'scenes-undefined'});
  if(info.meta!=='object') out.push({kind:'meta-undefined'});
  if(info.scenes==='object'&&info.caps!==info.n) out.push({kind:'caption-missing',caps:info.caps,n:info.n});
  if(info.scenes==='object'&&info.draws!==info.n) out.push({kind:'draw-missing',draws:info.draws,n:info.n});
  return out;
}

const GOOD=`<!doctype html><meta charset="utf-8"><body><canvas id="c" width="1920" height="1080"></canvas>
<script>const SCENES=[{caption:'أ',draw(p){}},{caption:'ب',draw(p){}}];const META={ep:'self'};
window.SCENES=SCENES;window.META=META;</script></body>`;
// نفس الصفحة بس فيها أبوستروف جوه string مفرد — العيب اللي ضرب fd-s1-e20
const BAD=GOOD.replace("const META={ep:'self'}","const META={ep:'self',en:'A REPORT THAT CAN'T BE COMPARED'}");

(async()=>{
  const arg=process.argv[2];
  if(!arg){console.error('usage: node qa-load.test.js <series-ep> | --self-test');process.exit(2);}
  if(arg==='--self-test'){
    const dir=fs.mkdtempSync(path.join(os.tmpdir(),'qaload-'));
    const g=path.join(dir,'good.html'), b=path.join(dir,'bad.html');
    fs.writeFileSync(g,GOOD); fs.writeFileSync(b,BAD);
    const okRes=await checkPage(g), badRes=await checkPage(b);
    const pass = okRes.length===0 && badRes.some(x=>x.kind==='scenes-undefined');
    console.log(JSON.stringify({self_test:pass?'PASS':'FAIL',good:okRes,bad:badRes}));
    fs.rmSync(dir,{recursive:true,force:true});
    process.exit(pass?0:1);
  }
  const html=path.join(__dirname,'videos',arg+'.html');
  if(!fs.existsSync(html)){console.error('مفيش html: '+html);process.exit(2);}
  const out=await checkPage(html);
  console.log(JSON.stringify(out));
  process.exit(out.length?1:0);
})().catch(e=>{console.log(JSON.stringify([{kind:'crash',m:String((e&&e.message)||e)}]));process.exit(1);});
