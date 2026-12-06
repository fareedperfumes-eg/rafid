s=open('tools/build-exam-index.js',encoding='utf-8').read()
old='if (seen[key]) { stats.duplicate++; return; }'
new=('if (seen[key]) { stats.duplicate++; var D=global.__D=global.__D||{bySection:{},byChapter:{},same:0,cross:0,samples:[]};'
     'var sec=String(key).split("|")[0]; D.bySection[sec]=(D.bySection[sec]||0)+1;'
     'D.byChapter[id]=D.byChapter[id]||{}; D.byChapter[id][sec]=(D.byChapter[id][sec]||0)+1;'
     'if(seen[key]===id){D.same++;}else{D.cross++;}'
     'if(D.samples.length<8)D.samples.push(id+" ["+sec+"] "+String(stem).slice(0,60)); return; }')
s=s.replace(old,new)
s=s.replace('seen[key] = 1;','seen[key] = id;')
s=s.replace('console.log(JSON.stringify(built.stats, null, 1));',
            'console.log(JSON.stringify(built.stats, null, 1));\nconsole.log("DUPS " + JSON.stringify(global.__D||{}));',1)
open('tools/bi-tmp.js','w',encoding='utf-8').write(s)
print('ok')
