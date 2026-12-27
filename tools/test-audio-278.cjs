const path=require('node:path'),fs=require('node:fs'),{chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
(async()=>{const b=await chromium.launch({args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
try{
const p=await openStudio(b,1440,900,false);p.on('pageerror',e=>console.log(e.stack));
const html=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8').replace(/\r\n/g,'\n')
 .replace('const batch=curves&&!v.bMod','const batch=!window.testGeneral&&curves&&!v.bMod')
 .replace('if(batch){\n  const lanes=[];', 'if(batch){window.fastSeen=true;\n  const lanes=[];')
 .replace('const {chans,report}=result;\n   const pcm=ctx.createBuffer','const {chans,report}=result;window.monitorPCM=chans;\n   const pcm=ctx.createBuffer')
 .replace('window.VigilioDAW={','window.qa={get P(){return P},makeDefaultDevice,renderMasterAudioBuffer};window.VigilioDAW={');
await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.qa);await settle(p);await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));

console.log(await p.evaluate(async()=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const api=s3SerumApi;
 function automation(general){
  window.testGeneral=general;
  const lanes=[],param=()=>({setValueCurveAtTime(x){lanes.push(Array.from(x))}});
  const patch={...api.initialSynthState().patch,Alevel:51,lfoRate:7,lfoDepth:95,matrixDetail:1};
  const cut=param(),bank=[];bank.block={gain:param()};
  const v={p:patch,n:51,vel:91,t:.1,banks:[{o:'A',bank}],filt:{F1:{filter:{cutParam:cut,parameters:f=>[[cut,f,'cut']]}}}};
  const routes=[['LFO1','F1cut',20],['LFO1','Alevel',18]];
  api.scheduleVoiceAutomation({},v,patch,routes,.1,3.75,()=>null,{},api.compileVoiceAutomation(routes));
  return lanes;
 }
 const a=automation(true),b=automation(false);
 check(window.fastSeen&&a.length===2&&a[0].length>100&&JSON.stringify(a)===JSON.stringify(b),'transport modulation changed');
 const {P}=qa;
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
 P.renderSeed=431;P.loopOn=true;P.loopStart=0;P.loopEnd=1;P.voiceEngine='accelerated';
 P.tracks[0].devices=['eq8','comp','sat'].map(k=>qa.makeDefaultDevice(k));
 const el=k=>document.querySelector('#vdMixListen'+k);
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 async function idle(){
  const until=performance.now()+30000;
  while(el('Range').disabled&&performance.now()<until)await wait(40);
  check(!el('Range').disabled,'timeout');
 }
 el('Open').click();check(el('').open,'open');
 el('Range').value='loop';el('Tail').value='0';
 el('Build').click();el('Build').click();await idle();
 check(el('Play').disabled&&el('Info').textContent.includes('cancelada'),'cancel');
 const ctx=vdGetMasterCtx();
 el('Build').click();await idle();check(!el('Play').disabled,el('Info').textContent);
 const create=ctx.createBufferSource;
 let source;
 ctx.createBufferSource=function(){return source=create.call(ctx)};
 try{el('Play').click();await wait(100);el('Play').click()}finally{ctx.createBufferSource=create}
 check(source?.buffer?.length===2*ctx.sampleRate,'length');
 el('Tail').value='2';el('Tail').dispatchEvent(new Event('change'));
 check(el('Play').disabled,'stale range');
 el('Close').click();await wait(60);
 const ref=await qa.renderMasterAudioBuffer(32,ctx.sampleRate,{range:'loop',tailSec:0});
 let peak=0,error=0,copyError=0;
 for(const [i,ch] of ref.chans.entries()){
  const y=source.buffer.getChannelData(i);
  check(ch.length===y.length,'frames');
  for(let j=0;j<ch.length;j++){copyError=Math.max(copyError,Math.abs(window.monitorPCM[i][j]-y[j]));error=Math.max(error,Math.abs(ch[j]-y[j]));peak=Math.max(peak,Math.abs(y[j]));}
 }
 check(peak>0&&copyError===0,'PCM transfer '+copyError);
 check(Number.isFinite(error)&&error<1e-5,'independent render delta '+error);
 el('Open').click();el('Build').click();el('Close').click();await wait(250);
 check(!el('').open&&el('Play').disabled,'abort on close');
 return {peak,copyError,independentDelta:error};
}));
if(errors.length)throw Error(errors.join('\n'));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
