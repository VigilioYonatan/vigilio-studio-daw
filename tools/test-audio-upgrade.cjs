// Isolated engine checks. No disk audio or access to an existing user session.
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await openStudio(browser,1220,840,false);
  const html=fs.readFileSync(__dirname+'/../index.html','utf8')
   .replace('window.s3SerumApi={','window.testLabBridge=synthLabBridge;window.s3SerumApi={')
   .replace('window.VigilioDAW={','window.qa={UI,collectSerumClipAuto,encodeExportWav,clipSerumCacheKey,compareRenderPcm,makeDefaultDrumRack,connectAndTriggerDrumPad,triggerVInstNote,prepareProductionFx,connectDeviceChain,makeDefaultDevice,deviceDspAvailable,resolveSatOversample,addTrack,addVInstTrack,MediaPool};window.VigilioDAW={');
  await page.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  page.on('pageerror',e=>console.error(e.message));await page.reload();await page.waitForFunction(()=>window.__vdIdbRestored&&window.qa);
  await page.waitForTimeout(500);
  await page.locator('dialog.vd-ps-dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  const result=await page.evaluate(async()=>{
   const check=(ok,m)=>{if(!ok)throw Error(m);};
   const sr=48000,tone=(hz,v)=>Float32Array.from({length:24000},(_,i)=>v*Math.sin(2*Math.PI*i*hz/sr));
   const rms=a=>Math.sqrt(a.reduce((s,v)=>s+v*v,0)/a.length);
   const amp=(x,sr,f)=>{let re=0,im=0;for(let i=5000;i<15000;i++){
    re+=x[i]*Math.cos(2*Math.PI*f*i/sr);im+=x[i]*Math.sin(2*Math.PI*f*i/sr);
   }return Math.hypot(re,im)/5000;};
   const asset={id:'probe',sr,duration:.5,channels:[tone(440,.6),tone(880,.5)]};
   qa.MediaPool.set(asset.id,asset);
   const api=s3SerumApi,patch={...api.initialSynthState().patch,Aon:1,Amode:3,AspectralSource:1,
     AsmpId:'probe',AsmpPos:50,AsampleRoot:69,Auni:1,Aroute:0,Arand:0,F1on:0,F2on:0,outputClean:1};
   const play=async options=>api.render({...patch,...options},[],[[0,12,69,110]],120,1,[]);
   const spectral=[];
   for(const spectralEngine of [0,1,2,3]){
    const x=await play({spectralEngine});
    const [l,r]=[0,1].map(i=>[440,880].map(f=>amp(x.getChannelData(i),x.sampleRate,f)));
    spectral.push([l,r]);
    check(l[0]>.001,'silent resynth');
    if(spectralEngine===0)check(l[1]<.05*l[0],'legacy');
    else if(spectralEngine===1)check(l[1]>.1*l[0],'right missing');
    else check(l[0]>10*l[1]&&r[1]>10*r[0],'channel separation '+JSON.stringify([l,r]));
   }
   const inverse={...asset,id:'inverse',channels:[tone(440,.55),tone(440,-.55)]};
   qa.MediaPool.set(inverse.id,inverse);
   const phase=await play({spectralEngine:3,AsmpId:'inverse'});
   const l=phase.getChannelData(0),r=phase.getChannelData(1);
   check(rms(l)>.005&&rms(l.map((v,i)=>v+r[i]))<rms(l)*.02,'inverted stereo phase');
   const edited=await play({spectralEngine:3,AsmpId:'inverse',lab:{A:{sourcePhase:true,filter:256}}});
   const el=edited.getChannelData(0),er=edited.getChannelData(1);
   check(rms(el)>.005&&rms(el.map((v,i)=>v+er[i]))<rms(el)*.02,'lab preserves relative phase');
   qa.MediaPool.delete(inverse.id);
   const detect=VigilioSynthLab.estimateRoot;
   for(const pos of [0,50,100]){
    const note=detect({sr,channels:[tone(330,.05),tone(445,.55)]},pos);
    check(note?.root===69&&Math.abs(note.cents-20)<=1,'detect root and cents '+JSON.stringify(note));
   }
   check(detect({sr,channels:[tone(440,0)]})===null,'silence is not pitched');
   for(const rate of [44100,48000,96000]){
    const root=f=>detect({sr:rate,channels:[Float32Array.from({length:rate*.18},(_,i)=>Math.cos(2*Math.PI*f*i/rate))]});
    for(const f of [32,41.2,220,1399,1400])check(Math.abs(root(f)?.hz-f)<.12,'pitch '+f+' at '+rate);
    for(const f of [1500,1920,3000,10950])check(!root(f),'false subharmonic '+f+' at '+rate);
   }
   const base={engineSeed:17};
   const seededPatch=(id,renderSeed)=>qa.collectSerumClipAuto(null,0,1,base,[],{renderSeed},id).basePatch;
   const fixed=seededPatch('a',73);
   check(fixed.engineSeed===17&&fixed.grainSeed&&fixed.noiseSeed&&fixed.noiseSeed===seededPatch('a',73).noiseSeed,'seed derivation');
   check(!base.noiseSeed&&!seededPatch('a',0).grainSeed&&fixed.noiseSeed!==seededPatch('b',73).noiseSeed,'no patch mutation');
   const wav=async renderSeed=>new Uint8Array(await (await qa.encodeExportWav([new Float32Array(68000)],sr,24,{renderSeed})).arrayBuffer());
   const [x1,x2,x3]=await Promise.all([73,73,74].map(wav));
   check(x1.every((x,i)=>x===x2[i])&&x1.some((x,i)=>x!==x3[i]),'seeded WAV dither');
   check(x1.subarray(44,4096).some((x,i)=>x!==x1[44+65536*6+i]),'dither restarted on block');
   const seeded=async s=>(await play({engineSeed:s,Arand:95,Auni:3})).getChannelData(0);
   const x=await seeded(123),y=await seeded(123),z=await seeded(124);
   check(x.every((a,i)=>Math.abs(a-y[i])<1e-6)&&x.some((a,i)=>Math.abs(a-z[i])>.001),'phase seed');
   const sampler=[];
   for(const stretchMode of ['classic','tones','texture','beats','complex','hq','formant']){
    const c=new OfflineAudioContext(2,sr,sr),tr={id:'s',pluginId:'vsampler',pluginParams:{stretchMode,
     zones:[{assetId:'probe',rootMidi:69,loKey:0,hiKey:127,velLo:1,velHi:127}]}};
    qa.triggerVInstNote(c,tr,81,100,0,.9,c.destination,{offline:true});
    const a=(await c.startRendering()).getChannelData(0);
    sampler.push([stretchMode,rms(a.slice(17000,21000))]);
    check(rms(a.slice(1000,5000))>.005,'silence');
    check((rms(a.slice(17000,21000))>.005)===(stretchMode!=='classic'),'duration '+stretchMode);
    check(rms(a.slice(26000))<1e-5,'chop tail');
   }
   const kit=qa.makeDefaultDrumRack(),pad=kit[0];
   const drum=async (invert,velCurve)=>{
    const c=new OfflineAudioContext(2,12000,sr);
    pad.fx={invert,velCurve};
    qa.connectAndTriggerDrumPad(c,null,kit,pad,64,.25,0,c.destination,{offline:true});
    return (await c.startRendering()).getChannelData(0);
   };
   const normal=await drum(false,100),flip=await drum(true,100),soft=await drum(false,200);
   check(rms(normal)>.001&&rms(normal.map((x,i)=>x+flip[i]))<1e-6,'pad polarity');
   check(Math.abs(rms(soft)/rms(normal)-64/127)<.001,'pad curve');
   const effect=async(type,params)=>{
    const d=qa.makeDefaultDevice(type),t={devices:[d],id:'fx-test'},project={tracks:[t]};
    Object.assign(d.params,params);
    const c=new OfflineAudioContext(2,sr,sr),source=c.createOscillator();
    await qa.prepareProductionFx(c,project,true);
    qa.connectDeviceChain(c,t,source,c.destination,{offline:true,project});
    source.start();source.stop(.02);
    return (await c.startRendering()).getChannelData(1);
   };
   for(const ratio of [75,125]){
    const echo=await effect('trackfx',{dlRatio:ratio,dlTime:200,dlFb:0,dlMix:60,revMix:0});
    const when=echo.findIndex((v,i)=>i>sr*.05&&Math.abs(v)>.01);
    check(Math.abs(when/sr-.2*ratio/100)<.002,'echo '+ratio+' at '+when);
   }
   const comp=async rmsMs=>rms((await effect('comp',{model:'vca',threshold:-24,rmsMs,attack:1})).slice(400,1000));
   const quick=await comp(1),slow=await comp(90);
   check(quick>0&&slow>quick*1.1,'RMS '+quick+' '+slow);
   qa.MediaPool.delete(asset.id);
   const eq=qa.makeDefaultDevice('eq8');eq.dspVersion=2;
   check(qa.deviceDspAvailable(eq)&&!qa.deviceDspAvailable({...eq,dspVersion:999}),'version handling');
   eq.params.bands=[{t:'peaking',on:true,f:440,g:0,q:1,dynOn:true,dynEnv:true,scMode:"audio",dynThresh:-40,dynRange:-12,attackMs:5,releaseMs:60}];
   const t={id:'test',devices:[eq]},project={tracks:[t]};
   const c=new OfflineAudioContext(2,sr,sr),source=c.createOscillator(),key=c.createOscillator();
   await qa.prepareProductionFx(c,project,true);
   qa.connectDeviceChain(c,t,source,c.destination,{project,offline:true,sidechainInput:()=>key});
   source.start();key.start(.2);key.stop(.4);
   const data=(await c.startRendering()).getChannelData(0),gain=[.1,.3,.92].map(x=>rms(data.slice(sr*x,sr*x+2400)));
   check(gain[0]>.5&&gain[1]<.35*gain[0]&&gain[2]>.6,'EQ key '+gain);
   document.getElementById('vdTrackProfile').value='clean';qa.addTrack('drum');
   const tr=VigilioDAW.getProject().tracks.at(-1);
   check(!tr.sendA&&!tr.sendB&&!tr.devices.some(d=>d.on),'clean rack');
   qa.addVInstTrack('vsampler');
   return {spectral,sampler,gain};
  });
  console.log(result);
  await settle(page);
  for(const [name,value] of [['fineCents',-88],['transpose',-12],['fineCents',95]]){
   const input=page.locator('[data-vipnum='+name+']').first();
   await input.evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('change'));},value);
   assert.equal(await page.evaluate(key=>VigilioDAW.getProject().tracks.at(-1).pluginParams[key],name),value);
  }
  await page.evaluate(()=>document.getElementById('vdReferenceLab').click());
  assert.equal(await page.locator('#vdMatchLab').count(),1);
  await page.locator('#vdMatchLab [data-close]').click();
  await page.waitForSelector('#vdMatchLab',{state:'detached'});
  await page.evaluate(()=>{
   const sr=window.vdGetMasterCtx().sampleRate;
   const mono=Float32Array.from({length:sr},(_,i)=>.5*Math.sin(2*Math.PI*i*330/sr));
   const channels=[mono,mono];
   window.VigilioReferenceLab.open({start:0,offset:0,length:1,reference:{name:'tone',sr,channels},
    mix:async()=>({chans:channels,report:{clippedSamples:0,gainReductionDb:2,averageGrDb:1}})});
  });
  const dialog=page.locator('#vdMatchLab');
  await dialog.locator('[data-align]').check();
  await dialog.locator('[data-render]').click();
  assert.match(await dialog.locator('[role=status]').innerText(),/ajuste 0.00 ms/);
  assert.match(await dialog.locator('[data-info]').innerText(),/2.00 dB/);
  assert.match(await dialog.locator('[data-dynamics]').innerText(),/Correlación L\/R 1.00/);
  await dialog.locator('[data-band]').selectOption('3');
  await dialog.locator('[data-window]').selectOption('1');
  for(const choice of [0,1,2]){
   const btn=dialog.locator('[data-take="'+choice+'"]');
   await btn.click();
   await dialog.locator('[data-take="'+choice+'"][aria-pressed=true]').waitFor({timeout:3000});
  }
  await dialog.locator('[data-solo="4"]').click();
  assert.equal(await dialog.locator('[data-band]').inputValue(),'4');
  await dialog.locator('[data-solo="4"]').click();
  assert.equal(await dialog.locator('[data-band]').inputValue(),'-1');
  await dialog.locator('[data-take="2"][aria-pressed=true]').waitFor({timeout:3000});
  await dialog.locator('input[type=number]').first().fill('5');
  assert.ok(await dialog.locator('[data-take]').first().isDisabled());
  await dialog.locator('[data-render]').click();
  assert.match(await dialog.locator('[role=status]').innerText(),/Revisa los tiempos/);
  await dialog.locator('[data-close]').click();
  await page.waitForSelector('#vdMatchLab',{state:'detached'});
  await page.evaluate(()=>{
   const sr=vdGetMasterCtx().sampleRate,ref=new Float32Array(5*sr),copy=new Float32Array(ref.length);
   let seed=11;
   for(let i=4*sr;i<5*sr-2000;i++){
    seed=Math.imul(seed,1664525)+1013904223|0;
    copy[i+Math.round(.01*sr)]=ref[i]=seed/4294967296;
   }
   VigilioReferenceLab.open({start:0,offset:0,length:5,reference:{name:'late',sr,channels:[ref,ref]},
    mix:async()=>({chans:[copy,copy],report:{clippedSamples:0}})});
  });
  await dialog.locator('[data-align]').check();
  await dialog.locator('[data-render]').click();
  assert.match(await dialog.locator('[role=status]').innerText(),/ajuste 10.00 ms/);
  await dialog.locator('[data-close]').click();
  await page.evaluate(()=>document.getElementById('vdSeedBtn').click());
  await page.click('#vdSeedPanel [data-fix]');
  await page.click('#vdSeedPanel button[type=submit]');
  assert.equal(await page.evaluate(async()=>{
   const d=VigilioDAW;
   if(d.getProject().renderSeed!==73)throw Error('project seed not applied');
   const pkg=await d.exportProjectPackage({quiet:true,autoDownload:false,useSavePicker:false});
   const result=await d.loadProjectPackage(new File([pkg.blob],'check.vdawpack'),{quiet:true});
   if(!result.ok)throw Error(result.error);
   return d.getProject().renderSeed;
  }),73);
  await page.evaluate(()=>{
   const tr=VigilioDAW.getProject().tracks.at(-1),c={id:'clip',start:0,len:1,notes:[]};
   const key=sr=>qa.clipSerumCacheKey(tr,c,120,sr);
   if(!key(48000).startsWith(tr.id+':')||key(44100)===key(48000))throw Error('invalid cache key');
   const samples=Float32Array.from({length:24000},(_,i)=>.5*Math.sin(2*Math.PI*445*i/48000));
   qa.MediaPool.set('rootfile',{id:'rootfile',sr:48000,channels:[samples]});
   Object.assign(s3SerumApi.patch,{Amode:0,AspectralSource:0,AsmpId:'rootfile',AsmpPos:50,AsampleRoot:60,spectralEngine:0});
   VigilioSynthLab.open(testLabBridge,'tone','A');
  });
  const lab=page.locator('.vlab');
  const spectralMode=await page.evaluate(()=>window.testLabBridge.modes[3]);
  await lab.getByText(spectralMode,{exact:true}).click();
  assert.equal(await page.evaluate(()=>s3SerumApi.patch.lab.A.filter),256);
  await lab.getByText('Detectar raíz',{exact:true}).click();
  assert.match(await lab.innerText(),/MIDI 69/);
  assert.equal(await page.evaluate(()=>s3SerumApi.patch.AsampleRoot),60);
  await lab.getByText('Aplicar raíz HQ',{exact:true}).click();
  assert.deepEqual(await page.evaluate(()=>{
   const p=s3SerumApi.patch;
   return [p.AsampleRoot,p.spectralEngine,p.lab.A.tune,p.lab.A.filter];
  }),[69,1,20,256]);
  await page.evaluate(()=>VigilioSynthLab.close());
  await page.evaluate(()=>{
   const p=VigilioDAW.getProject(),sr=44100;
   const samples=Float32Array.from({length:sr},(_,i)=>.5*Math.sin(2*Math.PI*330*i/sr));
   qa.MediaPool.set('audio-edit',{id:'audio-edit',sr,channels:[samples,new Float32Array(sr)],duration:1});
   const clip={kind:'audio',id:'edit',assetId:'audio-edit',name:'Loop',start:0,track:0,len:.25,gainDb:-6,fadeIn:.025};
   p.clips.push(clip);
   qa.UI.selClips=new Set([clip.id]);
  });
  const download=async editor=>{
   const [file]=await Promise.all([page.waitForEvent('download'),page.evaluate(editor=>editor?
    document.getElementById('vdAeExportBtn').click():VigilioDAW.exportSelectedEditedClipWav(24,44100).then(()=>true),editor)]);
   return fs.readFileSync(await file.path());
  };
  const before=await download(false),after=await download(true);
  assert.ok(before.equals(after),'editor and API must produce identical PCM and dither');
  assert.equal(before.readUInt16LE(34),24);
  assert.equal(before.readUInt32LE(24),44100);
  assert.ok(before.length>60000);
  let left=0,right=0;
  for(let i=44;i<before.length;i+=6){
   left=Math.max(left,Math.abs(before.readIntLE(i,3)));
   right=Math.max(right,Math.abs(before.readIntLE(i+3,3)));
  }
  assert.ok(left>2000000&&left<2200000&&right<=1,'stereo trim/gain');
  // Compare actual files, not only PCM or a cached render report.
  await page.evaluate(()=>{
   const d=VigilioDAW;
   d.loadTemplate('empty_master');d.addTrack('drum');
   const p=d.getProject(),i=p.tracks.length-1;
   Object.assign(p,{renderSeed:73,loopStart:0,loopEnd:1,bars:1,bpm:120,tempoMap:[]});
   Object.assign(p.tracks[i],{vol:.5,sendA:0,sendB:0,devices:[]});
   p.clips=[{id:'repeat',track:i,kind:'midi',start:0,len:1,name:'Kick',notes:[{s:0,d:1,p:36,v:91}]}];
   d.selectTrack(i);
  });
  const drumFile=async mode=>{
   const [file]=await Promise.all([page.waitForEvent('download',{timeout:12000}),page.evaluate(async mode=>{
    const d=VigilioDAW,opts={range:'loop',tailSec:0,includeReturns:false};
    if(mode==='pad')await d.exportDrumPadsStems({bits:24,sampleRate:48000});
    else if(mode==='stems')await d.exportStemsWav(24,48000,opts);
    else await d.exportMasterWav(24,48000,opts);
   },mode)]);
   const bytes=fs.readFileSync(await file.path());
   assert.equal(bytes.readUInt16LE(34),24);
   assert.ok(bytes.subarray(44,30000).some(v=>v>5&&v<250),'silent drum '+mode);
   return bytes;
  };
  for(const mode of ['pad','stems','master']){
   const a=await drumFile(mode);
   await page.evaluate(()=>VigilioDAW.getProject().tracks.at(-1).name+=' X');
   assert.ok(a.equals(await drumFile(mode)),'repeated '+mode+' after renaming track');
  }
  assert.deepEqual(errors,[]);
  console.log('Stereo, spectral root, delayed alignment, dynamics, seeded clip/pad/stem/master WAV and package round trip OK');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
