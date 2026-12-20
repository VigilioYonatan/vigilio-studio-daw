const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');

(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await openStudio(browser,1440,900,false);
  const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
   'window.keysTest={triggerVInstNote,keysOrganWave,_getCtxBag};window.VigilioDAW={');
  await page.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  await page.reload();
  await page.waitForFunction(()=>window.__vdIdbRestored&&window.keysTest);
  await page.waitForTimeout(450);
  await page.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  const audio=await page.evaluate(async()=>{
   const sr=48000;
   async function render(model,params={}){
    const ctx=new OfflineAudioContext(1,sr*.55,sr);
    keysTest.triggerVInstNote(ctx,{id:'keys',kind:'vinst',pluginId:'vkeys',pluginParams:{model,musette:0,...params}},69,96,0,.42,ctx.destination,{offline:true});
    const a=(await ctx.startRendering()).getChannelData(0);
    if(!a.every(Number.isFinite))throw Error(model);
    return a;
   }
   const peak=a=>a.reduce((v,x)=>Math.max(v,Math.abs(x)),0);
   function magnitude(a,hz){
    let re=0,im=0;
    // 200 ms after the percussion and key click. Integer cycles at every stop.
    for(let i=sr*.15;i<sr*.35;i++){
     const phase=i*2*Math.PI*hz/sr;
     re+=a[i]*Math.cos(phase);im+=a[i]*Math.sin(phase);
    }
    return Math.hypot(re,im)*10/sr;
   }
   const stops=[220,440,660,880,1760],levels=[];
   for(let i=0;i<5;i++){
    const single=n=>render('organ',{keysHarmonics:true,drawbars:stops.map((_,j)=>j===i?n:0)});
    const full=await single(8),half=await single(4);
    levels.push({hz:stops[i],full:magnitude(full,stops[i]),half:magnitude(half,stops[i]),leak:Math.max(...stops.filter((_,j)=>j!==i).map(f=>magnitude(full,f)))});
   }
   const legacy=await render('organ',{drawbars:[0,0,0,0,0]}),classic=await render('organ',{keysHarmonics:false});
   const muted=await render('organ',{keysHarmonics:true,drawbars:[0,0,0,0,0]});
   const models={};
   for(const m of Object.keys(VigilioInstrumentArt.keysModels))models[m]=peak(await render(m));
   const lead=await render('lead'),bent=await render('lead',{bendIn:9});
   const ctx=new OfflineAudioContext(1,128,sr);
   for(let i=0;i<72;i++)keysTest.keysOrganWave(ctx,[i%9,Math.floor(i/9),4,3,1]);
   return {levels,models,legacy:legacy.every((x,i)=>Math.abs(x-classic[i])<1e-5),muted:peak(muted),bend:lead.some((x,i)=>i<960&&Math.abs(x-bent[i])>.01),cache:keysTest._getCtxBag(ctx).keysWaves.size};
  });
  console.log(audio);
  assert.ok(audio.legacy&&audio.bend&&audio.muted===0&&audio.cache===48);
  assert.equal(Object.keys(audio.models).length,6);
  for(const level of Object.values(audio.models))assert.ok(level>.01&&level<1,level);
  for(const r of audio.levels)assert.ok(r.full>r.half&&r.half>.01&&r.leak<r.full*.001,JSON.stringify(r));

  await page.evaluate(()=>{VigilioDAW.loadTemplate('empty_master');VigilioDAW.addVInstTrack('vkeys',null,{starter:true})});
  await settle(page);
  await page.locator('.vd-viewinst-btn[data-devfloat^=inst_]').first().click();
  await settle(page);
  const ui=page.locator('[data-help=vinst_vkeys][data-vi-track]').first();
  const choose=async model=>{
   await ui.locator('[data-vimod='+model+']').click();
   await settle(page);
  };
  for(const m of Object.keys(audio.models)){
   await choose(m);
   assert.equal(await ui.locator('.kc-stage').getAttribute('data-kc'),m);
   assert.equal(await ui.locator('[data-vip=musette]').count(),Number(['organ','accordion'].includes(m)));
   assert.equal(await ui.locator('[data-vip=chorus]').count(),Number(['lead','strings','brass'].includes(m)));
   assert.equal(await ui.locator('[data-vip=bendIn]').count(),Number(m==='lead'));
   assert.equal(await ui.locator('.kc-stage').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  }
  await choose('lead');
  await page.evaluate(async()=>{
   const d=VigilioDAW;
   d.getProject().clips[0].notes=[{p:69,v:100,s:0,d:15}];
   await d.startPlayback(0);
  });
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('.kc-stage[data-kc=lead]')).some(stage=>
   stage.querySelector('.kc-plot small').textContent.includes('Osciloscopio')&&
   stage._scope?.data.some(v=>Math.abs(v)>.001)&&stage.querySelector('[data-knotes]').textContent==='A4'));
  await page.evaluate(()=>VigilioDAW.stopPlayback());
  await settle(page);
  assert.match(await ui.locator('.kc-plot small').textContent(),/Bend/);
  await ui.locator('[data-va-browse]').click();
  assert.equal(await ui.locator('[data-va-model]').count(),6);
  await ui.locator('[data-va-model=accordion]').click();
  await settle(page);
  await ui.locator('[data-vkreg=brillante]').click();
  await settle(page);
  assert.equal(await ui.locator('[data-vip=musette]').inputValue(),'38');
  await ui.locator('[data-vksus]').click();
  await page.waitForFunction(()=>document.querySelector('.kc-stage.playing [data-knotes]')?.textContent.startsWith('Dm'));
  assert.equal(await ui.locator('.kc-art .hit').count(),3);
  await page.waitForFunction(()=>!document.querySelector('.kc-stage.playing'));
  await choose('organ');
  const params=()=>page.evaluate(()=>VigilioDAW.getProject().tracks.find(t=>t.pluginId==='vkeys').pluginParams);
  const before=await params();
  await ui.locator('[data-vkdraw="0"]').press('ArrowDown');
  await ui.locator('[data-vkdraw="4"]').press('ArrowUp');
  const changed=await params();
  assert.deepEqual(changed.drawbars,[7,7,6,4,6]);
  assert.equal(changed.cutoff,before.cutoff);
  assert.equal(changed.musette,before.musette);
  await ui.locator('[data-vitog=keysHarmonics]').click();
  await settle(page);
  assert.equal(await ui.locator('[data-vkdraw]').count(),0);
  await ui.locator('[data-vitog=keysHarmonics]').click();
  await settle(page);
  assert.equal(await ui.locator('[data-vkdraw]').count(),5);
  await page.evaluate(async()=>{
   const d=VigilioDAW,pack=await d.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   if(!pack.ok)throw Error(pack.error);
   const loaded=await d.loadProjectPackage(new File([pack.blob],'keys.vdawpack'),{quiet:true});
   if(!loaded.ok)throw Error(loaded.error);
  });
  const saved=await params();
  assert.deepEqual(saved.drawbars,changed.drawbars);
  assert.equal(saved.keysHarmonics,true);
  assert.deepEqual(errors,[]);
  console.log('V-Cumbia Keys · audio, gallery, MIDI, controls and package OK');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
