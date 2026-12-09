// numbers.js — مفكك الأرقام المنطوقة في السكربت. مستقل عن qa.js عشان الاختبارات تشتغل عليه.
// usage: const {voNumbers}=require('./numbers.js')

const toLatin=s=>s.replace(/[\u0660-\u0669]/g,d=>String(d.charCodeAt(0)-0x0660)).replace(/\u066B/g,'.').replace(/\u066A/g,'%');
// «مية» في العامية = مية الشرب، مش ١٠٠ — بتتحسب بس في التركيب «مية وتمانين»
const NUMWORDS={'صفر':0,'نصف':0.5,'ربع':0.25,'مية':100,'ميتين':200,'تلاتمية':300,'تلتماية':300,'تلاتمائة':300,'اربعمية':400,'خمسمية':500,'ستمبة':600,'ستمية':600,'سبعمية':700,'تمنمية':800,'تمنمائة':800,'تسعمية':900,'الف':1000,'ألف':1000,'الفين':2000,'مليونين':2000000,'مليارين':2000000000,'تمنين':80,
 'عشرين':20,'تلاتين':30,'اربعين':40,'خمسين':50,'ستين':60,'سبعين':70,'تمانين':80,'تسعين':90,
 'ست':6,'سبع':7,'تمان':8,'تسع':9,'تلات':3,'اربع':4,'خمس':5,'واحدة':1,'عشرة':10,'حداشر':11,'احداشر':11,'اتناشر':12,'اثناشر':12,'تمنتاشر':18,'تمانتاشر':18,'تلاتاشر':13,'اربعتاشر':14,'خمستاشر':15,'ستاشر':16,'سبعتاشر':17,'تسعتاشر':19,
 'اتنين':2,'تنين':2,'تلاتة':3,'اربعة':4,'خمسة':5,'ستة':6,'سبعة':7,'تمانية':8,'تسعة':9,'واحد':1};
const MIDDLE_QA=new Set(['الصيف','الشتا','الشتاء','الشهر','السنة','السنه','الليل','النهار','الطريق','الترعة','الحقل','اليوم','الموسم','النوبة','الرحلة','الفصل','الاسبوع']);
const TOL=0.02;               // تسامح نسبة: الكلام بيقرّب (182 مقابل «مية وتمنين» = 1.1%)
const SCALES=[1,100,1e3,1e6,1e9,0.01,0.001]; // تكافؤ المقاس: 96 سنتيمتر على الشاشة = 0.96 متر · 5 مليون سنة = 5
const digitsIn=t=>toLatin(t).match(/\d[\d.,]*/g)?.map(x=>parseFloat(x.replace(/,/g,'')))||[];
const norm=n=>Number(n).toString();

