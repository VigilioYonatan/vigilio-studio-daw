// Run one local project in a fresh browser, without changing or exporting the file.
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const file=process.argv[2],seconds=Number(process.env.VD_SECONDS||120);
 assert.ok(file&&fs.statSync(file).isFile(),'Pass a local .vdawpack as argument');
 assert.ok(Number.isFinite(seconds)&&seconds>=5);
 const browser=await chromium.launch({args:['--mute-audio','--enable-precise-memory-info','--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(browser,1480,880,false);
  p.on('console',m=>{if(m.text().startsWith('health '))console.log(m.text())});
  const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').replace('window.VigilioDAW={',
   'window.probe={get metrics(){return transportMetrics},currentPrints,stopPlayback,timedAcousticVoices,freezeJobs,barToSec,playbackState,liveMixerPasses,liveSerumClips,_vdLiveVoiceCtxMap,active:()=>activePlaybackProfile};window.VigilioDAW={');
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:src}));
  await p.reload();
  await p.waitForFunction(()=>window.probe&&window.__vdIdbRestored);
  await p.waitForTimeout(450);
  await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  await p.evaluate(()=>{const input=document.createElement('input');input.type='file';input.id='fixture';document.body.append(input)});
  await p.locator('#fixture').setInputFiles(file);
  const summary=await p.evaluate(async()=>{
   const result=await VigilioDAW.loadProjectPackage(document.querySelector('#fixture').files[0],{quiet:true,incompletePolicy:'abort'});
   if(!result.ok)throw Error(result.error);
   const proj=VigilioDAW.getProject();
   proj.loopStart=0;proj.loopEnd=proj.bars;proj.loopOn=true;
   return {tracks:proj.tracks.length,clips:proj.clips.length,frozen:proj.tracks.filter(t=>t.frozen).length,loop:probe.barToSec(proj.bars,proj)};
  });
  console.log(summary);
  await p.click('#vdResourceBtn');
  await p.selectOption('#vdPlaybackProfile',process.env.VD_PROFILE||'auto');
  await p.click('#vdAudioApply');
  await p.waitForFunction(()=>window.__vdCtx?.state==='running'&&!document.querySelector('#vdAudioApply').disabled);
  if(process.env.VD_SMART_FREEZE==='1'){
   await p.click('#vdAudioLoad summary');
   const start=Date.now();
   await p.waitForSelector('#vdSmartFreeze:enabled');
   console.log(await p.innerText('#vdBatchInfo'));
   await p.click('#vdSmartFreeze');
   await p.waitForFunction(()=>!probe.freezeJobs.size,null,{timeout:120000});
   const frozen=await p.evaluate(()=>VigilioDAW.getProject().tracks.filter(t=>t.frozen).length);
   assert.ok(frozen>=summary.frozen+2,'Batch not committed');
   const ready=await p.evaluate(()=>Array.from(probe.currentPrints(VigilioDAW.getProject()).values()).filter(e=>e.smart).length);
   assert.equal(ready,frozen-summary.frozen);
   console.log({prepared:ready,ms:Date.now()-start});
  }
  await p.click('#vdResourceBtn');
  const cdp=await p.context().newCDPSession(p);
  async function retained(){
   await cdp.send('HeapProfiler.collectGarbage');
   const {usedSize,backingStorageSize}=await cdp.send('Runtime.getHeapUsage');
   return [usedSize,backingStorageSize].map(v=>Number.isFinite(v)?Math.round(v/1048576):null);
  }
  const startHeap=await retained();
  await p.waitForTimeout(500);
  const report=await p.evaluate(async seconds=>{
   const ctx=window.__vdCtx,q=window.probe,initial=ctx.playbackStats?.underrunDuration;
   const counts=()=>({timed:q.timedAcousticVoices.size,mixers:q.liveMixerPasses.size,synth:q.liveSerumClips.size,voices:q._vdLiveVoiceCtxMap.get(ctx)?.size||0,sources:q.playbackState.activeSources.length});
   const first=performance.now();
   await VigilioDAW.startPlayback(0);
   const startup=Math.round(performance.now()-first);
   const start=performance.now(),at=ctx.currentTime;
   const {anL,anR}=__vdUtilApi.getChain(),buf=new Float32Array(anL.fftSize);
   let next=30,maxSlip=0,stereo=0,maxVoices=0,last;
   try{
    do{
     await new Promise(resolve=>setTimeout(resolve,250));
     if(!q.playbackState.playing||ctx.state!=='running')throw Error('Unexpected stop');
     const t=(performance.now()-start)/1000,deltaMs=Math.round((ctx.currentTime-at-t)*1000);
     maxSlip=Math.max(maxSlip,Math.abs(deltaMs));
     if([anL,anR].every(an=>{an.getFloatTimeDomainData(buf);return buf.some(v=>Math.abs(v)>.0001)}))stereo++;
     const active=counts();
     maxVoices=Math.max(active.voices,maxVoices);
     last={wall:+t.toFixed(2),audio:+(ctx.currentTime-at).toFixed(2),deltaMs,
      cuts:Number.isFinite(initial)?Math.round((ctx.playbackStats.underrunDuration-initial)*1000):null,
      heap:Math.round(performance.memory.usedJSHeapSize/1048576),...active};
     if(t>=next){console.log('health '+JSON.stringify(last));next+=30}
    }while(performance.now()-start<seconds*1000);
   }finally{q.stopPlayback()}
   await new Promise(resolve=>setTimeout(resolve,1400));
   return {metrics:q.metrics,profile:q.active(),sr:ctx.sampleRate,baseMs:ctx.baseLatency*1000,startup,maxSlip,stereo,maxVoices,last,after:counts()};
  },seconds);
  const endHeap=await retained();
  console.log(JSON.stringify({report,startHeap,endHeap}));
  assert.deepEqual(errors,[]);
  assert.ok(report.stereo>0);
  assert.equal(report.last.cuts,0);
  assert.ok(report.maxSlip<=Number(process.env.VD_MAX_CLOCK_DELTA_MS||250));
  assert.deepEqual(report.after,{timed:0,mixers:0,synth:0,voices:0,sources:0});
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
