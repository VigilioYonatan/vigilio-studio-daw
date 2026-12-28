// Exercise the actual Web Audio graph in a private profile. Optional local package.
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(browser,1500,900,false);
  p.on('pageerror',e=>console.error(e.stack));
  const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
   'window.qa={playbackState,freezeJobs,pausePlayback,stopPlayback,get busy(){return audioSwitching},audioSwitchBlock};window.VigilioDAW={');
  await p.route('http://127.0.0.1/',r=>r.fulfill({body:html,contentType:'text/html;charset=utf-8'}));
  await p.reload();
  await p.waitForFunction(()=>window.qa&&window.__vdIdbRestored);
  await p.waitForTimeout(460);
  await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  if(process.argv[2]){
   await p.evaluate(()=>{const f=document.createElement('input');f.id='pack';f.type='file';document.body.append(f)});
   await p.locator('#pack').setInputFiles(process.argv[2]);
   assert.ok(await p.evaluate(async()=>(await VigilioDAW.loadProjectPackage(document.querySelector('#pack').files[0],{quiet:true,incompletePolicy:'abort'})).ok));
  }else await p.evaluate(()=>VigilioDAW.loadTemplate('dnb'));
  const profile='#vdPlaybackProfile';
  const open=async()=>{
   if(await p.isVisible(profile))return;
   if(!await p.isVisible('#vdResourceBtn'))await p.click('#vdCompactMonitorToggle');
   await p.click('#vdResourceBtn');
  };
  async function change(mode){
   await open();
   await p.selectOption(profile,mode);
   await p.click('#vdAudioApply');
   await p.waitForFunction(()=>!qa.busy,null,{timeout:15000});
   const result=await p.evaluate(()=>({
    message:document.querySelector('#vdAudioResult').textContent,
    profile:document.querySelector('#vdResourceActive').textContent,
    base:window.__vdCtx?.baseLatency,actual:document.querySelector('#vdAudioActual').textContent,
    old:window.old?.state,playing:qa.playbackState.playing,pos:qa.playbackState.posBar
   }));
   console.log(mode,result);return result;
  }
  const cold=await change('live');
  assert.match(cold.profile,/Live/);
  assert.equal(cold.playing,false);
  assert.ok(await p.evaluate(()=>__vdCtx.state==='running'&&__vdUtilApi.getChain()?.ac===__vdCtx));
  await p.evaluate(async()=>{
   window.proj=VigilioDAW.getProject();
   window.clips=JSON.stringify(proj.clips);
   window.media=[...VigilioDAW.getMediaPool().values()];
   await VigilioDAW.startPlayback(1);
   window.old=window.__vdCtx;
  });
  await p.waitForTimeout(870);
  await open();
  await p.selectOption(profile,'heavy');
  assert.match(await p.textContent('#vdResourceActive'),/Live/);
  assert.match(await p.textContent('#vdAudioRequest'),/Heavy/);
  assert.equal(await p.getAttribute('#vdAudioApply','data-pending'),'true');
  const before=await p.evaluate(()=>qa.playbackState.posBar);
  const applied=await change('heavy');
  assert.match(applied.profile,/Heavy/);
  assert.equal(applied.old,'closed');
  assert.ok(applied.playing&&applied.pos>=before-.05);
  assert.ok(applied.actual.includes(Number((applied.base*1000).toFixed(2))+' ms'));
  await p.waitForTimeout(1100);
  assert.ok(await p.evaluate(()=>qa.playbackState.posBar>qa.playbackState.startBar&&__vdUtilApi.getChain().ac===__vdCtx));
  await p.waitForFunction(()=>{
   const {anL,anR}=__vdUtilApi.getChain();
   const samples=new Float32Array(anL.fftSize);
   return [anL,anR].every(an=>{an.getFloatTimeDomainData(samples);return samples.some(v=>Math.abs(v)>.0001)});
  },null,{timeout:5000});
  const pos=await p.evaluate(()=>{qa.pausePlayback();window.old=__vdCtx;return qa.playbackState.posBar});
  const paused=await change('studio');
  assert.equal(paused.old,'closed');
  assert.equal(paused.pos,pos);
  assert.equal(paused.playing,false);
  assert.ok(await p.evaluate(()=>{
   const s=qa.playbackState;
   for(const key of ['recording','preparing','sessionMode','mediaRec']){
    const prev=s[key];s[key]=true;const reason=qa.audioSwitchBlock();s[key]=prev;
    if(!reason)return false;
   }
   qa.freezeJobs.add(proj);const reason=qa.audioSwitchBlock();qa.freezeJobs.delete(proj);
   return !!reason&&!qa.audioSwitchBlock();
  }));
  await p.evaluate(()=>{
   window.old=__vdCtx;window.orig=AudioContext;
   window.AudioContext=class extends orig{resume(){return Promise.reject(Error('TEST_BLOCK'))}};
  });
  const failed=await change('balanced');
  assert.match(failed.message,/TEST_BLOCK/);
  assert.ok(await p.evaluate(()=>{window.AudioContext=orig;return old===__vdCtx&&old.state==='running'&&__vdUtilApi.getChain().ac===old}));
  await p.evaluate(()=>s3SerumApi.ensureAudio().then(()=>true));
  await p.waitForTimeout(150);
  const retry=await change('balanced');
  assert.equal(retry.old,'closed');
  await p.evaluate(()=>s3SerumApi.ensureAudio().then(()=>true));
  await p.waitForTimeout(300);
  assert.ok(await p.evaluate(()=>s3SerumApi.getGraph()?.an.context===__vdCtx));
  assert.ok(await p.evaluate(()=>proj===VigilioDAW.getProject()&&clips===JSON.stringify(proj.clips)&&media.every(x=>[...VigilioDAW.getMediaPool().values()].includes(x))));
  // Hold the replacement in preparation until the user presses Stop.
  await p.evaluate(async()=>{
   await VigilioDAW.startPlayback(1);
   window.old=__vdCtx;
   window.AudioContext=class extends orig{
    async resume(){
     window.candidate=this;
     await super.resume();
     await new Promise(resolve=>{window.completePreparation=resolve});
    }
   };
  });
  await open();
  await p.selectOption(profile,'studio');
  await p.click('#vdAudioApply');
  await p.waitForFunction(()=>!!window.completePreparation);
  assert.ok(await p.isDisabled('#vdAudioApply'));
  await p.evaluate(()=>{qa.stopPlayback();completePreparation();window.AudioContext=orig});
  await p.waitForFunction(()=>!qa.busy);
  assert.ok(await p.evaluate(()=>!qa.playbackState.playing&&old===__vdCtx&&old.state==='running'&&
   __vdUtilApi.getChain().ac===old&&candidate.state==='closed'));
  // Simulate a browser that accepts the hint but chooses a different latency.
  await p.evaluate(()=>{
   window.old=__vdCtx;
   window.AudioContext=class extends orig{
    constructor(options){super({...options,latencyHint:.02})}
    get baseLatency(){return .025}
   };
  });
  const different=await change('heavy');
  assert.match(different.profile,/Heavy/);
  assert.match(different.actual,/25 ms/);
  assert.match(await p.textContent('#vdAudioRequest'),/80 ms/);
  assert.equal(await p.textContent('#vdAudioFrames'),'≈ '+await p.evaluate(()=>Math.round(__vdCtx.sampleRate*.025)));
  await p.evaluate(()=>{window.AudioContext=orig});
  await p.setViewportSize({width:375,height:720});
  await open();
  assert.ok(await p.evaluate(()=>{const el=document.querySelector('#vdResourcePanel');return el.scrollWidth<=el.clientWidth+1}));
  await p.evaluate(()=>{window.old=__vdCtx});
  await p.click('#vdAudioApply');
  await p.waitForFunction(()=>!qa.busy);
  assert.ok(await p.evaluate(()=>__vdCtx.state==='running'&&old.state==='closed'&&old!==__vdCtx));
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
