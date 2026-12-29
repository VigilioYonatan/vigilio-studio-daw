const assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch();
 try{
 const p=await openStudio(browser,390,844,true);
 p.on('dialog',async d=>{errors.push(d.message());await d.dismiss()});
 const study=p.locator('#vdStudy'),q=id=>study.locator('#'+id);
 const snap=()=>p.evaluate(()=>JSON.stringify(VigilioDAW.getProject()));
 await p.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));
 await p.click('#vdAcademy');
 assert.equal(await p.evaluate(()=>!!window.vdStudy),false);
 await p.locator('#vdLearn #studyMode').click();
 await q('catalog').waitFor();
 assert.equal(await q('catalog').locator('option').count(),18);
 await study.locator('summary').last().click();
 await q('resetSteps').click();
 await q('checkSteps').click();assert.match(await q('result').textContent(),/Falta/);
 const steps=q('steps').locator('button');
 await steps.first().click();await q('checkSteps').click();
 assert.match(await q('result').textContent(),/Quita/);
 await steps.first().click();
 for(const i of [1,3,5,7])await steps.nth(i).click();
 await q('checkSteps').click();assert.match(await q('result').textContent(),/Correcto/);
 await q('insert').click();
 assert.deepEqual(await p.evaluate(()=>VigilioDAW.getProject().clips[0].notes.filter(n=>n.p===42).map(n=>n.s)),[18,22,26,30]);
 await q('current').click();
 await q('track').waitFor();
 const prior=await snap();
 assert.equal(await study.locator('main').evaluate(el=>el.scrollWidth<=el.clientWidth),true);
 await q('notebook').click();
 await q('notes').fill('Escucha el pulso');
 await q('a').click();
 const waitAudio=async()=>{await p.waitForFunction(()=>!document.querySelector('#vdStudy').shadowRoot.getElementById('status').textContent.includes('Preparando'),null,{timeout:45000});
 console.log(await q('status').textContent(),await q('match').textContent())};
 await waitAudio();
 assert.match(await q('match').textContent(),/RMS igualado/);
 await q('b').click();await study.locator('summary').first().click();await q('blind').click();
 assert.equal(await q('guessA').isEnabled(),true);
 await q('stop').click();

 await q('check').click();assert.match(await q('status').textContent(),/desfase/);
 await q('offset').selectOption('-1');await q('check').click();
 await q('current').click();
 assert.equal(await q('notes').inputValue(),'Escucha el pulso');
 assert.match(await q('progress').textContent(),/✓ Ritmo/);
 for(const [i,level] of [...'BIAS'].entries()){
  await q('explore').click();await q('route').selectOption(String(i));assert.equal(await q('noteTitle').getAttribute('data-level'),level);
  assert.ok((await q('task').textContent()).length>50);
 }
 await q('explore').click();await q('focusCourse').selectOption('1');await q('focusLevel').selectOption('I');await q('notebook').click();
 await q('jump').click();await p.locator('#vdLearn').waitFor();
 await q('back').click();await q('review').click();await p.locator('#vdLearn #reviews [data-open]').waitFor();await q('back').click();
 await q('locate').click();assert.equal(await q('a').isVisible(),false);await q('fold').click();
 assert.equal((await snap())===prior,true,'project changed');
 await p.setViewportSize({width:1440,height:920});
 const inspectOnly=process.env.VD_STUDY_INSPECT_ONLY==='1';
 let finished=0;
 for(const f of process.argv.slice(2)){
  await q('file').setInputFiles(f);await q('a').waitFor({timeout:15000});
  assert.equal(await q('locate').textContent(),'Enfocar clip');
  if(f.endsWith('Melano_V5.vdawpack'))assert.match(await q('guide').textContent(),/69 ataques/);
  if(f.endsWith('Segunda_Luz_172.vdawpack'))assert.match(await q('guide').textContent(),/ocho golpes/);
  if(!inspectOnly){await q('a').click();await waitAudio();assert.match(await q('match').textContent(),/RMS igualado/)}
  console.log(f.split(/[\\/]/).at(-1));
  {
   assert.equal(await q('caseLevel').locator('option').count(),5);
   for(const [i,l] of [...'BIAS'].entries()){
    if(i===0&&finished===0){
     await q('toggleOverview').click();
     await q('totals').locator('[data-level="B"]').click();
     await q('pending').selectOption(await q('catalog').inputValue());
     await q('openPending').click()
    }else if(i===0)await q('nextCase').click();
    else await q('caseLevel').selectOption(String(i));
    assert.equal(await q('caseLevel').inputValue(),String(i));
    assert.equal(await q('noteTitle').getAttribute('data-level'),l);
    const start=await q('bar').inputValue();
    await q('part1').click();assert.notEqual(await q('bar').inputValue(),start);
    if(!inspectOnly){await q('casePlay').click();await waitAudio();assert.match(await q('status').textContent(),/^A ·/)}
    await q('caseCheck').click();assert.match(await q('caseFeedback').textContent(),/Revisa/);
    const right=f.includes('Melano_V5')?[1,1,2,0]:f.includes('Segunda_Luz')?[1,2,0,1]:null;
    for(const choice of right?[right[i]]:[0,1,2]){
     await q('caseAnswer').selectOption(String(choice));await q('caseCheck').click();
     if((await q('caseFeedback').textContent()).startsWith('✓'))break;
    }
    assert.match(await q('caseFeedback').textContent(),/✓/);
    assert.equal(await q('scoreBar').evaluate(el=>el.value),i+1);
    await q('caseRetry').click();assert.equal(await q('caseFeedback').textContent(),'');
    if(right){
     await q('caseAnswer').selectOption(String((right[i]+1)%3));await q('caseCheck').click();
     assert.match(await q('caseStats').textContent(),/1 de 2/);
     assert.equal(await q('scoreBar').evaluate(el=>el.value),i+1)
    }
    await q('part0').click();assert.match(await q('caseFeedback').textContent(),/✓/);
    if(!inspectOnly){await q('casePlay').click();await waitAudio();assert.match(await q('status').textContent(),/^A ·/)}
   }
  }
  finished++;
  await q('toggleOverview').click();
  for(const l of 'BIAS'){
   const button=q('totals').locator('[data-level="'+l+'"]');
   assert.ok((await button.textContent()).endsWith(finished+'/16'));
   await button.click();
   assert.equal(await q('pending').locator('option').count(),Math.max(1,16-finished))
  }
  await q('toggleOverview').click();
  assert.equal((await snap())===prior,true)
 }
 await q('current').click();
 await q('offset').selectOption('-1');await q('a').click();await waitAudio();
 assert.match(await q('match').textContent(),/Sin diferencia/);
 await q('exit').click();await study.waitFor({state:'hidden'});
 const desk=await openStudio(browser,1830,960,false);
 await desk.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));
 await desk.evaluate(()=>window.vdOpenStudy());
 const pane=desk.locator('#vdStudy');
 await pane.locator('summary').last().click();
 const source=pane.locator('#insert');
 const count=()=>desk.evaluate(()=>VigilioDAW.getProject().clips.length);
 async function drop(target,n){
  await source.scrollIntoViewIfNeeded();
  const a=await source.boundingBox(),r=await desk.locator(target).boundingBox();
  await desk.mouse.move(a.x+25,a.y+15);await desk.mouse.down();
  await desk.mouse.move(a.x+5,a.y+12,{steps:4});
  await desk.mouse.move(r.x+180,r.y+80,{steps:20});
  await desk.mouse.up();await settle(desk);
  assert.equal(await count(),n)
 }
 await drop('#vdTimelineScroll',1);
 await desk.click('#vdTabDevRoll');
 await drop('#vdPrScroll',2);
 await desk.click('#vdUndoBtn');await settle(desk);
 assert.equal(await count(),1);
 await pane.locator('#exit').click();
 await desk.locator('[data-th="0"]').first().click({button:'right'});
 await desk.locator('#vdCtxMenu button').filter({hasText:'Qué puedo aprender aquí'}).first().click();
 await pane.locator('#track').waitFor();
 assert.equal(await pane.locator('#track').inputValue(),await desk.evaluate(()=>VigilioDAW.getProject().tracks[0].id));
 assert.deepEqual(errors,[]);console.log('Study OK');
 }finally{console.log(errors);await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});