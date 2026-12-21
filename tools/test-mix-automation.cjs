// Isolated UI and engine checks. No test interface is included in production.
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(browser,1440,900,false);
  p.on('pageerror',e=>console.error(e.stack));
  const body=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
   'window.q={UI,PREFS,drawAll,planClipAutomation,editAutoTime,checkAutoTime,computeAllTrackAudibility,playbackState,generateShape,moveAutoRegion,automationMenu,syncLinkedAuto,valueAtSortedAuto,advanceLatch,recordTouchAuto,resetAutoWrites,revealMixTrack,startPlayback,stopPlayback};window.VigilioDAW={');
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body}));
  await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.q);
  await p.waitForTimeout(450);
  await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  const solo=i=>p.locator('[data-ts="'+i+'"]'),selected=()=>p.evaluate(()=>VigilioDAW.getProject().tracks.flatMap((t,i)=>t.solo?[i]:[]));
  const menu=txt=>p.locator('#vdCtxMenu button').filter({hasText:txt}).first();
  await p.evaluate(()=>{q.PREFS.soloMode='multi';q.drawAll()});
  assert.equal(await p.locator('#vdMenuToggleBtn').count(),0);
  assert.equal(await p.locator('.vd-studio-brand').evaluate(el=>getComputedStyle(el).borderTopWidth),'0px');
  await p.evaluate(()=>{const s=document.getElementById('vdMenuModeSel');s.value='compact';s.dispatchEvent(new Event('change'))});
  await p.mouse.move(100,2);await p.waitForTimeout(240);
  assert(await p.locator('body.menu-compact.menu-reveal').count());
  await p.mouse.move(300,300);await p.waitForTimeout(450);
  await p.keyboard.press('F10');
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.topmenu),'archivo');
  await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowDown');
  assert(await p.locator('#vdMenuPopup button:focus').count());
  await p.keyboard.press('Escape');
  await p.click('#vdTopOverflowBtn');await p.click('#vdAccessMenu');
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.topmenu),'archivo');
  await p.keyboard.press('Escape');
  console.log('Header hover, keyboard and overflow access OK');
  await solo(0).click();await solo(1).click();
  assert.deepEqual(await selected(),[0,1]);
  await p.click('[data-tm="2"]');await p.click('#vdClearSolos');
  assert.deepEqual(await selected(),[]);
  assert(await p.evaluate(()=>VigilioDAW.getProject().tracks[2].mute));
  await p.click('[data-tm="2"]');
  await solo(0).click({button:'right'});await menu('Restaurar Solo').click();
  assert.deepEqual(await selected(),[0,1]);
  await solo(2).click({modifiers:['Control']});assert.deepEqual(await selected(),[2]);
  await solo(1).hover();await p.keyboard.down('Alt');await p.mouse.down();
  assert.deepEqual(await p.evaluate(()=>q.computeAllTrackAudibility().map(a=>a.dryAudible).slice(0,3)),[false,true,false]);
  await p.keyboard.up('Alt');await p.mouse.up();
  assert.deepEqual(await selected(),[2]);
  await p.keyboard.press('Alt+Shift+s');
  assert.deepEqual(await selected(),[]);
  await p.click('[data-rename="0"]');
  await p.click('[data-rename="2"]',{modifiers:['Shift']});
  await solo(1).click();assert.deepEqual(await selected(),[0,1,2]);
  await p.click('[data-tm="1"]');
  assert(await p.evaluate(()=>VigilioDAW.getProject().tracks.slice(0,3).every(t=>t.mute)));
  await p.click('[data-tm="1"]');
  await p.click('#vdClearSolos');
  await p.click('[data-rename="1"]');
  await solo(0).click({button:'right'});await menu('Solo Safe').click();await solo(1).click();
  assert.deepEqual(await p.evaluate(()=>q.computeAllTrackAudibility().map(a=>a.dryAudible).slice(0,3)),[true,true,false]);
  await p.click('#vdClearSolos');
  console.log('Multi, exclusive, hold, restore, selection, safe and mute isolation OK');
  await p.click('#vdViewUtilBtn');await settle(p);
  assert.equal(await p.locator('#s3uPanel .s3u-card').first().locator('.vd-knob').count(),8);
  for(const [name,key] of [['GainDb','gainDb'],['Width','width'],['BassFreq','bassHz'],['SatDrive','satDrive'],['LimiterRelease','limRelease'],['LimiterLook','limLook'],['LimiterAuto','limAuto'],['LimiterGuard','limGuard']]){
   const dial=p.locator('#s3u'+name),before=Number(await dial.inputValue());
   await dial.focus();await p.keyboard.press('ArrowUp');
   assert.equal(await p.evaluate(k=>VigilioDAW.getProject().master[k],key),before+Number(await dial.getAttribute('step')),name);
   await p.keyboard.press('Home');
   assert.equal(await p.evaluate(k=>VigilioDAW.getProject().master[k],key),before,name);
  }
  await p.click('#vdViewMixBtn');
  await p.locator('[data-mxp="1"]').locator('xpath=ancestor::div[contains(@class,"vd-knob")][1]').click({button:'right'});
  await menu('Insertar forma').click();
  await p.locator('.vd-auto-shapes select').first().selectOption('sine');
  await p.locator('.vd-auto-shapes .pri').click();await settle(p);
  assert(await p.evaluate(()=>VigilioDAW.getProject().tracks[1].automation.pan.length>=25));
  await p.locator('[data-lane-size="pan"]').first().press('ArrowDown');await settle(p);
  assert.equal(await p.evaluate(()=>VigilioDAW.getProject().tracks[1].laneHeights.pan),76);
  assert(await p.evaluate(()=>{
   const t=VigilioDAW.getProject().tracks[1],r=t.autoRegions[0],k='pan';
   const initial=t.automation.pan.map(p=>[p.bar,p.v]);
   if(!q.moveAutoRegion(t,r,1,2,'link'))return false;
   t.automation.pan[0].v=.42;q.syncLinkedAuto(t,r);
   if(t.automation.pan.find(p=>p.bar===1)?.v!==.42)return false;
   if(q.moveAutoRegion(t,r,1,2,'move',false))return false;
   const menu=()=>q.automationMenu(t,k,0);
   menu().find(x=>x.label==='Silenciar bloque').run();
   menu().find(x=>x.label==='Activar bloque').run();
   if(t.automation.pan[0].v!==.42)return false;
   for(const type of ['rise','fall','smooth','sine','triangle','square','saw','reverse','stairs','adsr','duck','random']){
    const pts=q.generateShape(type,4,.2,.8,.25);
    if(!pts.every((p,i)=>p.v>=.1999&&p.v<=.8001&&(!i||p.bar>pts[i-1].bar))||new Set(pts.map(p=>p.v)).size===1)return false;
   }
   return initial.length>0&&q.valueAtSortedAuto([{bar:0,v:.1,shape:'step'},{bar:1,v:.5}],.8,0)===.1;
  }));
  console.log('Master, context menu, shapes, lane resizing, linked edits, mute and collision OK');
  assert(await p.evaluate(()=>{
   const t=VigilioDAW.getProject().tracks[1],clip={track:1,start:0,len:1};
   q.UI.followAuto=true;
   try{
    const plan=(c,x)=>q.planClipAutomation([{c,targetTr:1,targetStart:x}],true);
    if(plan(clip,1)||plan({...clip,len:.5},4))return false;
    plan(clip,4)();
    if(!t.autoRegions.some(b=>b.start===4&&!b.link))return false;
    q.editAutoTime('insert',4,5,1);
    if(!t.autoRegions.some(b=>b.start===5))return false;
    q.editAutoTime('delete',4,5,1);
    return t.autoRegions.some(b=>b.start===4)&&t.automation.pan.some(pt=>pt.bar===4&&pt.v===.42);
   }finally{q.UI.followAuto=false;}
  }));
  await p.click('#vdAutoTouchBtn',{button:'right'});await menu('Latch').click();
  assert(await p.evaluate(()=>{
   const t=VigilioDAW.getProject().tracks[1],pb=q.playbackState;
   pb.playing=true;pb.posBar=2.1;
   try{q.recordTouchAuto(t,'sendA',.85);for(let i=1;i<=30;i++)q.advanceLatch(2.1+i/100);
    const pts=t.automation.sendA.filter(p=>p.bar>=2.1&&p.bar<=2.401);
    return pts.length===2&&pts.every(p=>p.v===.85);
   }finally{pb.playing=false;pb.posBar=0;q.resetAutoWrites();}
  }));
  await p.click('#vdAutoTouchBtn');await menu('Read ·').click();await settle(p);
  assert(await p.evaluate(()=>!q.UI.autoLatch&&!q.UI.autoTouch));
  assert(await p.evaluate(async()=>{
   const a=VigilioDAW,t=a.getProject().tracks[1];
   const pkg=await a.exportProjectPackage({quiet:true,forceBlobDownload:true,autoDownload:false,useSavePicker:false,incompletePolicy:'abort'});
   const {project}=await a.inspectProjectPackage(new File([pkg.blob],'automation.vdawpack'));
   const saved=project.tracks.find(tr=>tr.id===t.id);
   return saved.laneHeights.pan===76&&saved.autoRegions.length===t.autoRegions.length&&saved.automation.pan.length===t.automation.pan.length&&project.tracks[0].soloSafe;
  }));
  console.log('Automation and Solo Safe survived package inspection');
  await p.evaluate(()=>{q.revealMixTrack(0);q.startPlayback(0)});
  await p.waitForFunction(()=>[...document.querySelectorAll('.vd-level-line')].some(el=>parseFloat(el.style.transform.slice(7))>0));
  await p.evaluate(()=>q.stopPlayback());
  assert(await p.evaluate(()=>[...document.querySelectorAll('.vd-level-line')].every(el=>el.style.transform==='scaleY(0)')));
  console.log('Latch with sparse points and live track signal OK');
  const peaks=await p.evaluate(async()=>{
   const a=VigilioDAW;
   a.addTrack('drum');
   const proj=a.getProject(),i=proj.tracks.length-1,t=proj.tracks[i];
   Object.assign(proj,{loopStart:0,loopEnd:1,tsNum:4,tsDen:4,bpm:120,tempoMap:[]});
   proj.clips=[{id:'auto-probe',track:i,start:0,len:1,kind:'midi',name:'Test',notes:[0,8].map(s=>({s,p:36,v:110,d:1}))}];
   Object.assign(t,{devices:[],sendA:0,sendB:0,automation:{vol:q.generateShape('square',1,0,1,0)}});
   q.UI.autoOff=true;
   const {chans}=await a.renderMasterAudioBuffer(24,48000,{mode:'premaster',range:'loop',includeReturns:false});
   const out=[0,0];
   for(const ch of chans)for(let n=0;n<96000;n++){
    const k=n<48000?0:1;
    out[k]=Math.max(out[k],Math.abs(ch[n]));
   }
   return out;
  });
  assert(peaks[0]>.001&&peaks[1]<.0001,JSON.stringify(peaks));
  console.log('Offline automation at 48 kHz with live reading disabled',peaks);
  const mobile=await openStudio(browser,390,844,true);
  await mobile.evaluate(()=>{const s=document.getElementById('vdMenuModeSel');s.value='compact';s.dispatchEvent(new Event('change'))});
  await mobile.tap('#vdTopOverflowBtn');await mobile.tap('#vdAccessMenu');
  assert(await mobile.locator('body.menu-reveal #vdMenuBar').count());
  await mobile.tap('[data-topmenu="archivo"]');
  assert(await mobile.locator('#vdMenuPopup').isVisible());
  console.log('Touch menu access OK');
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
