'use strict';
const assert=require('node:assert/strict');
const {chromium,errors,openStudio,settle}=require('./studio-test-page.cjs');

async function check(browser,pid){
 const page=await openStudio(browser,1440,900,false);
 await page.evaluate(pid=>{
  const d=VigilioDAW;
  d.loadTemplate('empty_master');
  d.addVInstTrack(pid,null,{starter:true});
  window.played=[];
  const on=window.vdLiveNoteOn;
  window.vdLiveNoteOn=(key,midi,opts,prepared)=>{
   if(!prepared)window.played.push(midi);
   return on(key,midi,opts,prepared);
  };
 },pid);
 await settle(page);
 const root=page.locator('[data-vi-track][data-help=vinst_'+pid+']').first();
 const pick=async model=>{await root.locator('[data-vimod='+model+']').click();await settle(page)};
 const press=async selector=>{
  await root.locator(selector).first().hover();await page.mouse.down();await settle(page);
 };
 const release=async()=>{await page.mouse.up();await settle(page)};
 if(pid==='vwinds'){
  assert.equal(await root.locator('[data-vwh]').count(),7);
  await root.locator('[data-va-browse]').click();
  assert.equal(await root.locator('[data-va-model]').count(),5);
  await root.locator('[data-va-model=quenacho]').click();
  await settle(page);
  assert.equal(await root.locator('[data-vwh="0"]').getAttribute('data-note-trigger'),'62');
 }
 await page.locator('.vd-viewinst-btn[data-devfloat^=inst_]').first().click();
 await settle(page);
 if(pid==='vwinds'){
  await pick('quena');
  await press('[data-vwh="3"]');
  assert.equal(await root.locator('.closed').count(),3);
  await release();
  assert.equal(await root.locator('.closed').count(),0);
  const signal=(m,on)=>page.evaluate(([m,on])=>window.vdNotifyInstVisual(VigilioDAW.getProject().tracks[0].id,m,on),[m,on]);
  await signal(68,true);
  assert.equal(await root.locator('.half').count(),1);
  await signal(68,false);
  await signal(48,true);
  assert.match(await root.locator('[data-vw-read]').innerText(),/Fuera/);
  await signal(48,false);
  for(const [id,rows,pipes] of [['zampona',2,13],['toyo',2,12],['antara',1,13]]){
   await pick(id);
   assert.equal(await root.locator('.va-pipes').count(),rows);
   assert.equal(await root.locator('[data-vwtube]').count(),pipes);
   await press('[data-vwtube]');
   assert.equal(await root.locator('.va-cane.active').count(),1);
   assert.doesNotMatch(await root.locator('[data-vw-read]').innerText(),/octava/i);
   const target=root.locator('[data-vwtube]').nth(2);
   const b=await target.boundingBox();
   await page.mouse.move(b.x+b.width/2,b.y+10,{steps:8});
   await settle(page);
   assert.ok(await target.evaluate(el=>el.classList.contains('active')));
   await release();
   assert.equal(await root.locator('.va-cane.active').count(),0);
  }
  await pick('zampona');
  await page.evaluate(async()=>{
   const d=VigilioDAW,clip=d.getProject().clips[0];
   clip.start=0;clip.len=2;clip.notes=[{p:69,s:0,v:103,d:10}];
   await d.startPlayback(0);
  });
  await root.locator('[data-vwtube="69"].active').waitFor();
  await page.evaluate(()=>VigilioDAW.stopPlayback());
  await settle(page);
  assert.equal(await root.locator('.va-cane.active').count(),0);
 }else if(pid==='vstrings'){
  for(const direction of ['down','up']){
   await root.locator('[data-vgstrum='+direction+']').first().click();
   await page.waitForFunction(()=>document.querySelectorAll('[data-va-string].active').length===5);
   await page.waitForFunction(()=>!document.querySelector('[data-va-string].active'));
  }
  await pick('arpa');
  await page.evaluate(()=>window.played=[]);
  await press('[data-arpamidi="64"]');
  assert.equal(await root.locator('[data-va-harp="64"].active').count(),1);
  await release();
  assert.deepEqual(await page.evaluate(()=>window.played),[64]);
 }else if(pid==='vperc'){
  assert.equal(await root.locator('.va-drum').count(),4);
  assert.equal(await root.locator('.vd-vp-zone').count(),16);
  await root.locator('.vd-vp-zone[data-vpzone="50"]').click();
  await root.locator('.vd-vp-inst:has(.playing) .va-drum').waitFor();
 }else{
  await press('[data-fcell="2:4"]');
  assert.equal(await root.locator('[data-va-string="2"].active').count(),1);
  await release();
  assert.equal(await root.locator('[data-va-string].active').count(),0);
 }
 await page.setViewportSize({width:320,height:720});
 await page.evaluate(()=>VigilioDAW.setTheme('light'));
 await settle(page);
 for(const key of [null,...await root.locator('[data-vimod]').evaluateAll(list=>list.map(btn=>btn.dataset.vimod))]){
  if(key)await pick(key);
  assert.ok(await root.evaluate(el=>el.scrollWidth<=el.clientWidth+1),pid+' overflow '+key);
  assert.ok(await root.evaluate(el=>!el.innerHTML.includes('NaN')),pid+' geometry');
 }
 await page.close();
 console.log('PASS',pid);
}
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const pid of ['vwinds','vstrings','vguitar','vbass','vperc'])await check(browser,pid);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
