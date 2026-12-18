'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');

(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await openStudio(browser,1440,900,false);
  const source=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8');
  const html=source.replace('window.VigilioDAW={',`
   window.qa={captureAudioRender,makeDefaultDevice,connectDeviceChain,prepareProductionFx,addedRenderLatencyFrames,
    getTrackPathLatencyMs,moveSamplerHandle,samplerWindow,triggerVInstNote,makeDefaultVInstParams,
    inspectSignalPath,openSignalReport,openVigilioProduction,MediaPool,createMidiClipAt,toggleFreezeTrack,renderInstrumentClipInto,synthLatencyFrames,project:()=>P,production:()=>vigilioProduction};
   window.VigilioDAW={`);
  await page.route('http://127.0.0.1/',route=>route.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  await page.reload();
  await page.waitForFunction(()=>window.qa&&window.__vdIdbRestored&&window.s3SerumApi,null,{timeout:15000});
  const result=await page.evaluate(async()=>{
   const q=window.qa,phase=window.vdPhase,synth=window.s3SerumApi;
   await phase.ready;
   const check=(ok,why)=>{if(!ok)throw new Error(why);};
   const close=(a,b,tol,why)=>check(Math.abs(a-b)<=tol,why+' '+a+' vs '+b);
   const db=x=>20*Math.log10(Math.max(1e-12,x));
   const peak=data=>data.reduce((k,v,i)=>Math.abs(v)>Math.abs(data[k])?i:k,0);
   const toneDb=(a,sr,hz,level=1)=>{
    let re=0,im=0;
    for(let i=sr/2;i<sr;i++){
     const angle=2*Math.PI*hz*i/sr;
     re+=a[i]*Math.cos(angle);im+=a[i]*Math.sin(angle);
    }
    return db(Math.hypot(re,im)*4/(sr*level));
   };
   const device=(type,params={})=>{
    const d=q.makeDefaultDevice(type);d.on=true;Object.assign(d.params,params);return d;
   };
   const render=async(d,sr,offline,hz=0,level=.1)=>{
    const ctx=new OfflineAudioContext(2,sr,sr),src=ctx.createBufferSource();
    const track={id:'test',kind:'audio',vol:1,pan:0,devices:[d]};
    const project={...q.project(),tracks:[track]};
    await q.prepareProductionFx(ctx,project,offline);
    src.buffer=ctx.createBuffer(2,sr,sr);
    for(let j=0;j<2;j++){
     const data=src.buffer.getChannelData(j);
     if(hz)for(let i=0;i<sr;i++)data[i]=level*Math.sin(2*Math.PI*hz*i/sr);
     else data[1024]=.01;
    }
    q.connectDeviceChain(ctx,track,src,ctx.destination,{offline,project,registerLive:false,autoStopSec:1});
    src.start();
    const y=(await ctx.startRendering()).getChannelData(0);
    return hz?toneDb(y,sr,hz,level):peak(y)-1024;
   };
   const rates=[];
   for(const sr of [44100,48000,96000]){
    check(phase.measured(sr),'Missing calibration '+sr);
    for(const osLive of ['2x','4x']){
     const d=device('sat',{wet:50,osLive});
     const actual=await render(d,sr,true),frames=phase.frames(sr,osLive);
     close(actual,frames,1,'Sat impulse '+sr+' '+osLive);
     const track={id:'a',kind:'audio',busId:'b',devices:[d]};
     const bus={id:'b',kind:'bus',devices:[device('sat',{osLive})]};
     const project={tracks:[track,bus]};
     close(q.getTrackPathLatencyMs(track,project,sr)*sr/1000,2*frames,.001,'Bus PDC');
     close(q.addedRenderLatencyFrames(project,sr),2*frames,0,'WAV trim');
     delete d.params.phaseAlign;
     close(q.addedRenderLatencyFrames(project,sr),frames,0,'Original settings');
     bus.devices[0].on=false;
     close(q.addedRenderLatencyFrames(project,sr),0,0,'Bypass');
     rates.push({sr,osLive,frames});
    }
   }
   const sr=48000,tones=[];
   for(const hz of [30,375]){
    const d=device('sat',{wet:50});
    const live=await render(d,sr,false,hz),wav=await render(d,sr,true,hz);
    close(live,wav,.01,'Live vs export');close(wav,0,.6,'Parallel cancellation');
    tones.push({hz,live,wav});
   }
   const comp=device('comp');
   check(comp.params.model==='clean','New compressor');
   close(await render(comp,sr,true,1000,.01),0,.1,'Clean gain');
   const master=new OfflineAudioContext(2,sr,sr);
   await q.prepareProductionFx(master,{tracks:[],master:{devices:[comp]}},true);
   const core=window.__vdUtilApi.buildMasterCore(master);
   window.__vdUtilApi.applyChainParams(core,{devices:[comp]},false);
   check(core.masterDeviceNodes.get(comp.id)?.comp instanceof AudioWorkletNode,'Master-only Clean fell back to Classic');
   window.__vdUtilApi.applyChainParams(core,{devices:[]},false);
   check(core.masterDeviceNodes.size===0,'Master insert disposal');
   const eq=device('eq8');
   for(const hz of [20,40,1000,18000])close(await render(eq,sr,true,hz),0,.05,'Flat EQ '+hz);
   eq.params.autoGain=true;
   eq.params.bands.forEach(b=>b.on=false);
   const notches=[];
   for(const f of [900,920]){
    Object.assign(eq.params.bands[0],{on:true,t:'notch',g:0,q:3,f});
    notches.push(await render(eq,sr,true,110,.35));
   }
   close(notches[0],notches[1],.1,'Notch Auto-G');close(notches[0],0,1,'Notch boost');
   const init=synth.initialSynthState().patch;
   check(init.phaseAlign===1,'New synth phase alignment');
   const shoot=async(over,mix)=>{
    const c=new OfflineAudioContext(2,sr,sr);
    const p={...init,Aon:1,Amode:0,Awave:0,Apos:0,Auni:1,Arand:0,Aphase:0,Bon:0,Con:0,noiseOn:0,
     F2on:0,subOn:0,outputClean:1,oscQuality:1,attack:1,sustain:100,decay:70,release:20,
     Aroute:1,F1on:1,F1cut:100,F1type:0,F1res:0,F1fat:0,F1drive:0,driveOversampling:over,F1mix:mix};
    const g=synth.graphFor(c,p,[],{destination:c.destination,transport:true});
    synth.voice(c,g,p,[],42,100,0,.98,42,false,synth.compileVoiceAutomation([]).targets);
    return toneDb((await c.startRendering()).getChannelData(0),sr,440*2**((42-69)/12));
   };
   for(const os of [1,2])close(await shoot(os,50),await shoot(os,0),.25,'Synth F1 mix');
   const asset={id:'chop',sr,duration:1,channels:[Float32Array.from({length:sr},(_,i)=>i<sr/4?.45*Math.sin(2*Math.PI*i*1000/sr):0)]};
   q.MediaPool.set(asset.id,asset);
   const zone={assetId:asset.id,rootMidi:69,loKey:0,hiKey:127,velLo:1,velHi:127,trimStartPct:.25,trimEndPct:.75,loopStartPct:.25,loopEndPct:.5};
   const edited={...zone};q.moveSamplerHandle(edited,'tEnd',.25);
   const w=q.samplerWindow(edited);
   close((w.tE-w.tS)*sr,64,.001,'Trim size');check(w.lpS>=w.tS&&w.lpE<=w.tE,'Loop outside trim');
   const defaults=q.makeDefaultVInstParams('vsampler');
   check(defaults.loopStartXfade&&!q.makeDefaultVInstParams('vsampler',true).loopStartXfade,'Sampler compatibility');
   const ctx=new OfflineAudioContext(2,sr,sr);
   const tr={id:'t',pluginId:'vsampler',pluginParams:{...defaults,zones:[zone],loopOn:true,loopXfadeMs:8}};
   q.triggerVInstNote(ctx,tr,69,100,0,.85,ctx.destination,{offline:true});
   const y=(await ctx.startRendering()).getChannelData(0);
   close(y[peak(y)],0,1e-6,'Pre-trim leakage');
   q.MediaPool.delete(asset.id);
   const mock={id:'s',kind:'serum',devices:[]};
   const state={patch:{...init,dist:70,F1on:0},routes:[['LFO1','F1cut',50]],fxChain:[]};
   const codes=q.inspectSignalPath({tracks:[mock],serumStates:{s:state}},mock,sr).issues.map(i=>i.code);
   check(codes.includes('dist-not-inserted')&&codes.includes('filter-off'),'Missing bypass diagnostics');
   const project=q.project(),before=JSON.stringify(project);
   const report=window.VigilioDAW.signalReport();
   check(report.items.length===project.tracks.length,'Track report count');
   const read=await q.production().read('audio.audit',{trackId:project.tracks[0].id});
   check(read.items.length===1&&read.items[0].id===project.tracks[0].id,'Read-only track query');
   q.openSignalReport();
   check(document.body.innerText.includes('Retardo del sobremuestreo medido'),'Missing PDC dialog');
   check(JSON.stringify(project)===before,'Diagnostics modified project');
   return {rates,tones,notches,codes};
  });
  await page.locator('dialog.vd-ps-dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  await page.locator('#vdDlgConfirmBtn').click();
  await page.evaluate(()=>qa.openVigilioProduction('diagnostics'));
  await page.click('#vdAgentSignal');
  await page.waitForSelector('#vdAgentRoutes details');
  assert.equal(await page.locator('#vdProductionCommands').evaluate(el=>el.open),true);
  await page.keyboard.press('Escape');
  await page.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));await settle(page);
  await page.locator('#vdAddSerumBtn').first().evaluate(el=>el.click());await settle(page);
  await page.locator('#vdTabDevSerum').first().evaluate(el=>el.click());await settle(page);
  await page.locator('[data-osc-detail="shape-A"]').click();
  const panel=page.locator('#s3s_detail_shape-A');
  for(const pos of [33,67,100,0]){
   const b=panel.locator('[data-basic-pos="'+pos+'"]');
   await b.click();
   assert.equal(await b.getAttribute('aria-pressed'),'true');
   assert.deepEqual(await page.evaluate(()=>[s3SerumApi.patch.Awave,s3SerumApi.patch.Apos]),[0,pos]);
  }
  assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await page.keyboard.press('Escape');
  result.freeze=await page.evaluate(async()=>{
   const q=window.qa,p=q.project(),tr=p.tracks[0],s=p.serumStates[tr.id];
   const clip=q.createMidiClipAt(0,0,1,{firstNote:true});
   clip.notes=[{s:0,d:4,p:52,v:100}];
   const sr=48000,offset=q.synthLatencyFrames(s,sr),oc=new OfflineAudioContext(2,sr,sr);
   q.renderInstrumentClipInto(oc,p,clip,tr,0,1,oc.destination);
   const y=(await oc.startRendering()).getChannelData(0);
   const onset=x=>x.findIndex(v=>Math.abs(v)>.005);
   const reference=onset(y);
   if(offset<1||reference<offset)throw Error('Missing synth latency '+offset+' '+reference);
   const starts=[];
   for(const continuous of [false,true]){
    await q.toggleFreezeTrack(0,{continuous,tailSec:.05});
    if(!tr.frozen)throw Error('Freeze failed');
    const asset=q.MediaPool.get(tr.frozenAssetIds[0].assetId);
    if(asset.duration!==asset.channels[0].length/sr)throw Error('Invalid duration');
    const at=onset(asset.channels[0]);
    if(Math.abs(at-reference+offset)>1)throw Error('Freeze misaligned '+at+' vs '+(reference-offset));
    starts.push(at);
    await q.toggleFreezeTrack(0);
   }
   return {offset,reference,starts};
  });
  await page.evaluate(()=>VigilioDAW.loadTemplate('empty'));await settle(page);
  result.stems=await page.evaluate(async()=>{
   const q=window.qa,D=window.VigilioDAW,p=q.project(),tr=p.tracks[0],sr=48000;
   const check=(ok,msg)=>{if(!ok)throw Error(msg);};
   const dry=()=>{const d=q.makeDefaultDevice('sat');d.params.wet=0;return d;};
   const render=async(mode,options={})=>(await D.renderMasterAudioBuffer(32,sr,{mode,includeReturns:false,...options})).chans[0];
   const diff=(a,b)=>a.reduce((m,x,i)=>Math.max(m,Math.abs(x-b[i])),0);
   const onset=y=>y.findIndex(x=>Math.abs(x)>.0001);
   const equal=(a,b,msg)=>check(a.length===b.length&&diff(a,b)<1e-6,msg+' '+onset(a)+' / '+onset(b));
   p.bars=1;p.bpm=120;p.clips=[];tr.devices=[];tr.sendA=tr.sendB=0;
   p.master.limiterOn=false;p.master.dlMix=.8;
   q.createMidiClipAt(0,0,1,{firstNote:true}).notes=[{p:60,s:0,d:2,v:110},{p:60,s:4,d:1,v:100}];
   const solo=()=>render('track',{onlyTrackIdx:0});
   const base=await solo(),master=await render('master');
   check(onset(base)>=0,'No source for alignment');
   p.master.devices=[dry()];
   equal(master,await render('master'),'Master PDC');p.master.devices=[];
   const bus={...structuredClone(tr),id:'bus1',kind:'bus',name:'Bus 1',vol:1,devices:[dry()]};
   tr.busId=bus.id;p.tracks.push(bus);
   const busStem=()=>render('bus',{onlyBusId:bus.id}),busAudio=await busStem();
   equal(base,await solo(),'Bypassed bus shifted track');
   const parent={...bus,id:'bus2',name:'Bus 2',devices:[dry()]};
   bus.busId=parent.id;p.tracks.push(parent);
   equal(busAudio,await busStem(),'Parent shifted submix');
   tr.devices=[dry()];equal(base,await solo(),'Insert and nested buses shifted stem');
   tr.devices=[];tr.sendB=1;
   const returns=[];
   for(const pre of [false,true]){
    tr.sendBPre=pre;let before;
    for(const enabled of [false,true]){
     bus.devices[0].on=parent.devices[0].on=enabled;
     const raw=await render('premaster');
     const wet=await render('premaster',{includeReturns:true});
     const echo=wet.map((x,i)=>x-raw[i]);
     check(onset(echo)>0,'Missing delay return');
     if(!enabled)before=echo;
     else{equal(before,echo,'Send moved with dry insert');returns.push(onset(echo));}
    }
   }
   return {trackOnset:onset(base),busOnset:onset(busAudio),returns};
  });
  await page.evaluate(()=>VigilioDAW.loadTemplate('empty'));await settle(page);
  result.trim=await page.evaluate(async()=>{
   const q=window.qa,D=window.VigilioDAW,p=q.project(),tr=p.tracks[0],sr=48000;
   p.bars=1;p.clips=[];tr.devices=[];tr.kind='vinst';tr.pluginId='vsampler';
   const sig=Float32Array.from({length:sr},(_,i)=>i>=12480&&i<13400?.5*Math.sin(i*.32):0);
   const asset={id:'zone',name:'zone.wav',sr,duration:1,channels:[sig,sig]};
   q.MediaPool.set(asset.id,asset);
   const zone={id:'test',assetId:'zone',name:'clip',rootMidi:60,trimExact:true,trimStartPct:.25,trimEndPct:.26,loopStartPct:.25,loopEndPct:.26};
   tr.pluginParams={...q.makeDefaultVInstParams('vsampler'),loopOn:false,zones:[zone]};
   q.createMidiClipAt(0,0,1,{firstNote:true}).notes=[{p:60,s:0,d:8,v:100}];
   const peak=async renderState=>{
    const {chans}=await D.renderMasterAudioBuffer(32,sr,{mode:'track',onlyTrackIdx:0,renderState,includeReturns:false});
    return chans[0].reduce((m,x)=>Math.max(m,Math.abs(x)),0);
   };
   const snap=q.captureAudioRender(),outside=q.captureAudioRender(),beats=q.captureAudioRender();
   outside.project.tracks[0].pluginParams.zones[0].trimEndPct=.29;
   Object.assign(beats.project.tracks[0].pluginParams,{stretchMode:'beats',stretchPct:130});
   q.MediaPool.delete(asset.id);
   try{
    if(!(await peak(outside)>.01))throw Error('Missing positive control outside trim');
    for(const state of [snap,beats])if(await peak(state)>1e-6)throw Error('Live media changed the pinned trim');
   }finally{q.MediaPool.set(asset.id,asset);}
   const pkg=await D.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   if(!pkg.ok)throw Error(pkg.error);
   const loaded=await D.loadProjectPackage(new File([pkg.blob],'zone.vdawpack'),{quiet:true});
   if(!loaded.ok)throw Error(loaded.error);
   const reopened=q.captureAudioRender(),saved=reopened.project.tracks[0].pluginParams.zones[0];
   if(!saved.trimExact||saved.trimEndPct!==zone.trimEndPct||await peak(reopened)>1e-6)throw Error('Trim changed after package import');
   return {frames:Math.round((saved.trimEndPct-saved.trimStartPct)*sr)};
  });
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify(result));
 }finally{await browser.close();}
})().catch(error=>{console.error(error,errors);process.exitCode=1;});
