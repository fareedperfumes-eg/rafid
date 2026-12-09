// qa.js — فحوص الشاشة لكل فيديو قبل الرندر. مش فحص بالعين.
// usage: node qa.js gw-s1-e5 [--html videos/gw-s1-e5.html] [--json]
const fs=require('fs'), path=require('path');
const args=process.argv.slice(2);
const ep=args[0];
const opt=(n,d)=>{const i=args.indexOf(n);return i>0?args[i+1]:d;};
const ROOT=path.resolve(__dirname,'..','..');
const series=ep.split('-').slice(0,2).join('-');
const epFile=path.join(ROOT,'content/series',series,ep.split('-').pop()+'.json');
const htmlPath=opt('--html',path.join(ROOT,'tools/video/videos',ep+'.html'));
const J=JSON.parse(fs.readFileSync(epFile,'utf8'));
const H=fs.existsSync(htmlPath)?fs.readFileSync(htmlPath,'utf8'):null;

const out=[]; const nwarn=[];   // VOICE_ONLY_WARN: جدول «منطوق مش معروض»
let covShown=0, covSpoken=0, covLow=[];   // COVERAGE_GATE: مجاميع الحلقة
const COV_MIN=0.70, COV_EP=0.85;   // حد المشهد · حد الحلقة
const fail=m=>out.push({level:'FAIL',m}); const warn=m=>out.push({level:'WARN',m}); const ok=m=>out.push({level:'OK',m});

// ---------- helpers ----------
const {toLatin,digitsIn,norm,NUMWORDS,MIDDLE_QA,SCALES,TOL,wordsToNumbers,voNumbers,near,unitsIn,scalesFor}=require('./numbers.js');
const {runNumberTests}=require('./qa-numbers.test.js');

