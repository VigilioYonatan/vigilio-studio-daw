// Integration checks on the application's actual Web Audio graph.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const expose=html=>html.replace('window.VigilioDAW={',
 'window.fxTest={P:()=>P,UI,startPlayback,stopPlayback,playbackState,get monitoring(){return !!tuneMonitor},voiceTake:typeof voiceTake==="function"?voiceTake:null,scheduleColourDevicesForTrack,addedRenderLatencyFrames,makeDefaultDevice,connectDeviceChain,getDeviceLatencyMs,releaseMonitorDevices,prepareProductionFx,describeTrackAutomation,renderDeviceChain,setDockMode,DEVICE_AUTOMATION};window.VigilioDAW={');

async function audioCases(legacyOnly){
 const T=window.fxTest;
 function check(ok,label,data=''){if(!ok)throw Error(label+' '+JSON.stringify(data));}
 const power=(x,i=0,n=x.length-i)=>10*Math.log10(x.subarray(i,i+n).reduce((s,v)=>s+v*v,0)/n+1e-15);
 async function render(type,params={},opts={}){
  const {sr=48000,hz=1000,amp=.5,ratio=.5,input,live=false,sc}=opts;
  const len=sr/2,ctx=new OfflineAudioContext(2,len,sr);
  const d=T.makeDefaultDevice(type);
  if(opts.legacy)d.params={};
  Object.assign(d.params,params);
  const track={id:'a',devices:[d],kind:'audio',automation:{}},project={tracks:[track,{id:'b',kind:'audio',devices:[]}]};
  await T.prepareProductionFx(ctx,project,true);
  function src(fn){
   const s=ctx.createBufferSource(),buf=ctx.createBuffer(2,len,sr),x=buf.getChannelData(0),y=buf.getChannelData(1);
   for(let i=0;i<len;i++){
    x[i]=fn?fn(i):amp*Math.cos(i*2*Math.PI*hz/sr);y[i]=x[i]*ratio;
   }
   s.buffer=buf;s.start();return s;
  }
  const map=new Map(),s=src(input),key=sc?src(sc):null;
  T.connectDeviceChain(ctx,track,s,ctx.destination,{project,devMap:map,offline:!live,registerLive:false,sidechainInput:()=>key});
  const nd=map.get(d.id);check(nd,'Missing node '+type);
  if(opts.midi){
   const m=project.tracks[1];m.kind='serum';m.mute=true;
   const base=T.P(),c=base.clips.find(c=>c.track===1&&c.kind==='midi');
   const proj={...base,tracks:project.tracks,clips:[{...c,id:'guide',track:1,start:0,len:1,notes:[{p:64,s:0,d:12,v:1}]}]};
   T.scheduleColourDevicesForTrack(ctx,proj,track,0,{devMap:map},0,1,0,new Map(),0);
  }
  let failure;
  const proc=nd.spectralCore||nd.linear;
  if(proc)proc.onprocessorerror=e=>{failure=[e.message,e.lineno,e.colno];};
  const out=await ctx.startRendering(),x=out.getChannelData(0),y=out.getChannelData(1);
  check(!failure,'Worklet '+type,failure);
  check(x.every(Number.isFinite)&&y.every(Number.isFinite),'Nonfinite '+type);
  const db=power(x,sr*.4)-power(s.buffer.getChannelData(0),sr*.4);
  return {x,y,db,d,raw:s.buffer.getChannelData(0)};
 }
 const source={audioKey:1,audioKeyId:'b'};
 const stats=[];
 const freq=(z,sr=48000,start=.25,end=.48)=>{
  let sum=0,first,last;
  for(let j=Math.ceil(start*sr);j<end*sr;j++)if(z[j-1]<0&&z[j]>=0){
   const f=j-z[j]/(z[j]-z[j-1]);first??=f;last=f;sum++;
  }
  return (sum-1)*sr/(last-first);
 };
 const old=await render('vocoder',{...source},{sc:i=>.25*Math.sin(.09*i)});
 if(legacyOnly)return Array.from(old.x);
 for(const sr of [44100,48000,96000]){
  for(const type of ['tune','harmony','doubler','vocalalign','vocalclean','denoise','dereverb','vocoder']){
   const z=await render(type,{...source,mix:0},{sr,sc:i=>0,input:i=>i===0?1:.2*Math.cos(.02*i)});
   const key={id:'b',kind:'audio'},t={id:'a',kind:'audio',devices:[z.d]};
   const delay=Math.round(T.getDeviceLatencyMs(z.d,{tracks:[t,key]},t,sr)*sr/1000);
   check(z.x.every((x,i)=>Math.abs(x-(z.raw[i-delay]||0))<.000002),'neutral '+type,[sr,delay,z.x.indexOf(Math.max(...z.x))]);
  }
  const fixed=await render('tune',{strength:100,speed:0,human:0,dead:0},{sr,hz:431});
  const harmony=await render('harmony',{sourceMode:0,scale:1,voices:1,mix:100,glide:1,degree:2},{sr,hz:261.63});
  const a=freq(fixed.x,sr),b=freq(harmony.x,sr);
  stats.push({sr,tune:a,third:b});
  check(Math.abs(a-440)<1,'tune',a);check(Math.abs(b-329.63)<1,'harmony',b);
 }
 const chord=await render('harmony',{sourceMode:1,root:0,chord:1,voices:1,mix:100,glide:0},{hz:261.63});
 check(Math.abs(freq(chord.x)-311.13)<1,'minor chord',freq(chord.x));
 const midi=await render('harmony',{sourceMode:2,midiTrack:1,midiTrackId:'b',voices:1,mix:100,glide:0},{hz:261.63,midi:true});
 check(Math.abs(freq(midi.x)-329.63)<1,'MIDI',freq(midi.x));
 const tone=i=>.4*Math.sin(2*Math.PI*220*i/48000);
 const pulses=i=>((i%4800)<600?.4:0)*Math.sin(.15*i);
 const guide=i=>pulses(i),lead=await render('vocalalign',source,{input:i=>i<1920?0:pulses(i-1920),sc:guide});
 const peakLag=lead.x.findIndex((x,i)=>i>=17000&&Math.abs(x)>.1);
 check(Math.abs(peakLag-17280)<50,'align',peakLag);
 const click=await render('vocalclean',{click:100,plosive:0,breath:0},{input:i=>i===5000?.95:0});
 check(Math.abs(click.x[5144])<.001,'click');
 const double=await render('doubler',{mix:100},{input:tone});
 check(double.x.some((x,i)=>Math.abs(x-double.y[i])>.05),'spread');
 let seed=73;
 const rnd=()=>2*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-1;
 const noise=await render('denoise',{threshold:-46},{input:()=>rnd()*.006});
 check(noise.db< -5,'noise',noise.db);
 const tail=await render('dereverb',{late:90},{input:i=>tone(i)*Math.exp(-i/4800)});
 const late=power(tail.x,16500,4000)-power(tail.raw,16500-2048,4000);
 check(late< -2,'tail',late);
 const shifted=await render('vocoder',{...source,formant:12,resolution:4096,detail:3},{hz:1500,sc:i=>.4*Math.sin(i*2*Math.PI*750/48000)});
 const unshifted=await render('vocoder',{...source,resolution:4096,detail:3},{hz:1500,sc:i=>.4*Math.sin(i*2*Math.PI*750/48000)});
 check(shifted.db>unshifted.db+18,'vocoder shift',[shifted.db,unshifted.db]);
 return {stats,ref:Array.from(old.x),late,noise:noise.db,peakLag};
}
async function run(){
 const browser=await chromium.launch({args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(browser,1366,768,false);
  const load=async html=>{
   await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:expose(html)}));
   await p.reload();await p.waitForFunction(()=>window.fxTest&&window.__vdIdbRestored);await settle(p);
   await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  };
  let old;
  if(process.env.VD_COMPARE_INDEX){
   await load(fs.readFileSync(process.env.VD_COMPARE_INDEX,'utf8'));
   old=await p.evaluate(audioCases,true);
  }
  await load(fs.readFileSync(__dirname+'/../index.html','utf8'));
  const {ref,stats,...rest}=await p.evaluate(audioCases,false);console.table(stats);console.log(rest);
  if(old){assert.deepEqual(ref,old);console.log('Legacy vocoder matches');}
  await p.evaluate(()=>{
   const t=fxTest.P().tracks[1];fxTest.UI.selTrack=1;
   t.devices=['tune','harmony','doubler','vocalalign','denoise','dereverb','vocalclean','vocoder'].map(fxTest.makeDefaultDevice);
   fxTest.setDockMode('chain');fxTest.renderDeviceChain();
  });
  const root=p.locator('#vdChainHost');
  const panels=root.locator('.vd-vocal');
  assert.equal(await panels.count(),8);
  for(const [width,height] of [[390,844],[1366,768]]){
   await p.setViewportSize({width,height});await settle(p);
   const widths=await panels.evaluateAll(els=>els.map(el=>[el.clientWidth,el.scrollWidth]));
   console.log(width,widths);assert(widths.every(([w,s])=>w>0&&s<=w+2),'overflow');
  }
  await panels.nth(7).locator('select[data-devps]').selectOption('4096');
  await panels.nth(3).locator('select').selectOption('0');
  await panels.nth(1).locator('select[data-devps$=":sourceMode"]').selectOption('2');
  await panels.nth(1).locator('select[data-devps$=":midiTrack"]').selectOption('0');
  const cv=panels.first().locator('canvas');
  await cv.scrollIntoViewIfNeeded();
  await p.evaluate(async()=>{
   const t=fxTest.P().tracks[1];for(const d of t.devices.slice(1))d.on=false;
   await fxTest.startPlayback(0);
  });
  await p.waitForFunction(()=>fxTest.voiceTake(fxTest.P().tracks[1].devices[0]).samples.filter(s=>s.a).length>=3,null,{timeout:4000});
  await p.evaluate(()=>fxTest.stopPlayback(false));
  await cv.press('ArrowUp');
  if(process.env.VD_CAPTURE)await cv.screenshot({path:process.env.VD_CAPTURE+'/tune.png'});
  const proof=await p.evaluate(async()=>{
   const D=VigilioDAW,pack=await D.exportProjectPackage({quiet:true,forceBlobDownload:true,autoDownload:false,useSavePicker:false,incompletePolicy:'abort'});
   const result=await D.loadProjectPackage(new File([pack.blob],'voice.vdawpack'),{quiet:true,incompletePolicy:'abort'});
   const t=fxTest.P().tracks[1],ds=t.devices;
   return [result.ok,ds.length,ds[7].params.resolution,ds[1].params.sourceMode,ds[1].params.midiTrackId===fxTest.P().tracks[0].id,ds[3].params.audioKeyId===fxTest.P().tracks[0].id,t.automation['dev:'+ds[0].id+':trimCt']?.some(p=>p.v===.525)];
  });
  console.log(proof);assert.deepEqual(proof,[true,8,4096,2,true,true,true]);
  // Simulate an already-recording stream without querying a real microphone.
  await p.evaluate(async()=>{
   const T=fxTest,t=T.P().tracks[1];t.kind='audio';T.UI.selTrack=1;
   const ctx=vdGetMasterCtx(),src=ctx.createOscillator(),bus=ctx.createMediaStreamDestination();
   await ctx.resume();src.connect(bus);src.start();
   T.playbackState.recStream=bus.stream;T.playbackState.recTrackIdx=1;T.playbackState.recording=true;
   T.setDockMode('chain');T.renderDeviceChain();
   window.restoreTest=()=>{T.playbackState.recording=false;src.stop();bus.stream.getTracks().forEach(t=>t.stop());};
  });
  const listen=root.locator('[data-tune-monitor]');
  await listen.click();await p.waitForFunction(()=>fxTest.monitoring);
  await p.waitForFunction(()=>document.querySelector('[data-tune-monitor]').textContent.includes('Apagar'));
  await p.evaluate(()=>restoreTest());
  await p.waitForFunction(()=>!fxTest.monitoring);
  assert.deepEqual(errors,[]);console.log('Vocal production OK');
 }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
