const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await openStudio(b,1366,850,false);
  await p.click('#vdAcademy');
  const host=p.locator('#vdLearn');
  await host.locator('iframe[data-current]').waitFor({state:'attached'});
  const f=p.frames().find(x=>x.name()==='vdTheoryInline');
  const audit=await f.evaluate(()=>{
   const all=[],click=id=>$('visualCourse').querySelector('[data-tv="'+id+'"]').click();
   const capture=()=>{
    let result;
    const send=window.parent.postMessage;
    // Observe transfers without letting hundreds of exercises modify Studio.
    window.parent.postMessage=m=>{result=m.insertScore};
    try{click('place')}finally{window.parent.postMessage=send}
    if(!result)throw Error(item.id+' missing transfer');
    return result
   };
   for(const l of levels[0].rows){
    openLesson(l.id);
    for(const rows of [item.a,item.b]){
     const score=lessonScore(rows,item.bpm,'Practice',meterFor(rows));
     if(!score)throw Error(l.id);
     all.push(score)
    }
   }
   const examples=[],projects=[];
   for(const l of [...levels[0].rows.slice(13,-1).filter(l=>!vdDecisions.units.has(l.id)),...levels.map(g=>g.rows.at(-1))]){
    openLesson(l.id);
    const recap=l.id.startsWith('resumen-');
    click('tab1');
    if(recap){
     for(let i=0;i<3;i++){
      click('project'+i);
      const full=capture();projects.push(full);
      for(let k=1;k<=4;k++){
       click('isolate'+k);
       const solo=capture();
       for(const key of ['scaleRoot','scaleMode','bpm','tsNum','tsDen','bars'])if(solo[key]!==full[key])throw Error(full.title+' '+key)
      }
     }
     click('tab4')
    }
    for(let j=0;j<7;j++){
     if(recap)click('excerpt'+j);
     else{click('level'+(j<3?0:j<5?1:2));click('example'+j)}
     examples.push(capture())
    }
   }
   openLesson('resumen-base');
   const change=(k,v)=>{const el=document.querySelector('[data-lab="'+k+'"]');el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}))};
   change('transpose',2);change('majorMode',1);click('span4');
   const transposed=capture();
   const labs=[];
   for(const id of ['base-17','base-18','base-19','base-20']){
    openLesson(id);
    for(let i=0;i<15;i++){change('tonic',i);labs.push(capture())}
   }
   return {all,examples,projects,transposed,labs}
  });
  const {all,examples,projects,transposed}=audit;
  assert.equal(all.length,96);assert.equal(examples.length,224);
  assert.deepEqual(projects.map(x=>x.bpm),[92,108,174,96,118,132,102,116,172,104,128,174,120,146,172]);
  assert.deepEqual(projects.map(x=>x.scaleMode),['major','major','harmMinor','major','major','major','major','major','major','minor','all','harmMinor','major','major','harmMinor']);
  assert.deepEqual([transposed.scaleRoot,transposed.scaleMode,transposed.bars],[2,'major',4]);
  for(const s of [...all,...examples,...projects,transposed]){
   assert.ok(Number.isInteger(s.bpm)&&s.bpm>=40&&s.bpm<=220,s.title);
   assert.ok(Number.isInteger(s.scaleRoot)&&s.scaleRoot>=0&&s.scaleRoot<12&&s.scaleMode,s.title);
   assert.ok(s.title.length<=96&&!/[<>&"']/.test(s.title),s.title);
   for(const n of s.tracks?.flatMap(t=>t.notes)||s.notes)
    assert.ok(n.p>=24&&n.p<=96&&n.d>=.25&&n.s>=0&&n.s+n.d<=s.bars*16*s.tsNum/s.tsDen+1e-6,s.title)
  }
  assert.deepEqual(all.slice(20,24).map(s=>[s.tsNum,s.tsDen]),[[4,4],[3,4],[3,4],[6,8]]);
  assert.deepEqual(all.slice(60,62).map(s=>[s.scaleRoot,s.scaleMode]),[[0,'major'],[9,'minor']]);
  const snapshot=()=>p.evaluate(()=>VigilioDAW.getProject());
  for(const [i,l] of audit.labs.entries()){
   const root=[11,6,1,8,3,10,5,0,7,2,9,4,11,6,1][i%15];
   assert.deepEqual([l.scaleRoot,l.scaleMode],[root,['major','minor','harmMinor','melMinor'][Math.floor(i/15)]]);
   assert.equal(l.notes[0].p%12,root)
  }
  const before=await snapshot();
  await f.evaluate(()=>{openLesson('resumen-base');for(const id of ['tab1','project1','isolate3'])document.querySelector('[data-tv="'+id+'"]').click()});
  await f.click('[data-tv=place]');await settle(p);
  const after=await snapshot(),pad=after.clips.at(-1);
  assert.equal(after.bpm,before.bpm);assert.deepEqual(after.tempoMap,before.tempoMap);
  assert.deepEqual([pad.scaleRoot,pad.scaleMode,pad.tsNum,pad.tsDen],[0,'major',4,4]);
  assert.equal(await p.inputValue('#vdPrRoot'),'0');assert.equal(await p.inputValue('#vdPrScale'),'major');
  if(await host.locator('#mini').innerText()==='+')await host.locator('#mini').click();
  await f.click('[data-tv=isolate0]');await f.click('[data-tv=newSet]');
  await p.click('#vdDlgConfirmBtn');await settle(p);
  const set=await snapshot();
  assert.deepEqual(set.tempoMap,[{bar:0,bpm:108,tsNum:4,tsDen:4}]);
  assert.equal(set.clips[0].scaleMode,undefined);
  for(const c of set.clips.slice(1))assert.deepEqual([c.scaleRoot,c.scaleMode],[0,'major']);
  assert.equal(await p.inputValue('#vdPrScale'),'major');
  assert.deepEqual(errors,[]);
  console.log('60 scale settings, 96 versions, 224 examples, 15 projects with solos, transposition, Pad insertion and C major session OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
