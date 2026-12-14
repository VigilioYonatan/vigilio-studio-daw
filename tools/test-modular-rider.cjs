const {chromium,openStudio,settle,errors}=require('./studio-test-page.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(b,1366,768,false);
  const html=fs.readFileSync(__dirname+'/../index.html','utf8');
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:
   html.replace('async function measureFxEngine()', 'window.lab={riderTakes,prepareProductionFx,makeDefaultDevice};async function measureFxEngine()')}));
  await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored);
  await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  const data=await p.evaluate(async()=>{
   const d=VigilioDAW,t=d.getProject().tracks[0];
   const tape=lab.makeDefaultDevice('tape'),rider=lab.makeDefaultDevice('rider');
   t.devices=[tape,rider];d.selectTrack(0);d.setDockMode('chain');d.renderDeviceChain();
   await d.startPlayback(0);
   await new Promise(done=>setTimeout(done,1700));d.stopPlayback();
   const take=lab.riderTakes.get(rider);
   return {id:rider.id,count:take?.points.length,db:take?.points.map(pt=>pt.db)};
  });
  console.log('History',data);assert.ok(data.count>=5&&data.db.some(x=>Math.abs(x)>.01));
  const capture=p.locator('button[data-rider-print]').first();
  await capture.click();await settle(p);
  const points=()=>p.evaluate(id=>VigilioDAW.getProject().tracks[0].automation?.['dev:'+id+':writtenDb']||[],data.id);
  const written=await points();
  assert.equal(written.length,data.count);
  assert.ok(written.every((x,i)=>Math.abs(x.v*30-18-data.db[i])<1e-5));
  await capture.click();assert.deepEqual(await points(),written);
  await p.evaluate(()=>VigilioDAW.undo());await settle(p);assert.equal((await points()).length,0);
  await p.evaluate(()=>VigilioDAW.redo());await settle(p);assert.deepEqual(await points(),written);
  const pack=await p.evaluate(async()=>{
   const d=VigilioDAW,save=await d.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   if(!save.ok)throw Error(save.error);
   await d.loadTemplate('empty_master');
   const imported=await d.loadProjectPackage(new File([save.blob],'rider.vdawpack'),{quiet:true});
   if(!imported.ok)throw Error(imported.error);
   return d.getProject().tracks[0].devices.map(x=>x.type)
  });
  assert.deepEqual(pack,['tape','rider']);assert.deepEqual(await points(),written);
  console.log('Rider capture, overlap protection, undo, redo, VDAWPACK OK');
  await p.evaluate(async()=>{
   const check=(v,m)=>{if(!v)throw Error(m)};
   const rms=x=>Math.sqrt(x.reduce((s,v)=>s+v*v,0)/x.length);
   const delta=(x,y)=>rms(x.map((v,i)=>v-y[i]));
   async function run(type,params,sr,freq=5000){
    const c=new OfflineAudioContext(2,sr*.25,sr);
    const d=lab.makeDefaultDevice(type);Object.assign(d.params,params);
    const track={devices:[d]},project={tracks:[track]};
    await lab.prepareProductionFx(c,project,true);
    const src=c.createOscillator();src.frequency.value=freq;
    VigilioDAW.connectDeviceChain(c,track,src,c.destination,{offline:true,project});
    src.start();const data=(await c.startRendering()).getChannelData(0);
    check(data.every(Number.isFinite),'non-finite');return data.slice(-4096);
   }
   for(const sr of [32000,44100,48000,96000]){
    const dry=await run('tape',{mix:0},sr);
    check(Math.abs(rms(dry)-Math.SQRT1_2)<.001,'bypass');
    const speed=await run('tape',{mix:100,ips:30,memory:0},sr);
    const slow=await run('tape',{mix:100,ips:5,memory:0},sr);
    check(rms(slow)<rms(speed),'speed loss');
    check(delta(speed,await run('tape',{mix:100,ips:30,memory:80},sr))>.005,'hysteresis');
    check(delta(dry.map(v=>v*.5),await run('rider',{read:100,writtenDb:-6.0206},sr))<1e-5,'double gain');
   }
  });
  console.log('Tape and written gain at 32/44.1/48/96 kHz OK');
  await p.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));await settle(p);
  for(const id of ['vdAddSerumBtn','vdTabDevSerum']){
   await p.locator('#'+id).first().evaluate(el=>el.click());await settle(p);
  }
  await p.evaluate(()=>document.querySelector('#s3s_synthTabs').children[3].click());
  await p.locator('.s2-modular summary').first().click();
  await p.getByText('Probar FM paralela',{exact:true}).click();
  await p.getByRole('button',{name:'+ Módulo',exact:true}).click();
  await p.getByLabel('Módulo 5',{exact:true}).selectOption('highpass');
  await p.getByLabel('Quitar módulo 5',{exact:true}).click();
  await p.evaluate(()=>s3SerumApi.set('matrixDetail',2));await settle(p);
  const reports=await p.evaluate(async()=>{
   const a=s3SerumApi,init=a.initialSynthState().patch,modPatch=a.patch.modPatch;
   const run=async(opts,rt=[])=>(await a.render({...init,...opts},rt,[[0,6,60,100]],120,1,[])).getChannelData(0);
   const rms=x=>Math.sqrt(x.reduce((s,y)=>s+y*y,0)/x.length);
   const delta=(a,b)=>rms(a.map((x,i)=>x-b[i]));
   const ok=(v,m)=>{if(!v)throw Error(m)};
   ok(modPatch?.slots.length===4,'rack editor');
   ok(!a.readModPatch({slots:[{type:'gain',a:'1',b:'IN',value:0}]}),'cycle');
   const ref=await run({}),rack=await run({modPatch});
   ok(delta(ref,rack)>.001,'FM mix');
   ok(delta(ref,await run({modPatch:{...modPatch,on:false}}))<1e-6,'modular bypass');
   ok(delta(ref,await run({modPatch:{...modPatch,mix:0}}))<1e-6,'modular dry');
   const types={sine:0,square:0,sawtooth:0,triangle:0,highpass:1000,lowpass:800,notch:300,bandpass:600,gain:-3,drive:60,ring:80,delay:25,mix:20,pan:-50,fm:120};
   for(const [type,value] of Object.entries(types)){
    const buf=await run({modPatch:{on:true,mix:100,slots:[{a:'IN',b:'A',type,value}]}});
    ok(buf.every(Number.isFinite)&&rms(buf)>.0001&&rms(buf.slice(-8000))<1e-6,'module '+type);
   }
   const stats=[];
   for(const sr of [44100,48000,96000]){
    const rt=[['LFO1','Alevel',35],['ENV2','F1cut',14],['LFO1','F1cut',10]];
    const patch={...init,Alevel:50,F1on:1,Aroute:1,lfoRate:20,lfoDepth:100,matrixDetail:2};
    const plan=a.compileVoiceAutomation(rt);
    for(const held of [true,false]){
     const c=new OfflineAudioContext(2,sr,sr);
     const v=a.voice(c,{input:c.destination},patch,rt,60,100,0,held?Infinity:.35,60,false,plan.targets);
     if(held){v.update(0,patch,rt);v.update(.05,patch,rt);v.release(.35)}
     else a.scheduleVoiceAutomation(c,v,patch,rt,0,.35,()=>null,{},plan);
     ok(v.cv?.controls.size>=2,'audio controls');
     const x=(await c.startRendering()).getChannelData(0);
     ok(rms(x)>.001&&rms(x.slice(-4096))<1e-6,'CV tail');
     const block=i=>rms(x.slice(Math.floor(sr*i),Math.floor(sr*(i+.01))));
     const ratio=block(.207)/block(.232);
     ok(ratio>2,'missing LFO');stats.push({sr,held,ratio});
    }
   }
   const d=VigilioDAW,save=await d.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   if(!save.ok)throw Error(save.error);
   await d.loadTemplate('empty_master');
   const imported=await d.loadProjectPackage(new File([save.blob],'modular.vdawpack'),{quiet:true});
   if(!imported.ok)throw Error(imported.error);
   const synth=Object.values(d.getProject().serumStates).find(s=>s.patch?.modPatch);
   ok(synth?.patch.matrixDetail===2,'saved detail');
   ok(delta(rack,await run({modPatch:synth.patch.modPatch}))<1e-6,'saved rack');
   return stats;
  });
  console.log('Modular types, save, modulation and tails',reports);
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
