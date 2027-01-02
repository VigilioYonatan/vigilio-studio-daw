// Run against the editor in an isolated browser context and a disposable database.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,openStudio,settle,errors}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(browser,1440,900,false);
  const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
   'window.wsQA={pushHistory,playbackState,pruneUnreferencedIdbMedia,openIDB,tabCheck,buildTemplate,scheduleAutosave};window.VigilioDAW={');
  await p.route('http://127.0.0.1/',route=>route.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  const reload=async()=>{
   await p.reload();await p.waitForSelector('.vpt-tab');
   await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
   await settle(p);
  };
  await reload();
  p.setDefaultTimeout(12000);
  const check=async fn=>p.evaluate('('+fn.toString()+')(VigilioDAW,VigilioDAW.projects,wsQA)');
  await check(async(a,w,x)=>{
   const q=a.getProject();q.name='Original';
   const pcm=Float32Array.from({length:48000},(_,i)=>.18*Math.sin(i*.04));
   const channels=[pcm,pcm.slice()];
   a.getMediaPool().set('safe',{id:'safe',sr:48000,name:'Test.wav',channels,bits:32,duration:1,peaks:a.computePeaks(channels,1024)});
   x.pushHistory();q.name='Proyecto 01';a.getUIState().prRoot=7;
   x.playbackState.posBar=1.125;
   if(!(await a.flushAutosaveNow()).committed)throw Error('initial save');
  });
  await p.click('.vd-projects .vpt-icon');
  await p.click('[data-npmode=empty_master]');
  await p.fill('#vdNpBpm','132');await p.click('#vdNpConfirmBtn');
  await p.waitForFunction(()=>VigilioDAW.projects.list().length===2&&!VigilioDAW.projects.busy);
  const id=await check((a,w)=>w.active);
  assert.deepEqual(await check(a=>[a.getProject().tracks.length,a.getProject().bpm,a.getMediaPool().size,a.getUIState().undoStack.length]),[0,132,0,0]);
  await check(async(a,w,x)=>{
   const next=w.active;a.addTrack('drum');
   a.getProject().name='Segundo';x.scheduleAutosave();
   await w.sleep('main');
   await x.pruneUnreferencedIdbMedia();
   await w.activate('main');
   if(a.getProject().name!=='Proyecto 01'||a.getMediaPool().get('safe').channels[0][1]===0||a.getUIState().prRoot!==7||a.getPlaybackState().posBar!==1.125)throw Error('lost state');
   a.undo();if(a.getProject().name!=='Original')throw Error('undo A');a.redo();
   await w.activate(next);
   if(a.getProject().name!=='Segundo'||a.getMediaPool().size)throw Error('isolation');
   a.undo();if(a.getProject().tracks.length)throw Error('undo B');a.redo();
   x.playbackState.recording=true;
   let blocked=false;
   try{await w.activate('main')}catch(e){blocked=/grabación/.test(e.message)}
   finally{x.playbackState.recording=false}
   if(!blocked||w.active!==next)throw Error('record guard');
   x.playbackState.posBar=1.875;
   await a.flushAutosaveNow();
  });
  await reload();
  assert.equal(await check(a=>a.getPlaybackState().posBar),1.875);
  assert.equal(await check((a,w)=>w.active),id);
  assert.equal(await check(a=>a.getProject().name),'Segundo');
  await p.click('[data-project="main"] [role=tab]');
  await p.waitForFunction(()=>VigilioDAW.projects.active==='main'&&!VigilioDAW.projects.busy);
  assert.equal(await check(a=>a.getMediaPool().get('safe').channels[0].length),48000);
  console.log('Recovery, UI, media protection, recording guard, Undo/Redo OK');
  const timing=await check(async(a,w,x)=>{
   const other=w.list().find(t=>t.id!==w.active).id;
   const out=[],n=100;
   const ctx=window.vdGetMasterCtx();
   await a.startPlayback();
   for(let i=0;i<n;i++){
    const start=performance.now();
    await w.activate(i%2?'main':other);out.push(performance.now()-start);
    if(window.__vdCtx!==ctx||a.getPlaybackState().activeSourceCount||a.getPlaybackState().playing)throw Error('transport leaked');
   }
   out.sort((a,b)=>a-b);
   return {n,median:out[n/2],p95:out[94],max:out.at(-1),heap:performance.memory.usedJSHeapSize};
  });
  console.log(timing);
  await check(async(a,w,x)=>{
   const before=w.active;await w.duplicate();
   if(a.getUIState().undoStack.length)throw Error('undo leaked');
   const copy=w.active;
   a.getProject().tracks[0].name='Changed';x.scheduleAutosave();
   await w.activate(before);
   if(a.getProject().tracks[0].name==='Changed')throw Error('copy mutates original');
   await w.close(copy);if(w.list().length!==2)throw Error('close');
   await w.activate(copy);if(a.getProject().tracks[0].name!=='Changed')throw Error('reopen');
   await w.close(copy);
   const orig=a.getProject(),n=w.list().length;
   try{await a.loadProjectFile(new File(['{'],'bad.vdaw.json'));throw Error('accepted damaged file')}catch(e){if(e.message==='accepted damaged file')throw e}
   if(orig!==a.getProject()||n!==w.list().length)throw Error('corrupt import replaced project');
   const file=new File([JSON.stringify(x.buildTemplate('dnb'))],'beat.vdaw.json');
   await a.loadProjectFile(file);const beat=w.active;
   await a.loadProjectFile(file);if(w.list().length!==n+1)throw Error('duplicate file');
   const o={quiet:true,forceBlobDownload:true,autoDownload:false,useSavePicker:false,incompletePolicy:'abort'};
   const pack=await a.exportProjectPackage(o);
   await a.loadProjectPackage(new File([pack.blob],'packed.vdawpack'),o);
   if(w.list().length!==n+2)throw Error('package');
   await w.sleep(beat);await w.activate(beat);
  });
  console.log('JSON, package, duplicate, close, reopen and invalid file OK');

  console.log(await check(async(a,w,x)=>{
   const q=x.buildTemplate('empty_master');q.name='PCM 48 kHz';
   await a.loadProjectFile(new File([JSON.stringify(q)],'comparison.vdaw.json'));
   a.addTrack('audio');
   const project=a.getProject(),id=w.active;
   const signal=Float32Array.from({length:96000},(_,i)=>Math.sin(.071*i)*.215);
   const channels=[signal,signal.map(v=>-v*.6)];
   a.getMediaPool().set('st',{id:'st',name:'Stereo.wav',sr:48000,bits:32,channels,duration:2,peaks:a.computePeaks(channels,1024)});
   Object.assign(project.tracks[0],{devices:[],sendA:0,sendB:0,vol:.85,cutoff:20000});
   project.clips=[{id:'clip',name:'Signal',kind:'audio',track:0,start:0,len:1,assetId:'st',offsetSec:0,rate:1,gain:1,fadeIn:0,fadeOut:0}];
   const width=document.getElementById('s3uWidth');
   width.value='75';width.dispatchEvent(new Event('input',{bubbles:true}));
   document.getElementById('s3uPhaseInvL').click();
   if(project.master.width!==75)throw Error('Master and UI out of sync');
   x.scheduleAutosave();
   const original=await a.renderOffline(48000,1);
   await w.activate('main');
   if(window.__vdUtilApi.getConfig().invL)throw Error('Master retained polarity from previous tab');
   await w.sleep(id);await x.pruneUnreferencedIdbMedia();
   await w.activate(id);
   if(!window.__vdUtilApi.getConfig().invL||window.__vdUtilApi.getConfig().width!==75)throw Error('master changed');
   const after=await a.renderOffline(48000,1);
   let peak=0,diff=0;
   for(const ch of [0,1]){
    const l=original.getChannelData(ch),r=after.getChannelData(ch);
    for(let i=0;i<l.length;i++){peak=Math.max(peak,Math.abs(l[i]));diff=Math.max(diff,Math.abs(l[i]-r[i]))}
   }
   if(!(peak>0)||diff!==0)throw Error('PCM change '+diff+' peak '+peak);
   x.pushHistory();
   const reloaded=a.getProject();
   const newId='temp',v=a.getMediaPool().get('st');
   a.getMediaPool().set(newId,{...v,id:newId,_idbKey:undefined});
   window.__vdTestQuotaHook=()=>{throw new DOMException('Quota exceeded','QuotaExceededError')};
   let denied=false;
   try{await w.activate('main')}catch(e){denied=true}
   finally{window.__vdTestQuotaHook=null}
   if(!denied||w.active!==id||reloaded!==a.getProject())throw Error('quota failure lost session');
   await a.flushAutosaveNow();
   return {peak,diff,samples:original.length*2,quotaGuard:denied};
  }));
  await check(async(a,w)=>{
   while(w.list().length<10)await w.duplicate();
  });
  await p.waitForFunction(()=>!VigilioDAW.projects.busy&&VigilioDAW.projects.list().filter(t=>t.state==='suspended').length<=2);
  const stats=await check((a,w)=>w.resources());
  assert.equal(stats.open,10);assert.ok(stats.hibernated>=7&&stats.suspended<=2);
  assert.ok(stats.switchCount>=100&&stats.parkedBytes<=stats.budget);
  console.log('10 tabs',stats);
  await p.setViewportSize({width:390,height:840});
  await p.click('.vd-projects .vpt-icon:last-child');
  assert(await p.locator('.vpt-menu').isVisible());
  assert(await p.locator('.vpt-menu').evaluate(m=>m.getBoundingClientRect().right<=innerWidth&&m.getBoundingClientRect().bottom<=innerHeight));
  await p.keyboard.press('Escape');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e,errors);process.exitCode=1});
