// Browser + real OfflineAudioContext. Synthetic calibration signals, no project files.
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
  const click=async sel=>page.locator(sel).first().evaluate(e=>e.click());
  const lab=async name=>page.locator('.vlab').getByRole('button',{name,exact:true}).first().click({timeout:2500});
  await click('[data-envtab="3"]');await click('[data-openlab="mseg"]');
  await lab('Pulso');
  if(process.env.VD_SHOT)await page.locator('.vlab').screenshot({path:process.env.VD_SHOT});
  await lab('Añadir punto');
  assert.equal(await page.evaluate(()=>s3SerumApi.patch.lab.mseg.ENV3.points.length),6);
  await lab('Eliminar punto');await lab('Operadores');await lab('Envolvente Op 1');await lab('Arco');
  assert.equal(await page.evaluate(()=>s3SerumApi.patch.lab.mseg.OP1.points.length),4);
  await lab('Cerrar');
  await settle(page);
  assert.equal(await page.evaluate(async()=>{
   const d=VigilioDAW,a=s3SerumApi,original=JSON.stringify(a.patch.lab.mseg);
   const pkg=await d.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   if(!await d.loadProjectPackage(new File([pkg.blob],'mseg.vdawpack'),{quiet:true}))return false;
   return JSON.stringify(a.patch.lab?.mseg)===original;
  }),true,'project recall');
  console.log(await page.evaluate(async()=>{
   const api=s3SerumApi,L=VigilioSynthLab;
   const ok=(test,msg)=>{if(!test)throw Error(msg)};
   const env={on:true,points:[[0,0,0],[80,1,1],[150,0,-.5],[240,1,0],[350,.7,0]],tail:.4};
   const clean=L.clean({mseg:{ENV1:env,OP7:env,ENV2:{on:true,points:[[0,0,0],[0,1,0]]}}});
   ok(JSON.stringify(clean.mseg)===JSON.stringify({ENV1:env}),'validation');
   ok(L.msegAt(env,.04)===1/32&&L.msegAt(env,1)===.7,'curvature/hold');
   const base={...api.initialSynthState().patch,master:80,engineSeed:9,Aon:1,Alevel:65,Aphase:0,Arand:0,Apos:0,Awave:0,AbasicExact:1,Awarp:0,Auni:1,Aoct:0,Aroute:0,Bon:0,Con:0,subOn:0,noiseOn:0,outputClean:1,phaseAlign:1,oscQuality:1,F1on:0,F2on:0,attack:2,decay:3,sustain:100,release:20};
   const rms=a=>Math.sqrt(a.reduce((s,x)=>s+x*x,0)/a.length);
   const delta=(a,b)=>rms(a.map((v,i)=>v-b[i]));
   async function render(fields={},routes=[],gate=.41){
    const sr=48000,c=new OfflineAudioContext(2,sr/2,sr);
    const p={...base,...fields},g=api.graphFor(c,p,[],{transport:true,destination:c.destination});
    const plan=api.compileVoiceAutomation(routes);
    const v=api.voice(c,g,p,routes,69,108,0,gate,69,false,plan.targets);
    if(plan.hasAny)api.scheduleVoiceAutomation(c,v,p,routes,0,gate,()=>null,{},plan);
    api.runOfflineAutomationQueue(c);
    const y=(await c.startRendering()).getChannelData(0);
    ok(y.every(Number.isFinite)&&rms(y)>.00001,'invalid audio '+JSON.stringify(fields).slice(0,110));
    v.dispose();g.dispose?.();return y;
   }
   const a=await render(),amp=await render({lab:clean}),short=await render({lab:clean},[],.068);
   ok(delta(a,amp)>.01&&rms(amp.slice(0,1450))<.001,'amp attack');
   ok(rms(short.slice(4400))<1e-7&&rms(short.slice(3100,3300))>.001,'early release');
   const off=await render({lab:{mseg:{ENV1:{...env,on:false}}}});
   ok(!delta(a,off),'bypass must null');
   const patch={...base,lab:{mseg:{ENV2:env,ENV3:env,ENV4:env}}};
   for(const matrixDetail of [0,1,2])for(const source of ['ENV2','ENV3','ENV4']){
    const y=await render({...patch,matrixDetail,Alevel:0},[[source,'Alevel',65]]);
    ok(delta(y,a)>.01&&rms(y.slice(5900,7100))<rms(y.slice(11000,12500))*.25,'matrix '+matrixDetail+source);
   }
   const depth=[['LFO1','Alevel',25],['ENV2','lfoDepth',85]];
   const nested=await render({...patch,lfoDepth:0,matrixDetail:2},depth);
   ok(delta(nested,a)>.005,'LFO depth routing');
   const ops=L.operators({on:true});ops.voices[0].out=0;
   for(let i=1;i<=6;i++){
    const port='OP'+i;
    const rack=api.readModPatch({on:true,mix:100,slots:[{type:'gain',a:port,b:'IN',value:0}]});
    const y=await render({Aon:0,lab:{ops,mseg:{[port]:env}},modPatch:rack});
    ok(rms(y.slice(0,1400))<.001,'modular '+port);
   }
   ops.voices[0].out=80;
   const results=[];
   for(const mode of [0,1,2]){
    ops.links[6]={mode,depth:65};ops.links[0]={mode,depth:9};
    results.push(await render({Aon:0,lab:{ops}}));
   }
   ok(delta(results[0],results[1])>.001&&delta(results[1],results[2])>.001,'FM PM RM');
   const {destinations,sources}=api.productionMatrix(),fail=[];
   for(const k of destinations){
    const d=api.D[k],range=d.max-d.min;
    const p={...patch,[k]:d.min+range*.5};
    for(const src of sources)for(const depth of [-100,100]){
     for(const t of [0,.04,.08,.125,.25,1.1]){
      const x=api.modValue(k,p,[[src,k,depth]],t,108,69);
      ok(Number.isFinite(x)&&x>=d.min&&x<=d.max,'range '+src+' '+k);
     }
    }
    const xs=Array.from({length:81},(_,j)=>api.modValue(k,p,[['ENV2',k,35]],j*.001,108,69));
    if(new Set(xs).size<80||Math.abs(xs[80]-xs[0]-range*.35)>1e-5)fail.push(k);
   }
   ok(!fail.length,'resolution '+fail);
   return {destinations:destinations.length,sources:sources.length,earlyRelease:rms(short.slice(4400)),bypass:delta(a,off)};
  }));
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
