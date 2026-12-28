const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const scope={window:{},VigilioPerformance:{lessonTracks:['Drums','Bass','Pad','Melody']}};
vm.runInNewContext(read('academy-decisions.js'),scope);
const {units,build}=scope.window.vdDecisions;
const catalogue=new Map(),seen=new Map(),titles=new Set();
for(const [code,prefix] of [['02',''],['03','arr:'],['03.5','sound:'],['04','prod:'],['05','mix:'],['06','master:']]){
 const source=read('academy-'+code+'.js');
 const rows=JSON.parse(source.slice(source.lastIndexOf('window.vdCourse(')+16,source.lastIndexOf(');')));
 const counts={B:0,I:0,A:0,S:0};
 rows.forEach((row,i)=>{
  const key=prefix?prefix+(i+1):i+1;
  assert(!catalogue.has(key));
  catalogue.set(key,row);
  if(units.has(key))counts[row.level]++
 });
 assert(Object.values(counts).every(n=>n>0),code);
 console.log(code,counts)
}
let variants=0,shared=0;
for(const [id,u] of units){
 if(typeof id==='number'||id.includes(':'))assert(catalogue.has(id),String(id));
 assert(!titles.has(u.title),u.title);titles.add(u.title);
 assert(u.correct!==u.other&&u.task&&u.reason);
 const versions=new Set();
 u.options.forEach((o,i)=>{
  const {title,...score}=build(id,i,o.bpm,0,0);
  const key=JSON.stringify([score,o.drive||0]);
  assert(!versions.has(key),'Indistinguishable variants in '+title);
  versions.add(key);
  if(seen.has(key)){shared++;console.log(seen.get(key),'=',title)}
  else seen.set(key,title);
  variants++;
  for(const root of [0,7,11])for(const oct of [-1,0,1]){
   const test=build(id,i,o.bpm,root,oct),end=test.bars*16*test.tsNum/test.tsDen;
   const high=test.tracks.some(t=>t.notes.some(n=>n.p>96));
   if(high){assert.equal(oct,1);continue}
   for(const t of test.tracks){
    assert(t.notes.length>0&&t.notes.length<=128,title);
    assert(t.notes.every(n=>n.p>=24&&n.s>=0&&n.s+n.d<=end&&n.d>=.25&&n.v>0&&n.v<=127),title);
    const solo=build(id,i,o.bpm,root,oct,t.name);
    assert.equal(JSON.stringify([t]),JSON.stringify(solo.tracks),title)
   }
  }
 })
}
console.log({workshops:units.size,variants,shared,unique:seen.size});

// Exact classroom examples, in sixteenth-note steps.
const practice=(id,i)=>build('elige-'+id,i,60,0,0);
const attacks=(id,i)=>practice(id,i).tracks.at(-1).notes.map(e=>[e.p,e.s]);
const checkNotes=(actual,expected)=>assert.deepEqual(JSON.parse(JSON.stringify(actual)),expected);
for(const [i,start] of [[3,14],[4,16],[5,18]])checkNotes(attacks('ritmo',i),[[67,start],[72,start+2]]);
for(const [i,p] of [[2,59],[3,60]])checkNotes(attacks('frase',i),[[64,0],[64,4],[62,8],[p,16]]);
const base=practice('capas',2),withMelody=practice('capas',3);
checkNotes(withMelody.tracks.slice(0,2),JSON.parse(JSON.stringify(base.tracks)));
checkNotes(attacks('capas',2),[[48,0],[48,4],[43,8],[43,12]]);
checkNotes(attacks('capas',3),[[64,0],[67,4],[67,8],[64,12]]);
for(const [i,kicks] of [[0,[0,4,8,12]],[1,[0,4,8]],[2,[0,6]],[3,[0,4]],[4,[0,6,12,18]]])
 checkNotes(attacks('metro',i).filter(([p])=>p===36).map(([,s])=>s),kicks);
checkNotes(build('elige-tono',2,100,7,0).tracks[0].notes.map(n=>n.p),[67,69,71,72,74,76,78,79]);
for(const i of [0,1]){
 checkNotes(attacks('color',i).map(([p])=>p),[60,i?63:64,67]);
 checkNotes(attacks('idea',i).filter(([,s])=>s===44||s===48),[[71,44],[72,48]]);
}
