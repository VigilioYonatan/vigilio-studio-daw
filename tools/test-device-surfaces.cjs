'use strict';
// Optional VD_COMPARE_INDEX points to a prior release for a sample-by-sample stereo comparison.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');

const processors=['comp','gluebus','gate','deesser','trans','transient','mb','multidyn'];
const inserts=['eq8','dyneq','resonance','sat','tape','bassharm','combfb','colour','tune','harmony','doubler','vocalalign','denoise','dereverb','vocalclean','vocoder','rider','util','trackfx','phasealign','shaper','amp'];
async function renderBus({rate,type}){
 const ctx=new OfflineAudioContext(2,rate/4,rate);
 const d=surface.makeDefaultDevice(type);
 if(type==='gluebus')
 Object.assign(d.params,{threshold:-34,attack:2,release:250,analog:50,drive:10,mix:82});
 const track={id:'trk',devices:[d],kind:'audio',automation:{}},project={tracks:[track]};
 const routed=type==='vocoder'||type==='vocalalign';
 if(routed){
  project.tracks.push({id:'guide',devices:[],kind:'audio',automation:{}});
  Object.assign(d.params,{audioKey:1,audioKeyId:'guide'});
 }
 if(type==='eq8')Object.assign(d.params.bands[2],{on:true,g:4,f:431});
 await surface.prepareProductionFx(ctx,project,true);
 const src=ctx.createBufferSource(),map=new Map();
 src.buffer=ctx.createBuffer(2,rate/4,rate);
 for(let c=0;c<2;c++){
  const x=src.buffer.getChannelData(c);
  for(let i=0;i<x.length;i++)x[i]=(i%173===0?.8:.31)*Math.sin((c+1)*i*2*Math.PI*431/rate);
 }
 src.start();
 surface.connectDeviceChain(ctx,track,src,ctx.destination,{project,devMap:map,offline:true,registerLive:false,sidechainInput:routed?()=>src:null});
 if(type==='colour'){
  const {filter,level}=map.get(d.id).bands[0];filter.frequency.value=431;level.gain.value=.7;
 }
 if(!map.has(d.id))throw Error('Missing insert '+type);
 const out=await ctx.startRendering();
 return [0,1].map(c=>{
  const data=out.getChannelData(c);
  if(!data.every(Number.isFinite)||!data.some(v=>Math.abs(v)>.001))throw Error('Invalid signal '+type);
  let binary='';
  const bytes=new Uint8Array(data.buffer,data.byteOffset,data.byteLength);
  for(let k=0;k<bytes.length;k+=8192)binary+=String.fromCharCode(...bytes.subarray(k,k+8192));
  return btoa(binary);
 });
}

