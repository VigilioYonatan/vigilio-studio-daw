const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await openStudio(browser,390,844,true,()=>{
   if(window!==window.top)return;
   localStorage.setItem('vigilio.academy.1',JSON.stringify({course:7,steps:{'7-0':4}}));
  });
  await p.click('#vdAcademy');
  const ui=p.locator('#vdLearn'),el=id=>ui.locator('#'+id);
  await el('prompt').filter({hasText:'Paso 5'}).waitFor();
  await el('slice').selectOption('1');
  await el('head').waitFor({state:'attached'});
  await el('roll').tap();
  assert.match(await el('label').textContent(),/^B/);
  await el('prompt').filter({hasText:'Paso 6'}).waitFor();
  await el('close').click();await p.click('#vdAcademy');
  assert.match(await el('prompt').textContent(),/Paso 6/);
  await el('neutral').click();
  assert.match(await el('prompt').textContent(),/Paso 7/);
  for(const id of ['mixing','mastering','remixing']){
   await el(id).click();
   await el('duration').waitFor();
   for(const [level,count] of [['B',12],['I',14],['A',14],['S',10],['',50]]){
    await el('level').selectOption(level);
    assert.equal(await el('lesson').locator('option').count(),count);
    assert.match(await el('duration').innerText(),/min/);
   }
   await el('videoTitle').click();
   const iframe=el('player').locator('iframe');
   await iframe.waitFor({state:'attached'});
   const first=await iframe.getAttribute('src');
   await el('player').locator('button').nth(1).click();
   assert.equal(await iframe.count(),1);
   assert.notEqual(await iframe.getAttribute('src'),first);
   assert.equal(await ui.locator('main').evaluate(m=>m.scrollWidth<=m.clientWidth),true);
   await el('next').click();
   await iframe.waitFor({state:'detached'});
   console.log(id,'levels, timing, reference selection and cleanup OK');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
