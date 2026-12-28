// VD_BASELINE_HTML can point at v209 for a sample-for-sample export comparison.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const current=fs.readFileSync(__dirname+'/../index.html','utf8');
  let page;
  async function load(file,probe){
   if(page)await page.context().close();
   page=await openStudio(browser,1440,900,false);
   let html;
   await page.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
   await page.addInitScript(()=>{
    let seed=6789;
    Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
   });
   html=file.replace('window.VigilioDAW={','window.qa={playbackState,syncCurrentTrackSerum,'+probe+'};window.VigilioDAW={');
   await page.reload();
   await page.waitForFunction(()=>window.__vdIdbRestored&&window.qa&&window.VigilioDAW);
   await page.waitForTimeout(450);
   await page.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
   return page.evaluate(async()=>{
    const d=VigilioDAW,P=d.getProject(),tr=P.tracks.find(t=>t.kind==='serum');
    qa.syncCurrentTrackSerum();
    P.tracks=Array.from({length:4},(_,i)=>({...structuredClone(tr),id:'s'+i,scDepth:0,scSourceId:null,devices:[],vol:.08,sendA:0,sendB:0,arm:false}));
    for(const [field,v] of Object.entries({vol:.07,pan:.4,cutoff:.7,sendA:.01,sendB:.01})){
     P.tracks[0].automation[field]=[{bar:0,v},{bar:.5,v:v+.06}];
    }
    Object.assign(P.tracks[3],{eqLow:0,eqMid:0,eqHigh:0});
    P.clips=P.tracks.slice(0,3).map((t,i)=>({id:'c'+i,name:'note',track:i,kind:'midi',start:0,len:.5,
     notes:[{s:0,d:3,p:48+3*i,v:90},{s:4,d:2,p:55+i,v:100}]}));
    Object.assign(P,{loopOn:true,loopStart:0,loopEnd:.5,bpm:120,bars:2,tempoMap:[],musicalSeed:733});
    qa.playbackState.posBar=0;
    for(const t of P.tracks){
     const state=P.serumStates[t.id]=s3SerumApi.initialSynthState();
     Object.assign(state.patch,{Alevel:55,Auni:3,Arand:0,engineSeed:123,F1on:1,Aroute:1,F1drive:12,F1cut:58,F1res:8});
     state.routes=[['LFO1','F1cut',20]];
    }
    let seed=9876;
    Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    const {chans}=await d.renderMasterAudioBuffer(32,48000,{range:'loop'});
    const samples=[];
    for(const ch of chans){
     if(!ch.every(Number.isFinite)||!ch.some(x=>Math.abs(x)>.00001))throw Error('invalid signal');
     samples.push(Array.from(ch));
    }
    return samples;
   });
  }
  const baseline=process.env.VD_BASELINE_HTML?await load(fs.readFileSync(process.env.VD_BASELINE_HTML,'utf8'),''):null;
  const actual=await load(current,'connectStripEq,readWavBlocks,prepareRehearsal,rehearsalBuffers,clearRehearsal,liveMixerPasses,loopMixerKey,playbackCacheUsage,setupCosts,renderMixer,stopArrangementTrackSources,scheduleTrackLiveReentry,vdLibrarySyncPlayback,_stretchCache,TransportEventQueue,pumpTransportEvents,resumeDiskJob,clearArrangementPassJobs,recordGraphicCost,newTransportMetrics,get metrics(){return transportMetrics},get gen(){return _playGen}');
  if(baseline){
   assert.equal(actual.length,baseline.length);
   for(const [ch,data] of actual.entries()){
    assert.equal(data.length,baseline[ch].length);
    const peak=data.reduce((m,x,i)=>Math.max(m,Math.abs(x-baseline[ch][i])),0);
    console.log('Peak PCM difference',ch,peak,20*Math.log10(peak),'dBFS');
    assert.ok(peak<1e-5,'export differs');
   }
  }
  const differences=await page.evaluate(async()=>{
   const peaks=[];
   for(const sr of [44100,48000,96000]){
    // Two paths in one render: reference EQ and live deferred EQ. At
    // 40 ms insert the neutral bank, then apply the same nonzero gains.
    const ctx=new OfflineAudioContext(2,Math.ceil(sr*.14),sr);
    const signal=ctx.createBuffer(1,ctx.length,sr);
    const a=signal.getChannelData(0);
    for(let i=0;i<a.length;i++)a[i]=Math.sin(i*.11)*.25+Math.cos(i*.9)*.3+Math.sin(i*.017)*.1;
    const input=ctx.createBufferSource(),merger=ctx.createChannelMerger(2);
    input.buffer=signal;
    const paths=[false,true].map((defer,i)=>{
     const dest=ctx.createGain();dest.connect(merger,0,i);
     return qa.connectStripEq(ctx,input,dest,{},defer,[]);
    });
    if(!paths[0].eqM||paths[1].eqM||!paths[1].activateEq)throw Error('wrong EQ state');
    merger.connect(ctx.destination);
    input.start();
    const paused=ctx.suspend(.04),render=ctx.startRendering();
    await paused;
    paths[1].activateEq();
    for(const path of paths){
     path.eqL.gain.setValueAtTime(-3,.075);
     path.eqM.gain.setValueAtTime(5,.08);
     path.eqH.gain.setValueAtTime(-1,.085);
    }
    await ctx.resume();
    const audio=await render,L=audio.getChannelData(0),R=audio.getChannelData(1);
    const peak=L.reduce((m,x,i)=>Math.max(m,Math.abs(x-R[i])),0);
    if(!L.some(x=>Math.abs(x)>.01)||!(peak<1e-5))throw Error('channel EQ difference '+sr+' '+peak);
    peaks.push(peak);
   }
   return peaks;
  });
  console.log('Flat and activated EQ peak differences',differences);
  const result=await page.evaluate(async()=>{
   const d=VigilioDAW,P=d.getProject(),ctx=vdGetMasterCtx();
   const key=qa.loopMixerKey(P);
   if(!key)throw Error('expected reusable mixer');
   P.tracks[1].soloSafe=true;
   if(key===qa.loopMixerKey(P))throw Error('stale solo state');
   P.tracks[1].soloSafe=false;
   const patch=P.serumStates.s1.patch;
   const latencyKey=qa.loopMixerKey(P);
   const aligned=patch.phaseAlign;
   patch.phaseAlign=aligned?0:1;
   if(qa.loopMixerKey(P)===latencyKey)throw Error('synth latency not reflected in mixer');
   patch.phaseAlign=aligned;
   P.tracks[0].automation['dev:test:q']=[{bar:0,v:.5}];
   if(qa.loopMixerKey(P))throw Error('unsafe automation reuse');
   delete P.tracks[0].automation['dev:test:q'];
   // Cancel automatic preparation without falling back to an unexpected live start.
   document.querySelector('#vdCacheOnPlay').checked=true;
   const play=d.startPlayback(0);
   document.querySelector('#vdRehearsal').click();
   await play;
   if(qa.playbackState.playing||qa.playbackState.preparing||qa.rehearsalBuffers.size)throw Error('cancel preparation');
   await qa.prepareRehearsal(()=>{});
   const read=()=>P.clips.map(c=>qa.rehearsalBuffers.get(c)?.buffer);
   const before=read();
   if(!before.every(Boolean))throw Error('failed to prepare');
   // Undo restores equivalent clip data using a new object.
   P.clips[2]=structuredClone(P.clips[2]);
   P.clips[1].notes[0].p++;
   document.querySelector('#vdCacheOnPlay').checked=true;
   await d.startPlayback(0);
   const after=read(),usage=qa.playbackCacheUsage(ctx);
   if(!after.every(Boolean)||after[0]!==before[0]||after[1]===before[1]||after[2]!==before[2])throw Error('cache refresh');
   if(usage.bytes>usage.limit)throw Error('memory budget');
   // Simulate cache pressure using byte counts, without allocating hundreds of MiB.
   qa._stretchCache.set('probe',[{byteLength:usage.limit+1}]);
   if(qa.playbackCacheUsage(ctx,true).bytes>usage.limit||qa._stretchCache.has('probe')||read()[0]!==after[0])throw Error('cache eviction');
   const strips=qa.playbackState.activeTrackNodes;
   const state=qa.playbackState;
   const queue=new qa.TransportEventQueue(),clock={currentTime:1};
   state.minLookahead=state.stableArrangementBudget=.24;
   queue.push({time:.9,awaitingAudioTime:true,events:[].values()});
   qa.pumpTransportEvents(clock,queue,qa.gen);
   if(state.stableArrangementBudget<.33)throw Error('did not adapt to a late event');
   clock.currentTime=5;
   qa.pumpTransportEvents(clock,queue,qa.gen);
   if(state.stableArrangementBudget>=.33)throw Error('did not relax');
   state.lastPressureAt=state.lastRelaxAt=-Infinity;
   const metrics=qa.newTransportMetrics();
   for(let i=0;i<30;i++)qa.recordGraphicCost(metrics,22,i*100);
   if(metrics.interval!==96)throw Error('graphic pressure');
   for(let i=0;i<70;i++)qa.recordGraphicCost(metrics,1,4000+i*150);
   if(metrics.interval!==32)throw Error('graphic recovery');
   const pass={pending:queue,nextWhen:20},received=[];
   const wakes=qa.metrics.wakes;
   function job(i){
    return {events:{next(block){if(block!==true)throw Error("lost disk block");received.push(i);return {done:true}},return(){received.push(-i)}}};
   }
   for(let i=1;i<=8;i++)qa.resumeDiskJob(clock,pass,job(i),{at:5.1,ready:Promise.resolve(true)},qa.gen);
   await Promise.resolve();await Promise.resolve();
   if(qa.metrics.wakes-wakes!==1||received.join()!=='1,2,3,4,5,6,7,8')throw Error('concurrent disk events');
   qa.resumeDiskJob(clock,pass,job(9),{at:5.1,ready:Promise.resolve(true)},qa.gen);
   qa.resumeDiskJob(clock,pass,job(10),{at:5.1,ready:Promise.reject(Error('retired read'))},qa.gen);
   qa.clearArrangementPassJobs(pass);
   await Promise.resolve();await Promise.resolve();
   if(received.slice(8).join()!=='-9,-10'||pass.reading.size||queue.length||!state.playing)throw Error('retired disk events');
   state.lastNearAt=-Infinity;
   const budget=state.stableArrangementBudget;
   queue.push({time:5.02,awaitingAudioTime:true,events:[].values()});
   qa.pumpTransportEvents(clock,queue,qa.gen);
   if(state.stableArrangementBudget<=budget||!qa.metrics.near)throw Error('near deadline');
   state.lastPressureAt=state.lastRelaxAt=-Infinity;
   if(!strips[3].parked)throw Error('inactive leaf connected');
   const inN=strips[3].inN;
   if(strips[3].parked||inN!==strips[3].inN)throw Error('wake');
   const end=performance.now()+6500;
   while(__vdPerfStats.mixerReuses<3&&performance.now()<end)await new Promise(done=>setTimeout(done,20));
   if(qa.liveMixerPasses.size!==1||qa.playbackState.activeTrackNodes!==strips)throw Error('duplicate mixer');
   const reuses=__vdPerfStats.mixerReuses;
   // The transport prepares the next pass while the current one is still playing.
   // Restoring a muted track must reach both, even with a shared strip.
   const passes=state.arrangementActivePasses;
   const [current,next]=passes;
   if(current.nextWhen<ctx.currentTime+.05||next.when<=ctx.currentTime)throw Error('missed overlap');
   // Other tracks can fill the lookahead window during this check. Observe the
   // exact prepared buffer and timestamp, not the global hit counter.
   const starts=[],proto=AudioBufferSourceNode.prototype,start=proto.start;
   const hits=__vdPerfStats.rehearsalHits;
   try{
    proto.start=function(...args){
     const result=start.apply(this,args);
     if(this.context===ctx&&this.buffer===after[0])starts.push(args[0]);
     return result;
    };
    qa.stopArrangementTrackSources(0);
    if(!qa.scheduleTrackLiveReentry(0))throw Error('no reentry');
    await new Promise(done=>setTimeout(done,370));
   }finally{proto.start=start;}
   const reentry={starts,expected:next.when,globalHits:__vdPerfStats.rehearsalHits-hits};
   if(starts.length!==1||Math.abs(starts[0]-next.when)>1/ctx.sampleRate)
    throw Error('unmute skipped, doubled or mistimed the next loop '+JSON.stringify(reentry));
   const prior=state.arrangementActivePasses[0];
   const oldEpoch=strips[0]._muteEpoch;
   qa.stopArrangementTrackSources(0);
   if(!qa.scheduleTrackLiveReentry(0)||strips[0]._muteEpoch!==oldEpoch+2||prior.pending.length)throw Error('expired reentry');
   const until=performance.now()+2200;
   while(__vdPerfStats.mixerReuses===reuses&&performance.now()<until)await new Promise(done=>setTimeout(done,20));
   const clip={...structuredClone(P.clips[2]),id:'new',track:3,notes:[{s:0,p:71,d:8,v:99}]};
   P.clips.push(clip);
   const calls=[];
   const api=s3SerumApi,voice=api.voice;
   try{
    api.voice=(...args)=>{if(args[4]===71)calls.push(args[6]);return voice(...args);};
    await qa.vdLibrarySyncPlayback({clips:[clip]});
    await qa.vdLibrarySyncPlayback({clips:[clip]});
    await new Promise(done=>setTimeout(done,390));
   }finally{api.voice=voice;}
   if(calls.length!==2)throw Error('live insert missed a pass or doubled notes '+JSON.stringify(calls));
   if(strips[3].eqL||typeof strips[3].activateEq!=='function')throw Error('flat EQ eagerly allocated');
   qa.renderMixer();
   const band=document.querySelector('[data-mxeql="3"]');
   band.value=3;
   band.dispatchEvent(new Event('input'));
   const settleBand=async target=>{
    const until=performance.now()+900;
    while(Math.abs(strips[3].eqL?.gain.value-target)>1e-5&&performance.now()<until)await new Promise(r=>setTimeout(r,15));
    if(!(Math.abs(strips[3].eqL?.gain.value-target)<=1e-5))throw Error('EQ ramp failed '+target);
   };
   await settleBand(3);
   if(strips[3].eqM||strips[3].eqH||!strips[3].activateEq)throw Error('Unused EQ bands were allocated');
   band.value=0;
   band.dispatchEvent(new Event('input'));
   await settleBand(0);
   const original=qa.playbackState.activeTrackNodes;
   document.getElementById('vdMixMeterModeBtn').click();
   if(!qa.playbackState.playing||original!==qa.playbackState.activeTrackNodes)throw Error('Meter tap restarted transport');
   d.stopPlayback();qa.clearRehearsal();
   await new Promise(done=>setTimeout(done,480));
   if(qa.liveMixerPasses.size)throw Error('mixer retained after Stop');
   document.querySelector('#vdCacheOnPlay').checked=false;
   await d.startPlayback(0);
   await new Promise(done=>setTimeout(done,600));
   d.stopPlayback();
   return {reuses,reentry,setup:qa.setupCosts.size};
  });
  assert.ok(result.reuses>=3&&result.setup>=3,JSON.stringify(result));
  await page.locator('#vdResourceBtn').click({timeout:4000});
  await page.locator('#vdSetupCosts summary').click({timeout:4000});
  await page.waitForSelector('#vdSetupRows dd',{timeout:4000});
  console.log('Loop reuse, stop, wake, refresh and scheduling meter OK',result);
  await page.evaluate(async()=>{
   for(const [bits,float] of [[16,false],[24,false],[32,false],[32,true]]){
    const bytes=bits/8,frames=2199999,size=frames*2*bytes;
    const h=new ArrayBuffer(44),v=new DataView(h);
    for(const [pos,text] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])for(let i=0;i<text.length;i++)v.setUint8(pos+i,text.charCodeAt(i));
    for(const [pos,val] of [[4,size+36],[16,16],[24,44100],[28,44100*2*bytes],[40,size]])v.setUint32(pos,val,true);
    for(const [pos,val] of [[20,float?3:1],[22,2],[32,2*bytes],[34,bits]])v.setUint16(pos,val,true);
    const a=new Uint8Array(size);
    if(float){const floats=new Float32Array(a.buffer);for(let i=0;i<floats.length;i++)floats[i]=(i%31-15)/16;}
    else for(let i=0;i<size;i++)a[i]=i*97+(i>>>14);
    // Exercise metadata with an odd-sized, padded chunk before PCM.
    const metadata=bits===24?new Uint8Array([74,85,78,75,1,0,0,0,42,0]):new Uint8Array();
    v.setUint32(4,size+36+metadata.length,true);
    const file=new Blob([h.slice(0,36),metadata,h.slice(36),a]),ctx=vdGetMasterCtx();
    const ref=await new OfflineAudioContext(1,1,44100).decodeAudioData(await file.arrayBuffer());
    const decoded=await qa.readWavBlocks(ctx,file);
    if(decoded?.length!==frames||decoded.sampleRate!==44100)throw Error('WAV header');
    for(let i=0;i<2;i++){
     const raw=ref.getChannelData(i);
     if(!decoded.getChannelData(i).every((x,j)=>x===raw[j]))throw Error('WAV PCM mismatch '+bits);
    }
   }
  });
  if(process.env.VD_AHEAD==='1'){
   await page.evaluate(async()=>{
    Object.defineProperty(navigator,'hardwareConcurrency',{value:8,configurable:true});
    const d=VigilioDAW,P=d.getProject();
    d.stopPlayback();qa.clearRehearsal();
    Object.assign(P,{loopOn:false,bars:12,bpm:120,tempoMap:[]});
    const now={...P.clips[0],id:'near',start:0,len:1,notes:[{s:0,d:4,p:56,v:75}]};
    const later={...now,id:'future',start:5,notes:Array.from({length:16},(_,i)=>({s:0,d:3,p:48+i,v:50}))};
    P.clips=[now,later];
    const before=__vdPerfStats.aheadReady||0;
    document.getElementById('vdCacheOnPlay').checked=false;
    document.getElementById('vdDenseCache').checked=true;
    try{
     await d.startPlayback(0);
     if(!qa.rehearsalBuffers.has(now)||qa.rehearsalBuffers.has(later))throw Error('initial window');
     const until=performance.now()+6000;
     while(!qa.rehearsalBuffers.has(later)&&performance.now()<until)await new Promise(resolve=>setTimeout(resolve,75));
     if(!qa.rehearsalBuffers.has(later)||__vdPerfStats.aheadReady!==before+1)throw Error('no predictive preparation');
    }finally{d.stopPlayback();qa.clearRehearsal()}
   });
   console.log('Predictive window and deferred clip OK');
  }
  assert.deepEqual(errors,[]);
  console.log('16/24/32-bit PCM and float WAV blocks match full decode');
 }finally{await browser.close()}
})().catch(error=>{console.error(error,errors);process.exitCode=1;});
