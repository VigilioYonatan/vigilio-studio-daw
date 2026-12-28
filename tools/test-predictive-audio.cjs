const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(browser,1340,800,false);
  const html=fs.readFileSync(__dirname+'/../index.html','utf8')
   // Force demand reads for window 1 in this browser only. Normally the predictive
   // loader can satisfy every request before the scheduler needs the block.
   .replace('const cached=getCachedRevisionBuffer(ctx,key);\n if(cached)return Promise.resolve(cached);',
    'const cached=window.forceRead&&index===1?null:getCachedRevisionBuffer(ctx,key);\n if(cached)return Promise.resolve(cached);')
   .replace('let buffer=getCachedRevisionBuffer(ctx,diskWindowKey(asset,index));',
    'let buffer=window.forceRead&&index===1?null:getCachedRevisionBuffer(ctx,diskWindowKey(asset,index));')
   .replace('window.VigilioDAW={',
   'window.qa={get metrics(){return transportMetrics},addTrack,playbackLoad,smartFreezePlan,smartFreeze,prepareContinuousPrint,drumPrintSafe,currentPrints,freezeArrangementClips,resetPhraseCache,MediaPool,openDiskListening,readDiskWindow,get listening(){return diskListening},makeDefaultDevice,connectDeviceChain,idleInsert,liveMixerTail,externalPrintKey,rollingAllowed,playbackCacheUsage,trimPhrases,rememberPhrase,playbackState};window.VigilioDAW={');
  await p.route('http://127.0.0.1/',r=>r.fulfill({body:html,contentType:'text/html;charset=utf-8'}));
  await p.reload();
  await p.waitForFunction(()=>window.qa&&window.__vdIdbRestored);
  await p.waitForTimeout(450);
  const result=await p.evaluate(async()=>{
   const d=VigilioDAW;
   d.loadTemplate('empty_master');
   const project=d.getProject();
   const check=(v,msg)=>{if(!v)throw Error(msg)};
   project.renderSeed=13;project.bpm=120;project.bars=12;project.tempoMap=[];
   project.loopOn=true;project.loopStart=0;project.loopEnd=12;
   check(!qa.rollingAllowed(project,0,4),'short loop');
   const ctx=vdGetMasterCtx();
   await ctx.resume();
   const test=Float32Array.from({length:300000},(_,i)=>i===9?.9:i===299990?-.125:0);
   const scan=await VigilioStream.inspect([test,test]);
   check(scan.peak===test[9]&&scan.tail===.125&&test.length===300000,'worker PCM');
   test[37]=NaN;
   check(await VigilioStream.inspect([test]).then(()=>false,()=>true),'invalid PCM');
   const source={frames:20,channels:[1,2]},calls=[];
   const ring=VigilioStream.ring({async read(ch,start,end){calls.push(start);return [new ArrayBuffer(end-start),new ArrayBuffer(end-start)]}},32);
   for(const k of [0,1,0,2,0,1])await ring.get(source,k,8);
   check(calls.join()==='0,8,16,8'&&ring.bytes===32,'LRU '+calls);
   for(const limit of [8,32]){
    const damaged=VigilioStream.ring({async read(){return [new ArrayBuffer(8),new ArrayBuffer(4)]}},limit);
    check(await damaged.get(source,0,8).then(()=>false,()=>true)&&damaged.bytes===0,'truncated stereo PCM');
   }
   qa.rememberPhrase('k',[new Float32Array(128),new Float32Array(128)]);
   check(qa.playbackCacheUsage(ctx).phrases>=1024,'phrase cost');
   qa.trimPhrases(0);check(!qa.playbackCacheUsage(ctx).phrases,'phrase eviction');
   const eq=qa.makeDefaultDevice('eq8');
   eq.on=true;
   const bands=eq.params.bands;
   bands.forEach(b=>Object.assign(b,{on:false,dynOn:false}));
   Object.assign(bands[1],{on:true,dynOn:true,t:'peaking',g:2});
   Object.assign(bands[6],{on:true,t:'peaking',g:-2});
   for(const type of ['eq8','sat','comp','convolver','trackfx']){
    const device=qa.makeDefaultDevice(type);device.on=true;
    check(qa.idleInsert(device),'defer '+type);
   }
   const room=id=>({id,kind:'audio',devices:[{type:'trackfx',on:true,params:{dlFb:0,dlTime:80}}]});
   const fixture={tracks:[room('a'),room('b'),{...room('c'),kind:'bus'}]};
   const alone=qa.liveMixerTail({tracks:[fixture.tracks[0]]});
   check(qa.liveMixerTail(fixture)===alone,'parallel tail');
   fixture.tracks[0].busId='c';
   check(qa.liveMixerTail(fixture)===2*alone-3,'serial tail');
   const offline=new OfflineAudioContext(2,48000,48000),input=offline.createGain(),devMap=new Map();
   qa.connectDeviceChain(offline,{devices:[eq]},input,offline.destination,{offline:true,devMap,registerLive:false});
   const nodes=devMap.get(eq.id).nodes;
   check(nodes[1].dyn&&nodes[6].bf&&!nodes[3].bf,'dynamic EQ layout');
   nodes[3].mount({...bands[3],on:true});
   check(nodes[3].bf&&nodes[3].bi===3,'lazy band');
   async function dynamic(preallocate){
    const c=new OfflineAudioContext(2,48000,48000),src=c.createBufferSource();
    src.buffer=c.createBuffer(2,48000,48000);
    for(let k=0;k<2;k++){
     const v=src.buffer.getChannelData(k);
     for(let i=0;i<17000;i++)v[i]=.3*Math.sin(i*(.06+.09*k));
    }
    const device=structuredClone(eq);
    if(preallocate)device.params.bands.at(-1).dynOn=true;
    qa.connectDeviceChain(c,{devices:[device]},src,c.destination,{offline:true,registerLive:false});
    src.start();return c.startRendering();
   }
   const dry=await dynamic(true),lazy=await dynamic(false);
   let energy=0,error=0;
   for(let k=0;k<2;k++){
    const a=dry.getChannelData(k),b=lazy.getChannelData(k);
    for(let j=0;j<a.length;j++){energy+=a[j]**2;error+=(a[j]-b[j])**2}
   }
   check(energy>0&&error/energy<1e-10,'dynamic EQ null '+error/energy);
   bands[1].scMode='audio';
   check(qa.externalPrintKey({devices:[eq]},1)&&!qa.idleInsert(eq),'key bypass');
   for(const kind of ['serum','drum'])qa.addTrack(kind,{batch:true,skipHistory:true});
   project.clips=project.tracks.map((t,track)=>{
    t.arm=false;
    return {id:'disk'+track,track,kind:'midi',start:0,len:6,notes:Array.from({length:12},(_,i)=>({p:track?36:60,v:85,s:i*8,d:3}))};
   });
   const batch=qa.smartFreezePlan(project,qa.playbackLoad(project));
   await qa.smartFreeze(project,batch);
   const prints=qa.currentPrints(project);
   check(prints.size===2,'print');
   const assets=[...prints.values()].map(e=>qa.MediaPool.get(e.assetId));
   const raw=assets.map(a=>a.channels.map(c=>c.slice()));
   await qa.openDiskListening();
   const button=document.getElementById('vdDiskListenPlay');
   check(qa.listening?.compact&&qa.currentPrints(project).size===2,'compact '+document.getElementById('vdDiskListenStatus').textContent);
   for(const [i,a] of assets.entries()){
    check(!a.channels,'still resident');
    const block=await qa.readDiskWindow(ctx,a,2,()=>true);
    for(let ch=0;ch<2;ch++)check(block.getChannelData(ch).every((x,j)=>x===raw[i][ch][4*ctx.sampleRate+j]),'PCM seek');
   }
   await button.onclick();
   await new Promise(r=>setTimeout(r,2450));
   check(qa.playbackState.playing,'normal playback');
   d.stopPlayback();
   window.forceRead=true;
   await button.onclick();
   // Wait for both tracks to consume the second block.
   const until=performance.now()+10500;
   while(qa.playbackState.playing&&qa.metrics.reads<2&&performance.now()<until)
    await new Promise(r=>setTimeout(r,100));
   await new Promise(r=>setTimeout(r,400));
   check(qa.playbackState.playing,'disk playback '+document.getElementById('vdDiskListenStatus').textContent);
   const run=qa.metrics;
   check(run.reads>=2&&run.wakes>0&&run.wakes<=run.reads,'disk accounting '+JSON.stringify(run));
   document.getElementById('vdResourceBtn').click();
   await new Promise(r=>setTimeout(r,650));
   check(document.getElementById('vdDiskWakes').textContent.includes(' / '),'missing disk metrics');
   document.getElementById('vdResourceBtn').click();
   await document.getElementById('vdDiskListenClose').onclick();
   check(!qa.listening,'close');
   for(const [i,a] of assets.entries())for(let ch=0;ch<2;ch++)check(a.channels[ch].every((x,j)=>x===raw[i][ch][j]),'restore');
   return {run,tracks:assets.length,rate:ctx.sampleRate,scan,calls,eqErrorRatio:error/energy};
  });
  console.log(result);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
