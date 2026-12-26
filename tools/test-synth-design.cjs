// Synthetic impulses and tones only. No user project, audio device or network.
const assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
(async()=>{
 const b=await chromium.launch();
 try{
  const page=await openStudio(b,1366,768,false);
  await page.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));await settle(page);
  for(const id of ['vdAddSerumBtn','vdTabDevSerum']){
   await page.locator('#'+id).first().evaluate(e=>e.click());await settle(page);
  }
  console.log(await page.evaluate(async()=>{
   const api=s3SerumApi,D=VigilioDesign,L=VigilioSynthLab;
   await vdPhase.ready;
   const ok=(x,text)=>{if(!x)throw Error(text)};
   const rms=x=>Math.sqrt(x.reduce((sum,v)=>sum+v*v,0)/x.length);
   const diff=(x,y)=>rms(x.map((v,i)=>v-y[i]));
   const sr=48000,base={...api.initialSynthState().patch,master:80,engineSeed:9,grainSeed:42,
    Aon:1,Alevel:65,Aphase:0,Arand:0,Apos:0,Awave:0,AbasicExact:1,Awarp:0,Auni:1,Aoct:0,
    Aroute:0,Bon:0,Con:0,subOn:0,noiseOn:0,outputClean:1,phaseAlign:1,oscQuality:1,
    F1on:0,F2on:0,attack:2,decay:3,sustain:100,release:20};
   async function render(args,rate=sr,transport=true,chain=[]){
    const p={...base,...args};
    if(args.lab)p.lab=L.clean(args.lab);
    const c=new OfflineAudioContext(2,Math.floor(rate*.55),rate);
    const g=api.graphFor(c,p,chain,transport?{transport,destination:c.destination}:null);
    const v=api.voice(c,g,p,[],69,108,.01,.49,69,false,new Set());
    const result=await c.startRendering();
    const x=result.getChannelData(0),r=result.getChannelData(1);
    const count=v.banks.map(b=>b.bank.length);
    v.dispose();g.dispose?.();
    ok(x.every(Number.isFinite)&&r.every(Number.isFinite),'invalid audio');
    return {x,r,count};
   }
   function power(x,f,rate=sr){
    let re=0,im=0;
    for(let i=Math.floor(rate*.1);i<Math.floor(rate*.4);i++){
     const a=2*Math.PI*i*f/rate;re+=x[i]*Math.cos(a);im+=x[i]*Math.sin(a);
    }
    return Math.hypot(re,im)/rate;
   }
   // The release length must not change match gain for identical sustains.
   for(const seconds of [1,2,4]){
    const sample=new AudioBuffer({numberOfChannels:2,sampleRate:sr,length:sr*seconds});
    sample.getChannelData(0).fill(.5,0,sr);
    if(seconds>1)sample.getChannelData(1)[sr+32]=.9;
    const result=D.analyze(sample);
    ok(Math.abs(result.rms-Math.sqrt(.125))<1e-10,'unequal analysis interval');
    ok(seconds===1||result.peak>.89,'tail peak ignored');
   }
   const ref=(await render({})).x,studio=x=>({lab:{studio:x}});
   ok(power(ref,440)>.003,'reference pitch');
   // A full 16k vector must never write into the persistent classic basis.
   const basis=Array.from({length:33},(_,k)=>({
    cos:Float64Array.from({length:128},(_,i)=>Math.cos(Math.PI*i*k/64)),
    sin:Float64Array.from({length:128},(_,i)=>Math.sin(Math.PI*i*k/64))}));
   const classic=()=>{
    const R=new Float32Array(33),I=R.slice();
    VigilioDSP.classic(basis[1].sin,basis,32,R,I);
    return I;
   };
   const before=classic();
   for(const mode of [6,7])for(const d of [null,{dual:true,second:31,nest:93,phase:81}]){
    const fn=scalar=>VigilioDSP.cycle(mode,12,49,98,scalar,d,true),fast=fn(false);
    ok(fast.length===16384&&diff(fast,fn(true))<1e-9,'precision vector');
   }
   ok(diff(before,classic())===0,'classic basis overwritten');
   const move={type:5,amount:100,pivot:1};
   const warped=await render(studio({A:{warp:{on:true,stages:[move]}}}));
   ok(power(warped.x,880)>power(warped.x,440)*100,'harmonic shift');
   for(let type=1;type<=7;type++){
    const R=Float32Array.from({length:65},(_,i)=>i?.5/i:0),I=R.slice();
    const original=R.slice();
    D.spectral(R,I,D.warp({on:true,stages:[{type,amount:65,pivot:5}]}));
    ok(diff(original,R)>.001&&I.every(Number.isFinite),'warp '+type);
   }
   // Two simultaneous strikes feed different tracks. Stopping one early
   // must leave the other intact, including the last resonant mode.
   const strike=async shared=>{
    const c=new OfflineAudioContext(2,sr,sr),osc=c.createOscillator.bind(c);
    let built=0;
    c.createOscillator=()=>{built++;return osc()};
    const modal=D.modal({on:true,count:5,width:0}),merger=c.createChannelMerger(2);
    merger.connect(c.destination);
    const taps=[];
    for(let i=0;i<2;i++){
     const sink=c.createGain();sink.connect(merger,0,i);
     if(shared)taps.push(D.leaseStrike(c,modal,60,.01,.99,0,sink));
     else {
      const sources=[];
      D.resonate(c,modal,60,.01,0,null,sink,sources,[]);
      for(const source of sources)source.stop(.99);
     }
    }
    if(shared){taps[0].stop(.1);taps[1].stop(.99)}
    const out=await c.startRendering();
    for(const tap of taps)tap.disconnect();
    return {built,l:out.getChannelData(0),r:out.getChannelData(1)};
   };
   const isolated=await strike(false),pooled=await strike(true);
   ok(pooled.built===5&&isolated.built===10,'modal oscillators not shared');
   ok(diff(isolated.r,pooled.r)<1e-7&&rms(pooled.r.slice(6000,12000))>1e-5,'lost independent strike');
   ok(rms(pooled.l.slice(0,4000))>.001&&rms(pooled.l.slice(5000))<1e-9,'strike mute leaked');
   const pixels=new Uint8ClampedArray(64*128*4);
   pixels.fill(255,127*64*4);
   const wave=D.imageBank(pixels);
   ok(wave.length===32768&&Math.abs(wave[128]-.9)<1e-5,'image fundamental');
   const blk=Float64Array.from({length:1024},(_,i)=>Math.sin(i)),w=blk.slice();
   const a=blk.slice(),b=blk.slice(),e=VigilioDSP.block(a,b,w);
   ok(Math.abs(e-VigilioDSP.block(blk,blk.slice(),w,true))<1e-9&&diff(a,blk)<1e-12,'SIMD parity');
   const hd={Amode:6,AratioHD:12,Aamount:92,Asemi:24,...studio({precision:true})};
   const live=await render(hd,sr,false),off=await render(hd);
   ok(diff(live.x,off.x)<.00001,'HD parity');
   const window=off.x.slice(4800,19200);
   const energy=rms(window)**2;
   let harmonic=0;
   for(let f=1760;f<sr/2;f+=1760)harmonic+=2*power(off.x,f)**2/.09;
   ok(energy>1e-9&&Math.abs(energy-harmonic)/energy<.001,'nonharmonic FM energy '+energy+' '+harmonic);
   const f={F1on:1,F1type:4,F1mix:100,F1cut:45,Aroute:1,Apos:67};
   const old=await render({...f,lab:{design:{F1:{on:true}}}});
   const five=await render({...f,lab:{design:{F1:{on:true,ext:{on:true,shift:4,steep:true,stretch:120}}}}});
   ok(rms(five.x)>1e-5&&diff(old.x,five.x)>.0001,'formant response');
   const tone=Float32Array.from({length:512},(_,i)=>.4*Math.sin(i*Math.PI/256)+.2*Math.cos(i*4*Math.PI/256));
   const edited=D.editFrame(tone,{op:0,first:4,last:4});
   ok(diff(edited,tone.map((_,i)=>.4*Math.sin(i*Math.PI/256)))<1e-6,'wavetable isolation');
   const d=await render({...studio({unison:{on:true,voices:8,links:[true,false,true]}}),Bon:1,Buni:2});
   ok(d.count.join(',')==='8,2','unison routing '+d.count);
   const stereo=await render(studio({A:{stereo:{on:true,sides:[{rate:3,depth:85},{rate:2,depth:65,target:2,cut:350}]}}}));
   ok(diff(ref,stereo.x)>.005&&diff(stereo.x,stereo.r)>.005,'independent stereo');
   const modal=await render({...studio({modal:{on:true,material:1,decay:2200,width:0}}),Aon:0});
   ok(power(modal.x,440)>.001&&power(modal.x,662)>.0004,'modal frequencies');
   const input=await render({lab:{studio:{modal:{on:true,input:1}},bus:{main:{A:0}}}});
   ok(rms(input.x)>.0001,'oscillator-driven modal');
   const file=Float32Array.from({length:sr},(_,i)=>.65*Math.sin(i*.05+i*i*.000002));
   const {assetId}=__vdSerumWtBridge.registerRawChannelsSync([file],'grain-probe.wav',sr);
   const probe=Float32Array.from({length:sr/2},(_,i)=>.5*Math.sin(2*Math.PI*440*i/sr));
   const tracked=L.tone({filter:256,free:{on:true,hz:120,endHz:120,tilt:-2}});
   const liveScan=D.clean({A:{grains:{}}});
   ok(liveScan.A.grains.position.length===9,'shape bounds');
   const scan=VigilioEngine.track([probe],sr,440,tracked,vdSpectrumFFT).out[0];
   ok(power(scan,560)>power(scan,440)*10,'tracked shift');
   const scanAsset=__vdSerumWtBridge.getSpectralMedia(assetId);
   const worker=await VigilioEngine.prepare(scanAsset,{AsampleRoot:69},'A',tracked);
   ok(worker.matches>0&&worker.out[0].every(Number.isFinite),'worker spectral shift');
   const gr={Amode:2,AsmpId:assetId,AsampleRoot:69,AgrnDens:22,AgrnLen:90};
   const cfg={...gr,...studio({A:{grains:{on:true,length:.4,reverse:60,jitter:20,win:2,
    density:[0,10,20,40,80],size:[-12,0,16,50],pan:[80,0,-80],tune:[10,20,25,-15]}}})};
   const tailCtx=new OfflineAudioContext(2,sr,sr);
   let prolonged=false;
   const stopAt=new Map(),original=tailCtx.createBufferSource.bind(tailCtx);
   tailCtx.createBufferSource=()=>{
    const src=original(),stop=src.stop.bind(src);
    src.stop=at=>{if(at>stopAt.get(src))prolonged=true;stopAt.set(src,at);return stop(at)};
    return src;
   };
   const tailPatch={...base,...gr,AgrnDens:30,AgrnSpread:0,release:750,lab:L.clean({studio:{A:{grains:{on:true}}}})};
   const tg=api.graphFor(tailCtx,tailPatch,[],{transport:true,destination:tailCtx.destination});
   const tv=api.voice(tailCtx,tg,tailPatch,[],69,100,0,.15);
   const tail=(await tailCtx.startRendering()).getChannelData(0);
   ok(rms(tail.slice(sr*.6,sr*.8))>.0005&&rms(tail.slice(sr*.93))<1e-6,'granular release cut short');
   ok(!prolonged,'grain stop prolonged');
   ok(stopAt.size>=24,'too few grains');
   tv.dispose();tg.dispose();
   const grains=await render(cfg),again=await render(cfg,sr,false);
   ok(diff(grains.x,(await render(gr)).x)>.002&&rms(grains.x)>.002,'grain movement');
   ok(diff(grains.x,again.x)<.00001,'granular repeat');
   const rack=slots=>api.readModPatch({on:true,mix:100,slots:slots.map(s=>({a:'IN',b:'IN',...s}))});
   const atten=[],split=[];
   const distorted=async precision=>{
    const {x}=await render({...studio({precision}),Asemi:36,modPatch:rack([{type:'drive',value:95}])});
    const energy=rms(x.slice(4800,19200))**2;
    let harmonics=0;
    for(let f=3520;f<24000;f+=3520)harmonics+=2*power(x,f)**2/.09;
    return Math.abs(energy-harmonics)/energy;
   };
   const standard=await distorted(false),hq=await distorted(true);
   ok(hq<=standard+.00001,'drive alias '+hq+' vs '+standard);
   for(const rate of [44100,48000,96000]){
    const sh=rack([{type:'shift',value:100}]);
    const up=(await render({modPatch:sh},rate)).x;
    const down=(await render({modPatch:rack([{type:'shift',value:-100}])},rate)).x;
    const db=20*Math.log10(power(up,540,rate)/power(up,340,rate));
    ok(db>25&&power(down,340,rate)>power(down,540,rate)*10,'SSB '+rate+' '+db);
    atten.push(+db.toFixed(1));
    const mixed=rack([{type:'shift',value:0},{type:'mix',value:50,b:'1'}]);
    const delayed=(await render({modPatch:mixed},rate)).x;
    const dry=(await render({},rate)).x;
    ok(diff(delayed.slice(255+rate*.1,255+rate*.4),dry.slice(rate*.1,rate*.4))<.0001,'shift alignment '+rate);
    // Cancel the wet signal to measure the actual dry-path delay independently
    // of the shaper's transfer curve, without trusting the planner.
    for(const type of ['drive','fold','rectify']){
     const net=rack([{type,value:45}]);
     const make=async mix=>(await render({...studio({precision:true}),modPatch:{...net,mix}},rate)).x;
     const wet=await make(100),blend=await make(50),lag=vdPhase.frames(rate,'4x');
     const recovered=blend.map((v,i)=>v*2-wet[i]);
     ok(diff(recovered.slice(lag+rate*.1,lag+rate*.4),dry.slice(rate*.1,rate*.4))<.00001,'HD dry alignment '+type+' '+rate);
     ok(D.shiftPlan(net,rate,true).frames===lag,'HD latency '+type+' '+rate);
    }
    const dryBypass={F1on:1,driveOversampling:2};
    const byPort=async a=>(await render({...dryBypass,modPatch:rack([{type:'shift',value:0,a}])},rate)).x;
    ok(diff(await byPort('A'),await byPort('IN'))<1e-6,'filter alignment on raw input '+rate);
    const shaped=rack([{type:'shift',value:100},{type:'drive',value:20,a:'1'},{type:'mix',value:50,b:'2'}]);
    const latency=D.shiftPlan(shaped,rate);
    ok(latency.frames===255+vdPhase.frames(rate,'2x')&&latency.steps[2].a===latency.frames,'oversampled parallel path '+rate);
    const drive=L.design({drive:{on:true,mode:4,stages:[{wet:0,trim:0},{wet:0,trim:0},{wet:0,trim:0}]}}).drive;
    const c=new OfflineAudioContext(2,8192,rate),src=c.createBufferSource(),buf=c.createBuffer(1,8192,rate);
    buf.getChannelData(0)[100]=.5;src.buffer=buf;
    src.connect(L.drivePair(c,[],drive,c.destination,()=>new Float32Array([-1,1])));src.start(0);
    const out=(await c.startRendering()).getChannelData(0);
    const error=diff(out,out.map((_,i)=>i===100+vdPhase.frames(rate,'4x')?.5:0));
    ok(error<.00001,'3-band split '+error);split.push(error);
   }
   const dist={fxDistOn:1,dist:22,distMix:100,Apos:67};
   const solos=[];
   for(let solo=1;solo<=3;solo++)solos.push((await render({...dist,lab:{design:{drive:{on:true,mode:4,solo,split:540,upper:3400}}}},sr,true,['DISTORTION'])).x);
   const all=(await render({...dist,lab:{design:{drive:{on:true,mode:4,split:540,upper:3400}}}},sr,true,['DISTORTION'])).x;
   ok(solos.every(x=>rms(x)>.00001)&&diff(all,solos[0].map((x,i)=>x+solos[1][i]+solos[2][i]))<.00001,'3-band sum');
   for(const amount of [-94,94]){
    const c=new OfflineAudioContext(2,sr*3,sr),buf=c.createBuffer(1,sr, sr);
    buf.getChannelData(0).fill(12,0,1500);
    const src=c.createBufferSource();src.buffer=buf;
    D.loop(c,src,amount,D.feedback({time:8,cut:9200,drive:60,wet:100}),[]).connect(c.destination);src.start(0);
    const out=(await c.startRendering()).getChannelData(0);
    ok(out.every(z=>Math.abs(z)<=1)&&rms(out)>.0001&&rms(out.slice(-sr/2))<1e-5,'unstable feedback '+amount);
   }
   const loop=await render({modPatch:rack([{type:'loop',value:92,loop:{wet:65}}])});
   ok(diff(loop.x,ref)>.001,'rack return');
   return {standard,hq,attenuationDb:atten,splitError:split,granularDelta:diff(grains.x,again.x),unison:d.count};
  }));
  await page.click('#s3s_synthTabs button:text-is("MATRIX")');await settle(page);
  await page.click('.s2-mx-card button[data-openlab="studio"]');
  const lab=page.locator('.vlab');
  const click=(name)=>lab.getByRole('button',{name,exact:true}).click();
  const set=async (name,val)=>{
   await lab.getByLabel(name,{exact:true}).fill(String(val));await page.keyboard.press('Tab');
  };
  const checkLayout=async name=>{
   await settle(page);
   const result=await lab.evaluate(e=>({width:e.clientWidth,content:e.scrollWidth}));
   assert.ok(result.width>=result.content-2,name+' '+JSON.stringify(result));
   if(process.env.VD_STUDIO_SHOT)await lab.screenshot({path:process.env.VD_STUDIO_SHOT+name+'.png'});
  };
  await click('Activar Warp');await set('Intensidad 1 %',-44);await checkLayout('warp');
  await click('Tabla FFT');await checkLayout('fft');await click('Aplicar a copia');
  await click('Modal');await click('Resonador modal');await set('Modos',9);await checkLayout('modal');
  await click('Granos');await click('Evolución');await set('Reversa %',23);await set('P4',27);await checkLayout('grains');
  await click('Unison');await click('Unison global');await set('Copias',6);await click('Vincular B');
  await click('Estéreo');await click('Movimiento L/R');await set('Hz R',3);await checkLayout('stereo');
  await click('Timbre');await click('Formantes');await click('5 bandas');await click('Doble pendiente');
  await click('Distorsión');await lab.getByLabel('Conexión',{exact:true}).selectOption('4');
  await set('Drive C %',44);await click('Activar cadena · 4× + compensación');await checkLayout('drive');
  await click('Cerrar');
  await page.locator('.s2-modular summary').first().click();
  await page.getByRole('button',{name:'+ Módulo',exact:true}).click();
  await page.getByLabel('Módulo 1',{exact:true}).selectOption('loop');
  await page.getByLabel('Eco ms 1',{exact:true}).fill('145');await page.keyboard.press('Tab');
  const get=()=>page.evaluate(()=>s3SerumApi.exportState().patch);
  const saved=await get();
  const v=saved.lab.studio;
  assert.ok(saved.AwtId&&saved.AwtCycle===512);
  assert.equal(v.A.warp.stages[0].amount,-44);assert.equal(v.modal.count,9);
  assert.equal(v.A.grains.position[3],27);
  assert.equal(v.A.grains.reverse,23);assert.equal(v.A.stereo.sides[1].rate,3);
  assert.deepEqual(v.unison.links,[true,false,true]);
  assert.equal(saved.lab.design.drive.stages[2].amount,44);
  assert.ok(saved.lab.design.F1.ext.steep);
  assert.equal(saved.modPatch.slots[0].loop.time,145);
  await page.evaluate(async()=>{
   const d=VigilioDAW,pkg=await d.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   if(!await d.loadProjectPackage(new File([pkg.blob],'design.vdawpack'),{quiet:true}))throw Error('reload');
  });
  const restored=await get();
  assert.deepEqual(restored.lab,saved.lab);assert.deepEqual(restored.modPatch,saved.modPatch);
  assert.equal(restored.AwtId,saved.AwtId);
  await page.setViewportSize({width:390,height:800});
  await page.locator('.s2-mx-card button[data-openlab="studio"]').evaluate(b=>b.click());
  await checkLayout('mobile');
  for(const pane of ['Modal','Granos','Unison','Estéreo','Tabla FFT','Imagen','Inspector','Biblioteca','Análisis A/B']){
   await click(pane);await checkLayout('mobile-'+pane);
  }
  await click('FM / PM · precisión extra');assert.equal((await get()).lab.studio.precision,true);
  for(const [action,mode] of [['Medir módulos','aislado'],['Medir cadena','cadena']]){
   await click(action);
   await lab.getByText(new RegExp('#1 loop · [0-9.]+ ms · '+mode)).waitFor({timeout:10000});
   await checkLayout(action);
  }
  await click('Capturar A');await lab.getByText('Oír A',{exact:true}).waitFor({timeout:6000});
  await click('Capturar B');await lab.getByText('Oír B',{exact:true}).waitFor({timeout:6000});
  await click('Biblioteca');await lab.getByPlaceholder('Nombre de cadena',{exact:true}).fill('Echo');await click('Guardar cadena');
  await click('Recuperar');await click('Inspector');await click('Variar OSC A');await click('Volver a base');
  await click('Biblioteca');
  const original=await get();
  await lab.getByPlaceholder('Nombre de cadena FX',{exact:true}).fill('Main + returns');
  await click('Guardar FX');
  await lab.getByRole('button',{name:'Recuperar FX'}).waitFor({timeout:2000});
  await page.evaluate(()=>{
   const key='vd.synthFx.v1',raw=JSON.parse(localStorage.getItem(key));
   const bad=structuredClone(raw[0]);bad.fx.order=['__proto__'];
   const fx=raw[0].fx;
   fx.order=['EQ','CHORUS'];fx.values.eq=4;fx.values.master=1;fx.values.Apos=7;
   fx.bus={main:{A:50},lanes:[{send:{A:40},chain:['EQ']}]};
   raw.push(bad);localStorage.setItem(key,JSON.stringify(raw));
  });
  await click('Inspector');await click('Biblioteca');
  await click('Recuperar FX');
  const recalled=await get();
  assert.equal(recalled.eq,4);assert.equal(recalled.lab.bus.lanes[0].send.A,40);
  assert.equal(recalled.master,original.master);assert.equal(recalled.Apos,original.Apos);
  assert.deepEqual(recalled.modPatch,original.modPatch);
  assert.deepEqual(await page.evaluate(()=>s3SerumApi.exportState().fxChain),['EQ','CHORUS']);
  await click('Deshacer');assert.deepEqual(await get(),original);
  await click('Eliminar FX');await checkLayout('library');
  await click('+ Shift SSB');
  await click('Cerrar');const graph=page.locator('.s2-modular').first();
  if(!await graph.evaluate(e=>e.open))await graph.locator('summary').click();
  await graph.locator('svg g[role=button]').first().click();
  await graph.locator('svg text[role=button]').last().click();
  assert.equal((await get()).modPatch.slots[1].a,'1');
  assert.deepEqual(errors,[]);
  console.log('Sound design, browser controls and project recall OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e,errors);process.exitCode=1});
