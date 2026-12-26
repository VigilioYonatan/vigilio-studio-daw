const assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
async function checkFactoryReset(page,control,initial){
 const read=()=>control.evaluate(el=>[el.valueAsNumber,el.closest('.vd-knob').hasAttribute('data-vd-param-edited')]);
 assert.deepEqual(await read(),[initial,false]);
 await control.evaluate(el=>{
  el.value=el.max;
  el.dispatchEvent(new Event('input',{bubbles:true}));
 });
 await settle(page);
 assert.equal((await read())[1],true);
 await control.evaluate(el=>el.closest('.vd-knob').querySelector('.vd-knob-dial').dispatchEvent(new MouseEvent('dblclick',{bubbles:true})));
 await settle(page);
 assert.deepEqual(await read(),[initial,false]);
}
(async()=>{
 const browser=await chromium.launch();
 try{
 const page=await openStudio(browser,1500,960,false);
// A saved or bank value is history, not the neutral value for a control.
 await page.evaluate(async()=>{
  const app=VigilioDAW;
  app.loadTemplate('empty_master'); document.getElementById('vdAddSerumBtn').click();
  const p=app.getProject(),t=p.tracks[0];
  t.parameterPresetId='bank:dub.growl.01';
  t.parameterReferences={synth:{Bsemi:7,Blevel:7,bModADepth:52}};
  Object.assign(p.serumStates[t.id].patch,{Bon:1,Boct:2,Bsemi:0,Blevel:2,bModAMode:1,bModADepth:48,F1type:1,F1cut:35});
  const result=await app.loadProjectFile(new File([JSON.stringify(p)],'changes.vdaw.json'),{quiet:true,incompletePolicy:'abort'});
  if(!result.ok)throw Error('fixture import failed');
  app.selectTrack(0);app.openFloatingPlugin(0,'inst_'+t.id,{layout:{width:1380,height:840,userResized:true}});
 });
 await settle(page);
 const trigger=page.locator('.synthtop .vd-param-trigger:visible').first();
 const panel=page.locator('#vdParameterChangesPanel');
 const semi=page.locator('#vdSerumHost [data-param=Bsemi]').first();
 const mark='data-vd-param-edited';
 assert.equal(await semi.getAttribute(mark),null);
 await trigger.click();await settle(page);
 const row=k=>panel.locator('[data-change-key="'+k+'"]');
 assert.equal(await row('Bsemi').count(),0);
 assert.match(await row('Blevel').innerText(),/OSC B .*Nivel\s+65.*2/);
 assert.match(await row('bModADepth').innerText(),/FM .*OSC B → OSC A .*Profundidad.*DEPTH/);
 assert.match(await row('F1cut').innerText(),/Filtro 1 .*CUTOFF/);
 await row('Boct').locator('.vd-param-restore').click();await settle(page);
 assert.equal(await page.evaluate(()=>s3SerumApi.patch.Boct),0);
 await page.keyboard.press('Escape');
 await page.evaluate(()=>s3SerumApi.set('Bsemi',7));await settle(page);
 assert.notEqual(await semi.getAttribute(mark),null);
 await page.evaluate(()=>s3SerumApi.set('Bsemi',0));await settle(page);
 assert.equal(await semi.getAttribute(mark),null);
 const dial=page.locator('#vdSerumHost [data-knob=Apos] .dial:visible').first();
 await page.evaluate(()=>s3SerumApi.set('Apos',45));await settle(page);
 await dial.dblclick();await settle(page);
 assert.equal(await page.evaluate(()=>s3SerumApi.patch.Apos),67);
 await page.close();
 {
  const page=await openStudio(browser,1480,950,false);
  await page.evaluate(()=>{VigilioDAW.loadTemplate('empty_master');document.querySelector('#vdAddAudioBtn').click();});
  await settle(page);
  await page.evaluate(()=>{VigilioDAW.setDockMode('chain');VigilioDAW.renderDeviceChain();});await settle(page);
  const chain=()=>page.evaluate(()=>VigilioDAW.getProject().tracks[0].devices.map(d=>d.type==='rack'&&d.params.ms?'msrack':d.type));
  const initial=await chain();
  const types=await page.locator('#vdChainHost [data-adddev]').evaluateAll(nn=>nn.map(x=>x.dataset.adddev));
  for(const type of types)await page.evaluate(type=>document.querySelector('[data-adddev="'+type+'"]').click(),type);
  await settle(page);
  const probe=async selector=>page.evaluate(selector=>{
   const root=document.querySelector(selector),items=[];
   for(const card of root.querySelectorAll('.vd-devcard[data-devtype]')){
    const type=card.dataset.devtype;
    const node=card.querySelector(type==='rack'?'[data-rackch]':type==='eq8'?'[data-eqf]':'input[data-devp]');
    if(!node)throw Error('No control for '+type);
    const value=node.value;
    node.value=+value===+node.max?node.min:node.max;
    node.dispatchEvent(new Event('input',{bubbles:true}));
    items.push([card.dataset.devid,type,value]);
   }
   return items;
  },selector);
  const changed=await probe('#vdChainHost');await settle(page);
  const report=async()=>page.evaluate(()=>Array.from(document.querySelectorAll('#vdChainHost .vd-devcard[data-devtype]'),card=>[card.dataset.devtype,card.querySelector('.vd-param-trigger')?.textContent,card.querySelectorAll('[data-vd-param-edited]').length]));
  // The add menu includes the full insert catalogue and both rack types.
  const expected='eq8 comp gate deesser sat trans trackfx mb shaper tune harmony doubler vocalalign denoise dereverb vocalclean vocoder bassharm tape resonance rider combfb colour util amp phasealign dyneq transient multidyn gluebus midifx msrack rack'.split(' ');
  assert.deepEqual([...types].sort(),expected.sort());
  const mounted=await chain();
  assert.deepEqual(mounted.sort(),initial.concat(expected).sort());
  assert.equal(changed.length,mounted.length);
  for(const [type,badge,count] of await report()){
   assert.equal(badge,'1',type);assert.ok(count>0,type);
  }
  for(const [id,type,value] of changed){
   await page.evaluate(({id,type,value})=>{
   const card=document.querySelector('[data-devid="'+id+'"].vd-devcard');
   const node=card.querySelector(type==='rack'?'[data-rackch]':type==='eq8'?'[data-eqf]':'input[data-devp]');
   node.value=value;node.dispatchEvent(new Event('input',{bubbles:true}));
   },{id,type,value});
  }
  await settle(page);
  assert.deepEqual((await report()).filter(x=>x[1]||x[2]),[]);
  const card=page.locator('#vdChainHost .vd-devcard[data-devtype=eq8]').first();
  assert.equal(await card.locator('[data-eqg]').count(),0,'HP does not have gain');
  for(const [attr,init] of [['eqf',30],['eqq',.71]]){
   await checkFactoryReset(page,card.locator('[data-'+attr+']'),init);
  }
  await card.locator('[data-eqsel$=":2"]').evaluate(el=>el.click());await settle(page);
  await checkFactoryReset(page,card.locator('[data-eqg]'),0);
  await card.locator('[data-eqsel$=":0"]').evaluate(el=>el.click());await settle(page);
  assert.equal(await card.locator('[data-vd-param-edited]').count(),0);
  const stereo=await page.evaluate(()=>VigilioDAW.getProject().tracks[0].devices.find(d=>d.type==='rack'&&!d.params.ms).id);
  const pan=page.locator('#vdChainHost [data-devid="'+stereo+'"] [data-rackch$=":pan"]');
  await checkFactoryReset(page,pan.nth(0),-.15);
  await checkFactoryReset(page,pan.nth(1),.15);
  await page.close();
 }
 {
  const page=await openStudio(browser,1480,950,false);
  await page.evaluate(()=>{VigilioDAW.loadTemplate('empty_master');VigilioDAW.setDockMode('chain')});
  for(const id of await page.locator('[data-addvinst]').evaluateAll(nn=>nn.map(n=>n.dataset.addvinst))){
   await page.evaluate(id=>{document.querySelector('[data-addvinst="'+id+'"]').click();VigilioDAW.setDockMode('chain');VigilioDAW.renderDeviceChain()},id);await settle(page);
   const input=page.locator('#vdChainHost [data-vip]').first();
   const marks=()=>page.locator('#vdChainHost [data-vd-param-edited]').count();
   const clean=await marks();
   assert.ok(await input.count(),id);
   const original=await input.evaluate(el=>{let v=el.value;el.value=v===el.max?el.min:el.max;el.dispatchEvent(new Event('input',{bubbles:true}));return v;});await settle(page);
   const active=await marks();
   await input.evaluate((el,value)=>{el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}))},original);await settle(page);
   assert.equal(clean,0,id);assert.ok(active>0,id);assert.equal(await marks(),0,id);
   if(id==='vsampler'){
    await checkFactoryReset(page,page.locator('#vdChainHost [data-vip=filterCut]'),12500);
    await checkFactoryReset(page,page.locator('#vdChainHost [data-vip=filterRes]'),1.2);
   }
  }
  await page.close();
 }
 {
  const page=await openStudio(browser,1480,950,false);
  await page.evaluate(()=>{VigilioDAW.loadTemplate('empty_master');document.querySelector('#vdAddDrumBtn').click();VigilioDAW.renderDrumPads()});
  await settle(page);
  const level=page.locator('#vdPadLevel');
  const marked=()=>level.evaluate(el=>el.closest('.vd-knob').hasAttribute('data-vd-param-edited'));
  assert.equal(await marked(),false);
  await level.evaluate(el=>{el.value=71;el.dispatchEvent(new Event('input',{bubbles:true}))});await settle(page);
  assert.ok(await marked());
  await level.evaluate(el=>el.closest('.vd-knob').querySelector('.vd-knob-dial').dispatchEvent(new MouseEvent('dblclick',{bubbles:true})));await settle(page);
  assert.equal(await marked(),false);
  await page.close();
 }
 console.log('Factory marks: saved reference, Synth, 33 devices, EQ reset, native instruments, Drum Rack');
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e,errors);process.exitCode=1});
