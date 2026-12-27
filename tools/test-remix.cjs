const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 let engine;
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
 if(process.env.VD_ENGINE){
  engine=require('node:child_process').spawn(process.env.VD_ENGINE,[__dirname+'/vigilio-engine.py'],{windowsHide:true,stdio:['ignore','pipe','inherit']});
  await new Promise((resolve,reject)=>{engine.once('error',reject);engine.once('exit',()=>reject(Error('Motor no disponible')));engine.stdout.once('data',resolve)});
  engine.stdout.resume();
 }
 const page=await openStudio(browser,1366,768,false);
 page.on('pageerror',e=>console.error(e.message));
 const code=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={','window.T={UI,get P(){return P},vdNewPrint,connectAndTriggerDrumPad,sliceAudioClipToDrumRack,remixSource,MediaPool,vdEngine,openRemixLab,vdProduction,syncWarpGroup,iteratePhaseStretch,stretchChannelsOLA,buildWarpTimeMap,warpRatio};window.VigilioDAW={');
 await page.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:code}));
 await page.reload();await page.waitForFunction(()=>window.T&&window.__vdIdbRestored);
 await page.waitForTimeout(500);await page.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
 const result=await page.evaluate(async()=>{
  const {iteratePhaseStretch,stretchChannelsOLA,buildWarpTimeMap,warpRatio}=T,tools=[iteratePhaseStretch,stretchChannelsOLA,buildWarpTimeMap,warpRatio];
  const R=VigilioRemix,sr=48000;
  const check=(v,msg)=>{if(!v)throw Error(msg)};
  const l=Float32Array.from({length:sr*4},(_,i)=>.35*Math.sin(2*Math.PI*440*i/sr));
  const r=l.map(x=>-x),sig=new AbortController().signal;
  const pulse=l.map((_,i)=>i%24000<1200?.5:0);
  const a=await R.run('analyze',[pulse,pulse],sr,[4,-44],sig,tools);
  check(!a.key[1]&&a.windows.every(w=>w.chord[1]===0),'False key on impulses');
  check(a.hits.length===8&&a.bpm===120&&a.quiet.length===7,'Pulse timing '+JSON.stringify([a.hits.length,a.bpm,a.quiet.length]));
  const b=await R.run('analyze',[l,r],sr,[4,-44],sig,tools);
  check(Math.abs(b.windows[6].hz-440)<2,'F0');
  const base={p1:0,p2:0,form:0,xf:0,ratio:1.1,marks:[{srcPct:.25,dstPct:.27}],protect:true};
  check(Math.abs(R.markers([{t:.25}],1,.25,1,0,null,.2)[0].dstPct-.30)<1e-8,'Swing');
  const raw={...base,mode:'phase',ratio:1,marks:[]};
  const [mono]=await R.run('transform',[l,r],sr,{...raw,stereo:'mid'},sig,tools);
  check(mono.every(x=>x===0),'Mid cancellation');
  const [a1,a2]=await R.run('transform',[l,r],sr,{...raw,dc:true,fadeIn:10,fadeOut:20,normalize:true,ceiling:-3,invertPolarity:true},sig,tools);
  check(!a1[0]&&!a1.at(-1)&&a1.every((v,i)=>Math.abs(v+a2[i])<1e-6)&&Math.abs(a1.reduce((p,v)=>Math.max(p,Math.abs(v)),0)-10**(-3/20))<1e-6,'Peak and fades');
  for(const mode of ['phase','beats','tones','texture','complex','repitch','pitch','band']){
   const opts={...base,mode};
   if(mode==='pitch')Object.assign(opts,{p1:-2,p2:5,form:2});
   if(mode==='band')Object.assign(opts,{mode:'phase',ratio:1,marks:[],lo:250,hi:630,db:-18});
   const [x,y]=await R.run('transform',[l,r],sr,opts,sig,tools);
   check(x.length===Math.round(sr*4*opts.ratio)&&x.every((v,i)=>Math.abs(v+y[i])<1e-5),mode);
   const energy=x.reduce((s,v)=>s+v*v,0)/x.length;
   check(energy>1e-5&&(mode!=='band'||energy<.002),mode+' energy '+energy);
  }
  const pins=[{srcPct:.32,dstPct:.29,precise:true}];
  const test=pulse.map((v,i)=>v+l[i]*.1);
  const [hq]=await R.run('transform',[test,pulse],sr,{...base,mode:'phase',ratio:1,marks:pins},sig,tools);
  const [live]=stretchChannelsOLA([test,pulse],1,'complex-phase',pins);
  check(hq.every((x,i)=>Math.abs(x-live[i])<1e-6),'HQ preview differs from linked Warp');
  const options={...base,mode:'phase',ratio:1,marks:[],reverse:true,xf:10};
  const [rev]=await R.run('transform',[l,r],sr,options,sig,tools);
  check(rev.length===l.length-480&&rev[1000]===l[l.length-1001],'Loop');
  const parts=['Voz','Drums','Otros'].map(name=>({name,sr,channels:[l.map(v=>v/3),r.map(v=>v/3)]}));
  const audit=await R.stems(parts,[l,r],sr,true,sig);
  const delayed=[{name:'Test',sr,channels:[pulse,pulse].map(x=>x.map((_,j)=>x[j-13]||0))}];
  const delay=await R.stems(delayed,[pulse,pulse],sr,false,sig);
  check(delay.lag===13,'Misaligned attack '+delay.lag);
  const cancel=new AbortController();
  const job=R.run('transform',[l,r],sr,{...base,mode:'phase'},cancel.signal,tools);
  cancel.abort();
  check(await job.then(()=>false,e=>e.name==='AbortError'),'Cancel');
  check(audit.lag===0&&audit.residual<-125&&parts.length===6,'stems audit');
  T.P.bpm=120;T.P.tempoMap=[];
  T.c=T.vdNewPrint('Prueba de transitorios',[pulse,pulse],sr,0);
  T.other=T.vdNewPrint('Copia',[pulse,pulse],sr,0);
  T.UI.selClips=new Set([T.c.id,T.other.id]);T.UI.selTrack=T.c.track;
  document.querySelector('#vdAeRemix').click();
  return {bpm:a.bpm,hz:b.windows[6].hz,residual:audit.residual};
 });
 console.log(result);
 if(engine){
  await page.context().grantPermissions(['local-network-access'],{origin:'http://127.0.0.1'});
  await page.route('http://127.0.0.1:18742/**',r=>r.continue());
  for(const count of ['4','6']){
   const audit=await page.evaluate(async count=>{
    const ac=new AbortController(),ref=[];
    const parts=await T.vdEngine(T.c,count,ac.signal,'standard',ref);
    const audit=await VigilioRemix.stems(parts,ref,48000,true,ac.signal);
    return {count:parts.length,lag:audit.lag,residual:audit.residual,frames:audit.frames};
   },count);
   console.log('Local Demucs',audit);
   assert.ok(audit.lag===0&&audit.count===+count+3&&audit.residual<-90&&audit.frames===192000);
  }
 }
 const lab=page.locator('#vRemixLab');
 const click=name=>lab.getByRole('button',{name,exact:true}).click();
 const wait=async msg=>{await lab.locator('output[role=status]').filter({hasText:msg}).waitFor({timeout:6000}).catch(async()=>{throw Error(await lab.innerText())})};
 await wait('Arrastra');
 await click('Analizar región');await wait('120 BPM');
 if(process.env.REMIX_SHOT)await page.screenshot({path:process.env.REMIX_SHOT});
 await click('Warp');await click('Fijar ancla');await wait('1 anclas');
 await click('Quitar ancla');await wait('0 anclas');await click('Deshacer anclas');await wait('1 anclas');
 await click('Alinear transitorios');await wait('anclas');
 await click('Vincular Warp en selección');
 await lab.waitFor({state:'hidden'}).catch(async()=>{throw Error(await lab.innerText())});
 assert.ok(await page.evaluate(()=>{const {c,other}=T;c.warpMarkers[0].dstPct=.14;T.syncWarpGroup(c);return c.warpGroup&&other.warpMarkers[0].dstPct===.14&&c.warpMarkers!==other.warpMarkers}));
 await page.evaluate(()=>{T.c.warp=false;T.openRemixLab(T.c)});
 await wait('Arrastra');await click('Cortes');await click('Detectar');await wait('8 regiones');await click('Pads + MIDI');
 await lab.waitFor({state:'hidden'});
 const values=await page.evaluate(()=>{const x=T.P.clips.at(-1);return [T.c.muted,x.len,x.notes.map(v=>v.s)]});
 assert.ok(values[0]&&values[1]===2&&values[2].length===8&&values[2].every((x,i)=>Math.abs(x-4*i)*6000<=1.001),'Timing within one frame after zero crossing');
 await page.evaluate(()=>{T.c.muted=false;T.openRemixLab(T.c)});
 await wait('Arrastra');await click('Edición');await lab.locator('[name=b]').fill('1.25');
 await lab.locator('[name=reverse]').check();await click('▶ Preescuchar');await wait('Preescucha');await click('Consolidar copia');
 await lab.waitFor({state:'hidden'});
 assert.ok(await page.evaluate(()=>!T.c.muted&&T.P.clips.at(-1).muted&&T.P.clips.at(-1).len===.625));
 await page.evaluate(()=>T.openRemixLab(T.c));
 await wait('Arrastra');await click('Cortes');
 await lab.locator('[name=split]').selectOption('silence');await click('Detectar');await wait('8 regiones');
 await lab.locator('[name=split]').selectOption('beat');await lab.locator('[name=snap]').uncheck();await click('A clips de audio');
 await lab.waitFor({state:'hidden'});
 const cuts=await page.evaluate(()=>T.P.clips.slice(-8).map(c=>[c.start,c.len,c.offset]));
 assert.deepEqual(cuts,Array.from({length:8},(_,i)=>[i/4,.25,i/4]));
 await page.evaluate(()=>{T.c.muted=false;T.vdProduction('stems',T.c)});
 const production=page.locator('dialog.vd-production[open]');
 await production.locator('#vp-parts').selectOption('spectral');
 await production.getByRole('button',{name:'Separar',exact:true}).click();
 const auditDialog=page.getByRole('dialog',{name:'Revisión de fuentes'});
 await auditDialog.waitFor({timeout:8000}).catch(async()=>{throw Error(await production.innerText())});
 await auditDialog.getByRole('button',{name:'Insertar pistas'}).click();
 await production.waitFor({state:'hidden'});
 assert.ok(await page.evaluate(()=>T.c.muted&&T.P.clips.slice(-3).every(c=>c.len===2)));
 const onsets=[0,7013,19419,33861,62023,94387];
 await page.evaluate(pts=>{
  const x=new Float32Array(96000);
  for(const i of pts)x.fill(.4,i,i+400);
  T.openRemixLab(T.vdNewPrint('Irregular',[x,x],48000,0));
 },onsets);
 await wait('Arrastra');await click('Cortes');
 await lab.locator('[name=snap]').uncheck();
 await click('Pads + MIDI');await lab.waitFor({state:'hidden'});
 const noteStarts=await page.evaluate(()=>T.P.clips.at(-1).notes.map(note=>Math.round(note.s*6000)));
 assert.deepEqual(noteStarts,onsets);console.log('Irregular pads at frames',noteStarts);
 const roundtrip=await page.evaluate(async()=>{
  const {P,UI,vdNewPrint,connectAndTriggerDrumPad,sliceAudioClipToDrumRack,remixSource,MediaPool}=T;
  const sr=48000,x=Float32Array.from({length:sr*2},(_,i)=>.2*Math.sin(2*Math.PI*987*i/sr)),y=x.map(v=>v*-.35);
  const c=vdNewPrint('Pad check',[x,y],sr,0);
  UI.selClips=new Set([c.id]);UI.selTrack=c.track;
  await sliceAudioClipToDrumRack();
  const clip=P.clips.at(-1),tr=P.tracks[clip.track],rack=P.drumRacks[tr.id];
  if(!c.muted||clip.notes.length!==16||new Set(rack.map(p=>p.note)).size!==16)throw Error('Unexpected pad mapping');
  const context=new OfflineAudioContext(2,x.length,sr);
  for(const note of clip.notes){
   const pad=rack.find(p=>p.note===note.p);
   connectAndTriggerDrumPad(context,tr,rack,pad,note.v,note.d/8,note.s/8,context.destination,{offline:true,trackGated:true});
  }
  const buf=await context.startRendering();
  const diff=([a,b],l,r)=>a.reduce((v,x,i)=>Math.max(v,Math.abs(x-l[i]),Math.abs(b[i]-r[i])),0);
  const drums=diff([x,y],buf.getChannelData(0),buf.getChannelData(1));
  const marks=VigilioRemix.markers([{t:.12},{t:.32},{t:1.04},{t:119.6}],120,.1,.75);
  const map=T.buildWarpTimeMap(marks);
  if(marks.length!==4||marks.some(p=>Math.abs(map(p.dstPct)-p.srcPct)>1e-9))throw Error('Lost dense warp marker');
  if(VigilioRemix.nearest(marks,marks[1].dstPct,500,10)!==1)throw Error('Wrong dense marker');
  const map0=P.tempoMap;
  P.tempoMap=[{bar:0,bpm:120,tsNum:4,tsDen:4},{bar:1,bpm:90,tsNum:4,tsDen:4}];
  const time=vdNewPrint('BPM',[x,y],sr,.75);
  const editor=remixSource(time);
  const grid=editor.beatGrid(0,2,1);
  const aligned=VigilioRemix.markers([{t:.54},{t:1.13}],2,.5,1,0,grid);
  if(aligned.length!==2||Math.abs(aligned[1].dstPct*2-7/6)>.00001)throw Error('Warp ignores tempo change '+grid);
  editor.save('clips',[x,y],[0,x.length],[.4,.9,1.5]);
  const pieces=P.clips.slice(-4);
  const joined=[new Float32Array(x.length),new Float32Array(y.length)];
  let k=0;
  for(const part of pieces){
   const [l,r]=await remixSource(part).load(new AbortController().signal);
   joined[0].set(l,k);joined[1].set(r,k);k+=l.length;
  }
  P.tempoMap=map0;
  return {drums,variableTempo:diff(joined,x,y),count:k};
 });
 console.log('Stereo null',roundtrip);
 assert.ok(roundtrip.count===96000&&roundtrip.drums<2e-6&&roundtrip.variableTempo<2e-6);
 await page.evaluate(()=>T.openRemixLab(T.c));
 await wait('Arrastra');await click('Edición');await lab.locator('[name=root]').fill('52');
 await click('Enviar a V-Sampler');await lab.waitFor({state:'hidden',timeout:5000});
 assert.ok(await page.evaluate(()=>{const tr=T.P.tracks.at(-1),z=tr.pluginParams.zones[0];return tr.pluginId==='vsampler'&&z.rootMidi===52&&z.assetId!==T.c.assetId}));
 if(process.env.REMIX_AUDIO){
  await page.evaluate(()=>{const el=document.createElement('input');el.type='file';el.id='source';document.body.append(el)});
  await page.locator('#source').setInputFiles(process.env.REMIX_AUDIO);
  await page.evaluate(async()=>{
   const ctx=new OfflineAudioContext(2,1,48000);
   const buf=await ctx.decodeAudioData(await document.querySelector('#source').files[0].arrayBuffer());
   const sample=[0,1].map(i=>buf.getChannelData(i).slice(0,48000*16));
   const demo=T.vdNewPrint('Ruffneck · V14',sample,48000,0);
   T.openRemixLab(demo);
  });
  await wait('Arrastra');await click('Analizar región');await wait('Tempo cada');
  await lab.locator('input[type=range]').press('End');
  await lab.locator('input[type=range]').press('PageDown');
  if(process.env.REMIX_SHOT)await page.screenshot({path:process.env.REMIX_SHOT});
  console.log(await lab.locator('output[role=status]').innerText());
  await page.keyboard.press('Escape');
 }
 assert.deepEqual(errors,[]);
 console.log('Region, linked Warp, pads, MIDI, preview and consolidation OK');
 }finally{engine?.kill();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
