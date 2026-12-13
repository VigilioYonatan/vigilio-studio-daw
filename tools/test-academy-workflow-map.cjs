const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('academy-09.js','utf8');
const rows=JSON.parse(src.split('window.vdCourse(').pop().trim().slice(0,-2));
assert.equal(rows.length,50);
assert.equal(rows.filter(r=>r.abx).length,25);
assert.equal(rows.flatMap(r=>r.steps).length,150);
assert.equal(rows.filter(r=>r.case.length===6).length,50);
for(const r of rows){
 assert.equal(r.quiz[0][1].length,3);
 assert.equal(r.refs.length,3);
 for(const v of r.refs)assert.match(v[0],/^[\w-]{11}$/);
}
const {initial,events,boundaries,plans}=vm.runInNewContext(src.slice(src.indexOf(' const styles='),src.indexOf(' function render('))+';({initial,events,boundaries,plans})');
assert.equal(plans.length,62);
for(let g=0;g<9;g++)for(const bars of [32,64,128]){
 const p=initial(g);p.bars=bars;p.contrast=100;
 const all=events(p),ends=boundaries(p);
 for(let b=0;b<bars;b++){
  const section=ends.findIndex(end=>b<end)-1;
  const lead=all.filter(e=>e.k===4&&Math.floor(e.t)===b);
  assert.equal(lead.length,p.mask[4][section]*4);
  if(b===23&&bars===32&&g===1){assert.equal(ends[4],22);assert.equal(lead.length,4)}
 }
 assert.ok(all.every(e=>e.t>=0&&e.t+e.d<=bars&&e.p>=0&&e.p<=127))
}
console.log('50 clases, 25 ABX, 150 consignas, 50 casos y 27 mapas comprobados');