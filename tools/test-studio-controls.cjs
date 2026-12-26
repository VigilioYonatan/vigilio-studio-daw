'use strict';
const assert=require('node:assert/strict');
const {chromium,errors,openStudio,settle}=require('./studio-test-page.cjs');

// Use the text range, not the button box. A full-width flex item can still
// place the glyph fifteen pixels off centre.
async function checkRoutes(p,n){
 const routes=await p.locator('.s2-fltsrc:visible').evaluateAll(buttons=>buttons.map(b=>{
  const range=document.createRange();range.selectNodeContents(b);
  const text=range.getBoundingClientRect(),rect=b.getBoundingClientRect();
  return [b.textContent,(rect.left+rect.right-text.left-text.right)/2,
   (rect.top+rect.bottom-text.top-text.bottom)/2,b.getAttribute('aria-pressed'),rect.height,rect.width];
 }));
 assert.equal(routes.length,n);
 for(const [name,x,y,state,h,w] of routes){
  assert.ok(Math.abs(x)<=1.25&&Math.abs(y)<=1.5&&h>=24&&w>=24,JSON.stringify({name,x,y,h,w}));
  assert.ok(['false','true'].includes(state));
 }
}
async function desktop(browser){
 const p=await openStudio(browser,1366,768,false);
 const project=()=>p.evaluate(()=>JSON.stringify(VigilioDAW.getProject().serumStates));
 assert.ok(!await p.isVisible('#vdDeskEditor'),'Arrangement has its own fold control');
 await p.click('#vdFirstSteps');
 await p.click('.vd-start-list button:nth-child(5)');
 await p.click('.vd-first-steps article button');
 assert.equal(await p.evaluate(()=>document.activeElement.id),'vdViewMixBtn');
 await p.click('#vdEssentialToggle');
 assert.equal(await p.getAttribute('#vdEssentialToggle','aria-pressed'),'true');
 assert.ok(await p.isVisible('#vdEditModesDdBtn'));
 await p.click('#vdEssentialToggle');
 await p.click('#vdQuickView');await p.click('[data-mode=sound]');
 await settle(p);await checkRoutes(p,10);
 const baseline=await project();
 await p.selectOption('#vdOscLens','simple');
 for(const [width,height] of [[1366,768],[1280,720],[1024,768]]){
  await p.setViewportSize({width,height});await settle(p);
  await checkRoutes(p,5);
  assert.equal(await p.locator('#s3s_oscGrid .dial:visible').count(),8);
  assert.equal(await p.locator('#s3s_modArea .dial:visible').count(),5);
  const bad=await p.locator('.synth[data-easy] .dial:visible').evaluateAll(dials=>dials.filter(d=>{
   const a=d.getBoundingClientRect(),b=d.parentElement.getBoundingClientRect();
   return a.width<32||a.left<b.left-1||a.right>b.right+1;
  }).map(d=>d.parentElement.dataset.knob));
  assert.deepEqual(bad,[]);
 }
 await p.selectOption('[data-pick=osc]','C');
 await p.selectOption('[data-pick=filter]','2');
 assert.ok(await p.isVisible('[data-osc-slot=C] [data-knob=Cpos] .dial'));
 assert.ok(await p.isVisible('[data-module=F2on] .dial'));
 await p.selectOption('#vdOscLens','');
 await checkRoutes(p,10);
 assert.equal(await project(),baseline,'Switching views edited the synth');
 await p.setViewportSize({width:1366,height:768});await settle(p);
 const width=p.locator('[data-osc-slot=A] .s2-unigear');
 await width.click();
 assert.equal(await width.getAttribute('aria-expanded'),'true');
 await p.keyboard.press('Escape');
 const route=p.locator('[data-knob=F1cut] .vd-route-open').first();
 await route.click();
 const pop=p.locator('.vd-route-list:popover-open');
 const amount=()=>pop.locator('.s2-modpill').first().textContent();
 const before=await amount();
 await pop.locator('[data-mup]').first().click();
 assert.notEqual(await amount(),before);
 await pop.locator('[data-mdn]').first().click();
 assert.equal(await amount(),before);
 await p.keyboard.press('Escape');
 await p.selectOption('#vdOscLens','simple');
 await p.click('[data-knob=Alevel] .kval:visible');
 await p.fill('#vdDlgInputMain','47');
 await p.keyboard.press('Enter');await settle(p);
 assert.equal(await p.getAttribute('[data-knob=Alevel] .dial:visible','aria-valuenow'),'47');
 await p.close();
}
async function touch(browser){
 const p=await openStudio(browser,390,844,true);
 await p.tap('#vdTabDevSerum');
 assert.equal(await p.inputValue('#vdOscLens'),'simple');
 for(const [width,height] of [[320,568],[844,390],[390,844]]){
  await p.setViewportSize({width,height});await settle(p);
  for(const step of ['osc','env','filter']){
   await p.tap('[data-step='+step+']');await settle(p);
   assert.ok(await p.locator('#vdSynthSteps .vd-action-label').evaluateAll(labels=>labels.every(el=>
    el.scrollWidth<=el.clientWidth+1&&el.clientHeight<=21)));
   assert.ok(await p.locator('.synth[data-easy]').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  }
  await checkRoutes(p,5);
 }
 const dial=p.locator('[data-knob=F1cut] .dial:visible').first();
 await dial.scrollIntoViewIfNeeded();
 const bounds=await dial.boundingBox();assert.ok(bounds.width>=40);
 const cdp=await p.context().newCDPSession(p);
 const send=(type,dy)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:dy==null?[]:
  [{x:bounds.x+bounds.width/2,y:bounds.y+bounds.height/2+dy,id:1}]});
 const read=async()=>Number(await dial.getAttribute('aria-valuenow'));
 const before=await read();
 await send('touchStart',0);await send('touchMove',-28);await send('touchCancel');await settle(p);
 assert.equal(await p.locator('[data-turning]').count(),0);
 const changed=await read();assert.ok(changed>before);
 await send('touchStart',0);await send('touchMove',-16);await send('touchEnd');await settle(p);
 assert.ok(await read()>changed);
 await cdp.detach();
 await p.selectOption('#vdOscLens','');
 assert.ok(await p.isVisible('#s3s_synthTabs'));
 await p.close();
}
(async()=>{
 const browser=await chromium.launch();
 try{await desktop(browser);await touch(browser);assert.deepEqual(errors,[]);
  console.log('Studio controls · routing alignment, device layout, guide, touch cancel and patch integrity OK');
 }finally{await browser.close();}
})().catch(e=>{console.error(e,errors);process.exitCode=1;});
