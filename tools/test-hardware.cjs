'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {openStudio,chromium,errors,settle}=require('./studio-test-page.cjs');
const types=['gluebus','comp','gate','deesser','trans','transient','sat','tape','amp','rider'];
const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
 'window.hw={UI,get P(){return P},makeDefaultDevice,setDockMode,renderDeviceChain,openFloatingPlugin,closeFloatingPlugin,apLook,AP_LOOKS,studioSurface,prepareProductionFx,startPlayback,stopPlayback};window.VigilioDAW={');
(async()=>{
 const browser=await chromium.launch({args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
 try{
  for(const width of [1366,320,390]){
   const p=await openStudio(browser,width,width===1366?862:844,width!==1366);
   await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
   await p.reload();await p.waitForFunction(()=>window.hw&&window.__vdIdbRestored);
   await p.waitForTimeout(470);
   await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(x=>x.close()));
   const before=await p.evaluate(types=>{
    const t=hw.P.tracks[0];hw.UI.selTrack=0;t.instFolded=true;t.devices=types.map(k=>hw.makeDefaultDevice(k));
    hw.setDockMode('chain');hw.renderDeviceChain();return JSON.stringify(t.devices);
   },types);
   const chain=p.locator('#vdChainHost');
   assert.equal(await chain.locator('[data-chassis]').count(),types.length);
   const check=await p.evaluate(()=>{
    const api=VigilioDAW.appearance,issues=[];
    for(const finish of ['hybrid','modern','hardware','minimal']){
     for(const [name,theme] of Object.entries(hw.AP_LOOKS)){
      api.apply({...hw.apLook(theme),finish});
      if(document.body.dataset.finish!==finish)issues.push(finish+' persistence');
      for(const panel of document.querySelectorAll('#vdChainHost [data-chassis]')){
       if(!panel.clientWidth||panel.scrollWidth>panel.clientWidth+2)issues.push([finish,name,panel.dataset.chassis,panel.clientWidth,panel.scrollWidth]);
      }
     }
    }
    api.reset();return issues.slice(0,8);
   });
   assert.deepEqual(check,[],String(width)+' '+JSON.stringify(check));
   assert.equal(await p.evaluate(()=>JSON.stringify(hw.P.tracks[0].devices)),before);
   await p.evaluate(()=>hw.openFloatingPlugin(0,hw.P.tracks[0].devices[0].id));
   const win=p.locator('.vd-pwin').first();
   await win.locator('.ds-view').selectOption('console');await settle(p);
   const meter=win.locator('.vd-gr-dial');
   const select=async i=>{
    const button=win.locator('.hw-key').nth(i);
    if(width!==1366){assert((await button.boundingBox()).height>=44);await button.tap()}else await button.click();
    assert.equal(await button.getAttribute('aria-pressed'),'true');
   };
   if(width===1366){
    // Execute the actual monitored worklet on a known sine, never the speakers.
    for(const sr of [44100,48000,96000]){
     const values=await p.evaluate(async sr=>{
      const ctx=new OfflineAudioContext(2,sr,sr),d=hw.P.tracks[0].devices[0];
      await hw.prepareProductionFx(ctx,{tracks:[{devices:[d]}]},true);
      const compressor=new AudioWorkletNode(ctx,'vigilio-gluebus',{outputChannelCount:[2],channelCount:2,channelCountMode:'explicit',processorOptions:{meter:true,bandCount:1}});
      const frames=[];
      compressor.port.onmessage=e=>frames.push(e.data);
      compressor.parameters.get('mix').value=0;
      const osc=ctx.createOscillator(),gain=ctx.createGain();
      osc.frequency.value=1000;gain.gain.value=10**(-18/20);
      osc.connect(gain).connect(compressor).connect(ctx.destination);osc.start();
      await ctx.startRendering();await new Promise(done=>setTimeout(done,60));
      if(frames.length<15)throw Error('Insufficient telemetry '+frames.length);
      const v=frames.at(-1);
      hw.studioSurface.levels(document.querySelector('.vd-pwin .ds-levels'),v);
      return [...v].slice(1).map(x=>20*Math.log10(x));
     },sr);
     assert.equal(values.length,3);
     assert(values.every(x=>Math.abs(x+18)<.05),JSON.stringify(values));
     console.log('dBFS',sr,values);
    }
   }else await win.evaluate(w=>hw.studioSurface.levels(w.querySelector('.ds-levels'),new Float32Array([-3,.12589,.12589,.12589])));
   for(const i of [1,2,3,0]){
    await select(i);
    const v=await meter.getAttribute('aria-valuetext');
    if(i)assert.match(v,i===3?/-?0\.0 VU/:/-18\.0 dBFS/);
   }
   await select(3);
   await win.locator('.ds-meter-mode').click();
   assert.match(await win.locator('.ds-digital span').innerText(),/0\.0 VU/);
   await win.evaluate(w=>hw.studioSurface.levels(w.querySelector('.ds-levels'),null));
   assert.match(await meter.getAttribute('aria-valuetext'),/— VU/);
   await win.evaluate(w=>hw.closeFloatingPlugin(w.dataset.pwinkey));
   if(width===1366){
    await p.evaluate(async()=>{
     const t=hw.P.tracks[0];
     t.devices=t.devices.filter(d=>['tape','rider'].includes(d.type));
     hw.P.loopOn=true;hw.P.loopStart=0;hw.P.loopEnd=4;
     hw.renderDeviceChain();hw.openFloatingPlugin(0,t.devices.find(d=>d.type==='tape').id);
     await hw.startPlayback(0);
    });
    await p.waitForSelector('.vd-pwin .hw-reels.running');
    const disc=p.locator('.vd-pwin .hw-reels i').first();
    assert.equal(await disc.evaluate(el=>getComputedStyle(el).animationName),'hw-wind');
    await p.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await disc.evaluate(el=>getComputedStyle(el).animationName),'none');
    await p.evaluate(()=>hw.stopPlayback(true));
    await p.waitForSelector('.vd-pwin .hw-reels.running',{state:'detached'});
    await p.locator('.vd-pwin').first().evaluate(w=>hw.closeFloatingPlugin(w.dataset.pwinkey));
   }
   await p.evaluate(()=>document.querySelector('#s3uMasterLab').click());
   const lab=p.locator('#vMasterLab');
   await lab.getByRole('button',{name:'Limitador',exact:true}).click();
   const range=lab.locator('.hw-trims input[type=range]').first();
   await range.press('ArrowLeft');assert.equal(await range.inputValue(),await lab.getByLabel('Techo dBTP',{exact:true}).inputValue());
   await lab.getByLabel('Perfil').selectOption('lowLatency');
   assert(await lab.locator('.hw-trims input[type=range]').nth(2).isDisabled());
   assert(await lab.locator('.hw-trims input[type=number]').nth(2).isDisabled());
   if(process.env.VD_SHOTS)await lab.screenshot({path:process.env.VD_SHOTS+'/lab'+width+'.png'});
   console.log(width,'geometry, themes, modes, meter and limiter OK');
   await p.close();
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
