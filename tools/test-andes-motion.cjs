// Offline probes use synthetic inputs and the same note scheduler as the arrangement.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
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
   const peak=a=>a.reduce((p,x)=>Math.max(p,Math.abs(x)),0);
   const lanes={vwinds:'pressure bright expression turbulence breath vibrato vibSpeed gain',
    vstrings:'resonance body bright gain',vbrass:'projection',vwoodwinds:'projection',vorchestra:'rebow'};
   const probe=async(pid,patch,events,rate=sr,sec=1.12)=>{
    const ctx=new OfflineAudioContext(2,Math.round(rate*sec),rate),tr=track(pid,patch),metadata=[];
    for(const [n,t,len,extra] of events){
     const m=note(ctx,tr,n,99,t,len,ctx.destination,{offline:true,position:t/2,...extra});
     metadata.push(m);
    }
    const x=await ctx.startRendering(),a=x.getChannelData(0),b=x.getChannelData(1);
    check(a.every(Number.isFinite)&&b.every(Number.isFinite),'non finite '+pid);
    return {a,b,metadata};
   };
   const one=[[64,0,.72]];
   for(const rate of [44100,48000,96000]){
    for(const model of ['quena','quenacho','toyo','antara','zampona','charango','arpa']){
     const pid=['charango','arpa'].includes(model)?'vstrings':'vwinds';
     const config={model,strumPattern:'pluck'};
     const {a}=await probe(pid,config,one,rate,1.5);
     check(peak(a)>.03&&peak(a)<1,'peak '+model+' '+peak(a));
     check(peak(a.subarray(rate*1.4))<.0001,'tail '+model);
     const again=await probe(pid,config,one,rate,1.5);
     check(rms(a,again.a)<1e-5,'repeat '+model);
     if(rate===48000)report[model]=peak(a);
    }
   }
   for(const [pid,list] of Object.entries(lanes))for(const key of list.split(' ')){
    const id='inst:'+pid+':'+key;
    check(noteTargets(pid).some(d=>d.id===id&&sustainedLane(d.id)),'schema '+id);
    check(sustainedLane(id,track(pid))&&!sustainedLane(id,track(pid,params(pid,true))),'inactive lane '+id);
    async function render(mode){
     const ctx=new OfflineAudioContext(2,sr*4,sr),tr=track(pid);
     tr.automation={[id]:[{bar:0,v:.15},{bar:.09,v:.15},{bar:.18,v:mode==='flat'?.15:.94}]};
     tr.autoSettings={[id]:{continuous:mode!=='onset'}};
     const get=noteAutomation(tr,{...P,bpm:120,tempoMap:[],tracks:[tr],clips:[],tsNum:4,tsDen:4});
     const opts={offline:true,position:0,noteParams:get(0)};
     get.follow?.(opts,0,1.92);
     note(ctx,tr,64,105,0,3.84,ctx.destination,opts);
     return (await ctx.startRendering()).getChannelData(0);
    }
    const flat=await render('flat'),move=await render('follow'),fixed=await render('onset');
    const before=rms(flat,move,0,7400),after=rms(flat,move,10500,182000),locked=rms(flat,fixed);
    check(before<1e-5&&after>1e-7&&locked<1e-5,JSON.stringify({id,before,after,locked}));
   }
   check(!params('vwinds',true).pipeMotion&&!params('vstrings',true).courseMotion&&
    !params('vbrass',true).projection&&!params('vwoodwinds',true).projection&&!params('vorchestra',true).rebow,'legacy');
   for(const k of ['pressure','gain','expression'])check(peak((await probe('vwinds',{[k]:0},one)).a)===0,'mute '+k);
   const h=await probe('vwinds',{model:'zampona',hocket:true},[[68,0,.26],[68,.26,.24],[68,.65,.2]]);
   check(h.metadata.map(x=>x.hocketSide).join()==='IRA,ARCA,IRA','hocket');
   check(h.metadata[1].phraseFlow&&!h.metadata[2].phraseFlow,'breath gap');
   const cc=await probe('vwinds',{},[[65,0,.9,{lanes:{breath:[[0,0],[.3,120]]},index:()=>0,from:0,at:x=>x}]]);
   check(!peak(cc.a.slice(0,13000))&&peak(cc.a.slice(20000))>.1,'CC2 gate');
   const double=await probe('vstrings',{strumPattern:'pluck'},one);
   check(double.metadata[0].strings===2,'paired course');
   const tap=await probe('vstrings',{strumPattern:'repique'},[[64,0,.72,{held:true,string:3}]]);
   check(tap.metadata[0].strokes===1,'manual strike must play once');
   const paired=async(string,octaveCourse)=>probe('vstrings',{strumPattern:'pluck',octaveCourse},[[64,0,.72,{string}]]);
   for(const s of [2,3]){
    const plain=await paired(s,false),oct=await paired(s,true);
    check(s===3?rms(plain.a,oct.a)>.001:rms(plain.a,oct.a)<1e-5,'octave course '+s);
   }
   const cut=await probe('vstrings',{strumPattern:'repique'},[[64,0,.3,{elapsed:.42}]]);
   check(cut.metadata[0].strokes>0&&cut.metadata[0].strokes<10,'skipped strokes');
   const gliss=await probe('vstrings',{model:'arpa',gliss:true},[[45,0,.25],[72,.4,.31]]);
   check(gliss.metadata[0].strings===1&&gliss.metadata[1].strings===4,'harp hands');
   const daw=VigilioDAW;
   daw.loadTemplate('empty_master');
   for(const [pid,fields] of Object.entries(lanes)){
    daw.addVInstTrack(pid);
    const tr=daw.getProject().tracks.find(t=>t.pluginId===pid);
    tr.autoSettings={};
    for(const field of fields.split(' ')){
     const k='inst:'+pid+':'+field;
     tr.autoSettings[k]={continuous:true};
     (tr.automation??={})[k]=[{bar:0,v:.1},{bar:1,v:.9}];
     tr.pluginParams[field]=71;
    }
   }
   const pack=await daw.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   check(pack.ok,pack.error);
   const ok=await daw.loadProjectPackage(new File([pack.blob],'Test.vdawpack'),{quiet:true});
   check(ok.ok,ok.error);
   for(const [pid,fields] of Object.entries(lanes)){
    const tr=daw.getProject().tracks.find(t=>t.pluginId===pid);
    for(const field of fields.split(' ')){
     const k='inst:'+pid+':'+field;
     check(tr.autoSettings?.[k]?.continuous&&tr.automation[k]?.length===2&&tr.pluginParams[field]===71,'restore '+k);
    }
   }
   return report;
  }));
  // Exercise hardware input using the real monitor. Test on a clean project.
  await page.evaluate(async()=>{
   const d=VigilioDAW;
   d.loadTemplate('empty_master');
   d.addVInstTrack('vwinds',null,{starter:true});
   await s3SerumApi.ensureAudio();
   const t=d.getProject().tracks[0],samples=new Float32Array(2048);
   t.devices=[];t.sendA=t.sendB=0;
   window.pipePeak=()=>{
    __vdUtilApi.getChain().anL.getFloatTimeDomainData(samples);
    return samples.reduce((v,x)=>Math.max(v,Math.abs(x)),0);
   };
  });
  const midi=(...data)=>page.evaluate(data=>__vdInjectMidiTest({data}),data);
  const expect=async(on,label)=>{
   await page.waitForFunction(on=>on?pipePeak()>.005:pipePeak()<1e-5,on,{timeout:3500}).catch(()=>{throw Error(label)});
  };
  await midi(144,67,105);await expect(true,'note on');
  for(const controller of [[176,2],[208],[176,11]]){
   await midi(...controller,0);await expect(false,'expression closed '+controller);
   await midi(...controller,100);await expect(true,'expression restored '+controller);
  }
  await midi(128,67,0);await expect(false,'release');
  await midi(144,69,110);await expect(true,'second note');
  await page.evaluate(()=>VigilioDAW.stopPlayback(false));await expect(false,'transport stop');
  for(const [pid,toggle,knob] of [['vwinds','pipeMotion','pressure'],['vstrings','courseMotion','spacing']]){
   const ui=await openStudio(browser,1366,768,false);
   await ui.evaluate(id=>{
    VigilioDAW.loadTemplate('empty_master');
    VigilioDAW.addVInstTrack(id,null,{starter:true});
   },pid);
   await settle(ui);
   await ui.locator('.vd-viewinst-btn[data-devfloat^=inst_], [data-viopenfloat]').filter({visible:true}).first().click();
   await settle(ui);
   const body=ui.locator('.vd-pwin-body').filter({visible:true}).last();
   assert.ok(await body.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1),pid+' cropped');
   for(const expected of [0,1]){
    await body.locator('[data-vitog='+toggle+']').click();await settle(ui);
    assert.equal(await body.locator('[data-vip='+knob+']').count(),expected);
   }
   await ui.close();
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e,errors);process.exitCode=1});
