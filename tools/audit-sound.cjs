// node tools/audit-sound.cjs [--strict] [--example] with Playwright and Chromium installed.
// Reports observations, not a quality score. --strict also fails on open DSP findings.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require(process.env.VD_PW||'playwright');
const root=path.join(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8').replace(/\r/g,'');

async function measure(example){
 const app=window.VigilioDAW, synth=window.s3SerumApi;
 const {table,graphFor}=window.auditOsc;
 const {makeDefaultDevice,synthPadPcm}=window.auditApp;
 const defaults=Object.fromEntries(Object.entries(synth.D).map(([k,d])=>[k,d.val]));
 const sr=48000;
 const db=x=>20*Math.log10(Math.max(1e-12,x));
 const round=x=>{
  if(!Number.isFinite(x))throw Error('Non-finite measurement');
  return Number(x.toFixed(4));
 };
 function rms(pcm,from=0,to=pcm.length){
  let sum=0;
  for(let i=from;i<to;i++)sum+=pcm[i]**2;
  return Math.sqrt(sum/(to-from));
 }
 function difference(a,b){
  if(a.length!==b.length)throw Error('Mismatched lengths');
  return rms(a.map((x,i)=>x-b[i]));
 }
 function amplitude(pcm,f){
  let re=0,im=0;
  for(let i=sr/5;i<sr*.6;i++){
   const phase=2*Math.PI*f*i/sr;
   re+=pcm[i]*Math.cos(phase);im+=pcm[i]*Math.sin(phase);
  }
  return Math.hypot(re,im)*2/(sr*.4);
 }
 const findings=[];
 const check=(ok,detail)=>{if(!ok)findings.push(detail);};
 const lab={};
 for(const name of ['measureFxEngine','measureMasterEngine','measureEngineIntegrity']){
  const rows=await app[name]();
  lab[name]={checks:rows.length,failed:rows.filter(r=>!r.pass)};
 }
 lab.synth=await synth.diagnostics();
 async function oscillate(o,hq,prime,rate){
  const c=new OfflineAudioContext(1,rate/4,rate);
  const patch={...defaults,oscQuality:hq,[o+'wave']:0,[o+'mode']:0,[o+'warp']:0,
   [o+'pos']:67,[o+'oct']:0,[o+'semi']:0,[o+'fine']:0,[o+'pitch']:0,[o+'morphMode']:0};
  const previous=prime&&table(c,patch,o,0,96);
  const wave=table(c,patch,o,0,48);
  const src=c.createOscillator();
  src.setPeriodicWave(wave);
  src.frequency.value=440*2**((48-69)/12);
  src.connect(c.destination);src.start(0);
  return {pcm:(await c.startRendering()).getChannelData(0),sameTable:previous===wave};
 }
 const oscillators=[];
 for(const rate of [44100,48000,96000])for(const o of 'ABC')for(const hq of [0,1]){
  const cold=await oscillate(o,hq,false,rate),warm=await oscillate(o,hq,true,rate);
  const delta=difference(cold.pcm,warm.pcm)/rms(cold.pcm);
  oscillators.push({rate,o,hq,sameTable:warm.sameTable,relativeError:round(delta)});
  check(delta<1e-6,o+' WT '+rate+' Hz quality '+hq+' depends on preceding pitch');
 }
 const fxFilters=synth.productionControls().fxFiltType.map((name,i)=>{
  const c=new OfflineAudioContext(2,128,sr);
  const g=graphFor(c,{...defaults,fxFiltOn:1,fxFiltType:i});
  return [name,g.fxFilt.type];
 });
 check(fxFilters.length===synth.D.fxFiltType.max+1,'FX filter choices disagree with parameter range');
 async function effect(type,params={},freq=1000,peak=.3){
  const c=new OfflineAudioContext(2,sr,sr);
  const source=c.createOscillator(),gain=c.createGain();
  source.frequency.value=freq;gain.gain.value=peak;source.connect(gain);
  const d=makeDefaultDevice(type);Object.assign(d.params,params);
  app.connectDeviceChain(c,{devices:[d]},gain,c.destination,{offline:true,autoStopSec:1});
  source.start(0);
  const out=await c.startRendering();
  const left=out.getChannelData(0),right=out.getChannelData(1);
  if(!Number.isFinite(rms(left)+rms(right)))throw Error('Non-finite audio '+type);
  return round(db(rms(left,sr/2)/(peak/Math.SQRT2)));
 }
 const detectorDb={},defaultFxDb={};
 const quietGate=await effect('gate',{threshold:-6,floorDb:-48},1000,.05);
 const quietDeEsser=await effect('deesser',{threshold:-12,amount:80},6200,.05);
 check(quietGate<-45&&Math.abs(quietDeEsser)<.1,'Quiet signals below threshold');
 for(const type of ['eq8','comp','gate','deesser','sat','trans','trackfx','mb','shaper','util','amp','rack']){
  defaultFxDb[type]=await effect(type);
 }
 for(const threshold of [-36,-24,-18,-14,-12,-10,-6]){
  detectorDb[threshold]={
   gate:await effect('gate',{threshold,floorDb:-48},1000,.85),
   deesser:await effect('deesser',{threshold,amount:80},6200,.85)
  };
 }
 check(detectorDb[-6].gate>-3,'Gate does not open at -6 dB');
 check(detectorDb[-12].deesser<-.1,'De-Esser does not reduce at -12 dB');
 async function instrument(pluginId,params={},midi=60){
  const c=new OfflineAudioContext(2,sr,sr);
  app.triggerVInstNote(c,{kind:'vinst',id:'audit',pluginId,pluginParams:params},midi,110,.01,.7,c.destination,{offline:true});
  const out=await c.startRendering();
  if(!Number.isFinite(rms(out.getChannelData(0))+rms(out.getChannelData(1))))throw Error('Non-finite audio '+pluginId);
  return out.getChannelData(0);
 }
 const instruments={};
 for(const pid of ['vguitar','vwinds','vstrings','vkeys','vbass','vperc']){
  const pcm=await instrument(pid,{},pid==='vperc'?36:60);
  instruments[pid]=round(rms(pcm));
  check(instruments[pid]>0,'No signal '+pid);
 }
 const bass=gain=>instrument('vbass',{model:'synth',gain},45);
 const a=await bass(100),b=await bass(20);
 const bassChangeDb=[110,220,330].map(f=>round(db(amplitude(b,f)/amplitude(a,f))));
 check(Math.abs(bassChangeDb[1]-db(.2))<.1,'Bass synth gain leaves upper harmonics unchanged');
 const keysAttack={};
 for(const model of ['m1piano','brass','lead','accordion','strings']){
  const render=attack=>instrument('vkeys',{model,attack,keysAttackMode:true,chorus:0});
  keysAttack[model]=round(difference(await render(2),await render(400)));
  check(keysAttack[model]>0,'Attack has no effect on '+model);
 }
 // Run the native MCP operation against a disposable project, without a gateway or a commit.
 const {makeDefaultDrumRack,applyDrumKitDefinition,DRUM_KITS}=window.auditApp;
 const testRack=makeDefaultDrumRack();
 const mock={tracks:[{id:'drums',kind:'drum',name:'QA'}],drumRacks:{drums:testRack}};
 const testPad=testRack.find(p=>p.type==='kick');
 const framesFor=decay=>{
  window.auditPad(mock,{trackId:'drums',note:testPad.note,values:{decay}});
  if(testPad.decay!==decay)throw Error('MCP value not accepted');
  return synthPadPcm(testPad).length;
 };
 const drumMcp=[100,400].map(framesFor);
 check(framesFor(20)===882&&framesFor(1800)===79380,'Drum rack range');
 const drumKits=['dnb','half'].map(key=>{
  const kick=applyDrumKitDefinition(makeDefaultDrumRack(),DRUM_KITS[key]).find(p=>p.type==='kick');
  return {decay:kick.decay,frames:synthPadPcm(kick).length};
 });
 check(drumMcp[0]!==drumMcp[1],'drum.pad decay ignored on a fresh kick');
 check(drumKits[0].frames!==drumKits[1].frames,'Kit kick lengths ignore different decays');
 const drumFrames={};
 for(const type of ['kick','snare','hat']){
  drumFrames[type]=[1,2].map(dspVersion=>[100,400].map(decay=>synthPadPcm({type,decay,dspVersion}).length));
 }
 function arp(chord,mode){
  const d=makeDefaultDevice('midifx');
  Object.assign(d.params,{root:0,scale:'major',chord,arp:mode,arpOct:1,arpRate:.5,arpTiming:'grid'});
  return app.applyTrackMidiFx({devices:[d]},[{p:60,s:0,d:16,v:100}]).map(n=>n.p);
 }
 const arps={up:arp('triad','up'),random:arp('triad','random'),seventh:arp('seventh','random')};
 check(arps.random.join()!==arps.up.join(),'Random repeats up on C major triad');
 check(arps.random.join()===arp('triad','random').join(),'Unstable arpeggio');
 check(arps.random.slice(0,3).sort().join()==='60,64,67','Invalid permutation');
 // Confirm the WT probe through the synth's actual note/voice/render path.
 async function synthNote(prime,hq){
  const patch={...defaults,Aon:1,Bon:0,Con:0,subOn:0,noiseOn:0,oscQuality:hq,Auni:1,
   Apos:67,Awave:0,Awarp:0,Amode:0,Arand:0,Aphase:0,Apan:0,Aroute:0,Alevel:65,
   F1on:0,F2on:0,outputClean:1,release:20,glide:0,mono:0};
  const notes=[[8,6,48,100]];
  if(prime)notes.unshift([0,1,96,100]);
  const audio=await synth.render(patch,[],notes,120,1,[]);
  if(example){
   // Identical 1.25 s slots. Cut away the preceding note, keep the full test note and its release.
   const start=Math.round(audio.sampleRate*.95),length=Math.round(audio.sampleRate*1.25);
   if(audio.sampleRate!==44100)throw Error('Update WAV sample rate');
   exampleSlots.push(Array.from(audio.getChannelData(0).subarray(start,start+length)));
  }
  return audio.getChannelData(0).subarray(48510,70560);
 }
 const fullVoice=[],exampleSlots=[];
 for(const hq of [0,1]){
  const cold=await synthNote(false,hq),warm=await synthNote(true,hq);
  if(!rms(cold))throw Error('Silent synth reference');
  fullVoice.push(round(difference(cold,warm)/rms(cold)));
  check(fullVoice.at(-1)===0,'Synth render differs after high note, quality '+hq);
 }
 // Short trims must never let the material after the selected range through.
 const id='audit-trim',pcm=Float32Array.from({length:sr/5},(_,i)=>i<sr*.02?0:.5*Math.sin(2*Math.PI*660*i/sr));
 const sampler={useStarter:false,attack:2,loopOn:false,strictZones:true,
  zones:[{id,assetId:id,loKey:60,hiKey:60,rootMidi:60,trimStartPct:0,trimEndPct:.1}]};
 const media=app.getMediaPool();
 if(media.has(id))throw Error('Unexpected test media');
 media.set(id,{id,channels:[pcm],sr,duration:.2});
 let samplerRms;
 try{
  samplerRms={trimmed:round(rms(await instrument('vsampler',sampler),sr*.032,sr*.058)),
   outside:round(rms(await instrument('vsampler',sampler,61)))};
  for(const transpose of [-12,12,24]){
   const audio=await instrument('vsampler',{...sampler,transpose});
   check(rms(audio,sr*.012,sr*.08)<1e-5,'Sampler leaked at '+transpose+' semitones');
  }
  sampler.zones[0].trimEndPct=1;
  samplerRms.full=round(rms(await instrument('vsampler',sampler)));
 }finally{media.delete(id);}
 check(samplerRms.trimmed===0&&samplerRms.full>0&&samplerRms.outside===0,'Sampler leaks past short trim or has no reference');
 const {prepareProductionFx,scheduleShaperDevicesForTrack,scheduleColourChordPlan}=window.auditApp;
 async function routed(type,params){
  const c=new OfflineAudioContext(2,sr,sr),devMap=new Map();
  const dev=makeDefaultDevice(type);Object.assign(dev.params,params);
  const tr={id:'test',kind:'audio',devices:[dev]},key={id:'key',kind:'audio',devices:[]};
  const project={bpm:120,tracks:[tr,key],clips:[]};
  await prepareProductionFx(c,project,true);
  const input=c.createOscillator(),mod=c.createOscillator();
  input.type='sawtooth';input.frequency.value=110;mod.frequency.value=330;
  input.start();mod.start();
  app.connectDeviceChain(c,tr,input,c.destination,{project,offline:true,devMap,sidechainInput:()=>mod});
  const handle=devMap.get(dev.id);
  if(!handle)throw Error('Missing DSP handle '+type);
  if(type==='colour')scheduleColourChordPlan(handle,[[0,57,1],[0,60,1],[0,64,1]],0,sr,440);
  const output=(await c.startRendering()).getChannelData(0);
  if(!Number.isFinite(rms(output)))throw Error('Invalid '+type);
  return round(rms(output,sr/2));
 }
 const routedRms={
  combfb:await routed('combfb',{}),vocoder:await routed('vocoder',{audioKey:1,audioKeyId:'key'}),
  resonator:await routed('colour',{colourMode:'resonator'}),harmonic:await routed('colour',{colourMode:'harmonic'})
 };
 check(Object.values(routedRms).every(x=>x>0),'Routed effect silence');
 async function shaperTempo(change,tsNum=4,tsDen=4){
  const c=new OfflineAudioContext(2,sr*4,sr),devMap=new Map(),dev=makeDefaultDevice('shaper');
  dev.params.pts=[{x:0,y:0,c:0},{x:1,y:1,c:0}];
  const tr={id:'shape',kind:'audio',devices:[dev]},project={tracks:[tr],clips:[],bpm:120,tsNum:4,tsDen:4,
   tempoMap:[{bar:0,bpm:120,tsNum:4,tsDen:4},{bar:1,bpm:change,tsNum,tsDen}]};
  const input=c.createConstantSource();input.start();
  app.connectDeviceChain(c,tr,input,c.destination,{project,offline:true,devMap});
  scheduleShaperDevicesForTrack(c,project,tr,0,{devMap},[],0,2,0,{offline:true});
  const buf=(await c.startRendering()).getChannelData(0);
  return [.25,.5,.75].map(x=>round(buf[Math.round(sr*(2+x*60/change))]));
 }
 const shape={steady:await shaperTempo(120),slower:await shaperTempo(60),faster:await shaperTempo(180),compound:await shaperTempo(120,6,8)};
 check([shape.slower,shape.faster,shape.compound].every(points=>points.every((x,i)=>Math.abs(x-shape.steady[i])<.01)),'Shaper envelope fails to follow tempo changes');
 async function internal(name,values){
  const c=new OfflineAudioContext(2,sr,sr),src=c.createBufferSource();
  const g=graphFor(c,{...defaults,outputClean:1,fxDelayOn:1,delay:65,feedback:40,delayLink:0,delayTime:180,
   delayMode:0,fxBodeOn:1,bodeMix:100,bodeShift:30,bodeFeed:0,fxEqOn:1,eqMidFreq:850,eqMidGain:-9,...values},[name]);
  src.buffer=c.createBuffer(2,sr,sr);
  for(let ch=0;ch<2;ch++){
   const pcm=src.buffer.getChannelData(ch);
   for(let i=0;i<sr/10;i++)pcm[i]=.25*Math.sin(2*Math.PI*(ch?850:440)*i/sr);
  }
  src.connect(g.input);src.start();
  const out=await c.startRendering();
  const pcm=new Float32Array(sr*2);
  pcm.set(out.getChannelData(0));pcm.set(out.getChannelData(1),sr);
  if(!(rms(pcm)>0))throw Error('Silent test '+name);
  return pcm;
 }
 // Locate each wet impulse independently. Dry spikes at frame zero are intentionally excluded.
 async function echoes(bpm,link,transport=false){
  const c=new OfflineAudioContext(2,sr,sr);
  const g=graphFor(c,{...defaults,outputClean:1,fxDelayOn:1,delay:100,delayMode:0,delaySync:1,
   _tempoBpm:bpm,delayTime:250,delayR:375,delayLink:link,feedback:0},['DELAY'],transport?{transport,destination:c.destination}:null);
  const src=c.createBufferSource();src.buffer=c.createBuffer(2,10,sr);
  for(let ch=0;ch<2;ch++)src.buffer.getChannelData(ch)[0]=.7;
  src.connect(g.input);src.start();
  const out=await c.startRendering();
  return [0,1].map(ch=>out.getChannelData(ch).findIndex((x,i)=>i>64&&Math.abs(x)>1e-6));
 }
 const echoFrames=[await echoes(120,0),await echoes(120,1),await echoes(180,0),await echoes(120,1,true),await echoes(120,0,true)];
 const expected=[[12000,18000],[12000,12000],[8000,12000],[12000,12000],[12000,18000]];
 check(echoFrames.every((row,i)=>row.every((x,j)=>Math.abs(x-expected[i][j])<3)),'Independent stereo echo timing');
 const internalDelta={};
 for(const [label,fx,a,b] of [
  ['bpm','DELAY',{delaySync:1,_tempoBpm:90},{delaySync:1,_tempoBpm:180}],
  ['sync','DELAY',{delaySync:0,_tempoBpm:90},{delaySync:1,_tempoBpm:90}],
  ['rightTime','DELAY',{delayR:100},{delayR:450}],
  ['pingRightTime','DELAY',{delayMode:1,delayR:100},{delayMode:1,delayR:450}],
  ['leftTime','DELAY',{delayTime:100},{delayTime:450}],
  ['mono','BODE',{bodeMono:0},{bodeMono:1}],
  ['blurZero','BODE',{bodeBlur:0},{bodeBlur:15}],
  ['delayZero','BODE',{bodeDelay:0},{bodeDelay:12}],
  ['bodeShift','BODE',{bodeShift:15},{bodeShift:55}],
  ['eqMid','EQ',{eqMidOn:0},{eqMidOn:1}]
 ]){
  internalDelta[label]=round(difference(await internal(fx,a),await internal(fx,b)));
  check(internalDelta[label]>0,'No change in '+fx+' ('+label+')');
 }
 async function frequency(o,semi){
  const patch={...defaults,Aon:0,Bon:0,Con:0,subOn:0,noiseOn:0,F1on:0,F2on:0,outputClean:1,mono:0,glide:0,
   [o+'on']:1,[o+'route']:0,[o+'mode']:0,[o+'wave']:0,[o+'warp']:0,[o+'pos']:0,[o+'uni']:1,
   [o+'oct']:0,[o+'semi']:semi,[o+'fine']:0,[o+'pitch']:0,[o+'rand']:0,[o+'phase']:0,[o+'level']:65};
  const out=await synth.render(patch,[],[[0,8,69,100]],120,1,[]);
  const data=out.getChannelData(0),edges=[];
  for(let i=Math.floor(out.sampleRate*.2);i<out.sampleRate*.7;i++){
   if(data[i]<0&&data[i+1]>=0)edges.push(i-data[i]/(data[i+1]-data[i]));
  }
  if(edges.length<2)throw Error('Too few cycles on '+o);
  return round(out.sampleRate*(edges.length-1)/(edges.at(-1)-edges[0]));
 }
 const tuningHz={};
 for(const o of 'ABC'){
  const f=tuningHz[o]=[await frequency(o,0),await frequency(o,12)];
  check(Math.abs(f[0]-440)<.1&&Math.abs(f[1]-880)<.1,'Tuning '+o);
 }
 return {exampleSlots,echoFrames,lab,drumMcp,drumKits,tuningHz,internalDelta,fullVoice,samplerRms,routedRms,shape,oscillators,fxFilters,detectorDb,defaultFxDb,instruments,bassChangeDb,keysAttack,drumFrames,arps,findings};
}

function saveExample(slots){
 const pcm=slots.flat();
 assert.equal(pcm.length,5*44100);
 const peak=pcm.reduce((p,s)=>Math.max(p,Math.abs(s)),0);
 assert.ok(peak>0&&Number.isFinite(peak));
 // One gain for the entire A/B, with 6 dB of headroom. The analysis above uses unscaled float32.
 const wav=Buffer.alloc(44+2*pcm.length);
 wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);
 wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);
 wav.writeUInt32LE(44100,24);wav.writeUInt32LE(88200,28);
 wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);
 wav.writeUInt32LE(wav.length-44,40);
 for(let i=0;i<pcm.length;i++)wav.writeInt16LE(Math.round(pcm[i]*16383/peak),44+i*2);
 fs.writeFileSync(path.join(root,'media','osc-a-wt-corrected.wav'),wav);
}

