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
  const _r=await p.evaluate((si,lt)=>{
    try{ window.renderFrame(si,lt); }catch(e){}   // إحماء: أول رسم للمشهد بيقيس التخطيط بس (من غيره الصفوف الشمال مش بتتسجّل)
    const out=[], sh=[]; const c=document.querySelector('canvas').getContext('2d');
    const orig=c.fillText.bind(c);
    c.fillText=function(t,x,y){out.push({t,x:Math.round(x),y:Math.round(y),w:Math.round(c.measureText(t).width),al:c.textAlign,f:c.font});return orig(t,x,y);};
    const omb=window.markBB;
    window.markBB=function(x,y,w,h){ sh.push([Math.round(x),Math.round(y),Math.round(w||0),Math.round(h||0)]); return omb?omb.apply(this,arguments):undefined; };
    window.renderFrame(si,lt);
    const oneCol=!!window.__oneCol;
    c.fillText=orig; if(omb) window.markBB=omb;
    return {calls:out, shapes:sh, oneCol:oneCol};},si,tl.scenes[si].dur*0.95);
  const calls=_r.calls, shapes=_r.shapes, oneCol=_r.oneCol;
  // (و) هروب نص: أي \ أو \u أو & أو &# في نص معروض = FAIL — حرف غلط مش بيعدّي على الشاشة
  for(const k of calls){
    if(/[\\]|&(#\d+|[a-zA-Z]+);/.test(k.t)) say(`مشهد ${si+1}: هروب نص في «${k.t.replace(/[\u2066\u2069]/g,'').slice(0,40)}»`);
  }
  for(const k of calls){
    if(!/[A-Za-z0-9]/.test(k.t)) continue;
    // SRC_ORDER (facdec): سطر المصدر بقى بلا عزل — الحكم على ترتيبه أداة فريق ٦
    // (بتقارن الترتيب المرسوم بمرجع DOM للنص الخام)، مش وجود LRI/PDI. الفحص ٨ مش حاكم عليه.
    if(k.y>=860 && k.y<=940) continue;
    const plain=k.t.replace(/[\u2066\u2069]/g,'');
    if(/[\u0600-\u06FF]/.test(plain)){
      const runs=[...k.t.matchAll(/\u2066([^\u2066\u2069]*)\u2069/g)].map(m=>m[1]);
      const open=(k.t.match(/\u2066/g)||[]).length, close=(k.t.match(/\u2069/g)||[]).length;
      if(open!==close) say(`مشهد ${si+1}: عزل مش متوازن في «${plain}»`);
      const stripped=k.t.replace(/\u2066[^\u2066\u2069]*\u2069/g,'');
      if(/[A-Za-z0-9\u00B2\u00B3]/.test(stripped)) say(`مشهد ${si+1}: مقطع لاتيني برّه العزل في «${plain}»`);
      // الأس: مقبول لو قبله حرف/كلمة (أس على وحدة)
    }
  }
  // (ب٢) الأس: مقبول لو قبله رقم أو قوس أو حرف — FAIL لو مالوش أساس (بداية/مسافة//)
  for(const k of calls){
    const p2=k.t.replace(/[\u2066\u2069\u200e\u200f]/g,'');
    for(let j=0;j<p2.length;j++){
      const ch=p2[j]; if(ch!=='\u00b2'&&ch!=='\u00b3') continue;
      // الأساس: ارجع فوق أي أس متسلسل (⁻³ · ¹²) لحد الحرف الأساسي. مقبول: رقم أو قوس أو حرف. مرفوض: مفيش أساس، مسافة، أو /.
      let b=j-1; while(b>=0&&/[\u2070\u00b9\u00b2\u00b3\u2074-\u2079\u207a\u207b]/.test(p2[b])) b--;
      const prev=b>=0?p2[b]:'';
      if(!/[A-Za-z0-9)\]\u0600-\u06FF\u0660-\u0669]/.test(prev)) say(`مشهد ${si+1}: أس من غير وحدة في «${p2.slice(Math.max(0,j-8),j+2)}»`);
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
  const isContent=k=>k.x<975 && k.y>=230 && k.y<=850 && !/^e\d+$/i.test(k.t.replace(/[\u2066\u2069]/g,'').trim());
  const left=calls.filter(isContent);
  if(process.env.QA_LEFT_REPORT) console.log(`  · مشهد ${si+1}: ${left.length} شمال / ${calls.length} إجمالي` + (left.length?` — ${left.slice(0,3).map(k=>`«${k.t.replace(/[\u2066\u2069]/g,'').slice(0,18)}»@${k.x},${k.y}`).join(' · ')}`:''));
  const leftShape = (shapes||[]).some(s=>s[0] < 975 && s[1] >= 230 && s[1] <= 850 && (s[2] > 0 || s[3] > 0));
  if(!left.length && !leftShape && !oneCol){
    say(`مشهد ${si+1}: مفيش ولا عنصر في العمود الشمال (كل عناصر المشهد x ≥ ٩٧٥) — القالب بيقول عمودين`);
  }
  // (ز) القسمة بين العمودين لازم تيجي عند نهاية جملة أو فاصلة: آخر صف في اليمين لو مش منتهي
  // بـ . ! ؟ … ، : ؛ والشمال بيكمّل → قطع جوه جملة. بتتطبق بس على فقرة ملفوفة (متوسط الصف ≥ ٣٠ حرف).
  {
    const clean=t=>t.replace(/[\u2066\u2069\u200e\u200f]/g,'').trim();
    const body=calls.filter(k=>/Kufi/.test(k.f||'')&&k.y>=260&&k.y<=860&&clean(k.t)!=='');
    const Rr=body.filter(k=>k.x>1000), Ll=body.filter(k=>k.x<=975);
    if(Rr.length&&Ll.length){
      const all=[...Rr,...Ll].map(k=>clean(k.t));
      const avg=all.reduce((a,t)=>a+t.length,0)/all.length;
      const lastR=Rr.reduce((a,b)=>b.y>=a.y?b:a), firstL=Ll.reduce((a,b)=>b.y<=a.y?b:a);
      if(avg>=30 && !/[.!?\u061f\u2026\u060c,:\u061b][\)\]\u00bb"']*$/.test(clean(lastR.t)))
        say(`مشهد ${si+1}: القسمة قطعت جوه جملة — آخر صف يمين «${clean(lastR.t).slice(-22)}» وأول صف شمال «${clean(firstL.t).slice(0,22)}»`);
    }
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
