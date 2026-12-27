// Browser fixtures for graph timing, null tests, detector routing and mixer UI.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium,openStudio}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(browser,1366,768,false),issues=[];
  p.on('pageerror',e=>{issues.push(e.message);console.error(e.stack)});
  const body=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
   'window.q={staticEqStages,setEqBandFilter,eqAutoBinding,renderMixer,updateMixerMeters,prepareProductionFx,captureProjectSnapshot,openMixDesk,addedRenderLatencyFrames,consolePlan,buildGraph,makeDefaultDevice,playbackState};window.VigilioDAW={');
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body}));
  await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.q,null,{timeout:10000});
  await p.waitForTimeout(450);await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  console.log(await p.evaluate(async()=>{
   const M=VigilioMix,results=[];
   for(const sr of [44100,48000,96000]){
    // Two equivalent graphs fed by the same impulse, including shelf automation.
    const ctx=new OfflineAudioContext(1,4096,sr),imp=ctx.createBufferSource();
    imp.buffer=ctx.createBuffer(1,4096,sr);imp.buffer.getChannelData(0)[16]=.25;
    const bands=['lowshelf','peaking','highshelf'].map((t,i)=>({on:true,t,f:[240,890,2900][i],g:i===1?2:0,q:1}));
    const dense=bands.map(b=>{const node=ctx.createBiquadFilter();q.setEqBandFilter(node,b);return node});
    dense.reduce((prev,node)=>prev.connect(node),imp).connect(ctx.destination);
    const inverted=ctx.createGain();inverted.gain.value=-1;inverted.connect(ctx.destination);
    const nodes=q.staticEqStages(ctx,imp,inverted,bands);
    if(nodes.filter(e=>e.bf).length!==1)throw Error('Neutral EQ stages not deferred');
    for(const i of [2,0]){
     const [[gain]]=q.eqAutoBinding(i,'gain')({nodes},{bands});
     for(const p of [gain,dense[i].gain])p.setValueAtTime(i?6:-3,0);
    }
    imp.start();
    const nullSignal=(await ctx.startRendering()).getChannelData(0);
    if(!nullSignal.every(v=>Math.abs(v)<1e-6))throw Error('Sparse shelf mismatch '+sr);
    const make=(id,busId,comp=false)=>{
     const d=q.makeDefaultDevice('comp');d.params.mix=0;
     return {id,name:id,busId,kind:id.length>1?'bus':'audio',vol:1,pan:0,devices:comp?[d]:[],automation:{}};
    };
    const a=make('a','bus'),b=make('b','dry'),c=make('bus',null,true),d=make('dry',null);
    const project={...VigilioDAW.getProject(),master:{},bpm:120,tempoMap:[],tsNum:4,tsDen:4,tracks:[a,b,c,d],clips:[],bars:4,mixDesk:{precision:true}};
    const render=async(opts={},dual=false)=>{
     const ctx=new OfflineAudioContext(2,8192,sr);
     const strips=q.buildGraph(ctx,project,0,.5,0,ctx.destination,{offline:true,premaster:true,includeReturns:false,skipClips:true,...opts}).trackStripNodes;
     const source=ctx.createBufferSource();source.buffer=ctx.createBuffer(2,8192,sr);source.buffer.getChannelData(1)[128]=.2;source.buffer.getChannelData(0)[128]=.2;
     source.connect(strips[0].inN);if(dual)source.connect(strips[1].inN);source.start();
     const buf=(await ctx.startRendering()).getChannelData(0);
     const peak=Math.max(...buf.map(Math.abs));if(!Number.isFinite(peak))throw Error('NaN');
     return [peak,buf.findIndex(x=>Math.abs(x)===peak)];
    };
    const total=q.addedRenderLatencyFrames(project,sr),checks=[];
    const test=async(...args)=>{const [x,i]=await render(...args);checks.push([+x.toFixed(7),i]);return x};
    const peak=await test();
    if(peak<.01||Math.abs(checks[0][1]-128-total)>3)throw Error('Unexpected delay '+[total,checks[0]]);
    b.mixOut={invert:true};
    await test({},true);
    for(const tap of ['post','pre','input','fx']){
     a.mixAux=[{to:'dry',tap,level:1,invert:true}];
     await test();
    }
    if(Math.abs((await test({onlyBusId:'dry'}))-peak)>.001)throw Error('Aux stem '+checks);
    d.solo=true;
    if(Math.abs((await test())-peak)>.001)throw Error('Solo leaked dry audio');
    d.solo=false;
    a.mixAux=[];c.devices[0].params.mix=100;
    const wet=await test();
    if(!wet||checks[0][1]!==checks.at(-1)[1])throw Error('Comp timing '+JSON.stringify(checks));
    for(const i of [1,2,3,5])if(checks[i][0]>1e-6)throw Error('Polarity '+i);
    if(!checks[4][0])throw Error('Pre-FX should bypass channel filter');
    a.mixAux=[{to:'dry',tap:'input',level:1,invert:true}];b.busId='bus';
    b.mixAux=[{to:'dry',tap:'input',level:1}];
    if(await test({onlyBusId:'dry'},true)>1e-6)throw Error('Pre-FX mismatch');
    a.mixAux=[];b.mixAux=[];b.busId='dry';
    c.devices[0].params.mix=0;
    const rack=q.makeDefaultDevice('rack');rack.params.chains=[{compress:true,devices:[]},{compress:true,devices:[]}];rack.params.mix=0;
    c.devices.push(rack);
    if(await test({},true)>1e-6)throw Error('Stacked rack timing');
    project.mixDesk.precision=false;
    a.mixAux=[{to:'dry',tap:'post',level:1,invert:true}];
    if(await test()>1e-6)throw Error('Aux precision with rack '+sr);
    a.mixAux=[];project.mixDesk.precision=true;
    let sources=0,inserts=0;
    const plan=M.plan(project,sr,()=>++sources,()=>++inserts);
    if(sources!==4||inserts!==2)throw Error('Repeated delay queries');
    for(const [id,s] of plan.slots){
     if(s.input+s.own+s.pad!==s.post||s.pad<0||s.post+s.tail!==plan.total)throw Error('Budget '+id);
     for(const dest of plan.edges.get(id))if(plan.arrival(dest)<s.post)throw Error('Negative route '+id);
    }
    c.devices.pop();a.mixVca='g';project.mixDesk.groups=[{id:'g',db:-6}];
    if(Math.abs(await test()/peak-M.lin(-6))>1e-5)throw Error('VCA');
    c.devices[0].mixTrimDb=6;
    if(Math.abs(await test()/peak-1)>1e-5)throw Error('Trim');
    project.master.revOut='bus';c.sendA=.2;
    if(!M.routes(project).blocked.has('bus|sendA'))throw Error('Return loop');
    c.sendA=0;delete project.master.revOut;
    const sat=q.makeDefaultDevice('sat');Object.assign(sat.params,{wet:0,phaseAlign:false,oversample:'4x',autoGain:false,outDb:0});
    c.devices.push(sat);
    if(await test({},true)>1e-6)throw Error('Oversampling alignment');
    c.devices.pop();
    a.sendB=1;project.master.dlMix=1;
    const echo=new OfflineAudioContext(2,Math.round(.29*sr),sr);
    const echoGraph=q.buildGraph(echo,project,0,.5,0,echo.destination,{offline:true,premaster:true,skipClips:true,includeReturns:true});
    const pulse=echo.createBufferSource();pulse.buffer=echo.createBuffer(2,512,sr);pulse.buffer.getChannelData(0)[128]=.2;
    pulse.connect(echoGraph.trackStripNodes[0].inN);pulse.start();
    const y=(await echo.startRendering()).getChannelData(0),idx=Math.round(.24*sr);
    const offset=y.slice(idx).findIndex(v=>Math.abs(v)>.0001);
    if(Math.abs(offset-total-128)>1)throw Error('Return timing '+[sr,offset,total]);
    a.sendB=0;
    const sideCtx=new OfflineAudioContext(2,8192,sr);
    for(const dest of [a,c]){
     const fx=q.makeDefaultDevice('comp');
     Object.assign(fx.params,{scMode:'audio',audioKey:1,audioKeyId:b.id,mixKey:{mono:true,gainDb:-6}});
     dest.devices.push(fx);
    }
    await q.prepareProductionFx(sideCtx,project,true);
    const strips=q.buildGraph(sideCtx,project,0,.5,0,sideCtx.destination,{offline:true,premaster:true,includeReturns:false,skipClips:true}).trackStripNodes;
    if(!strips[1].detectorTap)throw Error('No external detector');
    for(const i of [0,2]){
     const gain=strips[i].ownedNodes.find(n=>n?.gain&&Math.abs(n.gain.value-M.lin(-6))<1e-5&&n.channelCountMode==='explicit');
     if(!gain)throw Error('Missing key gain');
    }
    const taps=strips[2].ownedNodes.filter(n=>n?.delayTime).map(n=>Math.round(n.delayTime.value*sr));
    if(!taps.includes(total*2))throw Error('Detector timing '+taps);
    await sideCtx.startRendering();
    c.mixAux=[{to:'dry'}];d.mixAux=[{to:'bus'}];let blocked=false;
    try{M.routes(project,true)}catch{blocked=true}
    if(!blocked)throw Error('Feedback');
    results.push({sr,total,checks});
   }
   const ctx=new OfflineAudioContext(2,2048,48000),s=ctx.createBufferSource();
   s.buffer=ctx.createBuffer(2,2048,48000);s.buffer.getChannelData(0)[128]=1;
   M.setRoom({mode:'mono',db:0});M.monitor(ctx,s,AudioNode.prototype.connect);s.start();
   const r=await ctx.startRendering();
   if(r.getChannelData(0)[128]!==.5||r.getChannelData(1)[128]!==.5)throw Error('Control Room mono');
   M.setRoom({mode:'stereo'});
   const tracks=Array.from({length:150},(_,i)=>({id:i+1,name:'Track '+i,kind:i>=140?'bus':'audio',busId:i<140?141+i%10:null,devices:[]}));
   const t0=performance.now();for(let n=0;n<50;n++)M.plan({tracks,master:{}},48000,()=>0,()=>0);
   return {results:JSON.stringify(results),msPerPlan150:(performance.now()-t0)/50};
  }));
  await p.evaluate(()=>q.openMixDesk());
  const desk=p.locator('#vMixDesk');
  const tab=name=>desk.getByRole('button',{name,exact:true}).first().click();
  const faders=await desk.locator('.mixFader input').evaluateAll(nodes=>nodes.map((x,i)=>
   [x.valueAsNumber,VigilioDAW.getProject().tracks[i].vol??1]));
  assert.ok(faders.length&&faders.every(([value,vol])=>Math.abs(value-vol)<=.000501),'Fader step rounded the stored gain');
  await tab('Activar PDC de rutas');
  for(const name of ['Matriz','Sidechain','Ganancia','Fase y espectro','Estados','Guardar A','Recuperar A','Control Room','Dim −18 dB','Canales'])await tab(name);
  await tab('Matriz');
  await desk.locator('tbody tr:first-child .route').first().click();
  await desk.getByLabel('%',{exact:true}).fill('35');
  await tab('Aplicar');
  assert.equal(await p.evaluate(()=>VigilioDAW.getProject().tracks[0].sendA),.35);
  await desk.locator('tbody tr:first-child .route').first().click();
  await desk.getByLabel('%',{exact:true}).fill('17.375');
  await tab('Aplicar');
  await desk.locator('tbody tr:first-child .route').first().click();
  await desk.getByLabel('Ø',{exact:true}).check();
  await tab('Aplicar');
  assert.deepEqual(await p.evaluate(()=>{const t=VigilioDAW.getProject().tracks[0];return [t.sendA,t.mixSendA.invert]}),[.17375,true]);
  await tab('Estados');await tab('Recuperar A');
  assert.ok(await p.evaluate(()=>{const p=q.captureProjectSnapshot().project;return p.mixDesk.precision&&p.tracks[0].sendA===p.mixSaves.A.tracks[0].sendA}));
  await tab('Ganancia');await tab('Medir cadena');
  await desk.getByText(/ms · render .*ms \/ 1 s/).waitFor();
  await tab('Canales');
  // Isolated muted diagnostic source. Exercise the first insert's shared EQ tap.
  await p.evaluate(async()=>{
   const ctx=new AudioContext({sampleRate:48000});await ctx.resume();
   const state=q.playbackState,dev=VigilioDAW.getProject().tracks[0].devices[0];
   const a=ctx.createGain(),b=ctx.createGain(),zero=ctx.createGain(),source=ctx.createBufferSource();
   source.buffer=ctx.createBuffer(1,4096,48000);
   const x=source.buffer.getChannelData(0);for(let i=0;i<x.length;i+=32)x[i]=.1;
   source.loop=true;zero.gain.value=0;b.gain.value=2;
   source.connect(a).connect(b).connect(zero).connect(ctx.destination);source.start();
   const map=new Map();map.mixTaps=new Map([[dev.id,{before:a,after:b}]]);
   state.activeTrackNodes=[{inN:a,mixInput:a,eqOutput:a,devMap:map,panN:b,muteSoloG:b}];state.playing=true;
   window.dropMixTest=()=>{source.stop();state.playing=false;state.activeTrackNodes=[];ctx.close()};
  });
  await desk.locator('.mixGauge output').first().filter({hasText:'-14.0'}).waitFor();
  await tab('Ganancia');
  await desk.getByRole('button',{name:/Igualar -6.0 dB/}).first().waitFor({timeout:5500});
  await p.evaluate(()=>window.dropMixTest());
  if(process.env.MIX_SHOT)await p.screenshot({path:process.env.MIX_SHOT});
  await p.evaluate(()=>document.querySelector('#vMixDesk').close());
  // Non-aligned impulse, independent post-master reading and a suspended strip.
  const readings=await p.evaluate(()=>{
   const state=q.playbackState,project=VigilioDAW.getProject(),tracks=project.tracks;
   const meter=()=>document.querySelector('#vdMeterPk_0').textContent;
   const previous=window.__s3uMeters;
   q.renderMixer();
   state.activeTrackNodes=[{an:{fftSize:256,getFloatTimeDomainData:x=>{x.fill(0);x[13]=.5}}},
    {parked:[],get an(){throw Error('parked analyser allocated')}}];
   window.__s3uMeters={peakDb:-36,truePeakActive:true};
   q.updateMixerMeters();
   const main=document.querySelector('#vdMeterMaster').style.transform;
   const unit=document.querySelector('#vdMixPeakUnit').textContent;
   const pk=meter();
   state.activeTrackNodes=[];window.__s3uMeters=previous;
   [tracks[0],tracks[1]]=[tracks[1],tracks[0]];q.renderMixer();
   const moved=[meter(),document.querySelector('#vdMeterPk_1').textContent];
   [tracks[0],tracks[1]]=[tracks[1],tracks[0]];q.renderMixer();
   return {pk,main,unit,moved};
  });
  assert.deepEqual(readings,{pk:'-6.0dB',main:'scaleY(0.25)',unit:'dBTP',moved:['-∞dB','-6.0dB']});
  const levels=await p.evaluate(()=>{
   const state=q.playbackState;
   const sample=(v)=>({an:{fftSize:256,getFloatTimeDomainData:x=>{x.fill(0);x[0]=v}}});
   state.activeTrackNodes=[sample(1.25),sample(.25)];
   q.updateMixerMeters();
   const read=()=>document.querySelector('#vdMeterPk_0');
   const lamp=document.querySelector('#vdMeter_0'),line=lamp.nextElementSibling.nextElementSibling;
   const rms=parseFloat(lamp.nextElementSibling.style.transform.slice(7));
   const over=read().hasAttribute('data-over')&&!line.hidden&&line.style.bottom==='100%';
   state.activeTrackNodes=[];
   read().dispatchEvent(new MouseEvent('click',{shiftKey:true}));
   const cleared=line.hidden&&[...document.querySelectorAll('[data-mxpk]')].every(el=>el.textContent==='-∞dB');
   state.activeTrackNodes=[sample(.5)];q.updateMixerMeters();state.activeTrackNodes=[];
   document.querySelector('#vdMixMeterModeBtn').click();
   const fresh=read().textContent==='-∞dB'&&document.querySelector('#vdMeter_0').nextElementSibling.nextElementSibling.hidden;
   return {rms,over,cleared,fresh};
  });
  assert.ok(Math.abs(levels.rms-(48+20*Math.log10(1.25/16))/48)<1e-5,JSON.stringify(levels));
  assert.ok(levels.over&&levels.cleared&&levels.fresh,JSON.stringify(levels));
  assert.deepEqual(issues,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
