// render.js — خط الإنتاج كامل لحلقة واحدة. الصوت معامل، مش مكتوب في الكود.
// usage: node render.js gw-s1-e10 --audio /downloads/xxx.wav [--out /downloads/gw-s1-e10.mp4]
//        [--chunk 15] [--fps 30] [--no-qa] [--strict-qa]
const fs=require('fs'), path=require('path'), {spawnSync}=require('child_process');
const V=__dirname;
const args=process.argv.slice(2);
const ep=args[0];
const opt=(n,d)=>{const i=args.indexOf(n);return i>0?args[i+1]:d;};
const flag=n=>args.includes(n);
if(!ep){console.error('usage: node render.js <episode> --audio <file>');process.exit(2);}
const audio=opt('--audio');
const out=opt('--out',`/downloads/${ep}.mp4`);
const chunk=parseFloat(opt('--chunk',15));
const fps=parseInt(opt('--fps',30));
const html=`${V}/videos/${ep}.html`, tl=`${V}/timelines/${ep}_timeline.json`;
for(const f of [html,tl]) if(!fs.existsSync(f)){console.error('missing',f);process.exit(2);}
if(!audio){console.error('محتاج --audio <ملف الصوت>');process.exit(2);}
if(!fs.existsSync(audio)){console.error('missing audio',audio);process.exit(2);}

// 0) الفحوص قبل أي رندر
if(!flag('--no-qa')){
  const qa=spawnSync('node',[`${V}/qa.js`,ep],{encoding:'utf8'});
  process.stdout.write(qa.stdout||'');
  if(qa.status!==0){
    if(flag('--strict-qa')){console.error('QA فشل — --strict-qa: مش هرندر.');process.exit(1);}
    console.error('تحذير: QA فشل — الرندر مكمل. (--strict-qa يمنع، --no-qa يتخطى)');
  }
  // الفحص ٨ بيتشغّل من tools/video/qa-render.js بس — مفيش نسخة هنا.
  // نسخة تانية جوه الرندر = حكمين بيتخانقوا، وأي crash (زي puppeteer-core مش موجود) بيتقرا «فشل».
}

const tlData=JSON.parse(fs.readFileSync(tl,'utf8'));
const total=tlData.scenes.reduce((a,s)=>a+s.dur,0);
console.log(`الحلقة ${ep}: ${tlData.scenes.length} مشاهد · ${total.toFixed(2)} ثانية`);

// 0) بصمة القالب — مفتاح الكاش. أي تغيير في أي ملف من دول = شرائح جديدة.
const crypto=require('crypto');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const TFILES=['layout.js','drawlib.js','engine.js','gen/tpl_head.py'];
const TH=sha(TFILES.map(f=>sha(fs.readFileSync(path.join(V,f)))).join('|')).slice(0,8);
// بصمة الحلقة = html الحلقة + التايم‌لاين + بصمة القالب. تغيير المحتوى بيبطل شرائح الحلقة دي بس،
// وتغيير القالب بيبطل الكل. الاتنين لازم يكونوا في المفتاح.
const EH=sha(sha(fs.readFileSync(html))+sha(fs.readFileSync(tl))+TH).slice(0,8);
console.log(`template: ${TH} · episode: ${EH}`);

