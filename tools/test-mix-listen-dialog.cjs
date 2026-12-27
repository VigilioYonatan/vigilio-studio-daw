const assert=require('node:assert/strict');
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await openStudio(browser,1366,768,false);
  const modal=p.locator('#vdMixListen');
  const closed=async()=>{
   await modal.waitFor({state:'hidden'});
   assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('dialog:not([open])')].filter(d=>d.getClientRects().length).map(d=>d.id)),[]);
   await p.waitForFunction(()=>!document.querySelector('#vdMixListen').onclose);
  };
  await closed();
  await p.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));
  const before=await p.evaluate(()=>JSON.stringify(VigilioDAW.getProject()));
  for(const [width,height] of [[1747,624],[360,640],[660,270]]){
   await p.setViewportSize({width,height});
   for(const esc of [false,true]){
    await closed();
    await p.locator('#vdMixListenOpen').evaluate(b=>b.click());
    await modal.waitFor();
    assert(await modal.evaluate(d=>d.open&&d.matches(':modal')&&d.scrollWidth<=d.clientWidth+1));
    if(esc)await p.keyboard.press('Escape');
    else await p.locator('#vdMixListenClose').click();
    await closed()
   }
  }
  assert(before===await p.evaluate(()=>JSON.stringify(VigilioDAW.getProject())));
  await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored);await closed();
  assert.deepEqual(errors,[]);
  console.log('Empty project, native modal bounds, close button, Escape, reopen, reload OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
