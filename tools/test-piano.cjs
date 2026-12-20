// Run with an isolated Chromium instance, as in tools/test-native-bank.cjs.
const assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await openStudio(browser,1440,900,false);
  page.setDefaultTimeout(5500);
  await page.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));
  await page.locator('[data-addvinst=vpiano]').first().evaluate(b=>b.click());
  await settle(page);
  const panel=page.locator('.vp-shell').first();
  const box=attr=>panel.locator('[data-vp-'+attr+']');
  const choose=async(model)=>{await panel.locator('[data-visel=model]').selectOption(model);await settle(page)};
  const tab=async i=>{await box('tab="'+i+'"').click();await settle(page)};
  assert.equal(await panel.locator('[data-visel=model] option').count(),12);
  assert.equal(await page.locator('#vdPrLaneToggle option[value=sostenuto]').count(),1);
  await choose('tine');
  assert.ok(await panel.locator('[data-vip=pickup]').count());
  await panel.locator('.vp-bank summary').click();
  await box('copy').click();
  await settle(page);
  await choose('reed');
  await box('swap').click();
  await settle(page);
  assert.equal(await panel.locator('[data-visel=model]').inputValue(),'tine');
  await box('name').fill('Test Piano');
  await box('save').click();
  await choose('concert');
  await box('presets').selectOption('0');
  await settle(page);
  assert.equal(await panel.locator('[data-visel=model]').inputValue(),'tine');
  await tab(2);
  await box('key').selectOption('69');
  await settle(page);
  await box('cents').fill('9');
  await box('cents').press('Tab');
  await settle(page);
  assert.equal(await page.evaluate(()=>VigilioDAW.getProject().tracks[0].pluginParams.tuning[69]),9);
  await box('cc="64"').click();
  assert.equal(await box('cc="64"').getAttribute('aria-pressed'),'true');
  await page.evaluate(async()=>{
   await s3SerumApi.ensureAudio();
   const tr=VigilioDAW.getProject().tracks[0];
   for(const n of [60,64,67])await vdLiveNoteOn('test'+n,n,{track:tr});
  });
  await page.waitForFunction(()=>document.querySelector('[data-vp-notes]').textContent.includes('C4'));
  await page.evaluate(()=>[60,64,67].forEach(n=>vdLiveNoteOff('test'+n)));
  await box('cc="64"').click();
  console.log(await page.evaluate(async()=>{
   const d=VigilioDAW,api=VigilioPiano;
   const check=(v,msg)=>{if(!v)throw Error(msg)};
   const peak=x=>x.reduce((a,b)=>Math.max(a,Math.abs(b)),0);
   const rms=x=>Math.sqrt(x.reduce((a,b)=>a+b*b,0)/x.length);
   const test=(seq,start=.2,end=.6,ch=0)=>api.gesture({byChannel:new Map([[0,seq]]),last:2},ch,start,end,t=>2*t,true);
   check(test([[.1,66,127],[1.2,66,0]]).end===.6,'sostenuto must not sustain later notes');
   check(test([[.3,66,127],[1.2,66,0]]).end===1.2,'sostenuto capture');
   check(test([[.3,64,127],[1,64,0]],.2,.6,1).end===.6,'channel isolation');
   check(test([[.61,64,127],[1,64,0]]).end===1,'repedal');
   const recovered=test([[.61,67,127],[.62,64,127],[1,64,0]]);
   check(recovered.end===1&&Math.abs(recovered.loss-.04)<1e-8,'repedal residual');
   check(test([[.2,64,35],[.62,64,127],[1,64,0]]).loss<recovered.loss,'partial damping before catch');
   check(api.parse('C4_v2_rr1.flac').rootMidi===60,'FLAC root');
   check(test([[.66,64,127],[1,64,0]]).end===.6,'late pedal');
   check(test([[.3,64,51]]).half===51,'half');
   check(test([[.1,67,94]]).soft===94,'soft');
   check(api.parse('A0_v1_rr2.wav').rootMidi===21&&api.parse('C8_v6_rr4_rel.wav').keyUp&&!api.parse('C9.wav'),'mapping');
   const zones=['C4_v1_rr1','C4_v1_rr2','C4_v2','F4_v1_rel'].map((x,i)=>({...api.parse(x+'.wav'),assetId:i}));
   api.mapZones(zones);
   const media=new Map(zones.map(z=>[z.assetId,{channels:[[1]]}]));
   check(api.zone({zones},60,50,false,1,media).assetId===1&&api.zone({zones},60,101,false,1,media).assetId===2,'velocity and alternate takes');
   check(api.zone({zones},60,100,true,1,media).assetId===3,'key up');
   check(api.hz(api.defaults,69)===440,'concert pitch');
   const entries=VigilioNativeBank.search({family:'vpiano'});
   check(entries.length===60&&new Set(entries.map(e=>e.genre)).size===10,'factory library');
   let count=0,low=1,high=0;
   for(const sr of [44100,48000,96000])for(const model of Object.keys(api.models)){
    const ctx=new OfflineAudioContext(2,sr*2,sr),tr={id:model,pluginId:'vpiano',pluginParams:{model}};
    for(const [i,m] of [21,60,108].entries())d.triggerVInstNote(ctx,tr,m,120,i*.6,.34,ctx.destination,{offline:true});
    const clip=await ctx.startRendering();
    for(const ch of [0,1]){
     const x=clip.getChannelData(ch);
     for(let i=0;i<3;i++){
      const v=peak(x.subarray(sr*.6*i,sr*(.6*i+.35)));
      check(v>.001&&v<1,model+' '+sr+' peak '+v);
      low=Math.min(v,low);high=Math.max(v,high);
     }
    }
    count++;
   }
   async function render(notes,p={},prepare=false){
    const ctx=new OfflineAudioContext(1,48000*3,48000),tr={id:'test',pluginId:'vpiano',pluginParams:p};
    for(const [n,t,v,dur=.28,opts={}] of notes)d.triggerVInstNote(ctx,tr,n,v,t,dur,ctx.destination,{offline:true,...opts});
    if(prepare){api.prepare(ctx);s3SerumApi.runOfflineAutomationQueue(ctx)}
    return (await ctx.startRendering()).getChannelData(0);
   }
   for(const model of Object.keys(api.models)){
    const ctx=new OfflineAudioContext(2,24000,48000);
    const tr={id:'chord',pluginId:'vpiano',pluginParams:{model}};
    for(const n of [36,43,48,52,55,60,64,67,72,76])d.triggerVInstNote(ctx,tr,n,127,0,.47,ctx.destination,{offline:true});
    const chord=await ctx.startRendering();
    for(const ch of [0,1])check(peak(chord.getChannelData(ch))<1,model+' overloaded chord');
   }
   const grid=Array.from({length:16},(_,i)=>[47+i,i*.14,85,.18]);
   const a=await render(grid),b=await render(grid,{},true);
   const diff=peak(a.map((x,i)=>x-b[i]));check(diff<.0001,'offline scheduling '+diff);
   const dynamic=await render([[60,0,30],[60,1,120]]);
   check(rms(dynamic.subarray(0,5500))*2<rms(dynamic.subarray(48000,53500)),'velocity');
   const held=await render([[60,0,90,.2,{pedal:{half:60}}]]);
   check(rms(held.subarray(19000,24000))>.001,'half pedal tail');
   for(let n=21;n<=108;n+=8){
    const x=await render(Array.from({length:8},(_,j)=>[n+j,j*.28,100,.12]),{release:50});
    for(let j=0;j<8;j++)check(peak(x.subarray(13440*j,13440*j+5000))>.001,'silent key '+(n+j));
   }
   const many=await render(Array.from({length:42},(_,i)=>[27+i,i*.014,55,1]),{poly:'32'});
   check(Number.isFinite(peak(many))&&peak(many.subarray(105600))<.0001,'voice stealing');
   return {count,low,high,diff};
  }));
  await tab(4);
  const wav=await page.evaluate(async()=>{
   const b=new AudioBuffer({length:4800,sampleRate:48000,numberOfChannels:2});
   const a=b.getChannelData(0);
   for(let i=0;i<a.length;i++)a[i]=.55*Math.sin(i*.052);
   b.copyToChannel(a,1);
   return [...new Uint8Array(await vdAcademyTools.arrWav(b).arrayBuffer())];
  });
  await box('files').setInputFiles(['C4_v1_rr1.wav','C4_v1_rr2.wav','unknown.wav'].map(name=>({name,mimeType:'audio/wav',buffer:Buffer.from(wav)})));
  await page.waitForFunction(()=>VigilioDAW.getProject().tracks[0].pluginParams.zones.length===2);
  const saved=await page.evaluate(async()=>{
   const d=VigilioDAW,p=d.getProject();
   p.clips=[];p.bpm=120;p.bars=2;
   for(const i of [0,1])p.clips.push({id:'keys'+i,track:0,start:i,len:1,kind:'midi',name:'Piano',notes:i?[]:[{p:60,s:8,d:3,v:110}],playMidiExpression:true,midiExpression:[{bar:i?.25:.1,status:176,data:[64,i?0:127]}]});
   const pack=await d.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   if(!pack.ok)throw Error(pack.error);
   const r=await d.loadProjectPackage(new File([pack.blob],'Piano.vdawpack'),{quiet:true});if(!r.ok)throw Error(r.error);
   const t=d.getProject().tracks[0],piano=t.pluginParams;
   t.sendA=t.sendB=0;piano.sampleMix=100;
   const buffer=await d.renderOffline(48000,2);
   const peak=(b,t)=>b.getChannelData(0).subarray(48000*t,48000*(t+.06)).reduce((a,x)=>Math.max(a,Math.abs(x)),0);
   piano.sampleMix=0;
   const dry=await d.renderOffline(48000,2);
   return {zones:piano.zones.length,tune:piano.tuning[69],model:piano.model,wav:peak(buffer,1.02),after:peak(buffer,1.6),held:peak(dry,2.1),released:peak(dry,3.6)};
  });
  console.log(saved);
  assert.equal(saved.zones,2);assert.equal(saved.tune,9);assert.equal(saved.model,'tine');
  assert.ok(saved.wav>.001&&saved.after<.001&&saved.held>.001&&saved.released<.001);
  const resumed=await page.evaluate(async()=>{
   const d=VigilioDAW,p=d.getProject(),fn=VigilioPiano.play;
   const seen=[];
   VigilioPiano.play=(...args)=>{seen.push([args[2],args[7].elapsed]);return fn(...args)};
   try{
    await d.startPlayback(1.04);
    await new Promise(resolve=>setTimeout(resolve,220));
    d.stopPlayback();
   }finally{VigilioPiano.play=fn}
   return seen;
  });
  assert.ok(resumed.some(([note,age])=>note===60&&age>=1),'missing cross-clip pedal on seek '+JSON.stringify(resumed));
  await page.evaluate(()=>{
   const d=VigilioDAW;d.getProject().clips=[];
   document.getElementById('vdRecBtn').click();
  });
  await page.waitForFunction(()=>document.querySelector('#vdRecBtn.rec-on'));
  const send=(...data)=>page.evaluate(data=>window.__vdInjectMidiTest({data}),data);
  await send(0xb3,67,64);
  await send(0x93,60,97);
  await page.waitForTimeout(160);
  await send(0xb3,66,127);
  await send(0xb3,64,44);
  await send(0x83,60,0);
  await send(0xb3,66,0);
  await send(0xb3,64,127);
  await page.waitForTimeout(40);
  await send(0xb3,64,0);
  await send(0xb3,67,0);
  await page.evaluate(()=>document.getElementById('vdRecBtn').click());
  const take=await page.evaluate(()=>VigilioDAW.getProject().clips[0]);
  assert.equal(take.notes[0].channel,3);
  assert.equal(take.playMidiExpression,true);
  assert.ok(take.midiExpression.every(e=>e.status===179));
  assert.deepEqual(take.midiExpression.map(e=>e.data),[[67,64],[66,127],[64,44],[66,0],[64,127],[64,0],[67,0]]);
  console.log('Piano MIDI take on channel 4, CC64/66/67 OK');
  await page.evaluate(()=>{
   const d=VigilioDAW;d.stopPlayback();d.loadTemplate('empty_master');
   d.addVInstTrack('vpiano',null,{starter:true});
  });
  await settle(page);
  const requests=()=>page.evaluate(()=>performance.getEntriesByType('resource').filter(e=>e.name.endsWith('/salamander-c5-v1.zip')).length);
  await tab(4);
  assert.equal(await requests(),0,'C5 should only load on demand');
  await box('c5').click();
  await page.waitForFunction(()=>VigilioDAW.getProject().tracks[0].pluginParams.zones.length===90,null,{timeout:30000});
  await settle(page);
  const c5=await page.evaluate(async()=>{
   const d=VigilioDAW,p=d.getProject(),par=p.tracks[0].pluginParams;
   const audio=async()=>(await d.renderOffline(48000,1)).getChannelData(0);
   const diff=(a,b)=>a.reduce((m,x,i)=>Math.max(m,Math.abs(x-b[i])),0);
   const before=await audio();
   par.sampleMix=0;
   const modeled=await audio();
   par.sampleMix=100;
   const pack=await d.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   if(!pack.ok)throw Error(pack.error);
   const result=await d.loadProjectPackage(new File([pack.blob],'C5.vdawpack'),{quiet:true});
   if(!result.ok)throw Error(result.error);
   const after=await audio(),zones=d.getProject().tracks[0].pluginParams.zones;
   return {size:pack.blob.size,roots:new Set(zones.map(z=>z.rootMidi)).size,zones:zones.length,
    difference:diff(before,modeled),reopened:diff(before,after)};
  });
  console.log('C5 round trip',c5);
  assert.equal(c5.roots,30);assert.equal(c5.zones,90);
  assert.ok(c5.size>10000000&&c5.difference>.001&&c5.reopened<.0001);
  await page.evaluate(()=>VigilioDAW.addVInstTrack('vpiano',null,{starter:true}));
  await settle(page);
  await tab(4);
  await box('c5').click();
  await page.waitForFunction(()=>VigilioDAW.getProject().tracks[1].pluginParams.zones.length===90);
  assert.ok(await page.evaluate(()=>{
   const [a,b]=VigilioDAW.getProject().tracks.map(t=>t.pluginParams.zones);
   return a.every((z,i)=>z.assetId===b[i].assetId&&z.id!==b[i].id);
  }));
  assert.equal(await requests(),1);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
