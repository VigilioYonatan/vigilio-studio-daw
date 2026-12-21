// Use an isolated Chromium page, without a user project or a physical audio device.
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await openStudio(b,1366,768,false);
  const html=fs.readFileSync(__dirname+'/../index.html','utf8');
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',
   body:html.replace('window.s3SerumApi={','window.basicSpectrum=exactBasicSpectrum;window.s3SerumApi={').replace('function eqDisplayResponse(', 'window.probeSat=getSatCurve;window.probeEQ=eqDisplayResponse;function eqDisplayResponse(')}));
  await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored,null,{timeout:15000});
  await p.waitForTimeout(500);
  await p.locator('dialog.vd-ps-dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  await p.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));await settle(p);
  for(const id of ['vdAddSerumBtn','vdTabDevSerum']){
   await p.locator('#'+id).first().evaluate(el=>el.click());await settle(p);
  }
  await p.click('[data-osc-detail=texture]');await settle(p);
  const panel=p.locator('#s3s_detail_texture');
  assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await panel.locator('button[data-param=noiseOn]').click();
  await panel.locator('[data-param=noiseType]').selectOption('1');
  assert.deepEqual(await p.evaluate(()=>[s3SerumApi.patch.noiseType,s3SerumApi.patch.noiseOn]),[1,1]);
  await p.keyboard.press('Escape');
  await p.evaluate(()=>s3SerumApi.setRoutes([['M4','noiseLevel',25]]));
  assert.match(await p.locator('[data-knob=macro4]').first().innerText(),/M4 Ruido/);
  await p.evaluate(()=>s3SerumApi.setRoutes([]));
  const report=await p.evaluate(async()=>{
   const a=s3SerumApi,init=a.initialSynthState().patch;
   const run=async(opts,rt=[],n=81)=>(await a.render({...init,...opts},rt,[[0,16,n,100]],120,1,[])).getChannelData(0);
   const rms=x=>Math.sqrt(x.reduce((s,y)=>s+y*y,0)/x.length);
   const delta=(a,b)=>rms(a.map((x,i)=>x-b[i]));
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   for(const i of [2,3,4]){
    const data=await run({Alevel:0,['e'+i+'a']:0,['e'+i+'s']:0,['e'+i+'d']:80},[['ENV'+i,'Alevel',100]]);
    check(rms(data.slice(22050,44100))<1e-6,'Sustain '+i);
   }
   const lfo=[];
   for(const phase of [0,90]){
    const data=await run({Alevel:50,lfoPhase:phase,lfoRate:20,lfoSync:0,lfoShape:0,lfoDepth:100,matrixDetail:1},[['LFO1','Alevel',45]]);
    let f=0,g=0,sum=0;
    for(let i=22050;i<66150;i++){
     const v=Math.abs(data[i]),t=2*Math.PI*20*i/44100;
     sum+=v;f+=v*Math.cos(t);g+=v*Math.sin(t);
    }
    lfo.push(2*Math.hypot(f,g)/sum);
   }
   check(Math.min(...lfo)>.7&&Math.abs(lfo[0]-lfo[1])<.04,'20 Hz phase '+lfo);
   const noise={Aon:0,noiseOn:1,noiseLevel:45,noiseSeed:127,noiseRandom:100};
   const ref=await run(noise);
   check(delta(ref,await run(noise))<1e-7,'noise repeat');
   check(delta(ref,await run(noise,[],77))>.005,'noise note');
   check(delta(ref,await run({...noise,noiseSeed:16}))>.005,'noise seed');
   for(let i=1;i<=7;i++){
    const buf=await run({...noise,noiseType:i,noiseWidth:25});
    check(rms(buf)>.0001&&delta(buf,ref)>.002,'noise type '+i);
   }
   const hashes=new Set();
   for(let i=0;i<=8;i++){
    const x=await run({bModAMode:i,bModADepth:65,Bon:1,Blevel:0,Boct:1,Con:0,Csemi:7,Cwave:1},[],48);
    check(rms(x)>.005,'cross '+i);
    hashes.add(x.slice(4100,4110).join(','));
   }
   check(hashes.size===9,'distinct AM/FM/RM/PM');
   const filters=[];
   for(const type of [5,7,8]){
    const x=await run({F1on:1,F1cut:24,F1res:85,F1type:type,Aroute:1},[],48);
    check(rms(x)>.0001&&rms(x)<1,'comb '+type);filters.push(rms(x));
   }
   check(new Set(filters).size===3,'distinct comb');
   for(const sr of [32000,44100,48000,96000]){
    const ctx=new OfflineAudioContext(2,1,sr);
    for(const t of ['peaking','highpass','lowpass','highshelf','lowshelf','notch']){
     const opts={mode:'ms',sel:0,bands:[{t,f:3700,g:-6,q:2.8,on:true,tg:'S'}]};
     const {mid,side}=window.probeEQ({},opts,300,sr),f=ctx.createBiquadFilter();
     f.type=t;f.frequency.value=3700;f.gain.value=-6;f.Q.value=2.8;
     const v=new Float32Array(1);
     f.getFrequencyResponse(new Float32Array([20*1000**.75]),v,new Float32Array(1));
     check(Math.abs(side[225]-20*Math.log10(v[0]))<.001&&mid[225]===0,'EQ '+sr+' '+t);
    }
   }
   // The redundant 1x neutral stage can only collapse on a static transport filter.
   for(const sr of [44100,48000,96000])for(const [F1drive,F1fat] of [[0,0],[12,0],[0,28]]){
    const dry=new OfflineAudioContext(2,sr,sr),merger=dry.createChannelMerger(2);
    merger.connect(dry.destination);
    for(let i=0;i<2;i++){
     const input=dry.createGain();
     input.connect(merger,0,i);
     const v=a.voice(dry,{input,transport:true},{...init,F1on:1,F1cut:75,F1drive,F1fat,Alevel:90,Aroute:1},[],46,110,0,.65,46,false,new Set(i?['F1drive']:[]));
     check((v.filt.F1.fat===v.filt.F1.drive)===!i,'bypass condition');
    }
    const buf=await dry.startRendering();
    const residual=delta(buf.getChannelData(0),buf.getChannelData(1));
    check(residual<1e-6&&rms(buf.getChannelData(0))>.001,'neutral residual '+sr+' '+residual);
   }
   const spec=new Float32Array(129);
   window.basicSpectrum(spec,100);
   check(spec.every((x,k)=>Math.abs(x-(k%2?4/(Math.PI*k):0))<1e-6),'square series');
   window.basicSpectrum(spec,67);
   check(spec.every((x,k)=>!k||Math.abs(x-(k%2?2:-2)/(Math.PI*k))<1e-6),'saw series');
   const opt={engineSeed:73,oscQuality:1,Auni:3,Arand:70,AbasicExact:1,Apos:67};
   const stable=await run(opt),natural=await run({...opt,analogDrift:5});
   check(delta(stable,natural)>.001&&delta(natural,await run({...opt,analogDrift:5}))<1e-6,'repeatable drift');
   check(delta(stable,await run({...opt,velocityCurve:100,analogDrift:0}))<1e-6,'legacy tuning');
   for(const sr of [44100,48000,96000]){
    const ctx=new OfflineAudioContext(1,Math.round(.04*sr),sr);
    const v=a.voice(ctx,{input:ctx.destination,transport:true},{...init,Aon:0,Bon:0,Con:0,subOn:0,noiseOn:0,attack:0,release:10,velocityCurve:200},[],60,64,0,.001);
    const src=ctx.createConstantSource();src.connect(v.amp);src.start();
    const samples=(await ctx.startRendering()).getChannelData(0);
    check(Math.abs(Math.max(...samples)-.5*(64/127)**2)<.004&&samples.at(-1)===0,'1 ms gate '+sr);
   }
   const tape=window.probeSat(8,8);
   check(tape.every((y,i)=>Number.isFinite(y)&&Math.abs(y)<1&&(!i||y>=tape[i-1])),'Tape Knee');
   check(tape===window.probeSat(8,8),'Saturator cache');
   const ctx=new OfflineAudioContext(2,48000,48000);
   const plan=[['LFO1','Alevel',30]],patch={...init,lfoRate:20};
   const held=a.voice(ctx,{input:ctx.destination},patch,plan,60,100,0,Infinity);
   held.update(0,patch,plan);held.update(.034,patch,plan);
   check(held.heldParams?.size>0,'held LFO scheduling');
   held.release(.06);check(!held.heldParams.size,'held cancel');
   const release=(await ctx.startRendering()).getChannelData(0);
   check(rms(release.slice(36000))<1e-6,'held release');
   const sync=await run({Awarp:5,Aamount:41});
   check(delta(sync,await run({}))>.005,'hard sync');
   return {lfo,filters};
  });
  console.log(report);
  const saved=await p.evaluate(async()=>{
   const a=s3SerumApi,d=VigilioDAW;
   const wav=new ArrayBuffer(44+4800*2),dv=new DataView(wav);
   const tag=(i,x)=>[...x].forEach((c,j)=>dv.setUint8(i+j,c.charCodeAt(0)));
   tag(0,'RIFF');tag(8,'WAVEfmt ');tag(36,'data');
   for(const [i,v] of [[4,wav.byteLength-8],[16,16],[24,48000],[28,96000],[40,9600]])dv.setUint32(i,v,true);
   for(const [i,v] of [[20,1],[22,1],[32,2],[34,16]])dv.setUint16(i,v,true);
   for(let i=0;i<4800;i++)dv.setInt16(44+i*2,15000*Math.sin(i*Math.PI/60),true);
   const info=await a.importOscSample(wav,'N',{name:'texture.wav'});
   const wave=async (patch,rt=[])=>a.render({...a.initialSynthState().patch,AsmpId:info.assetId,AsampleRoot:67,AsmpPos:35,...patch},rt,[[0,8,67,100]],120,1,[]);
   const gr={Amode:2,AgrnStereo:75,AgrnSnap:40,grainSeed:77};
   const x=await wave(gr),y=await wave(gr);
   const diff=(a,b)=>a.reduce((m,v,i)=>Math.max(m,Math.abs(v-b[i])),0);
   if(diff(x.getChannelData(0),y.getChannelData(0))>1e-6||diff(x.getChannelData(0),x.getChannelData(1))<1e-4)throw Error('Grain stereo or seed');
   const spec={Amode:3,AspectralSource:1,AspectralFreeze:1,AformantShift:3,AspectralFocus:10};
   const sx=await wave(spec),sy=await wave(spec,[['LFO1','AsmpPos',40]]);
   if(!sx.getChannelData(0).some(x=>Math.abs(x)>.001)||diff(sx.getChannelData(0),sy.getChannelData(0))>1e-6)throw Error('Spectral freeze');
   const pack=await d.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   if(!pack.ok)throw Error(pack.error);
   await d.loadTemplate('empty_master');
   const ok=await d.loadProjectPackage(new File([pack.blob],'sound.vdawpack'),{quiet:true});
   if(!ok.ok)throw Error(ok.error);
   const st=Object.values(d.getProject().serumStates).find(x=>x.patch.NsmpId===info.assetId);
   if(!st||st.patch.noiseType!==8)return false;
   const buf=await a.render({...st.patch,Aon:0,noiseLevel:60},[],[[0,5,60,100]],120,1,[]);
   return buf.getChannelData(0).some(x=>Math.abs(x)>.001);
  });
  assert.ok(saved,'noise WAV round trip');
  assert.deepEqual(errors,[]);
  console.log('Noise WAV, envelopes, fast modulation, cross modes, comb and EQ response OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