function wordsToNumbersAll(text){
  // HALF_AFTER_NUM: «نص» = نصف بس لو بعد رقم («خمسة ونص»)؛ «نص بنود» = نص مكتوب ومش رقم
  text=String(text).replace(/([\u0621-\u064A]+)\s+و?\s*نص(?!ف)(?![\u0621-\u064A])/g,(m,w)=>{
    const ok=(w in NUMWORDS)||(w.replace(/^و/,'') in NUMWORDS)||/^(مية|الف|ألف|مليون|مليار)$/.test(w); return ok?w+' ونصف':m;});
  // الأسعار: عملة + كسر + سنت/قرش · «دولارين واتنين وتلاتين سنت» = 2.32 · «خمسة وعشرين سنت» = 0.25
  // «سنت» لازم تكون كلمة كاملة: «سنتيمتر» مش سنتات
  const CURV={'دولارين':2,'دولار':1,'جنيهين':2,'جنيه':1,'يورو':1,'ريال':1};
  const GLUED_H={'واحد':1,'اتنين':2,'تنين':2,'تلاتة':3,'تلات':3,'تلت':3,'اربعة':4,'اربع':4,
    'خمسة':5,'خمس':5,'ستة':6,'ست':6,'سبعة':7,'سبع':7,'تمانية':8,'تمان':8,'تمن':8,'تسعة':9,'تسع':9};
  const val0=w=>{let x=String(w).replace(/[أإآ]/g,'ا'); for(let n=0;n<3;n++){ if(x in NUMWORDS) return NUMWORDS[x];
    const g=/^([\u0621-\u064A]+?)ماي?ة$/.exec(x);   // GLUED_HUNDREDS: ستماية = 600
    if(g && GLUED_H[g[1]]!=null) return GLUED_H[g[1]]*100;
    if(!/^[ولبفك]/.test(x)) break; x=x.slice(1);} return null;};
  const sumPh=ph=>{let v=0,hit=false; for(const w of ph.split(/\s+/)){ const x=val0(w); if(x!=null){v+=x;hit=true;} } return hit?v:null;};
  const pre=[];
  let T=String(text);
  T=T.replace(/(?:ب)?(دولارين|دولار|جنيهين|جنيه|يورو|ريال)\s+و?([\u0621-\u064A]+(?:\s+و[\u0621-\u064A]+)*)\s+(سنت|قرش)(?![\u0621-\u064A])/g,(m,cur,mid)=>{
    const b=CURV[cur]; const v=sumPh(mid); if(b==null||v==null) return m;
    pre.push(+(b+v/100).toFixed(2)); return ' '; });
  T=T.replace(/(^|[^\u0621-\u064A])([\u0621-\u064A]+(?:\s+و[\u0621-\u064A]+)*)\s+(سنت|قرش)(?![\u0621-\u064A])/g,(m,p1,mid)=>{
    const v=sumPh(mid); if(v==null||v>=100) return m;
    pre.push(+(v/100).toFixed(2)); return p1+' '; });
  T=T.replace(/(?:ب)?(دولارين|دولار|جنيهين|جنيه|يورو|ريال)\s+و([\u0621-\u064A]+(?:\s+و[\u0621-\u064A]+)*)/g,(m,cur,mid)=>{
    const b=CURV[cur]; const v=sumPh(mid); if(b==null||v==null||v>=100) return m;
    pre.push(+(b+v/100).toFixed(2)); return ' '; });
  // جمع المركّب ومضاعفاته: «ألف وستمبة وخمسين» = 1650 · «مية وخمسة وتلاتين ألف» = 135000
  const W=T.split(/[^\u0621-\u064A]+/).filter(Boolean).map(w=>w.replace(/[أإآ]/g,'ا'));
  const MUL={'الف':1000,'الاف':1000,'تلاف':1000,'الفين':2000,'مليون':1e6,'مليونين':2e6,'مليار':1e9,'مليارين':2e9};
  const DIG={'صفر':0,'واحد':1,'اتنين':2,'تلاتة':3,'اربعة':4,'خمسة':5,'ستة':6,'سبعة':7,'تمانية':8,'تسعة':9};
  const val=val0;
  // BARE_FRAC: «فقده فاصلة تمانية وخمسين» = 0.58 — فاصلة من غير عدد قبلها يعني صفر
  for(let q=0;q<W.length;q++){ if(W[q]==='فاصلة' && (q===0 || (val(W[q-1])==null && W[q-1]!=='عشر' && W[q-1]!=='عشرة'))){ W.splice(q,0,'صفر'); q++; } }
  const MIDDLE=MIDDLE_QA;
  const out=[...pre]; let i=0;
  while(i<W.length){
    let total=0,cur=0,j=i,parts=0,scaled=false;
    while(j<W.length){
      const bare=W[j].replace(/^[ولبفك]+/,'');
      // «نص الصيف» · «نص الطريق» = وسط، مش 0.5
      if((bare==='نص'||bare==='ربع') && j+1<W.length && MIDDLE.has(W[j+1].replace(/^و/,''))){ break; }
      const v=val(W[j]);
      if(v==null) break;
      if(parts>0){
        // «و» بتجمع في رقم واحد بس لو المقادير نازلة (مية وتمانين = 180)
        // أو مركّب (خمسة وعشرين = 25). غير كده دي قايمة أرقام: خمسين وأربعين = [50,40]
        const tier=x=>x>=1000?4:x>=100?3:x>=10?2:1;
        const tv=tier(v), tp=(cur===0&&total>0)?tier(total):tier(cur);
        if(v<1){ cur+=v; }                                  // كسر بيلزق: اتنين وربع = 2.25
        else if(tp===1 && tv===2 && cur<=9){ cur=v+cur; }   // مركّب: خمسة وعشرين = 25
        else if(cur>=2 && cur<=9 && v===100){ cur=cur*100; }  // HUNDREDS_MUL: تلات مية = 300
        else if(tv<tp){ cur+=v; }
        else if(cur>=100 && cur%100!==0 && v>=10 && v<100){ cur=Math.floor(cur/100)*100+(cur%100)+v; }  // HUNDREDS_TAIL: مية تلاتة وستين = 163                           // نازل: مية وتمانين = 180
        else break;                                         // قايمة: خمسين وأربعين
        parts++; j++;
      } else { cur+=v; parts++; j++; }
      // «خمسة عشر» = 15 · «سبعة عشر» = 17 (المركّب من 11 لـ19)
      if(cur>=3 && cur<=9 && j<W.length && (W[j]==='عشر'||W[j]==='عشرة')){ cur+=10; j++; }
      // كسر عشري منطوق: «واحد فاصلة ستة وخمسين» = 1.56
      if(j<W.length && W[j]==='فاصلة'){
        j++; let frac='';
        if(j<W.length && val(W[j])!=null){ let fv=val(W[j]); j++;
          while(j<W.length && /^و/.test(W[j]) && val(W[j])!=null){ fv+=val(W[j]); j++; }
          // «ستة عشر» = 16 في الكسر العشري كمان
          if(j<W.length && W[j]==='عشر' && fv>=3 && fv<=9){ fv+=10; j++; }
          frac=String(fv);
          const digOf=w=>{ if(DIG[w]!=null) return DIG[w]; const t=w.replace(/^و/,''); return DIG[t]!=null?DIG[t]:null; };
          while(j<W.length && digOf(W[j])!=null){ frac+=digOf(W[j]); j++; }
          { let k=j, comp=fv;
            while(k<W.length && val(W[k])!=null){ const x=val(W[k]);
              comp = (x===100) ? (comp==null?100:comp*100) : ((comp==null?0:comp)+x); k++; }
            if(comp!=null && comp>=100){ frac=String(comp); j=k; } } }
        if(frac) cur=parseFloat((Math.trunc(cur)+'.'+frac));
      }
      if(j<W.length && MUL[W[j]]){ total+=(cur||1)*MUL[W[j]]; cur=0; j++; parts++; scaled=true; }
      // HUNDREDS_SPACE: كمّل كمان لو الرقم الحالي مئات صحيحة واللي بعده أقل من مية
      if(!(j<W.length && (/^و/.test(W[j]) || val(W[j])===100 || (cur>=100 && cur%100===0 && val(W[j])!=null && val(W[j])>0 && val(W[j])<100)))) break;
    }
    if(parts===0){ i++; continue; }
    total+=cur;
    // «مية» لوحدها في العامية = مية الشرب، مش ١٠٠
    if(parts===1 && !scaled && /^[ولبفك]*مية$/.test(W[i])){ i=j; continue; }
    out.push(total); i=j;
  }
  return out;
}

