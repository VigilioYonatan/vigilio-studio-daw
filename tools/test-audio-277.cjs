const path=require('node:path'),fs=require('node:fs'),{chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
(async()=>{const b=await chromium.launch({args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
try{
const p=await openStudio(b,1440,900,false);p.on('pageerror',e=>console.log(e.stack));
const html=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8').replace('window.VigilioDAW={','window.qa={get P(){return P},clearRehearsal,rehearsalBuffers,startOfflineRender,renderRehearsalClip,rehearsalCandidates,renderStemBatch,connectDeviceChain,makeDefaultDevice,mountSatFilters};window.VigilioDAW={');
await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.qa);await settle(p);await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));

console.log(await p.evaluate(async()=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const {P,rehearsalCandidates,renderStemBatch,renderRehearsalClip}=qa;
 const track=P.tracks.find(t=>t.kind==='serum');
 P.tracks=Array.from({length:4},(_,i)=>({...structuredClone(track),id:'stem'+i,devices:[],mute:false}));
 P.clips=P.tracks.map((t,i)=>{
  const state=s3SerumApi.initialSynthState();
  Object.assign(state.patch,{Auni:i+1,Adet:18,Aphase:i*61,Arand:0,engineSeed:44+i,F1on:1,Aroute:1});
  state.routes=[['LFO1','F1cut',20]];
  P.serumStates[t.id]=state;
  return {id:t.id,track:i,kind:'midi',start:0,len:1,notes:[{s:i,d:5,p:48+i*4,v:99}]};
 });
 P.bpm=120;P.bars=4;P.tempoMap=[];
 function diff(a,b){
  check(a&&b&&a.length===b.length,'buffer length');
  let peak=0,err=0;
  for(let c=0;c<2;c++){
   const x=a.getChannelData(c),y=b.getChannelData(c);
   for(let i=0;i<x.length;i++){peak=Math.max(peak,Math.abs(x[i]));err=Math.max(err,Math.abs(x[i]-y[i]));}
  }
  check(peak>.0001&&err<1e-6,'peak '+peak+' error '+err);
  return err;
 }
 let max=0;
 for(const engine of ['accelerated','zdf']){
  P.voiceEngine=engine;
  const rate=engine==='zdf'?44100:48000;
  const batch=rehearsalCandidates(P,0,1).map(item=>({item,reserve:Math.ceil(rate*(item.duration+4))*8}));
  check(batch.length===4,'candidates');
  const before=__vdPerfStats.stemContexts||0;
  const stems=await renderStemBatch(P,batch,rate,()=>true);
  check(__vdPerfStats.stemContexts-before===1,'must share context');
  for(const [i,j] of batch.entries())max=Math.max(max,diff(stems[i],await renderRehearsalClip(P,j.item,rate,j.reserve)));
  check(!(await renderStemBatch(P,batch,rate,()=>false)).some(Boolean),'cancelled');
  check(!await renderRehearsalClip(P,batch[0].item,rate,1),'budget');
 }
 async function sat(mode){
  const c=new OfflineAudioContext(2,12000,48000),src=c.createOscillator(),map=new Map();
  const d=qa.makeDefaultDevice('sat');
  const tr={devices:[d],automation:{}};
  if(mode==='lane')tr.automation['dev:'+d.id+':preCut']=[{t:0,v:80}];
  qa.connectDeviceChain(c,tr,src,c.destination,{offline:true,devMap:map,registerLive:false});
  const nd=map.get(d.id);
  check(nd&&!!nd.preFilt===(mode==='lane'),'lazy filters');
  if(mode==='mount'){qa.mountSatFilters(nd);qa.mountSatFilters(nd);check(nd.postFilt,'mount');}
  if(mode==='lane')check(nd.preFilt.type==='highpass','HPF');
  src.start();return qa.startOfflineRender(c);
 }
 const satError=diff(await sat('direct'),await sat('mount'));
 await sat('lane');
 const c=new OfflineAudioContext(2,4096,48000),input=c.createGain(),devMap=new Map();
 const eq=qa.makeDefaultDevice('eq8');
 qa.connectDeviceChain(c,{devices:[eq]},input,c.destination,{devMap,registerLive:false});
 const h=devMap.get(eq.id),deferred=k=>!!Object.getOwnPropertyDescriptor(h,k).get;
 check(deferred('an')&&deferred('preAn'),'eager EQ');
 eq.params.fftSize=2048;
 check(h.an.fftSize===2048&&h.an===h.an&&deferred('preAn')&&h.preAn!==h.an,'EQ taps');
 let ahead=null;
 if(navigator.hardwareConcurrency>=4){
  P.loopOn=false;P.bars=8;P.voiceEngine='accelerated';
  P.tracks=Array.from({length:16},(_,i)=>({...structuredClone(track),id:'ahead'+i,devices:[],arm:false,solo:false,mute:false}));
  P.clips=P.tracks.map((t,i)=>{
   const state=s3SerumApi.initialSynthState();
   Object.assign(state.patch,{Aon:1,Auni:3,Arand:0,engineSeed:20+i});
   P.serumStates[t.id]=state;
   return {id:'future'+i,track:i,kind:'midi',start:5,len:1,notes:[{s:0,d:5,p:45+i,v:98}]};
  });
  document.querySelector('#vdDenseCache').checked=true;
  P.tracks[0].devices.push(qa.makeDefaultDevice('sat'));
  document.querySelector('#vdEstimateCache').click();
  check(document.querySelector('#vdCacheAdvice').textContent.includes('1 Saturator'),'insert forecast');
  for(const loop of [false,true]){
   P.loopOn=loop;P.loopStart=0;P.loopEnd=8;qa.clearRehearsal();
   await VigilioDAW.startPlayback(0);
   try{
    check(!qa.rehearsalBuffers.size,'rendered outside initial horizon');
    const start=performance.now();
    while(!qa.rehearsalBuffers.size&&performance.now()-start<7500)await new Promise(done=>setTimeout(done,100));
    ahead=qa.rehearsalBuffers.size;
    check(ahead>0&&[...qa.rehearsalBuffers.values()].every(e=>e.rolling),'missing lookahead');
   }finally{VigilioDAW.stopPlayback();}
  }
 }
 return {max,satError,ahead};
}));
if(errors.length)throw Error(errors.join('\n'));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
