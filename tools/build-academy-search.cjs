// Build from the same sources used by the course views. --check detects stale entries.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n');
const rows=[],w={},lab=read('academy-lab.js'),theory=read('theory.html');
vm.runInNewContext(read('academy-decisions.js'),{window:w,VigilioPerformance:{}});
vm.runInNewContext(lab.split("const key='vd.academy.lab.1'")[0]+'window.units=units;})();',{window:w});
function add(c,i,title,level,num,body,decision,extra={}){
 const unit=w.vdDecisions.units.get(decision);
 const text=[unit?.title,unit?.idea,unit?.task,...body].flat(2).filter(x=>typeof x==='string').join(' ').replace(/\s+/g,' ').trim();
 rows.push({c,i,title,level,num,text,...extra});
}
let level,num;
const projects=theory.split('const projects={')[1].split('};')[0];
for(const line of theory.split('<script id="scores" type="text/plain">')[1].split('</script>')[0].trim().split('\n')){
 const [i,title,intro,,,focus,,recap]=line.split('|');
 if(i.startsWith('@')){level=title[0];num=0;continue}
 add(-1,i,title,level,++num,[intro,focus,recap],i,{requiresProject:projects.includes("'"+i+"':")});
}
const plans=vm.runInNewContext('('+theory.split('const productionPlans=')[1].split('\n };')[0]+'\n})');
for(const [levelId,examples] of Object.entries(plans)){
 const lesson=rows.find(r=>r.i==='resumen-'+levelId);
 examples.forEach(([,title,bpm,tip],example)=>add(-1,lesson.i,title,lesson.level,lesson.num,[tip,bpm+' BPM'],null,{example}));
}
for(const [c,code] of ['01','02','03','03.5','04','05','06','07','08','09'].entries()){
 const src=read('academy-'+code+'.js').split('window.vdCourse(')[1];
 const data=JSON.parse(src.slice(0,src.lastIndexOf(']);')+1));
 (c===1?w.vdDecisions.composition(data):data).forEach((l,i)=>{
  const prefix=['','','arr:','sound:','prod:','mix:','master:'][c];
  add(c,i,l.title,c?l.level:'BBBIIIIAAIIAIBBIBIIAIASS'[i],l.number||i+1,[l.goal,l.why,l.detail,l.listen,l.task,l.challenge],c===1?l.study:prefix&&prefix+(i+1));
 });
}
const mastery=read('academy10/course.html');
const array=name=>JSON.parse(mastery.split('const '+name+'=')[1].split('\n')[0].trim().replace(/;$/,''));
array('LESSONS').forEach((l,i)=>add(10,i,l.title,'BIAS'[Math.floor(i/50)],i+1,[l.goal,l.method,l.task,l.listen]));
array('ACADEMIES').forEach((a,j)=>a.topics.forEach(([title,...steps],i)=>add(11,j+'-'+i,a.name+' · '+title,'',i+1,steps)));
for(const u of w.units)add(12,u.id,u.title,'',u.n||'', [u.tip,u.controls.map(k=>k.name)],null,{family:u.studio||({5:'mixing',6:'mastering'})[u.course]||'synth'});
const out=lab.split('\n')[0]+'\nself.vdSearchRows=[\n'+rows.map(r=>JSON.stringify(r)).join(',\n')+'\n];\n';
assert.equal(rows.length,new Set(rows.map(r=>[r.c,r.i,r.example].join(':'))).size);
assert(rows.every(r=>r.title&&r.text&&typeof r.level==='string'&&/^[BIAST]?$/.test(r.level)));
const file='academy-search-data.js';
if(process.argv.includes('--check'))assert(read(file)===out,'Run node tools/build-academy-search.cjs');
else fs.writeFileSync(path.join(root,file),out);
console.log(rows.length,'records',Buffer.byteLength(out),'bytes');
