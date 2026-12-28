// Chromium integration. The optional local package stays inside a disposable profile.
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(browser,1480,880,false);
  const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
   'window.qa={job:()=>smartFreezeJob,MediaPool,UI,currentPrints,redo,smartFreezePlan,playbackLoad,playbackLoadClock,renderStringFreeze,renderInstrumentClipInto,startOfflineRender,barToSec,choosePlaybackProfile,toggleTrackMute,freezeJobs,stopPlayback,undo,playbackState};window.VigilioDAW={');
  await p.route('http://127.0.0.1/',r=>r.fulfill({body:html,contentType:'text/html;charset=utf-8'}));
  await p.reload();
  await p.waitForFunction(()=>window.qa&&window.__vdIdbRestored);
  await p.waitForTimeout(450);
  await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  const pack=process.argv[2];
  if(pack){
   await p.evaluate(()=>{const el=document.createElement('input');el.id='pack';el.type='file';document.body.append(el)});
   await p.locator('#pack').setInputFiles(pack);
   assert.ok(await p.evaluate(async()=>(await VigilioDAW.loadProjectPackage(document.getElementById('pack').files[0],{quiet:true,incompletePolicy:'abort'})).ok));
  }else{
   await p.evaluate(()=>{
    const d=VigilioDAW;
    d.loadTemplate('empty_master');
    for(const model of ['violin','cello']){
     d.addVInstTrack('vorchestra',null,{starter:true});
     const project=d.getProject(),tr=project.tracks.at(-1),ti=project.tracks.indexOf(tr);
     Object.assign(tr.pluginParams,{model,advanced:true,bowMotion:true,acousticDetail:true,style:'sustain',release:240});
     tr.arm=false;
     const clip=project.clips.find(c=>c.track===ti);
     const notes=Array.from({length:8},(_,i)=>({p:model==='violin'?69:57,s:2*i,d:1.95,v:86}));
     Object.assign(clip,{start:0,len:1,notes});
     project.clips.push({...structuredClone(clip),start:1,id:clip.id+'b'});
    }
   });
  }
  const metrics=await p.evaluate(()=>{
   const tracks=Array.from({length:128},(_,i)=>({id:'probe'+i,kind:'vinst',pluginId:'vorchestra',
    pluginParams:{advanced:true,acousticDetail:true,bowMotion:true}}));
   const tempoMap=Array.from({length:128},(_,i)=>({bar:i,bpm:75+i,tsNum:i%2?3:4,tsDen:4}));
   const clips=Array.from({length:8192},(_,i)=>({kind:'midi',track:i%128,start:i>>7,len:1,notes:Array(4).fill({v:100})}));
   const project={tracks,clips,tempoMap,bpm:75,tsNum:4,tsDen:4,master:{}};
   const seconds=qa.playbackLoadClock(project);
   for(const bar of [0,.25,5,12.5,31.75,80,129]){
    if(Math.abs(seconds(bar)-qa.barToSec(bar,project))>1e-7)throw Error('Tempo clock mismatch');
   }
   const t=performance.now(),plan=qa.playbackLoad(project),ms=performance.now()-t;
   const same=qa.playbackLoad(project)===plan;
   const more=qa.playbackLoad({...project,clips:[...clips,clips[0]]});
   return {ms,same,rows:plan.list.length,partial:more.partial};
  });
  console.log('128 tracks / 8192 clips',metrics);
  assert.ok(metrics.same&&metrics.rows===128&&metrics.partial);
  await p.click('#vdResourceBtn');
  await p.selectOption('#vdPlaybackProfile','auto');
  await p.click('#vdAudioLoad summary');
  await p.waitForSelector('#vdLoadRows button');
  console.log(await p.innerText('#vdAudioLoad'));
  const plan=await p.evaluate(()=>{
   const proj=VigilioDAW.getProject(),first=qa.playbackLoad(proj);
   const same=first===qa.playbackLoad(proj),profile=qa.choosePlaybackProfile(proj);
   const muted=structuredClone(proj);
   muted.tracks[first.list[0].index].mute=true;
   const armed=structuredClone(proj);
   armed.tracks[first.list[0].index].arm=true;
   return {same,profile,muted:qa.playbackLoad(muted).list.some(r=>r.index===first.list[0].index),
    armed:qa.choosePlaybackProfile(armed),strings:first.list.filter(r=>r.bow).length};
  });
  assert.ok(plan.same&&!plan.muted);
  assert.equal(plan.profile,'heavy');
  assert.notEqual(plan.armed,'heavy');
  assert.equal(plan.strings,2);
  await p.selectOption('#vdPlaybackProfile','live');
  assert.match(await p.textContent('#vdAudioRequest'),/Live/);
  await p.selectOption('#vdPlaybackProfile','auto');
  await p.click('#vdAudioApply');
  await p.waitForFunction(()=>document.getElementById('vdResourceActive').textContent==='Heavy');
  const seconds=Number(process.env.VD_SECONDS||4);
  const result=await p.evaluate(async secs=>{
   const ctx=window.__vdCtx;
   await VigilioDAW.startPlayback(0);
   const start=ctx.currentTime,wall=performance.now(),underruns=ctx.playbackStats?.underrunDuration;
   const {anL,anR}=window.__vdUtilApi.getChain(),buf=new Float32Array(anL.fftSize);
   let stereo=false,voices=false;
   while(performance.now()-wall<secs*1000){
    await new Promise(r=>setTimeout(r,250));
    if(!stereo)stereo=[anL,anR].every(an=>{an.getFloatTimeDomainData(buf);return buf.some(n=>Math.abs(n)>.0001)});
    if(/[1-9]\d* voces de cuerdas/.test(document.getElementById('vdLoadRows').innerText))voices=true;
   }
   const report={stereo,voices,rate:ctx.sampleRate,wall:(performance.now()-wall)/1000,audio:ctx.currentTime-start,
    cuts:Number.isFinite(underruns)?Math.round(1000*(ctx.playbackStats.underrunDuration-underruns)):null};
   qa.stopPlayback();
   return report;
  },seconds);
  console.log(result);
  assert.ok(result.stereo&&result.voices);
  if(process.env.VD_SECONDS){
   assert.equal(result.cuts,0);
   assert.ok(Math.abs(result.audio-result.wall)<.35);
  }
  const diff=await p.evaluate(async()=>{
   const proj=VigilioDAW.getProject(),tr=proj.tracks.find(t=>t.pluginId==='vorchestra');
   const clips=proj.clips.filter(c=>c.track===proj.tracks.indexOf(tr)&&c.kind==='midi').slice(0,4);
   const origin=qa.barToSec(clips[0].start,proj);
   const frames=Math.ceil(48000*(qa.barToSec(clips.at(-1).start+clips.at(-1).len,proj)-origin+2));
   async function render(windowed){
    const oc=new OfflineAudioContext(2,frames,48000);
    if(windowed)return qa.renderStringFreeze(oc,proj,tr,clips,origin);
    for(const c of clips)qa.renderInstrumentClipInto(oc,proj,c,tr,c.start,c.start+c.len,oc.destination,qa.barToSec(c.start,proj)-origin);
    return qa.startOfflineRender(oc);
   }
   const a=await render(false),b=await render(true);
   let residual=0,signal=0,peak=0;
   for(let k=0;k<2;k++){
    const x=a.getChannelData(k),y=b.getChannelData(k);
    for(let i=0;i<x.length;i++){
     const d=x[i]-y[i];peak=Math.max(peak,Math.abs(d));residual+=d*d;signal+=x[i]*x[i];
    }
   }
   return {peak,db:10*Math.log10(residual/signal),signal};
  });
  console.log(diff);
  assert.ok(diff.signal>0&&diff.db< -95&&diff.peak<.0001);
  await p.setViewportSize({width:375,height:720});
  if(!await p.isVisible('#vdResourceBtn'))await p.click('#vdCompactMonitorToggle');
  if(!await p.isVisible('#vdAudioLoad'))await p.click('#vdResourceBtn');
  if(!await p.isVisible('#vdLoadRows button'))await p.click('#vdAudioLoad summary');
  assert.ok(await p.locator('#vdResourcePanel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  const selected=await p.evaluate(()=>qa.playbackLoad(VigilioDAW.getProject()).list[0].index);
  await p.locator('#vdLoadRows button').first().click();
  await p.waitForFunction(()=>!qa.freezeJobs.size,null,{timeout:90000});
  assert.ok(await p.evaluate(i=>{
   const t=VigilioDAW.getProject().tracks[i];
   if(!t.frozen||!t.frozenAssetIds[0].continuous)return false;
   qa.undo();
   return !VigilioDAW.getProject().tracks[i].frozen;
  },selected));
  if(!pack){
   await p.waitForSelector('#vdSmartFreeze:enabled');
   const batch=await p.evaluate(async()=>{
    const btn=document.getElementById('vdSmartFreeze'),proj=VigilioDAW.getProject();
    const wait=async()=>{for(let i=0;i<400&&qa.freezeJobs.size;i++)await new Promise(r=>setTimeout(r,25));};
    const state=()=>[qa.freezeJobs.size,qa.MediaPool.size,qa.UI.undoStack.length,proj.tracks.filter(t=>t.frozen).length];
    const before=state();
    const armed=structuredClone(proj);
    armed.tracks[0].arm=true;
    if(qa.smartFreezePlan(armed,qa.playbackLoad(armed)))throw Error('Armed track selected');
    const long=structuredClone(proj);
    long.clips.push({...long.clips[0],id:'silent-tail',start:199,len:1,notes:[]});
    if(qa.smartFreezePlan(long,qa.playbackLoad(long)))throw Error('Long silent tail missed');
    btn.click();
    if(qa.freezeJobs.size!==2||btn.disabled)throw Error('No cancellation offered');
    for(let i=0;i<500&&qa.job()?.step===1;i++)await new Promise(r=>setTimeout(r,2));
    if(qa.job()?.step!==2)throw Error('Second print did not start');
    btn.click();await wait();
    const cancelled=state();
    await new Promise(r=>setTimeout(r,60));
    btn.click();
    if(qa.freezeJobs.size!==2)throw Error('Cannot retry');
    qa.toggleTrackMute(0);
    await wait();
    const edited=state();
    qa.undo();
    return {before,cancelled,edited};
   });
   assert.deepEqual(batch.cancelled,batch.before);
   assert.equal(batch.edited[0],0);
   assert.equal(batch.edited[1],batch.before[1]);
   assert.equal(batch.edited[3],0);
   await p.waitForSelector('#vdSmartFreeze:enabled');
   await p.click('#vdSmartFreeze');
   await p.waitForFunction(()=>!qa.freezeJobs.size);
   assert.ok(await p.evaluate(()=>{
    const tracks=()=>VigilioDAW.getProject().tracks;
    if(!tracks().every(t=>t.frozen&&t.frozenAssetIds[0].continuous&&qa.MediaPool.get(t.frozenAssetIds[0].assetId)?.bits===32))return false;
    qa.undo();return tracks().every(t=>!t.frozen);
   }));
   const restored=await p.evaluate(async()=>{
    const d=VigilioDAW,original=d.getProject();
    const timeline=p=>JSON.stringify([p.bars,p.bpm,p.loopStart,p.loopEnd,p.clips.map(c=>[c.start,c.len,c.notes.map(n=>[n.p,n.s,n.d,n.v])])]);
    const before=timeline(original);
    qa.redo();
    const proj=d.getProject();
    if(qa.currentPrints(proj).size!==2||timeline(proj)!==before)throw Error('Redo or timeline mismatch');
    const seed=proj.musicalSeed;
    proj.musicalSeed=seed===123?124:123;
    if(qa.currentPrints(proj).size)throw Error('Stale freeze after seed change');
    proj.musicalSeed=seed;
    const pack=await d.exportProjectPackage({quiet:true,forceBlobDownload:true,autoDownload:false,useSavePicker:false,incompletePolicy:'abort'});
    const loaded=await d.loadProjectPackage(new File([pack.blob],'smart.vdawpack'),{quiet:true,incompletePolicy:'abort'});
    if(!loaded.ok)throw Error('Loading package failed');
    const next=d.getProject();
    return {timeline:timeline(next)===before,prints:qa.currentPrints(next).size};
   });
   assert.deepEqual(restored,{timeline:true,prints:2});
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
