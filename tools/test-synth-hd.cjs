// Run with Playwright Chromium. No user data, live MIDI or speakers required.
const {chromium,openStudio,settle,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await openStudio(browser,1366,768,false);
  if(process.env.VD_NO_SIMD==='1')await p.addInitScript(()=>{window.WebAssembly=undefined});
  const html=require('node:fs').readFileSync(__dirname+'/../index.html','utf8')
   .replace('window.s3SerumApi={','window.vdTestTable=hiFiTable;window.vdTestHeld=()=>[Array.from(voices.keys()),activeVoices.size];window.s3SerumApi={');
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored);
  await p.locator('dialog.vd-ps-dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  await p.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));
  await settle(p);
  for(const id of ['vdAddSerumBtn','vdTabDevSerum']){
   await p.locator('#'+id).first().evaluate(el=>el.click());await settle(p);
  }
  const report=await p.evaluate(async()=>{
   const api=s3SerumApi,d=VigilioDSP;
   const check=(v,m)=>{if(!v)throw Error(m)};
   let maxError=0;
   if(d.simd()){
    const basis=Array.from({length:33},(_,k)=>({cos:Float64Array.from({length:128},(_,j)=>Math.cos(2*Math.PI*k*j/128)),sin:Float64Array.from({length:128},(_,j)=>Math.sin(2*Math.PI*k*j/128))}));
    const samples=Float64Array.from({length:128},(_,i)=>Math.sin(i*.4)+Math.cos(4*i)*.4);
    const r=new Float32Array(33),im=r.slice(),R=r.slice(),I=r.slice();
    for(let j=0;j<128;j++)for(let k=1;k<=32;k++){
     R[k]+=samples[j]*basis[k].cos[j]/64;I[k]+=samples[j]*basis[k].sin[j]/64;
    }
    d.classic(samples,basis,32,r,im);
    check(r.every((x,i)=>x===R[i]&&im[i]===I[i]),'classic rounding');
   }
   for(const mode of [6,7])for(const ratio of [1,4,9,16]){
    const a=d.cycle(mode,ratio,79,100),b=d.cycle(mode,ratio,79,100,true);
    for(let i=0;i<a.length;i++)maxError=Math.max(maxError,Math.abs(a[i]-b[i]));
   }
   check(maxError<1e-10,'FM/PM error '+maxError);
   if(d.simd())for(const voices of [3,16]){
    const phases=Array.from({length:voices},(_,i)=>i*21);
    const rotated=d.rotate({R:new Float64Array(257),I:new Float64Array(257).fill(1)},phases);
    for(const [i,[r,im]] of rotated.entries())for(let k=1;k<=256;k++){
     const a=phases[i]*k*Math.PI/180;
     check(Math.abs(r[k]-Math.sin(a))<1e-6&&Math.abs(im[k]-Math.cos(a))<1e-6,'unison rotation');
    }
   }
   check([44100,48000,88200,96000,192000].map(sr=>d.drive({driveOversampling:3},sr)).join()==='4x,4x,2x,2x,none','auto drive');
   const base={...api.initialSynthState().patch,Amode:6,AratioHD:3,Aamount:62,Apos:22,Auni:5,Adet:27,Arand:100,
    engineSeed:91,AspreadMode:1,AmorphMode:5,AmorphAmt:50};
   async function render(changes){
    const c=new OfflineAudioContext(2,24000,48000);
    api.voice(c,{transport:true,input:c.destination},{...base,...changes},[],45,110,0,.28,45,false,new Set());
    const x=(await c.startRendering()).getChannelData(0);
    check(x.every(Number.isFinite)&&x.some(z=>Math.abs(z)>.001),'invalid render');
    return x;
   }
   const x=await render({});
   const fine={lab:{studio:{fineMotion:true}}};
   for(const sampleRate of [44100,48000,96000]){
    const context={sampleRate,createPeriodicWave:(r,q)=>r.map((x,i)=>Math.hypot(x,q[i]))};
    const patch={...base,Aoct:0,Asemi:0,Afine:0,Apitch:0,Adet:90,Auni:7,AratioHD:9,Aamount:90};
    const dry=vdTestTable(context,patch,'A',0,81,null);
    const detail=vdTestTable(context,{...patch,...fine},'A',0,81,null);
    const edge=.45*sampleRate/(880*2**(90*.65/1200));
    check(detail.every((v,k)=>Number.isFinite(v)&&(k<edge||v===0)),'upper limit '+sampleRate);
    check(detail.some((v,k)=>k>=edge*.90&&v<dry[k]),'no taper '+sampleRate);
    check(detail.every((v,k)=>k>edge*.85||Math.abs(v-dry[k])<1e-6),'changed lower partials');
   }
   if(!globalThis.WebAssembly)check(!d.simd(),'fallback');
   const zdf=async saturation=>{
    const ctx=new OfflineAudioContext(2,8192,48000);
    check(await VigilioVoices.prepare(ctx),'worklet unavailable');
    const filter=VigilioVoices.stateFilter(ctx,0,[],saturation);
    for(const [param,v] of filter.parameters(1100,16))param.value=v;
    const src=ctx.createOscillator();src.frequency.value=1100;
    src.connect(filter.input);filter.output.connect(ctx.destination);src.start();
    const y=(await ctx.startRendering()).getChannelData(0);
    check(y.every(Number.isFinite)&&y.some(v=>Math.abs(v)>.1),'ZDF invalid');
    return Math.max(...y.map(Math.abs));
   };
   check(await zdf(.6)<await zdf(0),'peak damping');
   const aFine=await render(fine),bFine=await render({...fine,Aamount:62.25});
   check(aFine.some((v,i)=>Math.abs(v-bFine[i])>1e-6),'sub-unit FM changes');
   const legacy=await render({Aamount:62.25});
   const legacyPeak=x.reduce((m,v,i)=>Math.max(m,Math.abs(v-legacy[i])),0);
   check(legacyPeak<1e-6,'legacy FM rounding '+legacyPeak);
   for(const update of [{},{Amode:7},{AmorphMode:6},{AratioHD:4},{AspreadMode:2}]){
    const y=await render(update);
    check(x.some((z,i)=>Math.abs(z-y[i])>1e-6)===!!Object.keys(update).length,'render '+JSON.stringify(update));
   }
   check(d.poolPreset(base,[],{})&&
    !d.poolPreset({...base,engineSeed:0},[],{})&&
    !d.poolPreset(base,[],{external:true})&&
    !d.poolPreset(base,[['AT','F1cut',30]],{}),'unsafe pooling');
   const c=new OfflineAudioContext(2,9600,48000),join=c.createChannelMerger(2);join.connect(c.destination);
   let made=0,disposed=0;
   const handles=[0,1].map(i=>{
    const tap=c.createGain();tap.connect(join,0,i);
    return d.lease(c,tap,'test',sum=>{
     made++;const src=c.createConstantSource();src.connect(sum);src.start(0);src.stop(.18);
     return {t:0,endTime:.18,os:[src],dispose(){disposed++}};
    });
   });
   handles[0].os[0].stop(.06);
   const audio=await c.startRendering();
   handles[0].dispose();handles[0].dispose();handles[1].dispose();
   check(made===1&&disposed===1&&audio.getChannelData(0)[4200]===0&&audio.getChannelData(1)[4200]===1,'independent mute');
   return {simd:d.simd(),maxError};
  });
  if(process.env.VD_NO_SIMD==='1')assert.equal(report.simd,false);
  console.log(report);
  await p.click('[data-osc-detail="shape-A"]');await settle(p);
  await p.click('[data-hd-tone="A:6"]');await settle(p);
  assert.equal(await p.evaluate(()=>s3SerumApi.patch.Amode),6);
  assert.ok(await p.locator('[data-hd="A"]').isVisible());
  assert.ok(!await p.locator('[data-labosc="A"]').isVisible());
  if(process.env.VD_SHOT)await p.screenshot({path:process.env.VD_SHOT});
  await p.keyboard.press('Escape');
  await p.click('[data-osc-detail="width-A"]:visible');await settle(p);
  await p.locator('select[data-param="AspreadMode"]').selectOption('3');
  await p.keyboard.press('Escape');
  const saved=await p.evaluate(async()=>{
   const d=VigilioDAW,pkg=await d.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   const loaded=await d.loadProjectPackage(new File([pkg.blob],'hd.vdawpack'),{quiet:true});
   if(!loaded)throw Error('load failed');
   const x=s3SerumApi.patch;
   return [x.Amode,x.AratioHD,x.AspreadMode,x.AmorphMode,x.Aamount];
  });
  assert.deepEqual(saved,[6,2,3,5,58]);
  await p.evaluate(async()=>{
   const a=s3SerumApi;await a.ensureAudio();
   a.setRoutes([['VEL','F1cut',-30]]);
   a.setMaxVoices(2);
   a.patch.release=350;
   a.playLiveNote(49,115);
   a.playLiveNote(52,28);
  });
  await settle(p);
  await p.click('#s3s_synthTabs button:text-is("MATRIX")');
  await settle(p);
  assert.match(await p.locator('#s3s_mxValue_0').innerText(),/F1cut.*Hz.*→.*Hz.*Σ/);
  const state=await p.evaluate(()=>{
   const a=s3SerumApi;
   a.playLiveNote(55,90);
   const first=vdTestHeld();
   a.playLiveNote(55,100);
   const retrigger=vdTestHeld();
   a.stopLiveNote(49);a.stopLiveNote(55);
   return [first,retrigger];
  });
  assert.deepEqual(state,[[[49,55],3],[[49,55],4]]);
  await p.waitForFunction(()=>vdTestHeld()[1]===0);
  assert.deepEqual(errors,[]);
  console.log('DSP, independent release, recipes and project round trip OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
