// Offline probes use synthetic inputs and the same note scheduler as the arrangement.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await openStudio(browser,1366,768,false);
  const html=fs.readFileSync(__dirname+'/../index.html','utf8')
   .replace('if(!age&&Math.abs(frame-Math.round(frame))','if(!window.forceGraph&&!age&&Math.abs(frame-Math.round(frame))')
   .replace('ctx.currentTime,masterIn,{rIn:null,dL:null,offline:false,chokeMap:cmap','ctx.currentTime,ctx.destination,{rIn:null,dL:null,offline:false,chokeMap:cmap')
   .replace('window.VigilioDAW={',
   'window.audit={updateExpressionControl,_vdLiveVoiceCtxMap,triggerLiveDrumPad,UI,padMovement,MediaPool,normalizeDrumPad,connectAndTriggerDrumPad,_getCtxBag,P,makeDefaultVInstParams,triggerVInstNote,noteAutomation,noteTargets,sustainedLane};window.VigilioDAW={');
  assert.ok(html.includes('if(!window.forceGraph')&&html.includes('ctx.currentTime,ctx.destination,{rIn:null,dL:null,offline:false,chokeMap:cmap'),'missing reference path or drum monitor probe');
  await page.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  await page.reload();await page.waitForFunction(()=>window.__vdIdbRestored&&window.audit);
  console.log(await page.evaluate(async()=>{
   const {P,makeDefaultVInstParams:params,triggerVInstNote:note,noteAutomation,noteTargets,sustainedLane}=audit;
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   const track=(pid,patch={})=>({id:'probe',kind:'vinst',pluginId:pid,pluginParams:{...params(pid),...patch},devices:[]});
   const report={},sr=48000;
   const rms=(a,b,lo=0,hi=a.length)=>{
    let sum=0;for(let i=lo;i<hi;i++)sum+=(a[i]-b[i])**2;
    return Math.sqrt(sum/(hi-lo));
   };
   const peak=a=>a.reduce((p,x)=>Math.max(p,Math.abs(x)),0);
   const lanes={vkeys:'movement expression cutoff gain',vbass:'subTrim gain tone',vsampler:'filterCut filterRes gain'};
   const id='loop',wave=Float32Array.from({length:sr},(_,i)=>.25*Math.sin(i*2*Math.PI*500/sr)+.12*Math.sin(i*2*Math.PI*5500/sr));
   audit.MediaPool.set(id,{id,sr,duration:1,channels:[wave,wave]});
   const sample={zones:[{assetId:id,name:id,loKey:0,hiKey:127,rootMidi:60,velLo:1,velHi:127,loopStartPct:.2,loopEndPct:.5}],loopOn:true};
   const probe=async(pid,patch,events,rate=sr,sec=1.12)=>{
    const ctx=new OfflineAudioContext(2,Math.round(rate*sec),rate),tr=track(pid,patch),metadata=[];
    for(const [n,t,len,extra] of events){
     const m=note(ctx,tr,n,extra?.vel??99,t,len,ctx.destination,{offline:true,position:t/2,...extra});
     metadata.push(m);
    }
    const x=await ctx.startRendering(),a=x.getChannelData(0),b=x.getChannelData(1);
    check(a.every(Number.isFinite)&&b.every(Number.isFinite),'non finite '+pid);
    return {a,b,metadata};
   };
   const levels=x=>Math.sqrt(x.reduce((s,y)=>s+y*y,0)/x.length);
   for(const rate of [44100,48000,96000]){
    for(const [pid,models] of Object.entries({vkeys:['organ','accordion','strings','lead','m1piano','brass'],vbass:['finger','pick','synth']})){
     for(const model of models){
      const n=pid==='vkeys'?61:38,events=[[n,0,.025],[n,.24,.6,{vel:127}]];
      const result=await probe(pid,{model},events,rate);
      const max=peak(result.a);
      check(max>.04&&max<1,model+' peak '+max+' at '+rate);
      if(rate===sr)report[model]=max;
      check(!peak((await probe(pid,{model,gain:0},events,rate)).a),'mute '+model);
     }
    }
    for(let n=36;n<52;n++){
     const seq=[[n,0,.4,{vel:115}],[n,.48,.42,{vel:72}]];
     const {a,metadata}=await probe('vperc',{},seq,rate);
     check(peak(a)>.01&&peak(a)<1,'percussion peak '+n+' '+peak(a));
     check(metadata[0].rr===0&&metadata[1].rr===1,'takes '+n);
     check(!peak(a.subarray(rate*1.05)),'tail '+n);
    }
   }
   // A mid-note transport start resumes the contour, not the initial click/bend.
   const resumed=await probe('vkeys',{model:'strings',attack:320,movement:0},[[60,0,.4,{elapsed:.6}]]);
   const struck=await probe('vkeys',{model:'strings',attack:320,movement:0},[[60,0,.4]]);
   check(levels(resumed.a.slice(200,1600))>7*levels(struck.a.slice(200,1600)),'restarted string swell');
   for(const model of ['m1piano','accordion','lead','organ','brass']){
    const sound=await probe('vkeys',{model},[[60,0,.3,{elapsed:.64}]]);
    check(peak(sound.a)>.001&&peak(sound.a)<1,'seek '+model);
   }
   // Recover the remaining pitch excursion on both the string and sub.
   for(const [art,span,cents] of [['fretless',.083,-43],['pop',.018,36],['slap',.018,19]]){
    const c=new OfflineAudioContext(2,sr/4,sr),sources=[];
    for(const method of ['createOscillator','createBufferSource']){
     const make=c[method].bind(c);
     c[method]=()=>{const src=make();sources.push(src);return src};
    }
    const paused=c.suspend(128/sr);
    note(c,track('vbass'),38,96,0,.16,c.destination,{offline:true,elapsed:span*.5,art});
    const render=c.startRendering();
    await paused;
    try{
     // BufferSource.detune is k-rate (block start), Oscillator.detune is a-rate.
     check(sources.length===2&&sources.every(s=>Math.abs(s.detune.value-cents*(.5-(s instanceof AudioBufferSourceNode?0:c.currentTime/span)))<.1),'resumed '+art+' '+sources.map(s=>s.detune.value));
    }finally{await c.resume();await render}
   }
   let worst=0,delta=0;
   for(const rate of [44100,48000,96000]){
    for(const patch of [{},{tune:-5.5,edge:85,ring:40,punch:72,room:61},{tune:4,humanize:0,room:0}]){
     const notes=Array.from({length:16},(_,j)=>[36+j,j*.2,.11,{vel:[38,87,127][j%3],hitIndex:j%4}]);
     const run=()=>probe('vperc',patch,notes,rate,3.65);
     window.forceGraph=true;
     const native=await run();
     window.forceGraph=false;
     const fast=await run();
     const err=rms(native.a,fast.a);
     worst=Math.max(worst,err);
     for(let j=0;j<native.a.length;j++)delta=Math.max(delta,Math.abs(native.a[j]-fast.a[j]));
    }
   }
   report.percussionRms=worst;report.maxError=delta;
   check(worst<1e-5&&delta<.001,'cached strikes '+worst+' max '+delta);
   const percussion=async patch=>(await probe('vperc',patch,[[45,0,.3,{vel:100}]])).a;
   const reference=await percussion({});
   const dryHit=await percussion({room:0}),roomHit=await percussion({room:100});
   check(!rms(dryHit,roomHit,0,480)&&rms(dryHit,roomHit,960,4100)>.001,'room changed excitation');
   const mixed=await probe('vperc',{},[[45,0,.12],[45,.25,.1,{hitIndex:2}],[45,.6,.11]]);
   check(mixed.metadata.map(x=>x.rr).join()==='0,2,1','arrangement advanced live take');
   for(const patch of [{room:0},{edge:0},{ring:0},{punch:0},{tune:-4}]){
    check(rms(reference,await percussion(patch))>1e-5,'inactive percussion control '+JSON.stringify(patch));
   }
   const hits=[[42,0,.3],[46,.36,.3],[42,.73,.3]];
   const a=await probe('vperc',{},hits),b=await probe('vperc',{},hits);
   check(a.metadata.map(v=>v.rr).join()==='0,0,1'&&rms(a.a,b.a)<1e-5,'independent repeat');
   const roll=await probe('vperc',{},[[42,0,.3,{art:'roll'}]]);
   const seek=await probe('vperc',{},[[42,0,.17,{art:'roll',elapsed:.13}]]);
   check(rms(roll.a.subarray(.165*sr,.31*sr),seek.a.subarray(.035*sr,.18*sr))<.002,'seek in roll');
   const ctx=new OfflineAudioContext(1,sr,sr),tr=track('vperc');
   for(let i=0;i<120;i++)note(ctx,tr,42,93,i/120,.01,ctx.destination,{offline:true});
   const bag=audit._getCtxBag(ctx);
   check(bag.hand.size===12,'dry / room / processed per take '+bag.hand.size);
   for(let i=0;i<140;i++){
    tr.pluginParams.room=i%101;
    note(ctx,tr,36,i%125+1,i/100,.02,ctx.destination,{offline:true});
   }
   check(bag.handBytes<=8*1024*1024&&bag.handBytes===[...bag.hand.values()].reduce((s,b)=>s+b.length*4,0),'percussion budget');
   const dc=new Float32Array(sr/8).fill(.25);
   audit.MediaPool.set('dc',{id:'dc',sr,duration:.125,channels:[dc,dc]});
   const end=await probe('vsampler',{loopOn:false,zones:[{...sample.zones[0],assetId:'dc'}]},[[60,0,.3]]);
   check(Math.abs(end.a[sr/8-1])<.01&&end.a[sr/8-80]>.05,'abrupt sample end');
   const loud=await probe('vsampler',{...sample,sustain:100},[[60,0,.9]]);
   const before=levels(loud.a.slice(.46*sr,.468*sr)),edge=levels(loud.a.slice(.492*sr,.5*sr));
   report.loopRatio=edge/before;
   check(Math.abs(edge/before-1)<.003,'coherent loop '+report.loopRatio);
   const soft=await probe('vsampler',{...sample,velFilter:100,filterCut:2500},[[60,0,.9,{vel:30}]]);
   const full=await probe('vsampler',{...sample,filterCut:2500},[[60,0,.9,{vel:30}]]);
   // At 500 Hz a resonant filter can increase RMS. Compare the relative treble instead.
   function brightness(x){
    const power=hz=>{
     let re=0,im=0;
     for(let j=sr*.3;j<sr*.46;j++){
      re+=x[j]*Math.cos(j*2*Math.PI*hz/sr);im+=x[j]*Math.sin(j*2*Math.PI*hz/sr);
     }
     return Math.hypot(re,im);
    };
    return power(5500)/power(500);
   }
   report.velRatio=brightness(soft.a)/brightness(full.a);
   check(report.velRatio<.15,'sample velocity tracking '+report.velRatio);
   async function pad(fx,v=95){
    const c=new OfflineAudioContext(2,sr,sr);
    const p=audit.normalizeDrumPad({note:36,fx,layers:[{wavAssetId:id,minVel:1,maxVel:127}]});
    audit.connectAndTriggerDrumPad(c,null,[p],p,v,.7,0,c.destination,{offline:true});
    return (await c.startRendering()).getChannelData(0);
   }
   const rackPad=audit.normalizeDrumPad({note:36,layers:[id,'dc'].map(wavAssetId=>({wavAssetId,minVel:1,maxVel:127}))});
   const channel={id:'rr_test',kind:'drum',modulators:VigilioMod.sanitize([{kind:'random',targets:[{field:'pad:36:tailDb',lo:0,hi:1}]}])};
   const kit=new OfflineAudioContext(2,sr,sr);
   P.drumRacks[channel.id]=[rackPad];
   audit.UI.drumDryPreview=true;
   const strike=()=>audit.triggerLiveDrumPad(kit,channel,rackPad).src.buffer;
   check(strike().length!==strike().length,'manual modulated pad repeated the same layer');
   audit.UI.drumDryPreview=false;
   delete P.drumRacks[channel.id];
   const testPad=audit.normalizeDrumPad({note:36,fx:{tailDb:-4}});
   const at=audit.padMovement({automation:{'pad:36:tailDb':[{bar:0,v:0},{bar:1,v:1}]}},P,[testPad]);
   check(at(testPad,0).fx.tailDb===-24&&at(testPad,1).fx.tailDb===9&&testPad.fx.tailDb===-4,'isolated drum automation');
   const dry=await pad({}),wet=await pad({hitDb:6,hitMs:30,tailDb:-6});
   const ratio=(lo,hi)=>levels(wet.slice(lo,hi))/levels(dry.slice(lo,hi));
   check(ratio(24,360)>1.94&&Math.abs(ratio(7200,9600)-.5)<.01,'attack vs tail');
   check(levels(await pad({velTone:100},40))<levels(await pad({},40))*.98,'velocity shelf');
   check(rms(await pad({velTone:100},127),await pad({},127))<1e-5,'full velocity preservation');
   for(const [pid,list] of Object.entries(lanes))for(const key of list.split(' ')){
    const id='inst:'+pid+':'+key;
    check(noteTargets(pid).some(d=>d.id===id&&sustainedLane(d.id)),'schema '+id);
    async function render(mode){
     const ctx=new OfflineAudioContext(2,sr*2,sr),tr=track(pid,pid==='vsampler'?sample:{model:pid==='vkeys'?'accordion':'pick'});
     tr.automation={[id]:[{bar:0,v:.15},{bar:.09,v:.15},{bar:.18,v:mode==='flat'?.15:.94}]};
     tr.autoSettings={[id]:{continuous:mode!=='onset'}};
     const get=noteAutomation(tr,{...P,bpm:120,tempoMap:[],tracks:[tr],clips:[],tsNum:4,tsDen:4});
     const opts={offline:true,position:0,noteParams:get(0)};
     get.follow?.(opts,0,.92);
     note(ctx,tr,pid==='vbass'?37:60,105,0,1.84,ctx.destination,opts);
     return (await ctx.startRendering()).getChannelData(0);
    }
    const flat=await render('flat'),move=await render('follow'),fixed=await render('onset');
    const before=rms(flat,move,0,7400),after=rms(flat,move,10500,26500),locked=rms(flat,fixed);
    check(before<1e-5&&after>1e-7&&locked<1e-5,JSON.stringify({id,before,after,locked}));
   }
   for(const [pid,key] of Object.entries({vkeys:'keysMotion',vbass:'bassMotion',vperc:'handMotion',vsampler:'sampleMotion'})){
    check(params(pid)[key]&&!params(pid,true)[key],'legacy '+pid);
   }
   const daw=VigilioDAW;
   daw.loadTemplate('empty_master');
   for(const [pid,fields] of Object.entries(lanes)){
    daw.addVInstTrack(pid);
    const tr=daw.getProject().tracks.find(t=>t.pluginId===pid);
    tr.autoSettings={};
    for(const field of fields.split(' ')){
     const k='inst:'+pid+':'+field;
     tr.autoSettings[k]={continuous:true};
     (tr.automation??={})[k]=[{bar:0,v:.1},{bar:1,v:.9}];
     tr.pluginParams[field]=71;
    }
   }
   daw.addTrack('drum');
   const drum=daw.getProject().tracks.find(t=>t.kind==='drum');
   const fx=daw.getProject().drumRacks[drum.id][0].fx;
   Object.assign(fx,{hitDb:2,tailDb:-5,hitMs:47,velTone:52});
   const pack=await daw.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   check(pack.ok,pack.error);
   const ok=await daw.loadProjectPackage(new File([pack.blob],'Test.vdawpack'),{quiet:true});
   check(ok.ok,ok.error);
   for(const [pid,fields] of Object.entries(lanes)){
    const tr=daw.getProject().tracks.find(t=>t.pluginId===pid);
    for(const field of fields.split(' ')){
     const k='inst:'+pid+':'+field;
     check(tr.autoSettings?.[k]?.continuous&&tr.automation[k]?.length===2&&tr.pluginParams[field]===71,'restore '+k);
    }
   }
   const restored=daw.getProject().drumRacks[drum.id][0].fx;
   check(restored.hitDb===2&&restored.tailDb===-5&&restored.hitMs===47&&restored.velTone===52,'pad restore');
   return report;
  }));
  // MIDI monitor, two overlapping notes. Release must retire only its own
  // sources, without touching the other attack or stacking factory wrappers.
  await page.evaluate(async()=>{
   const d=VigilioDAW;
   d.loadTemplate('empty_master');
   d.addVInstTrack('vkeys',null,{starter:true});
   await s3SerumApi.ensureAudio();
   const tr=d.getProject().tracks[0],ctx=window.__vdCtx;
   tr.devices=[];tr.sendA=tr.sendB=0;
   Object.assign(tr.pluginParams,{model:'organ',keysMotion:true,expression:100});
   const samples=new Float32Array(2048);
   const osc=ctx.createOscillator,buf=ctx.createBufferSource;
   window.monitor={
    peak(){
     __vdUtilApi.getChain().anL.getFloatTimeDomainData(samples);
     return samples.reduce((v,x)=>Math.max(v,Math.abs(x)),0);
    },
    count(){return [...audit._vdLiveVoiceCtxMap.get(ctx)||[]].filter(v=>v.trackId===tr.id&&v.nodes?.length).length},
    change(x){audit.updateExpressionControl(tr,'expression',x)},
    restored(){return ctx.createOscillator===osc&&ctx.createBufferSource===buf}
   };
  });
  const midi=(...data)=>page.evaluate(data=>__vdInjectMidiTest({data}),data);
  const wait=fn=>page.waitForFunction(fn,null,{timeout:4000});
  await midi(144,60,106);
  await wait(()=>monitor.peak()>.005&&monitor.count()===1);
  await page.evaluate(()=>monitor.change(0));
  await wait(()=>monitor.peak()<1e-5);
  await page.evaluate(()=>monitor.change(100));
  await wait(()=>monitor.peak()>.005);
  await midi(144,64,106);
  await wait(()=>monitor.count()===2);
  await midi(128,60,0);
  await wait(()=>monitor.count()===1&&monitor.peak()>.005);
  await midi(128,64,0);
  await wait(()=>monitor.count()===0&&monitor.peak()<1e-5);
  assert.ok(await page.evaluate(()=>monitor.restored()),'live audio factories changed');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e,errors);process.exitCode=1});
