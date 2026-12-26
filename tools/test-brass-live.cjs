// Exercise the actual transport and MIDI input, not just an offline voice.
const assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');

async function testWindLive(wood=false,strings=false){
 const browser=await chromium.launch();
 try{
  const page=await openStudio(browser,1440,900,false);
  await page.evaluate(async ({wood,strings})=>{
   const d=VigilioDAW;
   d.loadTemplate('empty_master');
   d.addVInstTrack(strings?'vorchestra':wood?'vwoodwinds':'vbrass',null,{starter:true});
   await s3SerumApi.ensureAudio();
   const t=d.getProject().tracks[0],samples=new Float32Array(2048);
   t.devices=[];t.sendA=t.sendB=0;
   window.brassPeak=()=>{
    __vdUtilApi.getChain().anL.getFloatTimeDomainData(samples);
    return samples.reduce((v,x)=>Math.max(v,Math.abs(x)),0);
   };
  },{wood,strings});
  await settle(page);
  const panel=page.locator('.vd-brass');
  for(let i=0;i<4;i++){
   const count=i===(strings?3:1)?6:5;
   await panel.locator('[data-br-tab="'+i+'"]').click();
   assert.equal(await panel.locator('.vd-knob:visible').count(),count);
   assert.equal(await panel.locator('[data-br-page="'+i+'"] [data-vip]').count(),count);
  }
  await panel.locator('[data-br-tab="0"]').click();
  const midi=(...data)=>page.evaluate(data=>__vdInjectMidiTest({data}),data);
  const stop=()=>page.evaluate(()=>VigilioDAW.stopPlayback(false));
  const check=async(sounds,label)=>{
   await page.waitForFunction(expected=>expected?brassPeak()>.005:brassPeak()<1e-5,sounds);
   await page.waitForTimeout(130);
   const peak=await page.evaluate(()=>brassPeak());
   assert.ok(sounds?peak>.005:peak<1e-5,label+' peak='+peak);
  };
  await midi(144,60,112);
  await check(true,'note on');
  const sustainUntil=await page.evaluate(()=>__vdCtx.currentTime+8.2);
  await page.waitForFunction(t=>__vdCtx.currentTime>=t,sustainUntil,{timeout:16000});
  await check(true,'held beyond eight seconds');
  for(const controller of [[176,2],[208],[176,11]]){
   await midi(...controller,0);await check(false,'expression closed');
   await midi(...controller,113);await check(true,'expression restored');
  }
  await panel.locator('[data-vip=release]').evaluate(el=>{
   el.value=12;el.dispatchEvent(new Event('input',{bubbles:true}));
  });
  await midi(128,60,0);await check(false,'shortest release');
  await midi(144,62,105);await check(true,'second note');
  await stop();await check(false,'stop');
  await midi(128,62,0);
  const pressure=value=>panel.locator('[data-vip=pressure]').evaluate((el,v)=>{
   el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));
  },value);
  for(const automated of [false,true]){
   await page.evaluate(async enabled=>{
    const d=VigilioDAW,p=d.getProject(),c=p.clips[0];
    c.len=4;c.notes=[{s:0,d:31,p:64,v:107},{s:32,d:16,p:67,v:91}];p.bpm=100;
    c.playMidiExpression=true;
    c.midiExpression=[{bar:enabled?0:2,status:176,data:[2,99]}];
    await d.startPlayback(0);
    window.nextNoteTime=__vdCtx.currentTime+5.1;
   },automated);
   await check(true,'transport start');
   await pressure(0);await check(automated,'CC2 overrides knob only when present');
   if(!automated){
    await page.waitForFunction(()=>__vdCtx.currentTime>=nextNoteTime,null,{timeout:8000});
    await check(true,'CC2 takes over on the second note');
   }
   await pressure(80);await check(true,'sustained note recovers');
   await stop();await check(false,'transport stop');
  }
  await page.locator('.vd-viewinst-btn[data-devfloat^=inst_]').click();
  await settle(page);
  if(strings)await panel.locator('.sx-pages button').last().click();
  assert.equal(await panel.locator('.vd-knob:visible').count(),21);
  if(strings)await panel.locator('[data-br-tab="0"]').click();
  if(!strings){
   await page.setViewportSize({width:1366,height:840});await settle(page);
   await panel.locator('[data-br-tab="3"]').click();
   assert.equal(await panel.locator('.vd-knob:visible').count(),5);
   assert.ok(await panel.evaluate(el=>el.querySelector('[data-vip=fallDepth]').getBoundingClientRect().bottom<=el.closest('.vd-pwin').getBoundingClientRect().bottom),'gestures cropped');
  }
  for(const width of [390,320]){
   await page.setViewportSize({width,height:720});await settle(page);
   assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'horizontal overflow '+width);
   assert.equal(await panel.locator('.vd-knob:visible').count(),5);
   assert.ok(await panel.evaluate(el=>el.querySelector('.vd-skb-keys').getBoundingClientRect().bottom<=el.closest('.vd-pwin').getBoundingClientRect().bottom+1),'keyboard cropped '+width);
   assert.ok(await panel.locator('[data-skbnote]').first().isVisible());
  }
  assert.deepEqual(errors,[]);
  console.log(strings?'V-Orchestral Strings':wood?'V-Woodwinds':'V-Brass','live, transport, MIDI and compact panel OK');
 }finally{await browser.close()}
}
module.exports=testWindLive;
if(require.main===module)testWindLive().catch(err=>{console.error(err);process.exitCode=1});
