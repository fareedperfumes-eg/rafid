var fs=require("fs"),path=require("path"),vm=require("vm");
var DATA="/tmp/v11/data";
var sb={window:{}};vm.createContext(sb);
fs.readdirSync(DATA).filter(function(f){return /^topic-.*\.js$/.test(f);}).sort().forEach(function(f){
  try{vm.runInContext(fs.readFileSync(path.join(DATA,f),"utf8"),sb,{filename:f});}catch(e){}
});
var T=sb.window.TOPIC_CONTENT||{};
console.log("topics loaded:",Object.keys(T).length);
["dsvv408","dsvv409","dwtv311","flvv114","flvv116"].forEach(function(id){
  var t=T[id]; if(!t){console.log(id,"missing");return;}
  var rows=[];
  (t.levels||[]).forEach(function(lv,li){(lv.quiz||[]).forEach(function(q){
    rows.push({stem:String((q.q&&q.q.ar)||""), opts:(q.options||[]).length, li:li+1});
  });});
  var counts={};rows.forEach(function(r){counts[r.stem]=(counts[r.stem]||0)+1;});
  var top=Object.keys(counts).sort(function(a,b){return counts[b]-counts[a];})[0];
  console.log("== "+id+"  quiz items:"+rows.length+"  most repeated stem x"+counts[top]);
  console.log("   "+String(top).slice(0,110));
});
