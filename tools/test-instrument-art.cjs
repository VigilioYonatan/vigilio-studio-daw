'use strict';
const assert=require('node:assert/strict');
const {chromium,errors,openStudio,settle}=require('./studio-test-page.cjs');

// The lit key indicates relative pitch, not a physical fingering.
async function checkFlutePitch(page,art,model){
 const lit=art.locator('[data-fl-key].active');
 let previous=-1;
 for(const midi of [76,88]){
  await page.evaluate(note=>{
   const track=VigilioDAW.getProject().tracks[0];
   window.vdLiveNoteOn('test-flute',note,{track,trackIdx:0,vel:100});
  },midi);
  try{
   await lit.waitFor({state:'visible'});
   const position=Number(await lit.getAttribute('data-fl-key'));
   assert.ok(position>previous,model+' pitch indicator at MIDI '+midi);
   previous=position;
  }finally{
   await page.evaluate(()=>window.vdLiveNoteOff('test-flute'));
  }
  await lit.waitFor({state:'detached'});
  await settle(page);
  assert.equal(await lit.count(),0,model+' must clear the light on release');
 }
}

async function testFamily(browser,pid,count){
 const page=await openStudio(browser,1440,900,false);
 await page.evaluate(id=>{
  const d=VigilioDAW;
  d.loadTemplate('empty_master');
  d.addVInstTrack(id,null,{starter:true});
 },pid);
 await settle(page);
 const ui=page.locator('.vd-brass,.vp-shell').first();
 const toggle=ui.locator('[data-va-browse]');
 const select=ui.locator('[data-visel=model]');
 const cards=ui.locator('[data-va-model]');
 const art=ui.locator('.br-panel .va-art,.vp-stage .va-art');
 const models=await select.locator('option').evaluateAll(options=>options.map(o=>[o.value,o.textContent]));
 assert.equal(models.length,count);
 assert.equal(await cards.count(),0);
 await toggle.click();
 assert.equal(await cards.count(),count);
 assert.equal(await ui.locator('[data-va-model][aria-pressed=true]').getAttribute('data-va-model'),await select.inputValue());
 await page.keyboard.press('Escape');
 assert.equal(await toggle.getAttribute('aria-expanded'),'false');
 assert.equal(await cards.count(),0);

 await page.locator('.vd-viewinst-btn[data-devfloat^=inst_]').first().click();
 await settle(page);
 for(const [key,name] of models){
  await toggle.click();
  await ui.locator('[data-va-model="'+key+'"]').click();
  await settle(page);
  assert.equal(await select.inputValue(),key);
  assert.equal(await cards.count(),0);
  assert.equal(await art.getAttribute('aria-label'),name);
  assert.ok(await art.isVisible(),key);
  if(key==='flute'||key==='piccoloFlute')await checkFlutePitch(page,art,key);
  assert.ok(await art.evaluate(el=>!el.innerHTML.match(/NaN|undefined/)&&el.getBBox().width>70),key);
 }
 await ui.evaluate(el=>{
  VigilioDAW.setTheme('light');
  el.style.width='330px';
 });
 await settle(page);
 assert.ok(await art.isVisible());
 await toggle.click();
 assert.ok(await ui.locator('.va-gallery').evaluate(el=>el.scrollWidth<=el.clientWidth+1),pid);
 assert.ok(await ui.locator('[data-va-model][aria-pressed=true]').evaluate(el=>document.activeElement===el));
 await toggle.click();
 assert.equal(await cards.count(),0);
 await page.close();
 console.log(pid,count,'models');
}

(async()=>{
 const browser=await chromium.launch();
 try{
  for(const [id,count] of Object.entries({vbrass:11,vwoodwinds:11,vorchestra:10,vpiano:12})){
   await testFamily(browser,id,count);
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
