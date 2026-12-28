const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
 const p=await openStudio(b,1366,840,false);
 p.on('pageerror',e=>console.log(e.stack));
 const root=p.locator('#vdLearn');
 await p.click('#vdAcademy');
 await root.locator('iframe[data-current]').waitFor({state:'attached'});
 const frame=p.frames().find(f=>f.name()==='vdTheoryInline');
 const before=await p.evaluate(()=>VigilioDAW.getProject());
 const stats=await frame.evaluate(async()=>{
  const box=$('visualCourse'),click=a=>{const b=box.querySelector('[data-tv="'+a+'"]');if(!b)throw Error(item.id+' '+a+' '+box.innerText.slice(0,185));b.click()};
  let ex=0,links=0,projects=0;
  for(const id of ['base-28',...levels.map(g=>'resumen-'+g.id)]){
   openLesson(id);
   if(id!=='base-28'){
    if(!box.firstElementChild.matches('.tvRecall')||box.firstElementChild.open||$('focus').parentElement.nextElementSibling!==box)throw Error('Orden de repaso '+id);
    const cards=Array.from(box.querySelectorAll('summary .tvTakeaway'));
    if(cards.length!==item.group.rows.length-1)throw Error('Faltan ideas en '+id);
    cards[0].closest('details').parentElement.open=true;
    cards.forEach((c,i)=>{
     if(!c.offsetHeight||c.closest('details').open||!c.textContent.trim()||c.textContent!==item.group.rows[i].recap)
      throw Error('Resumen oculto o incorrecto '+id+' '+i);
    });
    if(id==='resumen-base'){
     const charts=box.querySelectorAll('.tvRecallArt');
     if(charts.length!==37||!cards[15].closest('summary').textContent.includes('Do♯ = Re♭'))throw Error('Gráficos de repaso');
     for(const svg of charts)for(const label of svg.querySelectorAll('text')){
      const {x,width}=label.getBBox();
      if(x<0||x+width>264)throw Error('Etiqueta fuera del gráfico '+label.textContent);
     }
    }
    box.querySelector('.tvRecall').open=false;
    links+=box.querySelectorAll('[data-tv^=returnLesson]').length
   }
   for(const bars of [4,8,16]){
    click('span'+bars);
    if(box.querySelector('.tvHead')?.dataset.length!=bars*4)throw Error(id+' duration');
    click('mixA');click('mixB')
   }
   click('tab1');
   if(id!=='base-28'){
    if(box.querySelector('[data-tv^=level]'))throw Error('Filtros en resumen');
    for(let j=0;j<3;j++){
     click('project'+j);
     if(box.querySelectorAll('.tvStudy>div').length!==4)throw Error('Capas '+id);
     for(let k=1;k<=4;k++){
      click('isolate'+k);
      if(box.querySelector('.tvHead').dataset.length!=32||box.querySelectorAll('.tvStudy>div').length!==1)throw Error('Solo '+id);
      const layer=box.querySelector('.tvStudy b').textContent,cues=[...box.querySelectorAll('.tvUse')];
      for(const cue of cues){
       const link=cue.querySelector('button'),card=$(link.getAttribute('aria-controls'));
       link.click();
       if(!card.open||!box.querySelector('.tvRecall').open||document.activeElement!==card.firstElementChild||!link.textContent.includes(item.group.rows[Number(card.id.slice(7))-1].title))throw Error('Destino de clase '+link.textContent);
       card.querySelector('.tvBack').click();
       if(document.activeElement!==link||box.querySelector('.tvRecall').open||!link.isConnected)throw Error('Retorno '+link.textContent)
      }
      if(!cues.length||cues.some(c=>!c.querySelector('small').textContent.startsWith(layer+' · Comp')))throw Error('Falta guía '+id+' '+j+' '+layer);
     }
     click('isolate0');click('hear');
     for(let k=0;!player&&k<700;k++)await new Promise(r=>setTimeout(r,10));
     if(player?.buffer.numberOfChannels!==2||!player.buffer.getChannelData(0).some(Boolean))throw Error('Proyecto '+id+' '+j+' '+$('simStatus').textContent);
     stop();projects++
    }
    click('tab4')
   }
   for(let j=0;j<7;j++){
    if(id==='base-28'){click('level'+(j<3?0:j<5?1:2));click('example'+j)}else click('excerpt'+j);
    if(!box.querySelector('.tvBlock')||/undefined|NaN/.test(box.innerText))throw Error(id+' '+j);click('hear');
    for(let k=0;!player&&k<150;k++)await new Promise(r=>setTimeout(r,10));
    if(!player?.buffer.getChannelData(0).some(Boolean))throw Error('Silencio '+id+' '+j);
    stop();ex++
   }
   click('tab2');for(let j=0;j<3;j++)click('answer'+j+'-'+j);
   if(!box.innerText.includes('100 %'))throw Error(id+' quiz')
  }
  openLesson('resumen-base');click('span16');click('mixB');
  click('tab1');click('tab0');
  if(box.querySelector('.tvHead')?.dataset.length!=64)throw Error('No se conservó la sección completa');
  return {ex,links,projects}
 });
 assert.deepEqual(stats,{ex:42,links:156,projects:15});
 await frame.locator('[data-tv=hear]').click();
 // The complete 16-bar study is now rendered by the native stereo instruments.
 await frame.waitForFunction(()=>player?.buffer.numberOfChannels===2&&player.buffer.getChannelData(0).some(Boolean),null,{timeout:15000});
 await frame.locator('[data-tv=place]').click();
 await p.waitForFunction(n=>VigilioDAW.getProject().clips.length===n+4,before.clips.length);
 const after=await p.evaluate(()=>VigilioDAW.getProject());
 assert.deepEqual(after.tracks.slice(-4).map(x=>x.kind),['drum','serum','serum','serum']);
 assert.ok(after.clips.slice(-4).every(x=>x.len===16&&x.notes.every(y=>y.s+y.d<=256)));
 await p.evaluate(()=>document.querySelector('#vdUndoBtn').click());
 assert.equal(await p.evaluate(()=>VigilioDAW.getProject().tracks.length),before.tracks.length);
 await frame.evaluate(()=>{openLesson('resumen-base');const hit=a=>$('visualCourse').querySelector('[data-tv="'+a+'"]').click();hit('tab1');hit('project2')});
 for(const count of [4,1]){
  if(await root.locator('#mini').innerText()==='+')await root.locator('#mini').click();
  if(count===1)await frame.locator('[data-tv=isolate2]').click();
  await frame.locator('[data-tv=place]').click();
  await p.waitForFunction(n=>VigilioDAW.getProject().clips.length===n,before.clips.length+count);
  const copy=await p.evaluate(()=>VigilioDAW.getProject());
  assert.ok(copy.clips.slice(-count).every(c=>c.len===8&&c.notes.length>0));
  if(count===1)assert.match(copy.tracks.at(-1).name,/Bass/);
  await p.evaluate(()=>document.querySelector('#vdUndoBtn').click());
  assert.equal(await p.evaluate(()=>VigilioDAW.getProject().tracks.length),before.tracks.length);
 }
 if(await root.locator('#mini').innerText()==='+')await root.locator('#mini').click();
 console.log('Theory',stats,'4 tracks, undo OK');
 const check=async (r,count)=>{
  await r.locator('.reviewLesson').first().waitFor({state:'attached'});
  assert.equal(await r.locator('.reviewLesson').count(),count);
  for(let i=0;i<count;i++){
   await r.locator('.reviewLesson').nth(i).evaluate(b=>b.click());
   await r.locator('textarea').first().waitFor({state:'attached'});
   const t=await r.locator('h3').first().textContent();assert.ok(t.includes('Resumen'),t);
   assert.ok(!/undefined|NaN|\[object Object\]/.test(await r.innerText()),t);
   assert.ok(await r.locator('details').count()>=2);
   const memories=r.locator('summary .memory');
   assert.equal(await memories.count(),await r.locator('.levelRecall > details').count());
   assert.ok(await memories.evaluateAll(nodes=>nodes.every(n=>n.textContent.trim().length>0)),t);
   assert.equal(await r.locator('.levelRecall').evaluate(d=>d.previousElementSibling.previousElementSibling.textContent),'Qué vas a aprender');
   await r.locator('.levelRecall > summary').click();
   await r.locator('details button').first().evaluate(b=>b.click())
  }
 };
 for(const id of ['routeWorkshops','two','arr','sound','production','mixing','mastering','remixing','identity','workflow']){
  await root.locator('#'+id).evaluate(b=>b.click());
  await check(root.locator('#reviews'),4);console.log(id)
 }
 for(const name of ['instruments','movement','remixing','science']){
  await p.evaluate(n=>vdOpenPractice(n),name);
  await check(p.locator('#vdPractice #labReviews'),3);
  await p.locator('#vdPractice #close').click();await p.locator('#vdPractice').waitFor({state:'detached'});console.log(name)
 }
 await root.locator('#mastery').evaluate(b=>b.click());
 const f=root.frameLocator('#masteryHost iframe');
 await f.locator('#mainReview button').waitFor({state:'attached'});
 const result=await p.frames().find(x=>x.url().includes('academy10/course')).evaluate(()=>{
  const run=(b,panel,n)=>{
   b.click();const shadow=$(panel).firstElementChild.shadowRoot;
   if(shadow?.querySelectorAll('.levelRecall > details').length!==n)throw Error(panel+' summary')
  };
  for(let i=0;i<4;i++){jump(i*50);run($('mainReview').firstChild,'course',50)}
  setView('routes');
  for(let i=0;i<ACADEMIES.length;i++)for(let j=0;j<4;j++){
   routeIndex=i;v4Level=j;renderRoutes();run($('routes').querySelector('.reviewLesson'),'v4LessonPanel',10)
  }
  return ACADEMIES.length
 });
 assert.equal(result,15);assert.deepEqual(errors,[]);console.log('Mastery and instrument routes OK')
 }finally{await new Promise(r=>setTimeout(r,250));await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
