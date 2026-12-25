// VD_SECONDS=3600 records checkpoints at 15, 30 and 60 minutes of a continuous run.
// Isolated project and audio context. No connection to the user's session.
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const shared=process.env.VD_SHARED==='1';
// VD_BUSES=1 adds shared and per-note inserts without changing the legacy load.
const buses=process.env.VD_BUSES==='1';
const ahead=process.env.VD_AHEAD==='1';
const length=Number(process.env.VD_SECONDS||12),n=Number(process.env.VD_TRACKS||128),live=process.env.VD_LIVE==='1';
(async()=>{
 assert.ok(Number.isInteger(length)&&length>=1&&length<=7200&&Number.isInteger(n)&&n>=1&&n<=256);
 const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(b,1366,768,false);
  const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
   'window.qa={liveSerumClips,profile:()=>activePlaybackProfile,syncCurrentTrackSerum,rehearsalBuffers,playbackState,playbackCacheUsage};window.VigilioDAW={');
  await p.route('http://127.0.0.1/',r=>r.fulfill({body:html,contentType:'text/html;charset=utf-8'}));
  await p.addInitScript(ahead=>{if(ahead)Object.defineProperty(navigator,"hardwareConcurrency",{value:4});window.AudioContext=class extends AudioContext{constructor(opts){super({...opts,sampleRate:48000})}};},ahead);
  await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.qa);
  await p.waitForTimeout(450);
  await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  p.on('console',m=>{if(m.text().startsWith('VD load'))console.log(m.text());});
  const checkpoints=await p.evaluate(async({n,length,live,ahead,shared,buses})=>{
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
   let voices3=0,parallelNotes=0;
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
    state.routes=[['LFO1','F1cut',20]];
   }
   document.querySelector('#vdRehearsalSize').value=n>160?'512':'256';
   document.querySelector('#vdCacheOnPlay').checked=false;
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
   const report=()=>{
    const now=performance.now(),usage=qa.playbackCacheUsage(ctx);
    const out={n,live,shared,buses,parallelNotes,proof,profile:qa.profile(),baseMs:Math.round(ctx.baseLatency*1000),rate:ctx.sampleRate,aheadReady:window.__vdPerfStats.aheadReady||0,mixerReuses:window.__vdPerfStats.mixerReuses||0,prepared:qa.rehearsalBuffers.size,hits:window.__vdPerfStats.rehearsalHits||0,prepareMs:Math.round(wall-start),elapsed:(now-wall)/1000,
     driftMs:Math.round(1000*(ctx.currentTime-clock)-(now-wall)),cutsMs:Number.isFinite(base)?Math.round(1000*(ctx.playbackStats.underrunDuration-base)):null,
     late:window.__vdPerfStats.lateAudioEvents||0,MiB:+(usage.bytes/1048576).toFixed(2),inBudget:usage.bytes<=usage.limit,playing:qa.playbackState.playing};
    console.log('VD load '+JSON.stringify(out));return out;
   };
   report();
   const checkpoints=[];
   try{
    // Sample mid-note. Reject silent output, skipped strips or lost unison.
    await new Promise(r=>setTimeout(r,850));
    proof=verifyLoad();
    if(!(proof.peak>0&&proof.active+proof.printed===n)||live&&proof.active!==n||proof.voices3<(shared?1:n))throw Error('Invalid audio load '+JSON.stringify(proof));
    for(const mark of [...new Set([15,60,300,900,1800,3600,length].filter(v=>v<=length))]){
     await new Promise(resolve=>setTimeout(resolve,Math.max(0,wall+mark*1000-performance.now())));
     const last=report();checkpoints.push(last);if(!last.playing||!last.inBudget)throw Error('Playback stopped or cache overflow');
    }
   }finally{d.stopPlayback();}
   return checkpoints;
  },{n,length,live,ahead,shared,buses});
  const result=checkpoints.at(-1);
  assert.equal(result.rate,48000);
  if(buses)assert.ok(result.parallelNotes>=n,'missing parallel audio graph');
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
    assert.ok(Math.abs(point.driftMs)<Math.max(150,2*point.baseMs,1.5*point.elapsed),'audio clock drift'+at);
   }
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e,errors);process.exitCode=1});
