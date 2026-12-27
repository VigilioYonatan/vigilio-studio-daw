// Reproduce Academy → four-track exercise → Device Chain → Play → Piano Roll.
// Check the cause of the slowdown independently of the host's refresh rate.
// Set VD_ACADEMY_SECONDS=30 to observe repeated passes on the same four bars.
const assert=require('node:assert/strict');
const {chromium,openStudio,settle,errors}=require('./studio-test-page.cjs');
const duration=Number(process.env.VD_ACADEMY_SECONDS||2.4)*1000;
assert.ok(Number.isFinite(duration)&&duration>=2000);

(async()=>{
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(browser,1810,905,false);
  p.setDefaultTimeout(12000);
  await p.evaluate(()=>{
   VigilioDAW.loadTemplate('empty_master');
   const profile=document.getElementById('vdPlaybackProfile');
   profile.value='heavy';
   profile.dispatchEvent(new Event('change',{bubbles:true}));
  });
  await p.click('#vdAcademy');
  await p.locator('#vdLearn iframe[data-current]').waitFor({state:'attached'});
  const lesson=p.frames().find(f=>f.name()==='vdTheoryInline');
  await lesson.evaluate(()=>{openLesson('resumen-base');document.querySelector('[data-tv=span4]').click()});
  await lesson.locator('[data-tv=place]').click();
  await p.waitForFunction(()=>VigilioDAW.getProject().clips.length===4);
  const clips=()=>p.evaluate(()=>VigilioDAW.getProject().clips.map(c=>[c.track,c.start,c.len,c.notes]));
  const score=await clips();
  assert.ok(score.every(([track,start,len,notes],i)=>track===i&&start>=0&&len===4&&notes.length>0));
  assert.deepEqual(await p.evaluate(()=>VigilioDAW.getProject().tracks.map(t=>t.name)),['Drums','Bass','Pad','Melody']);
  assert.equal(await p.locator('#vdLearn #mini').innerText(),'+');
  await p.waitForSelector('#vdRollCanvas');
  assert.equal(await p.isVisible('#vdMainInstrument'),false);
  // The exercise now starts with clean channels. Add a real effect before
  // testing whether instrument-only mode hides and restores the chain.
  await p.click('#vdSideTabLib');
  await p.click('[data-libscope="dev"]');
  await p.click('#vdLibList [data-devbrow="eq8"] button');
  await p.click('#vdTabDevSerum');
  await p.waitForSelector('#vdMainInstrument');
  await p.click('#vdMainInstrument');
  assert.equal(await p.isVisible('#vdChainHost .vd-devcard[data-insttype]'),true);
  assert.equal(await p.isVisible('#vdChainHost .vd-devcard:not([data-insttype])'),false);
  await p.setViewportSize({width:1540,height:840});
  await settle(p);
  assert.ok(await p.locator('#s3s_waveA').evaluate(canvas=>
   canvas.clientWidth>0&&canvas.width===canvas.clientWidth&&canvas.height===canvas.clientHeight));
  await p.setViewportSize({width:1810,height:905});
  await p.click('#vdMainInstrument');
  await p.waitForSelector('#vdChainHost .vd-devcard:not([data-insttype])');
  await p.evaluate(()=>{
   const end=document.getElementById('vdLoopEnd');
   end.value=5;end.dispatchEvent(new Event('change'));
   if(!VigilioDAW.getProject().loopOn)document.getElementById('vdLoopBtn').click();
  });
  await p.click('#vdPlayBtn');
  await p.waitForFunction(()=>VigilioDAW.getPlaybackState().playing);
  await p.click('#vdResourceBtn');
  await p.waitForFunction(()=>document.getElementById('vdResourceActive').textContent.includes('Heavy'));
  await settle(p);
  const stats=await p.evaluate(async duration=>{
   const ids=['vdTimeReadout','vdPosReadout','vdCorrBadge','vdLufsBadge','vdTopPeakBadge',
    's3s_voiceCount','s3s_stateBadge','vdResourceEvents','vdResourceUiDetail'];
   const elements=ids.map(id=>document.getElementById(id));
   const changes=new Set(),mutations=new Set();
   const observer=new MutationObserver(records=>{
    for(const r of records){
     if(r.type==='childList')mutations.add(r.target.id);
     else changes.add(r.target.parentElement?.id);
    }
   });
   for(const el of elements)observer.observe(el,{childList:true,characterData:true,subtree:true});
   const start=performance.now();
   const keys=[...document.querySelectorAll('#s3s_keys [data-note]')];
   let frames=0,last=start,maxGap=0,long=0,pressed=false,mismatch=false;
   const tasks=new PerformanceObserver(list=>{long+=list.getEntries().length});
   tasks.observe({type:'longtask'});
   await new Promise(resolve=>{
    function frame(){
     const now=performance.now();
     maxGap=Math.max(maxGap,now-last);last=now;frames++;
     for(const key of keys){
      const active=key.classList.contains('pressed');
      if(active)pressed=true;
      if(active!==(key.getAttribute('aria-pressed')==='true'))mismatch=true;
     }
     if(now-start<duration)requestAnimationFrame(frame);else resolve();
    }
    requestAnimationFrame(frame);
   });
   observer.disconnect();tasks.disconnect();
   return {frames,elapsed:Math.round(last-start),maxGap:Math.round(maxGap),long,pressed,mismatch,
    changed:[...changes],
    replaced:[...mutations,...ids.filter((id,i)=>document.getElementById(id)!==elements[i])],
    cuts:document.getElementById('vdResourceCuts').textContent};
  },duration);
  console.log('Academy playback',stats);
  assert.deepEqual(stats.replaced,[],'Keep live readouts mounted during playback');
  assert.ok(stats.pressed&&!stats.mismatch,'Keyboard and accessible state must follow the playing notes');
  assert.ok(stats.changed.includes('vdTimeReadout')&&stats.changed.includes('vdPosReadout'));
  await p.click('#vdResourceBtn');
  await p.click('#vdTabDevRoll');
  await p.waitForSelector('#vdRollCanvas');
  assert.equal(await p.isVisible('#vdMainInstrument'),false);
  assert.equal(await p.evaluate(()=>VigilioDAW.getPlaybackState().playing),true);
  await p.click('#vdStopBtn');
  await p.waitForFunction(()=>!VigilioDAW.getPlaybackState().playing);
  assert.deepEqual(await clips(),score);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
