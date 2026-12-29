const assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch();
 try{
 const p=await openStudio(browser,390,844,true);
 p.setDefaultTimeout(6000);
 const ui=p.locator('#vdLearn'),q=id=>ui.locator('#'+id);
 const snap=()=>p.evaluate(()=>JSON.stringify(VigilioDAW.getProject()));
 const load=[];
 p.on('request',r=>{if(/academy-pulse|02-02-pulso/.test(r.url()))load.push(r.url())});
 await p.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));
 await p.click('#vdAcademy');await q('two').click();await q('briefVideo').waitFor();
 await q('level').selectOption('B');assert.equal(await q('lesson').locator('option').count(),33);
 assert.equal(await q('lesson').locator('option[data-study]').count(),9);
 assert(await q('mode').isHidden()&&await q('studyJump').isHidden());
 await q('lesson').selectOption('1');await q('save').click();
 await q('level').selectOption('saved');assert.equal(await q('lesson').inputValue(),'1');
 await q('save').click();assert.equal(await q('lesson').locator('option').count(),122);
 await q('level').selectOption('B');await q('lesson').selectOption('1');assert.deepEqual(load,[]);
 await q('briefVideo').click();
 await p.waitForFunction(()=>document.querySelector('#vdLearn').shadowRoot.querySelector('video')?.currentTime>0);
 const video=ui.locator('video'),player=q('briefPlayer'),height=await video.evaluate(n=>n.clientHeight);
 assert.equal(await video.evaluate(v=>v.duration),130);
 await player.locator('button').first().click();await settle(p);
 assert(await player.evaluate(n=>n.matches(':modal')));
 assert(await video.evaluate(n=>n.clientHeight)>height);
 if(process.env.CAPTURE)await p.screenshot({path:process.env.CAPTURE+'/pulso-big.png'});
 await p.keyboard.press('Escape');assert(await ui.isVisible()&&await video.isVisible());
 assert(await video.evaluate(v=>!v.paused));
 if(await p.evaluate(()=>document.fullscreenEnabled)){
  await player.locator('button').nth(1).click();
  await p.waitForFunction(()=>document.querySelector('#vdLearn').shadowRoot.fullscreenElement?.tagName==='VIDEO');
  await p.evaluate(()=>document.exitFullscreen());assert(await video.evaluate(v=>!v.paused))
 }
 await player.locator('button').last().click();assert.equal(await video.count(),0);
 const before=await snap();
 await p.evaluate(()=>{
  const api=vdAcademyTools,make=api.previewTheory;
  window.renders=[];
  api.previewTheory=async s=>{const pcm=await make(s);
   renders.push({s,ok:pcm.every(a=>a.every(Number.isFinite)&&a.some(Boolean)),len:pcm[0].length});return pcm}
 });
 await q('composeGuide').locator('select').selectOption('3');
 await q('composeGuide').locator('.actions button').click();await q('pstep').waitFor();
 assert.equal(await q('pstep').inputValue(),'2');
 const step=i=>q('pstep').selectOption(String(i));
 const run=async()=>{
  await q('pplay').click();
  await p.waitForFunction(()=>document.querySelector('#vdLearn').shadowRoot.getElementById('pstatus').textContent.startsWith('Sonando'));
 };
 await run();await q('pcontrols').locator('button').last().click();
 await p.waitForFunction(()=>renders.length===2);
 assert.deepEqual(await p.evaluate(()=>renders.map(r=>r.s.tracks[0].notes.length)),[12,36]);
 await q('pstop').click();
 for(const i of [0,1,3,4,5,6,7]){
  await step(i);
  assert(await q('pulse').evaluate(n=>!n.querySelector('[fill=undefined]')&&n.scrollWidth<=n.clientWidth+1),'overflow '+i);
  if(i===1||i===4)await q('pcontrols').locator('button').last().click();
  if(i===7)await q('pulse').locator('[data-beat="3"]').last().click();
  if(process.env.CAPTURE&&[5,7].includes(i)){await q('pulse').evaluate(n=>n.scrollIntoView());await p.screenshot({path:process.env.CAPTURE+'/pulse'+i+'.png'})}
  await run();await q('pstop').click();
 }
 const runs=await p.evaluate(()=>renders);
 assert.equal(runs.length,9);
 assert(runs.every(({s,len,ok})=>ok&&len===s.bars*88200));
 assert.deepEqual(runs[3].s.tracks[0].notes.map(n=>n.s),[0,4,8,12,32,36,40,44]);
 assert.deepEqual(runs[6].s.tracks.at(-1).notes.map(n=>n.p),[60,64,67,62,65,67,60,64,69,67,64,60]);
 await step(8);assert.equal(await q('pcontrols').locator('nav').count(),4);
 await step(6);assert.equal(await snap(),before);
 await q('pnew').click();await p.click('#vdDlgCancelBtn');assert.equal(await snap(),before);
 await q('pnew').click();await p.click('#vdDlgConfirmBtn');await settle(p);
 const project=JSON.parse(await snap());
 assert.deepEqual([project.bpm,project.tsNum,project.tsDen,project.loopEnd,project.clips.length],[120,4,4,16,3]);
 assert.equal(project.clips[0].notes[0].s,128);assert.equal(project.clips[1].notes[0].s,64);
 assert.equal(project.tracks[2].pluginId,'vpiano');
 assert.deepEqual(errors,[]);console.log('Pulso · layout, lazy video, zoom, 9 renders, 16 bars, native transfer OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
