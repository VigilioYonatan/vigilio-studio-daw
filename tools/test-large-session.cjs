// Compare before/after on the same Chromium host. Measure the hot paths
// separately from rendering. Avoid timing assertions on shared runners.
// VD_LARGE=1 runs prepared playback. VD_SECONDS=60 exercises loop turnover.
// VD_DENSE=1 tests automatic preparation with distinct synth tunings.
// VD_ACTIVE=16 keeps 112 other tracks outside the loop. VD_LIVE_SYNTH=1
// disables preparation. Set VD_MAX_CUT_MS on a dedicated audio test host.
const {chromium,openStudio}=require('./studio-test-page.cjs');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:['--mute-audio','--enable-precise-memory-info','--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(browser,1440,900,false);
  // Optional Chromium process CPU totals. Exclude fixture setup, compilation and warmup.
  if(process.env.VD_CPU==='1'){
   const session=await browser.newBrowserCDPSession();
   await p.exposeFunction('vdTestCpu',async()=>{
    const {processInfo}=await session.send('SystemInfo.getProcessInfo');
    return processInfo.map(({id,type,cpuTime})=>({id,type,cpuTime}));
   });
  }
  p.on('console',m=>{if(m.text().startsWith('VD_CHECKPOINT '))console.log(m.text())});
  const html=fs.readFileSync(process.env.VD_BENCH_HTML||__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
   'window.measureDAW={makeDefaultDevice,get P(){return P},mixers:()=>typeof liveMixerPasses==="undefined"?[]:[...liveMixerPasses],prepareRehearsal,rehearsalBuffers,playbackState,clearRehearsal,trackYOffsets,getIndexedProjectClipsByTrack,drawMiniMap,drawArr,renderMasterAudioBuffer,profiles:typeof visibleTrackProfiles==="function"?visibleTrackProfiles:null,_getCachedTrackMidiProfile,collectRequiredAudioJobsForWindow};window.VigilioDAW={');
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  await p.reload();
  await p.waitForFunction(()=>window.__vdIdbRestored&&window.measureDAW);
  await p.waitForTimeout(400);
  const stats=await p.evaluate(async ({processOverride,live,seconds,active,raw,automatic,profile,flat,dense,monitorMix,controlSeconds,independent,inserts,backend})=>{
   const a=measureDAW,P=a.P;
   const check=(v,m)=>{if(!v)throw Error(m);};
   if(dense)check(!raw&&active>=16,'VD_DENSE needs at least 16 active tracks with preparation enabled');
   const track=P.tracks.find(t=>t.kind==='serum');
   // An armed strip must stay ready for input. These layers only play the arrangement.
   P.tracks=Array.from({length:128},(_,i)=>({...structuredClone(track),id:'large'+i,name:'Layer '+i,busId:null,devices:[],arm:false,solo:false,mute:false,vol:.01}));
   P.clips=Array.from({length:8192},(_,i)=>({id:'clip'+i,track:i%128,name:'Test',kind:'midi',start:i>>7,len:1,
    notes:Array.from({length:12},(_,j)=>({p:48+j,s:j+0.1,d:.25,v:65}))}));
   P.bars=64;P.loopStart=0;P.loopEnd=.125;
   const {ys}=a.trackYOffsets(),b={y0:0,y1:ys[19].y+4};
   const profiles=()=>a.profiles?a.profiles(ys,b):new Map(ys.slice(0,20).map((_,i)=>[i,a._getCachedTrackMidiProfile(i)]));
   const measure=(fn,runs=10)=>{
    fn();fn();
    const times=[];
    for(let i=0;i<7;i++){
     const start=performance.now();
     for(let j=0;j<runs;j++)fn();
     times.push((performance.now()-start)/runs);
    }
    return +times.sort((a,b)=>a-b)[3].toFixed(3);
   };
   const ctx=new OfflineAudioContext(2,48000,48000);
   a.drawMiniMap(true);
   const stats={overviewMs:measure(()=>a.drawMiniMap()),profilesMs:measure(profiles),indexMs:measure(()=>a.getIndexedProjectClipsByTrack(P)),
    preloadMs:measure(()=>a.collectRequiredAudioJobsForWindow(ctx,P,61,62),4),
    drawMs:measure(()=>a.drawArr({force:true}),2)};
   check(profiles().size===20,'visible lanes');
   P.clips[0].notes[5].p=100;
   stats.middleEdit=profiles().get(0).hiP>=100;
   const replacement={...P.clips[0],name:'new clip'};
   P.clips[0]=replacement;
   stats.clipReplaced=a.getIndexedProjectClipsByTrack(P).get(0)[0]===replacement;
   if(!processOverride){
    check(stats.middleEdit&&stats.clipReplaced,'stale cached data');
    const lane=a.getIndexedProjectClipsByTrack(P).get(0);
    lane[1].start=.001;
    const index=a.getIndexedProjectClipsByTrack(P);
    check(index.get(0)[1]===lane[1],'overlapping events');
    replacement.start=.002;
    check(a.getIndexedProjectClipsByTrack(P).get(0)[0]===lane[1],'sub-grid reorder');
    lane[1].start=1;replacement.start=0;
    const begin=performance.now();
    const {chans}=await a.renderMasterAudioBuffer(32,48000,{range:'loop'});
    stats.renderMs=Math.round(performance.now()-begin);
    check(chans.length===2&&chans.every(ch=>ch.every(Number.isFinite)&&ch.some(y=>Math.abs(y)>.00001)),'silent or invalid render');
   }
   if(live){
    const app=VigilioDAW;
    P.voiceEngine=backend;
    stats.backend=backend;stats.independent=independent;stats.inserts=inserts;
    const beforeVoices=window.VigilioVoices?.stats.tonal||0;
    P.clips=P.clips.slice(0,128);P.bpm=120;P.bars=12;P.tempoMap=[];
    P.loopOn=true;P.loopStart=0;P.loopEnd=2;a.playbackState.posBar=0;
    for(const [i,tr] of P.tracks.entries()){
     if(flat)Object.assign(tr,{eqLow:0,eqMid:0,eqHigh:0});
     const state=s3SerumApi.initialSynthState();
     Object.assign(state.patch,{Alevel:55,Auni:3,Arand:0,F1on:1,Aroute:1,F1drive:12,F1cut:58,F1res:8,lfoRate:7,lfoDepth:95,matrixDetail:1});
     if(dense)state.patch.Afine=i%41-20;
     if(independent){
      state.patch.Afine=(i*17)%81-40;
      state.patch.Aphase=(i*43)%360;
      state.patch.engineSeed=1000+i;
     }
     if(inserts){
      tr.devices=(Array.isArray(inserts)?inserts:['eq8','comp','sat']).map(type=>measureDAW.makeDefaultDevice(type));
      const eq=tr.devices.find(d=>d.type==='eq8');if(eq)eq.params.bands[2].g=1.5;
     }
     state.routes=[['LFO1','F1cut',20],['LFO1','Alevel',18]];
     P.serumStates[tr.id]=state;
     Object.assign(P.clips[i],{start:i<active?0:4+i%3*2,len:2,notes:[{s:0,d:30,p:42+i%24,v:95}]});
    }
    if(profile){
     const mode=document.querySelector('#vdPlaybackProfile');mode.value=profile;
     check(mode.value===profile,'unknown audio profile');
     mode.dispatchEvent(new Event('change'));
    }
    const ctx=vdGetMasterCtx(),size=document.querySelector('#vdRehearsalSize');
    if(size&&!automatic)size.value='256';
    const protection=document.querySelector('#vdAutoBacking');
    if(protection)protection.checked=automatic;
    const before=window.__vdPerfStats.rehearsalHits||0;
    if(controlSeconds){
     // Same context and buffer size, no project audio. Check clock drift and
     // underruns in the host before attributing either to the mixer.
     await ctx.resume();
     const zero=ctx.createConstantSource();
     zero.offset.value=0;zero.connect(ctx.destination);zero.start();
     try{
      await new Promise(done=>setTimeout(done,400));
      const start=performance.now(),audio=ctx.currentTime,base=ctx.playbackStats?.underrunDuration;
      await new Promise(done=>setTimeout(done,1000*controlSeconds));
      stats.control={wallMs:Math.round(performance.now()-start),audioMs:Math.round((ctx.currentTime-audio)*1000),
       underrunMs:Number.isFinite(base)?Math.round(1000*(ctx.playbackStats.underrunDuration-base)):null};
     }finally{zero.stop();zero.disconnect()}
    }
    const cutsBefore=ctx.playbackStats?.underrunDuration;
    stats.sampleRate=ctx.sampleRate;
    stats.bufferMs=1000*ctx.baseLatency;
    const t=performance.now();
    if(monitorMix){
     const el=k=>document.querySelector('#vdMixListen'+k);
     const wait=ms=>new Promise(done=>setTimeout(done,ms));
     el('Open').click();
     check(el('').open,'dialog');
     el('Range').value='loop';el('Tail').value='2';
     el('Build').click();
     while(el('Range').disabled&&performance.now()-t<180000)await wait(100);
     check(!el('Play').disabled,el('Info').textContent);
     stats.prepareMs=Math.round(performance.now()-t);
     stats.monitor=el('Info').textContent;
     stats.active=active;
     el('Repeat').click();el('Play').click();await wait(400);
     check(el('Play').textContent==='Pausar','not running');
     const an=__vdUtilApi.ensureChain(ctx).anL,pcm=new Float32Array(an.fftSize);
     const wall=performance.now(),initial=ctx.currentTime,base=ctx.playbackStats?.underrunDuration;
     let peak=0;
     stats.startupCutsMs=Math.round((base-cutsBefore)*1000);
     while(performance.now()-wall<seconds*1000){
      await wait(100);an.getFloatTimeDomainData(pcm);
      for(const x of pcm)peak=Math.max(peak,Math.abs(x));
     }
     stats.peak=peak;stats.wallMs=Math.round(performance.now()-wall);stats.audioMs=Math.round((ctx.currentTime-initial)*1000);
     stats.clockDeltaMs=stats.wallMs-stats.audioMs;stats.underrunMs=Math.round((ctx.playbackStats?.underrunDuration-base)*1000);
     check(peak>0&&Number.isFinite(peak)&&el('Play').textContent==='Pausar','silent monitor');
     el('Play').click();el('Seek').value=1;el('Seek').dispatchEvent(new Event('input'));
     check(el('Time').textContent.startsWith('0:01'),'seek');
     el('Play').click();await wait(150);el('Close').click();await wait(100);
     check(!el('').open&&el('Play').disabled&&!a.playbackState.playing,'monitor cleanup');
     return stats;
    }
    if(dense){
     document.querySelector('#vdDenseCache').checked=true;
     await app.startPlayback(0);
    }else if(automatic)await app.startPlayback(0);
    else if(!raw)await a.prepareRehearsal(()=>{});
    stats.prepared=a.rehearsalBuffers.size;
    stats.prepareMs=Math.round(performance.now()-t);
    stats.pcmMiB=+[...a.rehearsalBuffers.values()].reduce((sum,e)=>sum+e.buffer.length*8/1048576,0).toFixed(2);
    check(stats.pcmMiB<=256,'cache budget');
    if(!dense&&!automatic)await app.startPlayback(0);
    await new Promise(done=>setTimeout(done,400));
    const cpuBefore=await window.vdTestCpu?.();
    const old=ctx.playbackStats?.underrunDuration,wall=performance.now(),at=ctx.currentTime;
    stats.startupCutsMs=Number.isFinite(old)?Math.round((old-cutsBefore)*1000):null;
    stats.active=active;
    stats.renderContexts=window.__vdPerfStats.stemContexts||0;
    stats.stemPairs=window.__vdPerfStats.stemPairs||0;
    stats.groupRetries=window.__vdPerfStats.stemRetries||0;
    stats.deferredSat=stats.deferredSpectra=0;
    for(const strip of a.playbackState.activeTrackNodes){
     for(const handle of strip?.devMap?.values()||[]){
      if(handle.type==='sat'&&handle.satSource)stats.deferredSat++;
      if(handle.type==='eq8')for(const key of ['an','preAn'])if(Object.getOwnPropertyDescriptor(handle,key)?.get)stats.deferredSpectra++;
     }
    }
    stats.deferredEQ=a.playbackState.activeTrackNodes.filter(s=>s.activateEq).length;
    if(!processOverride&&flat)check(stats.deferredEQ===128,'inactive EQ bank created');
    stats.maxLoopSlipMs=0;
    stats.maxFinishedSources=0;
    let expected=null,lastPass=null;
    stats.maxMixers=0;
    stats.maxParked=0;
    const until=performance.now()+seconds*1000;
    stats.heapMiB=[];stats.checkpoints=[];
    let nextSample=wall,checkpoint=0;
    const marks=[900,1800,3600].filter(t=>t<=seconds);
    const sampleCheckpoint=()=>{
     if(checkpoint>=marks.length||performance.now()-wall<marks[checkpoint]*1000)return;
     const elapsed=performance.now()-wall;
     const point={seconds:marks[checkpoint++],elapsed,
      clockDeltaMs:elapsed-1000*(ctx.currentTime-at),
      cutsMs:Number.isFinite(old)?1000*(ctx.playbackStats.underrunDuration-old):null,
      heapMiB:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null,
      active:VigilioVoices.stats.active,banks:VigilioVoices.stats.banks,reused:VigilioVoices.stats.reused};
     stats.checkpoints.push(point);
     console.log('VD_CHECKPOINT '+JSON.stringify(point));
    };
    do{
     await new Promise(done=>setTimeout(done,Math.max(10,Math.min(200,until-performance.now()))));
     if(performance.now()>=nextSample&&performance.memory){
      stats.heapMiB.push(Math.round(performance.memory.usedJSHeapSize/1048576));
      nextSample+=10000;
     }
     sampleCheckpoint();
     const mixers=a.mixers();
     const passes=a.playbackState.arrangementActivePasses;
     const pass=passes?.at(-1);
     if(pass&&pass!==lastPass){
      if(expected!==null)stats.maxLoopSlipMs=Math.max(stats.maxLoopSlipMs,Math.round(Math.abs(pass.when-expected)*1000));
      expected=pass.nextWhen;lastPass=pass;
      for(const strip of pass.trackStripNodes)stats.maxFinishedSources=Math.max(stats.maxFinishedSources,
       strip?._trackSources?.filter(s=>s._ended).length||0);
     }
     stats.maxMixers=Math.max(stats.maxMixers,mixers.length);
     stats.maxParked=Math.max(stats.maxParked,...mixers.map(m=>m.strips.filter(s=>s?.parked).length));
     check(a.playbackState.playing,'stopped before the end of the measurement');
    }while(performance.now()<until);
    sampleCheckpoint();
    stats.reused=window.__vdPerfStats.mixerReuses||0;
    stats.late=window.__vdPerfStats.lateAudioEvents||0;
    stats.wallMs=Math.round(performance.now()-wall);
    stats.audioMs=Math.round((ctx.currentTime-at)*1000);
    stats.clockDeltaMs=stats.wallMs-stats.audioMs;
    stats.tonal=(window.VigilioVoices?.stats.tonal||0)-beforeVoices;
    stats.nativeFallback=window.VigilioVoices?.stats.legacy||0;
    stats.underrunMs=Number.isFinite(old)?Math.round((ctx.playbackStats.underrunDuration-old)*1000):null;
    const started=stats.reused+Number(ctx.currentTime>=lastPass?.when);
    if(cpuBefore){
     const after=await window.vdTestCpu();
     const deltas=cpuBefore.map(a=>{
      const b=after.find(x=>x.id===a.id&&x.type===a.type);
      return b&&Number.isFinite(b.cpuTime-a.cpuTime)?b.cpuTime-a.cpuTime:null;
     });
     const valid=after.length===cpuBefore.length&&deltas.every(x=>x!==null&&x>=0);
     stats.browserCoreEquivalents=valid?+(1000*deltas.reduce((a,b)=>a+b,0)/stats.wallMs).toFixed(3):null;
    }
    stats.hits=(window.__vdPerfStats.rehearsalHits||0)-before;
    if(inserts&&active<128&&!processOverride){
     const strip=a.playbackState.activeTrackNodes[active];
     check(strip.parked&&strip.devMap.size===0,'idle inserts built');
     const port=strip.inN;
     check(!strip.parked&&port===strip.inN&&P.tracks[active].devices.every(d=>strip.devMap.has(d.id)),'incomplete wake');
     stats.wakeDevices=strip.devMap.size;
    }
    app.stopPlayback();a.clearRehearsal();
    if((backend==='accelerated'||backend==='zdf')&&raw&&!processOverride)check(stats.tonal>0,'accelerated path never reached');
    if(!processOverride){
     check(automatic?stats.prepared>=active-2&&stats.hits>=stats.prepared:raw?stats.hits===0:stats.prepared===active&&stats.hits>=active,'cache mismatch '+JSON.stringify(stats));
     check(stats.maxMixers===1,'unexpected mixer overlap '+JSON.stringify(stats));
     check(stats.maxParked===128-active,'idle strip count '+JSON.stringify(stats));
     if(!raw){
      check(stats.maxFinishedSources<=2,'finished sources grew across loops');
      // The last pass may still be scheduling at the measurement boundary.
      check(stats.hits>=stats.prepared*started&&stats.hits<=stats.prepared*(stats.reused+1),'unexpected number of scheduled clips '+JSON.stringify(stats));
     }
     if(stats.audioMs>4500)check(stats.reused>0,'loop mixer not reused');
    }
   }
   return stats;
  },{processOverride:!!process.env.VD_BENCH_HTML,live:process.env.VD_LARGE==='1',
   monitorMix:process.env.VD_MONITOR_MIX==='1',backend:process.env.VD_ENGINE||'auto',independent:process.env.VD_UNIQUE==='1',inserts:process.env.VD_CHAIN?process.env.VD_CHAIN.split(','):process.env.VD_INSERTS==='1',
   controlSeconds:Math.max(0,Number(process.env.VD_CONTROL_SECONDS)||0),
   seconds:Math.max(1,Number(process.env.VD_SECONDS)||2.5),active:Math.min(128,Math.max(1,Number(process.env.VD_ACTIVE)||128)),
   flat:process.env.VD_FLAT_EQ==='1',profile:process.env.VD_PROFILE||'',dense:process.env.VD_DENSE==='1',automatic:process.env.VD_AUTO_BACKING==='1',raw:process.env.VD_LIVE_SYNTH==='1'});
  console.log(stats);
  if(process.env.VD_SECONDS>=900&&process.env.VD_LARGE==='1'){
   const requested=Number(process.env.VD_SECONDS);
   if(stats.wallMs+1<requested*1000||stats.checkpoints.length!==[900,1800,3600].filter(t=>t<=requested).length)
    throw Error('Incomplete soak run');
   // A running transport can advance much slower than wall time. Long runs
   // have explicit default gates, even on hosts without playbackStats.
   const clockLimit=Number(process.env.VD_MAX_CLOCK_DELTA_MS??Math.max(200,requested*.5));
   const cutLimit=Number(process.env.VD_MAX_CUT_MS??0);
   if(stats.checkpoints.some(p=>!(Math.abs(p.clockDeltaMs)<=clockLimit)))throw Error('Soak audio clock target not met');
   if(!Number.isFinite(stats.startupCutsMs)||stats.checkpoints.some(p=>p.cutsMs==null||!(p.cutsMs+stats.startupCutsMs<=cutLimit)))
    throw Error('Soak underrun target unavailable or exceeded');
  }
  if(process.env.VD_MAX_CLOCK_DELTA_MS!==undefined){
   if(!(Math.abs(stats.clockDeltaMs)<=Number(process.env.VD_MAX_CLOCK_DELTA_MS)))throw Error('Audio clock target not met');
  }
  if(process.env.VD_MAX_CUT_MS!==undefined){
   if(stats.underrunMs==null||!Number.isFinite(stats.startupCutsMs)||!(stats.startupCutsMs+stats.underrunMs<=Number(process.env.VD_MAX_CUT_MS)))throw Error('Audio underrun target not met');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
