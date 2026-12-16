const assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch();
 try{
 const page=await openStudio(browser,1500,960,false);
 await page.evaluate(()=>{
  const app=VigilioDAW;
  app.loadTemplate('empty_master');
  document.getElementById('vdAddSerumBtn').click();
  const p=app.getProject(),i=0;
  app.selectTrack(i);
  app.openFloatingPlugin(i,'inst_'+p.tracks[i].id,{layout:{width:1380,height:840,userResized:true}});
 });
 await settle(page);
 const mouse=page.mouse;
 const knob=page.locator('#vdSerumHost [data-knob="Apos"] .dial:visible').first();
 const r=await knob.boundingBox();
 await mouse.move(r.x+8,r.y+8);await mouse.down();await mouse.move(r.x+8,r.y+38,{steps:5});await mouse.up();await settle(page);
 const trigger=page.locator('.synthtop .vd-param-trigger:visible').first();
 const panel=page.locator('#vdParameterChangesPanel'),head=panel.locator('.vd-param-head');
 await trigger.click();await settle(page);
 const box=()=>panel.boundingBox();
 const drag=async(dx,dy)=>{
  const h=await head.boundingBox(),x=h.x+50,y=h.y+15;
  await mouse.move(x,y);await mouse.down();await mouse.move(x+dx,y+dy,{steps:5});await mouse.up();await settle(page);
 };
 const origin=await box();
 await drag(-330,140);
 const moved=await box();
 assert.equal(moved.x,origin.x-330);
 assert.equal(moved.y,origin.y+140);
 await head.focus();await page.keyboard.press('ArrowLeft');
 assert.equal((await box()).x,moved.x-12);
 await head.dblclick();await settle(page);
 assert.deepEqual(await box(),origin);
 await drag(-130,88);
 const manual=await box();
 await panel.locator('.vd-param-locate').first().click();await settle(page);
 assert.equal(await box(),null);
 await trigger.click();await settle(page);
 assert.deepEqual(await box(),manual);
 await panel.locator('.vd-param-restore').first().click();await settle(page);
 assert.equal(await trigger.count(),0);
 assert.equal(await page.evaluate(()=>s3SerumApi.patch.Apos),67);
 await page.close();

 // Test the shared panel from a different device, with real touch events.
 {
 const page=await openStudio(browser,1080,810,true);
 await page.evaluate(()=>{
  const app=VigilioDAW;
  app.loadTemplate('dnb');
  const p=app.getProject(),i=p.tracks.findIndex(t=>p.serumStates[t.id]?.patch.Apos===72);
  app.selectTrack(i);
  const d=p.tracks[i].devices.find(d=>d.type==='eq8');
  d.params.bands[1].g=4;
  app.openFloatingPlugin(i,d.id,{layout:{width:960,height:610,userResized:true}});
 });
 await settle(page);
 const trigger=page.locator('.vd-pwin-hdr .vd-param-trigger:visible').first();
 await trigger.tap();await settle(page);
 const panel=page.locator('#vdParameterChangesPanel'),head=panel.locator('.vd-param-head');
 const cdp=await page.context().newCDPSession(page);
 const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y}]});
 const h=await head.boundingBox();
 await touch('touchStart',h.x+40,h.y+16);
 await touch('touchMove',h.x-90,h.y+132);
 await touch('touchEnd');await settle(page);
 const placed=await head.boundingBox();
 assert.ok(Math.abs(placed.x-h.x+130)<1&&Math.abs(placed.y-h.y-116)<1);
 await page.setViewportSize({width:400,height:360});await settle(page);
 const rect=await panel.boundingBox();
 assert.ok(rect.x>=7&&rect.y>=7&&rect.x+rect.width<=393&&rect.y+rect.height<=353,JSON.stringify(rect));
 await page.keyboard.press('Escape');await settle(page);
 assert.equal(await panel.isVisible(),false);
 }
 console.log('Parameter changes: synth drag, keyboard, reset, locate, restore, touch EQ, resize, Escape');
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e,errors);process.exitCode=1});
