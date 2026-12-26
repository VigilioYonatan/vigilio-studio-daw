const fs=require('node:fs'),assert=require('node:assert/strict');
const {openStudio,chromium,errors,settle}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch({args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(browser,1740,940,false);
  const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={','window.meters={UI,get project(){return P},makeDefaultDevice,renderDeviceChain,setDockMode,startPlayback,stopPlayback};window.VigilioDAW={');
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  await p.reload();await p.waitForFunction(()=>window.meters&&window.__vdIdbRestored);await settle(p);
  await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  await p.addStyleTag({content:'#vdChainHost{position:fixed!important;inset:10px!important;z-index:10000!important;width:calc(100vw - 20px)!important;height:900px!important;max-height:none!important;background:#090c14!important}#vdChainHost>:not([data-devtype]){display:none!important}#vdChainHost>.vd-devcard{height:auto!important;max-height:none!important;align-self:flex-start!important}#vdChainHost>.vd-devcard>.vd-dev-body{max-height:none!important;flex:none!important;height:auto!important}'});
  p.setDefaultTimeout(15000);
  p.on("pageerror",e=>console.error(String(e)));
  const card=type=>p.locator('#vdChainHost .vd-devcard[data-devtype="'+type+'"]').first();
  for(const group of [['comp','gluebus'],['tune','harmony','doubler'],['vocalalign','denoise','dereverb','vocalclean'],['vocoder','rider','resonance','eq8']]){
   await p.evaluate(async group=>{
    const m=meters,P=m.project; P.loopOn=true;P.loopStart=0;P.loopEnd=4;
    for(const item of P.tracks)item.devices=[];
    const ti=group.includes('comp')?0:1;
    const tr=P.tracks[ti];m.UI.selTrack=ti;tr.instFolded=true;
    tr.devices=group.map(type=>{
     const d=m.makeDefaultDevice(type);
     if(type==='comp')Object.assign(d.params,{threshold:-32,release:550});
     if(type==='gluebus')Object.assign(d.params,{threshold:-40,release:400});
     if(type==='vocalalign'||type==='vocoder')Object.assign(d.params,{audioKey:0,audioKeyId:P.tracks[0].id});
     return d;
    });
    m.setDockMode('chain');m.renderDeviceChain();await m.startPlayback(0);
   },group);
   await card(group[0]).scrollIntoViewIfNeeded();
   if(group[0]==='comp'){
    await p.waitForFunction(()=>Array.from(document.querySelectorAll('#vdChainHost .vd-gr-dial')).filter(el=>+el.getAttribute('aria-valuenow')>.1).length===2);
    console.log('measured GR',await p.locator('#vdChainHost .vd-gr-dial').evaluateAll(els=>els.map(el=>el.dataset.gr)));
   }
   await p.waitForTimeout(850);
   console.log('readouts',await p.locator('#vdChainHost .v-read').allTextContents());
   for(const type of group){
    const el=card(type);
    if(await el.locator('[data-vocal-display]').count()){
     const value=await el.locator('[data-vocal-display]').evaluate(c=>{
      if(c.dataset.vocalDisplay==='harmony'||c.dataset.vocalDisplay==='vocoder'){
       // A theme can change every pixel. Check actual worklet data and painted contrast.
       const frame=c.vocalFrame;
       if(!frame||frame.length<(c.dataset.vocalDisplay==='vocoder'?49:7))return 0;
       const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
       const pixels=new Uint32Array(data.buffer);
       return pixels.some(pixel=>pixel!==pixels[0])?1:0;
      }
      return c.vocalState?.n;
     });
     assert(value>0,type+' meter '+value);
    }
    const title=el.locator('.vd-dev-title').first();
    assert(await title.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.clientWidth>65),type+' title');
    if(process.env.VD_CAPTURE){
     await el.evaluate(e=>e.scrollIntoView({inline:'center',block:'nearest',behavior:'instant'}));
     await p.screenshot({clip:await el.boundingBox(),path:process.env.VD_CAPTURE+'/devices/'+type+'.png',timeout:15000});
    }
   }
   await p.evaluate(()=>meters.stopPlayback(true));await settle(p);
   if(group[0]==='comp')assert(await p.locator('#vdChainHost .vd-gr-dial').evaluateAll(els=>els.every(el=>+el.getAttribute('aria-valuenow')===0)));
   console.log(group.join(', '),'OK');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
