// Chromium only, fresh temporary profiles. Exercise the actual DAW functions, not copies.
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(b,1366,768,false);
  p.on('pageerror',e=>console.error(e.stack));
  const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
   'window.audit={get P(){return P},UI,renderMixer,openMixDesk,buildGraph,connectStripEq,saveToIDB,tryRestoreIDB,pushHistory,undo,redo,openIDB,playbackState,updateMixerMeters,stereoMeters,MediaPool,computePeaks,openDiskListening,readDiskWindow,get listening(){return diskListening},createPcmRecording,clear(){clearTimeout(_saveTimer);clearTimeout(_quickTimer);_quickTimer=0}};window.VigilioDAW={');
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  async function load(){
   await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.audit,null,{timeout:15000});
   await p.waitForTimeout(450);await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  }
  await load();
  console.log(await p.evaluate(async()=>{
   const a=audit,tr=a.P.tracks[0];
   a.pushHistory();tr.vol=.39;a.pushHistory();tr.vol=.33;
   a.undo();if(a.P.tracks[0].vol!==.39)throw Error('undo');
   a.redo();if(a.P.tracks[0].vol!==.33)throw Error('redo');
   a.clear();
   const log=[];
   for(let i=0;i<9;i++){
    a.P.tracks[0].name='session-'+i;
    const m=await a.saveToIDB();
    if(!m.committed||!m.mode.startsWith('worker'))throw Error('save '+JSON.stringify(m));
    log.push([m.mode,m.pages,m.epoch]);
   }
   if(log[1][0]!=='worker-pages'||log[1][1]!==1||log[6][0]!=='worker-checkpoint')throw Error('page journal '+JSON.stringify(log));
   return log;
  }));
  await load();
  await p.evaluate(async()=>{
   const a=audit;await a.tryRestoreIDB({force:true});
   if(a.P.tracks[0]?.name!=='session-8'||a.P.tracks[0]?.vol!==.33)throw Error('revision restore');
   a.clear();
   const worker=window.Worker;window.Worker=undefined;
   a.P.tracks[0].name='fallback';
   try{if(!(await a.saveToIDB()).committed)throw Error('IDB fallback')}finally{window.Worker=worker}
   a.P.tracks[0].name='after fallback';
   const m=await a.saveToIDB();if(m.mode!=='worker-checkpoint')throw Error('worker restart');
  });
  console.log(await p.evaluate(async()=>{
   const a=audit;
   const tr=a.P.tracks.find(t=>t.kind==='serum');
   const tracks=Array.from({length:128},(_,i)=>({...structuredClone(tr),id:'ch'+i,name:'CH '+i,devices:[],busId:null,sendA:0,sendB:0,eqLow:0,eqMid:1,eqHigh:0}));
   const ctx=new OfflineAudioContext(2,4096,48000);
   const run=async(defer,live)=>{
    const c=new OfflineAudioContext(2,4096,48000);
    const src=c.createBufferSource(),buf=c.createBuffer(2,4096,48000);
    for(let i=0;i<4096;i++)buf.getChannelData(0)[i]=Math.sin(.3*i)*.2;
    src.buffer=buf;
    const settings={eqLow:live?0:2,eqMid:1,eqHigh:live?0:-3},nodes=[];
    const eq=a.connectStripEq(c,src,c.destination,settings,defer,nodes);
    if(live){
     if(nodes.length!==1)throw Error('neutral bands instantiated');
     eq.activateEq('eqHigh');eq.eqH.gain.value=-3;eq.activateEq('eqLow');eq.eqL.gain.value=2;
    }
    src.start();return (await c.startRendering()).getChannelData(0);
   };
   const x=await run(false,false),y=await run(true,true);
   const residual=Math.max(...x.map((v,i)=>Math.abs(v-y[i])));
   if(residual>1e-6||!x.some(Boolean))throw Error('EQ mismatch '+residual);
   const graph=a.buildGraph(ctx,{...a.P,tracks,clips:[]},0,1,0,ctx.destination,{offline:true,includeReturns:false,skipClips:true});
   if(graph.trackStripNodes.length!==128)throw Error('graph');
   const leaves=tracks.slice(0,3).map((t,i)=>({...t,arm:i===0,scSource:null,scDepth:0}));
   const idle=a.buildGraph(ctx,{...a.P,tracks:leaves,clips:[]},0,1,0,ctx.destination,{includeReturns:false,deferArrangement:true});
   const [armed,sleeping,other]=idle.trackStripNodes;
   if(armed.parked||!sleeping.parked||!other.parked)throw Error('arm / park policy');
   void sleeping.inN;
   if(sleeping.parked||!sleeping.eqM||sleeping.eqL||sleeping.eqH||!other.parked)throw Error('wake only the requested strip and band');
   a.P.tracks=tracks;a.P.clips=[];
   a.renderMixer();
   return {residual};
  }));
  const host=p.locator('#vdMixerWrap');
  await p.evaluate(()=>{for(let e=document.getElementById('vdMixerWrap');e;e=e.parentElement){e.style.setProperty('display','flex','important');e.style.setProperty('visibility','visible','important')}});
  await host.evaluate(el=>{el.style.cssText+=';position:fixed;inset:0;z-index:99999;display:flex!important';el.scrollLeft=el.scrollWidth});
  await p.waitForFunction(()=>document.querySelector('[data-mxv="127"]'));
  assert.ok(await host.locator('[data-mxv]').count()<24);
  await p.evaluate(()=>{
   const a=audit,n=a.UI.undoStack.length,f=document.querySelector('[data-mxv="127"]');
   for(const v of [.22,.33,.49]){f.value=v;f.dispatchEvent(new Event('input',{bubbles:true}))}
   f.dispatchEvent(new Event('change',{bubbles:true}));
   if(a.P.tracks[127].vol!==.49||a.UI.undoStack.length!==n+1)throw Error('gesture');
   a.clear();
  });
  if(process.env.VD_WINDOW_SHOT)await host.screenshot({path:process.env.VD_WINDOW_SHOT});
  await p.evaluate(()=>audit.openMixDesk());
  const desk=p.locator('#vMixDesk');
  await desk.locator('.scroll').evaluate(el=>el.scrollTop=el.scrollHeight);
  await desk.locator('input[aria-label="Nivel de CH 127"]').waitFor();
  assert.ok(await desk.locator('.mixFader').count()<65);
  await desk.evaluate(el=>el.close());
  await load();
  console.log(await p.evaluate(async()=>{
   const ctx=new AudioContext();await ctx.resume();
   const node=ctx.createBufferSource(),buf=ctx.createBuffer(2,4096,ctx.sampleRate);
   buf.getChannelData(0).fill(.25);buf.getChannelData(1).fill(-.75);node.buffer=buf;node.loop=true;node.start();
   const meters=VigilioMeters.create();
   const wait=ms=>new Promise(r=>setTimeout(r,ms));
   for(let i=0;i<25&&!meters.readings.get(node)?.l;i++){meters.sync([node]);await wait(40)}
   const pair=meters.readings.get(node);
   if(!pair||pair.l!==.25||pair.r!==.75)throw Error('stereo '+JSON.stringify(pair));
   meters.clear();
   const dest=ctx.createMediaStreamDestination();node.connect(dest);
   let end;const done=new Promise(resolve=>end=resolve);
   const capture=await audit.createPcmRecording(ctx,dest.stream,(x,error)=>end(error||x));
   capture.start();await wait(440);capture.stop();
   const channels=await done;
   if(!channels[0]?.some(x=>x===.25)||!channels[1]?.some(x=>x===-.75))throw Error('capture '+String(channels?.message));
   node.stop();await ctx.close();
   const rec=VigilioStream.recorder(),original=new Float32Array(8192);
   for(let i=0;i<original.length;i++)original[i]=Math.sin(i*.2);
   for(let j=0;j<18;j++)rec.push(original,original.map(x=>-x));
   const [l,r]=await rec.finish();
   if(!rec.stored||l.length!==8192*18||!l.every((v,i)=>v===original[i%8192]&&v===-r[i]))throw Error('recording '+rec.stored);
   const io=VigilioStream.session(),ring=VigilioStream.ring(io,2*1024*1024);
   const pcm=Float32Array.from({length:480000},(_,i)=>i*.00001);
   const files=await io.store([pcm,pcm.map(x=>-x)]);
   if(!files)throw Error('OPFS playback');
   const source={channels:files,frames:pcm.length};
   const a=ring.get(source,1,384000);
   if(ring.get(source,1,384000)!==a)throw Error('read coalescing');
   const [part]=await a;
   if(!new Float32Array(part).every((v,i)=>v===pcm[i+96000]))throw Error('window contents');
   for(let j=0;j<75;j++)await ring.get(source,j%5,384000);
   if(ring.bytes>2097152)throw Error('ring budget');
   await io.close();
   return {stereo:pair,frames:l.length,opfsBatches:rec.stored,ring: ring.bytes};
  }));
  console.log(await p.evaluate(async()=>{
   const a=audit,ctx=vdGetMasterCtx(),sr=ctx.sampleRate,frames=sr*13;
   const signal=Float32Array.from({length:frames},(_,i)=>(i%201-100)/128);
   const channels=[signal,signal.map(x=>-x)],id='stream-test';
   const asset={id,sr,name:'signal',generated:true,bits:32,duration:13,channels,peaks:a.computePeaks(channels)};
   const track=a.P.tracks.length;
   a.P.tracks.push({id:'test-playback',name:'Audio',kind:'audio',color:'#337799',pan:0,vol:.6,devices:[],automation:{},busId:null});
   a.MediaPool.set(id,asset);
   a.P.clips=[{id:'stream',assetId:id,start:0,len:4,kind:'audio',name:'Test',track}];
   await a.openDiskListening();
   if(!a.listening?.compact||asset.channels||!a.listening.sources.get(asset)?.opfs)throw Error('disk mode');
   const buffer=await a.readDiskWindow(ctx,asset,3,()=>true);
   if(!buffer.getChannelData(0).every((v,i)=>v===signal[i+sr*6]))throw Error('seek');
   await document.querySelector('#vdDiskListenClose').onclick();
   if(a.listening||!asset.channels?.[1]?.every((v,i)=>v===-signal[i]))throw Error('restore channels');
   a.clear();
   a.P.tracks[0].name='First';const inFlight=a.saveToIDB();
   a.pushHistory();a.P.tracks[0].name='Latest';a.clear();
   const saved=await inFlight;
   if(!saved.committed||saved.superseded)throw Error('queued save');
   await a.tryRestoreIDB({force:true});a.clear();
   if(a.P.tracks[0].name!=='Latest')throw Error('lost newer edit');
   const stale=VigilioSession.snapshot(a.P);
   let blocked=false;
   try{await VigilioSession.persist(stale,{refs:{},missing:[],tabId:'another-tab',expected:0})}catch{blocked=true}
   if(!blocked)throw Error('revision conflict not blocked');
   return {blockFrames:buffer.length,restored:a.P.tracks[0].name,blocked};
  }));
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
