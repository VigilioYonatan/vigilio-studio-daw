const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await openStudio(b,390,850,true,()=>{
   if(window!==window.top||localStorage.getItem('seeded'))return;
   localStorage.setItem('seeded','yes');
   localStorage.setItem('vigilio.academy.1',JSON.stringify({done:{'1-20':true},stars:{'1-20':true},steps:{'1-20':2}}));
   localStorage.setItem('vigilio.theory.route.1',JSON.stringify({'base-11':{notes:'Prueba individual',decision:{answer:1},ear:true,edit:true}}));
   localStorage.setItem('vigilio.review.1.03.A',JSON.stringify({ok0:true,memo:'Antes del taller'}))
  });
  const host=p.locator('#vdLearn'),jump=host.locator('#studyJump'),panel=host.locator('#compositionDecisions');
  await p.click('#vdAcademy');await host.locator('#lesson option[value=elige-ritmo]').waitFor({state:'attached'});
  const f=p.frames().find(f=>f.name()==='vdTheoryInline');
  assert(await jump.isHidden());
  await host.locator('#lesson').selectOption('base-11');
  await f.waitForFunction(()=>item.id==='base-11');
  assert(await f.locator('#decisions').isHidden());
  assert.equal(await f.locator('#notes').inputValue(),'Prueba individual');
  await host.locator('#lesson').selectOption('elige-ritmo');
  const theory=f.locator('#decisions');
  await theory.locator('.variants button').nth(1).click();
  assert(await f.evaluate(()=>record().decision.answer===1&&record().decision!==done['base-11'].decision&&!record().ear&&!record().edit));
  assert(!/Taller/.test(await theory.innerText()));
  await theory.locator('[data-field=solo]').selectOption('Melody');
  await theory.locator('.links button').first().click();
  await f.locator('.tvRecall details[open] [data-tv^=backStudy]').click();
  assert.equal(await theory.locator('[data-field=solo]').inputValue(),'Melody');
  assert.equal(await f.locator('#notes').inputValue(),'');
  await theory.locator('.links button').first().click();
  await f.locator('.tvRecall details[open] [data-tv^=returnLesson]').click();
  await f.locator('#backReview').click();
  assert(await f.locator('#tvClass42[open]').isVisible());
  const theoryIds=await f.evaluate(()=>lessons.map(l=>l.id));
  assert.equal(new Set(theoryIds).size,168);
  const audit=await f.evaluate(()=>levels[0].rows.filter(l=>vdDecisions.units.has(l.id)).map(l=>l.title));
  assert.equal(audit.length,7);
  const rows=[];
  for(const [tab,code,n] of [['two','02',122],['sound','03.5',100],['production','04',40],['mixing','05',50],['mastering','06',50],['arr','03',50]]){
   await host.locator('#'+tab).click();
   if(tab==='two'){
    await host.locator('#composeGuide').waitFor();assert(await jump.isHidden())
   }else await jump.waitFor();
   const titles=await host.locator('#lesson').evaluate(el=>Array.from(el.options,o=>o.textContent.replace(/^\d+ · /,'')));
   assert.equal(titles.length,n);
   assert.equal(new Set(titles).size,n);
   for(const level of 'BIAS'){
    await host.locator('#level').selectOption(level);
    const independent=tab==='two';
    const options=independent?await host.locator('#lesson').evaluate(el=>[...el.options].filter(o=>o.dataset.study).map(o=>[o.text.split(' ')[0],o.text,o.value])):await jump.evaluate(el=>[...el.options].slice(1).map(o=>[o.value,o.text]));
    assert(options.length,code+level);
    for(const [num,title] of options){
     assert(title.startsWith(num+' · '));rows.push([code,level,+num,titles[num-1],title.slice(title.indexOf(' · ')+3)])
    }
    const num=options[0][0];
    if(independent)await host.locator('#lesson').selectOption(options[0][2]);else await jump.selectOption(num);
    const button=panel.locator('.links button').first();
    assert((await button.innerText()).includes(titles[num-1]));
    await button.click();
    const card=host.locator('#reviews .levelRecall details[open]');
    await card.waitFor();
    assert.equal(await card.getAttribute('data-number'),num);
    assert((await card.locator('summary').innerText()).includes(titles[num-1]));
    await card.locator('[data-back-study]').click();
    assert.equal(await host.locator('#lesson').inputValue(),independent?options[0][2]:String(num-1));
    assert(await panel.locator('details[open]').isVisible());
   }
  }
  assert.equal(rows.length,51);
  assert.equal(new Set(rows.map(r=>r[4])).size,rows.length);
  if(process.env.CAPTURE)require('node:fs').writeFileSync(process.env.CAPTURE+'/mapping.json',JSON.stringify(rows));
  await host.locator('#level').selectOption('A');await jump.selectOption('36');
  await panel.locator('.variants button').last().click();
  await panel.locator('[data-field=solo]').selectOption('Melody');
  await panel.locator('[data-field=bpm]').fill('122');
  await panel.locator('[data-field=bpm]').press('Tab');
  await panel.locator('.answers button').first().click();
  await panel.locator('.links button').first().click();
  const memo=host.locator('#reviews textarea');
  assert.equal(await memo.inputValue(),'Antes del taller');
  await memo.fill('Mi comparación');
  await host.locator('#reviews .levelRecall details[open] button').last().click();
  await host.locator('#backReview').click();
  assert.equal(await memo.inputValue(),'Mi comparación');
  await host.locator('#reviews [data-back-study="36"]').click();
  await p.reload();
  await p.waitForFunction(()=>window.__vdIdbRestored&&window.VigilioDAW);
  await p.waitForTimeout(450);
  await p.locator('dialog.vd-ps-dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  await p.click('#vdAcademy');await jump.waitFor();
  await jump.selectOption('36');
  await panel.locator('.hit').first().waitFor({state:'attached'});
  assert.equal(await panel.locator('[data-field=solo]').inputValue(),'Melody');
  assert.equal(await panel.locator('[data-field=bpm]').inputValue(),'122');
  assert(await panel.locator('.answer').textContent());
  const saved=await p.evaluate(()=>['vigilio.academy.1','vigilio.review.1.03.A','vigilio.theory.route.1'].map(k=>JSON.parse(localStorage.getItem(k))));
  assert(saved[0].done['1-20']&&saved[0].stars['1-20']&&saved[0].steps['1-20']===2);
  assert(saved[1].ok0&&saved[1].memo==='Mi comparación');
  assert(saved[2]['base-11'].ear&&saved[2]['base-11'].edit&&saved[2]['base-11'].notes==='Prueba individual');
  assert.deepEqual(errors,[]);
  console.log('168 theory + 412 course entries, 24 level round trips, theory links and persisted progress OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
