// Offline signal checks and editor round trip. No speakers, files or user session.
const {chromium,openStudio,settle,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await openStudio(browser,1366,768,false);
  if(process.env.VD_NO_SIMD==='1'){await page.addInitScript(()=>{window.WebAssembly=undefined});await page.reload()}
  await page.waitForFunction(()=>window.__vdIdbRestored);
  await page.locator('dialog.vd-ps-dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  await page.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));
  await settle(page);
  for(const id of ['vdAddSerumBtn','vdTabDevSerum']){
   await page.locator('#'+id).first().evaluate(el=>el.click());await settle(page);
  }
  console.log(await page.evaluate(async()=>{
   const api=s3SerumApi,L=VigilioSynthLab;
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   const diff=(a,b)=>a.reduce((top,v,i)=>Math.max(top,Math.abs(v-b[i])),0);
   const valid=x=>x.every(Number.isFinite)&&x.some(z=>Math.abs(z)>.0001);
   const base={...api.initialSynthState().patch,engineSeed:9,noiseOn:0,Bon:0,Con:0,subOn:0,analogDrift:0,Arand:0,Auni:3,Awarp:2,Aamount:44,
    phaseAlign:1,oscQuality:1,F1on:1,F1type:4,Aroute:1,F1mix:100,dist:20,distMix:100,fxDistOn:1,outputClean:1};
   const bad=L.clean({design:{F1:{bands:[null,{q:NaN,from:-50}]},A:{ratio:99},drive:{stages:[null],mode:45}}}).design;
   check(bad.F1.bands[1].q===7&&bad.F1.bands[1].from===40&&bad.A.ratio===16&&bad.drive.mode===3,'bounds');
   const cfg=L.design(),a=L.tone({motion:{on:true,morph:95,shift:4,stretch:160}});
   check(L.evolve(a,0).shift===0&&L.evolve(a,100).shift===4&&L.evolve(a,50).morph===47.5,'evolution');
   let maxError=0;
   for(const mode of [6,7])for(const r of [1,7,16])for(const pos of [0,32,99]){
    const d={dual:true,second:32,phase:-131,nest:100};
    const x=VigilioDSP.cycle(mode,r,pos,100,false,d),y=VigilioDSP.cycle(mode,r,pos,100,true,d);
    maxError=Math.max(maxError,diff(x,y));
    for(let j=0;j<x.length;j+=17)check(Math.abs(x[j]-VigilioDSP.sample(j/x.length,mode,r,pos,100,d))<1e-10,'preview');
   }
   check(maxError<1e-10,'SIMD '+maxError);
   const bins=new Float32Array(257);bins[3]=1;
   function partials(pos){
    const r=new Float32Array(257),im=r.slice();
    L.partials(r,im,256,a,bins,null,pos);
    return r;
   }
   check(diff(partials(0),partials(100))>.1,'spectral change');
   async function test(d,changes={},transport=true,sr=48000){
    const c=new OfflineAudioContext(2,12000,sr);
    const p={...base,lab:d?{design:d}:undefined,...changes};
    const g=api.graphFor(c,p,['DISTORTION'],{transport,destination:c.destination});
    const v=api.voice(c,g,p,[],48,100,0,.2,48,false,new Set());
    if(d?.A.mode===1)check(v.banks[0].bank.fmTracker.ratio===d.A.ratio,'bank');
    const b=await c.startRendering(),x=b.getChannelData(0);
    check(valid(x)&&valid(b.getChannelData(1)),'finite stereo');
    g.dispose?.();
    return x;
   }
   const input=Float32Array.from({length:48000},(_,i)=>.45*Math.sin(i*2*Math.PI*220/48000));
   const {assetId}=window.__vdSerumWtBridge.registerRawChannelsSync([input],'calibration.wav',48000);
   const spectral={Amode:3,AspectralSource:1,AsmpId:assetId,AsampleRoot:57,AsmpPos:75,
    spectralEngine:3,Awarp:0,Auni:1,lab:{A:L.tone({sourcePhase:true,filter:256,motion:{on:true,morph:95}})}};
   const moved=await test(null,spectral);
   spectral.lab.A.motion.on=false;
   check(diff(moved,await test(null,spectral))>.001,'motion on analysed source');
   const classic=await test(),neutral=await test(cfg);
   const repeat=await test(); check(diff(classic,neutral)<2e-6,'legacy null '+diff(classic,neutral)+' repeat '+diff(classic,repeat));
   for(const Amode of [6,7]){
    const p={Amode,Awarp:0,Apos:49};
    const x=await test(cfg,p);
    cfg.A.dual=true;cfg.A.nest=50;
    check(diff(x,await test(cfg,p))>.001,'HD change '+Amode);cfg.A.dual=false;
   }
   cfg.A.mode=1;cfg.A.ratio=1.414;
   const fm=await test(cfg);check(diff(classic,fm)>.001,'ratio');
   cfg.A.mode=2;check(diff(fm,await test(cfg))>.001,'fixed');
   cfg.F1.on=true;
   const from=await test(cfg,{F1cut:0}),to=await test(cfg,{F1cut:100});
   check(diff(from,to)>.001,'formant morph');
   cfg.drive.on=true;
   const outputs=[];let parity=0;
   for(let mode=0;mode<4;mode++){
    cfg.drive.mode=mode;
    const x=await test(cfg);
    for(const prev of outputs)check(diff(x,prev)>.0001,'drive '+mode);
    const live=await test(cfg,{},false);parity=Math.max(parity,diff(x,live));
    outputs.push(x);
    await test(cfg,{},true,44100);
    await test(cfg,{},true,96000);
   }
   const cv=L.formants(new OfflineAudioContext(2,128,48000),[],cfg.F1,60);
   for(const u of [0,50,100]){
    const f=api.cutoff(u),p=cv.parameters(f,4);
    check(p.every(([,n],i)=>n===cv.map(i,f,4)),'control mapping');
    check(Math.abs(p[0][1]-Math.sqrt((u===100?280:800)*(u===0?800:280)))<.01,'log sweep');
   }
   // Check the actual impulse response of dry/wet alignment, including the extra 4x paths.
   const peaks=[];let reference,splitError=0;
   for(const mode of [0,1,2,3]){
    const c=new OfflineAudioContext(2,1024,48000),b=c.createBuffer(2,1024,48000);
    b.getChannelData(0)[16]=.001;b.getChannelData(1)[16]=.0003;
    const s=c.createBufferSource();s.buffer=b;
    const d=L.design({drive:{mode,on:true,stages:[{amount:0,trim:0},{amount:0,trim:0}]}}).drive;
    s.connect(L.drivePair(c,[],d,c.destination,()=>new Float32Array([-1,0,1])));
    s.start();
    const rendered=await c.startRendering(),x=rendered.getChannelData(0);
    if(mode===1)reference=rendered;
    if(mode>=2)for(const ch of [0,1])splitError=Math.max(splitError,diff(reference.getChannelData(ch),rendered.getChannelData(ch)));
    peaks.push(x.indexOf(Math.max(...x))-16);
    check(Math.abs(peaks.at(-1)-L.driveCount(d)*vdPhase.frames(48000,'4x'))<=2,'delay '+peaks);
   }
   check(splitError<1e-7,'split or M/S failed to sum '+splitError);
   check(parity<1e-5,'transport vs interactive '+parity);
   check(VigilioDSP.simd()===!!window.WebAssembly,'unexpected SIMD state');
   return {parity,splitError,simd:VigilioDSP.simd(),maxError,legacy:diff(classic,neutral),repeat:diff(classic,repeat),peaks,driveMax:outputs.map(x=>Math.max(...x))};
  }));
  await page.click('[data-osc-detail="shape-A"]');await settle(page);
  await page.click('[data-designosc="A"]');
  await page.locator('.vlab').getByRole('button',{name:'Activar PM HD',exact:true}).click();
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(()=>s3SerumApi.patch.Amode),7);
  await page.click('#s3s_synthTabs button:text-is("MATRIX")');
  await page.click('.s2-mx-card button[data-openlab="design"]');
  const lab=page.locator('.vlab');
  const click=name=>lab.getByRole('button',{name,exact:true}).click();
  await click('Bases');
  const before=await page.evaluate(()=>s3SerumApi.exportState());
  const cards=lab.locator('.vl-bases button');
  assert.equal(await cards.count(),6);
  for(let i=0;i<6;i++){
   await cards.nth(i).click();await click('Aplicar en A');
   const audit=await page.evaluate(async()=>{
    const api=s3SerumApi,{patch:p,routes,fxChain}=api.exportState();
    const c=new OfflineAudioContext(2,10000,48000);
    const g=api.graphFor(c,p,fxChain,{transport:true,destination:c.destination});
    api.voice(c,g,p,routes,45,105,0,.15,45,false,new Set());
    const x=(await c.startRendering()).getChannelData(0);
    g.dispose?.();
    return [p.lab.design.A.dual,p.lab.design.drive.on,Math.max(...x.map(Math.abs))];
   });
   assert.ok(audit[0]&&audit[1]&&audit[2]>.0001&&audit[2]<1.01,JSON.stringify(audit));
   await click('Deshacer');
   assert.deepEqual(await page.evaluate(()=>s3SerumApi.exportState()),before);
  }
  await click('Formantes');
  await click('Ruta A → F1');await click('LFO');
  if(process.env.VD_SHOT)await lab.screenshot({path:process.env.VD_SHOT});
  await click('FM');await lab.locator('select').selectOption('1');await click('×1.414');await click('Activar FM en A');
  await click('Distorsión');await lab.locator('select').first().selectOption('2');
  await click('Activar cadena · 4× + compensación');
  await click('Cerrar');await settle(page);
  const state=await page.evaluate(async()=>{
   const d=VigilioDAW,pkg=await d.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   if(!await d.loadProjectPackage(new File([pkg.blob],'lab.vdawpack'),{quiet:true}))throw Error('reload');
   const {patch:p,routes,fxChain}=s3SerumApi.exportState(),v=p.lab.design;
   return [v.F1.on,p.F1type,p.Awarp,v.A.mode,v.A.ratio,v.drive.on,v.drive.mode,fxChain.includes('DISTORTION'),routes.some(r=>r[0]==='LFO'&&r[1]==='F1cut')];
  });
  assert.deepEqual(state,[true,4,2,1,1.414,true,2,true,true]);
  assert.deepEqual(errors,[]);
  console.log('Timbre UI and project round trip OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e,errors);process.exitCode=1});
