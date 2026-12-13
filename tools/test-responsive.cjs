// Run with node tools/test-responsive.cjs (Playwright + Chromium).
const assert=require('node:assert/strict');
const {chromium,errors,openStudio,settle}=require('./studio-test-page.cjs');
const tap=async(page,selector)=>{
 await page.locator(selector).tap();
 await settle(page);
};
const notes=page=>page.evaluate(()=>VigilioDAW.getProject().clips.find(c=>c.name==='Reese Drop').notes);

async function checkRoll(page,checkNote=true){
 await settle(page);
 const data=await page.evaluate(()=>{
  const rect=s=>document.querySelector(s).getBoundingClientRect();
  const roll=rect('#vdPrScroll'),vel=rect('.vd-pr-velrow'),ruler=rect('.vd-pr-rulerrow');
  const grid=rect('#vdRollCanvas'),keys=rect('#vdRollKeys');
  // Default Reese clip, chromatic keyboard from MIDI 96 down to 24.
  const first=VigilioDAW.getProject().clips.find(c=>c.name==='Reese Drop').notes[0];
  const y=grid.y+(96-first.p+.5)*grid.height/73;
  const x=keys.right+8;
  return {
   fits:document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight&&rect('#vdApp').bottom<=innerHeight+1,
   visible:roll.height>=122&&roll.width>=280&&vel.height>0&&vel.bottom<=innerHeight&&vel.top-ruler.bottom>=35,
   aligned:Math.abs(vel.top-Math.min(grid.bottom,roll.bottom-vel.height))<=2&&Math.abs(keys.width-rect('.vd-pr-lane-rail').width)<=1,
   note:y>ruler.bottom&&y<vel.top&&document.elementFromPoint(x,y)?.id==='vdRollCanvas',
   x,y,row:grid.height/73
  };
 });
 const label=JSON.stringify({size:page.viewportSize(),...data});
 assert.ok(data.fits&&data.visible&&data.aligned,label);
 if(checkNote)assert.ok(data.note,label);
 return data;
}

async function checkTouch(page){
 const {x,y,row}=await checkRoll(page),before=await notes(page);
 await tap(page,'#vdPrDrawBtn');
 await page.touchscreen.tap(x+75,y-row);
 await settle(page);
 assert.equal((await notes(page)).length,before.length+1,'Draw did not add a note');
 await tap(page,'#vdPrDrawBtn');
 await page.evaluate(()=>VigilioDAW.undo());
 await settle(page);
 assert.deepEqual(await notes(page),before);
 const top=()=>page.locator('#vdPrScroll').evaluate(el=>el.scrollTop);
 const start=await top(),cdp=await page.context().newCDPSession(page);
 for(let i=0;i<=6;i++){
  await cdp.send('Input.dispatchTouchEvent',{type:i===0?'touchStart':i===6?'touchEnd':'touchMove',
   touchPoints:i===6?[]:[{x:x+75,y:y+i*11,id:0}]});
  await page.waitForTimeout(30);
 }
 await cdp.detach();
 await settle(page);
 assert.ok(await top()<start,'Swipe should pan the grid in selection mode');
 assert.deepEqual(await notes(page),before,'Swipe changed the music');
}

async function checkTools(page){
 for(const [button,view] of [['Mix','#vdMixerWrap'],['Sess','#vdSessionWrap'],['Util','#s3uPanel'],['Arr','#vdArrSplit']]){
  await tap(page,'#vdView'+button+'Btn');
  const box=await page.locator(view).boundingBox();
  assert.ok(box&&box.height>90&&box.y+box.height<=page.viewportSize().height+1,view+' '+JSON.stringify(box));
 }
 if(page.viewportSize().width<=900){
  await tap(page,'#vdToggleSidebar');
  await tap(page,'#vdSideTabLib');
  await tap(page,'#vdCompactCloseBrowser');
  assert.equal(await page.locator('#vdSidebar').isVisible(),false);
 }
 await tap(page,'#vdTabDevRoll');
 await checkRoll(page);
 await tap(page,'#vdTabDevSerum');
 const host=await page.locator('#vdChainHost').boundingBox();
 const synth=await page.locator('#vdSerumHost .synthtop').boundingBox();
 assert.ok(synth.x>=host.x&&synth.x+synth.width<=host.x+host.width+1,'Synth must open inside the chain viewport');
 assert.ok(await page.locator('#vdSerumHost .s2-pmeta').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Preset controls overlap');
 await tap(page,'#vdFloatPluginBtn');
 const {width,height}=page.viewportSize();
 await page.setViewportSize({width:height,height:width});
 await settle(page);
 const win=await page.locator('.vd-pwin').boundingBox();
 assert.ok(win&&win.x>=0&&win.y>=0&&win.x+win.width<=height&&win.y+win.height<=width,'Plugin clipped after rotation '+JSON.stringify(win));
 await tap(page,'[data-pwin-close]');
 await tap(page,'#vdTabDevRoll');
 await checkRoll(page);
 await page.evaluate(()=>VigilioDAW.selectTrack(0));
 await tap(page,'#vdTabDevRoll');
 assert.ok(await page.locator('#vdDevRoll.is-drum-roll').isVisible());
 await checkRoll(page,false);
 await tap(page,'#vdTabDevDrum');
 assert.ok(await page.locator('#vdDrumPads').isVisible());
 await tap(page,'#vdDrumModeSteps');
 assert.ok(await page.locator('#vdDrumSteps .vd-step-cell').first().isVisible());
 await page.evaluate(()=>VigilioDAW.selectTrack(3));
 await tap(page,'#vdTabDevAudio');
 const wave=await page.locator('#vdAudioWaveCanvas').boundingBox();
 assert.ok(wave.height>=80&&wave.y+wave.height<=width,'Audio editor clipped '+JSON.stringify(wave));
}

(async()=>{
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  for(const [width,height] of [[390,844],[768,1024],[320,568],[1024,1366]]){
   const page=await openStudio(browser,width,height);
   await checkRoll(page);
   if(width===390||width===768){
    const h=await page.locator('#vdPrScroll').evaluate(el=>el.clientHeight);
    await tap(page,'#vdDockExpandBtn');
    assert.ok(await page.locator('#vdPrScroll').evaluate(el=>el.clientHeight)>h,'Expand should give the piano roll more room');
    await tap(page,'#vdDockExpandBtn');
    await checkTouch(page);
   }
   await page.setViewportSize({width:height,height:width});
   await checkRoll(page);
   await checkTools(page);
   await page.close();
   console.log('OK',width,height,'portrait / landscape');
  }
  const desktop=await openStudio(browser,1440,900,false);
  await checkRoll(desktop);
  assert.deepEqual(errors,[]);
  console.log('OK desktop, no page errors');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
