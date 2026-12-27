// Offline probes use synthetic inputs and the same note scheduler as the arrangement.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await openStudio(browser,1366,768,false);
  const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
   'window.audit={P,makeDefaultVInstParams,triggerVInstNote,noteAutomation,noteTargets,sustainedLane};window.VigilioDAW={');
  await page.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  await page.reload();await page.waitForFunction(()=>window.__vdIdbRestored&&window.audit);
  console.log(await page.evaluate(async()=>{
   const {P,makeDefaultVInstParams:params,triggerVInstNote:note,noteAutomation,noteTargets,sustainedLane}=audit;
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   const track=(pid,patch={})=>({id:'probe',kind:'vinst',pluginId:pid,pluginParams:{...params(pid),...patch},devices:[]});
   const report={},sr=48000;
   const rms=(a,b,lo=0,hi=a.length)=>{
    let sum=0;for(let i=lo;i<hi;i++)sum+=(a[i]-b[i])**2;
    return Math.sqrt(sum/(hi-lo));
   };
   const lanes={vorchestra:'warmth grip',vbrass:'swell vibRise',vwoodwinds:'swell vibRise',vguitar:'tone vibrato vibSpeed',vguitarpro:'tone vibrato speed width',vpiano:'bright body lid width balance registerBalance'};
   for(const [pid,list] of Object.entries(lanes))for(const key of list.split(' ')){
    const id='inst:'+pid+':'+key;
    check(noteTargets(pid).some(d=>d.id===id&&sustainedLane(d.id)),'schema '+id);
    async function render(mode){
     const ctx=new OfflineAudioContext(2,sr,sr),tr=track(pid,pid==='vorchestra'?{advanced:true}:{vibRise:600,vibrato:70});
     tr.automation={[id]:[{bar:0,v:.1},{bar:.12,v:.1},{bar:.23,v:mode==='flat'?.1:.95}]};
     tr.autoSettings={[id]:{continuous:mode!=='onset',hq:true}};
     const get=noteAutomation(tr,{...P,bpm:120,tempoMap:[],tracks:[tr],clips:[],tsNum:4,tsDen:4});
     const opts={offline:true,position:0,noteParams:get(0)};
     get.follow?.(opts,0,.45);
     if(mode==='follow'&&key==='warmth'){
      let events=0;
      opts.followAutomation(()=>events++,0);
      check(events>=100,'HQ control grid '+events);
     }
     note(ctx,tr,72,105,0,.9,ctx.destination,opts);
     return (await ctx.startRendering()).getChannelData(0);
    }
    const flat=await render('flat'),move=await render('follow'),fixed=await render('onset');
    const before=rms(flat,move,0,9000),after=rms(flat,move,14000,30000),locked=rms(flat,fixed);
    check(before<1e-6&&after>1e-7&&locked<1e-6,JSON.stringify({id,before,after,locked}));
    report[id]=after;
   }
   check(!params('vguitar',true).phrasePick&&!params('vguitarpro',true).anticipate&&!params('vpiano',true).coupling,'legacy');
   const cc=track('vguitarpro'),lane='inst:vguitarpro:tone';
   cc.automation={[lane]:[{bar:0,v:.25},{bar:1,v:1}]};
   cc.autoSettings={[lane]:{continuous:true}};
   const schedule=noteAutomation(cc,{...P,tracks:[cc],clips:[]});
   const mod={lanes:{timbre:[{bar:0,v:40}]}};
   schedule.follow(mod,0,.6);
   check(!mod.followAutomation,'CC74 priority');
   const ctx=new OfflineAudioContext(2,sr,sr),g=track('vguitar');
   const play=(tr,n,t,d,art)=>note(ctx,tr,n,102,t,d,ctx.destination,{offline:true,art});
   play(g,57,0,.2);
   check(play(g,62,.2,.1,'slide').linkedFrom===57,'chicha slide');
   check(play(g,60,.3,.1,'pull').linkedFrom===62,'chicha pull');
   check(play(g,62,.7,.1,'hammer').linkedFrom==null,'slur after rest');
   const gp=params('vguitarpro'),notes=[{s:0,d:1,p:64},{s:1,d:1,p:59,art:'pull',string:2}];
   const plan=VigilioGuitar.plan(gp,notes);
   check(notes.every(n=>plan.get(n).string===2),'anticipated string');
   notes[0].string=1;
   check(VigilioGuitar.plan(gp,notes).get(notes[0]).string===1,'manual string');
   const data=ctx.createBuffer(1,24000,sr);data.getChannelData(0)[10]=.3;
   const zones=['soft','hard'].map((name,i)=>({name,assetId:name,rootMidi:57,loKey:0,hiKey:127,velLo:i?64:1,velHi:i?127:63}));
   const media=new Map(zones.map(z=>[z.assetId,{channels:[data.getChannelData(0)],sr}]));
   const blend=VigilioGuitar.play(ctx,{...gp,zones,engine:'Sample',layerFade:10},57,63,0,.3,ctx.destination,
    {offline:true},{},()=>data,media,()=>data);
   check(blend.blendedTake==='hard','adjacent WAV layer');
   const p=track('vpiano');
   play(p,48,0,.4);
   check(play(p,60,.1,.2).coupled===1,'piano resonance');
   check(!play(p,60,.8,.15).coupled,'damped key');
   const audio=(await ctx.startRendering()).getChannelData(0);
   check(audio.every(Number.isFinite)&&audio.some(v=>v>.001),'audio');
   const api=s3SerumApi;
   async function fm(warp){
    const c=new OfflineAudioContext(2,24000,sr),gain=c.createGain.bind(c);
    let count=0;c.createGain=()=>{count++;return gain()};
    const patch={...api.initialSynthState().patch,Aon:1,Amode:0,Awarp:warp,Aamount:62,Apos:22,Auni:8,Adet:27,Arand:100,
     engineSeed:91,Bon:0,Con:0,subOn:0,noiseOn:0,oscQuality:1};
    api.voice(c,{transport:true,input:c.destination},patch,[],45,110,0,.28,45,false,new Set());
    return {count,data:(await c.startRendering()).getChannelData(0)};
   }
   const plain=await fm(0),modulated=await fm(2);
   report.depthNodes=modulated.count-plain.count;
   check(report.depthNodes===1&&rms(plain.data,modulated.data)>.001,'FM routing '+report.depthNodes);
   const dsp=VigilioDSP,dual={dual:true,second:32,nest:100,phase:7};
   for(const mode of [6,7])for(const d of [null,dual]){
    const args=[mode,16,27,96,d],sample=dsp.phaseReader(...args);
    for(let j=0;j<1000;j++)check(Math.abs(sample(j/999)-dsp.sample(j/999,...args))<1e-12,'phase drift');
   }
   check(dsp.warpSize(7,16,2,100,dual,5,true)>16384,'nested PM');
   // A unity sum alone cannot detect shifted crossovers. Compare each band
   // separately against the original first-order difference equation.
   await vdPhase.ready;
   for(const rate of [44100,48000,96000]){
    const lowpass=(input,f)=>{
     const k=Math.tan(Math.PI*f/rate),out=new Float64Array(input.length);
     for(let i=0;i<out.length;i++)out[i]=(k*(input[i]+(input[i-1]||0))+(1-k)*(out[i-1]||0))/(1+k);
     return out;
    };
    const src=new Float64Array(4096);src[0]=.5;
    const low=lowpass(src,210),rest=src.map((v,i)=>v-low[i]),mid=lowpass(rest,2900);
    for(const [i,expected] of [low,mid,rest.map((v,j)=>v-mid[j])].entries()){
     const lab=VigilioSynthLab,c=new OfflineAudioContext(1,src.length,rate);
     const drive=lab.design({drive:{on:true,mode:4,solo:i+1,stages:[0,0,0].map(()=>({wet:0,trim:0}))}}).drive;
     const pulse=c.createBufferSource();pulse.buffer=c.createBuffer(1,src.length,rate);
     pulse.buffer.getChannelData(0).set(src);
     pulse.connect(lab.drivePair(c,[],drive,c.destination,()=>new Float32Array([-1,1])));
     pulse.start();const out=(await c.startRendering()).getChannelData(0);
     const diff=rms(out.slice(vdPhase.frames(rate,'4x')),expected);
     check(diff<1e-7,'crossover '+rate+' band '+i+' RMS '+diff);
    }
   }
   const daw=VigilioDAW;
   daw.loadTemplate('empty_master');
   for(const [pid,fields] of Object.entries(lanes)){
    daw.addVInstTrack(pid);
    const tr=daw.getProject().tracks.find(t=>t.pluginId===pid);
    tr.autoSettings={};
    for(const field of fields.split(' ')){
     const k='inst:'+pid+':'+field;
     tr.autoSettings[k]={continuous:true,hq:true};
     (tr.automation??={})[k]=[{bar:0,v:.1},{bar:1,v:.9}];
    }
    if(pid==='vguitar')tr.pluginParams.linkMs=126;
    if(pid==='vguitarpro')tr.pluginParams.layerFade=7;
    if(pid==='vpiano')tr.pluginParams.coupling=57;
   }
   const pack=await daw.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   check(pack.ok,pack.error);
   const ok=await daw.loadProjectPackage(new File([pack.blob],'Test.vdawpack'),{quiet:true});
   check(ok.ok,ok.error);
   for(const [pid,fields] of Object.entries(lanes)){
    const tr=daw.getProject().tracks.find(t=>t.pluginId===pid),p=tr.pluginParams;
    for(const field of fields.split(' ')){
     const k='inst:'+pid+':'+field;
     check(tr.autoSettings?.[k]?.continuous&&tr.autoSettings[k].hq&&tr.automation[k]?.length===2,'restore '+k);
    }
    check(pid==='vguitar'?p.linkMs===126&&p.phrasePick:pid==='vguitarpro'?p.layerFade===7&&p.anticipate:pid==='vpiano'?p.coupling===57:!!p.model,'restore '+pid);
   }
   return report;
  }));
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e,errors);process.exitCode=1});
