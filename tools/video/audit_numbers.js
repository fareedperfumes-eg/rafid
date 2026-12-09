const fs=require('fs'),path=require('path');
const {voNumbers}=require('./numbers.js');
const ROOT=path.join(__dirname,'..','..','content','series');
const dirs=fs.readdirSync(ROOT).filter(d=>fs.statSync(path.join(ROOT,d)).isDirectory());
let eps=0,empty=0,partial=0,complete=0; const miss=[]; let totMiss=0;
for(const d of dirs){
  for(const f of fs.readdirSync(path.join(ROOT,d)).filter(x=>/^e\d+\.json$/.test(x))){
    const doc=JSON.parse(fs.readFileSync(path.join(ROOT,d,f),'utf8'));
    const sc=((doc.script||{}).scenes)||[]; if(!sc.length) continue;
    eps++;
    const vo=sc.map(s=>s.vo||'').join(' ');
    const {spoken}=voNumbers(vo);
    const reg=new Set();
    for(const n of (doc.numbers||[])){
      const m=String(n.v||'').match(/\d+(?:\.\d+)?/g); if(m) m.forEach(x=>reg.add(parseFloat(x)));
    }
    const near=(a,b)=>Math.abs(a-b)<=0.02*Math.max(Math.abs(a),Math.abs(b),1e-9);
    const missing=[...spoken].filter(v=>v>2 && ![...reg].some(r=>near(v,r)));
    if(!reg.size) empty++;
    else if(missing.length) { partial++; totMiss+=missing.length; if(miss.length<12) miss.push(`${d}/${f}: ناقص ${missing.slice(0,6).join(',')} (مسجّل ${[...reg].length})`); }
    else complete++;
  }
}
console.log(JSON.stringify({episodes:eps,numbers_empty:empty,numbers_partial:partial,numbers_complete:complete,avg_missing:partial?+(totMiss/partial).toFixed(1):0,samples:miss},null,1));
