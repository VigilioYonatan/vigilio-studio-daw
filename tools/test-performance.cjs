const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');

(async()=>{
 const browser=await chromium.launch();
 const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
  'window.perfTest={playbackState,commitRecordedMidiBuffer,_vdActiveLive,triggerVInstNote};window.VigilioDAW={');
 try{
  for(const pid of ['vguitarpro','vbass','vguitar','vstrings','vpiano','vbrass','vwoodwinds','vorchestra','vperc','vkeys','drum']){
   if(process.env.VD_ONLY&&!process.env.VD_ONLY.split(',').includes(pid))continue;
   const p=await openStudio(browser,1440,900,false);
   await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
   await p.reload();
   await p.waitForFunction(()=>window.__vdIdbRestored&&window.perfTest);
   await p.waitForTimeout(450);
   await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
   await p.evaluate(pid=>{
    const d=VigilioDAW;
    d.loadTemplate('empty_master');
    if(pid==='drum')d.addTrack('drum');
    else d.addVInstTrack(pid,pid==='vguitarpro'?'Electro Acoustic':null,{starter:true});
    window.played=[];
    const old=window.vdLiveNoteOn;
    window.vdLiveNoteOn=(k,m,o,prepared)=>{
     if(!prepared)played.push([m,o?.vel,o?.art,o?.guitarString]);
     return old(k,m,o,prepared);
    };
   },pid);
   await settle(p);
   if(pid==='drum'){
    await p.evaluate(()=>VigilioDAW.selectTrack(VigilioDAW.getProject().tracks.length-1));
    await p.locator('#vdTabDevDrum').click();
   }else await p.locator('.vd-viewinst-btn[data-devfloat^=inst_]').first().click();
   await settle(p);
   const ui=pid==='drum'?p.locator('#vdDrumPadsWrap'):p.locator('[data-help=vinst_'+pid+'][data-vi-track]').first();
   const notes=()=>p.evaluate(()=>played.splice(0));
   const box=async selector=>{
    const b=ui.locator(selector).first();
    await b.scrollIntoViewIfNeeded();
    return b.boundingBox();
   };
   const sweep=async(a,b)=>{
    await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...b,{steps:6});await p.mouse.up();
   };
   const arm=()=>p.evaluate(()=>Object.assign(perfTest.playbackState,{recording:true,recStartBar:8,posBar:8,recMidiBuf:[],recMidiTrackIdx:0,recPianoPedals:[]})&&true);
   const finish=()=>p.evaluate(()=>{
    perfTest.playbackState.recording=false;
    return perfTest.commitRecordedMidiBuffer();
   });
   if(pid==='vguitarpro'){
    await ui.locator('[data-gpt="2"]').click();await settle(p);
    await p.mouse.move(1,1);
    if(process.env.VD_PERF_SHOT)await ui.screenshot({path:process.env.VD_PERF_SHOT});
    const a=await box('[data-string="1"][data-gpn="64"]'),d=await box('[data-string="6"][data-gpn="40"]');
    await arm();
    await sweep([a.x+8,a.y+8],[d.x+8,d.y+8]);
    const pick=await notes();
    assert.deepEqual(pick.map(x=>x[0]),[64,60,57,52,45]);
    const clip=await finish();
    assert.equal(clip.notes[0].art,'up');
    assert.deepEqual(clip.notes.map(x=>x.string),[1,2,3,4,5]);
    assert.deepEqual(clip.notes.map(x=>x.channel),[0,1,2,3,4]);
    assert.equal(clip.notes.at(-1).art,'up');
    await ui.locator('.gp-grid').focus();
    await p.keyboard.press('ArrowUp');
    await p.waitForTimeout(225);
    assert.deepEqual((await notes()).map(x=>x[0]),[64,60,57,52,45]);
    await p.keyboard.press('m');
    assert.equal(await ui.locator('[data-palm]').getAttribute('aria-pressed'),'true');
    await p.keyboard.press('m');
    await ui.locator('[data-gpmode]').selectOption('edit');await settle(p);
    await ui.locator('[data-string="1"][data-gpn="64"]').click();await settle(p);
    await ui.locator('[data-sweep=down]').click();await p.waitForTimeout(240);
    assert.deepEqual((await notes()).map(x=>x[0]),[45,52,57,60]);
    await ui.locator('[data-gp=append]').click();await settle(p);
    await ui.locator('[data-gpr=root]').selectOption('0');await settle(p);
    await ui.locator('[data-gp=append]').click();await settle(p);
    await ui.locator('[data-gpmode]').selectOption('solo');await settle(p);
    await arm();
    const g=await box('[data-string="2"][data-gpn="60"]');
    await p.mouse.move(g.x+5,g.y+6);await p.mouse.down();
    await p.evaluate(()=>perfTest.playbackState.posBar+=.05);
    await p.mouse.move(g.x+5,g.y-28);await p.evaluate(()=>perfTest.playbackState.posBar+=.05);
    await p.mouse.up();
    const bend=await finish();
    assert.ok(bend.midiExpression.some(e=>e.status===225&&e.data[1]>64));
    assert.equal(bend.midiExpression.at(-1).data[1],64);
    const again=await p.evaluate(async id=>{
     const d=VigilioDAW,pack=await d.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
     if(!pack.ok)throw Error(pack.error);
     await d.loadProjectPackage(new File([pack.blob],'Stroke.vdawpack'),{quiet:true});
     const proj=d.getProject(),c=proj.clips.find(c=>c.id===id);
     return [c.notes[0].string,c.notes[1].art,c.midiExpression.length,proj.tracks[0].pluginParams.pattern.sequence.length];
    },clip.id);
    assert.deepEqual(again,[1,'up',bend.midiExpression.length,2]);
   }else if(['vguitar','vbass','vstrings'].includes(pid)){
    if(pid==='vbass'){
     await ui.locator('[data-vitog=fiveString]').click();await settle(p);
     await ui.locator('[data-visel=technique]').selectOption('slap');await settle(p);
    }
    const z=await box('[data-strum-zone]'),x=z.x+z.width/2;
    await p.mouse.move(x,z.y+z.height-2);await p.mouse.down();
    await p.mouse.move(x,z.y+2);
    const expected=pid==='vbass'?[23,28,33,38,43]:pid==='vguitar'?[45,52,57,60,64]:[69,72,64,69,76];
    assert.deepEqual((await notes()).map(x=>x[0]),expected);
    await p.mouse.move(x,z.y+z.height-2);await p.mouse.up();
    assert.deepEqual((await notes()).map(x=>x[0]),expected.slice(0,-1).reverse());
    if(pid==='vbass'){
     const start=await box('[data-fcell="4:0"]'),end=await box('[data-fcell="4:4"]');
     await sweep([start.x+6,start.y+10],[end.x+6,end.y+10]);
     const slide=await notes();
     assert.equal(slide[0][0],23);
     assert.equal(slide.at(-1)[0],27);
     assert.equal(slide.at(-1)[2],'slide');
     const levels=await p.evaluate(async()=>{
      const list=[];
      for(const technique of ['normal','slap','pop','fretless','palmMute','slide']){
       const ctx=new OfflineAudioContext(1,24000,48000);
       perfTest.triggerVInstNote(ctx,{id:'b',pluginId:'vbass',pluginParams:{technique}},35,105,0,.32,ctx.destination,{offline:true});
       const a=(await ctx.startRendering()).getChannelData(0);
       list.push([Math.max(...a.map(Math.abs)),Math.sqrt(a.reduce((sum,v)=>sum+v*v,0)/a.length)]);
      }
      return list;
     });
     console.log('Bass peak / RMS',levels);
     assert.ok(levels.every(([peak,rms])=>rms>.001&&peak<1));
     assert.equal(new Set(levels.map(x=>x[1])).size,6);
    }
   }else if(pid==='vpiano'){
    const a=await box('[data-skbnote="60"]'),b=await box('[data-skbnote="67"]');
    await sweep([a.x+5,a.y+a.height-15],[b.x+5,b.y+b.height-3]);
    const n=await notes();
    assert.deepEqual(n.map(x=>x[0]),[60,62,64,65,67]);assert.ok(n.at(-1)[1]>n[0][1]);
   }else if(pid==='drum'){
    await ui.locator('[data-vi-repeat]').selectOption('flam');
    await ui.locator('[data-pad]').first().click();
    await p.waitForTimeout(120);
    const pair=await notes();
    assert.equal(pair.length,2);
    assert.equal(pair[0][0],pair[1][0]);
    assert.ok(pair[0][1]<pair[1][1]);
   }else if(pid==='vperc'){
    await ui.locator('[data-vi-repeat]').selectOption('16');
    const b=await box('[data-vpzone][data-viaud]');
    await p.mouse.move(b.x+b.width/2,b.y+b.height/2);await p.mouse.down();
    await p.waitForTimeout(450);await p.mouse.up();
    assert.ok((await notes()).length>=2);
    await p.waitForTimeout(280);assert.deepEqual(await notes(),[]);
   }else if(pid==='vkeys'){
    const result=await p.evaluate(async()=>{
     const ctx=new OfflineAudioContext(2,48000,48000);
     const meta=perfTest.triggerVInstNote(ctx,{id:'k',pluginId:'vkeys',pluginParams:{model:'organ',musette:0,rotary:'fast',keysHarmonics:true}},62,100,0,.92,ctx.destination,{held:true});
     const paused=ctx.suspend(.34);
     const done=ctx.startRendering();
     await paused;
     meta.adjustDrawbars([0,0,0,0,0]);
     await ctx.resume();
     const buf=await done,a=buf.getChannelData(0),b=buf.getChannelData(1);
     const peak=xs=>xs.reduce((v,x)=>Math.max(v,Math.abs(x)),0);
     return [peak(a.slice(0,15000)),peak(a.slice(21500,40000)),peak(a.map((v,i)=>v-b[i]))];
    });
    console.log('Organ peak / muted / stereo difference',result);
    assert.ok(result[0]>.01&&result[1]<.0001&&result[2]>.001);
    await ui.locator('[data-vimod=organ]').click();await settle(p);
    await ui.locator('[data-visel=rotary]').selectOption('slow');await settle(p);
    const k=await box('[data-skbnote="60"]');
    await p.mouse.move(k.x+8,k.y+k.height-7);await p.mouse.down();
    await p.waitForFunction(()=>[...perfTest._vdActiveLive.values()].some(v=>v.metas?.[0]?.adjustDrawbars),null,{timeout:3000});
    await ui.locator('[data-vkdraw]').first().evaluate(el=>{
     el.value=4;el.dispatchEvent(new Event('input',{bubbles:true}));
    });
    await p.mouse.up();
   }else{
    await ui.locator('.vi-touch summary').click();
    const xy=await box('[data-ex-xy]');
    await arm();
    await sweep([xy.x+30,xy.y+48],[xy.x+200,xy.y+5]);
    const c=await finish();
    assert.ok(c.playMidiExpression);
    assert.ok([2,74].every(cc=>c.midiExpression.some(e=>e.status===176&&e.data[0]===cc)));
   }
   await p.waitForTimeout(760);
   assert.deepEqual(await p.evaluate(()=>[...perfTest._vdActiveLive.keys()]),[]);
   assert.deepEqual(errors,[]);
   console.log('PASS '+pid);
   await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
