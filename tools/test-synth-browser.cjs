// Run with VD_PW=playwright-core. No personal profile, project or media required.
const assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await openStudio(browser,1430,840,false);
  page.setDefaultTimeout(6500);
  const open=async()=>{await page.click('#vdSynthBankOpen');await page.waitForSelector('#vdBank[open]')};
  await page.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));
  await settle(page);
  for(const id of ['vdAddSerumBtn','vdTabDevSerum']){
   await page.locator('#'+id).first().evaluate(el=>el.click());await settle(page)
  }
  const list=await page.evaluate(()=>VigilioProduction.synthBank({genre:'neuro',limit:1}));
  assert.equal(list.items[0].id,'neuro.reactor.01');
  assert.equal(list.next,1);
  await open();
  await page.click('[data-shelf=neuro]');
  assert.equal(await page.textContent('#sbName'),'Neuro Reese');
  await page.click('#sbPlay');
  await page.waitForFunction(()=>sbStatus.textContent.startsWith('Escuchando'),null,{timeout:12000});
  await page.click('#sbCompare');
  assert.equal(await page.locator('#sbLoad').isDisabled(),true);
  await page.click('#sbCompare');
  await page.keyboard.press('Escape');await settle(page);
  assert.equal(await page.evaluate(()=>VigilioDAW.getProject().clips.length),0);
  await open();await page.click('[data-shelf=neuro]');
  await page.locator('#sbResults .star').first().click();
  await page.click('[data-shelf=favorite]');
  assert.equal(await page.textContent('#sbName'),'Neuro Reese');
  await page.click('#sbVary summary');await page.selectOption('#sbAmount','25');
  await page.locator('#sbMacros input').first().fill('31');
  await page.click('#sbMore');await page.fill('#sbSaveName','Test local');await page.click('#sbSaveB');
  await page.click('[data-shelf=local]');
  assert.equal(await page.textContent('#sbName'),'Test local');
  assert.equal(await page.locator('#sbMacros input').first().inputValue(),'31');
  await page.click('[data-shelf=neuro]');
  await page.locator('#sbMacros input').first().fill('31');
  await page.check('#sbInsert');await page.check('#sbFx');await page.click('#sbLoad');await settle(page);
  assert.equal(await page.evaluate(()=>s3SerumApi.exportState().patch.macro1),31);
  assert.equal(await page.evaluate(()=>VigilioDAW.getProject().clips.length),1);
  await open();
  assert.equal(await page.locator('#sbMine').isEnabled(),true);
  await page.click('#sbMine');await page.keyboard.press('Escape');await settle(page);
  await page.evaluate(()=>{VigilioDAW.undo()});await settle(page);
  assert.equal(await page.evaluate(()=>VigilioDAW.getProject().clips.length),0);
  await open();await page.click('[data-shelf=colour]');
  assert.equal(await page.textContent('#sbName'),'Prism Bass');
  for(const [width,height] of [[390,844],[768,1024],[820,390],[1430,840]]){
   await page.setViewportSize({width,height});await settle(page);
   assert.ok(await page.evaluate(()=>vdBank.scrollWidth<=vdBank.clientWidth+1&&vdBank.getBoundingClientRect().right<=innerWidth+1),width+' px')
  }
  await page.check('#sbInsert');await page.check('#sbFx');await page.click('#sbLoad');await settle(page);
  const out=await page.evaluate(()=>{const p=VigilioDAW.getProject();return [p.tracks.length,p.clips.length,p.tracks[0].devices.at(-1).type]});
  assert.deepEqual(out,[2,2,'colour']);
  assert.deepEqual(errors,[]);
  console.log('Bank query, audition, A/B, favorites, user preset, undo, mobile and Colour FX OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
