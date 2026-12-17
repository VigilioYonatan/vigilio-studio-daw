// Run with VD_PW=playwright-core or an installed playwright package.
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await openStudio(browser,1440,900,false);
  const body=fs.readFileSync(__dirname+'/../index.html','utf8')
   .replace('function lfoPhaseAt(', 'window.phaseProbe=lfoPhaseAt;function lfoPhaseAt(')
   .replace('window.VigilioDAW={','window.audit={triggerVInstNote,generateShape,getTrackFxIrBuf,normalizeDrumPad,connectAndTriggerDrumPad,buildVInstBodyHtml,wireVInstCardEvents,DEVICE_AUTOMATION,connectDeviceChain,media:_contextRenderState};window.VigilioDAW={');
  await page.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body}));
  await page.reload();await page.waitForFunction(()=>window.__vdIdbRestored&&window.audit);
  const result=await page.evaluate(async()=>{
   const a=window.audit;
   const test=(ok,msg)=>{if(!ok)throw Error(msg)};
   const near=(v,target)=>Math.abs(v-target)<1e-6;
   const rms=x=>Math.sqrt(x.reduce((s,v)=>s+v*v,0)/x.length);
   const diff=(x,y)=>rms(x.map((v,i)=>v-y[i]));
   for(let i=1;i<=6;i++){
    const k=i===1?'lfo':'lfo'+i;
    const p={[k+'Rate']:2,[k+'Mode']:1,_songSeconds:.125};
    test(near(phaseProbe(i,p,.125).ph,.5),'Hz '+i);
    test(near(phaseProbe(i,{...p,[k+'Mode']:2},.125).ph,.25),'Retrig');
    test(near(phaseProbe(i,{...p,[k+'Sync']:1,_tempoBeats:t=>t*2,_labBeat:3},.125).ph,.625),'Beat phase');
   }
   const synth=s3SerumApi,patch=synth.initialSynthState().patch;
   for(const matrixDetail of [1,2]){
    const run=async mode=>(await synth.render({...patch,Alevel:50,lfoRate:1,lfoSync:0,lfoMode:mode,lfoDepth:100,matrixDetail},
     [['LFO1','Alevel',44]],[[0,1,64,100],[2,4,64,100]],120,1,[])).getChannelData(0);
    const free=await run(1),retrigger=await run(2);
    test(rms(free.slice(12000,16000))>rms(retrigger.slice(12000,16000))*1.15,'Free audio '+matrixDetail);
   }
   for(const k of ['pump','bloom']){
    const points=a.generateShape(k,3,.2,.8,0);
    test(points.every((p,i)=>p.v>=.199&&p.v<=.801&&(!i||p.bar>points[i-1].bar)),'Shape '+k);
   }
   const make=()=>new OfflineAudioContext(2,48000,48000);
   const ctx=make(),ir=a.getTrackFxIrBuf(ctx,'wood');
   test(ir===a.getTrackFxIrBuf(ctx,'wood')&&ir.length===70080,'IR cache');
   test(rms(ir.getChannelData(1).slice(45000))<.003,'Decay');
   const map=new Map();
   a.connectDeviceChain(ctx,{devices:[{type:'trackfx',id:'wood',on:true,params:{room:'wood'}}]},ctx.createGain(),ctx.destination,{offline:true,devMap:map});
   for(const key of ['dlMix','revMix','hiCut']){
    const params=a.DEVICE_AUTOMATION.trackfx[key].bind(map.get('wood'));
    test(params.length===(key==='hiCut'?2:1)&&params.every(([p,f])=>p&&Number.isFinite(f(44))),'Automation '+key);
   }
   const guitar=async(p={},elapsed=0,art='')=>{
    const c=make(),t={id:'test',kind:'vinst',pluginId:'vguitar',pluginParams:{model:'clean',vibrato:0,pluckPrecision:true,...p}};
    a.triggerVInstNote(c,t,62,109,0,.48-elapsed,c.destination,{offline:true,elapsed,art});
    return (await c.startRendering()).getChannelData(0);
   };
   const g=await guitar(),seek=await guitar({},.15);
   test(diff(g,await guitar({bodyMix:100}))>.0001&&diff(g,await guitar({pluckBend:22}))>.0001,'Articulation');
   test(diff(g.slice(7680,14400),seek.slice(480,7200))<.0001,'Seek into held note');
   test(!rms(await guitar({},.2,'palmMute')),'No repeated mute');
   const zones=[2,1].map(rr=>({id:'s'+rr,rr,rootMidi:60,loKey:59,hiKey:61,velLo:10,velHi:100,zoneCents:50,assetId:'tone',name:'tone'}));
   const track={id:'q',kind:'vinst',pluginId:'vsampler',pluginParams:{zones,strictZones:true,rrMode:true,rrIndependent:true,subTab:'map'}};
   const host=document.createElement('div');
   host.innerHTML=a.buildVInstBodyHtml(track,{floating:true});
   a.wireVInstCardEvents(host,track);
   const v=host.querySelector('[data-vszedit=velLo]');
   v.value=121;v.dispatchEvent(new Event('change'));
   test(zones[0].velLo===100,'Reject inverted velocity');
   zones[0].velLo=10;
   const signal=new Float32Array(24000).map((_,i)=>.4*Math.sin(i*.1));
   a.media.set(ctx,{media:new Map([['tone',{id:'tone',sr:48000,duration:.5,channels:[signal]}]])});
   const note=vel=>a.triggerVInstNote(ctx,track,60,vel,0,.1,ctx.destination,{offline:true});
   test(note(102).source==='none','Strict zone');
   const meta=note(62);
   test(meta.rr===1&&note(62).rr===2&&near(meta.rate,2**(50/1200)),'RR order + cents');
   const drum=async fx=>{
    const c=make(),pad=a.normalizeDrumPad({type:'snare',note:38,fx},2);
    a.connectAndTriggerDrumPad(c,null,[pad],pad,110,.23,0,c.destination,{offline:true,trackGated:true});
    return (await c.startRendering()).getChannelData(0);
   };
   const fx={eqOn:true,midDb:8,midHz:190,midQ:1};
   const d=await drum(fx);
   test(diff(d,await drum({...fx,midHz:3800,midQ:5}))>.001,'Pad EQ');
   test(diff(d,await drum({...fx,compOn:true,ratio:10,attack:.2,release:162,thresh:-26}))>.001,'Pad comp');
   return {guitar:rms(g),snare:rms(d),rate:meta.rate};
  });
  assert.deepEqual(errors,[]);console.log(result);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
