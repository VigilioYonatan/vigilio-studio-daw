// VD_SECONDS=3600 records checkpoints at 15, 30 and 60 minutes of a continuous run.
// Isolated project and audio context. No connection to the user's session.
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const shared=process.env.VD_SHARED==='1';
// VD_BUSES=1 adds shared and per-note inserts without changing the legacy load.
const buses=process.env.VD_BUSES==='1';
const design=process.env.VD_DESIGN==='1';
const ahead=process.env.VD_AHEAD==='1';
const profile=process.env.VD_PROFILE||'auto';
assert.ok(['auto','live','balanced','studio','heavy'].includes(profile),'invalid VD_PROFILE');
const length=Number(process.env.VD_SECONDS||12),n=Number(process.env.VD_TRACKS||128),live=process.env.VD_LIVE==='1';
function clockInRange(point){
 return Math.abs(point.driftMs)<Math.max(150,2*point.baseMs,1.5*point.elapsed);
}
(async()=>{
 assert.ok(Number.isInteger(length)&&length>=1&&length<=7200&&Number.isInteger(n)&&n>=1&&n<=256);
 const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  // Control run in a blank page with one looping PCM buffer. Keep the same
  // clock criterion as Studio. Never subtract this drift from a studio run.
  if(process.env.VD_CONTROL==='1'){
   assert.notEqual(profile,'auto','select a profile for the control');
   const page=await b.newPage();
   const report=await page.evaluate(async({length,profile})=>{
    const ctx=new AudioContext({sampleRate:48000,latencyHint:({live:'interactive',balanced:.02,studio:.04,heavy:.08})[profile]});
    try{
     const src=ctx.createBufferSource();
     src.buffer=ctx.createBuffer(2,48000,48000);
     src.buffer.getChannelData(0)[0]=1e-7;
     src.loop=true;src.connect(ctx.destination);src.start();
     await ctx.resume();
     const t=performance.now(),clock=ctx.currentTime,base=ctx.playbackStats?.underrunDuration;
     await new Promise(resolve=>setTimeout(resolve,length*1000));
     const elapsed=(performance.now()-t)/1000;
     return {elapsed,baseMs:Math.round(ctx.baseLatency*1000),rate:ctx.sampleRate,
      driftMs:Math.round((ctx.currentTime-clock-elapsed)*1000),
      cutsMs:Number.isFinite(base)?Math.round((ctx.playbackStats.underrunDuration-base)*1000):null};
    }finally{await ctx.close()}
   },{length,profile});
   console.log('VD control',report);
   assert.equal(report.rate,48000);
   if(process.env.VD_STRICT==='1'){
    assert.equal(report.cutsMs,0,'underrun or missing telemetry in blank page');
    assert.ok(clockInRange(report),'audio clock drift in blank page');
   }
   return;
  }
  const p=await openStudio(b,1366,768,false);
  const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
   'window.qa={PREFS,liveSerumClips,profile:()=>activePlaybackProfile,syncCurrentTrackSerum,rehearsalBuffers,playbackState,playbackCacheUsage};window.VigilioDAW={');
  await p.route('http://127.0.0.1/',r=>r.fulfill({body:html,contentType:'text/html;charset=utf-8'}));
  await p.addInitScript(ahead=>{if(ahead)Object.defineProperty(navigator,"hardwareConcurrency",{value:4});window.AudioContext=class extends AudioContext{constructor(opts){super({...opts,sampleRate:48000})}};},ahead);
  await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.qa);
  await p.waitForTimeout(450);
  await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  p.on('console',m=>{if(m.text().startsWith('VD load'))console.log(m.text());});
  const checkpoints=await p.evaluate(async({n,length,live,ahead,shared,buses,design,profile})=>{
   qa.PREFS.playbackProfile=profile;
   const d=VigilioDAW,P=d.getProject(),tr=P.tracks.find(t=>t.kind==='serum');
   qa.syncCurrentTrackSerum();
   P.tracks=Array.from({length:n},(_,i)=>({...structuredClone(tr),id:'load'+i,scDepth:0,scSourceId:null,devices:[],vol:.003,sendA:0,sendB:0,arm:false,mute:false,solo:false,automation:{}}));
   P.clips=P.tracks.map((t,i)=>({id:'clip'+i,name:'Load',track:i,kind:'midi',start:0,len:2,notes:[{s:0,d:31,p:60,v:90}]}));
   Object.assign(P,{loopOn:true,loopStart:0,loopEnd:2,bpm:120,bars:2,tempoMap:[],musicalSeed:733});
   if(ahead){
    if(live||length>15||length<3||n<16||n>32)throw Error('Use 16–32 prepared tracks for 3–15 seconds.');
    P.loopOn=false;P.bars=10;
    P.clips.push({...structuredClone(P.clips[0]),id:'future',start:5});
   }
   let voices3=0,parallelNotes=0,modalUsers=0,modalGraphs=0;
   const lease=VigilioDSP.lease;
   VigilioDSP.lease=(ctx,input,key,create)=>{
    if(!key.startsWith('modal:'))return lease(ctx,input,key,create);
    modalUsers++;
    return lease(ctx,input,key,sum=>{modalGraphs++;return create(sum)});
   };
   const voice=s3SerumApi.voice;
   s3SerumApi.voice=function(...args){
    const v=voice.apply(this,args);
    if(v?.banks?.some(b=>b.o==='A'&&b.bank.length===3))voices3++;
    if(args[1]?.parallel?.lanes?.length===2)parallelNotes++;
    return v;
   };
   for(const [i,t] of P.tracks.entries()){
    const state=P.serumStates[t.id]=s3SerumApi.initialSynthState();
    Object.assign(state.patch,{Aon:1,Alevel:55,Auni:3,Arand:0,engineSeed:123,F1on:1,Aroute:1,F1drive:12,F1cut:58,F1res:8});
    // Otherwise identical voices are legitimately pooled, masking the DSP load.
    if(!shared)Object.assign(state.patch,{F1cut:38+i%40,Adet:10+Math.floor(i/40)});
    if(buses){
     state.patch.phaseAlign=1;
     state.patch.lab={bus:VigilioEngine.buses({main:{A:70},lanes:[
      {chain:['EQ'],send:{A:15},params:{eqMidGain:2}},
      {chain:['DISTORTION'],send:{A:15},poly:true,params:{dist:35}}
     ]})};
    }
    if(design){
     Object.assign(state.patch,{Amode:6,AratioHD:4,Aamount:70,outputClean:1});
     state.patch.lab=VigilioSynthLab.clean({...state.patch.lab,studio:{precision:true,
      A:{stereo:{on:true},warp:{on:true,stages:[{type:2,amount:45}]}},modal:{on:true,count:5},unison:{on:true,voices:3}}});
     state.patch.modPatch=s3SerumApi.readModPatch({on:true,mix:55,slots:[
      {type:'drive',a:'IN',b:'IN',value:40},{type:'loop',a:'1',b:'IN',value:60}]});
    }
    state.routes=[['LFO1','F1cut',20]];
   }
   document.querySelector('#vdRehearsalSize').value=n>160?'512':'256';
   document.querySelector('#vdCacheOnPlay').checked=false;
   if(live&&document.querySelector('#vdAutoBacking'))document.querySelector('#vdAutoBacking').checked=false;
   document.querySelector('#vdDenseCache').checked=!live;
   const ctx=vdGetMasterCtx(),start=performance.now();
   await d.startPlayback(0);
   const wall=performance.now(),clock=ctx.currentTime,base=ctx.playbackStats?.underrunDuration;
   let proof=null;
   function verifyLoad(){
    const active=new Set(),now=ctx.currentTime;
    for(const c of qa.liveSerumClips){
     if(c.ctx!==ctx||c.forceStop)continue;
     for(const v of c.voices)if(v.t<=now&&now<v.endTime){
      active.add(c.trackId);
     }
    }
    const printed=qa.playbackState.activeTrackNodes.filter(s=>s?._trackSources?.some(src=>src.buffer&&!src._ended)).length;
    const meter=window.__vdUtilApi.getChain().anL,buf=new Float32Array(meter.fftSize);
    meter.getFloatTimeDomainData(buf);
    const peak=buf.reduce((p,x)=>Math.max(p,Math.abs(x)),0);
    return {active:active.size,voices3,printed,peak:+peak.toFixed(6)};
   }
   // Observe the context clock at regular intervals without polling the mixer.
   // Delay in calling the callback does not change the wall-clock reference.
   let minDriftMs=0,maxDriftMs=0;
   function drift(){
    const d=Math.round(1000*(ctx.currentTime-clock)-(performance.now()-wall));
    minDriftMs=Math.min(d,minDriftMs);maxDriftMs=Math.max(d,maxDriftMs);
    return d;
   }
   const timer=setInterval(drift,500);
   const report=()=>{
    const now=performance.now(),usage=qa.playbackCacheUsage(ctx);
    const out={n,live,shared,buses,design,parallelNotes,modalUsers,modalGraphs,proof,profile:qa.profile(),baseMs:Math.round(ctx.baseLatency*1000),rate:ctx.sampleRate,aheadReady:window.__vdPerfStats.aheadReady||0,mixerReuses:window.__vdPerfStats.mixerReuses||0,prepared:qa.rehearsalBuffers.size,hits:window.__vdPerfStats.rehearsalHits||0,prepareMs:Math.round(wall-start),elapsed:(now-wall)/1000,
     driftMs:drift(),minDriftMs,maxDriftMs,cutsMs:Number.isFinite(base)?Math.round(1000*(ctx.playbackStats.underrunDuration-base)):null,
     late:window.__vdPerfStats.lateAudioEvents||0,MiB:+(usage.bytes/1048576).toFixed(2),inBudget:usage.bytes<=usage.limit,playing:qa.playbackState.playing};
    console.log('VD load '+JSON.stringify(out));return out;
   };
   report();
   const checkpoints=[];
   try{
    // Sample mid-note. Reject silent output, skipped strips or lost unison.
    await new Promise(r=>setTimeout(r,850));
    function samplePlayback(){
     proof={...verifyLoad(),sampleAt:+(ctx.currentTime-clock).toFixed(3)};
     if(!(proof.peak>0&&proof.active+proof.printed===n)||live&&proof.active!==n||proof.voices3<(shared?1:n))throw Error('Invalid audio load '+JSON.stringify(proof));
    }
    samplePlayback();
    for(const mark of [...new Set([15,60,300,900,1800,3600,length].filter(v=>v<=length))]){
     // Recheck actual audio in the last complete four-second loop, away
     // from the note release. Ahead mode deliberately runs out of clips.
     if(!ahead&&mark>=8){
      const mid=Math.floor(mark/4)*4-2;
      await new Promise(resolve=>setTimeout(resolve,Math.max(0,wall+mid*1000-performance.now())));
      samplePlayback();
     }
     await new Promise(resolve=>setTimeout(resolve,Math.max(0,wall+mark*1000-performance.now())));
     const last=report();checkpoints.push(last);if(!last.playing||!last.inBudget)throw Error('Playback stopped or cache overflow');
    }
   }finally{clearInterval(timer);d.stopPlayback();}
   return checkpoints;
  },{n,length,live,ahead,shared,buses,design,profile});
  const result=checkpoints.at(-1);
  assert.equal(result.rate,48000);
  if(profile!=='auto')assert.equal(result.profile,profile);
  if(buses)assert.ok(result.parallelNotes>=n,'missing parallel audio graph');
  if(design&&live&&n>1)assert.ok(result.modalGraphs>0&&result.modalGraphs<result.modalUsers,'modal sharing inactive');
  if(!live&&n>=16)assert.ok(result.hits>=n&&result.prepared===n+Number(ahead));
  if(ahead){
   assert.equal(result.aheadReady,1);
   // The extra clip starts ten seconds in. A render alone is not a playback hit.
   if(length>=12)assert.equal(result.hits,n+1,'future clip fell back to live synthesis');
  }
  if(process.env.VD_STRICT==='1'){
   for(const point of checkpoints){
    const at=' at '+point.elapsed.toFixed(1)+' s';
    assert.equal(point.cutsMs,0,'audio underrun or missing telemetry'+at);
    assert.equal(point.late,0,'late event'+at);
    assert.ok(clockInRange(point),'audio clock drift'+at);
   }
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e,errors);process.exitCode=1});
