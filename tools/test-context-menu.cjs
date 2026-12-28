const assert=require('node:assert/strict');
const {chromium,openStudio,settle,errors}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await openStudio(browser,1464,956,false);
  const src=require('fs').readFileSync(require.resolve('../index.html'),'utf8')
   .replace('window.VigilioDAW={','window.check={UI,getVisiblePitches,openClipInDetailView};window.VigilioDAW={');
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:src}));
  await p.reload();
  await p.waitForFunction(()=>window.__vdIdbRestored&&window.check);
  await p.waitForTimeout(480);
  await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  await p.evaluate(()=>{
   const a=VigilioDAW,q=a.getProject(),i=q.tracks.findIndex(t=>t.kind==='serum');
   const c={id:'sample',start:0,track:i>=0?i:1,len:1,name:'Test',kind:'midi',
    notes:[{s:0,d:3,p:60,v:108},{s:4,d:3,p:62,v:95},{s:8,d:3,p:64,v:90}]};
   q.bars=96;q.zoom=76;q.clips=[c];a.selectTrack(c.track);check.openClipInDetailView(c);
  });
  await settle(p);
  const menu=p.locator('#vdCtxMenu'),item=label=>menu.locator('button').filter({hasText:label}).first();
  const right=async selector=>{
   await p.locator(selector).first().click({button:'right'});
   await menu.waitFor({state:'visible'});
   assert.ok(await menu.evaluate(m=>m.contains(document.activeElement)));
  };
  const close=async()=>{
   await p.keyboard.press('Escape');
   await menu.waitFor({state:'hidden'});
  };
  const notes=()=>p.evaluate(()=>VigilioDAW.getProject().clips[0].notes);
  const pos=await p.evaluate(()=>{
   const r=document.getElementById('vdRollCanvas').getBoundingClientRect(),{UI,getVisiblePitches}=check;
   return [r.x+(UI.prStepW||22),r.y+(getVisiblePitches().indexOf(60)+.5)*(UI.prRowH||14)];
  });
  const note=()=>p.mouse.click(...pos,{button:'right'});
  const before=await notes();
  await note();
  assert.deepEqual(await notes(),before);
  await item('Silenciar / Activar notas').click();
  assert.deepEqual((await notes()).map(n=>!!n.muted),[true,false,false]);
  await note();await item('Legato hasta').click();
  assert.deepEqual((await notes()).map(n=>n.d),[4,3,3]);
  await p.evaluate(()=>check.UI.selNotes=new Set([0,1]));
  await note();await item('Subir una octava').click();
  assert.deepEqual((await notes()).map(n=>n.p),[72,74,64]);
  await note();assert.equal(await item('Borrar notas').count(),0);await close();
  const scroll=()=>p.locator('#vdTimelineScroll').evaluate(el=>el.scrollLeft);
  const start=await scroll();
  await right('#vdMiniMapCanvas');await close();assert.equal(await scroll(),start);
  for(const [id,label] of Object.entries({vdSessionName:'Renombrar',vdPlayBtn:'Reproducir',vdBpm:'Tempo',vdSnap:'1/4',vdMixOverview:'Solo',vdRecBtn:'Configurar entrada'})){
   await right('#'+id);assert.ok(await item(label).count(),id);
   await p.keyboard.press('End');
   assert.ok(await menu.evaluate(m=>document.activeElement===[...m.querySelectorAll('[role=menuitem]:not(:disabled)')].at(-1)));
   await close();
  }
  await right('#vdSnap');await item(/^1\/8$/).click();
  assert.equal(await p.locator('#vdSnap').evaluate(el=>el.selectedOptions[0].textContent.trim()),'1/8');
  await p.locator('#vdAcademy').click();
  await right('#vdLearn header strong');assert.ok(await item('Minimizar Academy').count());await close();
  await p.locator('#vdLearn iframe[data-current]').waitFor({state:'attached'});
  const frame=p.frames().find(f=>f.name()==='vdTheoryInline');
  await settle(p);await frame.locator('#title').click({button:'right'});
  await item('Clase siguiente').waitFor({state:'visible'});
  await close();
  await p.locator('#vdLearn header #close').click();
  await p.locator('#vdViewMixBtn').click();await settle(p);
  await right('[data-mxv]');await item('Copiar valor').click();
  await right('[data-mxv]');assert.ok(await item('Pegar valor').isEnabled());await close();
  const mobile=await openStudio(browser,390,740,true);
  await mobile.evaluate(()=>document.body.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:389,clientY:739})));
  const box=await mobile.locator('#vdCtxMenu').boundingBox();
  assert.ok(box&&box.x>=0&&box.y>=0&&box.x+box.width<=390&&box.y+box.height<=740);
  assert.deepEqual(errors,[]);
  console.log('Context menus OK · notes, overview, transport, focus, grid, Academy, mixer and viewport');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
