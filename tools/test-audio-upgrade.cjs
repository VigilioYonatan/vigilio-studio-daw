// Isolated engine checks. No disk audio or access to an existing user session.
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await openStudio(browser,1220,840,false);
  const html=fs.readFileSync(__dirname+'/../index.html','utf8')
   .replace('window.VigilioDAW={','window.qa={compareRenderPcm,makeDefaultDrumRack,connectAndTriggerDrumPad,triggerVInstNote,prepareProductionFx,connectDeviceChain,makeDefaultDevice,deviceDspAvailable,resolveSatOversample,addTrack,addVInstTrack,MediaPool};window.VigilioDAW={');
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
   qa.MediaPool.delete(inverse.id);
   const seeded=async s=>(await play({engineSeed:s,Arand:95,Auni:3})).getChannelData(0);
   const x=await seeded(123),y=await seeded(123),z=await seeded(124);
   check(x.every((a,i)=>Math.abs(a-y[i])<1e-6)&&x.some((a,i)=>Math.abs(a-z[i])>.001),'phase seed');
   const sampler=[];
   for(const stretchMode of ['classic','tones','texture','beats','complex']){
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
    compare:qa.compareRenderPcm,mix:async()=>({chans:channels,report:{clippedSamples:0,gainReductionDb:2,averageGrDb:1}})});
  });
  const dialog=page.locator('#vdMatchLab');
  await dialog.locator('[data-align]').check();
  await dialog.locator('[data-render]').click();
  assert.match(await dialog.locator('[role=status]').innerText(),/ajuste 0.00 ms/);
  assert.match(await dialog.locator('[data-info]').innerText(),/2.00 dB/);
  for(const choice of [0,1,2]){
   const btn=dialog.locator('[data-take="'+choice+'"]');
   await btn.click();
   await dialog.locator('[data-take="'+choice+'"][aria-pressed=true]').waitFor({timeout:3000});
  }
  await dialog.locator('input[type=number]').first().fill('5');
  assert.ok(await dialog.locator('[data-take]').first().isDisabled());
  await dialog.locator('[data-render]').click();
  assert.match(await dialog.locator('[role=status]').innerText(),/Revisa los tiempos/);
  await dialog.locator('[data-close]').click();
  assert.deepEqual(errors,[]);
  console.log('Stereo, seed, stretch, dynamics, signed controls, clean creation OK');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
