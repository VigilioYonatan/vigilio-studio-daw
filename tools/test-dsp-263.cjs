const path=require('node:path'),fs=require('node:fs'),{chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
(async()=>{const b=await chromium.launch({args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
try{
const p=await openStudio(b,1440,900,false);p.on('pageerror',e=>console.log(e.stack));
const html=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8').replace('window.VigilioDAW={','window.qa={get P(){return P},UI,prepareProductionFx,startOfflineRender,renderRehearsalClip,iterateClipAudio};window.VigilioDAW={');
await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.qa);await settle(p);await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));

console.log(await p.evaluate(async()=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const dsp=VigilioDSP,{transform,peakReader,module}=dsp;
 check(dsp.simd(),'This parity suite requires a SIMD-capable browser');
 let fftError=0,peakError=0,pcmError=0;
 const maxDiff=(a,b)=>a.reduce((v,x,i)=>Math.max(v,Math.abs(x-b[i])),0);
 for(const n of [256,512,1024,2048,4096]){
  for(const T of [Float32Array,Float64Array]){
   const a=T.from({length:n},(_,i)=>Math.sin(.177*i)),b=T.from(a,x=>Math.cos(x+.6));
   const r=a.slice(),q=b.slice();
   for(const inv of [false,true]){
    check(transform(r,q,inv),'FFT vector path not reached');
    dsp.transform=null;
    try{vdSpectrumFFT(a,b,inv)}finally{dsp.transform=transform}
    fftError=Math.max(fftError,maxDiff(a,r),maxDiff(b,q));
   }
  }
 }
 check(fftError<1e-9,'fft '+fftError);
 for(const n of [1024,1025,32853])for(const high of [false,true]){
  const a=Float32Array.from({length:n},(_,i)=>.7*Math.cos(i*.84)),b=a.slice().reverse();
  b[n-2]=-1;a[0]=.95;a[1]=1;
  const x={},y={};
  const v=__vdMeasureTruePeak(a,b,null,x,high);
  dsp.peakReader=null;
  try{peakError=Math.max(peakError,Math.abs(v-__vdMeasureTruePeak(a,b,null,y,high)))}
  finally{dsp.peakReader=peakReader}
  check(x.tpFrame===y.tpFrame&&x.tpFrame!=null,'true peak location '+JSON.stringify([x,y]));
 }
 check(peakError<1e-12,'peak '+peakError);
 const api=s3SerumApi;
 async function render(sr,vector,zdf){
  const ctx=new OfflineAudioContext(2,sr,sr),init=api.initialSynthState().patch;
  if(!vector)dsp.module=()=>null;
  try{await qa.prepareProductionFx(ctx,{voiceEngine:zdf?'zdf':'accelerated',tracks:[]},true)}
  finally{dsp.module=module}
  const routes=[['LFO1','Alevel',15]],plan=api.compileVoiceAutomation(routes);
  const patch={...init,_blockVoice:true,_zdf:zdf,Auni:5,Adet:15,engineSeed:55,Bon:1,Blevel:25,Buni:3,Con:1,Clevel:23,Cuni:2,
   F1type:0,F1on:1,Aroute:1,Broute:1,Croute:1};
  const at=.137,before=VigilioVoices.stats.filters;
  const v=api.voice(ctx,{input:ctx.destination,transport:true},patch,routes,60,100,at,.45,60,false,plan.targets);
  check(v.banks.filter(x=>x.bank.block).length===3,'expected A+B+C');
  if(zdf)check(VigilioVoices.stats.filters>before,'missing ZDF');
  api.scheduleVoiceAutomation(ctx,v,v.p,routes,at,.45,()=>null,{},plan);
  const out=await qa.startOfflineRender(ctx);
  return [out.getChannelData(0),out.getChannelData(1)];
 }
 for(const sr of [44100,48000,96000])for(const zdf of [false,true]){
  const a=await render(sr,true,zdf),b=await render(sr,false,zdf);
  for(let ch=0;ch<2;ch++){
   check(a[ch].some(x=>Math.abs(x)>.005),'silent '+sr+' zdf '+zdf);
   pcmError=Math.max(pcmError,maxDiff(a[ch],b[ch]));
  }
 }
 check(pcmError<1e-6,'unison '+pcmError);
 const sel=document.querySelector('#vdSynthBackend');
 sel.value='accelerated';sel.dispatchEvent(new Event('change'));
 check(qa.P.voiceEngine===sel.value,'selection');
 const opt={quiet:true,forceBlobDownload:true,autoDownload:false,useSavePicker:false,incompletePolicy:'abort'};
 const pack=await VigilioDAW.exportProjectPackage(opt);
 check(pack.blob,'pack');
 sel.value='auto';sel.dispatchEvent(new Event('change'));
 const res=await VigilioDAW.loadProjectPackage(new File([pack.blob],'dsp.vdawpack'),opt);
 check(res.ok&&qa.P.voiceEngine==='accelerated','engine lost on load');
 return {fftError,peakError,pcmError,engine:qa.P.voiceEngine};
}));
if(errors.length)throw Error(errors.join('\n'));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
