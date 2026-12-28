const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await openStudio(b,1366,850,false);
  const snapshot=()=>p.evaluate(()=>VigilioDAW.getProject());
  const before=await snapshot();
  await p.click('#vdAcademy');
  const host=p.locator('#vdLearn');
  await host.locator('iframe[data-current]').waitFor({state:'attached'});
  const f=p.frames().find(f=>f.name()==='vdTheoryInline');
  for(const frame of [p,f]){
   assert.deepEqual(await frame.evaluate(()=>VigilioPerformance.lessonTracks),['Drums','Bass','Pad','Melody']);
   assert.deepEqual(await frame.evaluate(()=>['Batería','Bajo','Fondo','Melodía',...VigilioPerformance.lessonTracks].map(VigilioPerformance.lessonRole)),Array(2).fill(['drum','sub','pad','lead']).flat());
  }
  const audit=await f.evaluate(()=>{
   let n=0;
   for(const lesson of levels[0].rows){
    openLesson(lesson.id);
    for(const score of [item.a,item.b]){
     chart(score);
     if($('rollTransfer').hidden||!$('roll').querySelector('path')||$('roll').querySelectorAll('[data-row]').length!==score.flat().length)throw Error('Controles '+lesson.id);
     if(/undefined|NaN/.test($('roll').innerHTML))throw Error('Dibujo '+lesson.id);
     if($('roll').querySelector('.rollNames').offsetHeight!==$('roll').querySelector('svg').height.baseVal.value)throw Error('Desalineado '+lesson.id);
     n++
    }
   }
   return n
  });
  assert.equal(audit,96);
  assert.deepEqual(await snapshot(),before);
  const open=async id=>{
   if(await host.locator('#mini').innerText()==='+')await host.locator('#mini').click();
   await f.evaluate(id=>openLesson(id),id)
  };
  await open('triadas');
  assert.equal(await f.locator('#strip [data-key-id="n63"]').textContent(),'Eb4');
  assert.equal(await f.locator('#roll [data-lane="0-63"]').textContent(),'Eb4');
  await open('base-25');
  assert.deepEqual(await f.evaluate(()=>item.b.map((r,i)=>lessonScore(item.b,96,'Practice',[4,4],i).tracks[0].name)),['Bass','Pad','Melody']);
  await open('resumen-base');
  assert.deepEqual(await f.locator('#strip .vd-drum-name').allTextContents(),['Kick Sub','Snare Punch','Closed Hat']);
  assert.equal(await f.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--prBlack')),await p.evaluate(()=>vdThemePalette().prBlack));
  const themes=await p.locator('#vdThemeGrid [data-set-theme]').evaluateAll(els=>els.map(el=>el.dataset.setTheme));
  for(const name of themes){
   await p.evaluate(n=>document.querySelector('[data-set-theme="'+n+'"]').click(),name);
   const color=await p.evaluate(()=>vdThemePalette().prWhite);
   await f.waitForFunction(color=>getComputedStyle(document.documentElement).getPropertyValue('--prWhite')===color,color)
  }
  console.log('Theme switches',themes.length);
  await f.click('#a');
  await f.waitForFunction(()=>player?.buffer.numberOfChannels===2&&document.querySelector('#roll .lit'));
  await f.click('#stop');
  assert.equal(await f.locator('#roll .lit').count(),0);
  await open('base-9');
  await f.locator('#kitGrid [data-voice=H] [data-step="1"]').click();
  await f.click('#kitTransfer [data-place]');
  await p.waitForFunction(n=>VigilioDAW.getProject().tracks.length===n+1,before.tracks.length);
  const kit=await snapshot();
  assert.equal(kit.tracks.at(-1).kind,'drum');
  assert.equal(kit.clips.at(-1).notes.length,11);
  assert.ok(!kit.clips.at(-1).notes.some(n=>n.p===42&&n.s===2));
  await p.click('#vdUndoBtn');await settle(p);
  await open('base-10');
  await f.evaluate(()=>chart(item.b));
  await f.click('#rollTransfer [data-place]');
  await p.waitForFunction(n=>VigilioDAW.getProject().tracks.length===n+1,before.tracks.length);
  const hats=(await snapshot()).clips.at(-1).notes.filter(n=>n.p===42);
  assert.equal(hats.length,12);
  hats.forEach((n,i)=>assert.ok(Math.abs(n.s-i*4/3)<1e-6));
  await p.click('#vdUndoBtn');await settle(p);
  await open('compuesto');
  await f.evaluate(()=>chart(item.b));
  await f.click('#rollTransfer [data-place]');
  await f.waitForFunction(()=>$('listen').textContent.includes('6/8'));
  assert.equal((await snapshot()).tracks.length,before.tracks.length);
  await f.click('#rollTransfer [data-create]');
  await p.waitForSelector('#vdDlgBody:visible');
  assert.match(await p.innerText('#vdDlgBody'),/6\/8/);
  await p.uncheck('#vdDlgBody input');await p.click('#vdDlgConfirmBtn');await settle(p);
  const session=await snapshot();
  assert.deepEqual([session.tsNum,session.tsDen,session.tempoMap[0].tsDen,session.bars,session.clips[0].notes.length],[6,8,8,1,6]);
  assert.deepEqual(errors,[]);
  console.log('48 Basic classes, 96 views, palette, MIDI kit, triplets, Undo, meter guard and 6/8 set OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
