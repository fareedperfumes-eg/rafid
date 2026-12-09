// boundaries.js <ep> <wav> [series=gw-s1]
// الحدود من وقفات الصوت (silencedetect) مش من الحساب، والاختيار بين الوقفات
// بيوازن معدل الكلام: أقل فرق في كلمات/ثانية بين المشاهد. أي حد لازم يقع جوه وقفة مقاسة.
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const [ep,wav,seriesArg]=process.argv.slice(2);
const series=seriesArg||'gw-s1';
const V=__dirname;
const MINP=parseFloat(process.env.MINP||'0.25');
const d=JSON.parse(fs.readFileSync(`${path.resolve(V,'..','..')}/content/series/${series}/${ep}.json`,'utf8'));
const scenes=d.script.scenes;
const words=scenes.map(s=>s.vo.split(/\s+/).filter(Boolean).length);
const K=words.length, TOT=words.reduce((a,b)=>a+b,0);
const dur=parseFloat(spawnSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',wav],{encoding:'utf8'}).stdout.trim());
const det=spawnSync('ffmpeg',['-hide_banner','-nostats','-i',wav,'-af','silencedetect=noise=-40dB:d=0.20','-f','null','-'],{encoding:'utf8'}).stderr;
const st=[...det.matchAll(/silence_start: ([\d.]+)/g)].map(m=>+m[1]);
const en=[...det.matchAll(/silence_end: ([\d.]+)/g)].map(m=>+m[1]);
const P=[];
st.forEach((s,i)=>{const e=en[i]??dur; const len=e-s; if(len>=MINP) P.push({t:+((s+e)/2).toFixed(2),len:+len.toFixed(2)});});
const nodes=[{t:0,len:null},...P,{t:dur,len:null}];
const r=TOT/dur;
console.log(`${ep}: words ${TOT} · audio ${dur.toFixed(2)}s · ${K} scenes · ${P.length} pauses >=${MINP}s · rate ${r.toFixed(2)} wps`);
const INF=1e18;
const dp=Array.from({length:K},()=>nodes.map(()=>INF));
const par=Array.from({length:K},()=>nodes.map(()=>-1));
for(let j=1;j<nodes.length;j++){const dt=nodes[j].t; if(dt<3)continue; dp[0][j]=Math.pow(words[0]/dt-r,2);}
for(let k=1;k<K;k++){
  for(let j=1;j<nodes.length;j++){
    if(k===K-1&&j!==nodes.length-1) continue;
    let best=INF,bi=-1;
    for(let i=0;i<j;i++){
      if(dp[k-1][i]>=INF) continue;
      const dt=nodes[j].t-nodes[i].t; if(dt<3) continue;
      const c=dp[k-1][i]+Math.pow(words[k]/dt-r,2);
      if(c<best){best=c;bi=i;}
    }
    dp[k][j]=best;par[k][j]=bi;
  }
}
let j=nodes.length-1;
if(dp[K-1][j]>=INF){console.error('مفيش حل ممكن — وقفات مش كفاية');process.exit(1);}
const idx=[];
for(let k=K-1;k>=0;k--){idx.push(j); j=par[k][j];}
idx.reverse();
const cuts=[0,...idx.slice(0,K-1).map(i=>nodes[i].t),dur];
let durs=cuts.slice(1).map((c,i)=>+(c-cuts[i]).toFixed(2));
const s0=+durs.reduce((a,b)=>a+b,0).toFixed(2);
durs[durs.length-1]=+(durs[durs.length-1]+(+(dur-s0).toFixed(2))).toFixed(2);
const wps=durs.map((x,i)=>words[i]/x);
idx.slice(0,K-1).forEach((i,k)=>{
  const exp=TOT?words.slice(0,k+1).reduce((a,b)=>a+b,0)/TOT*dur:0;
  console.log(`  cut ${k+1}: ${nodes[i].t.toFixed(2)} (pause ${nodes[i].len}s, shift ${(nodes[i].t-exp).toFixed(2)})`);
});
console.log('  durations',durs.join(' · '),'sum',durs.reduce((a,b)=>a+b,0).toFixed(2));
console.log('  wps',' '+wps.map(x=>x.toFixed(2)).join(' · '),'spread',(Math.max(...wps)-Math.min(...wps)).toFixed(2));
fs.writeFileSync(`${V}/timelines/${series}-${ep}_timeline.json`,JSON.stringify({fps:30,scenes:durs.map(x=>({dur:x}))},null,1));
