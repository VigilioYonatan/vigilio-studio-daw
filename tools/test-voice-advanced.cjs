// Integration checks on the application's actual Web Audio graph.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const expose=html=>html.replace('window.VigilioDAW={',
 'window.fxTest={P:()=>P,UI,enabledGlueKeys,makeDefaultDevice,connectDeviceChain,getDeviceLatencyMs,releaseMonitorDevices,prepareProductionFx,describeTrackAutomation,renderDeviceChain,setDockMode,DEVICE_AUTOMATION};window.VigilioDAW={');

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
  const proc=nd.spectralCore||nd.comp;
  if(proc)proc.onprocessorerror=e=>{failure=[e.message,e.lineno,e.colno];};
  const out=await ctx.startRendering(),x=out.getChannelData(0),y=out.getChannelData(1);
  check(!failure,'Worklet '+type,failure);
  check(x.every(Number.isFinite)&&y.every(Number.isFinite),'Nonfinite '+type);
  const db=power(x,sr*.4)-power(s.buffer.getChannelData(0),sr*.4);
  return {x,y,db,d,raw:s.buffer.getChannelData(0)};
 }
 const ref=[];
 for(const [type,params] of [
  ['gate',{threshold:-36,floorDb:-48,attack:2,release:90,hpf:80}],
  ['deesser',{freq:6200,threshold:-24,amount:55,mode:'split',listen:false}],
  ['rider',{targetDb:-18,rise:3,cut:6,response:180,floorDb:-54,mix:100,read:0,writtenDb:0}]
 ]){
  const {x}=await render(type,params,{legacy:true,input:i=>.5*Math.sin(i*.8)*(i<4800?1:.01)});
  ref.push(Array.from(x));
 }
 if(legacyOnly)return ref;
 const gate={threshold:-20,attack:.5,release:15,holdMs:0,hysteresis:0,hpf:20};
 const key=i=>Math.cos(i*.45)*(i<4800?.4:.056);
 const closed=await render('gate',gate,{sc:key});
 const held=await render('gate',{...gate,holdMs:150},{sc:key});
 const stable=await render('gate',{...gate,hysteresis:9},{sc:key});
 const exp=await render('gate',{...gate,expand:100,expRatio:2},{sc:key});
 check(closed.db<-45&&held.db<-45&&stable.db>-.01,'hysteresis',[closed.db,held.db,stable.db]);
 check(power(held.x,8000,1200)>power(closed.x,8000,1200)+25,'hold');
 check(exp.db<-4&&exp.db>-6,'expansion',exp.db);
 for(const sr of [44100,48000,96000]){
  const pulse=Math.round(.1*sr);
  const {x,d}=await render('gate',{...gate,lookahead:5},{sr,input:i=>i===pulse?.5:0});
  const shift=Math.round(T.getDeviceLatencyMs(d,null,null,sr)*sr/1000);
  check(shift===Math.round(sr*.005)&&x.findIndex(v=>Math.abs(v)>.1)===pulse+shift,'PDC',sr);
  const branch=lookahead=>({vol:.5,devices:[{...T.makeDefaultDevice('gate'),params:{...gate,lookahead,adaptive:true,expand:100,expRatio:1}}]});
  const mix=await render('rack',{chains:[branch(0),branch(5)]},{sr});
  const same=await render('rack',{chains:[branch(5),branch(5)]},{sr});
  check(mix.x.every((v,i)=>i<sr*.1||Math.abs(v-same.x[i])<1e-6),'parallel gate '+sr);
 }
 const sibilance={amount:100,threshold:-32,range:10,tracking:100,q:4};
 const high=await render('deesser',sibilance,{hz:9100});
 const fixed=await render('deesser',{...sibilance,tracking:0},{hz:9100});
 const bass=await render('deesser',sibilance,{hz:350});
 check(high.db<-8&&high.db>=-10.01&&fixed.db>high.db+5&&Math.abs(bass.db)<.01,'tracking',[high.db,fixed.db,bass.db]);
 const composite=i=>.3*Math.sin(2*Math.PI*6200*i/48000)+.3*Math.cos(i*.02);
 const sel=await render('deesser',sibilance,{input:composite});
 const wide=await render('deesser',{...sibilance,mode:'wide'},{input:composite});
 check(sel.db>wide.db+5,'selective',[sel.db,wide.db]);
 const vocal={rise:10,cut:12,response:35};
 const air=await render('rider',{...vocal,breath:100},{hz:9000,amp:.03});
 const dry=await render('rider',vocal,{hz:9000,amp:.03});
 check(dry.db>9&&air.db<1,'air protection',[dry.db,air.db]);
 const words=i=>(i<12000?.35:.04)*Math.cos(.08*i);
 const phrase=await render('rider',{...vocal,phrase:100},{input:words});
 const syllable=await render('rider',vocal,{input:words});
 check(phrase.db<syllable.db-5,'phrase smoothing',[phrase.db,syllable.db]);
 const backing={...vocal,follow:100,refDb:-18};
 const follow=await render('rider',backing,{sc:i=>Math.SQRT2*10**(-24/20)*Math.cos(i*.45),amp:.17});
 const idle=await render('rider',backing,{sc:()=>0,amp:.17});
 check(Math.abs(follow.db-idle.db+6)<.6,'instrument reference',[follow.db,idle.db]);
 check((await render('rider',backing,{sc:key,amp:0})).x.every(v=>v===0),'reference leak');
 for(const [type,params] of [['gate',{...gate,lookahead:3}],['deesser',sibilance],['rider',backing]]){
  const a=await render(type,params),b=await render(type,params,{live:true});
  check(a.x.every((v,i)=>v===b.x[i]),'graph parity '+type);
  const targets=T.describeTrackAutomation({devices:[a.d]});
  for(const k of Object.keys(T.DEVICE_AUTOMATION[type]))check(targets.some(t=>t.id==='dev:'+a.d.id+':'+k),'missing '+type+' '+k);
 }
 return {ref,report:{gate:closed.db,expansion:exp.db,tracking:high.db,bass:bass.db,air:air.db,phrase:phrase.db,reference:follow.db}};
}
// Offline rendering may finish before a MessagePort task is dispatched.
// Exercise the actual processor and its message handler at fixed block boundaries.
function auditionNull(html){
 const source=html.slice(html.indexOf(' const voiceFields='),html.indexOf('const stripStages='))+
  html.slice(html.indexOf(' function registerVoiceDynamics('),html.indexOf(' function registerVigilioSpectral('));
 const processors={};
 require('node:vm').runInNewContext(source+'\nregisterVoiceDynamics(voiceFields)',{
  AudioWorkletProcessor:class{constructor(){this.port={};}},sampleRate:48000,
  registerProcessor:(name,C)=>{processors[name]=C;}
 });
 for(const name of ['vigilio-gate','vigilio-deesser']){
  const C=processors[name],options={processorOptions:{delayFrames:0}};
  const effect=new C(options),delta=new C(options);
  const p=Object.fromEntries(C.parameterDescriptors.map(f=>[f.name,[f.defaultValue]]));
  const block=()=>[new Float32Array(128),new Float32Array(128)];
  const input=block(),output=block(),difference=block();
  let peak=0;
  for(let k=0;k<100;k++){
   if(k===10||k===90)delta.port.onmessage({data:k===10?-1:0});
   for(let i=0;i<128;i++){
    const j=i+128*k;
    input[0][i]=(k<20?.5:.005)*Math.sin(j*.81);
    input[1][i]=(k<20?.2:.002)*Math.cos(j*.05);
   }
   effect.process([input],[output],p);
   delta.process([input],[difference],p);
   for(let ch=0;ch<2;ch++)for(let i=0;i<128;i++){
    if(k>=10&&k<90){
     assert(Math.abs(output[ch][i]+difference[ch][i]-input[ch][i])<1e-6,name+' Delta');
     peak=Math.max(peak,Math.abs(difference[ch][i]));
    }else assert.equal(output[ch][i],difference[ch][i]);
   }
  }
  assert(peak>.001,name+' audible difference');
 }
}
async function run(){
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(browser,1366,768,false);
  const load=async html=>{
   await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:expose(html)}));
   await p.reload();await p.waitForFunction(()=>window.fxTest&&window.__vdIdbRestored);
   await p.waitForTimeout(350);
   await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  };
  const baseline=process.env.VD_COMPARE_INDEX;
  let old;
  if(baseline){
   await load(fs.readFileSync(baseline,'utf8'));
   old=await p.evaluate(audioCases,true);
  }
  const html=fs.readFileSync(__dirname+'/../index.html','utf8');
  auditionNull(html);
  await load(html);
  if(old)await p.evaluate(()=>{window.compareLegacy=true;});
  const {ref,report}=await p.evaluate(audioCases,false);
  console.log('Chromium DSP',report);
  if(old){
   const differences=ref.map((row,j)=>Math.max(...row.map((v,i)=>Math.abs(v-old[j][i]))));
   console.log('Legacy max absolute difference',differences);
   assert(differences.every(v=>v<1e-6));
  }
  await p.evaluate(()=>{
   const t=fxTest.P().tracks[0];fxTest.UI.selTrack=0;
   t.devices=['gate','deesser','rider'].map(fxTest.makeDefaultDevice);
   fxTest.setDockMode('chain');fxTest.renderDeviceChain();
  });
  await settle(p);
  const root=p.locator('#vdChainHost');
  await root.locator('[data-dyn-option$=":adaptive"]').first().selectOption('0');
  assert.equal(await root.locator('[data-voicepanel]').count(),1);
  await root.locator('[data-dyn-option$=":adaptive"]').first().selectOption('1');
  await root.locator('[data-dyn-option$=":lookahead"]').selectOption('5');
  await root.locator('[data-devps$=":mode"]').selectOption('wide');
  for(const key of await root.locator('[data-gluekey]').all())await key.selectOption({index:1});
  const routed=await p.evaluate(()=>{
   const P=fxTest.P(),t=P.tracks[0];
   return [fxTest.enabledGlueKeys(P,t).size,t.devices[0].params.audioKeyId===P.tracks[t.devices[2].params.audioKey]?.id];
  });
  assert.deepEqual(routed,[1,true]);
  await p.evaluate(async()=>{
   const ctx=new AudioContext({sampleRate:48000});
   await ctx.resume();
   const t=fxTest.P().tracks[0],s=ctx.createOscillator(),out=ctx.createGain(),map=new Map();
   out.gain.value=0;out.connect(ctx.destination);
   await fxTest.prepareProductionFx(ctx,fxTest.P());
   fxTest.connectDeviceChain(ctx,t,s,out,{project:fxTest.P(),devMap:map});
   s.frequency.value=7400;s.start();window.live246={ctx,s,map};
  });
  await p.waitForFunction(()=>[...document.querySelectorAll('#vdChainHost [data-voice-meter]+output')].filter(el=>el.textContent!=='— dB').length===2);
  const delta=root.locator('[data-help="dev_deesser"] [data-dyn-listen="-1"]');
  await delta.focus();
  await p.keyboard.down('Enter');assert(await delta.evaluate(e=>e.classList.contains('listening')));
  await p.keyboard.up('Enter');assert(!await delta.evaluate(e=>e.classList.contains('listening')));
  await p.evaluate(async()=>{live246.s.stop();fxTest.releaseMonitorDevices(live246.map);await live246.ctx.close();});
  if(process.env.VD_CAPTURE){
   await root.evaluate(el=>{
    const shot=document.createElement('div');shot.id='proof';
    shot.style='position:fixed;z-index:9999999;top:0;left:0;display:flex;gap:12px;background:#10141d;padding:10px;align-items:flex-start';
    for(const node of el.querySelectorAll('[data-voicepanel],.vd-colour-device')){
     const clone=node.cloneNode(true);
     if(clone.querySelector('canvas'))clone.querySelector('canvas').getContext('2d').drawImage(node.querySelector('canvas'),0,0);
     clone.style.width=node.clientWidth+'px';shot.append(clone);
    }
    document.body.append(shot);
   });
   const clip=await p.locator('#proof').boundingBox();
   assert(clip?.width>700&&clip.height>200);
   await p.screenshot({clip,path:process.env.VD_CAPTURE+'.png'});
   await p.locator('#proof').evaluate(el=>el.remove());
  }
  for(const [width,height] of [[390,844],[1366,768]]){
   await p.setViewportSize({width,height});await settle(p);
   const widths=await root.locator('[data-voicepanel],.vd-colour-device').evaluateAll(els=>els.map(el=>[el.clientWidth,el.scrollWidth]));
   console.log('Widths',width,widths);
   assert(widths.length===3&&widths.every(([w,s])=>w>0&&s<=w+2),'device horizontal overflow');
  }
  const saved=await p.evaluate(async()=>{
   const D=VigilioDAW,pack=await D.exportProjectPackage({quiet:true,forceBlobDownload:true,autoDownload:false,useSavePicker:false,incompletePolicy:'abort'});
   const result=await D.loadProjectPackage(new File([pack.blob],'advanced.vdawpack'),{quiet:true,incompletePolicy:'abort'});
   const [gate,ess,rider]=fxTest.P().tracks[0].devices.map(d=>d.params);
   return [result.ok,gate.adaptive,gate.lookahead,ess.mode,rider.audioKeyId===gate.audioKeyId];
  });
  assert.deepEqual(saved,[true,true,5,'wide',true]);assert.deepEqual(errors,[]);
  console.log('Voice advanced OK',saved);
 }catch(e){console.error(errors);throw e;}finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
