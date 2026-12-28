// Real drag from the theory iframe. Exercise both destinations and cancellation.
const assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await openStudio(browser,1830,960,false);
  await p.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));
  await p.click('#vdAcademy');
  const academy=p.locator('#vdLearn');
  await academy.locator('iframe[data-current]').waitFor({state:'attached'});
  const frame=p.frames().find(f=>f.name()==='vdTheoryInline');
  await frame.evaluate(()=>{openLesson('resumen-base');document.querySelector('[data-tv=span8]').click()});
  const source=frame.locator('[data-tv=drag]');
  const hint=p.locator('#vdDropHintPill');
  const score=()=>p.evaluate(()=>VigilioDAW.getProject().clips.map(c=>[c.start,c.len,c.notes.length]));
  const metrics=await p.context().newCDPSession(p);
  await metrics.send('Performance.enable');
  const layouts=async()=>(await metrics.send('Performance.getMetrics')).metrics.find(v=>v.name==='LayoutCount').value;
  async function start(){
   if(await academy.locator('#mini').innerText()==='+')await academy.locator('#mini').click();
   await academy.evaluate(el=>{el.style.left='1000px';el.style.top='40px'});
   await source.scrollIntoViewIfNeeded();await settle(p);
   const a=await source.boundingBox();
   await p.mouse.move(a.x+25,a.y+10);await p.mouse.down();
   await p.mouse.move(a.x+5,a.y+10,{steps:3});
  }
  async function drag(playing=false){
   const r=await p.locator('#vdTimelineScroll').boundingBox();
   await start();
   await p.mouse.move(r.x+200,r.y+80,{steps:12});
   await hint.waitFor({state:'visible'});
   const before=await layouts();
   for(let j=0;j<4;j++)await p.mouse.move(r.x+(j%2?80:390),r.y+(j%2?45:135),{steps:28});
   await settle(p);
   const count=await layouts()-before;
   console.log('112 drag moves, layouts:',count);
   assert.ok(count<95,'layout forced on nearly every pointer event');
   assert.match(await hint.innerText(),playing?/Detén el transporte/:/compás 2$/);
  }
  await drag();
  await p.keyboard.press('Escape');await p.mouse.up();await settle(p);
  assert.equal(await hint.isVisible(),false);
  assert.deepEqual(await score(),[]);
  for(const n of [4,8]){
   if(n===8){
    await p.locator('#vdTrackHeads [data-th="0"]').first().evaluate(x=>x.click());
    await p.click('#vdTabDevDrum');
    await p.waitForSelector('#vdDevDrum');
   }
   await drag();
   const t=Date.now();
   await p.mouse.up();await settle(p);
   console.log('Drop through three animation frames (ms):',Date.now()-t);
   const clips=await score();
   assert.equal(clips.length,n);
   assert.ok(clips.every(([start,len,notes])=>start===1&&len===8&&notes>0));
   assert.equal(await hint.isVisible(),false);
   assert.equal(await p.isVisible('#vdRollCanvas'),true);
  }
  await p.click('#vdUndoBtn');await settle(p);
  assert.equal((await score()).length,4);
  await p.click('#vdTabDevRoll');
  await start();
  const target=await p.locator('#vdPrScroll').boundingBox();
  await p.mouse.move(target.x+160,target.y+90,{steps:20});
  await p.mouse.up();await settle(p);
  assert.equal((await score()).length,8);
  assert.equal(await hint.isVisible(),false);
  await p.click('#vdPlayBtn');
  await p.waitForFunction(()=>VigilioDAW.getPlaybackState().playing);
  const saved=await score();
  await drag(true);await p.mouse.up();await settle(p);
  assert.deepEqual(await score(),saved,'No edits while playing');
  assert.equal(await hint.isVisible(),false);
  await p.click('#vdStopBtn');
  if(await academy.locator('#mini').innerText()==='+')await academy.locator('#mini').click();
  await frame.evaluate(()=>{
   openLesson('resumen-base');
   for(const name of ['tab1','project2'])document.querySelector('[data-tv='+name+']').click()
  });
  const expected=await frame.evaluate(()=>Array.from(document.querySelectorAll('.tvStudy>div'),row=>
   Array.from(row.querySelectorAll('rect'),({dataset:n})=>[+n.p,+n.s,+n.d,+n.v])));
  const snapshot=()=>p.evaluate(()=>VigilioDAW.getProject());
  const midi=set=>set.clips.slice(-4).map(c=>c.notes.map(n=>[n.p,n.s,n.d,n.v]));
  const old=await snapshot();
  await drag();await p.mouse.up();await settle(p);
  const inserted=await snapshot();
  assert.equal(inserted.bpm,old.bpm);
  assert.deepEqual(midi(inserted),expected);
  for(const c of inserted.clips.slice(-3))assert.deepEqual([c.scaleRoot,c.scaleMode,c.tsNum,c.tsDen],[0,'harmMinor',4,4]);
  assert.ok(inserted.clips.slice(-4).every(c=>c.start===1));
  if(await academy.locator('#mini').innerText()==='+')await academy.locator('#mini').click();
  const create=frame.locator('[data-tv=newSet]');
  await create.click();
  await p.waitForSelector('#vdDlgBody:visible');assert.match(await p.innerText('#vdDlgBody'),/174 BPM/);
  await p.click('#vdDlgCancelBtn');
  assert.deepEqual(await snapshot(),inserted);
  await create.click();
  assert.ok(await p.isChecked('#vdDlgBody input[type=checkbox]'));
  const download=p.waitForEvent('download');
  await p.click('#vdDlgConfirmBtn');
  const backup=JSON.parse(require('node:fs').readFileSync(await (await download).path(),'utf8'));
  assert.equal(backup.tracks.length,inserted.tracks.length);
  assert.deepEqual(midi(backup),expected);
  await settle(p);
  const set=await snapshot();
  assert.equal(set.name,'Motivo DnB');
  assert.equal(set.bpm,174);
  assert.equal(await p.inputValue('#vdBpm'),'174');
  assert.deepEqual(set.tempoMap,[{bar:0,bpm:174,tsNum:4,tsDen:4}]);
  assert.deepEqual([set.bars,set.loopOn,set.loopStart,set.loopEnd],[8,true,0,8]);
  assert.deepEqual(set.tracks.map(t=>t.name),['Drums','Bass','Pad','Melody']);
  assert.deepEqual(midi(set),expected);
  assert.ok(set.clips.every(c=>c.start===0&&c.len===8));
  assert.deepEqual(set.tracks.slice(1).map(t=>set.serumStates[t.id].patch.Apos),[0,62,72]);
  if(await academy.locator('#mini').innerText()==='+')await academy.locator('#mini').click();
  await frame.locator('[data-tv=isolate2]').click();
  await frame.locator('[data-change=tempo]').fill('116');
  await frame.locator('[data-change=tempo]').press('Tab');
  await create.click();await p.uncheck('#vdDlgBody input');await p.click('#vdDlgConfirmBtn');await settle(p);
  const solo=await snapshot();
  assert.equal(solo.bpm,116);
  assert.deepEqual([solo.clips[0].scaleRoot,solo.clips[0].scaleMode],[0,'harmMinor']);
  assert.equal(await p.inputValue('#vdPrScale'),'harmMinor');
  assert.deepEqual(solo.tracks.map(t=>t.name),['Bass']);
  assert.deepEqual(midi(solo),[expected[1]]);
  console.log('Academy map = dropped notes = new project, cancel and solo tempo OK');
  assert.deepEqual(errors,[]);
  console.log('Cancel, Arrangement, Drum Rack, Undo and Piano Roll OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
