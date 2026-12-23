const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
 'window.audit={vdBassLayers,vdNewPrint,vdEngine,vdProduction,warmSamplerZone,samplerStretchPlan,inspectSamplerWav,samplerDiskRange,readWavBlocks,drumRoundRobin,vdSpectralParts,stretchSamplerZone,limitMasterPcm,prepareProductionFx,connectDeviceChain,makeDefaultDevice,eqDisplayResponse,satLevel,getSatCurve,getTrackFxIrBuf};window.VigilioDAW={');
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await openStudio(browser,1440,920,false);
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.audit);
  const stats=await p.evaluate(async()=>{
   const report={},check=(ok,msg)=>{if(!ok)throw Error(msg)};
   const a=audit,sr=48000;
   const rms=x=>Math.sqrt(x.reduce((s,v)=>s+v*v,0)/x.length);
   const peak=x=>x.reduce((s,v)=>Math.max(s,Math.abs(v)),0);
   for(let n=2;n<=32;n++){
    const seq=Array.from({length:n*32},(_,i)=>a.drumRoundRobin('shuffle',i,n));
    for(let j=0;j<seq.length;j+=n)check(new Set(seq.slice(j,j+n)).size===n,'takes');
    check(seq.every((v,i)=>v!==seq[i-1]),'repeat');
   }
   check(Array.from({length:7},(_,i)=>a.drumRoundRobin('pingpong',i,4)).join()==='0,1,2,3,2,1,0','pingpong');
   const x=Float32Array.from({length:sr},(_,i)=>.27*Math.sin(2*Math.PI*375*i/sr));
   x[24000]+=.86;
   const y=x.map(v=>-.45*v),parts=await a.vdSpectralParts([x,y],sr);
   const c=a.vdNewPrint('Tone',[x,y],sr,.25);
   const actual=await a.vdEngine(c,'spectral',new AbortController().signal);
   check(actual.length===3&&actual[0].channels[0].length===sr,'local render');
   const layers=await a.vdBassLayers(actual,null,{fundamental:375,focus:1200});
   check(layers.length===5&&rms(layers[0].channels[0])>.13,'fundamental');
   check(peak(x.map((v,i)=>v-layers.reduce((s,r)=>s+r.channels[0][i],0)))<1e-6,'bass null');
   a.vdProduction('stems',c);
   const dlg=document.querySelector('dialog.vd-production'),select=dlg.querySelector('#vp-parts');
   select.value='spectral';select.dispatchEvent(new Event('change'));
   check(dlg.querySelector('#vp-quality').disabled&&dlg.textContent.includes('Tres capas'),'source UI');
   dlg.close();
   report.residual=Math.max(...[x,y].map((src,ch)=>peak(src.map((v,i)=>v-parts.reduce((s,r)=>s+r.channels[ch][i],0)))));
   report.parts=parts.map(r=>[rms(r.channels[0]),peak(r.channels[0])]);
   check(report.residual<1e-6&&report.parts[0][0]>.15&&report.parts[2][1]>.25,'spectral '+JSON.stringify(report));
   const f=new File([VigilioDAW.encodeWavChannels([x,y],sr,32)],'pluck.wav');
   const info=await a.inspectSamplerWav(f);
   const bit=a.samplerDiskRange(f,info,.25,.375);
   const z=new Float32Array(await bit.slice(44).arrayBuffer());
   check(z.length===12000&&z.every((v,i)=>v===(i%2?y:x)[12000+(i>>1)]),'disk range PCM');
   const media={channels:[x,y],sr,id:'test'};
   for(const mode of ['hq','formant']){
    const params={stretchMode:mode,stretchPct:100};
    const ctx=new OfflineAudioContext(2,1,sr);
    await a.warmSamplerZone(ctx,media,a.samplerStretchPlan(media,{},params,1.5),()=>true);
    const out=a.stretchSamplerZone(media,{},params,1.5);
    check(out.channels[0].length===72000&&rms(out.channels[0])>.05,'stretch '+mode);
    check(peak(out.channels[1].map((v,i)=>v+.45*out.channels[0][i]))<1e-4,'stereo');
   }
   // A synthetic vowel has a fixed broad peak near 1500 Hz. A 1.5x
   // transpose moves it to 2250 Hz unless the spectral envelope is corrected.
   const vowel=new Float32Array(24000);
   for(let hz=100;hz<=4300;hz+=100){
    const gain=.004+.07*Math.exp(-.5*((hz-1500)/250)**2);
    for(let i=0;i<vowel.length;i++)vowel[i]+=gain*Math.sin(i*2*Math.PI*hz/sr);
   }
   const analyze=mode=>{
    const pcm=a.stretchSamplerZone({channels:[vowel],sr,id:'vowel'},{},{stretchMode:mode},1.5).channels[0];
    let peak=0,best=0;
    for(let hz=400;hz<=2500;hz+=100){
     let u=0,v=0;
     for(let i=6000;i<30000;i++){
      const phase=2*Math.PI*i*hz/sr;
      u+=pcm[i]*Math.cos(phase);v+=pcm[i]*Math.sin(phase);
     }
     if(u*u+v*v>peak){peak=u*u+v*v;best=hz*1.5}
    }
    return best;
   };
   report.vowel=[analyze('hq'),analyze('formant')];
   check(Math.abs(report.vowel[1]-1500)<Math.abs(report.vowel[0]-1500),'vowel '+report.vowel);
   const ch=a.getTrackFxIrBuf(new OfflineAudioContext(2,1,sr),'chamber');
   check(ch.duration>2&&rms(ch.getChannelData(1))>.01,'space');
   const probe=a.satLevel(a.getSatCurve(15,0),true);
   check(probe>0&&probe<1,'weighted');
   const eq=a.makeDefaultDevice('eq8').params;
   Object.assign(eq.bands[0],{on:true,t:'lowpass',f:1600,q:.8});
   const e=a.eqDisplayResponse({},eq,1024,sr);
   check(peak(e.phaseMid)>1&&e.mid.every(Number.isFinite),'phase');
   async function process(type,params){
    const ctx=new OfflineAudioContext(2,sr,sr),d=a.makeDefaultDevice(type);
    Object.assign(d.params,params);
    const tr={kind:'audio',devices:[d],automation:{}},project={tracks:[tr]};
    await a.prepareProductionFx(ctx,project,true);
    const source=ctx.createBufferSource();source.buffer=ctx.createBuffer(2,sr,sr);
    source.buffer.copyToChannel(x,0);source.buffer.copyToChannel(y,1);
    a.connectDeviceChain(ctx,tr,source,ctx.destination,{project,offline:true,registerLive:false});
    source.start();return (await ctx.startRendering()).getChannelData(0);
   }
   const dry=await process('multidyn',{directSum:1,amount:0});
   report.sumError=peak(dry.map((v,i)=>v-x[i]));check(report.sumError<1e-6,'multiband');
   const glue=await process('gluebus',{warmth:100,senseMs:30});
   const clean=await process('gluebus',{warmth:0,senseMs:8});
   check(peak(glue.map((v,i)=>v-clean[i]))>.002,'glue');
   // Independent 16x Blackman-windowed sinc interpolator. No DSP shared
   // with the DAW peak meter, limiter or its polyphase filter.
   const fir=Array.from({length:16},(_,ph)=>{
    const taps=Float64Array.from({length:64},(_,j)=>{
     const t=j-31-ph/16,u=Math.PI*t;
     return (u?Math.sin(u)/u:1)*(.42+.5*Math.cos(u/32)+.08*Math.cos(u/16));
    });
    const norm=taps.reduce((a,b)=>a+b,0);return taps.map(x=>x/norm);
   });
   for(const rate of [44100,48000,96000]){
    const z=Float32Array.from({length:8192},(_,i)=>1.35*Math.sin(Math.PI*(i+.5)/2)*Math.min(1,i/260,(8191-i)/260));
    const limit=u=>a.limitMasterPcm([u],rate,{ceilDb:-1}).chans[0];
    const input=z.map(v=>v*.25);check(peak(limit(input).map((v,i)=>v-input[i]))===0,'quiet');
    const output=limit(z);let max=0;
    for(let i=31;i<output.length-32;i++)for(const taps of fir){
     let v=0;for(let j=0;j<64;j++)v+=output[i+j-31]*taps[j];
     max=Math.max(max,Math.abs(v));
    }
    report[rate]=20*Math.log10(max);
    check(report[rate]<=-1&&report[rate]>-2,'peak '+report[rate]);
   }
   // Constant program, separate 0 dB key, -20 dB threshold, 2:1.
   // T90 must reach -9 dB in 10 ms and return to -1 dB in 100 ms.
   const ctx=new OfflineAudioContext(2,16000,sr);
   const device=a.makeDefaultDevice('comp');device.params.model='t90';
   await a.prepareProductionFx(ctx,{tracks:[{kind:'audio',devices:[device]}]},true);
   const node=new AudioWorkletNode(ctx,'vigilio-glue-sidechain',{processorOptions:{model:'t90'},
    numberOfInputs:2,outputChannelCount:[2],parameterData:{threshold:-20,knee:0,ratio:2,attack:.01,release:.1,rmsMs:0}});
   const key=ctx.createConstantSource(),src=ctx.createConstantSource();
   src.connect(node);key.connect(node,0,1);node.connect(ctx.destination);
   src.start();key.start(.05);key.stop(.15);
   const pcm=(await ctx.startRendering()).getChannelData(0);
   report.t90=[pcm[2879],pcm[11999]].map(x=>20*Math.log10(x));
   check(Math.abs(report.t90[0]+9)<.01&&Math.abs(report.t90[1]+1)<.01,'T90 '+report.t90);
   const fx=await VigilioDAW.measureFxEngine();
   report.alias=fx.filter(x=>x.name.includes('alias'));
   check(fx.every(x=>x.pass),JSON.stringify(fx.filter(x=>!x.pass)));
   return report;
  });
  console.log(stats);assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