(async()=>{
 const browser=await chromium.launch({args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(browser,1366,768,false);
  p.setDefaultTimeout(10000);
  let html;
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  async function load(file){
   html=fs.readFileSync(file,'utf8').replace('window.VigilioDAW={','window.surface={UI,get P(){return P},DEVICE_CATALOG,makeDefaultDevice,setDockMode,renderDeviceChain,AP_LOOKS,AP_SKINS,showReduction,apLook,prepareProductionFx,connectDeviceChain,startPlayback,stopPlayback,openFloatingPlugin,closeFloatingPlugin};window.VigilioDAW={');
   await p.reload();await p.waitForFunction(()=>window.surface&&window.__vdIdbRestored);
   await settle(p);await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  }
  const rates=[44100,48000,96000],prev=[],cases=processors.concat(inserts).flatMap(type=>rates.map(rate=>({type,rate})));
  if(process.env.VD_COMPARE_INDEX){
   await load(process.env.VD_COMPARE_INDEX);
   for(const cfg of cases)prev.push(await p.evaluate(renderBus,cfg));
  }
  await load(path.join(__dirname,'../index.html'));
  let peak=0,exact=0;
  for(const [i,cfg] of cases.entries()){
   const pcm=await p.evaluate(renderBus,cfg);
   if(!prev[i])continue;
   let max=0;
   for(let c=0;c<2;c++){
    const a=Buffer.from(pcm[c],'base64'),b=Buffer.from(prev[i][c],'base64');
    assert.equal(a.length,b.length);
    for(let k=0;k<a.length;k+=4)max=Math.max(max,Math.abs(a.readFloatLE(k)-b.readFloatLE(k)));
   }
   if(!max)exact++;else console.log(cfg,max);
   peak=Math.max(peak,max);
  }
  console.log('Stereo PCM',cases.length,prev.length?{exact,peak}:'finite, non-silent');
  // Parallel native nodes can sum in different orders. Less than -120 dBFS absolute error.
  assert(peak<1e-6,'Stereo PCM difference '+peak);
  await p.evaluate(()=>{
   const m=surface,t=m.P.tracks[0];m.UI.selTrack=0;t.instFolded=true;
   t.devices=[...m.DEVICE_CATALOG.map(x=>m.makeDefaultDevice(x.type)),m.makeDefaultDevice('rack')];
   m.setDockMode('chain');m.renderDeviceChain();
  });
  const project=()=>p.evaluate(()=>JSON.stringify(surface.P.tracks[0].devices));
  const baseline=await project();
  const cards=p.locator('#vdChainHost .vd-devcard[data-devtype]'),glue=p.locator('#vdChainHost [data-devtype=gluebus]');
  assert.equal(await cards.count(),await p.evaluate(()=>surface.DEVICE_CATALOG.length+1));
  assert.deepEqual(await cards.evaluateAll(nodes=>nodes.filter(n=>n.querySelector('[data-vd-learn]')?.dataset.vdLearn!==n.dataset.devtype).map(n=>n.dataset.devtype)),[]);
  for(const width of [1366,390,320]){
   await p.setViewportSize({width,height:width===1366?768:844});
   if(width===390)await p.evaluate(()=>VigilioDAW.appearance.apply({...surface.apLook(surface.AP_LOOKS.daylight),scale:1.2}));
   if(width===320)await p.evaluate(()=>VigilioDAW.appearance.reset());
   await settle(p);
   for(const view of ['compact','console','expert']){
    const bad=await cards.evaluateAll((cards,view)=>{
     for(const c of cards){
      const select=c.querySelector('.ds-view');
      select.value=view;select.dispatchEvent(new Event('change',{bubbles:true}));
     }
     return cards.filter(c=>c.dataset.dsView!==view||[c,c.querySelector('.vd-dev-body'),c.querySelector('.vd-dev-hdr')].some(e=>e.scrollWidth>e.clientWidth+2)).map(c=>c.dataset.devtype);
    },view);
    assert.deepEqual(bad,[],width+' '+view+' overflow '+bad.join(','));
    const misaligned=await cards.evaluateAll(cards=>{
     const errors=[];
     for(const card of cards)for(const dial of card.querySelectorAll('.vd-knob-dial')){
      const r=dial.getBoundingClientRect();
      if(!r.width)continue;
      const cap=dial.querySelector('.vd-knob-cap').getBoundingClientRect();
      const point=dial.querySelector('.vd-knob-pin');
      const center=new DOMPoint(point.x1.baseVal.value,point.y1.baseVal.value).matrixTransform(point.getScreenCTM());
      if(Math.abs(r.width-r.height)>.51||Math.hypot(r.x+r.width/2-center.x,r.y+r.height/2-center.y)>.51||
         Math.hypot(cap.x+cap.width/2-center.x,cap.y+cap.height/2-center.y)>.51)
       errors.push(card.dataset.devtype+' '+dial.parentElement.querySelector('.vd-knob-lbl').textContent);
     }
     return errors;
    });
    assert.deepEqual(misaligned,[],width+' '+view+' dial geometry');
    if(view==='compact')assert(await glue.locator('.vd-dev-body').evaluate(e=>e.scrollHeight<=e.clientHeight+1),'compact scroll '+width);
   }
  }
  assert.equal(await project(),baseline);
  await p.setViewportSize({width:1366,height:768});
  await p.evaluate(()=>{
   const m=surface,t=m.P.tracks[0];t.devices=t.devices.filter(d=>['gluebus','tape','rider','util'].includes(d.type));
   t.devices.find(d=>d.type==='gluebus').params.threshold=-40;m.renderDeviceChain();
  });
  const shapes=await p.evaluate(()=>{
   const gradients=new Set();
   for(const row of Object.values(surface.AP_LOOKS)){
    VigilioDAW.appearance.apply(surface.apLook(row));
    gradients.add(getComputedStyle(document.querySelector('[data-devtype=gluebus] .vd-gr-dial')).backgroundImage);
   }
   return gradients.size;
  });
  assert.equal(shapes,10);
  // A centred SVG can still look crooked when the CSS rim has a different origin.
  const defects=await p.evaluate(()=>{
   const api=VigilioDAW.appearance,issues=[];
   const luminance=rgb=>{
    const c=rgb.match(/[0-9.]+/g).slice(0,3).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
    return c[0]*.2126+c[1]*.7152+c[2]*.0722;
   };
   for(const light of [false,true])for(const knob of surface.AP_SKINS){
    api.reset();
    api.apply({...(light?surface.apLook(surface.AP_LOOKS.daylight):api.getSnapshot()),knob});
    const dial=document.querySelector('#vdChainHost [data-devtype=gluebus] .ds-face .vd-knob-dial');
    if(knob==='classic'){
     const origin=getComputedStyle(dial).backgroundImage.match(/circle[^,]* at ([^,]+)/);
     if(origin&&!['center','50% 50%'].includes(origin[1]))issues.push('rim '+origin[1]);
     continue;
    }
    const a=luminance(getComputedStyle(dial.querySelector('.vd-knob-pin')).stroke);
    const b=luminance(getComputedStyle(dial.querySelector('.vd-knob-cap')).fill);
    if((Math.max(a,b)+.05)/(Math.min(a,b)+.05)<3)issues.push('contrast '+knob+' '+light);
   }
   api.reset();
   const meter=document.querySelector('#vdChainHost [data-devtype=gluebus] .vd-gr-dial');
   const needle=meter.querySelector('.gr-hand'),bounds=meter.querySelector('svg').getBoundingClientRect();
   needle.style.transition='none';
   for(const db of [0,1,2,3,4,6,8,10,15,20,30]){
    surface.showReduction(meter,-db);
    const r=needle.getBoundingClientRect();
    if(!r.width||r.bottom>=bounds.bottom||r.top<=bounds.top)issues.push('needle clipped at '+db);
   }
   surface.showReduction(meter,null);needle.style.removeProperty('transition');
   return issues;
  });
  assert.deepEqual(defects,[]);
  await p.evaluate(()=>VigilioDAW.appearance.reset());
  await glue.locator('.ds-view').selectOption('expert');
  const locator=glue.locator('.ds-inspect select');
  await locator.focus();assert.equal(await locator.locator('option').count(),20);
  await locator.selectOption({label:'Color · Drive'});
  assert(await glue.locator('[data-devp$=":drive"]').evaluate(el=>el===document.activeElement));
  await glue.locator('.ds-segment').first().click();
  await glue.locator('.ds-meter-mode').click();
  assert(await glue.locator('.ds-digital').isVisible());
  await glue.locator('.ds-meter-mode').click();
  assert(!await glue.locator('.ds-digital').isVisible());
  await glue.locator('.ds-more').click();
  assert(await glue.locator('[data-devdel]').isVisible());
  await glue.locator('.ds-more').press('Escape');
  assert(!await glue.locator('[data-devdel]').isVisible());
  const tape=p.locator('#vdChainHost [data-devtype=tape] [data-devp$=":drive"]');
  const oldDrive=await tape.inputValue();await tape.press('ArrowRight');
  assert.notEqual(await tape.inputValue(),oldDrive);
  const slider=p.locator('#vdChainHost [data-devtype=rider] .ds-fader').first();
  const before=await slider.inputValue();await slider.press('ArrowRight');
  assert.notEqual(await slider.inputValue(),before);
  await p.evaluate(()=>{const t=surface.P.tracks[0];surface.openFloatingPlugin(0,t.devices.find(d=>d.type==='gluebus').id)});
  await settle(p);
  const f=p.locator('.vd-pwin').first();
  await f.locator('.ds-view').selectOption('expert');
  await p.evaluate(()=>surface.startPlayback(0));
  await p.waitForFunction(()=>[...document.querySelectorAll('.vd-pwin .ds-levels meter')].filter(e=>e.value>-60).length===2);
  assert(await f.locator('.ds-levels').isVisible());
  if(process.env.VD_CAPTURE)await f.screenshot({path:path.join(process.env.VD_CAPTURE,'Glue-Expert-v249.png')});
  await p.evaluate(()=>surface.stopPlayback(true));
  assert(await f.locator('.ds-levels meter').evaluateAll(es=>es.length===2&&es.every(e=>e.value===-60)));
  // Inspect the actual insert taps while playing and check the teardown on Stop.
  await p.setViewportSize({width:1366,height:850});
  async function install(type,bandsCount=1,legacy=false){
   await p.evaluate(({type,bandsCount,legacy})=>{
    const m=surface,t=m.P.tracks[0],d=m.makeDefaultDevice(type);
    if(legacy)d.params.adaptive=false;
    if(type==='transient'||type==='multidyn')d.params.bandsCount=bandsCount;
    t.devices=[d];m.renderDeviceChain();
   },{type,bandsCount,legacy});
   const card=cards.first();
   await card.locator('.ds-view').selectOption('console');
   return card;
  }
  for(const type of processors){
   const card=await install(type,type==='multidyn'?6:1);
   const cv=card.locator('[data-ds-scope]');
   await cv.scrollIntoViewIfNeeded();
   await p.evaluate(()=>surface.startPlayback(0));
   await p.waitForFunction(()=>document.querySelector('#vdChainHost [data-ds-scope]')?.dataset.live==='true');
   if(process.env.VD_CAPTURE)await card.locator('.ds-face, .ds-scope').first().screenshot({path:path.join(process.env.VD_CAPTURE,type+'-panel.png')});
   await p.evaluate(()=>surface.stopPlayback(true));
   assert.equal(await cv.getAttribute('data-live'),'false',type+' stale monitor');
  }
  for(const [type,key,pos] of [['comp','threshold',0],['trans','attack',0],['gate','threshold',0],['deesser','freq',6200],['mb','xLow',160],['multidyn','inner1',800],['transient','xHigh',3200]]){
   const card=await install(type,6);
   const curve=['comp','trans'].includes(type);
   const cv=card.locator(curve?'.vd-fx-cv':'[data-ds-scope]');
   await cv.scrollIntoViewIfNeeded();await settle(p);
   const val=()=>p.evaluate(k=>surface.P.tracks[0].devices[0].params[k],key);
   const old=await val(),r=await cv.boundingBox();
   const x=r.x+(pos?Math.log10(pos/20)/3:.2)*r.width,y=r.y+(curve?30:pos?9:8-old/90*(r.height-25));
   await p.mouse.move(x,y);await p.mouse.down();
   await p.mouse.move(x+(pos||type==='comp'?14:0),y+(pos?0:-11),{steps:3});await p.mouse.up();
   assert.notEqual(await val(),old,type+' drag '+key);
   if(type==='multidyn'||type==='transient'){
    await card.locator('.ds-view').selectOption('expert');
    await cv.scrollIntoViewIfNeeded();await settle(p);
    await cv.click({position:{x:(await cv.boundingBox()).width-8,y:20}});
    assert(await card.locator('.ds-history canvas').isVisible());
    assert.equal(await card.locator('[data-dyn-band]:not([hidden])').getAttribute('data-dyn-band'),'5');
   }
  }
  for(const type of ['gate','deesser']){
   const card=await install(type,1,true);
   assert.equal(await card.locator('.ds-face .vd-fx-cv').count(),1);
   assert.equal(await card.locator('[data-ds-scope]').count(),0);
  }
  console.log('Eight monitors, draggable thresholds, frequency controls, six-band selection and classic modes OK');
  for(const type of ['dyneq','resonance','sat','tape','bassharm','combfb','colour']){
   const card=await install(type);
   const cv=card.locator('[data-si-plot]');
   await cv.scrollIntoViewIfNeeded();await settle(p);
   const params=()=>p.evaluate(()=>surface.P.tracks[0].devices[0].params);
   const key={dyneq:'b1freq',resonance:'lowHz',bassharm:'frequency',combfb:'frequency'}[type];
   if(key){
    const old=await params(),r=await cv.boundingBox();
    const x=r.x+r.width*Math.log10(old[key]/20)/3;
    const y=r.y+(type==='dyneq'?15+(r.height-33)*(12-old.b1range)/30:18);
    await p.mouse.move(x,y);await p.mouse.down();
    await p.mouse.move(x+20,y-10,{steps:4});await p.mouse.up();
    assert.notEqual((await params())[key],old[key],type+' frequency drag');
    if(type==='dyneq')assert.notEqual((await params()).b1range,old.b1range);
   }
   await p.evaluate(()=>surface.startPlayback(0));
   const live=()=>p.waitForFunction(()=>document.querySelector('#vdChainHost [data-si-plot]')?.dataset.live==='true');
   await live();
   if(type==='combfb'||type==='tape'){
    const tabs=card.locator('.si-switch button');
    await tabs.last().click();
    assert.equal(await tabs.last().getAttribute('aria-pressed'),'true');
    assert.equal(await cv.getAttribute('data-live'),'false');
    assert.match(await card.locator('.si-spectrum .ds-read').textContent(),/kHz/);
    await tabs.first().click();await live();
   }
   await p.evaluate(()=>surface.stopPlayback(true));
   assert.equal(await cv.getAttribute('data-live'),'false',type+' stale signal');
  }
  {
   const card=await install('dyneq');
   await card.locator('.ds-view').selectOption('expert');
   const search=card.locator('.ds-inspect select');
   await search.focus();await search.selectOption({label:'B3 · SC Hz'});
   assert(await card.locator('[data-devp$=":b2keyHz"]').evaluate(e=>e===document.activeElement&&e.closest('details').open&&!!e.getClientRects().length));
  }
  for(const type of ['denoise','dereverb']){
   const card=await install(type);
   await card.locator('[data-vocal-display]').scrollIntoViewIfNeeded();
   await p.evaluate(()=>surface.startPlayback(0));
   await p.waitForFunction(()=>{
    const cv=document.querySelector('#vdChainHost [data-vocal-display]');
    return cv?.maskDisplay&&cv.vocalFrame?.length>=36&&cv.vocalFrame.slice(4,36).every(Number.isFinite);
   });
   await p.evaluate(()=>surface.stopPlayback(true));
  }
  console.log('Spectrum controls, measured/model switching and vocal gain masks OK');
  for(const type of ['amp','util']){
   const card=await install(type);
   const cv=card.locator(type==='amp'?'.sx-level canvas':'[data-sx=util]');
   await cv.scrollIntoViewIfNeeded();
   await p.evaluate(()=>surface.startPlayback(0));
   await p.waitForFunction(()=>document.querySelector('#vdChainHost :is(.sx-level canvas,[data-sx=util])[data-live=true]'));
   await p.evaluate(()=>surface.stopPlayback(true));
   assert.equal(await cv.getAttribute('data-live'),'false',type+' stale monitor');
  }
  for(const [type,key,y] of [['trackfx','dlTime',.2],['trackfx','dlRatio',.7],['phasealign','freq',.5]]){
   const card=await install(type),cv=card.locator('[data-sx]');
   await cv.scrollIntoViewIfNeeded();await settle(p);
   const val=()=>p.evaluate(k=>surface.P.tracks[0].devices[0].params[k],key);
   const old=await val(),r=await cv.boundingBox();
   await p.mouse.move(r.x+r.width*.2,r.y+r.height*y);await p.mouse.down();
   await p.mouse.move(r.x+r.width*.36,r.y+r.height*y,{steps:3});await p.mouse.up();
   assert.notEqual(await val(),old,type+' drag '+key);
  }
  {
   const card=await install('midifx'),keys=card.locator('.vd-scale-leds button');
   const orig=await project();
   assert.equal(await keys.count(),12);
   await keys.last().click();
   assert.equal(await keys.last().getAttribute('aria-pressed'),'true');
   assert.equal(await project(),orig,'MIDI preview changed project');
  }
  console.log('Utility and amp taps, delay and phase editing, MIDI preview OK');
  // Exercise the native panels after re-mounting, including the narrow
  // orchestral layout where the old selector used to hide the active bank.
  await load(path.join(__dirname,'../index.html'));
  await p.setViewportSize({width:390,height:844});
  for(const type of ['rack','msrack']){
   await p.evaluate(type=>{
    const m=surface,t=m.P.tracks[0],d=m.makeDefaultDevice(type);
    t.devices=[d];d.params.selectorOn=true;
    Object.assign(d.params.chains[0],{zoneLo:0,zoneHi:63,zoneFade:10});
    m.renderDeviceChain();m.openFloatingPlugin(0,d.id);
   },type);
   await settle(p);
   const win=p.locator('.vd-pwin').last(),paths=win.locator('.sx-path');
   assert.equal(await paths.count(),2);
   assert.equal(await win.locator('[data-rackaddch]:visible').count(),type==='rack'?1:0);
   await win.locator('[data-rackparam$=":selector"]').evaluate(e=>{
    e.value=68;e.dispatchEvent(new Event('input',{bubbles:true}));
   });
   assert.deepEqual(await paths.locator('output').allTextContents(),['50%','100%']);
   await paths.last().click();
   assert(await win.locator('[data-rackname]').last().evaluate(e=>e===document.activeElement));
   await win.evaluate(e=>surface.closeFloatingPlugin(e.dataset.pwinkey));
  }
  const banks={vbrass:[5,6,5,5,21],vwoodwinds:[5,6,5,5,21],vguitarpro:[5,5,5,15],vguitar:[5,4,4,13],vorchestra:[5,5,5,6,21]};
  const strips={vwinds:11,vstrings:8,vkeys:6,vbass:11,vperc:7};
  for(const type of ['serum','drum','vsampler','vpiano',...Object.keys(banks),...Object.keys(strips)]){
   await p.evaluate(type=>{
    const m=surface,a=VigilioDAW;
    if(!['serum','drum'].includes(type)){
     a.loadTemplate('empty_master');a.addVInstTrack(type,null,{starter:true});
    }else m.UI.selTrack=m.P.tracks.findIndex(t=>t.kind===type);
    const i=m.UI.selTrack;
    m.openFloatingPlugin(i,'inst_'+m.P.tracks[i].id);
   },type);
   await settle(p);
   const win=p.locator('.vd-pwin').last(),root=win.locator('[data-stage="'+type+'"]');
   assert(await root.isVisible(),type+' missing panel');
   assert(await win.locator('.vd-pwin-body').evaluate(e=>e.scrollWidth<=e.clientWidth+2),type+' overflow');
   if(type==='vsampler'){
    assert(await root.locator('.sx-native').isVisible());
    await root.locator('.sx-bank-head button').click();
    assert(!await root.locator('.sx-native').count());
   }
   if(type==='vpiano')assert(await root.locator('.vp-controls.sx-main').isVisible());
   if(strips[type]){
    assert.equal(await root.locator('.sx-part .vd-knob:visible').count(),strips[type],type+' bank');
    assert.equal(await root.locator(':scope > .vd-vi-knobs').count(),0,type+' unassigned');
   }
   if(banks[type]){
    const visible=root.locator('.sx-bank .vd-knob:visible'),nav=root.locator('.sx-pages button');
    assert.equal(await root.locator('.br-tools:visible').count(),0);
    for(const [i,count] of banks[type].entries()){
     await nav.nth(i).click();assert.equal(await visible.count(),count,type+' page '+i);
    }
    await nav.first().click();
    if(type==='vguitarpro'){
     await root.locator('[data-gpt="1"]').click();
     await root.locator('[data-gpt="0"]').click();
     assert.equal(await visible.count(),5);
    }
    await win.locator('.ds-view').selectOption('expert');
    assert.equal(await visible.count(),banks[type].at(-1),type+' expert');
   }
   await win.evaluate(e=>surface.closeFloatingPlugin(e.dataset.pwinkey));
  }
  console.log('Two FX racks, fourteen native panels, mobile layout, page switching and expert visibility OK');
  assert.deepEqual(errors,[]);console.log('Device views, themes, controls and live meters OK');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
