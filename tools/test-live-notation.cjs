// Run with node tools/test-live-notation.cjs. Uses the same Chromium harness as the roll tests.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(browser,1440,900,false);
  const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
   'window.testScore={score:createLiveScore(CHORD_PATTERNS),openClipInDetailView,playbackState,drawAll,updatePosReadout,UI,getPrimarySelectedClip};window.VigilioDAW={');
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.testScore);
  await p.waitForTimeout(500);
  await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  const fixture=await p.evaluate(()=>{
   const {score,playbackState,openClipInDetailView}=testScore;
   VigilioDAW.loadTemplate('dnb');
   const q=VigilioDAW.getProject();
   const c=q.clips.find(c=>c.kind==='midi'&&q.tracks[c.track].kind==='serum');
   Object.assign(c,{start:0,len:2,tsNum:3,tsDen:4,scaleRoot:11,scaleMode:'minor',loopClip:false,offset:0,
    notes:[54,59,62,66].map(p=>({p,s:0,d:4,v:100})).concat([
     {p:63,s:0,d:4,v:100,muted:true},{p:61,s:0,d:4,v:100,prob:0},
     {p:78,s:4,d:2,v:100},{p:74,s:6,d:2,v:100},{p:60,s:12,d:2,v:100}])});
   playbackState.posBar=0;
   openClipInDetailView(c);
   return [score.chord([52,55,59,66]).name,score.chord([60,67]),score.pitch(60,-2),
    score.figure(4/3,4),score.figure(6,4),JSON.stringify(c.notes)];
  });
  assert.deepEqual(fixture.slice(0,5),['Em(add9)',null,'C3',{denom:8,dot:false,triplet:true},{denom:4,dot:true,triplet:false}]);
  await settle(p);
  const panel=p.locator('#vdLiveNotation');
  assert.equal(await panel.count(),0);
  await p.locator('#vdPrNotationBtn').click();
  const click=async id=>{await panel.locator(id).click();await settle(p);};
  const info=()=>panel.locator('[data-info]').innerText();
  const jump=async pos=>{await p.evaluate(x=>{testScore.playbackState.posBar=x;testScore.updatePosReadout();},pos);await settle(p);};
  await click('[data-mode=harmony]');
  assert.match(await info(),/Bm\/F♯.*2.ª inversión.*grado i/);
  await click('[data-mode=analysis]');
  await jump(6/12);
  assert.match(await info(),/↓ 3ª M.*grado 3/);
  await jump(8/12);
  assert.equal(await info(),'');
  await click('[data-next]');
  assert.match(await panel.innerText(),/C4.*B Menor/);
  await click('[data-prev]');
  await click('[data-mode=notes]');
  await click('[data-mode=score]');
  assert.equal(fixture[5],await p.evaluate(()=>JSON.stringify(testScore.getPrimarySelectedClip().notes)));
  await p.setViewportSize({width:375,height:660});await settle(p);
  const r=await panel.boundingBox();
  assert.ok(r.x>=0&&r.x+r.width<=375&&r.y+r.height<=660);
  await p.evaluate(()=>{
   const q=VigilioDAW.getProject();
   testScore.openClipInDetailView(q.clips.find(c=>q.tracks[c.track].kind==='drum'));
  });
  await settle(p);assert.match(await panel.innerText(),/Drum Rack usa pads/);
  await click('[data-close]');
  assert.ok(!await panel.isVisible());
  assert.deepEqual(errors,[]);
  console.log('Live Notation · timing, silence, inversion, 3/4, modes, mobile fit and read-only MIDI OK');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
