const assert = require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');

(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await openStudio(browser,390,844,true);
  const ui=page.locator('#vdLearn'),q=id=>ui.locator('#'+id);
  const tab=i=>q('btabs').locator('button').nth(i).click();
  const snapshot=()=>page.evaluate(()=>JSON.stringify(VigilioDAW.getProject()));
  const loaded=[];
  page.on('request',r=>{if(/academy-brief\.js|02-01-brief\.mp4/.test(r.url()))loaded.push(r.url())});
  await page.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));
  await page.click('#vdAcademy');await q('two').click();await q('briefOpen').waitFor();
  const before=await snapshot();
  assert.equal(await q('lesson').locator('option').count(),122);
  assert.equal(await ui.locator('video').count(),0);
  assert.deepEqual(loaded,[]);
  await q('briefOpen').click();await q('bnext').waitFor();
  assert.equal(loaded.length,1);assert.match(loaded[0],/academy-brief.js/);
  await q('briefVideo').click();
  await page.waitForFunction(()=>document.querySelector('#vdLearn').shadowRoot.querySelector('video')?.currentTime>0);
  const v=await ui.locator('video').elementHandle();
  assert.equal(await v.evaluate(n=>Math.round(n.duration)),99);
  await q('mini').click();
  assert(await v.evaluate(n=>n.paused&&!n.hasAttribute('src')&&!n.isConnected));
  await q('mini').click();await q('briefVideo').click();
  await q('lesson').selectOption('1');assert.equal(await ui.locator('video').count(),0);
  await q('lesson').selectOption('0');await q('briefOpen').click();await q('bnext').waitFor();
  assert.equal(loaded.filter(url=>url.includes('academy-brief.js')).length,1);
  const width=()=>q('briefLab').evaluate(el=>el.scrollWidth<=el.clientWidth+1);
  const waitAudio=()=>page.waitForFunction(()=>document.querySelector('#vdLearn').shadowRoot.getElementById('bmsg')?.textContent.startsWith('Compás'));
  await page.evaluate(()=>{
   const api=vdAcademyTools,preview=api.previewTheory;
   window.briefRenders=[];
   api.previewTheory=async s=>{
    const pcm=await preview(s);
    briefRenders.push([s,pcm.every(c=>c.some(Boolean)&&c.every(Number.isFinite)),pcm[0].length]);
    return pcm
   }
  });
  await q('c-brief').fill('Mis notas');
  await q('bwrite').click();
  assert.match(await q('c-brief').inputValue(),/^Mis notas\nQuiero una canción nostálgica a 140 BPM/);
  await q('bnext').click();
  for(let i=0;i<7;i++){
   await q('bexample').selectOption(String(i));
   assert(await width(),'Example '+i);
   assert.equal(await q('briefLab').locator('[fill="undefined"]').count(),0);
   if(i===3){
    const clap=q('briefLab').locator('[aria-label="Clap · paso 9"]');
    assert.equal(await clap.getAttribute('aria-pressed'),'true');
    await clap.click();assert.equal(await clap.getAttribute('aria-pressed'),'false');
    await q('bkit').click();
   }
   await q('bplay').click();await waitAudio();
   if(i===2)assert(await ui.locator('.bwave').isVisible());
   await q('bstop').click();
  }
  const renders=await page.evaluate(()=>briefRenders);
  assert.equal(renders.length,7);
  assert(renders.every(([s,ok,len])=>ok&&len===Math.ceil(44100*240*s.bars/s.bpm)));
  assert.deepEqual(renders[1][0].tracks[0].notes.map(n=>n.p),[76,79,81,76,79,77,76,79,84,83,79,74,76]);
  assert.equal(renders[2][0].tracks[0].notes[0].p,69);
  await q('bexample').selectOption('2');
  await q('bbody').evaluate(b=>{for(const btn of b.querySelector('nav').children)btn.click()});
  await waitAudio();await q('bstop').click();
  assert.equal(await page.evaluate(()=>briefRenders.at(-1)[0].tracks[0].tone),'pure');
  await tab(3);await q('bbody').locator('button').first().click();
  assert.match(await q('bbody').innerText(),/1 \/ 4 correctas/);
  await tab(4);assert(await width());
  await tab(0);await q('bvoice').selectOption('1');await q('bnext').click();
  await q('bexample').selectOption('1');await q('bplay').click();await waitAudio();await q('bstop').click();
  await tab(0);await q('breset').click();await tab(2);
  assert.equal(await ui.locator('.blanes span').count(),48);
  const strip=q('briefLab').locator('.bstrip button');
  for(let j=0;j<5;j++){
   await strip.nth(j).click();assert(await width());
   await q('bplay').click();await waitAudio();await q('bstop').click();
  }
  const section=await page.evaluate(()=>briefRenders.slice(-5).map(([s,ok])=>ok&&s.tracks.map(t=>t.name).join('+')));
  assert.deepEqual(section,['Pad+Melody','Drums+Pad+Melody','Drums+Pad+Melody','Drums+Bass+Pad+Melody','Melody']);
  assert.equal(before,await snapshot());
  await q('bnew').click();await page.click('#vdDlgCancelBtn');assert.equal(before,await snapshot());
  await q('bnew').click();await page.click('#vdDlgConfirmBtn');await settle(page);
  const project=JSON.parse(await snapshot());
  assert.deepEqual([project.bpm,project.tsNum,project.tsDen,project.loopEnd],[140,4,4,48]);
  assert.equal(project.tracks[3].pluginId,'vpiano');
  assert.equal(project.clips.length,4);
  assert(project.clips.slice(1).every(c=>c.scaleRoot===9&&c.scaleMode==='minor'));
  assert.equal(project.clips[0].notes[0].s,8*16);
  assert.equal(project.clips[1].notes[0].s,24*16);
  assert.equal(project.clips[3].notes.length,13*12);
  assert(project.clips.every(c=>c.notes.every(n=>n.s+n.d<=768)));
  const desk=await openStudio(browser,1680,950,false);
  await desk.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));
  const previous=await desk.evaluate(()=>VigilioDAW.getProject().bpm);
  await desk.click('#vdAcademy');await desk.click('#two');await desk.click('#briefOpen');
  await desk.click('#btabs button:nth-child(3)');
  await desk.locator('#vdLearn').evaluate(el=>{el.style.left='1000px';el.style.top='40px'});
  const source=desk.locator('#bdrag');
  await source.scrollIntoViewIfNeeded();await settle(desk);
  const a=await source.boundingBox(),r=await desk.locator('#vdTimelineScroll').boundingBox();
  await desk.mouse.move(a.x+25,a.y+12);await desk.mouse.down();
  await desk.mouse.move(a.x+5,a.y+12,{steps:3});
  await desk.mouse.move(r.x+80,r.y+45,{steps:15});await desk.waitForSelector('#vdDropHintPill:visible');
  await desk.mouse.up();await settle(desk);
  const dropped=await desk.evaluate(()=>VigilioDAW.getProject());
  assert.equal(dropped.bpm,previous);
  const events=set=>set.clips.map(c=>c.notes.map(({s,d,p,v})=>[s,d,p,v]));
  assert.deepEqual(events(dropped),events(project));
  assert(dropped.clips.every(c=>c.start===1));
  await desk.click('#vdUndoBtn');await settle(desk);
  assert.equal(await desk.evaluate(()=>VigilioDAW.getProject().tracks.length),0);
  assert.deepEqual(errors,[]);
  console.log('Brief · lazy video, teardown, journal, 7 examples, 5 sections, cancel and native 48-bar set OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
