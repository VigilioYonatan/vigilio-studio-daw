// Offline probes use synthetic inputs and the same note scheduler as the arrangement.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await openStudio(browser,1366,768,false);
  const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
   'window.audit={padMovement,MediaPool,normalizeDrumPad,connectAndTriggerDrumPad,_getCtxBag,P,makeDefaultVInstParams,triggerVInstNote,noteAutomation,noteTargets,sustainedLane};window.VigilioDAW={');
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
   const percussion=async patch=>(await probe('vperc',patch,[[45,0,.3,{vel:100}]])).a;
   const reference=await percussion({});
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
   check(audit._getCtxBag(ctx).hand.size===4,'unbounded percussion buffers');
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
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e,errors);process.exitCode=1});
