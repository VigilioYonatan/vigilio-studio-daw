// Exercise the default output clock without changing system volume or opening an input.
// This is an endpoint smoke test, not a measurement of the analog path.
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({ignoreDefaultArgs:['--mute-audio'],args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await openStudio(browser,1280,800,false);
  const seconds=Number(process.env.VD_SECONDS||5);
  assert.ok(Number.isFinite(seconds)&&seconds>=5);
  if(process.env.VD_PROFILE){
   await page.click('#vdResourceBtn');
   await page.selectOption('#vdPlaybackProfile',process.env.VD_PROFILE);
   await page.click('#vdAudioApply');
   await page.waitForFunction(()=>window.__vdCtx?.state==='running'&&!document.querySelector('#vdAudioApply').disabled);
   await page.click('#vdResourceBtn');
  }
  const result=await page.evaluate(async seconds=>{
   const endpoints=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audiooutput');
   if(!endpoints.length)throw Error('No default output exposed');
   const ctx=vdGetMasterCtx();
   await ctx.resume();
   const silence=ctx.createConstantSource();
   silence.offset.value=0;
   silence.connect(ctx.destination);
   silence.start();
   try{
    await new Promise(done=>setTimeout(done,600));
    const start=ctx.getOutputTimestamp(),base=ctx.playbackStats?.underrunDuration;
    const wall=performance.now();
    await new Promise(done=>setTimeout(done,seconds*1000));
    const end=ctx.getOutputTimestamp();
    return {baseMs:ctx.baseLatency*1000,rate:ctx.sampleRate,channels:ctx.destination.channelCount,outputLatencyMs:1000*ctx.outputLatency,
     elapsedMs:performance.now()-wall,outputMs:1000*(end.contextTime-start.contextTime),
     cutsMs:Number.isFinite(base)?1000*(ctx.playbackStats.underrunDuration-base):null};
   }finally{silence.stop();silence.disconnect();await ctx.close()}
  },seconds);
  console.log(result);
  assert.ok(result.channels>=2&&Math.abs(result.elapsedMs-result.outputMs)<250);
  assert.equal(result.cutsMs,0);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