function wordsToNumbers(text){
  // CLAUSE_SPLIT: الترقيم بيفصل أرقام مستقلة — «مية تلاتة وستين، وتلات مية» = [163,300]
  const parts=String(text||'').split(/[،؛:.!؟\n]+/);
  if(parts.length<2) return wordsToNumbersAll(text);
  const out=[];
  for(const q of parts){ for(const v of wordsToNumbersAll(q)) out.push(v); }
  return out;
}

// أرقام مشهد واحد: اللي بيتقال + القيم بالمتر (للمقارنة مع شاشة بالوحدات التانية)
function voNumbers(vo){
  const FRAC=[['واحد فاصلة اتنين',1.2],['نصف ملليمتر',0.5],['نص متر',0.5],
              ['خمسة عشر في المية',0.15],['ستة من عشرة',0.6],['تمنية في المية',8],
              ['جزء من عشرين',0.05],['جزء من عشرة',0.1]];
  const nw=w=>{ if(!w) return null; const s0=String(w).replace(/[أإآ]/g,'ا');
    if(s0 in NUMWORDS) return NUMWORDS[s0];
    const s1=s0.replace(/^و/,'');
    return (s1 in NUMWORDS)?NUMWORDS[s1]:null; };
  const phraseVal=str=>{ let v=0,hit=false,last='';
    for(const w0 of String(str).split(/\s+/)){ let w=String(w0).replace(/[أإآ]/g,'ا');
      if(!(w in NUMWORDS)) w=w.replace(/^و/,'');
      last=w;
      if(w==='نص'||w==='نصف'){ v+=0.5; hit=true; continue; }
      if(w in NUMWORDS){ v+=NUMWORDS[w]; hit=true; } }
    // «خمسة عشر» = 15: العشر بعد آحاد من ٣ لـ٩ بيضيف ١٠ (عشر نفسها مش في القاموس)
    if(hit && (last==='عشر'||last==='عشرة') && v>=3 && v<=9) v+=10;
    return hit?v:null; };
  const metres=[];
  const pushM=v=>{ if(v!=null&&isFinite(v)) metres.push(+v.toFixed(3)); };
  const mapped=[];
  let T=String(vo);
  // «خمسة عشر من المية» = 0.15 · «عشرين من الألف» = 0.02 — أي «X من <مقام>» كسر، مش عدد صحيح
  { const DEN={'عشرة':10,'العشرة':10,'مية':100,'المية':100,'مايه':100,'الالف':1000,'الف':1000,'مليون':1e6,'المليون':1e6};
    T=T.replace(/([\u0621-\u064A]+(?:\s+(?!من\s)[\u0621-\u064A]+)*)\s+من\s+(عشرة|العشرة|مية|المية|ال[اأإآ]لف|[اأإآ]لف|مليون|المليون)(?![\u0621-\u064A])/g,(m,a,d)=>{
      const v=phraseVal(a); const den=DEN[String(d).replace(/[أإآ]/g,'ا')];
      if(v==null||!den) return m;
      mapped.push(+(v/den).toFixed(6)); return ' ';
    });
  }
  // المركّب: «متر وواحد وتلاتين سنتيمتر» = 1.31 · «اتنين متر وتلاتين سنتيمتر» = 2.30
  T=T.replace(/([\u0621-\u064A]+)\s+متر\s+و([\u0621-\u064A]+(?:\s+و[\u0621-\u064A]+)*)\s+سنتيمتر/g,(m,a,b)=>{
    const x=phraseVal(a),y=phraseVal(b); if(y==null) return m;
    const v=+((x!=null?x:1)+y/100).toFixed(3); pushM(v); mapped.push(v); return ' ';});
  T=T.replace(/متر\s+و([\u0621-\u064A]+(?:\s+و[\u0621-\u064A]+)*)\s+سنتيمتر/g,(m,b)=>{
    const y=phraseVal(b); if(y==null) return m;
    const v=+(1+y/100).toFixed(3); pushM(v); mapped.push(v); return ' ';});
  // الكسر بيلزق في الوحدة اللي قبله: «متر ونص» = 1.5 · «متر وربع» = 1.25
  T=T.replace(/ربع\s+واحد/g,()=>{mapped.push(0.25);return ' ';});
  // «مليونين ونص» = 2.5 مليون · «ألفين ونص» = 2500 — النص بيتضرب في الوحدة الكبرى
  T=T.replace(/(مليونين|مليارين|الفين|ألفين)\s+ونص(?!ف)/g,(m,w)=>{
    const v=/مليونين/.test(w)?2.5e6:(/مليارين/.test(w)?2.5e9:2500);
    mapped.push(v); return ' ';});
  T=T.replace(/متر\s+ونص/g,()=>{pushM(1.5);mapped.push(1.5);return ' ';});
  T=T.replace(/متر\s+وربع/g,()=>{pushM(1.25);mapped.push(1.25);return ' ';});
  T=T.replace(/متر\s+كامل/g,()=>{pushM(1);mapped.push(1);return ' ';});
  // القيم بالمتر للوحدات الأصغر: «96 سنتيمتر» = 0.96 · «75 مم» = 0.075
  // (النص ما بيتشالش — الرقم المنطوق بيفضل زي ما هو، والقيمة بالمتر بتتسجل لوحدها)
  const valOf=ph=>{ const v=phraseVal(ph); if(v!=null) return v; const d=digitsIn(ph); return d.length?d[0]:null; };
  const TL=toLatin(T);
  for(const mm2 of TL.matchAll(/([\u0621-\u064A0-9.]+(?:\s+و[\u0621-\u064A]+)*)\s+سنتيمتر/g)){
    const x=valOf(mm2[1]); if(x!=null) pushM(x/100);
  }
  for(const mm2 of TL.matchAll(/([\u0621-\u064A0-9.]+(?:\s+و[\u0621-\u064A]+)*)\s+(?:ملليمتر|مليمتر)(?![\u0621-\u064A])/g)){
    const x=valOf(mm2[1]); if(x!=null) pushM(x/1000);
  }
  // «مم» لوحدها كلمة (مش جوه «ممكن»)
  for(const mm2 of TL.matchAll(/([\u0621-\u064A0-9.]+)\s+مم(?![\s]*[\u0621-\u064A])/g)){
    const x=valOf(mm2[1]); if(x!=null) pushM(x/1000);
  }
  // الاختصار «سم» (بأرقام عربي أو لاتيني)
  for(const mm2 of TL.matchAll(/([\u0621-\u064A0-9.]+)\s+سم(?![\s]*[\u0621-\u064A])/g)){
    const x=valOf(mm2[1]); if(x!=null) pushM(x/100);
  }
  let vo2=T;
  // النطاقات: «بين واحد واتنين» = ١ و٢، مش مجموعهم ٣
  const rangeRx=/بين\s+([\u0621-\u064A]+)\s+و([\u0621-\u064A]+)/g;
  let rm; while((rm=rangeRx.exec(T))){
    const a=nw(rm[1]), b=nw(rm[2]);
    if(a!=null&&b!=null){ mapped.push(a,b); vo2=vo2.split(rm[0]).join(' '); }
  }
  FRAC.forEach(([ph,v])=>{ if(vo2.includes(ph)){ mapped.push(v); vo2=vo2.split(ph).join(' '); } });
  const spoken=new Set([...digitsIn(vo),...wordsToNumbers(vo2),...mapped]);
  // «نص» كسر إلا لو بمعنى «وسط» (نص الصيف · نص الطريق)
  // «نص» = 0.5 بس لو بعدها وحدة قياس. «نص البحث» · «نص الكود» = كلمة text/body مش رقم.
  { const UNITS=new Set(['متر','سنتيمتر','مليمتر','مم','سم','كيلو','كيلومتر','كجم','كيلوجرام','طن','لتر','جالون','بوصة','قدم','ياردة','ساعة','يوم','دقيقة','ثانية','مية','المية','بالمية','كوب','مكعب']);
    const mm=/(^|\s)نص\s+([\u0621-\u064A]+)/.exec(vo);
    if(mm && UNITS.has(String(mm[2]).replace(/[أإآ]/g,'ا'))) spoken.add(0.5); }
  return {spoken, metres};
}

