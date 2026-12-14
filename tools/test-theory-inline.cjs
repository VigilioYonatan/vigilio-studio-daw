const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await openStudio(browser,320,740,true);
  const root=page.locator('#vdLearn'),panel=id=>root.locator('#'+id);
  const lesson=root.frameLocator('#routeHost iframe'),body=id=>lesson.locator('#'+id);
  const current=id=>root.locator('#routeHost iframe[data-current="'+id+'"]').waitFor({state:'attached'});
  const before=await page.evaluate(()=>JSON.stringify(VigilioDAW.getProject()));
  await page.click('#vdAcademy');await current('base-1');
  assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.endsWith('/academy-01.js'))),false);
  const groups={base:40,inter:40,avanzado:24,senior:40,trucos:12};
  for(const [id,count] of Object.entries(groups)){
   await panel('level').selectOption(id);await current(id+'-1');
   const options=await panel('lesson').evaluate(el=>Array.from(el.options,o=>[o.value,o.text]));
   assert.equal(options.length,count);
   for(const [key,label] of options){
    await panel('lesson').evaluate((el,key)=>{el.value=key;el.onchange()},key);
    await current(key);
    assert.equal(label.endsWith(await body('title').textContent()),true,key);
    assert.ok(await body('intro').evaluate(el=>el.textContent.length>20&&el.offsetWidth>0),key);
    assert.ok(await body('roll').evaluate(el=>!!el.querySelector('g')&&document.documentElement.scrollWidth<=innerWidth+1),key);
   }
  }
  assert.ok(await panel('next').isDisabled());
  await panel('prev').click();await current('trucos-11');
  await body('notes').fill('Prueba de repaso');
  await body('continue').click();await current('trucos-12');
  await panel('prev').click();await current('trucos-11');
  assert.equal(await body('notes').inputValue(),'Prueba de repaso');
  await body('a').click();await body('listen').filter({hasText:/./}).waitFor();
  await panel('mini').click();await panel('mini').click();
  await page.frames().find(f=>f.name()==='vdTheoryInline').waitForFunction(()=>!player);
  await panel('close').click();await page.keyboard.press('Alt+u');await current('trucos-11');
  assert.equal(await body('notes').inputValue(),'Prueba de repaso');
  await panel('routeWorkshops').click();await panel('t-go').waitFor({state:'attached'});
  assert.equal(await panel('lesson').locator('option').count(),24);
  await panel('routeCourse').click();await current('trucos-11');
  await panel('level').selectOption('inter');await current('inter-1');
  await panel('prev').click();
  await page.waitForFunction(()=>document.querySelector('#vdLearn').shadowRoot.getElementById('level').value==='base');
  assert.equal(await panel('lesson').evaluate(el=>el.selectedIndex),39);
  await panel('next').click();await current('inter-1');
  await panel('two').click();await panel('c-go').waitFor({state:'attached'});
  assert.equal(await panel('routeHost').locator('iframe').count(),0);
  await panel('one').click();await current('inter-1');
  await body('notes').focus();await page.keyboard.press('Escape');await root.waitFor({state:'hidden'});
  assert.equal(page.context().pages().length,1);
  assert.equal(await page.evaluate(()=>JSON.stringify(VigilioDAW.getProject())),before);
  // Local files use opaque message origins in Chromium. Verify both directions.
  const local=await browser.newPage();
  local.setDefaultTimeout(7000);
  local.on('pageerror',e=>errors.push(e.message));
  await local.goto(require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href);
  await local.locator('#vdAcademy').evaluate(button=>button.click());
  await local.waitForSelector('#routeHost iframe[data-current="base-1"]',{state:'attached'});
  await local.locator('#vdLearn #level').selectOption('senior');
  await local.waitForSelector('#routeHost iframe[data-current="senior-1"]',{state:'attached'});
  assert.deepEqual(errors,[]);
  console.log('156 lessons in the DAW, mobile, playback stop, notes, level boundaries, 24 workshops and project isolation OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
