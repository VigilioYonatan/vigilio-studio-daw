// Local tests use synthetic probes, disconnected live graphs and isolated browser storage.
const assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
(async()=>{
 const b=await chromium.launch();
 try{
  const page=await openStudio(b,1366,768,false);
  page.setDefaultTimeout(7000);
  await page.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));await settle(page);
  for(const id of ['vdAddSerumBtn','vdTabDevSerum']){
   await page.locator('#'+id).first().evaluate(e=>e.click());await settle(page)
  }
  console.log(await page.evaluate(async()=>{
   const E=VigilioEngine,a=s3SerumApi,L=VigilioSynthLab,ok=(x,msg)=>{if(!x)throw Error(msg)};
   await vdPhase.ready;
   const sr=48000,p={...a.initialSynthState().patch,Aon:1,Auni:1,Bon:0,Con:0,subOn:0,noiseOn:0,Arand:0,engineSeed:7,
    F1on:0,F2on:0,outputClean:1,phaseAlign:1,oscQuality:1,attack:1,sustain:100,release:30,analogDrift:0};
   const energy=x=>Math.sqrt(x.reduce((s,n)=>s+n*n,0)/x.length);
   const diff=(x,y)=>energy(x.map((v,i)=>v-y[i]));
   const render=async(cfg,notes=[69],rate=sr,chain=[],transport=true)=>{
    const c=new OfflineAudioContext(2,Math.round(rate*.36),rate),patch={...p,...cfg};
    const g=a.graphFor(c,patch,chain,transport?{transport:true,destination:c.destination}:null);
    const vv=notes.map(n=>a.voice(c,g,patch,[],n,100,0,.29,n,false,new Set()));
    const data=await c.startRendering();
    for(const v of vv)v.dispose();g.dispose?.();
    const x=data.getChannelData(0);
    ok(x.every(Number.isFinite),'non-finite');return x;
   };
   const lane=(chain=[],params={},poly=false)=>({chain,params,send:{A:100},poly});
   const bus=(l,m=0,l2)=>({lab:{bus:E.buses({main:{A:m},lanes:[l,l2]})}});
   const clean=await render({}),only=await render(bus(lane()));
   const off=await render(bus({...lane(),on:false}));
   ok(energy(clean)>.01&&diff(clean,only)<.00001&&energy(off)===0,'main / bypass '+[energy(clean),diff(clean,only),energy(off)]);
   const sum=await render(bus(lane(),0,lane()));
   ok(diff(sum,clean.map(v=>2*v))<.00001,'parallel sum');
   for(const name of ['EQ','FILTER FX','BODE','DELAY','CHORUS','CONVOLVE']){
    const x=await render(bus(lane([name])));
    ok(energy(x)>.0001,'empty or invalid bus '+name);
   }
   // Route three distinct oscillators into MAIN, BUS 1 and BUS 2 respectively.
   const all={Bon:1,Con:1,Bsemi:3,Csemi:7,Buni:1,Cuni:1,Brand:0,Crand:0,Blevel:54,Clevel:46};
   const isolated=await render({...all,lab:{bus:E.buses({main:{A:100,B:0,C:0},
    lanes:[{send:{B:60}},{send:{C:25}}]})}});
   const B=await render({...all,Aon:0,Con:0}),C=await render({...all,Aon:0,Bon:0});
   ok(energy(B)>.01&&energy(C)>.01&&diff(isolated,clean.map((y,i)=>y+.6*B[i]+.25*C[i]))<1e-5,'A/B/C sends');
   const fx=lane(['DISTORTION'],{dist:84});
   const chord=[57,60],left=await render(bus(fx),chord);
   const voice=bus({...fx,poly:true}),right=await render(voice,chord);
   const one=await render(voice,[57]),two=await render(voice,[60]);
   for(const probe of [fx,lane(['EQ'],{eqMidGain:2})]){
    const cfg=bus(probe);
    const inline=await render(cfg.lab.bus.lanes[0].params,chord,sr,probe.chain);
    ok(diff(inline,await render(cfg,chord))<2e-5,'static vs main '+probe.chain[0]);
   }
   const polyError=diff(right,one.map((v,i)=>v+two[i]));
   ok(polyError<.00001&&diff(left,right)>.001,'note isolation '+[polyError,diff(left,right)]);
   ok(diff(left,await render(bus(fx),chord,sr,[],false))<.00001,'preview vs transport');
   for(const rate of [44100,48000,96000]){
    const latency=vdPhase.frames(rate,'compressor');
    const dry=await render({},[60],rate);
    const both=await render(bus(lane(['COMPRESSOR'],{comp:0}),100),[60],rate);
    const wet=await render(bus(lane(['COMPRESSOR'],{comp:60})),[60],rate);
    const mixed=await render(bus(lane(['COMPRESSOR'],{comp:60}),100),[60],rate);
    ok(diff(mixed.slice(latency).map((x,i)=>x-wet[i+latency]),dry.slice(0,-latency))<2e-5,'active compressor alignment '+rate);
    const error=diff(both.slice(latency),dry.slice(0,-latency).map(v=>2*v));
    ok(error<.00002,'PDC '+rate+' '+error);
   }
   const level=Array(32).fill(0);level[1]=100;
   const tone=L.tone({gain:level,stretch:150,free:{on:true}});
   const partial=await render({Amode:4,lab:{A:tone}});
   function power(x,f,at=.05){
    let r=0,i=0;
    for(let j=0;j<sr*.1;j++){const phi=2*Math.PI*f*j/sr,v=x[Math.round(at*sr)+j];r+=v*Math.cos(phi);i+=v*Math.sin(phi)}
    return Math.hypot(r,i);
   }
   const purity=power(partial,1100)/(power(partial,880)+power(partial,1320)+1e-8);
   ok(purity>100,'real fractional partial '+purity);
   const prism=await render({Amode:4,lab:{A:{...tone,free:{on:true,prism:65}}}});
   ok(diff(prism,partial)>.01,'prism');
   const input=Float32Array.from({length:sr/2},(_,j)=>.25*Math.cos(Math.PI*2*(j*(420+40*j/sr))/sr)+.08*Math.sin(j*j*.4321)+(j===4000?.5:0));
   const stereo=[input,input.map(v=>-v*.7)];
   const spec=L.tone({filter:256,free:{on:true}}),run=u=>E.track(stereo,sr,440,{...spec,free:E.free(u)},vdSpectrumFFT);
   const neutral=run(),harm=run({hit:0,residual:0}),noise=run({hit:0,tonal:0}),hit=run({tonal:0,residual:0});
   const recon=Math.max(...stereo.map((x,c)=>diff(x,harm.out[c].map((v,j)=>v+noise.out[c][j]+hit.out[c][j]))));
   ok(recon<1e-6&&neutral.matches>15&&[harm,noise,hit].every(s=>energy(s.out[0])>.00001),'spectral reconstruction '+recon);
   const pure=Float32Array.from({length:sr/2},(_,j)=>.4*Math.sin(Math.PI*2*j*440/sr));
   const raised=E.track([pure],sr,440,{...spec,free:E.free({cents:[1200]})},vdSpectrumFFT).out[0];
   ok(power(raised,880) > 15*power(raised,440),'tracking pitch '+[power(raised,440),power(raised,880)]);
   const bridge=window.__vdSerumWtBridge,{assetId}=bridge.registerRawChannelsSync(stereo,'probe.wav',sr);
   const opt={...p,Amode:3,AsmpId:assetId,AsampleRoot:69,AsmpPos:0,AspectralSource:1,lab:{A:spec}};
   const prep=await E.prepare(bridge.getSpectralMedia(assetId),opt,'A',spec);
   ok(prep.matches>0,'worker');
   const tracked=await render(opt);ok(energy(tracked)>.001&&diff(tracked,await render(opt))<1e-6,'render / reuse');
   const slots=Array.from({length:32},(_,i)=>({type:'gain',value:0,a:i?String(i):'IN',b:'IN'}));
   slots[0]={type:'sine',a:'IN',b:'A',value:4};
   slots[1]={type:'lowpass',a:'A',b:'IN',cv:'1',depth:77,value:1000};
   const mod=()=>a.readModPatch({slots,on:true,mix:100});
   ok(mod()?.slots.length===32,'rack size');
   const cv=await render({modPatch:mod()});slots[1].depth=0;
   ok(diff(cv,await render({modPatch:mod()}))>.001,'audio CV');
   slots[1].cv='2';ok(!mod(),'cycle');
   for(const type of ['pm','fold','rectify','allpass']){
    const modPatch=a.readModPatch({slots:[{type,a:'A',b:'A',value:60}],on:true,mix:100});
    ok(modPatch&&energy(await render({modPatch}))>.001,type);
   }
   return {polyError,recon,purity,linked:neutral.matches,worker:prep.matches};
  }));

  console.log(await page.evaluate(async()=>{
   const E=VigilioEngine,a=s3SerumApi,c=new AudioContext(),results=[];
   const quiet=c.createGain();quiet.gain.value=0;quiet.connect(c.destination);
   await c.resume();
   try{
    for(const uni of [1,8,16]){
     const p={...a.initialSynthState().patch,Auni:uni,Arand:0,Adet:0,Awidth:0,Ablend:100,Apan:100,Aon:1,Bon:0,Con:0,F1on:0,F2on:0,outputClean:1};
     const g=a.graphFor(c,p,[],{transport:true,meterTrack:'audit',destination:quiet});
     // Leave enough lead time to start the whole unison bank in one sample frame.
     const v=a.voice(c,g,p,[],60,100,c.currentTime+.08,1,60,false,new Set());
     E.readMeters(c,'audit','A');
     await new Promise(r=>setTimeout(r,175));
     const readings=[];
     for(let j=0;j<5;j++){
      const m=E.readMeters(c,'audit','A');
      readings.push(m.A);
      if(j===3){
       const part=Array.from({length:uni},(_,i)=>m['U'+i]);
       if(!part.every(v=>v>1e-5)||m['U'+uni]!=null)throw Error('missing unison '+JSON.stringify(m));
       if(Math.abs(part.reduce((a,b)=>a+b,0)-m.A)>.04)throw Error('unison mismatch');
      }
      await new Promise(r=>setTimeout(r,22));
     }
     const rms=readings.sort((a,b)=>a-b)[2];
     results.push(rms);
     const other=E.readMeters(c,'other','A');
     if(other.A||other.U0)throw Error('meter leak between tracks');
     v.dispose();g.dispose();E.hide();
    }
    if(!results.every(x=>x>.005&&Math.abs(x/results[0]-1)<.16))throw Error('unison '+results);
    return {stereoRMS:results};
   }finally{await c.close()}
  }));
  const tab=async name=>{await page.click('#s3s_synthTabs button:text-is("'+name+'")');await settle(page)};
  await tab('MIX');
  await page.selectOption('#s3s_uniInspect','A');
  await page.waitForSelector('#s3s_uniBars span:visible',{timeout:2000});
  await tab('FX');
  const lane=async id=>page.click('[data-fxbus="'+id+'"]');
  await lane('BUS 1');
  await page.click('#s3s_fxAddBtn');await page.getByLabel('A → BUS 1 %',{exact:true}).fill('52');await page.keyboard.press('Tab');
  await page.getByRole('button',{name:'Compartido',exact:true}).click();
  if(process.env.VD_SHOT)await page.locator('#s3s_fxPage').screenshot({path:process.env.VD_SHOT});
  await lane('BUS 2');
  await page.selectOption('#s3s_fxAddSel','EQ');await page.click('#s3s_fxAddBtn');
  await lane('MAIN');
  const read=()=>page.evaluate(()=>s3SerumApi.exportState());
  const saved=await read();
  assert.deepEqual(saved.fxChain,[]);
  assert.deepEqual(saved.patch.lab.bus.lanes.map(x=>x.chain),[['DISTORTION'],['EQ']]);
  assert.equal(saved.patch.lab.bus.lanes[0].send.A,52);
  assert.ok(saved.patch.lab.bus.lanes[0].poly);
  await tab('MATRIX');
  await page.click('.s2-mx-card button[data-openlab="design"]');
  const lab=page.locator('.vlab');
  const click=name=>lab.getByRole('button',{name,exact:true}).click();
  await click('Parciales');await click('ADDITIVE');await click('Frecuencia libre');
  await lab.getByLabel('Prism ±',{exact:true}).fill('32');await page.keyboard.press('Tab');
  if(process.env.VD_LAB_SHOT)await lab.screenshot({path:process.env.VD_LAB_SHOT});
  await click('Cerrar');
  const saved2=await read();
  assert.equal(saved2.patch.lab.A.free.prism,32);
  await page.evaluate(async()=>{
   const d=VigilioDAW,pkg=await d.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   if(!await d.loadProjectPackage(new File([pkg.blob],'parallel.vdawpack'),{quiet:true}))throw Error('reload');
  });
  assert.deepEqual((await read()).patch.lab,saved2.patch.lab);
  await tab('MATRIX');
  await page.click('.s2-mx-card button[data-openlab="design"]');
  await click('Parciales');await click('SPECTRAL');
  const buffer=Buffer.alloc(44+24000);
  buffer.write('RIFF');buffer.writeUInt32LE(buffer.length-8,4);buffer.write('WAVEfmt ',8);
  buffer.writeUInt32LE(16,16);buffer.writeUInt16LE(1,20);buffer.writeUInt16LE(1,22);
  buffer.writeUInt32LE(48000,24);buffer.writeUInt32LE(96000,28);
  buffer.writeUInt16LE(2,32);buffer.writeUInt16LE(16,34);
  buffer.write('data',36);buffer.writeUInt32LE(buffer.length-44,40);
  for(let i=0;i<12000;i++)buffer.writeInt16LE(Math.round(9000*Math.sin(i*.06+i*i*.000006)),44+2*i);
  await lab.locator('input[type=file]').setInputFiles({name:'test.wav',mimeType:'audio/wav',buffer});
  await lab.getByText(/Fuente lista/).waitFor({timeout:5000});
  await click('Preparar análisis');
  await lab.locator('canvas[aria-label^="Picos"]').waitFor({timeout:5000});
  await click('Cerrar');
  console.log('Independent bus UI, tracking, pitch, project recall OK');
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e,errors);process.exitCode=1});
