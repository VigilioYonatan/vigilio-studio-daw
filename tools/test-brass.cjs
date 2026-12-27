// Run with the same Playwright / Chromium setup as test-instrument-start.cjs.
const assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
async function testWind(wood=false){
 const pid=wood?'vwoodwinds':'vbrass';
 const browser=await chromium.launch();
 try{
  const page=await openStudio(browser,1410,880,false);
  await page.evaluate(async pid=>{
   const d=VigilioDAW;
   d.loadTemplate('empty_master');
   d.addVInstTrack(pid,null,{starter:true});
   await s3SerumApi.ensureAudio();
  },pid);
  await settle(page);
  const report=await page.evaluate(async pid=>{
   const wood=pid==='vwoodwinds';
   const d=VigilioDAW,b=wood?VigilioWoodwinds:VigilioBrass,bank=VigilioNativeBank;
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   check((await VigilioProduction.nativeBank({family:pid,limit:2})).total===33,'MCP bank');
   check(bank.search({family:pid,query:wood?'saxofón':'trompeta'}).length===12,'Spanish search');
   check(bank.search({family:pid,query:wood?'clarinet':'trombone'}).length===6,'English search');
   let max=0,renders=0;
   for(const sr of [44100,48000,96000]){
    const hash=new Set();
    for(const [model,m] of Object.entries(b.models)){
     const ctx=new OfflineAudioContext(1,sr*5,sr),tr={id:'brass-test',kind:'vinst',pluginId:pid,pluginParams:{model,natural:true}};
     const arts=Object.keys(b.arts);
     arts.forEach((art,i)=>d.triggerVInstNote(ctx,tr,m.root+5,107,i*.43,.32,ctx.destination,{offline:true,art,position:0}));
     const samples=(await ctx.startRendering()).getChannelData(0);
     const sig=new Set();
     for(let j=0;j<arts.length;j++){
      let peak=0,h=0;
      const base=Math.round(sr*j*.43);
      for(let i=0;i<sr*.42;i++){
       const v=samples[base+i];
       peak=Math.max(peak,Math.abs(v));h=Math.imul(h^Math.round(v*32768),16777619);
      }
      check(peak>.001&&peak<1,[model,arts[j],peak].join('/'));
      sig.add(h);max=Math.max(max,peak);renders++;
      if(!j)hash.add(h);
     }
     check(sig.size===11,'indistinguishable '+model);
    }
    check(hash.size===11,'duplicate profiles');
   }
   const phrase=async params=>{
    const ctx=new OfflineAudioContext(1,48000,48000),tr={id:'winds',kind:'vinst',pluginId:pid,pluginParams:{natural:true,...params}};
    const hit=(ch,n,start,art='legato')=>d.triggerVInstNote(ctx,tr,n,96,start,.25,ctx.destination,{offline:true,art,channel:ch});
    hit(0,60,0);hit(0,67,0);hit(1,72,0);
    check(hit(1,74,.25).linkedFrom===72,'legato leaked to another channel');
    check(hit(0,62,.25).linkedFrom===60&&hit(0,69,.25).linkedFrom===67,'lost voice in chord');
    hit(0,65,.5,'fall');
    const pcm=(await ctx.startRendering()).getChannelData(0);
    check(pcm.every(x=>Number.isFinite(x)&&Math.abs(x)<1),'invalid gesture audio');
    return pcm;
   };
   {
    const ctx=new OfflineAudioContext(1,24000,48000);
    const tr={id:'cross',kind:'vinst',pluginId:pid,pluginParams:{natural:true,windMotion:true,acousticDetail:true}};
    const hit=(n,t)=>d.triggerVInstNote(ctx,tr,n,96,t,.25,ctx.destination,{offline:true,art:'legato'});
    hit(60,0);hit(71,0);
    check(hit(70,.25).linkedFrom===71&&hit(69,.25).linkedFrom===60,'nearest distinct voices');
    check(!hit(62,.25).linkedFrom,'reused legato voice');
    check((await ctx.startRendering()).getChannelData(0).every(Number.isFinite),'crossing');
   }
   const ref=await phrase({});
   for(const params of [{swell:80},{swell:-70},{chiff:0},{joinMs:85},{vibRise:25},{fallDepth:40}]){
    const pcm=await phrase(params);
    check(pcm.some((x,i)=>Math.abs(x-ref[i])>.00001),'inactive gesture '+JSON.stringify(params));
   }
   // Simulate changing the knobs while holding a key. The old implementation
   // kept the value from key-down even for articulation on release.
   async function hold(change){
    const ctx=new OfflineAudioContext(1,96000,48000);
    const tr={id:'hold',kind:'vinst',pluginId:pid,pluginParams:{natural:true,vibrato:80,delay:150,vibRise:800,fallDepth:100}};
    const voice=d.triggerVInstNote(ctx,tr,67,103,0,4,ctx.destination,{held:true,offline:true,art:'fall'});
    const paused=ctx.suspend(.10),render=ctx.startRendering();
    await paused;
    voice.adjust(change);
    voice.release(1.5,.3);
    await ctx.resume();
    return (await render).getChannelData(0);
   }
   const held=await hold({}),moved=await hold({swell:-100,vibRise:30,fallDepth:0});
   const energy=(x,start,end)=>x.subarray(start,end).reduce((s,v)=>s+v*v,0);
   check(energy(moved,61000,69000)<.10*energy(held,61000,69000),'held decrescendo ignored');
   for(const [change,from,to] of [[{fallDepth:0},72000,83000],[{vibRise:30},13000,23000]]){
    const next=await hold(change);
    check(next.subarray(from,to).some((x,i)=>Math.abs(x-held[from+i])>.0001),'held gesture ignored '+JSON.stringify(change));
   }
   // Repeated strikes may vary, but a given score must be reproducible.
   const strikes=async natural=>{
    const oc=new OfflineAudioContext(1,48000,48000);
    const tr={pluginId:pid,pluginParams:natural==null?{}:{natural}};
    for(let i=0;i<2;i++)d.triggerVInstNote(oc,tr,65,96,i*.5,.25,oc.destination,{offline:true,art:'staccato',position:i});
    return (await oc.startRendering()).getChannelData(0);
   };
   const old=await strikes(),bypass=await strikes(false),one=await strikes(true),two=await strikes(true);
   check(old.every((x,i)=>x===bypass[i]),'legacy sound changed');
   check(one.every((x,i)=>x===two[i]),'variation changed between renders');
   check(one.subarray(0,7000).some((x,i)=>Math.abs(x-one[i+24000])>.001),'identical attacks');
   const oc=new OfflineAudioContext(1,24000,48000);
   d.triggerVInstNote(oc,{pluginId:pid},63,90,0,.25,oc.destination,{art:'staccato',elapsed:.22,offline:true});
   check((await oc.startRendering()).getChannelData(0).every(x=>x===0),'seek retriggers a finished note');
   if(wood){
    for(const e of bank.search({family:pid})){
     const m=b.get(e.model);
     for(const n of bank.detail(e).notes){
      check(n.p>=m.lo&&n.p<=m.hi&&n.s+n.d<=16,'range '+e.id);
      check(!n.art||Object.hasOwn(b.arts,n.art),'art '+e.id);
     }
    }
   }
   return {pid,max,renders};
  },pid);
  console.log(report);
  assert.equal(report.renders,363);
  const natural=page.locator('.vd-brass [data-vitog=natural]');
  assert.equal(await natural.getAttribute('aria-pressed'),'true');
  await natural.click();await settle(page);
  assert.equal(await natural.getAttribute('aria-pressed'),'false');
  await page.evaluate(()=>VigilioDAW.undo());await settle(page);
  assert.equal(await natural.getAttribute('aria-pressed'),'true');
  const sel='.vd-brass [data-visel=model]';
  assert.equal(await page.locator(sel+' option').count(),11);
  await page.selectOption(sel,wood?'bassoon':'tuba');await settle(page);
  assert.match(await page.locator('.vd-th-sub').first().innerText(),wood?/Fagot/:/Tuba/);
  await page.locator('.vd-viewinst-btn[data-devfloat^=inst_]').click();await settle(page);
  await page.selectOption(sel,wood?'englishHorn':'horn');await settle(page);
  assert.equal(await page.locator('.vd-brass [data-vip]').count(),21);
  assert.equal(await page.locator('.vd-brass [data-vip=projection]').count(),1);
  assert.equal(await page.locator('.vd-brass [data-visel=style] option').count(),11);
  await page.evaluate(async()=>{
   const d=VigilioDAW,t=d.getProject().tracks.at(-1);
   await window.vdLiveNoteOn('brass-held',60,{track:t,vel:104});
   const ctrl=document.querySelector('.vd-brass [data-vip=pressure]');
   ctrl.value='57';ctrl.dispatchEvent(new Event('input',{bubbles:true}));
  });
  await page.waitForFunction(()=>document.querySelector('.br-range i')?.hidden===false);
  await page.evaluate(()=>window.vdLiveNoteOff('brass-held'));
  await page.waitForFunction(()=>document.querySelector('.br-range i')?.hidden===true);
  const saved=await page.evaluate(async()=>{
   const d=VigilioDAW,p=d.getProject(),c=p.clips[0],t=p.tracks[c.track];
   t.pluginParams.windMotion=false;
   p.bpm=120;t.devices=[];t.sendA=t.sendB=0;
   c.notes=[{p:60,s:0,d:15,v:104,art:'marcato',channel:2}];
   c.playMidiExpression=true;
   c.midiExpression=[[0,2,0],[.25,2,115],[.5,11,0],[.75,11,96]].map(([bar,cc,value])=>({bar,status:178,data:[cc,value]}));
   const energy=async()=>{
    const x=(await d.renderOffline(48000,1,{premaster:true})).getChannelData(0);
    return [0,.5,1,1.5].map(sec=>Math.max(...x.slice((sec+.18)*48000,(sec+.32)*48000).map(Math.abs)));
   };
   const before=await energy();
   const pack=await d.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   if(!pack.ok)throw Error(pack.error);
   const loaded=await d.loadProjectPackage(new File([pack.blob],'brass.vdawpack'),{quiet:true});
   if(!loaded.ok)throw Error(loaded.error);
   const project=d.getProject(),clip=project.clips[0];
   const after=await energy();
   project.tracks[clip.track].pluginParams.windMotion=true;
   const render=async()=>(await d.renderOffline(48000,1,{premaster:true})).getChannelData(0);
   const x=await render(),enhanced=await d.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   if(!enhanced.ok)throw Error(enhanced.error);
   const reloaded=await d.loadProjectPackage(new File([enhanced.blob],'wind.vdawpack'),{quiet:true});
   if(!reloaded.ok||!d.getProject().tracks[clip.track].pluginParams.windMotion)throw Error('windMotion lost');
   const y=await render(),delta=x.reduce((m,v,i)=>Math.max(m,Math.abs(v-y[i])),0);
   if(!(x.length===y.length&&delta<1e-5&&x.some(v=>Math.abs(v)>.01)))throw Error('Wind PCM delta '+delta);
   return {before,after,delta,art:clip.notes[0].art,params:project.tracks[clip.track].pluginParams};
  });
  console.log(saved);
  assert.deepEqual(saved.before,saved.after);
  assert.equal(saved.params.natural,true);
  assert.equal(saved.params.model,wood?'englishHorn':'horn');assert.equal(saved.params.pressure,57);
  assert.equal(saved.art,'marcato');
  const [a,b,c,d]=saved.after;
  assert.ok(a<1e-5&&b>.01&&c<1e-5&&d>.01,'CC2 / CC11 playback');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
module.exports=testWind;
if(require.main===module)testWind().catch(err=>{console.error(err);process.exitCode=1});
