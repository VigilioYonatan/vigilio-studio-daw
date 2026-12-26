'use strict';
const assert=require('node:assert/strict');
const {chromium,errors,openStudio,settle}=require('./studio-test-page.cjs');

(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await openStudio(browser,1366,768,false);
  const view=patch=>page.evaluate(p=>{
   const api=VigilioDAW.appearance;
   return api.apply({...api.getSnapshot(),...p});
  },patch);
  const snapshot=()=>page.evaluate(()=>VigilioDAW.appearance.getSnapshot());
  const notes=()=>page.evaluate(()=>VigilioDAW.getProject().clips.find(c=>c.name==='Reese Drop').notes);
  const height=id=>page.locator(id).evaluate(e=>e.clientHeight);
  const first=await notes();
  assert.ok(await height('#vdTopBar')<100);
  assert.ok(await height('#vdPrScroll')>=220);
  assert.ok(!await page.isVisible('#vdPrOctUp'));
  await page.click('#vdMorePiano');
  assert.ok(await page.isVisible('#vdPrOctUp'));
  await page.click('#vdMorePiano');
  await page.click('#vdPrViewBtn');
  const panel=page.locator('dialog.vd-lab-panel[open]');
  await panel.locator('input[type=range]').last().fill('102');
  await panel.locator('input[type=checkbox]').nth(1).check();
  await panel.locator('button.pri').click();
  await settle(page);
  assert.equal(await height('#vdRollVelCanvas'),102);
  assert.equal((await snapshot()).velocityColor,true);
  assert.equal(await view({prLaneHeight:2000}),false);
  assert.ok(await view({scale:1.1,knob:'classic'}));
  await page.evaluate(()=>document.querySelector('#vdAppearanceBtn').click());
  const designer=page.locator('.vd-ap-dialog[open]');
  const cards=designer.locator('.vd-ap-grid button');
  assert.ok(await cards.count()>=15);
  for(const card of await cards.all()){
   await card.click();
   await settle(page);
   assert.ok(!/NaN/.test(await designer.locator('[data-ap-contrast]').innerText()));
  }
  await designer.getByText('Andean Studio',{exact:true}).click();
  await designer.locator('button.vd-ps-primary').last().click();
  await designer.waitFor({state:'hidden'});
  assert.equal((await snapshot()).scale,1.1);
  assert.equal((await snapshot()).prLaneHeight,102);
  assert.equal((await snapshot()).accent,'#eea365');
  assert.deepEqual(await notes(),first);
  await page.evaluate(()=>{
   const c=VigilioDAW.getProject().clips.find(c=>c.name==='Reese Drop');
   c.notes.unshift({...c.notes[0],s:c.notes[0].s+.5,d:.5});
  });
  const overlap=await notes();
  await view({prWarnings:true});
  await page.click('#vdPrCheck');
  await page.click('#vdPrCheck');
  assert.deepEqual(await notes(),overlap);
  await page.click('#vdQuickView');
  await page.click('[data-mode=produce]');
  await page.click('#vdMorePiano');
  await settle(page);
  assert.ok(await page.locator('#vdDevRoll').evaluate(e=>e.scrollHeight<=e.clientHeight+1),'Dock clips the note inspector');
  await page.click('#vdQuickView');
  await page.locator('[data-basic]').uncheck();
  await page.click('[data-use]');
  await view({studioSurface:false,prWarnings:false});
  await settle(page);
  assert.ok(!await page.isVisible('#vdPrCheck'));
  assert.ok(await page.isVisible('#vdPrOctUp'));
  await view({studioSurface:true,scale:1});
  await page.click('#vdQuickView');
  await page.click('[data-mode=sound]');
  const knob=page.locator('.synthgrid .knob .klabel').filter({hasText:'WT POS'}).first();
  const font=()=>knob.evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
  const normal=await font();
  await view({scale:1.2});
  assert.ok(normal>=10 && await font()>=normal*1.19);
  await view({scale:1});
  await page.evaluate(()=>VigilioDAW.addVInstTrack('vguitarpro',null,{starter:true}));
  await page.click('#vdQuickView');
  await page.click('[data-mode=sound]');
  for(const [width,height] of [[1366,768],[1280,720],[1920,1080]]){
   await page.setViewportSize({width,height});
   await settle(page);
   const rect=await page.evaluate(()=>{
    const grid=document.querySelector('.gp-grid');
    const end=grid.closest('.vd-dev-body').getBoundingClientRect().bottom;
    const rows=[...grid.querySelectorAll('button.nut')].map(b=>b.getBoundingClientRect().bottom);
    return {strings:rows.length,overflow:Math.max(...rows)-end};
   });
   assert.ok(rect.strings===6&&rect.overflow<=1,JSON.stringify({width,...rect}));
  }
  assert.deepEqual(errors,[]);
  console.log('Studio · theme switching, controls, scale, MIDI diagnostics and six-string dock OK');
 }finally{await browser.close();}
})().catch(e=>{console.error(e,errors);process.exitCode=1;});
