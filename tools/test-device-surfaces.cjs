'use strict';
// Optional VD_COMPARE_INDEX points to a prior release for an exact stereo render comparison.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');

const processors=['comp','gluebus','gate','deesser','trans','transient','mb','multidyn'];
async function renderBus({rate,type}){
 const ctx=new OfflineAudioContext(2,rate/4,rate);
 const d=surface.makeDefaultDevice(type);
 if(type==='gluebus')
 Object.assign(d.params,{threshold:-34,attack:2,release:250,analog:50,drive:10,mix:82});
 const track={id:'trk',devices:[d],kind:'audio',automation:{}},project={tracks:[track]};
 await surface.prepareProductionFx(ctx,project,true);
 const src=ctx.createBufferSource(),map=new Map();
 src.buffer=ctx.createBuffer(2,rate/4,rate);
 for(let c=0;c<2;c++){
  const x=src.buffer.getChannelData(c);
  for(let i=0;i<x.length;i++)x[i]=(i%173===0?.8:.31)*Math.sin((c+1)*i*2*Math.PI*431/rate);
 }
 src.start();
 surface.connectDeviceChain(ctx,track,src,ctx.destination,{project,devMap:map,offline:true,registerLive:false});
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
   html=fs.readFileSync(file,'utf8').replace('window.VigilioDAW={','window.surface={UI,get P(){return P},DEVICE_CATALOG,makeDefaultDevice,setDockMode,renderDeviceChain,AP_LOOKS,apLook,prepareProductionFx,connectDeviceChain,startPlayback,stopPlayback,openFloatingPlugin};window.VigilioDAW={');
   await p.reload();await p.waitForFunction(()=>window.surface&&window.__vdIdbRestored);
   await settle(p);await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  }
  const rates=[44100,48000,96000],prev=[],cases=processors.flatMap(type=>rates.map(rate=>({type,rate})));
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
  assert.equal(await cards.count(),32);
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
    if(view==='compact')assert(await glue.locator('.vd-dev-body').evaluate(e=>e.scrollHeight<=e.clientHeight+1),'compact scroll '+width);
   }
  }
  assert.equal(await project(),baseline);
  await p.setViewportSize({width:1366,height:768});
  await p.evaluate(()=>{
   const m=surface,t=m.P.tracks[0];t.devices=t.devices.filter(d=>['gluebus','tape','util'].includes(d.type));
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
  const slider=p.locator('#vdChainHost [data-devtype=tape] .ds-fader').first();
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
  assert.deepEqual(errors,[]);console.log('Device views, themes, controls and live meters OK');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
