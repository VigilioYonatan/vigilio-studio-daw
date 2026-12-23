// Browser + real OfflineAudioContext. No downloads or user-session access.
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await openStudio(browser,1360,880,false);
  const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
   'window.qa={MediaPool,makeDefaultDrumRack,connectAndTriggerDrumPad,triggerVInstNote,makeDefaultVInstParams,normalizeDrumPad,noteTargets,padMovement,iterateClipAudio};window.VigilioDAW={');
  await page.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  await page.reload();
  await page.waitForFunction(()=>window.__vdIdbRestored&&window.qa);
  await page.waitForTimeout(500);
  await page.locator('dialog.vd-ps-dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  const stats=await page.evaluate(async()=>{
   const check=(x,msg)=>{if(!x)throw Error(msg)};
   const sr=48000,media=qa.MediaPool;
   const zones=[300,600,900,1200].map((hz,i)=>{
    const id='layer'+i,wave=Float32Array.from({length:sr},(_,j)=>.35*Math.sin(2*Math.PI*j*hz/sr));
    media.set(id,{id,sr,duration:1,channels:[wave,wave]});
    return {assetId:id,name:id,loKey:48,hiKey:72,rootMidi:60,velLo:i<2?1:65,velHi:i<2?64:127,rr:i%2+1};
   });
   const render=async(pluginId,patch,n=60,v=64,opts={},rate=sr)=>{
    const c=new OfflineAudioContext(2,rate,rate),tr={pluginId,pluginParams:patch,id:pluginId};
    const meta=qa.triggerVInstNote(c,tr,n,v,0,.7,c.destination,{offline:true,...opts});
    const pcm=(await c.startRendering()).getChannelData(0);
    check(pcm.every(Number.isFinite),'nonfinite '+pluginId);
    return {pcm,meta};
   };
   const rms=x=>Math.sqrt(x.reduce((s,y)=>s+y*y,0)/x.length);
   const amp=(x,hz)=>{
    let a=0,b=0;
    for(let i=9600;i<19200;i++){
     a+=x[i]*Math.cos(i*2*Math.PI*hz/sr);b+=x[i]*Math.sin(i*2*Math.PI*hz/sr);
    }
    return Math.hypot(a,b)/4800;
   };
   const output={};
   for(const id of ['vsampler','vpiano']){
    const opts={zones,sampleMix:100,strictZones:true,rrIndependent:true,room:0,action:0,keyNoise:0};
    const get=async(v,layerFade)=>render(id,{...opts,layerFade},60,v);
    const a=await get(64,0),b=await get(64,8),d=await get(65,8),e=await get(45,8);
    const ratio=x=>amp(x.pcm,900)/amp(x.pcm,300);
    check(amp(b.pcm,300)>.0001&&ratio(a)<.05&&ratio(e)<.05&&ratio(b)>.35&&ratio(d)>ratio(b)&&ratio(d)<2,id+' layers '+[a,b,d,e].map(ratio));
    output[id]=[a,b,d,e].map(ratio);
    if(id==='vsampler')check(b.meta.secondaryZone===2&&e.meta.secondaryZone==null,'sampler readout');
    const targets=qa.noteTargets(id);
    check(targets.some(t=>t.key==='layerFade'&&t.max===24),'automation '+id);
   }
   for(const override of [{velLo:66},{rootMidi:62},{articulation:'accent'},{keyUp:true},{bounceSlice:true},{assetId:'missing'},{loKey:54}]){
    check(!window.VigilioLayerBlend(zones[0],64,9,[zones[0],{...zones[2],...override}],media),'unsafe pair '+JSON.stringify(override));
   }
   const a=await render('vpiano',{registerBalance:0},36),b=await render('vpiano',{registerBalance:6},36);
   output.pianoLowDb=20*Math.log10(rms(b.pcm)/rms(a.pcm));
   check(Math.abs(output.pianoLowDb+6)<.1,'register '+output.pianoLowDb);
   for(const model of ['finger','pick','synth']){
    const bass=async(p={},v=48,o={})=>(await render('vbass',{model,...p},35,v,o)).pcm;
    check(rms(await bass({gain:0}))===0&&rms(await bass({},80,{elapsed:.9}))===0,'mute/expired '+model);
    const full=await bass(),dyn=await bass({subVel:100}),dry=await bass({subTrim:0});
    const sub=x=>rms(x.map((y,i)=>y-dry[i]));
    check(sub(full)>.01&&Math.abs(sub(dyn)/sub(full)-48/127)<.001,'sub response '+model);
    const slide=await bass({slideMs:230},95,{art:'slide',slideFrom:28});
    check(rms(slide)>.01&&rms(await bass({slideMs:25},95,{art:'slide',slideFrom:28}).then(x=>x.map((y,i)=>y-slide[i])))>.01,'slide '+model);
   }
   check(qa.makeDefaultVInstParams('vbass').stringBody&&!qa.makeDefaultVInstParams('vbass',true).stringBody,'legacy string body');
   check(qa.makeDefaultVInstParams('vbass').pluckPrecision&&!qa.makeDefaultVInstParams('vbass',true).pluckPrecision,'legacy bass');
   for(const rate of [44100,48000,96000]){
    const {pcm}=await render('vbass',{model:'pick',pluckPrecision:true,subTrim:0},23,110,{},rate);
    const period=rate/(440*2**((23-69)/12));
    const diff=lag=>rms(pcm.slice(5000,12000).map((y,i)=>y-pcm[5000+i+lag]));
    let best=Math.floor(period)-10;
    for(let i=best+1;i<period+11;i++)if(diff(i)<diff(best))best=i;
    check(rms(pcm)>.003&&Math.abs(best-period)<1.2&&diff(best)<.03,'B0 '+rate+' '+[period,best,diff(best)]);
    output[rate]=rate/best;
   }
   const d=VigilioDAW;
   d.loadTemplate('empty_master');
   const layers=zones.map(z=>({wavAssetId:z.assetId,minVel:z.velLo,maxVel:z.velHi}));
   for(const [poly,max] of [['mono',1],['poly2',2],['poly',4],['poly8',8],['poly16',16]]){
    const c=new OfflineAudioContext(2,sr,sr),map=new Map();
    const pad=qa.normalizeDrumPad({note:36,layers,rrMode:'layer',poly}),rack=[pad];
    const at=qa.padMovement({automation:{'pad:36:pan':[{bar:0,value:.5}]}},d.getProject(),rack);
    const voices=[];
    for(let i=0;i<18;i++){
     const v=qa.connectAndTriggerDrumPad(c,null,rack,at(pad,i/100),i%2?105:53,.5,i*.01,c.destination,{offline:true,chokeMap:map,rrPad:pad});
     voices.push(v);
     if(poly!=='mono')check(map.get('poly:36').length===Math.min(max,i+1),'limit '+poly);
    }
    const buffers=voices.map(v=>v.src.buffer);
    check(new Set(buffers.slice(0,4)).size===4&&buffers[0]===buffers[4],'automated round robin');
    const x=(await c.startRendering()).getChannelData(0);
    check(rms(x)>.01&&x.every(Number.isFinite),'drum render '+poly);
   }
   check(qa.normalizeDrumPad({poly:'bogus'}).poly==='poly','legacy pad');
   // Repeat in the same context, then seek to hit two. A live audition must
   // not rotate the next seeded take. The first hit still has to differ.
   for(const pluginId of ['vbass','vsampler','vpiano','drum']){
    const ctx=new OfflineAudioContext(2,5*sr,sr),isPad=pluginId==='drum';
    const tr={id:'repeat',kind:isPad?'drum':'vinst',pluginId,pluginParams:{
     ...qa.makeDefaultVInstParams(pluginId),zones,model:pluginId==='vpiano'?'concert':'pick',
     rrMode:true,rrIndependent:true,release:60,room:0,sampleMix:100,layerFade:6,subTrim:0
    }};
    const pad=qa.normalizeDrumPad({note:36,layers,rrMode:'layer',playMode:'gate'});
    const project={...d.getProject(),tracks:[tr],drumRacks:{repeat:[pad]},renderSeed:73,bpm:120};
    const clip={id:'fixed',kind:'midi',start:0,len:1,notes:[0,4,8].map(s=>({s,p:isPad?36:60,d:1,v:64}))};
    const strip={inN:ctx.destination};
    const play=(t,from,offline)=>{
     const route={onlyTrackIdx:null,onlyBusId:null,incremental:!offline,offlineWindow:offline?{}:null};
     for(const _ of qa.iterateClipAudio(ctx,project,clip,tr,strip,from,1,t,2,16,0,offline,[],route)){}
    };
    play(0,0,true);
    const monitor=ctx.createGain();
    if(isPad)qa.connectAndTriggerDrumPad(ctx,tr,[pad],pad,64,.1,1.5,monitor,{offline:true});
    else qa.triggerVInstNote(ctx,tr,clip.notes[0].p,64,1.5,.1,monitor,{offline:true});
    play(2,0,false);
    play(4,.25,true);
    const wave=(await ctx.startRendering()).getChannelData(0);
    const diff=(a,b)=>rms(wave.slice(sr*a,sr*a+4800).map((val,i)=>val-wave[sr*b+i]));
    const values=[diff(0,.5),diff(0,2),diff(.5,4)];
    check(values[0]>.00005&&values[1]<1e-5&&values[2]<1e-5,'seeded '+pluginId+' '+values);
    output['repeat_'+pluginId]=values;
   }
   // Changing a different knob must preserve the register trim of a held voice.
   const adjusted=async change=>{
    const c=new OfflineAudioContext(2,sr,sr),tr={pluginId:'vpiano',pluginParams:{registerBalance:6}};
    const note=qa.triggerVInstNote(c,tr,36,94,0,.8,c.destination,{offline:true});
    note.adjust(change);
    return rms((await c.startRendering()).getChannelData(0).slice(3500,18000));
   };
   const regular=await adjusted({bright:52});
   check(Math.abs(20*Math.log10((await adjusted({registerBalance:0}))/regular)-6)<.01,'held piano register');
   const timbre=async stringBody=>{
    const {pcm}=await render('vbass',{stringBody,pluckPrecision:true,model:'pick',subTrim:0},33,104);
    return amp(pcm,55)/rms(pcm.slice(9600,19200));
   };
   output.bassFundamental=[await timbre(false),await timbre(true)];
   check(output.bassFundamental[1]>.5&&output.bassFundamental[1]>output.bassFundamental[0]*2,'bass fundamental '+output.bassFundamental);
   d.addTrack('drum');
   const p=d.getProject(),drum=p.tracks.find(t=>t.kind==='drum');
   const pad0=p.drumRacks[drum.id][0];
   // The previous pad tail must be retired even when the next hit is in a separate clip.
   const ctx=new OfflineAudioContext(2,sr,sr),strip={inN:ctx.destination};
   const playHit=start=>{
    const clip={id:'hit'+start,kind:'midi',start,len:.0625,notes:[{s:0,p:pad0.note,d:1,v:98}]};
    const route={onlyTrackIdx:null,onlyBusId:null,offlineWindow:{}};
    for(const _ of qa.iterateClipAudio(ctx,p,clip,drum,strip,0,1,0,2,16,0,true,[],route)){}
    return strip._drumVoices.get('mono:'+pad0.note);
   };
   Object.assign(pad0,{poly:'mono',decay:700});
   const head=playHit(0);
   check(head?.endTime>.125&&playHit(.0625)!==head&&head.endTime===.125,'mono tail across clips');
   Object.assign(pad0,{rrMode:'layer',poly:'poly8',chokeMs:46});
   for(const [id,patch] of Object.entries({vbass:{subTrim:65,subVel:54,slideMs:123},vpiano:{layerFade:7,registerBalance:3},vsampler:{layerFade:11}})){
    d.addVInstTrack(id,null,{starter:true});
    const t=p.tracks.find(t=>t.pluginId===id);
    Object.assign(t.pluginParams,patch);
    for(const k of Object.keys(patch))check(qa.noteTargets(id).some(x=>x.key===k),'target '+id+' '+k);
   }
   const pack=await d.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   const loaded=await d.loadProjectPackage(new File([pack.blob],'instruments.vdawpack'),{quiet:true});
   check(loaded.ok,loaded.error);
   const back=d.getProject(),pad=back.drumRacks[drum.id][0];
   check(pad.poly==='poly8'&&pad.rrMode==='layer'&&pad.chokeMs===46,'saved pad');
   const param=id=>back.tracks.find(t=>t.pluginId===id).pluginParams;
   check(param('vsampler').layerFade===11&&param('vpiano').layerFade===7&&param('vpiano').registerBalance===3&&param('vbass').subVel===54&&param('vbass').slideMs===123,'saved settings');
   return output;
  });
  console.log(stats);
  await settle(page);
  for(const width of [1360,390]){
   await page.setViewportSize({width,height:880});
   for(const pid of ['vbass','vpiano','vsampler','drum']){
    await page.evaluate(id=>{
     const d=VigilioDAW;
     d.loadTemplate('empty_master');
     if(id==='drum'){d.addTrack(id);document.getElementById('vdTabDevDrum').click()}
     else d.addVInstTrack(id,null,{starter:true});
    },pid);
    await settle(page);
    if(pid==='drum'){
     const row=page.locator('#vdPadPolySel').locator('..');
     assert.ok(await row.evaluate(el=>el.clientWidth>0&&el.scrollWidth<=el.clientWidth+1));
     await page.selectOption('#vdPadPolySel','poly8');
     await page.selectOption('#vdPadRrSel','shuffle');
     await page.selectOption('#vdPadChokeSel','A');
     await page.locator('#vdPadChokeMs').evaluate(e=>{e.value='78';e.dispatchEvent(new Event('change'))});
     await page.locator('#vdPadGroupApply').evaluate(e=>e.click());
     assert.ok(await page.evaluate(()=>Object.values(VigilioDAW.getProject().drumRacks).flat().filter(p=>p.choke==='A'&&p.chokeMs===78&&p.rrMode==='shuffle').length>=2));
     await page.selectOption('#vdPadRrSel','layer');
     assert.ok(await page.evaluate(()=>Object.values(VigilioDAW.getProject().drumRacks).flat().some(p=>p.poly==='poly8'&&p.rrMode==='layer')));
     continue;
    }
    await page.locator('.vd-viewinst-btn[data-devfloat^=inst_]').first().evaluate(b=>b.click());
    await settle(page);
    const win=page.locator('.vd-pwin-body:visible').last();
    if(pid!=='vbass')await win.locator(pid==='vpiano'?'[data-vp-tab="4"]':'[data-vstab="sound"]').evaluate(b=>b.click());
    await settle(page);
    const ctrl=win.locator(pid==='vbass'?'[data-vip=subVel]':pid==='vpiano'?'[data-vip=layerFade]':'[data-vipnum=layerFade]');
    await ctrl.evaluate(el=>{el.value='13';for(const name of ['input','change'])el.dispatchEvent(new Event(name,{bubbles:true}));});
    await settle(page);
    assert.ok(await win.evaluate(el=>el.clientWidth>0&&el.scrollWidth<=el.clientWidth+1),pid+' overflow '+width);
    assert.equal(await page.evaluate(id=>{
     const params=VigilioDAW.getProject().tracks.find(t=>t.pluginId===id).pluginParams;
     return id==='vbass'?params.subVel:params.layerFade;
    },pid),13);
   }
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
