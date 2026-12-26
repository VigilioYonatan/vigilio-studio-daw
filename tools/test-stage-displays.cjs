'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {openStudio,chromium,errors,settle}=require('./studio-test-page.cjs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
 'window.lab={UI,get P(){return P},makeDefaultDevice,setDockMode,renderDeviceChain,openFloatingPlugin,closeFloatingPlugin,apLook,AP_LOOKS};window.VigilioDAW={');
const fx=['eq8','dyneq','resonance','bassharm','colour','combfb','mb','multidyn','trackfx'];
const instruments=['vpiano','vguitarpro','vguitar','vstrings','vorchestra','vkeys','vbass','vbrass','vwoodwinds','vwinds','vperc','vsampler'];
(async()=>{
 const browser=await chromium.launch({args:['--mute-audio']});
 try{
  for(const width of [1366,320]){
   const p=await openStudio(browser,width,870,width===320);
   await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
   await p.reload();await p.waitForFunction(()=>window.lab&&window.__vdIdbRestored);
   await p.waitForTimeout(470);
   await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(x=>x.close()));
   for(const type of [...fx,...instruments]){
    await p.evaluate(type=>{
     const a=VigilioDAW;
     if(type.startsWith('v')){
      a.loadTemplate('empty_master');a.addVInstTrack(type,null,{starter:true});
      const i=lab.UI.selTrack;lab.openFloatingPlugin(i,'inst_'+lab.P.tracks[i].id);
     }else{
      const t=lab.P.tracks[0];lab.UI.selTrack=0;t.instFolded=true;t.devices=[lab.makeDefaultDevice(type)];
      lab.setDockMode('chain');lab.renderDeviceChain();lab.openFloatingPlugin(0,t.devices[0].id);
     }
    },type);
    const win=p.locator('.vd-pwin').last();
    await win.locator('.ds-view').selectOption('console');await settle(p);
    const info=type+' @ '+width;
    const issues=await win.evaluate(el=>{
     const bad=[];
     for(const finish of ['hardware','hybrid','minimal','modern']){
      VigilioDAW.appearance.apply({...lab.apLook(finish==='hardware'?lab.AP_LOOKS.daylight:lab.AP_LOOKS[Object.keys(lab.AP_LOOKS)[0]]),finish});
      for(const knob of el.querySelectorAll('.vd-knob[data-size] .vd-knob-dial')){
       const r=knob.getBoundingClientRect(),svg=knob.querySelector('svg')?.getBoundingClientRect();
       if(!r.width||!svg?.width)continue;
       const dx=Math.abs((r.left+r.right-svg.left-svg.right)/2),dy=Math.abs((r.top+r.bottom-svg.top-svg.bottom)/2);
       if(dx>1||dy>1)bad.push([finish,'dial center',dx,dy]);
      }
      for(const e of el.querySelectorAll('.hw-notes,.hw-room,.hw-plot,.hw-octave i,.si-eq-head,.vd-pwin-body')){
       if(e.clientWidth&&e.scrollWidth>e.clientWidth+2)bad.push([finish,e.className,e.clientWidth,e.scrollWidth]);
      }
     }
     VigilioDAW.appearance.reset();
     return bad;
    });
    assert.deepEqual(issues,[],info+' '+JSON.stringify(issues));
    if(type==='trackfx'){
     const room=win.locator('.hw-room');
     assert.match(await room.innerText(),/0 ms/);
     const svg=room.locator('svg');await svg.scrollIntoViewIfNeeded();
     const {x,y,width:w}=await svg.boundingBox();
     await p.mouse.move(x+.55*w,y+20);await p.mouse.down();
     await p.mouse.move(x+.60*w,y+20,{steps:3});await p.mouse.up();await settle(p);
     const ms=await p.evaluate(()=>lab.P.tracks[0].devices[0].params.revPre);
     assert(Math.abs(ms-70)<5,info+' pre-delay '+ms);
     assert((await room.innerText()).includes(ms+' ms'),info+' display '+await room.innerText());
     await win.locator('[data-devps$=":room"]').selectOption('hall');await settle(p);
     assert.match(await win.locator('.hw-room').innerText(),/3\.25 s/);
    }else if(!type.startsWith('v')||type==='vsampler'){
     const cv=win.locator('.hw-plot canvas');
     assert.equal(await cv.count(),1,info);
     await cv.scrollIntoViewIfNeeded();
     const {x,y,width:w,height:h}=await cv.boundingBox();
     await p.mouse.move(x+w*Math.log10(440/20)/3,y+h/2);
     const probe=win.locator('.hw-probe');
     assert(await probe.isVisible(),info);
     assert.match(await probe.innerText(),/Hz · A4 /,info);
     await p.mouse.move(0,0);assert(!await probe.isVisible(),info);
     if(type==='eq8')assert.equal(await win.locator('[data-eqsel]').evaluateAll(els=>new Set(els.map(e=>getComputedStyle(e).borderBottomColor)).size),8);
    }
    if(type.startsWith('v')){
     const rail=win.locator('.hw-notes');
     assert(await rail.isVisible(),info);
     if(type==='vpiano'){
      const sustain=win.locator('button[data-vp-cc="64"]');
      const toggle=async()=>width===320?sustain.tap():sustain.click();
      await toggle();assert.equal(await sustain.getAttribute('aria-pressed'),'true');
      await toggle();assert.equal(await sustain.getAttribute('aria-pressed'),'false');
     }
     const play=(midi,on)=>p.evaluate(([midi,on])=>vdNotifyInstVisual(lab.P.tracks[lab.UI.selTrack].id,midi,on),[midi,on]);
     await play(69,true);await settle(p);
     assert.match(await rail.innerText(),/A4 · 440\.0 Hz/,info);
     await play(72,true);await play(81,true);await settle(p);
     assert.equal(await rail.locator('.lit').count(),2,info);
     assert.match(await rail.innerText(),/3 not/,info);
     await play(69,false);await play(72,false);await settle(p);
     assert.match(await rail.innerText(),/880\.0 Hz/,info);
     await play(81,false);await settle(p);
     assert.equal(await rail.locator('.lit').count(),0,info);
    }
    await win.evaluate(el=>lab.closeFloatingPlugin(el.dataset.pwinkey));
   }
   console.log(width,'frequency coordinates, delay edit, MIDI states and four finishes OK');
   await p.close();
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