const UNITMAP=[
  [/mg\s*\/\s*l|مليجرام لكل لتر|مليجرام\/لتر/i,'mg/l'],
  [/m\s*\u00B3\s*\/\s*day|متر مكعب في اليوم/i,'m3/day'],
  [/m\s*\u00B3|متر مكعب/i,'m3'],
  [/m\s*\u00B2|متر مربع/i,'m2'],
  [/km\s*\u00B2|كيلومتر مربع/i,'km2'],
  [/mm\s*\/\s*year|ملليمتر في السنة|مم في السنة/i,'mm/year'],
  [/mm\s*\/\s*day|ملليمتر في اليوم|مم في اليوم/i,'mm/day'],
  [/\bmm\b|ملليمتر|\bمم\b/i,'mm'],
  [/\bkm\b|كيلومتر/i,'km'],
  [/\bcm\b|سنتيمتر/i,'cm'],
  [/\/\s*year|في السنة/i,'/year'],
  [/\/\s*day|في اليوم/i,'/day'],
  [/\bm\b|\bمتر\b/i,'m']
];
const unitsIn=t=>{const out=new Set();UNITMAP.forEach(([rx,c])=>{if(rx.test(t))out.add(c);});return out;};
// المقاييس المسموحة: 100 و1000 بس لما وحدة الصوت ووحدة الشاشة مختلفين فعلًا
// \b مش بيفصل بين حروف عربية، فبنشيل الوحدات الأطول الأول
function unitKinds(t){
  const s0=String(t);
  const cm=/سنتيمتر|\bcm\b/i.test(s0);
  const mm=/ملليمتر|مليمتر|\bmm\b|(^|\s)مم(\s|$)/i.test(s0);
  const rest=s0.replace(/سنتيمتر|ملليمتر|مليمتر/g,' ');
  const m=/متر|\bm\b/i.test(rest);
  return {cm:cm,mm:mm,m:m};
}
function scalesFor(voText,scrText){
  const A=unitKinds(voText), B=unitKinds(scrText);
  const out=[1,1e6,1e9];
  if((A.cm&&B.m)||(A.m&&B.cm)) out.push(100,0.01);
  if((A.mm&&B.m)||(A.m&&B.mm)) out.push(1000,0.001);
  if((A.cm&&B.mm)||(A.mm&&B.cm)) out.push(10,0.1);
  return out;
}

