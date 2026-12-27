// Browser regression for sustained keys, preview graph invalidation and automation.
// Test fixture is a single calibration signal in an isolated, muted browser.
const {chromium,openStudio,settle,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(__dirname+'/../index.html','utf8')
 .replace('window.s3SerumApi={','window.getHeld=k=>voices.get(k);window.s3SerumApi={')
 .replace('window.VigilioDAW={','window.testMirror=(c,s)=>liveMirrorFor(c,P.tracks.find(t=>t.kind==="serum"),s);window.VigilioDAW={');
(async()=>{
 const browser=await chromium.launch({args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await openStudio(browser,1366,768,false);
  await page.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  await page.reload();await page.waitForFunction(()=>window.__vdIdbRestored);
  await page.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  await page.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));
  for(const id of ['vdAddSerumBtn','vdTabDevSerum']){
   await page.locator('#'+id).first().evaluate(el=>el.click());await settle(page);
  }
  const result=await page.evaluate(async()=>{
   const api=s3SerumApi,L=VigilioSynthLab;
   await api.ensureAudio();
   const c=api.getGraph().input.context;
   const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
   const src=Float32Array.from({length:24000},(_,j)=>Math.sin(2*Math.PI*220*j/48000)*.1);
   const {assetId}=__vdSerumWtBridge.registerRawChannelsSync([src],'calibration.wav',48000);
   const initial=api.initialSynthState();
   const patch={...initial.patch,Amode:3,Auni:1,Arand:0,AspectralSource:1,AsmpId:assetId,AsampleRoot:57,
    spectralEngine:1,AsmpPos:10,AspectralFreeze:0,matrixDetail:2,lab:{A:L.tone({motion:{on:true},sweep:240,end:90})}};
   const countChanges=v=>{
    const src=v.banks[0].bank[0].src,first=src.setPeriodicWave.bind(src);
    const waves=new Set();
    src.setPeriodicWave=w=>{waves.add(w);first(w)};
    return waves;
   };
   const primary=async (routes,freeze=0)=>{
    api.loadState({patch:{...patch,AspectralFreeze:freeze},routes,fxChain:[]});
    api.playLiveNote(57,100,'test');
    const v=getHeld('test'),seen=countChanges(v);
    await wait(430);
    const changes=seen.size;
    await wait(90);api.stopLiveNote('test');
    return [changes,seen.size];
   };
   const bare=await primary([]),frozen=await primary([],1),cv=await primary([['LFO1','F1cut',15]]);
   const state={patch,routes:[],fxChain:['DISTORTION']};
   const first=testMirror(c,state),v=api.voice(c,first.sg,patch,[],57,100,c.currentTime,Infinity);
   first.track(v);
   const seen=countChanges(v);
   api.trackHeldMirrorVoice(v,c,()=>state);await wait(440);

   const reuse=testMirror(c,structuredClone(state))===first;
   const d=L.design({drive:{on:true}});
   const driveState={...state,patch:{...patch,lab:{...patch.lab,design:d}}};
   const changed=testMirror(c,driveState);
   d.drive.mode=3;
   const changedAgain=testMirror(c,driveState);
   const refreshed=changed!==first&&changedAgain!==changed&&first.chains.size===2;
   v.release(c.currentTime);
   const oc=new OfflineAudioContext(1,18000,48000);
   const rt=[['VEL','Apitch',15]],auto=api.compileVoiceAutomation(rt);
   const scheduled=api.voice(oc,{input:oc.destination,transport:true},patch,rt,57,100,0,.32);
   api.scheduleVoiceAutomation(oc,scheduled,patch,rt,0,.32,()=>null,{},auto);
   api.runOfflineAutomationQueue(oc);
   const rendered=await oc.startRendering();
   const sweep=scheduled.sweeps.A;
   if(!rendered.getChannelData(0).every(Number.isFinite)||sweep.frame!==90||!sweep.patch.Apitch)
    throw Error('lost scheduled position or pitch '+[sweep.frame,sweep.patch.Apitch]);
   const hdPatch={...initial.patch,Amode:6,Auni:1,Arand:0,Aamount:62,Apos:15,lab:{studio:{fineMotion:true}}};
   const held=api.voice(c,changedAgain.sg,hdPatch,[],57,100,c.currentTime,Infinity);
   const osc=held.banks[0].bank[0].src;
   const original=osc.setPeriodicWave.bind(osc),updates=[];
   osc.setPeriodicWave=wave=>{updates.push(wave);original(wave)};
   held.update(c.currentTime,hdPatch,[]);
   held.update(c.currentTime,{...hdPatch,Aamount:62.25},[]);
   held.update(c.currentTime,{...hdPatch,Aamount:62.25,Apos:15.25},[]);
   if(new Set(updates).size!==3)throw Error('Held FM lost fractional edits '+updates.length);
   held.dispose();
   const fmPatch={...initial.patch,Auni:1,Amode:0,Awarp:2,Aamount:1,lab:{design:L.design({A:{mode:1,ratio:1.5}})}};
   const fm=api.voice(c,changedAgain.sg,fmPatch,[],57,100,c.currentTime,Infinity);
   const gain=fm.banks[0].bank[0].fm.gain,start=gain.value;
   fm.update(c.currentTime,fmPatch,[]);await wait(120);
   const ratio=gain.value/start;
   fm.release(c.currentTime);
   await wait(1100);
   return {bare,frozen,cv,mirror:seen.size,reuse,refreshed,ratio,retained:first.chains.size,frame:sweep.frame};
  });
  console.log(result);
  assert.deepEqual(errors,[]);
  for(const [a,b] of [result.bare,result.cv])assert.ok(a>1&&a===b,'sweep must advance then stop');
  assert.deepEqual(result.frozen,[0,0]);
  assert.equal(result.retained,1,'retired inserts did not disconnect');
  assert.ok(result.mirror>1&&result.reuse&&result.refreshed);
  assert.ok(Math.abs(result.ratio-1)<1e-4,'FM depth changed on update');
 }finally{await browser.close()}
})().catch(e=>{console.error(e,errors);process.exitCode=1});
