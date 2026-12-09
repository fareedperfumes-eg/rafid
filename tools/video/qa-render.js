// qa-render.js <ep> — الفحص الثامن: بيقيس اللي اترسم فعلًا (مش النص المكتوب).
// بيعترض fillText في كل مشهد ويتأكد: (أ) كل مقطع لاتيني جوه عزل واحد LRI..PDI كامل،
// (ب) في صفوف المعادلة الترتيب من اليمين: تسمية ثم علامة ثم رقم (x نازل)،
// (ج) مفيش عزل متداخل أو مفتوح من غير قفل، (د) النص كله جوه الإطار،
// (هـ) كل مشهد فيه عنصر واحد على الأقل في العمود الشمال (x<975).
const puppeteer=require('puppeteer-core');const fs=require('fs');
(async()=>{const ep=process.argv[2]; const V=__dirname;
const tlPath=`${V}/timelines/${ep}_timeline.json`;
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']});
const p=await b.newPage(); await p.setViewport({width:1920,height:1080});
await p.goto('file://'+`${V}/videos/${ep}.html`,{waitUntil:'networkidle0'});
// لو مفيش تايم‌لاين محفوظ، المدد بتتاخد من SCENES نفسها اللي في الصفحة.
const tl=fs.existsSync(tlPath)?JSON.parse(fs.readFileSync(tlPath,'utf8'))
  :{scenes:await p.evaluate(()=>SCENES.map(s=>({dur:s.dur})))};
await p.evaluate(async(tl)=>{await document.fonts.ready; tl.scenes.forEach((s,i)=>{SCENES[i].dur=s.dur;});},tl);
let bad=0; const say=(m)=>{bad++;console.log('  ✗ '+m);};
for(let si=0;si<tl.scenes.length;si++){
  const calls=await p.evaluate((si,lt)=>{
    const out=[]; const c=document.querySelector('canvas').getContext('2d');
    const orig=c.fillText.bind(c);
    c.fillText=function(t,x,y){out.push({t,x:Math.round(x),y:Math.round(y),w:Math.round(c.measureText(t).width),al:c.textAlign});return orig(t,x,y);};
    window.renderFrame(si,lt); c.fillText=orig; return out;},si,tl.scenes[si].dur*0.95);
  // (و) هروب نص: أي \ أو \u أو & أو &# في نص معروض = FAIL — حرف غلط مش بيعدّي على الشاشة
  for(const k of calls){
    if(/[\\]|&(#\d+|[a-zA-Z]+);/.test(k.t)) say(`مشهد ${si+1}: هروب نص في «${k.t.replace(/[\u2066\u2069]/g,'').slice(0,40)}»`);
  }
  for(const k of calls){
    if(!/[A-Za-z0-9]/.test(k.t)) continue;
    const plain=k.t.replace(/[\u2066\u2069]/g,'');
    if(/[\u0600-\u06FF]/.test(plain)){
      const runs=[...k.t.matchAll(/\u2066([^\u2066\u2069]*)\u2069/g)].map(m=>m[1]);
      const open=(k.t.match(/\u2066/g)||[]).length, close=(k.t.match(/\u2069/g)||[]).length;
      if(open!==close) say(`مشهد ${si+1}: عزل مش متوازن في «${plain}»`);
      const stripped=k.t.replace(/\u2066[^\u2066\u2069]*\u2069/g,'');
      if(/[A-Za-z0-9\u00B2\u00B3]/.test(stripped)) say(`مشهد ${si+1}: مقطع لاتيني برّه العزل في «${plain}»`);
      for(const r of runs){ if(/[²³]/.test(r) && !/[A-Za-z]/.test(r.replace(/[²³]/g,''))) say(`مشهد ${si+1}: أس من غير وحدة في «${r}»`); }
    }
  }
  // (د) النص كله جوه الإطار: سطر المصدر المقطوع من الشمال مش بيبان في أي فحص تاني.
  for(const k of calls){
    const w=k.w, x=k.x;
    const left = k.al==='right' ? x-w : k.al==='center' ? x-w/2 : x;
    const right= k.al==='right' ? x   : k.al==='center' ? x+w/2 : x+w;
    if(left < 0 || right > 1920 || k.y < 0 || k.y > 1080){
      const plain=k.t.replace(/[\u2066\u2069]/g,'').slice(0,40);
      const isSrc=/المصدر/.test(plain) || k.y>1000;
      say(`مشهد ${si+1}: ${isSrc?'سطر المصدر':'نص'} بره الإطار (x=${x} · عرض=${w} · شمال=${Math.round(left)} · يمين=${Math.round(right)}) «${plain}»`);
    }
  }
  // (هـ) العمود الشمال: القالب بيقول مشهد بعمودين، فأي مشهد مالوش ولا عنصر x<975
  // هو عمود شمال فاضي — وده مش تحذير، ده FAIL.
  // عناصر العمود الشمال = نص محتوى في نطاق المحتوى. شارة الحلقة («e5»@96,90) وسطر
  // المصدر في الشريط السفلي مش عمود شمال، ولو اتحسبوا الفحص بيعدّي على مشهد فاضي.
  const isContent=k=>k.x<975 && k.y>=140 && k.y<=940 && !/^e\d+$/i.test(k.t.replace(/[\u2066\u2069]/g,'').trim());
  const left=calls.filter(isContent);
  if(process.env.QA_LEFT_REPORT) console.log(`  · مشهد ${si+1}: ${left.length} شمال / ${calls.length} إجمالي` + (left.length?` — ${left.slice(0,3).map(k=>`«${k.t.replace(/[\u2066\u2069]/g,'').slice(0,18)}»@${k.x},${k.y}`).join(' · ')}`:''));
  if(!left.length){
    say(`مشهد ${si+1}: مفيش ولا عنصر في العمود الشمال (كل عناصر المشهد x ≥ ٩٧٥) — القالب بيقول عمودين`);
  }
  // ترتيب صفوف المعادلة: علامة = لاتينية لوحدها؛ لازم تيجي بين التسمية (يمين) والرقم (شمال)
  calls.forEach(sg=>{
    if(!/^[=+\u2212\u00D7\u00F7]$/.test(sg.t.replace(/[\u2066\u2069]/g,''))) return;
    const row=calls.filter(c=>c!==sg&&c.y===sg.y);
    const lab=row.find(c=>/[\u0600-\u06FF]/.test(c.t)), nm=row.find(c=>!/[\u0600-\u06FF]/.test(c.t)&&/[0-9]/.test(c.t));
    if(lab&&nm&&!(lab.x>sg.x&&sg.x>nm.x)) say(`مشهد ${si+1}: ترتيب صف المعادلة غلط (تسمية x=${lab.x} · علامة x=${sg.x} · رقم x=${nm.x}) — لازم تسمية ثم علامة ثم رقم من اليمين`);
  });
}
await b.close();
console.log(bad?`  ✗ الفحص ٨ — ${bad} مشكلة`:'  ✓ الفحص ٨ (اللي اترسم): العزل كامل وترتيب المعادلات صح');
process.exit(bad?1:0);})();