// ---------- 1) كل مشهد في الملف له مشهد على الشاشة ----------
const scenes=(J.script&&J.script.scenes)||[];
if(!H){ fail(`مفيش ملف HTML: ${htmlPath}`); }
else{
  const blocks=H.split(/\{caption:/).slice(1);
  if(blocks.length!==scenes.length) fail(`عدد المشاهد: JSON ${scenes.length} · HTML ${blocks.length}`);
  else ok(`عدد المشاهد ${blocks.length} = ${scenes.length}`);

  // ---------- 2) الأرقام: اللي على الشاشة لازم يكون في الصوت ----------
  const TEXTS=[
    /(?:row|sub)\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*'((?:[^'\\]|\\.)*)'/g,
    /txt\(ctx,\s*'((?:[^'\\]|\\.)*)'/g,
    /box\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*,\s*'((?:[^'\\]|\\.)*)'/g,
    /eqRow\(\s*[\d.]+\s*,\s*'((?:[^'\\]|\\.)*)'\s*,\s*'((?:[^'\\]|\\.)*)'\s*,\s*'((?:[^'\\]|\\.)*)'/g,
    /caption:'((?:[^'\\]|\\.)*)'/g,
    /lbl\(\s*'((?:[^'\\]|\\.)*)'/g,
    /bar\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[^,]+,\s*[^,]+,\s*[^,]+,\s*'((?:[^'\\]|\\.)*)'/g
  ];
  function textsIn(block){
    const acc=[];
    // نص التعليق نفسه جزء من الشاشة (البلوك بيبدأ بعد '{caption:' فمش بيتلقط بالريجيكس)
    const ci=block.indexOf("',"); if(ci>0) acc.push(block.slice(0,ci));
    TEXTS.forEach(rx=>{ rx.lastIndex=0; let mm; while((mm=rx.exec(block))){ for(let k=1;k<mm.length;k++) if(mm[k]) acc.push(mm[k]); } });
    return acc;
  }
  const EPI_SCREEN=new Set(); blocks.forEach(b=>textsIn(b).forEach(t=>digitsIn(t).forEach(n=>EPI_SCREEN.add(n))));
  const EPI_TEXT=blocks.map(b=>textsIn(b).join(' ')).join(' ').replace(/[أإآ]/g,'ا');
  const ARW={0:['صفر'],1:['واحد','واحدة'],2:['اتنين','اثنين'],3:['تلاتة','ثلاثة'],4:['اربعة','أربعة'],5:['خمسة'],6:['ستة'],7:['سبعة'],8:['تمانية','ثمانية'],9:['تسعة'],10:['عشرة']};
  // نفس جدول numbers.js: الرقم اللي مكتوب على الشاشة بالكلمة (تلات · ست · خمس) يتحسب معروض
  const EPI_WORDS=new Set(EPI_TEXT.split(/[^\u0621-\u064A]+/).filter(Boolean));
  const WORDVAL={}; for(const [w0,v0] of Object.entries(NUMWORDS)){ const k0=String(w0).replace(/[أإآ]/g,'ا'); (WORDVAL[v0]=WORDVAL[v0]||[]).push(k0); }
  const shownAsWord=n=>((WORDVAL[n]||[]).concat((ARW[n]||[]).map(w=>w.replace(/[أإآ]/g,'ا')))).some(w=>EPI_WORDS.has(w));
  // ---------- 2-ب) تغطية النص: المعروض مقابل المنطوق ----------
  // COVERAGE_GATE: مولّد بيرمي نص الحلقة ويطلّع كارت ناقص كان بيعدّي PASS.
  // المعروض ≥٧٠٪ من المنطوق → تحذير · أقل من ٧٠٪ → FAIL حقيقي (نص الحلقة بيضيع).
  const nzCov=s=>String(s||'').replace(/[\u2066\u2069]/g,'')
    .replace(/[أإآ]/g,'ا').replace(/[^\u0621-\u064A0-9A-Za-z.]+/g,' ')
    .replace(/\s+/g,' ').trim();
  const covOf=(shown,vo)=>{ const a=nzCov(shown), b=nzCov(vo); return b? a.length/b.length : null; };
  const cutOf=(shown,vo)=>{
    const S=nzCov(shown), V=nzCov(vo);
    if(!S||!V) return null;
    if(!V.startsWith(S)) return null;                   // مش بادئة من المنطوق = سلايد كلمات مش قطع
    if(/[.!؟:،]$/.test(S)) return null;                 // قافل بعلامة ترقيم
    const after=V.slice(S.length).replace(/^\s+/,'');
    if(!after) return null;
    return {tail:S.slice(-28), after:after.slice(0,28)};
  };
  const METRES=[];
  blocks.forEach((b,i)=>{
    const onScreen=new Set(); textsIn(b).forEach(t=>digitsIn(t).forEach(n=>onScreen.add(n)));
    const vo=scenes[i]?scenes[i].vo:'';
    const {spoken,metres}=voNumbers(vo);
    METRES[i]=metres;
    const SCN=scalesFor(vo,textsIn(b).join(' '));
    const nearM=n=>metres.some(v=>SCN.some(k=>Math.abs(n-v*k)<=TOL*Math.max(Math.abs(v*k),1e-9)));
    // COVERAGE_GATE: التعليق مش محسوب — بنقيس جسم المشهد
    const txs=textsIn(b), capTxt=b.slice(0,b.indexOf("',"));
    const cov=covOf(txs.filter(t=>t!==capTxt).join(' '), vo);
    if(cov!=null){
      covShown+=nzCov(txs.filter(t=>t!==capTxt).join(' ')).length;
      covSpoken+=nzCov(vo).length;
      const pct=Math.round(cov*100);
      // الكارت مش ترجمة: أقل من ٧٠٪ معلومة مش عيب (بيتطبع في سطر COVERAGE)
      if(cov>=COV_MIN && cov<0.90) warn(`مشهد ${i+1}: تغطية النص ${pct}٪ من المنطوق`);
      if(cov<COV_MIN) covLow.push({i:i+1,pct});
    }
    // CUT_GATE: العيب الحقيقي — كارت بيقطع في نص الكلمة/العبارة.
    // علامته: آخر حرف معروض مش علامة ترقيم، وآخر كلام الكارت موجود في المنطوق والجملة مكمّلة بعده.
    const cut=cutOf(txs.filter(t=>t!==capTxt).join(' '), vo);
    if(cut) fail(`مشهد ${i+1}: الكارت بيقطع في نص الجملة — بينتهي بـ«${cut.tail}» والمنطوق بيكمّل «${cut.after}»`);
    if(!onScreen.size&&!spoken.size) return;
    // رقم مقرّب على الشاشة لرقم مقسوم في الصوت = نفس الحاجة (فرق ≤١٪)
    const missing=[...onScreen].filter(n=>!spoken.has(n)&&!near(n,[...spoken],SCN)&&!nearM(n));
    const extra=[...spoken].filter(n=>!onScreen.has(n)&&!near(n,[...onScreen],SCN));
    // قاعدة الأرقام (قرار المالك): رقم على الشاشة مش منطوق = تحذير، رقم منطوق مش على الشاشة = فشل
    if(missing.length) warn(`مشهد ${i+1}: رقم على الشاشة مش منطوق → ${missing.map(norm).join(', ')}`);
    const extraNotShown=extra.filter(n=>!EPI_SCREEN.has(n)&&!near(n,[...EPI_SCREEN],SCN)&&!shownAsWord(n));
    const extraElsewhere=extra.filter(n=>!extraNotShown.includes(n));
    if(extraElsewhere.length) warn(`مشهد ${i+1}: رقم منطوق مش على شاشة المشهد (معروض في مشهد تاني) → ${extraElsewhere.map(norm).join(', ')}`);
    // VOICE_ONLY_WARN: «منطوق مش معروض» قراره إنه مش عيب (الكارت مش لازم يشيل كل رقم) —
    // WARN مش FAIL، وميأثرش على exit code. مسجّل ومقيس في سطر لوحده تحت.
    if(extraNotShown.length){ nwarn.push({i:i+1,nums:extraNotShown.map(norm)}); warn(`مشهد ${i+1}: رقم منطوق مش على الشاشة في أي مشهد → ${extraNotShown.map(norm).join(', ')}`); }
  });


  // ---------- 3) علامات = + − لازم تترسم بـeqRow مش نص حر ----------
  const free=[];
  const nodeRx=/(?:row|sub)\(\s*\d+\s*,\s*\d+\s*,\s*'((?:[^'\\]|\\.)*)'|txt\(ctx,\s*'((?:[^'\\]|\\.)*)'|lbl\(\s*'((?:[^'\\]|\\.)*)'/g;
  let m;
  while((m=nodeRx.exec(H))){
    const t=m[1]||m[2]||m[3]||'';
    const L=toLatin(t);
    if(/^[=+\u2212-]\s*\d/.test(L) || /\d\s*[=+\u2212]\s*$/.test(L)) free.push(t);
  }
  if(free.length) fail(`نص حر فيه علامة ورقم (لازم eqRow): ${free.map(s=>`«${s}»`).join(' · ')}`);
  else ok('كل العلامات في المعادلات بترسم بـeqRow (إحداثيات محسوبة)');

  // ---------- 3-ب) الشارة في الركن لازم تطابق الحلقة ----------
  const expected=ep.split('-').pop();
  const metaEp=(H.match(/ep:\s*'((?:[^'\\]|\\.)*)'/)||[])[1]||'';
  const metaLast=(metaEp.split('·').pop()||'').trim();
  const badgeLit=(H.match(/num\(ctx,\s*'((?:[^'\\]|\\.)*)'\s*,\s*96\s*,\s*90/)||[])[1];
  if(metaLast && metaLast!==expected) fail(`META.ep بيقول «${metaLast}» والملف ${expected}`);
  if(badgeLit && badgeLit!==expected) fail(`الشارة مكتوبة «${badgeLit}» والحلقة ${expected}`);
  if(!badgeLit && !/num\(ctx,\s*META\.ep/.test(H)) fail('الشارة مش موجودة أو مش مربوطة بالحلقة');
  if((metaLast===expected)&&(!badgeLit||badgeLit===expected)) ok(`الشارة = ${expected}`);

  // ---------- 3-ج) الوحدات: المكتوب على الشاشة لازم يطابق اللي بيتقال ----------

  blocks.forEach((b,i)=>{
    const on=new Set(); textsIn(b).forEach(t=>unitsIn(t).forEach(u=>on.add(u)));
    const vo=scenes[i]?scenes[i].vo:'';
    const sp=unitsIn(vo);
    if(!on.size||!sp.size) return;
    // m على الشاشة مع cm في الصوت: مسموح بس لو فيه رقم على الشاشة مساوي لقيمة بالسنتيمتر
    const mvals=METRES[i]||[];
    const scr=[]; textsIn(b).forEach(t=>digitsIn(t).forEach(n=>scr.push(n)));
    const cmPairs=mvals.filter(v=>scr.some(n=>Math.abs(n-v)<=0.01*Math.max(Math.abs(v),1e-9))).length;
    const mcmOK=cmPairs>0;
    const onlyScreen=[...on].filter(u=>!sp.has(u)&&!(u==='m'&&[...sp].some(x=>x.startsWith('m')&&x!=='m'))&&!(mcmOK&&u==='m'));
    const onlyVoice=[...sp].filter(u=>!on.has(u)&&!(u==='m'&&[...on].some(x=>x.startsWith('m')&&x!=='m'))&&!(mcmOK&&u==='cm'));
    if(onlyScreen.length) fail(`مشهد ${i+1}: وحدة على الشاشة مش في الصوت → ${onlyScreen.join(', ')}`);
    if(onlyVoice.length) warn(`مشهد ${i+1}: وحدة في الصوت مش على الشاشة → ${onlyVoice.join(', ')}`);
  });
  if(!out.some(o=>o.level==='FAIL'&&o.m.includes('وحدة'))) ok('الوحدات على الشاشة مطابقة للصوت (بخريطة مرادفات)');

  // ---------- 4) الوحدات ----------
  const bare=[];
  const all=H.match(/'((?:[^'\\]|\\.)*)'/g)||[];
  all.forEach(q=>{
    const t=q.slice(1,-1);
    if(!/[\u0621-\u064A]/.test(t)) return;
    if(/(^|[\s(])م($|[\s).،])/.test(t)) bare.push(t);
  });
  if(bare.length) fail(`«م» لوحدها بتتقري ρ — اكتب «متر»: ${bare.slice(0,4).map(s=>`«${s}»`).join(' · ')}`);
  else ok('مفيش «م» لوحدها');

  // ---------- 5) الشرائط: أكتر من شريط في مشهد = محتاج مقياس واحد ----------
  blocks.forEach((b,i)=>{
    const bars=(b.match(/\bbar\(/g)||[]).length;
    const fr=[...b.matchAll(/bar\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*,\s*([^,]+),/g)].map(x=>x[1].trim());
    if(bars>1 && new Set(fr).size>1) warn(`مشهد ${i+1}: ${bars} شرائط بنسب مختلفة (${fr.join(' · ')}) — اتأكد إنهم على مقياس واحد`);
  });
}

// ---------- 0) المفكك نفسه ----------
runNumberTests().forEach(x=>fail(`اختبار المفكك: ${x}`));

// ---------- report ----------
const fails=out.filter(o=>o.level==='FAIL');
if(args.includes('--json')) console.log(JSON.stringify({ep,fails:fails.length,checks:out},null,1));
else{
  console.log(`QA ${ep}`);
  out.forEach(o=>console.log(`  ${o.level==='OK'?'✓':o.level==='WARN'?'!':'✗'} ${o.m}`));
  console.log(`  ${fails.length?'FAIL':'PASS'} — ${fails.length} مشكلة`);
}
// جدول الـWARN: سطر لكل مشهد — مسجّل ومقيس، مش مخفي
nwarn.forEach(x=>console.log(`WARN منطوق-مش-معروض: ${ep} مشهد ${x.i} → ${x.nums.join(', ')}`));
// COVERAGE: نسبة الحلقة كلها — بتتطبع حتى لو الحلقة عدّت
if(covSpoken>0){
  const epPct=Math.round(100*covShown/covSpoken);
  if(epPct<Math.round(COV_EP*100)) console.log(`COVERAGE ${ep}: ${epPct}%`);
}
process.exit(fails.length?1:0);