async function main(){
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({serviceWorkers:'block'});
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e);});
  // The probes exist only in the test page. Never inject them into the released DAW.
  const html=read('index.html')
   .replace("ops.set(name,{name,permission,summary", "if(name==='drum.pad')window.auditPad=apply;ops.set(name,{name,permission,summary")
   .replace('window.s3SerumApi={','window.auditOsc={table,graphFor};window.s3SerumApi={')
   .replace('window.VigilioDAW={','window.auditApp={makeDefaultDrumRack,applyDrumKitDefinition,DRUM_KITS,makeDefaultDevice,synthPadPcm,prepareProductionFx,scheduleShaperDevicesForTrack,scheduleColourChordPlan};window.VigilioDAW={');
  await page.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.origin!=='http://127.0.0.1')return route.abort();
   if(url.pathname==='/')return route.fulfill({contentType:'text/html; charset=utf-8',body:html});
   const file=path.resolve(root,'.'+url.pathname);
   return file.startsWith(root+path.sep)&&fs.existsSync(file)&&fs.statSync(file).isFile()
    ?route.fulfill({path:file}):route.fulfill({status:404});
  });
  await page.goto('http://127.0.0.1/');
  await page.waitForFunction(()=>window.__vdIdbRestored&&window.VigilioDAW&&window.s3SerumApi,null,{timeout:15000});
  const example=process.argv.includes('--example');
  const {exampleSlots,...result}=await page.evaluate(measure,example);
  if(example)saveExample(exampleSlots);
  console.log(JSON.stringify({chromium:browser.version(),...result},null,2));
  assert.deepEqual(errors,[]);
  for(const test of Object.values(result.lab))if(test.failed)assert.deepEqual(test.failed,[]);
  assert.ok(!result.lab.synth.includes('REVISAR'),'Synth diagnostic');
  if(process.argv.includes('--strict'))assert.deepEqual(result.findings,[]);
 }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
