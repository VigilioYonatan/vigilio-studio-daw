const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const html=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8')
 .replace('function pdLibraryIndex(){','window.checkIndex=()=>{pdDefineCommands();return pdLibraryIndex()};function pdLibraryIndex(){')
 .replace('window.VigilioDAW={',`window.qa261={get tr(){return P.tracks[UI.selTrack]},get P(){return P},UI,DEVICE_CATALOG,INTERNAL_DEVICE_REGISTRY,
  FX_CHAIN_PRESETS,applyFxChainPreset,saveTrackFxChainPreset,getCustomFxChains,insertStudioDevice,adjacentFxMatches,
  undo,redo,addTrack,addVInstTrack,makeDefaultDevice,loadInstrumentIntoTrack,fxChainEntries,renderDeviceChain,saveTrackAsDefault,
  applyFxChainById,instantiateDevices,browserDevices,deviceAliases,buildTemplate};window.VigilioDAW={`);
(async()=>{
 const browser=await chromium.launch({args:['--mute-audio']});
 try{
  const compare=process.env.VD_COMPARE_INDEX;
  async function fingerprint(page){
   return page.evaluate(()=>VigilioNativeBank.list().map(({id,params,family,style,bpm,model})=>({id,params,family,style,bpm,model})));
  }
  const p=await openStudio(browser,1440,920,false);
  p.on('pageerror',e=>console.error(e.message));
  await p.route('http://127.0.0.1/',route=>route.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  async function reload(){
   await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.qa261);await settle(p);
   await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  }
  await reload();
  if(compare){
   const old=await openStudio(browser,1440,920,false);
   const root=path.dirname(compare);
   await old.route('http://127.0.0.1/',r=>r.fulfill({path:compare}));
   await old.route('**/vigilio-*.js*',r=>r.fulfill({path:path.join(root,path.basename(new URL(r.request().url()).pathname))}));
   await old.reload();await old.waitForFunction(()=>window.__vdIdbRestored);
   assert.deepEqual(await fingerprint(p),await fingerprint(old));
   await old.close();
   console.log('Bank ID, order, model, tempo and parameters match baseline');
  }
  const profile=p.locator('#vdTrackProfile');
  assert.equal(await profile.inputValue(),'clean');
  const catalog=await p.evaluate(()=>{
   const a=qa261,rows=VigilioNativeBank.list();
   const counts=new Map();
   for(const e of rows){
    const k=e.family+'|'+e.title.toLowerCase();
    counts.set(k,(counts.get(k)||0)+1);
   }
   const aliases=Object.entries(a.deviceAliases).filter(([type,name])=>!a.browserDevices(name.toLowerCase()).some(m=>m.type===type));
   const types=a.DEVICE_CATALOG.map(x=>x.type);
   const bad=types.filter(t=>a.makeDefaultDevice(t).type!==t||!a.INTERNAL_DEVICE_REGISTRY.has(t));
   return {count:rows.length,ids:new Set(rows.map(e=>e.id)).size,dups:[...counts].filter(([,n])=>n>1),aliases,bad,types};
  });
  assert.equal(catalog.count,catalog.ids);assert(catalog.count>=777);
  assert.deepEqual(catalog.dups,[]);assert.deepEqual(catalog.aliases,[]);assert.deepEqual(catalog.bad,[]);
  assert.equal(new Set(catalog.types).size,catalog.types.length);
  console.log('Catalogue',catalog.count,'presets,',catalog.types.length,'devices and legacy aliases OK');
  const dirty=await p.evaluate(()=>{
   const a=qa261,wrong=[];
   const inspect=t=>{if(t.sendA||t.sendB||t.devices.some(d=>d.type!=='midifx'&&d.on))wrong.push(t.name)};
   for(const t of a.buildTemplate('empty').tracks)inspect(t);
   for(const kind of ['audio','drum','midi','serum','bus']){a.addTrack(kind);inspect(a.tr);}
   a.addVInstTrack('vguitar');inspect(a.tr);
   a.loadInstrumentIntoTrack(-1,{kind:'vinst',pluginId:'vguitar'});inspect(a.tr);
   a.addTrack('audio');a.tr.devices=[];a.renderDeviceChain();
   return wrong;
  });
  assert.deepEqual(dirty,[]);
  if(!await p.locator('#vdSideTabLib').isVisible())await p.locator('#vdToggleSidebar').click();
  await p.locator('#vdSideTabLib').click();
  const types=()=>p.evaluate(()=>qa261.tr.devices.map(d=>d.type)),expected=[];
  for(const scope of ['dev','plugins']){
   await p.locator('[data-libscope="'+scope+'"]').click();
   const row=p.locator('#vdLibList [data-devbrow="amp"]');
   await row.locator('b').click();await settle(p);
   assert.deepEqual(await types(),expected);
   assert(await p.locator(scope==='plugins'?'#vdPlugInspector':'#vdFxInspector').isVisible());
   await row.locator('b').dblclick();await settle(p);expected.push('amp');
   assert.deepEqual(await types(),expected);
   await p.evaluate(()=>qa261.undo());assert.deepEqual(await types(),expected.slice(0,-1));
   await p.evaluate(()=>qa261.redo());assert.deepEqual(await types(),expected);
  }
  await p.locator('[data-libscope="dev"]').click();
  const device=t=>p.locator('#vdLibList [data-devbrow="'+t+'"]');
  assert.equal(await p.locator('#vdLibList [data-devbrow]').count(),catalog.types.length-1);
  for(const type of ['eq8','comp','comp']){
   await device(type).locator('b').dblclick();expected.push(type);assert.deepEqual(await types(),expected);
  }
  assert.equal(await p.evaluate(()=>qa261.adjacentFxMatches(qa261.tr).length),2);
  if(process.env.VD_CAPTURE)await p.locator('#vdSideLib').screenshot({path:path.join(process.env.VD_CAPTURE,'v261-effects.png')});
  await device('transient').locator('select').selectOption('trans');
  await device('trans').locator('button').dblclick();expected.push('trans');assert.deepEqual(await types(),expected);
  await device('gate').press('Enter');expected.push('gate');assert.deepEqual(await types(),expected);
  await device('sat').dragTo(p.locator('#vdChainHost .vd-devcard[data-devtype="amp"]').first(),{targetPosition:{x:5,y:20}});
  expected.unshift('sat');assert.deepEqual(await types(),expected);
  console.log('Select, double click, keyboard, Classic, drag and deliberate serial inserts OK');
  const checks=await p.evaluate(async()=>{
   const a=qa261,t=a.tr,ok=[],test=(x,n)=>{if(!x)ok.push(n)};
   const [c,b]=t.devices.filter(d=>d.type==='comp'),matches=()=>a.adjacentFxMatches(t).filter(label=>label.endsWith('V-Compressor')).length;
   b.params.threshold-=1;test(!matches(),'different thresholds');b.params.threshold+=1;
   const field='dev:'+c.id+':threshold';
   t.automation[field]=[{bar:0,value:-20}];test(!matches(),'automated');delete t.automation[field];
   const prior=t.devices.length;
   test(!a.insertStudioDevice('__unknown')&&t.devices.length===prior,'unknown insert');
   const name='Clean Lead / Vocal',store='vd_fx_chains',old='user:'+name;
   const rack=a.makeDefaultDevice('rack'),branch=rack.params.chains[0];
   branch.devices=[a.makeDefaultDevice('comp')];
   t.devices=[a.makeDefaultDevice('eq8'),rack];t.devices[0].dspVersion=1;
   localStorage.setItem(store,JSON.stringify({[old]:[a.makeDefaultDevice('gate')]}));
   window.vdDialog.prompt=async()=>name;
   await a.saveTrackFxChainPreset();
   const data=localStorage.getItem(store);
   test(Object.keys(a.getCustomFxChains()).length===2,'legacy preserved');
   const rows=window.checkIndex().filter(r=>r.type==='rack'&&r.name.endsWith(name));
   test(rows.length===3&&new Set(rows.map(r=>r.id)).size===3,'index ids');
   test(a.applyFxChainPreset(old)&&t.devices[0].type==='gate','prefix as literal');
   for(const n of Object.keys(a.FX_CHAIN_PRESETS))test(a.applyFxChainPreset(n),'factory '+n);
   test(a.applyFxChainById('user:'+name)&&t.devices[0].dspVersion===1,'DSP version');
   const ids=()=>[t.devices[0].id,t.devices[1].id,t.devices[1].params.chains[0].id,t.devices[1].params.chains[0].devices[0].id];
   const previous=ids();a.applyFxChainById('user:'+name);test(ids().every(id=>!previous.includes(id)),'rack ids');
   window.vdDialog.confirm=async()=>false;
   t.devices=[a.makeDefaultDevice('gate')];await a.saveTrackFxChainPreset();
   test(localStorage.getItem(store)===data,'cancel overwrite');
   localStorage.setItem(store,'{broken');await a.saveTrackFxChainPreset();
   test(localStorage.getItem(store)==='{broken','invalid preserved');localStorage.setItem(store,data);
   a.saveTrackAsDefault(a.UI.selTrack);
   return ok;
  });
  assert.deepEqual(checks,[]);
  assert.equal(await profile.inputValue(),'custom');
  await p.locator('[data-libscope="plugins"]').click();
  const before=await p.evaluate(()=>qa261.P.tracks.length);
  await p.locator('#vdLibList [data-vplug="vguitar"]').dblclick();await settle(p);
  assert.equal(await p.evaluate(()=>qa261.P.tracks.length),before+1);
  await p.evaluate(()=>localStorage.removeItem('vd_track_profile'));await reload();
  assert.equal(await profile.inputValue(),'custom');
  await p.evaluate(()=>qa261.addTrack('audio'));assert.deepEqual(await types(),['gate']);
  await profile.evaluate(s=>{s.value='factory';s.dispatchEvent(new Event('change'))});await reload();
  assert.equal(await profile.inputValue(),'factory');
  assert(await p.evaluate(()=>{qa261.addTrack('audio');return qa261.tr.devices.some(d=>d.on)}));
  await p.close();
  const touch=await openStudio(browser,1024,768,true);
  await touch.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  if(!await touch.locator('#vdSideTabLib').isVisible())await touch.locator('#vdToggleSidebar').tap();
  await touch.locator('#vdSideTabLib').tap();
  await touch.locator('[data-libscope="dev"]').tap();
  const target=touch.locator('#vdLibList [data-devbrow="eq8"]');
  const eqs=()=>touch.evaluate(()=>VigilioDAW.getProject().tracks.flatMap(t=>t.devices||[]).filter(d=>d.type==='eq8').length);
  const count=await eqs();
  await target.locator('b').tap();assert.equal(await eqs(),count);
  await target.locator('button').tap();assert.equal(await eqs(),count+1);
  if(process.env.VD_CAPTURE)await touch.locator('#vdSideLib').screenshot({path:path.join(process.env.VD_CAPTURE,'v261-touch.png')});
  assert.deepEqual(errors,[]);
  console.log('FX namespaces, legacy profiles, ID isolation, presets and diagnostics OK');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
