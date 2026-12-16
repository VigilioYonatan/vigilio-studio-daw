// Run with Playwright Chromium. Only the isolated page gets access to test hooks.
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await openStudio(browser,1280,800,false);
  const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',`
   window.qa={measureOutputRun,rememberPlaybackPressure,playbackRecovery,choosePlaybackProfile,normalizePrefs,playbackState,
    rehearsalBuffers,rehearsalFor,prepareRehearsal,clearRehearsal,renderRehearsalClip,
    syncCurrentTrackSerum,job:()=>!!rehearsalJob,profile:()=>activePlaybackProfile};
   window.VigilioDAW={`);
  await page.route('http://127.0.0.1/',r=>r.fulfill({body:html,contentType:'text/html;charset=utf-8'}));
  async function reload(){
   await page.reload();
   await page.waitForFunction(()=>window.__vdIdbRestored&&window.qa&&window.VigilioDAW);
   await page.waitForTimeout(420);
   await page.locator('dialog.vd-ps-dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  }
  await reload();
  const profiles=await page.evaluate(()=>{
   const sizes=[0,2,5].map(n=>qa.choosePlaybackProfile({tracks:Array(n).fill({kind:'serum'})}));
   return [!!window.__vdCtx,...sizes,qa.normalizePrefs({stablePlayback:true}).playbackProfile];
  });
  assert.deepEqual(profiles,[false,'live','balanced','studio','studio']);
  const stats=await page.evaluate(()=>{
   let r=null;
   const ctx={playbackStats:{}};
   function step(missed,now,gen=1){
    ctx.playbackStats.underrunDuration=missed;
    r=qa.measureOutputRun(r,ctx,gen,now);
    return r&&[r.recentMs,r.totalMs];
   }
   return [step(17,0),step(17.04,500),step(17.13,2000),step(17.13,5600),
    step(17.13,8100),step(17.2,8200,2),step(.1,8300,2),step(undefined,8400)];
  });
  assert.deepEqual(stats,[[0,0],[40,40],[130,130],[90,130],[0,130],[0,0],[0,0],null]);
  const recovery=await page.evaluate(()=>{
   const ctx={playbackStats:{underrunDuration:0}};
   const r=qa.measureOutputRun(null,ctx,3,0);
   for(const ms of [50,120]){
    ctx.playbackStats.underrunDuration=ms/1000;
    qa.measureOutputRun(r,ctx,3,ms);
    qa.rememberPlaybackPressure(r);
    if(ms===50&&qa.playbackRecovery())return 'premature';
   }
   return qa.playbackRecovery();
  });
  assert.equal(recovery,'studio');
  await page.click('#vdResourceBtn');
  await page.selectOption('#vdPlaybackProfile','heavy');
  assert.equal(await page.evaluate(()=>!!window.__vdCtx),false);
  await page.evaluate(()=>{window.firstCtx=window.vdGetMasterCtx()});
  await page.selectOption('#vdPlaybackProfile','studio');
  assert.deepEqual(await page.evaluate(()=>[qa.profile(),firstCtx===window.vdGetMasterCtx()]),['heavy',true]);
  await page.waitForTimeout(500);
  await reload();
  assert.equal(await page.inputValue('#vdPlaybackProfile'),'studio');
  const fixture=await page.evaluate(async()=>{
   const app=VigilioDAW;
   await app.loadTemplate('dnb');
   const p=app.getProject(),tracks=p.tracks;
   const i=tracks.findIndex(t=>t.kind==='serum');
   const tr=tracks[i];
   Object.assign(p,{loopOn:true,loopStart:0,loopEnd:1,bpm:120,bars:2,tempoMap:[]});
   p.clips=[{id:'probe',name:'Test',track:i,kind:'midi',start:0,len:1,notes:[{s:0,d:3,p:52,v:93},{s:6,d:3,p:58,v:96}]}];
   qa.playbackState.posBar=0;
   for(const t of tracks){t.mute=t.solo=false;}
   qa.syncCurrentTrackSerum();
   const ctx=window.vdGetMasterCtx();
   const init=s3SerumApi.initialSynthState().patch;
   const oc=new OfflineAudioContext(2,44100,44100);
   const g=s3SerumApi.graphFor(oc,init,[],{transport:true,destination:oc.destination});
   const absent=!g.dWet&&!g.wet&&!g.bOsc&&!g.eq&&!g.comp&&!g.cw;
   g.dispose();
   const wet=s3SerumApi.graphFor(oc,{...init,delay:0,fxDelayOn:1},['DELAY'],
     {transport:true,destination:oc.destination,automatesDelay:true});
   const enabled=!!wet.wet&&!!wet.delay;
   wet.dispose();
   return [qa.profile(),absent,enabled,ctx.sampleRate];
  });
  assert.deepEqual(fixture.slice(0,3),['studio',true,true]);
  await page.click('#vdResourceBtn');
  await page.click('#vdRehearsal');
  await page.waitForFunction(()=>!qa.job());
  const cached=await page.evaluate(async()=>{
   const app=VigilioDAW,p=app.getProject(),clip=p.clips[0],tr=p.tracks[clip.track],ctx=window.__vdCtx;
   const read=(lo=0)=>qa.rehearsalFor(ctx,p,tr,clip,lo,1);
   const buffer=read();
   if(!buffer)throw Error('No prepared clip');
   const pcm=buffer.getChannelData(0);
   if(qa.rehearsalFor({sampleRate:ctx.sampleRate+1},p,tr,clip,0,1))throw Error('Sample-rate mismatch');
   const unchanged=JSON.stringify(p);
   const before=window.__vdPerfStats.rehearsalHits||0;
   const master=await app.renderMasterAudioBuffer(24,48000,{range:'loop'});
   const exportHits=(window.__vdPerfStats.rehearsalHits||0)-before;
   await app.startPlayback(0);
   await new Promise(done=>setTimeout(done,480));
   app.stopPlayback();
   const hits=window.__vdPerfStats.rehearsalHits-before;
   const same=unchanged===JSON.stringify(p);
   const seek=read(.25);
   clip.notes[0].p++;
   const edited=read();
   return {rate:buffer.sampleRate,valid:pcm.every(Number.isFinite)&&pcm.some(x=>Math.abs(x)>.001),
    hits,exportHits,exported:!!master,same,seek:!!seek,edited:!!edited,size:qa.rehearsalBuffers.size};
  });
  assert.deepEqual(cached,{rate:fixture[3],valid:true,hits:1,exportHits:0,exported:true,same:true,seek:false,edited:false,size:0});
  assert.ok(await page.evaluate(async()=>{
   const p=VigilioDAW.getProject(),clip=p.clips[0],tr=p.tracks[clip.track];
   await qa.prepareRehearsal(()=>{});
   if(!qa.rehearsalBuffers.size)return false;
   p.bpm+=5;
   return qa.rehearsalFor(window.__vdCtx,p,tr,clip,0,1)===null&&!qa.rehearsalBuffers.size;
  }),'tempo invalidates playback cache');
  assert.ok(await page.evaluate(async()=>{
   const task=qa.prepareRehearsal(()=>{});
   qa.clearRehearsal();await task;
   return !qa.job()&&!qa.rehearsalBuffers.size;
  }));
  assert.deepEqual(errors,[]);
  console.log('Audio profiles, rolling underruns, lazy FX, cached playback, cancellation and export isolation OK');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
