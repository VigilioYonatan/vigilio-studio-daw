'use strict';
const assert=require('node:assert/strict');
const {chromium,errors,openStudio,settle}=require('./studio-test-page.cjs');

(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await openStudio(browser,1366,768,false);
  const height=s=>p.locator(s).evaluate(el=>el.clientHeight);
  const snapshot=()=>p.evaluate(()=>VigilioDAW.getProject().tracks.map(t=>({
   devices:t.devices,automation:t.automation,volume:t.vol,pan:t.pan,solo:t.solo,mute:t.mute
  })));
  const initial=await snapshot();
  const dock=await height('#vdBottomDock');
  assert.ok(await height('#vdTimelineScroll')>155);
  await p.click('#vdViewMixBtn');
  assert.ok(await height('#vdMixerWrap')>500);
  assert.ok(await height('#vdMeterPk_0')>=22);
  assert.ok(await p.locator('[data-mxrow] .vd-mx-header').evaluateAll(headers=>headers.every(header=>{
   const peak=header.querySelector('[data-mxpk]').getBoundingClientRect();
   const label=header.querySelector('small,[data-mxfold]').getBoundingClientRect();
   return peak.height>=24&&peak.bottom<=label.top+1&&label.bottom<=header.getBoundingClientRect().bottom+1;
  })));
  await p.selectOption('#vdMixFilter','solo');
  assert.equal(await p.locator('[data-mxrow]:visible').count(),0);
  assert.ok(await p.isVisible('.vd-strip.master'));
  await p.selectOption('#vdMixFilter','all');
  await p.click('#vdMixLevels');
  assert.ok(!await p.isVisible('.vd-mix-eq'));
  await p.click('#vdMixLevels');
  assert.ok(await p.isVisible('.vd-mix-eq'));
  assert.deepEqual(await snapshot(),initial);
  const checkEditor=async open=>{
   for(const selector of ['#vdDsToggleDock','#vdDeskEditor']){
    assert.equal(await p.getAttribute(selector,'aria-expanded'),String(open),selector);
   }
   assert.equal(await p.isVisible('#vdRollKeys'),open);
  };
  await checkEditor(false);
  await p.click('#vdDsToggleDock');
  await checkEditor(true);
  await p.click('#vdDsToggleDock');
  await checkEditor(false);
  await p.click('#vdTabDevRoll');
  assert.ok(await p.isVisible('#vdRollKeys'));
  await p.click('#vdViewSessBtn');
  assert.ok(await height('#vdSessionWrap')>500);
  const slot=p.locator('[data-scol="1"] [data-sclip] .vd-slot-name').first();
  await slot.dblclick();
  await checkEditor(true);
  await p.click('#vdDsToggleDock');
  await checkEditor(false);
  await p.click('#vdDeskEditor');
  assert.ok(await p.isVisible('#vdRollKeys'));
  await p.click('#vdViewArrBtn');
  assert.equal(await height('#vdBottomDock'),dock);
  const scale=async value=>{
   await p.evaluate(scale=>VigilioDAW.appearance.apply({...VigilioDAW.appearance.getSnapshot(),scale}),value);
   await settle(p);
  };
  await p.setViewportSize({width:1280,height:720});
  await scale(1.2);
  assert.ok(await height('#vdTimelineScroll')>=150);
  assert.ok(await height('#vdPrScroll')>=155);
  assert.ok(await p.locator('#vdTrackHeads .vd-th:visible').evaluateAll(rows=>rows.length>0&&rows.every(row=>{
   const controls=row.querySelector('.vd-th-ctrls');
   return controls.getBoundingClientRect().bottom<=row.getBoundingClientRect().bottom+1;
  })));
  await p.setViewportSize({width:1366,height:768});
  await scale(1);
  await p.click('#vdSideTabLib');
  await p.click('[data-libscope=dev]');
  await p.fill('#vdLibSearch','eight eq');
  await p.locator('#vdLibSearch').press('ArrowDown');
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.devbrow),'eq8');
  await p.keyboard.press('ArrowUp');
  assert.equal(await p.evaluate(()=>document.activeElement.id),'vdLibSearch');
  await p.keyboard.press('ArrowDown');
  await p.keyboard.press('Escape');
  assert.equal(await p.evaluate(()=>document.activeElement.id),'vdLibSearch');
  await p.click('#vdTabDockChain');
  await p.click('[data-devtype=eq8] .vd-fx-focus');
  const graph=p.locator('.vd-fx-large canvas.vd-eq-canvas');
  await settle(p);
  assert.equal(await p.locator('#vdChainHost .vd-devcard:visible').count(),1);
  assert.ok(await graph.evaluate(el=>el.clientWidth>500&&Math.abs(el.width-el.clientWidth*devicePixelRatio)<=1));
  await p.click('#vdTabDevSerum');
  assert.ok(await p.isVisible('#s3s_oscGrid'));
  await p.selectOption('#vdOscLens','B');
  assert.equal(await p.locator('#s3s_oscGrid>[data-osc-slot]:visible').count(),1);
  assert.ok(await p.isVisible('#s3s_oscGrid>[data-osc-slot=B]'));
  await p.selectOption('#vdOscLens','');
  assert.equal(await p.locator('#s3s_oscGrid>[data-osc-slot]:visible').count(),3);
  await p.click('#vdQuickView');
  await p.click('[data-mode=arrange]');
  assert.ok(await height('#vdTimelineScroll')>450);
  await p.evaluate(()=>VigilioDAW.setTrackAutomationPoints(1,'pan',[{bar:0,v:.1},{bar:1,v:.8}]));
  const edited=await snapshot();
  await p.click('#vdFindTrack');
  await p.fill('.vd-find-top input','2');
  await p.selectOption('.vd-find-top select','auto');
  await p.selectOption('.vd-find-line select','pan');
  await settle(p);
  assert.ok(await p.isVisible('[data-tautofield="1"]'));
  const lane=p.locator('.vd-th-auto-row:has([data-tautofield="1"])').first();
  const fits=()=>lane.evaluate(row=>{
   const bounds=row.getBoundingClientRect();
   return [...row.querySelectorAll('button,select')].every(el=>{
    const r=el.getBoundingClientRect();
    return r.width>=24&&r.height>=24&&r.left>=bounds.left-1&&r.right<=bounds.right+1&&
      r.top>=bounds.top+7&&r.bottom<=bounds.bottom+1;
   });
  });
  assert.ok(await fits());
  await p.setViewportSize({width:390,height:844});
  await settle(p);
  assert.ok(await fits());
  await p.setViewportSize({width:1366,height:768});
  await settle(p);
  assert.deepEqual(await snapshot(),edited);
  await p.click('#vdQuickView');
  await p.click('[data-mode=session]');
  assert.ok(await p.isVisible('#vdSessionWrap'));
  assert.equal(await p.evaluate(()=>getComputedStyle(document.querySelector('.master-col')).position),'sticky');
  await p.setViewportSize({width:390,height:844});
  await settle(p);
  assert.notEqual(await p.evaluate(()=>getComputedStyle(document.querySelector('.master-col')).position),'sticky');
  await p.click('#vdFindTrack');
  assert.ok(await p.locator('dialog.vd-find-panel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await p.fill('.vd-find-top input','Reese');
  await p.keyboard.press('Enter');
  assert.ok(!await p.isVisible('dialog.vd-find-panel'));
  assert.deepEqual(errors,[]);
  console.log('Studio workspace · navigation, lanes, FX, oscillators, library, Session and mixer OK');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
