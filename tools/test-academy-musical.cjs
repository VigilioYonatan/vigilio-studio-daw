const assert=require('node:assert/strict');
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
global.self=global;
require('../academy-search-data.js');
require('../academy-musical.js');
require('../academy-production-study.js');
require('../academy-context.js');
const meter=(p,x)=>({stepsPerBar:16,tsNum:4,tsDen:4,bpm:x>=1?110:100});
const engine=vdStudyContext.create(vdSearchRows.filter(r=>r.example==null),[],meter);
const event=(p,s,d=1,v=90)=>({p,s,d,v});
const kit={kind:'drum',id:'kit',name:'Drums'},keys={kind:'serum',id:'s',name:'Synth'};
const project=(notes,t=keys)=>({tracks:[t],clips:[{track:0,start:0,len:2,notes,id:'c'}],tempoMap:[{bar:0},{bar:1}]});
const analyze=p=>engine.analyze(p,{ti:0,start:0,end:2});
const expect=(report,names)=>{
 for(const key of names.split(' '))assert.ok([...report.matches.values()].some(r=>r.concept===key),key)
};
for(const [a,suffix] of [[[60,64,67],''],[[60,63,67],'m'],[[60,63,66],'°'],[[60,64,68],'+'],[[60,64,67,70],'7'],[[60,64,67,71],'maj7'],[[60,62,67],'sus2'],[[60,64,67,74],'add9']]){
 const ch=vdMusicalStudy.chord(a.map(p=>({p,x:0})));
 assert.equal(ch.suffix,suffix);
}
const drum=analyze(project([0,1,2,3,4,6.5,8,10.5,12,14,16].map((s,i)=>event(36,s,1,i===1?20:90)),kit));
expect(drum,'meter roll ghost swing anticipation variation');
assert.ok(!drum.practice.beat&&!drum.practice.line);
expect(analyze(project([0,4/3,8/3].map(s=>event(42,s)),kit)),'triplet');
expect(analyze(project([0,1.12,3,8].map(s=>event(42,s,2)),kit)),'offset sync gap');
expect(analyze(project([60,62,64,60,62,64].map((p,i)=>event(p,i*2)))),'contour motif passing ear ending');
const chords=project([[64,67,72],[65,69,72],[67,71,74],[60,64,67]].flatMap((a,i)=>a.map(n=>event(n,8*i,6))));
chords.tracks.push({kind:'midi',name:'Bass'});
chords.clips.push({track:1,start:0,len:2,notes:[event(48,0)]});
const report=analyze(chords);
expect(report,'inversion voicing fifth voices major minor relative degree harmony bass reharm');
assert.equal(report.matches.get('-1//romanos').status,'possible');
const edited=structuredClone(chords);
vdMusicalStudy.change(edited,0,{type:'third',start:0,end:1},meter);
assert.equal(edited.clips[0].notes[0].p,63);assert.equal(chords.clips[0].notes[0].p,64);
assert.equal(edited.clips[0].notes[6].p,67);
assert.throws(()=>vdMusicalStudy.change(project([event(127,0)]),0,{type:'transpose',start:0,end:1,delta:1},meter));
const design=project([event(60,0)]);
design.serumStates={s:{patch:{Aon:1,Auni:3,Amode:4,Bon:1,Bmode:2,Con:1,Cmode:3,bModAMode:4,bModADepth:40,F1on:1,F1cut:33,attack:10,decay:200,sustain:70,release:80,lab:{studio:{modal:{on:true}}}},routes:[['LFO1','F1cut',25]]}};
expect(analyze(design),'sources adsr uni partial grain spec PM filter matrix lfo modal');
console.log('Musical analysis and reversible edits OK');
(async()=>{
 const b=await chromium.launch();
 try{
 const page=await openStudio(b,390,844,true);
 page.setDefaultTimeout(10000);
 const q=id=>page.locator('#vdStudy #'+id);
 const open=async notes=>page.evaluate(async notes=>{
  const p=VigilioDAW.getProject(),ti=p.tracks.findIndex(t=>t.kind==='serum'),c=p.clips.find(c=>c.track===ti);
  if(notes)c.notes=notes;
  await vdOpenStudy({trackId:p.tracks[ti].id,clipId:c.id})
 },notes);
 const snap=()=>page.evaluate(()=>JSON.stringify(VigilioDAW.getProject()));
 await open(null);
 const before=await snap();
 await q('practiceMode').selectOption('patch');
 await q('startPractice').click();
 await q('work').getByText('Reto de timbre').click();
 await q('work').getByText('Validar copia').click();
 assert.match(await q('work').textContent(),/Quedan/);
 await q('work').getByText('Restablecer copia').click();
 await q('work').getByText('Validar copia').click();
 assert.match(await q('work').textContent(),/coinciden/);
 const slider=q('work').locator('[type=range]');
 await slider.evaluate(el=>{el.value=Number(el.value)>40?10:90;el.dispatchEvent(new Event('input'))});
 const play=async()=>{
  await q('work').getByText('▶ B',{exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('#vdStudy').shadowRoot.getElementById('status').textContent.startsWith('B ·'),null,{timeout:30000});
  await q('stop').click()
 };
 await play();assert.equal(await snap(),before);
 await q('work').getByText('Ver instrumento').click();
 await q('fold').click();
 await page.waitForTimeout(400);
 assert.ok(await page.locator('.vd-devcard[data-devid^="inst_"]').count());
 await open([event(60,0),event(62,4),event(64,8)]);
 await q('practiceMode').selectOption('ear');await q('startPractice').click();
 assert.ok(await q('roll').isHidden());
 for(const k of ['C4','D4','E4'])await q('work').getByText(k,{exact:true}).click();
 await q('work').getByText('Comprobar').click();assert.match(await q('work').textContent(),/Correcto/);
 await q('work').getByText('Cerrar práctica').click();assert.ok(await q('roll').isVisible());
 await q('practiceMode').selectOption('transpose');await play();
 await open([event(60,0),event(64,0),event(67,0)]);
 await q('practiceMode').selectOption('chord');await q('startPractice').click();
 for(const k of ['E','G','C'])await q('work').getByText(k,{exact:true}).click();
 await q('work').getByText('Comprobar').click();assert.match(await q('work').textContent(),/Correcto/);
 await q('practiceMode').selectOption('third');await play();
 await page.evaluate(async()=>{
  const p=VigilioDAW.getProject(),ti=p.tracks.findIndex(t=>t.kind==='drum'),c=p.clips.find(c=>c.track===ti);
  c.notes=[{p:36,s:0,d:1,v:100},{p:36,s:4,d:1,v:80}];
  await vdOpenStudy({trackId:p.tracks[ti].id,clipId:c.id})
 });
 await q('startPractice').click();
 for(const k of ['1','5'])await q('work').getByText(k,{exact:true}).click();
 await q('work').getByText('Comprobar').click();assert.match(await q('work').textContent(),/Correcto/);
 assert.ok(await page.locator('#vdStudy main').evaluate(el=>el.scrollWidth<=el.clientWidth));
 await q('exit').click();assert.deepEqual(errors,[]);console.log('Drum Rack, dictation, harmony and patch A/B OK');
 }finally{console.log(errors);await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
