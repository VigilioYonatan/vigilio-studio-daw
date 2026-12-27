// Synthetic signals only. No microphone, speakers, or user session required.
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required','--mute-audio']});
 try{
  const page=await openStudio(browser,1366,768,false);
  page.on('pageerror',e=>console.error(e.stack));
  const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
   'window.qa={get P(){return P},UI,MediaPool,playbackState,addTrack,toggleRecording,stopPlayback,studioInput,openStudioInput,undo,redo,barToSec};window.VigilioDAW={');
  await page.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  await page.reload();await page.waitForFunction(()=>window.__vdIdbRestored&&window.qa);
  await page.waitForTimeout(350);
  await page.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  const initial=await page.evaluate(()=>performance.getEntriesByType('resource').filter(r=>/vigilio-(guide|record|export)\.js/.test(r.name)).length);
  assert.equal(initial,0);
  console.log(await page.evaluate(async()=>{
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   const sr=48000;
   await Promise.all([VigilioRuntime.load('record'),VigilioRuntime.load('record')]);
   check(performance.getEntriesByType('resource').filter(r=>r.name.endsWith('vigilio-record.js')).length===1,'not deduplicated');
   const impulse=VigilioCapture.probe(sr),ret=new Float32Array(sr/2);
   for(const i of [0,impulse.gap])ret.set(impulse.signal,1200+i);
   check(VigilioCapture.measure(ret,sr)===25,'round trip');
   let reject=false;
   try{VigilioCapture.measure(ret.fill(0),sr)}catch{reject=true}
   check(reject,'silence accepted');
   const c=new AudioContext({sampleRate:sr});await c.resume();
   const m=c.createChannelMerger(4);
   for(let i=0;i<4;i++){const x=c.createConstantSource();x.offset.value=(i+1)/8;x.connect(m,0,i);x.start()}
   const cap=await VigilioCapture.connect(c,m);
   const first=Math.floor(c.currentTime*sr)+4801,end=first+9011;
   const takes=await new Promise((ok,fail)=>cap.start({first,end,map:[0,1,2,3],split:true,stereo:false},(data,e)=>e?fail(e):ok(data)));
   check(takes.length===4&&takes.every((t,i)=>t.every(ch=>ch.length===9011&&ch.every(x=>x===(i+1)/8))),'4 channels or gate timing');
   const missing=await new Promise(ok=>cap.start({map:[0,7],stereo:false},(data,e)=>ok(e?.message)));
   check(missing,'missing input fabricated');
   cap.close();await c.close();
   const test=async simd=>{
    const oc=new OfflineAudioContext(2,12000,sr);
    const before=VigilioDSP.module;
    if(!simd)VigilioDSP.module=()=>null;
    check(await VigilioVoices.prepare(oc),'worklet failed');
    VigilioDSP.module=before;
    document.getElementById('vdPolyWorklet').checked=true;
    const voices=[];
    for(let i=0;i<13;i++){
     const out=oc.createGain();out.connect(oc.destination);
     const voice=VigilioVoices.lease(oc,[[220,0,.01,-.02],[880,.14,.01,.01]],.05,.17,out);
     check(voice,'pool allocation');voices.push(voice);
    }
    voices[0].stop(.1);
    await VigilioVoices.flush(oc);
    const res=await oc.startRendering();
    let peak=0,where;
    for(let j=0;j<res.length;j++){
     const t=(j-2400)/sr;
     const v=j<2400||j>=8160?0:j<4800?13:12;
     for(let ch=0;ch<2;ch++){
      const expected=v*((ch?-.02:.01)*Math.sin(2*Math.PI*220*t)+.01*Math.sin(2*Math.PI*880*t)*Math.exp(-Math.log(1000)*t/.14));
      if(Math.abs(res.getChannelData(ch)[j]-expected)>peak){peak=Math.abs(res.getChannelData(ch)[j]-expected);where=[j,ch,res.getChannelData(ch)[j],expected]}
     }
    }
    voices.forEach(x=>x.disconnect());
    check(peak<2e-6,'DSP residual '+peak+' '+JSON.stringify([where,simd,Math.max(...res.getChannelData(0)),res.getChannelData(1)[2601],VigilioVoices.stats]));return peak;
   };
   check(VigilioDSP.simd(),'SIMD unavailable');
   const simd=await test(true),scalar=await test(false);
   check(VigilioVoices.stats.active===0,'voices leaked');
   const mix=new OfflineAudioContext(2,4096,sr);
   const create=sum=>{
    const source=mix.createConstantSource();source.offset.value=.375;source.connect(sum);source.start();
    return {os:[source],endTime:1,dispose(){source.disconnect()}};
   };
   const old=VigilioDSP.lease(mix,mix.destination,'a',create);
   old.os[0].stop(.004);old.dispose();
   const next=VigilioDSP.lease(mix,mix.destination,'b',create);
   old.os[0].stop(.012);
   const recycled=await mix.startRendering();
   check(recycled.getChannelData(0).every(x=>x===.375)&&VigilioDSP.usage.recycled>0,'stale pooled gain');
   next.dispose();
   const ctx=vdGetMasterCtx();await ctx.resume();
   check(await VigilioVoices.prepare(ctx),'live worklet');
   const dest=ctx.createGain();dest.gain.value=0;dest.connect(ctx.destination);
   const patch={...s3SerumApi.initialSynthState().patch,subOn:1,subWave:0,glide:0,release:12,
    lab:{studio:{modal:VigilioDesign.modal({on:true})}}};
   const begin=VigilioVoices.stats.started;
   const voice=s3SerumApi.voice(ctx,{transport:true,input:dest},patch,[],60,90,ctx.currentTime+.12,.08,60,false,new Set(),true);
   await VigilioVoices.flush(ctx);
   const live=VigilioVoices.stats.started-begin;
   check(live===2,'live sub/modal count '+live);
   await new Promise(r=>setTimeout(r,360));
   voice.dispose();dest.disconnect();
   check(!VigilioVoices.stats.active,'live voices leaked');
   check(VigilioVoices.stats.blocks>0,'missing worklet diagnostics');
   return {simd,scalar,live,channels:takes.length,frames:takes[0][0].length};
  }));
  await page.evaluate(async()=>{
   const a=qa;
   a.addTrack('audio');a.P.loopOn=false;a.P.tracks[a.UI.selTrack].arm=false;
   const c=vdGetMasterCtx();await c.resume();
   const dest=c.createMediaStreamDestination(),node=c.createConstantSource();
   node.offset.value=.25;node.connect(dest);node.start();
   window.testSignal={dest,node};
   navigator.mediaDevices.getUserMedia=async()=>dest.stream;
   await a.openStudioInput();
  });
  const panel=page.locator('#vdInputPanel');
  await panel.waitFor();
  await page.locator('#ioFormat').selectOption('2');
  await page.locator('#ioPunch').check();
  await page.locator('#ioTo').fill('1.5');
  await page.locator('#ioMode').selectOption('AUTO');
  await page.waitForFunction(()=>document.querySelectorAll('#ioLevels meter').length===2);
  for(const [mode,expected] of [['IN',true],['OFF',false],['AUTO',false]]){
   await page.locator('#ioMode').selectOption(mode);
   assert.equal(await page.evaluate(async()=>(await qa.studioInput()).monitoring),expected,'monitor '+mode);
  }
  await page.evaluate(async()=>{qa.P.tracks[qa.UI.selTrack].arm=true;(await qa.studioInput()).sync()});
  assert.equal(await page.evaluate(async()=>(await qa.studioInput()).monitoring),true,'AUTO armed');
  await page.locator('#ioFx').check();
  for(const active of [true,false]){
   await page.locator('#ioLowLatency').setChecked(active);
   assert.equal(await page.locator('#vdLowLatency').isChecked(),active);
   assert.equal(await page.locator('#vdPlaybackProfile').isDisabled(),active);
   assert.equal(await page.locator('#ioFx').isDisabled(),active);
   assert.equal(await page.locator('#ioFx').isChecked(),true);
   assert.equal(await page.evaluate(async()=>(await qa.studioInput()).monitoring),true);
  }
  await page.locator('#ioRecord').click();
  await page.waitForFunction(async()=>qa.playbackState.recording&&(await qa.studioInput()).monitoring,null,{timeout:5000});
  if(process.env.VD_SCREEN){
   await page.waitForTimeout(210);
   await page.screenshot({path:process.env.VD_SCREEN+'/monitor260.png'});
  }
  await page.waitForFunction(()=>!qa.playbackState.recording&&!qa.playbackState.mediaRec,null,{timeout:10000});
  console.log(await page.evaluate(()=>{
   qa.stopPlayback(false);
   const clips=qa.P.clips.filter(c=>c.assetId?.startsWith('aud_rec_'));
   const frames=clips.map(c=>qa.MediaPool.get(c.assetId).channels[0].length);
   if(clips.length!==2||clips[0].track===clips[1].track||clips.some(c=>Math.abs(c.len-.5)>.0001||c.start!==0)||frames.some(f=>Math.abs(f-qa.barToSec(.5)*vdGetMasterCtx().sampleRate)>1))
    throw Error('Punch clips '+JSON.stringify({clips,frames,msg:document.getElementById('ioStatus').textContent}));
   const values=clips.map(c=>qa.MediaPool.get(c.assetId).channels[0][200]);
   if(values.some(x=>Math.abs(x-.25)>1e-6))throw Error('wet return printed '+values);
   qa.undo();
   if(qa.P.clips.some(c=>c.assetId?.startsWith('aud_rec_')))throw Error('Incomplete group undo');
   qa.redo();return {frames,values};
  }));
  await page.locator('#ioDisconnect').click();
  assert.equal(await page.locator('#vdRecBtn[data-input-live]').count(),0);
  for(const width of [1366,390,320]){
   await page.setViewportSize({width,height:width>500?768:660});
   assert.ok(await panel.evaluate(d=>d.scrollWidth<=d.clientWidth+1),'dialog overflow '+width);
   if(process.env.VD_SCREEN)await page.screenshot({path:process.env.VD_SCREEN+'/input-'+width+'.png'});
  }
  await page.locator('#ioPunch').uncheck();
  await page.locator('#ioFormat').selectOption('stereo');
  await page.locator('#ioClose').click();
  // A browser without AudioWorklet must finalize MediaRecorder on transport stop.
  const prior=await page.evaluate(async()=>{
   const ctx=vdGetMasterCtx(),dest=ctx.createMediaStreamDestination();
   testSignal.node.connect(dest);
   navigator.mediaDevices.getUserMedia=async()=>dest.stream;
   Object.defineProperty(ctx,'audioWorklet',{value:null,configurable:true});
   const target=qa.P.tracks.find(t=>t.kind==='audio');
   const prior=qa.MediaPool.size;
   await qa.toggleRecording({mode:'microphone',trackId:target.id});
   if(qa.playbackState.mediaRec?.state!=='recording')throw Error('fallback recorder');
   delete ctx.audioWorklet;
   return prior;
  });
  await page.waitForTimeout(440);
  await page.evaluate(()=>qa.stopPlayback(false));
  await page.waitForFunction(()=>!qa.playbackState.mediaRec,null,{timeout:5000});
  assert.ok(await page.evaluate(prior=>!qa.playbackState.recording&&qa.MediaPool.size>prior,prior),'fallback commit');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