// رقم مقرّب على الشاشة لرقم بوحدة تانية = نفس الحاجة (96 سم = 0.96 متر)
const near=(n,arr,scales)=>arr.some(x=>(scales||[1,1e6,1e9]).some(k=>Math.abs(n-x*k)<=TOL*Math.max(Math.abs(x*k),1e-9)));


// ---- CARD_NUM: أرقام نص الكارت — «مية وستين» → ١٦٠ · «واحد فاصلة سبعة عشر» → ١٫١٧ ----
const ARD='٠١٢٣٤٥٦٧٨٩';
// LATIN_OUT: المخرَج أرقام لاتينية (160 · 1.17) — كل الموقع والدفعة لاتينية
function arNum(n){
  let v=Number(n);
  if(!isFinite(v)) return String(n);
  return String(Math.round(v*1000)/1000);
}
const NUMTOK=new Set(['فاصلة','مية','الف','ألف','مليون','مليار','نص','عشر','عشرة','عشرين','تلاتين','اربعين','خمسين','ستين','سبعين','تمانين','تسعين','ميتين','تلاتمية','اربعمية','خمسمية','ستمبة','سبعمية','تمنمية','تسعمية','الفين','مليونين','مليارين']);
function isNumTok(w){
  const s=String(w).replace(/[أإآ]/g,'ا');
  if(s in NUMWORDS) return true;
  if(s.length>2 && s[0]==='و'){ const r=s.slice(1); if((r in NUMWORDS)||NUMTOK.has(r)) return true; }
  return NUMTOK.has(s);
}
// CARD_NUM_OFF: التحويل مقفول بأمر صاحب الشغل (٩ كروت بأرقام غلط على حصة وكيل واحد).
// الرقم الغلط على الشاشة أسوأ من رقم مكتوب حروف — الكارت بيرجع يكتب النص زي ما هو.
// التحويل محفوظ تحت باسم _digitizeTextOn لحد ما يبقى مضمون (كسر رقم-رقم، بـ/لـ ملزوقة، صفر داخلي بيسقط).
function digitizeText(text){
  return String(text || '');
}
function _digitizeTextOn(text){
  const src=String(text||'');
  if(!src.trim()) return src;
  const split=w=>{ const m=String(w).match(/^([\s\S]*?)([،؛:.!؟…"'»«)(\]]*)$/); return m?[m[1],m[2]]:[String(w),'']; };
  const toks=src.split(/(\s+)/);
  const out=[]; let i=0;
  while(i<toks.length){
    if(/^\s*$/.test(toks[i])){ out.push(toks[i++]); continue; }
    let [core,tail]=split(toks[i]);
    let lead='';
    if(!isNumTok(core) && core.length>2 && core[0]==='\u0644' && isNumTok(core.slice(1))){ lead='\u0644'; core=core.slice(1); }
    // LEAD_FRAC: «فاصلة» في أول الران مش رقم لوحدها — دي كسر تابع لرقم مكتوب قبله
    if(!isNumTok(core) || core.replace(/[أإآ]/g,'ا')==='فاصلة'){ out.push(toks[i++]); continue; }
    let last=i, run=[core], k=i+1;
    while(k<toks.length){
      if(/^\s*$/.test(toks[k])){ k++; continue; }
      const [ck,tk]=split(toks[k]);
      if(ck.length>2 && ck[0]==='\u0644' && isNumTok(ck.slice(1))) break;
      if(!isNumTok(ck)) break;
      run.push(ck); last=k; tail=tk; k++;
    }
    const runText=run.join(' ');
    const parseText=runText.replace(/(^|\s)وفاصلة(?=\s|$)/g,'$1فاصلة');
    const vals=wordsToNumbersAll(parseText);
    const one0=run.length===1?run[0].replace(/[أإآ]/g,'ا'):'';
    const one=one0.replace(/^و/,'');
    const FRAC=['نصف','ربع','نص','واحد','واحدة','واحده'];
    const guard=!(run.length===1 && (/^[لبفك]*مية$/.test(one) || FRAC.includes(one0) || FRAC.includes(one)));
    out.push((vals.length===1 && isFinite(vals[0]) && guard) ? lead+arNum(vals[0])+tail : lead+runText+tail);
    i=last+1;
  }
  return out.join('');
}
module.exports={arNum,digitizeText,toLatin,digitsIn,norm,near,unitsIn,scalesFor,UNITMAP,NUMWORDS,MIDDLE_QA,SCALES,TOL,wordsToNumbers,voNumbers};
