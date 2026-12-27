const path=require('node:path'),fs=require('node:fs'),{chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
(async()=>{const b=await chromium.launch({args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
try{
const p=await openStudio(b,1440,900,false);
const html=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8').replace('window.VigilioDAW={','window.qa={get P(){return P},UI,makeDefaultDevice,stripStages,stripChain,stripPreset,prepareProductionFx,connectDeviceChain,DEVICE_AUTOMATION,getDeviceLatencyMs,undo,redo,renderDeviceChain,setDockMode,openFloatingPlugin,startPlayback,stopPlayback,_liveDevNodes};window.VigilioDAW={');
await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.qa);await settle(p);await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
// The empty recipe must be a direct path, even in a cold context.
const empty=await p.evaluate(async()=>{
 const ctx=new OfflineAudioContext(2,256,48000),d=qa.makeDefaultDevice('vocalstrip');
 d.params=qa.stripPreset('clean');
 const tr={devices:[d]},project={tracks:[tr]},map=new Map();
 let loads=0;
 ctx.audioWorklet.addModule=()=>{loads++;throw Error('Unexpected worklet');};
 await qa.prepareProductionFx(ctx,project,true);
 qa.connectDeviceChain(ctx,tr,ctx.createGain(),ctx.destination,{offline:true,project,devMap:map});
 const h=map.get(d.id);
 return [loads,h.modules.size,h.frames,!!h.dryG,qa.DEVICE_AUTOMATION.vocalstrip.comp_threshold.bind(h,d.params).length];
});
const assert=require('node:assert/strict');
assert.deepEqual(empty,[0,0,0,false,0]);
// Four stereo pairs share the same input and clock. Compare the strip with a series
// of native inserts, a dry impulse with the latency report, and empty with unity.
// Use independent stereo signals and an aligned, deliberately halved output.
const comparison=await p.evaluate(async()=>{
 const a=qa,values={};
 for(const mode of [null,'dry','delta']){
  const ctx=new OfflineAudioContext(2,12000,48000),d=a.makeDefaultDevice('vocalstrip');
  d.params=a.stripPreset('clean');
  Object.assign(d.params,{eq8_on:true,stripIn:6,stripBlend:0,stripOut:-6});
  const tr={devices:[d]},project={tracks:[tr]},devMap=new Map();
  const buf=ctx.createBuffer(2,12000,48000);
  buf.getChannelData(0).fill(.125);buf.getChannelData(1).fill(-.25);
  const src=ctx.createBufferSource();src.buffer=buf;
  a.connectDeviceChain(ctx,tr,src,ctx.destination,{project,devMap,offline:false});
  const h=devMap.get(d.id);h.audition(mode);src.start();
  const out=await ctx.startRendering();
  values[mode]=[0,1].map(i=>out.getChannelData(i)[11000]);
  h.dispose();
 }
 return values;
});
for(const [mode,mul] of [['null',1],['dry',10**.3],['delta',1-10**.3]]){
 for(const [i,input] of [.125,-.25].entries())assert.ok(Math.abs(comparison[mode][i]-input*mul)<1e-6,mode);
}
const results=await p.evaluate(async()=>{
 const a=qa,stats=[];
 for(const sr of [44100,48000,96000]){
  const n=Math.round(sr*.4),ctx=new OfflineAudioContext(8,n,sr);
  const d=a.makeDefaultDevice('vocalstrip');
  for(const s of a.stripStages)d.params[s.switchKey]=true;
  const chain=a.stripChain(d),dry=a.makeDefaultDevice('vocalstrip'),clean=a.makeDefaultDevice('vocalstrip');
  dry.params={...d.params,stripBlend:0};clean.params=a.stripPreset('clean');
  const tracks=[[d],chain,[dry],[clean]].map((devices,i)=>({id:'t'+i,kind:'audio',devices,automation:{}}));
  const project={tracks};await a.prepareProductionFx(ctx,project,true);
  const merge=ctx.createChannelMerger(8);merge.connect(ctx.destination);
  const buffer=ctx.createBuffer(2,n,sr),impulse=ctx.createBuffer(2,n,sr);
  for(let ch=0;ch<2;ch++){
   impulse.getChannelData(ch)[0]=1;
   const data=buffer.getChannelData(ch);
   for(let i=0;i<n;i++)data[i]=(.21+.12*Math.cos(i*.004))*Math.sin((240+ch*11)*2*Math.PI*i/sr)+(i%1499===1?.23:0);
  }
  const handles=tracks.map((tr,i)=>{
   const src=ctx.createBufferSource(),map=new Map(),out=ctx.createChannelSplitter(2);
   src.buffer=i===2?impulse:buffer;
   a.connectDeviceChain(ctx,tr,src,out,{project,devMap:map,offline:true,registerLive:false});
   for(let ch=0;ch<2;ch++)out.connect(merge,ch,i*2+ch);
   src.start();return map.get(tr.devices[0].id);
  });
  const h=handles[0],unbound=[];
  if(h.audition||h.monitorOut)throw Error('monitor leaked into offline render');
  for(const [key,spec] of Object.entries(a.DEVICE_AUTOMATION.vocalstrip)){
   const params=spec.bind(h,d.params);
   if(!params.length||params.some(([param,convert])=>!param||!Number.isFinite(convert(d.params[key]))))unbound.push(key);
  }
  const rendered=await ctx.startRendering();
  let nullPeak=0,through=0,peak=0,idx=0,max=0;
  for(let ch=0;ch<2;ch++){
   const [wet,ref,delta,empty]=[0,2,4,6].map(i=>rendered.getChannelData(i+ch));
   const source=buffer.getChannelData(ch);
   for(let i=0;i<n;i++){
    nullPeak=Math.max(nullPeak,Math.abs(wet[i]-ref[i]));
    through=Math.max(through,Math.abs(empty[i]-source[i]));
    peak=Math.max(peak,Math.abs(wet[i]));
    if(Math.abs(delta[i])>max){idx=i;max=Math.abs(delta[i]);}
   }
  }
  const info={sr,peak,nullPeak,through,idx,max,frames:h.frames,count:h.modules.size,empty:handles[3].modules.size,unbound,
   latency:a.getDeviceLatencyMs(d,project,tracks[0],sr,true),
   sum:chain.reduce((t,x)=>t+a.getDeviceLatencyMs(x,project,tracks[1],sr,true),0)};
  h.dispose();info.released=h.modules.size;
  stats.push(info);
 }
 return stats;
});
console.log(results);
for(const result of results){
 assert.ok(result.peak>0&&Number.isFinite(result.peak));
 assert.ok(result.nullPeak<=2e-7,'strip vs series at '+result.sr);
 assert.equal(result.through,0);
 assert.equal(result.empty,0);
 assert.equal(result.count,9);
 assert.equal(result.released,0);
 assert.equal(result.frames,result.idx);
 assert.equal(result.frames,Math.round(result.sum*result.sr/1000));
 assert.ok(result.max>.999);
 assert.equal(result.latency,result.sum);
 assert.deepEqual(result.unbound,[]);
}
await p.evaluate(()=>{const a=qa;a.UI.selTrack=0;const t=a.P.tracks[0];t.instFolded=true;t.devices=[a.makeDefaultDevice('vocalstrip')];a.setDockMode('chain');a.renderDeviceChain()});const c=p.locator('#vdChainHost [data-devtype="vocalstrip"]');await settle(p);
const panel=c.locator('.vs-strip');
const param=key=>p.evaluate(k=>qa.P.tracks[0].devices[0].params[k],key);
const get=key=>panel.locator('[data-devp$=":'+key+'"]');
const tab=type=>panel.locator('[data-strip-tab="'+type+'"]');
const toggle=type=>panel.locator('[data-strip-toggle="'+type+'"]');
assert.equal(await panel.locator('.vs-cell[data-on=true]').count(),3);
for(const type of await p.evaluate(()=>qa.stripStages.map(s=>s.type))){
 await tab(type).click({timeout:2400});await settle(p);
 assert.equal(await tab(type).getAttribute('aria-pressed'),'true');
 assert.equal(await panel.locator('.vs-cell[data-on=true]').count(),3);
 const issues=await panel.evaluate(root=>[...root.querySelectorAll('button,.vd-knob,.vs-controls,.vs-caption')].filter(x=>x.scrollWidth>x.clientWidth+2).map(x=>x.textContent));
 assert.deepEqual(issues,[],type+' layout '+issues);
}
await tab('comp').click();
await panel.locator('[data-strip-move="1"]').click();await settle(p);
assert.equal((await param('stripOrder'))[5],'comp');
assert.deepEqual(await p.evaluate(()=>qa.stripChain(qa.P.tracks[0].devices[0]).map(d=>d.type)),['deesser','eq8','comp']);
await panel.locator('[data-strip-reset]').click();await settle(p);
assert.equal(await param('comp_ratio'),2.5);
assert.equal(await param('deesser_amount'),38);
await tab('tune').click();
await panel.locator('[data-strip-key=tune_root]').selectOption('7');
assert.equal(await param('tune_root'),7);
await toggle('tune').click();await settle(p);
assert.equal(await param('tune_on'),true);
await p.evaluate(()=>qa.undo());await settle(p);
assert.equal(await param('tune_on'),false);
await p.evaluate(()=>qa.redo());await settle(p);
assert.equal(await param('tune_on'),true);
await panel.locator('[data-strip-recipe]').selectOption('clean');await settle(p);
assert.equal(await param('tune_root'),7);
assert.equal(await panel.locator('.vs-cell[data-on=true]').count(),0);
// The empty strip has no dynamics or delay. A known +4 dB trim must
// give an equal and opposite measured correction on non-silent playback.
await get('stripOut').evaluate(el=>{el.value=4;el.dispatchEvent(new Event('input',{bubbles:true}))});
await panel.locator('[data-strip-meter]').scrollIntoViewIfNeeded();
await p.evaluate(()=>qa.startPlayback(0));
await p.waitForFunction(()=>document.querySelector('#vdChainHost [data-strip-match]:enabled'),null,{timeout:10000});
assert.equal(await panel.locator('[data-strip-meter]').getAttribute('data-clock'),'audio');
await panel.locator('[data-strip-match]').click({timeout:10000});
console.log('RMS result',await param('stripOut'));
assert.ok(Math.abs(await param('stripOut'))<.3,'RMS matching failed');
await p.evaluate(()=>qa.stopPlayback(true));await settle(p);
await panel.locator('[data-strip-recipe]').selectOption('spoken');await settle(p);
const cv=panel.locator('[data-strip-curve]');
await cv.scrollIntoViewIfNeeded();
const box=await cv.boundingBox(),before=await param('comp_threshold');
await p.mouse.move(box.x+30,box.y+20);await p.mouse.down();await p.mouse.move(box.x+60,box.y+20,{steps:4});await p.mouse.up();
assert.ok(await param('comp_threshold')>before);
await tab('eq8').click();await settle(p);
await get('eq8_band2G').evaluate(el=>{el.value=2.5;el.dispatchEvent(new Event('input',{bubbles:true}));});
assert.equal(await param('eq8_band2G'),2.5);
await panel.locator('[data-strip-meter]').scrollIntoViewIfNeeded();
await p.evaluate(()=>qa.startPlayback(0));
await p.waitForFunction(()=>document.querySelector('#vdChainHost [data-strip-meter][data-live=true]'),null,{timeout:4500});
for(const mode of ['dry','delta']){
 const hold=panel.locator('[data-strip-hold="'+mode+'"]');
 await hold.focus();await p.keyboard.down('Space');
 const listening=()=>p.evaluate(()=>qa._liveDevNodes.get(qa.P.tracks[0].devices[0].id)?.listening);
 assert.equal(await listening(),mode);
 await p.keyboard.up('Space');assert.equal(await listening(),null);
}
const active=()=>p.evaluate(()=>Array.from(qa._liveDevNodes.get(qa.P.tracks[0].devices[0].id).modules.keys()));
assert.deepEqual(await active(),['vocalclean','gate','deesser','comp','eq8']);
await toggle('tune').click();await settle(p);
await p.waitForFunction(()=>qa._liveDevNodes.get(qa.P.tracks[0].devices[0].id)?.modules.has('tune'),null,{timeout:4500});
await p.evaluate(()=>qa.stopPlayback(true));await settle(p);
assert.equal(await panel.locator('[data-strip-meter]').getAttribute('data-live'),'false');
await tab('eq8').click();
await panel.locator('[data-strip-move="-1"]').click();await settle(p);
assert.equal((await param('stripOrder'))[4],'eq8');
await p.setViewportSize({width:390,height:760});
await settle(p);
await tab('comp').click();await settle(p);
assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
const roundTrip=await p.evaluate(async()=>{
 const d=qa.P.tracks[0].devices[0],track=qa.P.tracks[0];
 const key='dev:'+d.id+':comp_threshold';
 track.automation??={};
 track.automation[key]=[{bar:0,val:.33},{bar:1,val:.56}];
 const before=structuredClone(d.params);
 const D=VigilioDAW,pack=await D.exportProjectPackage({quiet:true,forceBlobDownload:true,autoDownload:false,useSavePicker:false,incompletePolicy:'abort'});
 const result=await D.loadProjectPackage(new File([pack.blob],'strip.vdawpack'),{quiet:true,incompletePolicy:'abort'});
 const t=qa.P.tracks[0],restored=t.devices[0];
 return [result.ok,restored.type,restored.params,before,t.automation['dev:'+restored.id+':comp_threshold']];
});
assert.equal(roundTrip[0],true);
assert.equal(roundTrip[1],'vocalstrip');
assert.deepEqual(roundTrip[2],roundTrip[3]);
assert.equal(roundTrip[4].length,2);
await p.evaluate(()=>qa.openFloatingPlugin(0,qa.P.tracks[0].devices[0].id));
await settle(p);
const floating=p.locator('[data-ds-type=vocalstrip] .vs-strip');
await floating.locator('[data-strip-copy]').click();
await floating.locator('[data-strip-recipe]').selectOption('clean');await settle(p);
assert.equal(await param('tune_on'),false);
await floating.locator('[data-devab]').click({timeout:2500});await settle(p);
assert.equal(await param('tune_on'),true);
assert.equal((await param('stripOrder'))[4],'eq8');
await floating.locator('[data-strip-tab=tune]').click();
assert.ok(await floating.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
assert.deepEqual(errors,[]);
console.log('V-Vocal Strip, recipes, layout, curve editing, live graph and metering OK');
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