// 1) رندر على شرائح (كل شريحة تحت حد التنفيذ)
const parts=[]; let t=0, i=0, nDrawn=0, nReused=0;
const tRender=Date.now();
while(t<total-0.01){
  const end=Math.min(t+chunk,total);
  const part=`/tmp/${ep}_${EH}_part${i}.mp4`;
  // استئناف: لو الشريحة اتعملت قبل كده وبطولها الصح، متعملهاش تاني
  const want=+(end-t).toFixed(2);
  if(fs.existsSync(part)){
    const pr=spawnSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',part],{encoding:'utf8'});
    const got=parseFloat((pr.stdout||'').trim());
    if(Math.abs(got-want)<0.15){nReused++;console.log(`  شريحة ${i}: موجودة (${got.toFixed(2)}s) — تخطي`); parts.push(part); t=end; i++; continue;}
    fs.unlinkSync(part);
  }
  const t0=Date.now();
  // الشريحة بتتكتب باسم مؤقت، والاسم النهائي مبيظهرش غير بعد ما نتأكد إن طولها صح.
  // كده شرريحة اتقطعت في النص (رندر اتقتل، كروم وقع) مستحيل تتحسب «موجودة».
  const tmp=part+'.tmp.mp4';
  try{fs.unlinkSync(tmp);}catch(e){}
  const r=spawnSync('node',[`${V}/capture.js`,html,tl,tmp,'--start',String(t),'--end',String(end)],{encoding:'utf8'});
  if(r.status!==0){try{fs.unlinkSync(tmp);}catch(e){} console.error('capture failed on chunk',i,r.stderr||r.stdout);process.exit(1);}
  const vp=spawnSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',tmp],{encoding:'utf8'});
  const vd=parseFloat((vp.stdout||'').trim());
  if(!isFinite(vd)||Math.abs(vd-want)>0.15){try{fs.unlinkSync(tmp);}catch(e){} console.error(`chunk ${i}: طول الشريحة ${vd}s مش ${want}s — اترمت`);process.exit(1);}
  fs.renameSync(tmp,part);
  console.log(`  شريحة ${i}: ${t.toFixed(2)}→${end.toFixed(2)} (${((Date.now()-t0)/1000).toFixed(0)}s)`);
  nDrawn++; parts.push(part); t=end; i++;
}
const rsec=(Date.now()-tRender)/1000;
console.log(`template: ${TH} · episode: ${EH} · drawn: ${nDrawn} · reused: ${nReused} · expected: ${i}`);
// الإنذار بيقيس زمن الرسم لكل شريحة مرسومة — مش الزمن الكلي.
// نداء قصير بيرسم شريحة واحدة والباقي reused مش عيب، فمفيش إشارة لما drawn=0.
if(nDrawn>0){
  const per=rsec/nDrawn;
  if(per < 15) console.log(`⚠ SPEED-SUSPECT: ${per.toFixed(1)}s للشريحة (${nDrawn} مرسومة من ${i} · ${rsec.toFixed(1)}s إجمالي) — تحذير، مش رفض`);
}
fs.writeFileSync(`/tmp/${ep}_concat.txt`, parts.map(p=>`file '${p}'`).join('\n'));
let r=spawnSync('ffmpeg',['-v','error','-f','concat','-safe','0','-i',`/tmp/${ep}_concat.txt`,'-c','copy','-y',`/tmp/${ep}_silent.mp4`],{encoding:'utf8'});
if(r.status!==0){console.error('concat failed',r.stderr);process.exit(1);}

// 2) المكس: الصوت معامل، والحدود من طول الفيديو
r=spawnSync('ffmpeg',['-v','error','-i',`/tmp/${ep}_silent.mp4`,'-i',audio,
  '-map','0:v','-map','1:a','-c:v','copy',
  '-af',`alimiter=limit=0.85:level=false,apad=whole_dur=${total.toFixed(2)}`,
  '-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart','-y',out],{encoding:'utf8'});
if(r.status!==0){console.error('mux failed',r.stderr);process.exit(1);}

// 3) القياس
const probe=spawnSync('ffprobe',['-v','error','-show_entries','format=duration,size:stream=codec_type,codec_name,width,height,duration','-of','json',out],{encoding:'utf8'});
const vol=spawnSync('ffmpeg',['-hide_banner','-i',out,'-af','volumedetect','-f','null','-'],{encoding:'utf8'});
const mean=(vol.stderr.match(/mean_volume:\s*([-\d.]+ dB)/)||[])[1];
const max=(vol.stderr.match(/max_volume:\s*([-\d.]+ dB)/)||[])[1];
const mid=`/downloads/${ep}-mid.png`;
spawnSync('ffmpeg',['-v','error','-ss',String((total*0.6).toFixed(2)),'-i',out,'-frames:v','1','-y',mid]);
const p=JSON.parse(probe.stdout||'{}');
const v=(p.streams||[]).find(s=>s.codec_type==='video')||{};
const a=(p.streams||[]).find(s=>s.codec_type==='audio')||{};
console.log(JSON.stringify({ep,out,
  video_seconds:+(v.duration||0), audio_seconds:+(a.duration||0),
  size_mb:+(((p.format||{}).size||0)/1048576).toFixed(2),
  resolution:`${v.width}x${v.height}`, mean_volume:mean, max_volume:max, mid_frame:mid},null,1));
