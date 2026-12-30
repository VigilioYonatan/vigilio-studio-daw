// Compare the same track before the mixer in real-time, export and freeze.
// A worklet records the live PCM on its own sample clock. Its output is silence.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await openStudio(browser,1366,768,false);
  const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
   'window.qa={prepareProductionFx,scheduleClipIntoStrip,synthLatencyFrames,renderInstrumentClipInto,startOfflineRender};window.VigilioDAW={');
  await page.route('http://127.0.0.1/',r=>r.fulfill({body:html,contentType:'text/html;charset=utf-8'}));
  await page.reload();await page.waitForFunction(()=>window.__vdIdbRestored&&window.qa);
  console.log(await page.evaluate(async()=>{
   await vdPhase.ready;
   const {scheduleClipIntoStrip,synthLatencyFrames,renderInstrumentClipInto,startOfflineRender}=qa;
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   const sr=48000,length=sr,api=s3SerumApi;
   const reference=VigilioDAW.getProject(),track=reference.tracks.find(t=>t.kind==='serum');
   check(track,'expected synth track');
   const tr={...structuredClone(track),id:'probe',devices:[],automation:{},mute:false,solo:false,arm:false};
   const clip={id:'step',track:0,kind:'midi',start:0,len:1,notes:[{s:0,d:5,p:60,v:100}],grooveAmt:0};
   const project={...reference,tracks:[tr],clips:[clip],bars:1,loopOn:false,bpm:120,tempoMap:[],tsNum:4,tsDen:4,musicalSeed:733,serumStates:{}};
   const state=project.serumStates.probe=api.initialSynthState(),p=state.patch;
   state.routes=[];state.fxChain=[];
   Object.assign(p,{Aon:1,Auni:1,Aroute:0,Alevel:65,Arand:0,Aphase:0,Apos:0,Awarp:0,Amode:0,Awave:0,AbasicExact:1,
    Bon:0,Con:0,subOn:0,noiseOn:0,F1on:0,F2on:0,phaseAlign:1,outputClean:1,oscQuality:1,
    analogDrift:0,engineSeed:3,attack:3,release:50,fxBodeOn:1,bodeSingleSide:1,bodeAlignSsb:1,bodeMix:0,bodeFeed:0,bodeDelay:0});
   const render=(ctx,dest,at,offline)=>scheduleClipIntoStrip(ctx,project,clip,tr,{inN:dest},0,1,at,2,16,0,offline,[]);
   async function offline(freeze=false){
    const c=new OfflineAudioContext(2,length,sr);
    if(project.voiceEngine==='accelerated')await qa.prepareProductionFx(c,project,true);
    if(freeze)renderInstrumentClipInto(c,project,clip,tr,0,1,c.destination);
    else render(c,c.destination,0,true);
    const out=await startOfflineRender(c);
    return [out.getChannelData(0),out.getChannelData(1)];
   }
   const code=`class Capture extends AudioWorkletProcessor{
    constructor(options){super();this.at=options.processorOptions.at;this.result=[new Float32Array(48000),new Float32Array(48000)]}
    process(inputs){
     const n=currentFrame-this.at;if(n<0)return true;
     for(let i=0;i<2;i++){
      const ch=inputs[0][i]||inputs[0][0];if(ch)this.result[i].set(ch,n);
     }
     if(n+128<48000)return true;
     this.port.postMessage(this.result,this.result.map(a=>a.buffer));return false;
    }
   }registerProcessor('probe',Capture)`;
   async function live(){
    const c=new AudioContext({sampleRate:sr}),url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
    try{
     await c.audioWorklet.addModule(url);await c.resume();
     if(project.voiceEngine==='accelerated')await qa.prepareProductionFx(c,project,false);
     const at=(Math.ceil(c.currentTime*sr/128)+110)*128;
     const tap=new AudioWorkletNode(c,'probe',{processorOptions:{at},channelCount:2,channelCountMode:'explicit'});
     tap.connect(c.destination);
     const result=new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('live capture timed out')),5000);
      tap.port.onmessage=e=>{clearTimeout(timer);resolve(e.data)};
     });
     render(c,tap,at/sr,false);
     return await result;
    }finally{URL.revokeObjectURL(url);await c.close()}
   }
   function compare(a,b,reason,offset=0){
    let delta=0,energy=0;
    for(let ch=0;ch<2;ch++)for(let i=0;i<length-offset;i++){
     energy+=a[ch][i]**2;delta+=(a[ch][i]-b[ch][i+offset])**2;
    }
    const error=Math.sqrt(delta/energy);
    check(energy>.01&&error<.0001,reason+' relative error '+error+' signal '+energy);
    return error;
   }
   const results={};
   const dry=await offline();
   const before=VigilioVoices.stats.tonal;
   project.voiceEngine='accelerated';
   const original={...p};
   Object.assign(p,{Auni:7,Adet:13,Bon:1,Buni:3,Blevel:28,Con:1,Cuni:2,Clevel:18});
   state.routes=[['LFO1','Alevel',15]];
   const bank=await offline();
   results.bankFreeze=compare(bank,await offline(true),'unison freeze');
   results.bankLive=compare(bank,await live(),'unison live');
   check(VigilioVoices.stats.tonal-before===9,'A/B/C did not reach block DSP '+JSON.stringify(VigilioVoices.stats));
   state.routes=[];
   const flat=await offline();
   check(flat[0].some((v,i)=>Math.abs(v-bank[0][i])>.001),'block level automation was ignored');
   state.routes=[['LFO1','Apitch',11]];
   const count=VigilioVoices.stats.tonal;
   const pitched=await offline();
   check(VigilioVoices.stats.tonal-count===2,'pitch-modulated A must remain native');
   check(pitched[0].some((v,i)=>Math.abs(v-flat[0][i])>.001),'pitch modulation was ignored');
   Object.assign(p,original);state.routes=[];delete project.voiceEngine;
   state.fxChain=['BODE'];
   check(synthLatencyFrames(state,sr)===255,'BODE compensation');
   const aligned=await offline();
   results.delay=compare(dry,aligned,'255-frame delay',255);
   results.freeze=compare(aligned,await offline(true),'BODE freeze');
   results.bode=compare(aligned,await live(),'BODE live');
   tr.automation={'serum:bodeMix':[{bar:0,v:0},{bar:.15,v:1}]};
   p.bodeShift=120;
   const mod=await offline();
   check(mod[0].some((v,i)=>Math.abs(v-aligned[0][i])>.015),'silent BODE automation');
   results.mod=compare(mod,await live(),'BODE mix rising from zero');
   results.modFreeze=compare(mod,await offline(true),'BODE automated freeze');
   tr.automation['serum:bodeShift']=[{bar:0,v:.62},{bar:.22,v:.38}];
   const sweep=await offline();
   check(sweep[0].some((v,i)=>Math.abs(v-mod[0][i])>.015),'silent BODE reversal');
   results.sweep=compare(sweep,await live(),'BODE direction change');
   results.sweepFreeze=compare(sweep,await offline(true),'BODE sweep freeze');
   tr.automation={};state.fxChain=['CHORUS'];
   Object.assign(p,{fxChorusOn:1,chorus:80});
   const chorus=await offline();
   results.chorus=compare(chorus,await live(),'chorus live');
   results.chorusFreeze=compare(chorus,await offline(true),'chorus freeze');
   p.chorus=0;
   state.routes=[['ENV2','chorus',80]];
   p.lab={mseg:{ENV2:{on:true,points:[[0,0,0],[30,1,.3],[270,.2,-.7],[450,.8,0]],tail:0}}};
   const moving=await offline();
   results.matrixChorusFreeze=compare(moving,await offline(true),'modulated chorus freeze');
   results.matrixChorusLive=compare(moving,await live(),'modulated chorus live');
   state.routes=[];
   const bypass=await offline();
   check(moving[0].some((x,i)=>Math.abs(x-bypass[0][i])>.001),'matrix FX ignored without lanes');
   delete p.lab;
   p.chorus=80;
   state.fxChain=['DISTORTION'];
   Object.assign(p,{fxDistOn:1,dist:24,distMix:75,Amode:6,Aamount:55,AratioHD:4});
   p.modPatch=api.readModPatch({on:true,mix:57,slots:[{type:'shift',value:120,a:'IN',b:'IN'},{type:'drive',value:42,a:'1',b:'IN'}]});
   p.lab=VigilioSynthLab.clean({studio:{precision:true,A:{stereo:{on:true}},modal:{on:true},unison:{on:true,voices:3}},
    bus:{main:{A:80},lanes:[{send:{A:15},chain:['EQ']}]},design:{drive:{on:true,mode:4}}});
   const complex=await offline();
   results.complexFreeze=compare(complex,await offline(true),'rack freeze');
   results.complex=compare(complex,await live(),'rack live');
   return results;
  }));
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e,errors);process.exitCode=1});
