const assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch();
 try{
 const p=await openStudio(browser,390,844,true);
 const ui=p.locator('#vdLearn'),q=id=>ui.locator('#'+id);
 const snap=()=>p.evaluate(()=>JSON.stringify(VigilioDAW.getProject()));
 const requests=[];
 p.on('request',r=>{if(/academy-onenote|02-03-nota/.test(r.url()))requests.push(r.url())});
 await p.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));
 await p.click('#vdAcademy');await q('two').click();await q('briefVideo').waitFor();
 await q('level').selectOption('B');await q('lesson').selectOption('2');await settle(p);
 assert.deepEqual(requests,[]);
 await q('briefVideo').click();
 await p.waitForFunction(()=>document.querySelector('#vdLearn').shadowRoot.querySelector('video')?.currentTime>0);
 assert.equal(await ui.locator('video').evaluate(v=>v.duration),128);
 await q('briefPlayer').locator('button').first().click();await p.keyboard.press('Escape');
 await q('briefPlayer').locator('button').last().click();assert.equal(requests.length,1);
 const before=await snap();
 await p.evaluate(()=>{
  const api=vdAcademyTools,make=api.previewTheory;
  window.renders=[];
  api.previewTheory=async s=>{const pcm=await make(s);
   renders.push({s,ok:pcm.every(a=>a.every(Number.isFinite)&&a.some(Boolean)),len:pcm[0].length});return pcm}
 });
 await q('composeGuide').locator('select').selectOption('2');
 await q('composeGuide').locator('.actions button').click();
 await q('noteStep').waitFor();assert.equal(await q('noteStep').inputValue(),'1');
 const step=i=>q('noteStep').selectOption(String(i));
 const mode=i=>q('noteModes').locator('button').nth(i).click();
 const set=(id,value)=>q(id).evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('change'))},value);
 const run=async()=>{
  await q('notePlay').click();
  await p.waitForFunction(()=>document.querySelector('#vdLearn').shadowRoot.getElementById('noteStatus').textContent.startsWith('Sonando'));
  await q('noteStop').click();
  return p.evaluate(()=>renders.at(-1).s)
 };
 for(let i=0;i<=11;i++){
  await step(i);
  assert(await q('oneNote').evaluate(n=>!n.querySelector('[fill=undefined]')&&n.scrollWidth<=n.clientWidth+1),'overflow '+i);
  if(i===8||i>=10)continue;
  const n=await q('noteModes').locator('button:not(#noteSolo)').count();
  for(let j=0;j<Math.max(1,n);j++){
   if(n)await mode(j);
   const s=await run(),lead=s.tracks.at(-1).notes;
   assert(lead.every(a=>a.p===72)||i===9&&j===1);
   if(i===1)assert.equal(lead.length,3);
   if(i===3)assert.equal(lead[0].d,16>>j);
   if(i===5)assert.deepEqual(lead.map(a=>a.v),j?[112,56,100,56]:[84,84,84,84]);
   if(i===6&&j===2)assert.deepEqual([s.bars,lead[5].d,lead[11].d],[4,3,8]);
   if(i===7)assert.deepEqual([s.tracks.length,s.bpm],[3,[130,140,124,96][j]]);
  }
  if(i===7){await q('noteSolo').click();assert.equal((await run()).tracks.length,1)}
 }
 await q('noteQuiz').locator('button').nth(1).click();
 await step(8);assert(await q('notePlay').isDisabled());
 await q('noteCell0').click();await set('noteLength',3);
 await q('noteCell8').click();await q('noteRemove').click();await q('noteCell16').click();
 await q('notePlay').click();
 await p.waitForFunction(()=>document.querySelector('#vdLearn').shadowRoot.getElementById('noteStatus').textContent.startsWith('Sonando'));
 await set('noteVelocity',105);
 await p.waitForFunction(()=>renders.at(-1).s.tracks[0].notes.at(-1).v===105);
 await p.waitForFunction(()=>document.querySelector('#vdLearn').shadowRoot.getElementById('noteStatus').textContent.startsWith('Sonando'),null,{timeout:7500});
 await q('noteStop').click();
 for(const i of [5,10,21])await q('noteCell'+i).click();
 await step(9);await q('notePersonal').click();await mode(1);
 assert.deepEqual((await run()).tracks[0].notes.map(n=>[n.s,n.p]),[[0,72],[5,72],[10,76],[16,72],[21,74]]);
 await step(8);
 for(const i of [5,10,21]){await q('noteCell'+i).click();await q('noteRemove').click()}
 await q('lesson').selectOption('3');await q('lesson').selectOption('2');await q('briefOpen').click();
 await step(11);assert.match(await q('noteQuiz').innerText(),/1 de 4/);
 await step(10);await q('noteGrade').click();assert.match(await q('noteResult').innerText(),/Cambia/);
 await set('noteEnd',6);await q('noteEditor').locator('[type=checkbox]').check();
 await q('noteGrade').click();assert.match(await q('noteResult').innerText(),/conseguido/);
 assert.deepEqual((await run()).tracks[0].notes.map(n=>[n.s,n.d,n.v]),[[0,3,84],[16,1,105],[32,3,84],[48,6,105]]);
 if(process.env.CAPTURE){
  await q('oneNote').evaluate(n=>n.scrollIntoView());await p.screenshot({path:process.env.CAPTURE+'/note.png'});
  await p.setViewportSize({width:1280,height:900});await settle(p);
  await q('oneNote').evaluate(n=>n.scrollIntoView());await p.screenshot({path:process.env.CAPTURE+'/note-wide.png'})
 }
 assert.equal(await snap(),before);
 await q('noteCreate').click();await p.click('#vdDlgCancelBtn');assert.equal(await snap(),before);
 await q('noteCreate').click();await p.click('#vdDlgConfirmBtn');await settle(p);
 const project=JSON.parse(await snap());
 assert.deepEqual([project.bpm,project.tsNum,project.tsDen,project.loopEnd,project.clips.length],[110,4,4,4,1]);
 assert(project.clips[0].notes.every(n=>n.p===72));assert.equal(project.tracks[0].pluginId,'vpiano');
 const runs=await p.evaluate(()=>renders);assert(runs.every(r=>r.ok));
 await p.close();
 const desktop=await openStudio(browser,1830,960,false);
 await desktop.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));
 const academy=desktop.locator('#vdLearn');
 await desktop.click('#vdAcademy');await academy.locator('#two').click();
 await academy.locator('#briefVideo').waitFor();
 await academy.locator('#lesson').selectOption('2');await academy.locator('#briefOpen').click();
 await academy.locator('#noteStep').selectOption('7');
 await academy.locator('#noteModes button').nth(3).click();
 await academy.evaluate(el=>{el.style.left='1000px';el.style.top='40px'});
 const drag=academy.locator('#noteDrag');
 await drag.scrollIntoViewIfNeeded();await settle(desktop);
 const from=await drag.boundingBox(),to=await desktop.locator('#vdTimelineScroll').boundingBox();
 await desktop.mouse.move(from.x+25,from.y+10);await desktop.mouse.down();
 await desktop.mouse.move(from.x+5,from.y+10,{steps:3});
 await desktop.mouse.move(to.x+80,to.y+80,{steps:12});
 await desktop.locator('#vdDropHintPill').waitFor({state:'visible'});
 await desktop.mouse.up();await settle(desktop);
 const dropped=await desktop.evaluate(()=>VigilioDAW.getProject());
 assert.equal(dropped.bpm,120);assert.equal(dropped.clips.length,3);
 assert.deepEqual(dropped.clips.at(-1).notes.map(n=>[n.s,n.p]),[[0,72],[5,72],[8,72],[13,72]]);
 await desktop.click('#vdUndoBtn');await settle(desktop);
 assert.equal(await desktop.evaluate(()=>VigilioDAW.getProject().clips.length),0);
 assert.deepEqual(errors,[]);console.log('Do5 · 12 sections, lazy video, loop edits, persistence, challenge, transfer, '+runs.length+' renders OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
