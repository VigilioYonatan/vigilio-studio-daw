// Integration checks on the application's actual Web Audio graph.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const expose=html=>html.replace('window.VigilioDAW={',
 'window.fxTest={P:()=>P,UI,eqPeaks:typeof eqPeaks!=="undefined"?eqPeaks:null,addedRenderLatencyFrames,makeDefaultDevice,connectDeviceChain,getDeviceLatencyMs,releaseMonitorDevices,prepareProductionFx,describeTrackAutomation,renderDeviceChain,setDockMode,DEVICE_AUTOMATION};window.VigilioDAW={');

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
  const track={id:'a',devices:[d],kind:'audio',automation:{}},project={tracks:[track]};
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
  let failure;
  const proc=nd.spectralCore||nd.linear;
  if(proc)proc.onprocessorerror=e=>{failure=[e.message,e.lineno,e.colno];};
  const out=await ctx.startRendering(),x=out.getChannelData(0),y=out.getChannelData(1);
  check(!failure,'Worklet '+type,failure);
  check(x.every(Number.isFinite)&&y.every(Number.isFinite),'Nonfinite '+type);
  const db=power(x,sr*.4)-power(s.buffer.getChannelData(0),sr*.4);
  return {x,y,db,d,raw:s.buffer.getChannelData(0)};
 }
 const ref=[];
 const bell={t:'peaking',on:true,g:-8,q:2,f:1500,tg:'M'};
 const eq={bands:[bell]};
 for(const [type,params] of [['dyneq',{b1freq:1500,b1range:-7}],['eq8',eq]]){
  const {x}=await render(type,params,{hz:1500});
  ref.push(Array.from(x));
 }
 if(legacyOnly)return ref;
 const linear={...eq,phaseMode:'linear'},stats=[];
 for(const sr of [44100,48000,96000]){
  const delay=sr>=80000?4096:2048;
  for(const [type,p] of [['resonance',{depth:0}],['eq8',{...linear,bands:[{...bell,g:0}]}]]){
   const z=await render(type,p,{sr,ratio:-1,input:i=>i===0?1:.3*Math.sin(.43*i)});
   const latency=Math.round(T.getDeviceLatencyMs(z.d,null,null,sr)*sr/1000);
   const project={tracks:[{devices:[z.d],kind:'audio',id:'t'}]};
   check(T.addedRenderLatencyFrames(project,sr)===delay,'export trim '+type);
   check(latency===delay,'latency '+type,latency);
   check(z.x.every((v,i)=>Math.abs(v-(z.raw[i-delay]||0))<1e-6&&Math.abs(v+z.y[i])<1e-6),'unity '+type,sr);
   const branch=d=>({vol:.5,devices:d?[d]:[]});
   const rack=await render('rack',{chains:[branch(z.d),branch()]},{sr});
   const unprocessed=await render('rack',{chains:[branch(),branch()]},{sr});
   check(rack.x.every((v,i)=>Math.abs(v-(unprocessed.x[i-delay]||0))<.00002),'rack '+type,sr);
  }
  const center=await render('eq8',linear,{sr,hz:1500});
  check(Math.abs(center.db+8)<.25,'bell response',center.db);
  for(const offset of [0,127,Math.floor(delay*.62)]){
  const impulse=await render('eq8',linear,{sr,input:i=>i===delay+offset?1:0});
  let asymmetry=0;
  for(let k=1;k<delay;k++)asymmetry=Math.max(asymmetry,Math.abs(impulse.x[delay*2+offset-k]-impulse.x[delay*2+offset+k]));
  check(asymmetry<.00001,'phase symmetry',asymmetry);
  }
  const test={lowHz:1000,highHz:5000,amount:100,depth:9,threshold:4};
  const cut=await render('resonance',test,{sr,ratio:-1,hz:2200});
  const skip=await render('resonance',test,{sr,hz:150});
  check(cut.db<-7&&cut.db>=-9.1&&Math.abs(skip.db)<.01,'selectivity',[cut.db,skip.db]);
  check(cut.x.every((v,i)=>Math.abs(v+cut.y[i])<1e-6),'stereo link');
  stats.push({sr,latency:delay,bell:center.db,cut:cut.db,outside:skip.db});
 }
 const onset=guard=>render('resonance',{guard,attack:1,amount:100,depth:12,threshold:3},{sr:48000,input:i=>i<4096?0:.3*Math.sin(i*2*Math.PI*2200/48000)});
 const startLevel=z=>z.x.slice(6144,6400).reduce((sum,x)=>sum+x*x,0);
 const clear=startLevel(await onset(100)),soft=startLevel(await onset(0));
 check(clear>soft*1.2,'transient protection',[clear,soft]);
 const ms=await render('eq8',{...linear,mode:'ms'},{ratio:-1,hz:1500});
 check(Math.abs(ms.db)<.001,'side leak',ms.db);
 for(const t of ['lowshelf','highshelf','lowpass','highpass','notch','bandpass']){
  for(const hz of [450,3100]){
   const params={bands:[{...bell,t}]};
   const a=await render('eq8',params,{hz}),b=await render('eq8',{...params,phaseMode:'linear'},{hz});
   check(Math.abs(a.db-b.db)<.1,'response '+t,[hz,a.db,b.db]);
  }
 }
 const dyn={b1freq:1200,b1q:4,b1under:-25,b1range:-7,b1threshold:-14,b1attack:1,b1lowRatio:3};
 const up=await render('dyneq',{...dyn,b1liftDb:6},{hz:1200,amp:.005});
 const down=await render('dyneq',{...dyn,b1liftDb:-6},{hz:1200,amp:.005});
 const floor=await render('dyneq',{...dyn,b1liftDb:6},{hz:1200,amp:.000001});
 check(up.db>5.8&&down.db< -5.8&&Math.abs(floor.db)<.01,'low range',[up.db,down.db,floor.db]);
 const key=hz=>i=>.7*Math.cos(i*2*Math.PI*hz/48000);
 const selected={...dyn,b1threshold:-20,b1keyHz:7000,b1keyQ:8};
 const hit=await render('dyneq',selected,{hz:1200,sc:key(7000)});
 const miss=await render('dyneq',selected,{hz:1200,sc:key(1200)});
 check(hit.db< -6.8&&Math.abs(miss.db)<.01,'independent detector',[hit.db,miss.db]);
 const bins=new Float32Array(2048).fill(-90);bins[100]=-22;bins[120]=-76;
 check(T.eqPeaks(bins,48000)[0].hz===1172,'FFT location');
 for(const [type,p] of [['eq8',linear],['dyneq',dyn],['resonance',{}]]){
  const actual=await render(type,p),live=await render(type,p,{live:true});
  check(actual.x.every((v,i)=>v===live.x[i]),'live/render '+type);
 }
 return {ref,stats};
}
async function run(){
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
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
  const {ref,stats}=await p.evaluate(audioCases,false);console.table(stats);
  if(old){assert.deepEqual(ref,old);console.log('Legacy EQ and dynamics match');}
  await p.evaluate(()=>{
   const t=fxTest.P().tracks[0];fxTest.UI.selTrack=0;
   t.devices=['eq8','dyneq','resonance'].map(fxTest.makeDefaultDevice);
   fxTest.setDockMode('chain');fxTest.renderDeviceChain();
  });
  const root=p.locator('#vdChainHost');
  await root.locator('[data-eqphase]').selectOption('linear');
  assert(await root.locator('[data-eqdyn]').isDisabled());
  await root.locator('[data-eqfft]').selectOption('4096');
  assert.equal(await root.locator('[data-devp$=":b1liftDb"]').count(),1);
  assert.equal(await root.locator('[data-res-meter] i').count(),32);
  for(const [width,height] of [[390,844],[1366,768]]){
   await p.setViewportSize({width,height});await settle(p);
   const widths=await root.locator('.vd-eq-wrap,[data-dyn],[data-voicepanel]').evaluateAll(els=>els.map(el=>[el.clientWidth,el.scrollWidth]));
   console.log('Widths',width,widths);
   for(const panel of ['[data-dyn]','[data-voicepanel]']){
    const knob=root.locator(panel+' [data-devp]').last();
    await knob.scrollIntoViewIfNeeded();
    assert(await knob.evaluate(el=>{
     const b=el.getBoundingClientRect(),hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
     return el.contains(hit)||hit?.contains(el);
    }),'Bottom control unreachable '+panel+' at '+width);
   }
   assert(widths.length===3&&widths.every(([w,s])=>w>0&&s<=w+2),'overflow');
  }
  if(process.env.VD_CAPTURE){

   const panels=root.locator('.vd-eq-wrap,[data-dyn],[data-voicepanel]');
   for(let i=0;i<3;i++)await panels.nth(i).screenshot({path:process.env.VD_CAPTURE+'/panel'+i+'.png',timeout:3000});

  }
  const saved=await p.evaluate(async()=>{
   const D=VigilioDAW,pack=await D.exportProjectPackage({quiet:true,forceBlobDownload:true,autoDownload:false,useSavePicker:false,incompletePolicy:'abort'});
   const result=await D.loadProjectPackage(new File([pack.blob],'spectral.vdawpack'),{quiet:true,incompletePolicy:'abort'});
   const [eq,dyn,res]=fxTest.P().tracks[0].devices.map(d=>d.params);
   return [result.ok,eq.phaseMode,eq.fftSize,dyn.b1liftDb,res.depth];
  });
  assert.deepEqual(saved,[true,'linear',4096,0,6]);
  await p.evaluate(()=>{
   const sr=48000,signal=f=>Float32Array.from({length:sr},(_,i)=>.4*Math.sin(2*Math.PI*i*f/sr));
   const x=signal(300),y=signal(450),A=[x,x],B=[y,y];
   const same=VigilioReferenceLab.spectralSlice([A,A],sr,[1,1]),apart=VigilioReferenceLab.spectralSlice([A,B],sr,[1,1]);
   if(same[3].score<.95||apart.some(x=>x.score>.1))throw Error('masking');
   VigilioReferenceLab.open({start:0,offset:0,length:1,reference:{name:'test',sr,channels:A},
    sources:[{name:'A',i:0},{name:'B',i:1}],stems:async()=>({pair:[A,A],sr}),mix:async()=>({chans:B,report:{clippedSamples:0}})});
  });
  const dialog=p.locator('#vdMatchLab');
  await dialog.locator('[data-render]').click();
  const cell=dialog.locator('[data-heat] [role=slider]').first();
  await cell.press('End');await cell.press('Enter');
  assert.equal(await dialog.locator('[data-window]').inputValue(),'1');
  await dialog.locator('summary').click();await dialog.locator('[data-check]').click();
  await dialog.locator('[data-mask] [role=slider]').first().waitFor();
  assert.match(await dialog.locator('[data-mask] output').innerText(),/100 %/);
  if(process.env.VD_CAPTURE)await p.screenshot({path:process.env.VD_CAPTURE+'/lab.png'});
  await p.setViewportSize({width:390,height:844});await settle(p);
  assert(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+2),'Reference Lab overflow');
  await p.setViewportSize({width:1366,height:768});
  await dialog.locator('[data-close]').click();
  await p.waitForSelector('#vdMatchLab',{state:'detached'});
  const proof=await p.evaluate(async()=>{
   const D=VigilioDAW,P=fxTest.P();
   P.clips=P.clips.filter(c=>c.track===0&&c.start===0);
   const t=P.tracks[0],saved=t.devices,eq=fxTest.makeDefaultDevice('eq8'),res=fxTest.makeDefaultDevice('resonance');
   eq.params.phaseMode='linear';res.params.depth=0;
   for(const b of eq.params.bands)b.on=false;
   const render=async devices=>{
    t.devices=devices;
    const opts={mode:'track',onlyTrackIdx:0,includeReturns:false,tailSec:.1};
    return (await D.renderMasterAudioBuffer(32,48000,opts)).chans[0];
   };
   P.renderSeed=73;const a=await render([]),b=await render([eq,res]),c=await render([]);
   let peak=0,error=0;
   for(let i=0;i<a.length;i++){peak=Math.max(peak,Math.abs(a[i]));error=Math.max(error,Math.abs(a[i]-b[i]));}
   t.devices=saved;
   const lagError=[-2,-1,0,1,2].map(l=>Math.sqrt(a.reduce((m,x,i)=>m+(x-(b[i+l]||0))**2,0)/a.length));
   return {lagError,repeat:a.reduce((m,x,i)=>Math.max(m,Math.abs(x-c[i])),0),peak,error,same:a.length===b.length};
  });
  console.log('Track render',proof);
  assert(proof.same&&proof.peak>.01&&proof.error<.00025&&proof.repeat<1e-5&&proof.lagError[2]<1e-6&&proof.lagError.indexOf(Math.min(...proof.lagError))===2,'track delay compensation');
  await p.evaluate(()=>{document.getElementById('vdReferenceLab').click();});
  const mask=p.locator('#vdMatchLab [data-mask]');
  await mask.locator('summary').click();
  await p.locator('#vdMatchLab input[type=number]').last().fill('1');
  await mask.locator('[data-check]').click();
  await p.waitForFunction(()=>document.querySelector('#vdMatchLab [data-check]')?.disabled===false);
  console.log('Track masking',await mask.locator('output').innerText());
  assert.equal(await mask.locator('[role=slider]').count(),10);
  await p.locator('#vdMatchLab [data-close]').click();
  await p.waitForSelector('#vdMatchLab',{state:'detached'});
  assert.deepEqual(errors,[]);console.log('Spectral tests OK');
 }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
