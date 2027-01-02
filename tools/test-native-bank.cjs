// Run with VD_PW=playwright-core in an isolated Chromium profile.
const assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch();
 try{
 const page=await openStudio(browser,1440,900,false);
 page.setDefaultTimeout(5000);
 const click=async sel=>{await page.locator(sel).first().evaluate(el=>el.click());await settle(page)};
await page.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));await settle(page);await click('[data-addvinst="vwinds"]');await settle(page);
 const state=()=>page.evaluate(()=>VigilioDAW.getProject());
 const loadPreset=async()=>{
   await click('#nbApply');
   assert.equal(await page.evaluate(()=>nb.open?nbMsg.textContent||'open':'closed'),'closed');
 };
 const undo=async()=>{await page.evaluate(()=>VigilioDAW.undo());await settle(page)};
 const before=await state();
 await click('[data-nb=vwinds]');
 for(const selector of ['#nbPlay','#nbCompare']){
   await page.click(selector);
   await page.waitForFunction(()=>nbMsg.textContent.includes('nivel'));
 }
 assert.deepEqual((await state()).tracks,before.tracks);
 await page.selectOption('#nbMode','both');
 await loadPreset();
 assert.equal((await state()).clips.length,1);
 await undo();
 assert.equal((await state()).clips.length,0);
 await click('[data-nb=eq8]');
 assert.equal(await page.isVisible('#nbNotes'),false);
 await page.click('#nbMonitorBox summary');
 for(const mode of ['dry','delta','wet']){
  await page.selectOption('#nbMonitor',mode);
  await page.click('#nbPlay');
  await page.waitForFunction(()=>nbMsg.textContent.includes('nivel'));
 }
 await page.click('#nbPlay');
 const old=(await state()).tracks[0].devices;
 await loadPreset();
 assert.notDeepEqual((await state()).tracks[0].devices,old);
 await undo();
 assert.deepEqual((await state()).tracks[0].devices,old);
 await click('#vdAddDrumBtn');
 await click('[data-nb=drum]');
 assert.ok(await page.isVisible('#nbNotes'));
 assert.ok(await page.locator('#nbChanges .diff').count());
 await click('#nbTake');
 await page.waitForFunction(()=>nbMsg.textContent.includes('nivel'));
 const drums=(await state()).drumRacks;
 await page.selectOption('#nbMode','midi');
 await loadPreset();
 assert.deepEqual((await state()).drumRacks,drums);
 assert.equal((await state()).clips.length,1);
 await undo();
 await click('[data-nb=drum]');
 for(const [width,height] of [[390,844],[844,390],[768,1024]]){
  await page.setViewportSize({width,height});
  assert.ok(await page.evaluate(()=>nb.scrollWidth<=nb.clientWidth+1 && nb.getBoundingClientRect().width<=innerWidth));
 }
 await page.keyboard.press('Escape');
 const result=await page.evaluate(async()=>{
const bank=VigilioNativeBank,counts={},bad=[],seen=new Set(),dups=[],hashes=new Map();
 const grooves=bank.list().filter(e=>e.family==='drum').flatMap(e=>[0,1].map(t=>JSON.stringify(bank.detail(e,t).notes)));
 if(grooves.length!==150||new Set(grooves).size!==150)throw Error('Missing or repeated grooves');
 const data=await VigilioProduction.nativeBank({family:'vwinds',limit:1});
if(new Set(bank.list().map(e=>JSON.stringify([e.family,e.params]))).size!==792)throw Error('Repeated settings');
for(const e of bank.list()){
 const group=counts[e.family]??={n:0,min:99,max:0};
 for(const take of e.family==='drum'?[0,1]:[0]){
 try{
 const notes=bank.detail(e,take).notes;
 if(notes&&notes.length!==new Set(notes.map(n=>[n.p,n.s].join(':'))).size)throw Error('duplicate note');
 const key=JSON.stringify([e.family,e.params,notes]);if(seen.has(key))dups.push(e.id);seen.add(key);
 const b=await bank.render(e,{take});
 let peak=0,h=2166136261;
 for(let c=0;c<b.numberOfChannels;c++){const v=b.getChannelData(c);for(let i=0;i<v.length;i++){peak=Math.max(peak,Math.abs(v[i]));if(i%101===0)h=Math.imul(h^Math.round(v[i]*32767),16777619)}}
 if(!(peak>.00001&&peak<1&&Number.isFinite(peak)))throw Error('peak '+peak);
 if(hashes.has(h))dups.push([hashes.get(h),e.id]);hashes.set(h,e.id);group.n++;group.min=Math.min(group.min,+peak.toFixed(4));group.max=Math.max(group.max,+peak.toFixed(4))
 }catch(err){bad.push(e.id+' '+err.message)}
 }
}
return {winds:data.total,dups,bad:bad.slice(0,4),failures:bad.length,unique:hashes.size}
});
 console.log(result);
 assert.equal(result.winds,50);
 assert.equal(result.failures,0);
 assert.deepEqual(result.dups,[]);
 assert.equal(result.unique,867);
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
