const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
 for(const w of [1366,375]){
  const p=await openStudio(b,w,820,w<500);
  await p.click('#vdAcademy');
  const host=p.locator('#vdLearn'),jump=host.locator('#studyJump');
  const menu=host.locator('#lesson');
  await menu.locator('option[value=elige-ritmo]').waitFor({state:'attached'});
  assert(await jump.isHidden());
  if(w===1366){
   await host.locator('#prefs').click();
   await host.locator('#sizes button').last().click();
   await host.locator('#prefs').click()
  }
  const catalog=host.locator('#catalog');
  assert.equal(await catalog.locator('button svg').count(),18);
  assert(await catalog.evaluate(c=>[c,...c.querySelectorAll('button')].every(x=>x.scrollWidth<=x.clientWidth+1)));
  if(process.env.CAPTURE)await host.screenshot({path:process.env.CAPTURE+'/'+w+'.png',scale:'css'});
  assert.equal(await catalog.locator('#paths').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),w===1366?3:2);
  const f=p.frames().find(x=>x.name()==='vdTheoryInline');
  const before=await p.evaluate(()=>JSON.stringify(VigilioDAW.getProject()));
  for(const [tab,n] of [['one',7],['arr',5],['sound',5],['production',10],['mixing',4],['mastering',5],['two',22]]){
   if(!['one','arr','two'].includes(tab)){
    await host.locator('#'+tab).click();
    await jump.waitFor()
   }
   if(tab==='arr'){await host.locator('#arr').click();await host.locator('#ar-play').waitFor({state:'attached'})}
   if(n===22){await host.locator('#two').click();await host.locator('#c-go').waitFor({state:'attached'})}
   const ids=n===7?await f.evaluate(()=>levels[0].rows.filter(l=>vdDecisions.units.has(l.id)).map(l=>l.id)):n===22?await menu.evaluate(el=>[...el.options].map(o=>o.dataset.study).filter(Boolean)):await jump.evaluate(el=>[...el.options].slice(1).map(o=>o.value));
   assert.equal(ids.length,n);
   const panel=n===7?f.locator('#decisions'):host.locator('#compositionDecisions');
   for(const id of ids){
    if(n===22)await menu.selectOption(await menu.locator('option[data-study="'+id+'"]').getAttribute('value'));
    else await (n===7?menu:jump).selectOption(id);
    if(n===7)await f.waitForFunction(id=>item.id===id,id);
    await panel.locator('details[open] .hit').first().waitFor({state:'attached'});
    if(n===7)assert(await panel.evaluate(el=>{
     const ui=el.shadowRoot;
     if(ui.querySelectorAll('.help li').length!==3||!ui.querySelector('.road .count'))return false;
     for(const b of ui.querySelectorAll('.extraAnswers button')){
      b.click();
      if(ui.querySelector('.mini output').textContent.startsWith('✓'))return true
     }
     return false
    }),id+' guía y evaluación');
    if(process.env.CAPTURE&&((tab==='arr'&&id==='13')||(n===22&&id==='7')))await panel.screenshot({path:process.env.CAPTURE+'/'+w+'-'+n+'.png',scale:'css'});
    if(n===22&&id==='5'){
     assert(await panel.locator('.map').isHidden());
     await panel.locator('.dictation select').nth(1).selectOption('64');
     await panel.locator('.dictation select').nth(2).selectOption('65');
     await panel.locator('.dictation button').click();
     assert(await panel.locator('.map').isHidden());
     await panel.locator('.dictation select').nth(2).selectOption('62');
     await panel.locator('.dictation button').click();
     assert(await panel.locator('.map').isVisible())
    }
    if(tab==='arr'&&id==='13'){
     await panel.locator('.variants button').last().click();
     await panel.locator('.guide button').nth(2).click();
     await panel.locator('.head').waitFor({state:'attached'});
     assert.match(await panel.locator('.cue').textContent(),/Aire/);
     if(['sound','mixing','mastering'].includes(tab))assert.match(await panel.locator('.metrics').textContent(),/LUFS-I/);
   await panel.locator('.transport button').nth(1).click()
    }
    assert(await panel.evaluate(el=>{
     const ui=el.shadowRoot,d=ui.querySelector('details');
     for(const btn of ui.querySelectorAll('.variants button')){btn.click();if(!ui.querySelector('.hit')||d.scrollWidth>d.clientWidth+1)return false}
     for(const btn of ui.querySelectorAll('.answers button:not([data-repeat])')){btn.click();if(ui.querySelector('.answer').textContent.startsWith('✓'))return true}
     return false
    }),id);
   }
   if(n===7){
    await menu.selectOption('elige-color');
    await f.waitForFunction(()=>item.id==='elige-color');
    await panel.locator('.variants button').last().click();
    await panel.locator('[data-field=root]').selectOption('11');
    // A label-wrapped option can be retargeted to its enabled select by isDisabled().
    assert(await panel.locator('[data-field=oct] option[value="1"]').evaluate(o=>
     o.disabled && o.matches(':disabled') && !o.selected));
   }
   await panel.locator('.transport button').first().click();
   await panel.locator('.head').waitFor({state:'attached'});
   if(['sound','mixing','mastering'].includes(tab))assert.match(await panel.locator('.metrics').textContent(),/LUFS-I/);
   await panel.locator('.transport button').nth(1).click()
  }
  assert.equal(await p.evaluate(()=>JSON.stringify(VigilioDAW.getProject())),before);
  if(w===1366){
   const count=await p.evaluate(async()=>{
    let total=0;
    for(const [id,u] of vdDecisions.units)for(const [i,o] of u.options.entries()){
     const score=vdDecisions.build(id,i,o.bpm,0,0);
     const steps=score.bars*16*score.tsNum/score.tsDen;
     if(o.guide){
      const transposed=vdDecisions.build(id,i,o.bpm,7,0);
      score.tracks.forEach((track,k)=>track.notes.forEach((note,j)=>{
       const out=transposed.tracks[k].notes[j];
       if(out.p!==note.p+(track.kind==='drum'?0:7)||out.s!==note.s||out.d!==note.d)throw Error('Transposition '+score.title)
      }));
      if(o.guide[0][0]!==0||o.guide.some(([t],j)=>t>=steps||(j&&t<=o.guide[j-1][0])))throw Error('Guide '+score.title)
     }
     if(score.tracks.some(t=>t.notes.some(n=>n.s+n.d>steps)))throw Error('Overrun '+score.title);
     const pcm=await vdAcademyTools.previewTheory(score);
     if(pcm.some(c=>!c.every(Number.isFinite)||!c.some(Boolean)))throw Error(score.title);
     if(o.compare){
      const r=await vdDecisions.compareAudio(pcm,o.drive,new AbortController().signal);
      if(!Number.isFinite(r.crest)||!Number.isFinite(r.lufs)||Math.abs(r.monitor+23)>.15||o.drive>0&&r.gr<.1)throw Error(score.title+' '+JSON.stringify([r.lufs,r.crest,r.monitor,r.gr]))
     }
     total++
    }
    return total
   });
   assert.equal(count,164);
   console.log(count,'stereo renders');
   await menu.selectOption(await menu.locator('option[data-study="83"]').getAttribute('value'));
   const panel=host.locator('#compositionDecisions');
   await panel.locator('[data-field=root]').selectOption('2');
   await panel.locator('.transport button').nth(2).click();await settle(p);
   const after=await p.evaluate(()=>VigilioDAW.getProject());
   assert.equal(after.clips.length,JSON.parse(before).clips.length+4);
   assert.equal(after.clips.at(-1).scaleRoot,2);
   if(await host.locator('#mini').innerText()==='+')await host.locator('#mini').click();
   await host.locator('#arr').click();
   await jump.locator('option[value="18"]').waitFor({state:'attached'});
   await jump.selectOption('18');
   await panel.locator('.variants button').last().click();
   await panel.locator('.transport button').nth(2).click();await settle(p);
   const inserted=await p.evaluate(()=>VigilioDAW.getProject());
   assert.equal(inserted.clips.length,after.clips.length+4);
   assert.equal(inserted.bpm,after.bpm);
   if(await host.locator('#mini').innerText()==='+')await host.locator('#mini').click();
   await host.locator('#one').click();
   await menu.locator('option[value=elige-metro]').waitFor({state:'attached'});
   await menu.selectOption('elige-metro');
   const route=p.frames().find(x=>x.name()==='vdTheoryInline');
   const meter=route.locator('#decisions');
   await meter.locator('.variants button').filter({hasText:'6/8'}).click();
   await meter.locator('.transport button').nth(3).click();
   await p.click('#vdDlgConfirmBtn');await settle(p);
   const set=await p.evaluate(()=>VigilioDAW.getProject());
   assert.deepEqual(set.tempoMap,[{bar:0,bpm:90,tsNum:6,tsDen:8}]);
   const openStudy=async(tab,num)=>{
    if(await host.locator('#mini').innerText()==='+')await host.locator('#mini').click();
    await host.locator('#'+tab).click();
    await jump.locator('option[value="'+num+'"]').waitFor({state:'attached'});
    await jump.selectOption(num);await panel.locator('.variants button').last().click();
    await panel.locator('.transport button').nth(3).click();
    await p.click('#vdDlgConfirmBtn');await settle(p);
    return p.evaluate(()=>VigilioDAW.getProject())
   };
   const synth=await openStudy('sound','57');
   assert.deepEqual(synth.serumStates[synth.tracks[0].id].routes,[['LFO','F1cut',32],['ENV2','F1cut',24]]);
   const huayno=await openStudy('production','25');
   assert.deepEqual(huayno.tempoMap,[{bar:0,bpm:104,tsNum:2,tsDen:4}]);
   assert.equal(huayno.clips.length,3);
   for(const c of huayno.clips){
    assert(c.notes.some(n=>n.s===8));
    assert(c.notes.every(n=>n.s+n.d<=16))
   }
  }
  await p.close();console.log(w,'OK')
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
