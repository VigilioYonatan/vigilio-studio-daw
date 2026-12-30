// Exercise each advertised matrix target in a patch where the parameter is audible.
// Use one deterministic note or dry FX bursts. Compare flat and moving envelopes.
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
  const result=await page.evaluate(async()=>{
   const api=s3SerumApi,sr=48000;
   await vdPhase.ready;
   const src=Float32Array.from({length:24000},(_,j)=>.2*Math.sin(2*Math.PI*(j<12500?220:660)*j/sr));
   const {assetId}=__vdSerumWtBridge.registerRawChannelsSync([src],'spectrum-calibration.wav',sr);
   const base={...api.initialSynthState().patch,master:80,engineSeed:9,grainSeed:42,noiseSeed:42,Aon:1,Alevel:50,Aphase:0,Arand:0,Apos:67,Awave:0,AbasicExact:1,Awarp:0,Auni:1,Aoct:0,Aroute:0,Bon:0,Con:0,subOn:0,noiseOn:0,outputClean:1,phaseAlign:1,oscQuality:1,F1on:0,F2on:0,attack:2,decay:3,sustain:100,release:20,matrixDetail:2,
    lab:{mseg:{ENV2:{on:true,points:[[0,0,0],[38,0,0],[147,1,-.5],[224,.2,.4]],tail:0}}}};
   const fx={dist:'DISTORTION',distMix:'DISTORTION',distFreq:'DISTORTION',comp:'COMPRESSOR',eq:'EQ',delay:'DELAY',delayTime:'DELAY',feedback:'DELAY',reverb:'CONVOLVE',chorus:'CHORUS',bodeMix:'BODE',bodeShift:'BODE'};
   async function render(key,active){
    const p=structuredClone(base),routes=[['ENV2',key,65]];
    if(!active)for(const pt of p.lab.mseg.ENV2.points)pt[1]=0;
    if(/^[ABC]/.test(key)){
     const o=key[0];
     p.Aon=0;
     const osc={on:1,level:40,phase:0,rand:0,pos:55,wave:0,basicExact:1,uni:3,det:12,width:35,pan:0,oct:0,route:0,mode:0,morphMode:1,morphAmt:45,morphPos:20,warp:0};
     if(key.endsWith('amount'))Object.assign(osc,{mode:6,amount:12});
     if(key.endsWith('smpPos'))Object.assign(osc,{mode:3,uni:1,spectralSource:1,smpId:assetId,sampleRoot:57,smpPos:5,spectralFreeze:0,morphMode:0});
     p.spectralEngine=1;
     for(const [k,v] of Object.entries(osc))p[o+k]=v;
    }else if(/^F[12]/.test(key)){
     const f=key.slice(0,2);p.Aroute=Number(f[1]);
     for(const [k,v] of Object.entries({on:1,type:0,res:12,fat:12,drive:15,mix:55,cut:38,level:60,pan:0}))p[f+k]=v;
    }else if(key.startsWith('noise'))Object.assign(p,{Aon:0,noiseOn:1,noiseType:0,noiseLevel:45,noiseWidth:30,noiseColor:54,noisePan:0,noisePitch:0,noiseRandom:0});
    else if(key==='subLevel')Object.assign(p,{Aon:0,subOn:1,subLevel:50,subDirect:0});
    else if(key==='bModADepth')Object.assign(p,{Bon:1,Blevel:45,Brand:0,Buni:1,bModAMode:1,bModADepth:5});
    else if(key==='lfoDepth'){p.lfoDepth=0;p.lfoRate=4;routes.push(['LFO1','Alevel',30])}
    if(fx[key])Object.assign(p,{fxBodeOn:1,bodeShift:35,bodeMix:35,fxChorusOn:1,chorus:12,fxConvOn:1,reverb:20,fxEqOn:1,eq:0,fxDistOn:1,dist:20,distMix:45,distFilterMode:1,distFreq:400,fxDelayOn:1,delay:key==='feedback'?95:36,delayTime:32,delayLink:1,delaySync:0,feedback:12,fxCompOn:1,comp:40,comp3b:0});
    const c=new OfflineAudioContext(2,19200,sr);
    const g=api.graphFor(c,p,fx[key]?[fx[key]]:[],{transport:true,destination:c.destination});
    const plan=api.compileVoiceAutomation(routes);
    let v;
    if(fx[key]){
     // Use the same dry bursts for both passes. Leave gaps to expose feedback tails.
     const source=c.createBufferSource(),buf=c.createBuffer(1,c.length,sr);
     const pcm=buf.getChannelData(0);
     for(let i=0;i<pcm.length;i++){
      const w=Math.min(1,(i%4800)/2400);
      pcm[i]=.36*Math.sin(Math.PI*w)**2*(Math.sin(i*.05)+.45*Math.sin(i*.59));
     }
     source.buffer=buf;source.connect(g.input);source.start(0);
     api.scheduleGraphAutomation(c,g,p,routes,0,.34,()=>null,{});
    }else{
     v=api.voice(c,g,p,routes,57,108,0,.34,57,false,plan.targets);
     if(plan.hasAny)api.scheduleVoiceAutomation(c,v,p,routes,0,.34,()=>null,{},plan);
    }
    api.runOfflineAutomationQueue(c);
    const a=await c.startRendering();
    v?.dispose();g.dispose?.();
    return a.getChannelData(0);
   }
   const failed=[],all=api.productionMatrix().destinations;
   for(const key of all){
    const a=await render(key,false),b=await render(key,true),control=await render(key,false);
    let energy=0,d=0,floor=0;
    for(let i=2400;i<a.length;i++){floor+=(control[i]-a[i])**2;energy+=a[i]**2;d+=(b[i]-a[i])**2;}
    if(!(Number.isFinite(energy+d)&&energy>1e-9&&d>Math.max(1e-9,100*floor)))failed.push({key,energy,d,floor});
   }
   return {count:all.length,failed};
  });
  console.log(result);assert.deepEqual(result.failed,[]);assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
