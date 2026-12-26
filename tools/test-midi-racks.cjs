const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
 'window.mrt={P:()=>P,UI,captureHeldPianoPedals,getTrackLatencyMs,rackKeyDown,toggleFreezeTrack,MediaPool,collectRequiredAudioJobsForWindow,buildGraph,setDockMode,startSessionPlayback,renderDeviceChain,openNoteRack,MR,STUDIO_SCALES,migrateProjectSchema,rackInstrument,applyTrackMidiFx,getIndexedProjectClipsByTrack,getCachedClipMidiEvents,encodeProjectMidi,parseMidiFileDetailed,shaperNoteHits,clipPreviewProject,_vdActiveLive,playbackState,scheduleSessionTrackPass,stopSessionTrackSources,_sessActiveClips,_sessStoppedTracks,computeAllTrackAudibility,_sessPendingEvents,gen:()=>_playGen};window.VigilioDAW={');
async function run(){
 const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(b,1440,920,false);
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  await p.addInitScript(()=>{
   const keyboard={id:'test-keys',name:'Keys',state:'connected'};
   const access={inputs:new Map([[keyboard.id,keyboard]])};
   Object.defineProperty(navigator,'requestMIDIAccess',{value:async()=>access});
   window.testKeyboard={send:(...data)=>keyboard.onmidimessage({currentTarget:keyboard,data:Uint8Array.from(data)}),
    disconnect:()=>{keyboard.state='disconnected';access.onstatechange();}};
  });
  await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.mrt);
  await p.waitForTimeout(450);
  await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  console.log(await p.evaluate(async()=>{
   const {MR,STUDIO_SCALES,applyTrackMidiFx:fx,getIndexedProjectClipsByTrack:index,getCachedClipMidiEvents:notes}=mrt;
   const check=(x,msg)=>{if(!x)throw Error(msg)};
   const rack=(chains,inst=false)=>MR.normalize({chains},inst,STUDIO_SCALES);
   const a={id:'masterKeys',name:'Keys',kind:'midi',devices:[],vol:.7,pan:0,automation:{}};
   const inst=type=>mrt.rackInstrument({id:type,type,name:type,kind:'vinst'},2,a).track;
   const b=inst('vbass'),c=inst('vkeys');
   const input=[{s:0,d:4,p:60,v:100}];
   const clip={id:'c1',start:0,track:0,kind:'midi',len:1,notes:input};
   const project={...mrt.P(),tracks:[a,b,c],clips:[clip],bpm:120,tsNum:4,tsDen:4,bars:2,tempoMap:[],master:{},serumStates:{},drumRacks:{}};
   const process=(chain,data=input)=>fx({...a,midiRack:rack([chain])},data,clip,16,project);
   const fixed={on:true,low:80,high:80},echo={on:true,count:3,feedback:50,rate:.5,shift:7,gate:50};
   const all={dynamics:fixed,random:{on:true,chance:100,direction:1,choices:1,step:12},
    lengthFx:{on:true,rate:1/3,gate:75},echo};
   const gesture={...input[0],channel:3,art:'slide',from:57};
   const four=process(all,[gesture]);
   check(four.map(e=>[e.p,e.s,e.d,e.v,e.from]).join()==='72,0,1,80,69,79,2,1,40,76,86,4,1,20,83,93,6,1,10,90','four processors '+JSON.stringify(four));
   check(four.every(e=>e.channel===3&&e.art==='slide')&&gesture.v===100&&gesture.p===60,'immutable source + articulation');
   check(process({dynamics:{on:true,low:127,high:1}})[0].v===28,'reverse velocity');
   check(process({dynamics:{on:true,curve:60}})[0].v>100,'curve');
   check(process({lengthFx:{on:true,relative:1,gate:50}})[0].d===2,'relative gate');
   check(process({arp:'up',arpRate:.25,lengthFx:{on:true,rate:.125}}).every(e=>e.d===.5),'length after arp');
   const seq=Array.from({length:16},(_,s)=>({...gesture,s})),variation=seed=>process({random:{on:true,seed,chance:100}},seq).map(x=>x.p).join();
   check(variation(2)===variation(2)&&variation(2)!==variation(3),'seeded variation');
   check(process({random:{on:true,chance:0}})[0].p===60,'zero chance');
   check(process({...all,echo:{...echo,wet:1}},[{...gesture,s:13.5}])[0].d===.5,'clip truncates echo');
   check(process(all,[{...gesture,s:14}]).length===1,'no echo at clip end');
   check(process({echo},[{...gesture,p:126}]).length===1,'no clipped echo pitch');
   check(process({echo:{...echo,shift:0}})[0].d===2,'same-pitch retrigger');
   const safe=rack([{echo:{on:true,rate:0,count:1e8},dynamics:{low:0,high:-10},random:{step:0}}]).chains[0];
   check(safe.echo.count===8&&safe.echo.rate===.5&&safe.random.step===1&&safe.dynamics.low===1,'normalize ranges');
   a.midiRack=rack([all]);
   check(await midi(true)==='72,79,86,93'&&await midi(false)==='60','processed vs dry export');
   check(notes(a,clip,16,project).length===4,'cached echo');
   a.midiRack.chains[0].echo.count=1;
   check(notes(a,clip,16,project).length===2,'cache invalidation');
   check(mrt.shaperNoteHits(project,0,{postFx:true,note:79,velocity:1}).length===1,'echo shaper');
   delete a.midiRack;
   const highNotes=(p,params)=>fx({...a,midiRack:rack([params])},[{...input[0],p}]).map(n=>n.p).join();
   check(highNotes(126,{chord:'fifth'})==='126','omit out-of-range fifth');
   check(highNotes(120,{chord:'fifth'})==='120,127','valid upper boundary');
   check(highNotes(120,{chord:'fifth',arp:'up',arpOct:2,arpRate:.25})==='120,127,120,127','upper register arp');
   check(highNotes(60,{chord:'oct',arp:'up',arpOct:2,arpRate:.25})==='60,72,84,60','avoid repeated octave');
   a.midiRack=rack([{chord:'triad'},{}]);
   check(fx(a,input).map(n=>n.p).join()==='60,64,67','major and merge');
   a.midiRack.chains[0].scale='minor';
   check(fx(a,input).map(n=>n.p).join()==='60,63,67','diatonic triad');
   a.midiRack.chains[1].solo=true;
   check(fx(a,input).length===1,'solo');
   a.midiRack=rack([{chord:'triad',arp:'up',arpRate:1/3}]);
   check(fx(a,input).length===3,'triplets');
   a.instrumentRack=rack([{target:b.id,shift:-12},{target:c.id,min:101},{target:b.id}],true);
   check(a.instrumentRack.chains.length===2&&!fx(a,input).length,'deduplicate target');
   b.instrumentRack=rack([{target:c.id}],true);
   const play=()=>notes(b,index(project).get(1)[0],16);
   check(play().map(n=>n.p).join()==='48,52,55','layer transposition');
   check(!notes(c,index(project).get(2)[0],16).length,'no recursion, velocity zone');
   check(mrt.shaperNoteHits(project,1,{postFx:true,note:52,velocity:99}).length===1,'post FX trigger');
   check(!mrt.shaperNoteHits(project,1,{note:52,velocity:99}).length,'pre FX trigger');
   a.instrumentRack.chains[0].shift=-24;
   check(play()[0].p===36,'clip cache');
   a.instrumentRack.chains[0].shift=-12;
   // Opt-in nesting. Host transposes once, each instrument's own FX run once.
   a.instrumentRack.chains[0].nested=true;
   b.midiRack=rack([{shift:5}]);
   b.instrumentRack.chains[0].shift=2;
   const nested=()=>index(project).get(2).flatMap(c1=>notes(c,c1,16,project)).map(n=>n.p).join();
   check(!index(project).get(1)?.length&&nested()==='55,59,62','nested path '+nested());
   b.midiRack.chains[0].shift=6;
   check(nested()==='56,60,63','intermediate cache');
   b.instrumentRack.chains[0].end=40;
   b.automation['select:instrumentRack']=[{bar:0,v:1}];
   check(nested()==='','intermediate automation');
   delete b.automation['select:instrumentRack'];
   b.instrumentRack.chains[0].end=127;
   check(await midi(true)==='56,60,63','nested MIDI export');
   check(!mrt.clipPreviewProject({project,clip}).tracks[2].mute,'nested preview');
   c.instrumentRack=rack([{target:b.id,nested:true}],true);
   b.instrumentRack.chains[0].nested=true;
   let rejected=false;
   try{MR.routes(a,project.tracks,true);}catch(e){rejected=e.message.includes('circular');}
   check(rejected&&MR.routes(a,project.tracks).length<5,'cycle guard');
   const depth=Array.from({length:6},(_,i)=>({...b,id:'deep-'+i,instrumentRack:null}));
   for(let i=0;i<5;i++)depth[i].instrumentRack=rack([{target:depth[i+1].id,nested:true},{target:''}],true);
   rejected=false;
   try{MR.routes(depth[0],depth,true);}catch(e){rejected=e.message.includes('4 niveles');}
   check(rejected&&MR.routes(depth[0],depth).length===4,'depth guard');
   const connected=Array.from({length:17},(_,i)=>({...b,id:'many-'+i,instrumentRack:null}));
   connected[0].instrumentRack=rack(connected.slice(1,9).map(t=>({target:t.id,nested:true})),true);
   for(const t of connected.slice(1,9))t.instrumentRack=rack(connected.slice(9).map(leaf=>({target:leaf.id})),true);
   rejected=false;
   try{MR.routes(connected[0],connected,true);}catch(e){rejected=e.message.includes('32 enlaces');}
   check(rejected&&MR.routes(connected[0],connected).length<=32,'fan out guard');
   delete c.instrumentRack;delete b.midiRack;
   delete a.instrumentRack.chains[0].nested;
   delete b.instrumentRack;
   const preview=mrt.clipPreviewProject({project,clip});
   check(!preview.tracks[1].mute,'preview routed tracks');
   async function midi(print){
    const result=mrt.parseMidiFileDetailed(await mrt.encodeProjectMidi(project,{applyMidiFx:print}).arrayBuffer());
    return result.tracks.map(t=>t.notes.map(n=>n.p).join()).join('/');
   }
   check(await midi(true)==='48,52,55'&&await midi(false)==='60','MIDI export');
   const [lowZone,highZone]=a.instrumentRack.chains;
   lowZone.end=63;highZone.start=64;highZone.min=1;
   a.automation['select:instrumentRack']=[{bar:0,v:0,shape:'step'},{bar:.08,v:1}];
   check(await midi(true)==='48/64,67','split selector '+await midi(true));
   check(notes(b,index(project).get(1)[0],16,project).length===1,'selector curve');
   delete a.automation['select:instrumentRack'];
   a.modulators=VigilioMod.sanitize([{kind:'macro',value:1,targets:[{field:'select:instrumentRack',lo:0,hi:1}]}]);
   check(await midi(true)==='60,64,67','macro selector');
   delete a.modulators;
   lowZone.end=127;highZone.start=0;highZone.min=101;
   check(MR.normalize({chains:[null,{}]},true)===undefined,'reject invalid routes');
   const shaper=VigilioMod.sanitize([{kind:'shaper',postFx:true,midi:true,note:52,targets:[{field:'vol',lo:1,hi:0}]}]);
   const controlled={...b,modulators:shaper};
   const read=VigilioMod.compile(controlled,project).bind('vol',.7);
   check(read(0)===.7&&read(.084)>.9,'follow generated notes');
   async function render(live,ti){
    const oc=new OfflineAudioContext(2,48000,48000);
    mrt.buildGraph(oc,project,0,.5,0,oc.destination,{offline:!live,premaster:true,includeReturns:false,onlyTrackIdx:ti});
    const buffer=(await oc.startRendering()).getChannelData(0);
    return Math.sqrt(buffer.reduce((s,v)=>s+v*v,0)/buffer.length);
   }
   const prevRack=a.midiRack;
   a.midiRack=rack([{...all,echo:{...echo,wet:1}}]);
   for(const live of [true,false]){
    const ctx=new OfflineAudioContext(2,48000,48000);
    mrt.buildGraph(ctx,project,0,.5,0,ctx.destination,{offline:!live,premaster:true,includeReturns:false,onlyTrackIdx:1});
    const data=(await ctx.startRendering()).getChannelData(0);
    check(data.every(Number.isFinite)&&!data.subarray(0,11000).some(v=>Math.abs(v)>1e-6)&&data.subarray(12000,19500).some(v=>Math.abs(v)>.0001),'wet echo onset, live graph '+live);
   }
   a.midiRack=prevRack;
   const low=await render(false,1),high=await render(false,2);
   check(low>.0005&&high<1e-6,'stems '+low+' '+high);
   a.instrumentRack.chains[1].min=80;
   const layered=await render(false,2);
   check(layered>.0005,'second layer');
   check(project.clips.length===1&&clip.notes[0].p===60,'no clip mutation');
   const testAsset='layer-sample';
   const sample={id:testAsset,sr:48000,channels:[new Float32Array(300)]};
   const sampler={...b,kind:'serum'};
   const sampled={...project,tracks:[a,sampler,c],serumStates:{[b.id]:{patch:{Aon:true,Amode:1,AsmpId:testAsset}}}};
   const offline=new OfflineAudioContext(2,48000,48000);
   mrt.MediaPool.set(testAsset,sample);
   try{
    const jobs=options=>mrt.collectRequiredAudioJobsForWindow(offline,sampled,0,2,options).map(x=>x.estBytes);
    const arr=jobs({}),session=jobs({sessionClips:[clip],isSession:true,audibleOnly:true});
    check(arr.length===1&&arr[0]===sample.channels[0].byteLength&&session.join()===arr.join(),'session sample prefetch '+arr+' vs '+session);
    sampler.frozen=true;sampler.frozenAssetIds=[{continuous:true,rackPrint:true,assetId:'arrangement-only'}];
    check(jobs({sessionClips:[clip],isSession:true,audibleOnly:true}).join()===arr.join(),'warm frozen layer in Session');
   }finally{mrt.MediaPool.delete(testAsset);}
   const s=mrt.playbackState,old=mrt.P(),base=old.tracks.length;
   old.tracks.push(a,b,c);mrt._sessActiveClips.set(base,clip.id);
   Object.assign(s,{playing:true,sessionMode:true,sessTrackSources:new Map(),activeTrackNodes:old.tracks.map(()=>({})),activeSources:[]});
   mrt._sessStoppedTracks.add(base+1);
   check(mrt.computeAllTrackAudibility(old,{isSession:true})[base+1].dryAudible,'session empty layer slot');
   mrt._sessStoppedTracks.delete(base+1);
   const ctx=window.vdGetMasterCtx();
   mrt.scheduleSessionTrackPass(ctx,base,{...clip,track:base},ctx.currentTime+.2,mrt.gen());
   check(mrt._sessPendingEvents.length===3,'session layers');
   mrt.stopSessionTrackSources(base);
   check(!mrt._sessPendingEvents.length,'session cleanup');
   clearTimeout(s.sessionClipTimer);mrt._sessActiveClips.delete(base);
   Object.assign(s,{playing:false,sessionMode:false,activeTrackNodes:[]});
   window.vdLiveNoteOn('held',60,{track:a,vel:100});
   check(mrt._vdActiveLive.size===3,'held + two voices '+mrt._vdActiveLive.size);
   await new Promise(resolve=>setTimeout(resolve,230));
   a.instrumentRack.chains[1].solo=true;
   window.vdLiveNoteOff('held');
   await new Promise(resolve=>setTimeout(resolve,220));
   check(!mrt._vdActiveLive.size,'release all after changing solo');
   window.vdLiveNoteOn('new-solo',60,{track:a,vel:100});
   check(mrt._vdActiveLive.size===2&&[...mrt._vdActiveLive.values()].some(h=>h.trackId===c.id),'next attack uses solo layer');
   window.vdLiveNoteOff('new-solo');
   a.instrumentRack.chains[1].solo=false;
   // Advance a controlled audio clock past the live scheduler window.
   const original={vdLiveNoteOn,vdLiveNoteOff,vdGetMasterCtx,setTimeout,clearTimeout};
   const clock={currentTime:0},times=[],heldNotes=new Set(),tempo=old.tempoMap,bar=s.posBar;
   let next;
   try{
    old.tempoMap=[{bar:0,bpm:120},{bar:2,bpm:150}];s.posBar=3;
    window.vdGetMasterCtx=()=>clock;
    window.setTimeout=(fn,ms)=>{next=()=>{clock.currentTime+=ms/1000;fn();};};
    window.clearTimeout=()=>{next=null;};
    window.vdLiveNoteOn=(id,p)=>{times.push([clock.currentTime,p]);heldNotes.add(id);};
    window.vdLiveNoteOff=id=>heldNotes.delete(id);
    b.midiRack=rack([{lengthFx:{on:true,rate:.25},echo:{...echo,count:5,rate:4,feedback:90}}]);
    mrt.rackKeyDown('short',b,60,111,{});
    original.vdLiveNoteOff('short');
    for(let i=0;i<23&&next&&mrt._vdActiveLive.size;i++)next();
    check(times.length===6&&times.every(([t],i)=>Math.abs(t-i*1.6)<.002)&&!heldNotes.size&&!mrt._vdActiveLive.size,'finite clock and detached tail '+JSON.stringify(times));
    clock.currentTime=0;times.length=0;
    mrt.rackKeyDown('stop',b,60,111,{});
    original.vdLiveNoteOff('stop',{force:true});
    check(!next&&!heldNotes.size&&!mrt._vdActiveLive.size,'panic cancels pending taps');
    clock.currentTime=0;times.length=0;
    b.midiRack=rack([{chord:'triad',arp:'up',arpRate:.5}]);
    mrt.rackKeyDown('long',b,60,111,{});
    for(let i=0;i<75&&next;i++)next();
    check(times.length>=36&&times.every(([t],i)=>Math.abs(t-i*.2)<.002),'tempo at live note onset');
    check(times.every(([,p],i)=>p===[60,64,67][i%3]),'live arp restarts at step '+times.findIndex(([,p],i)=>p!==[60,64,67][i%3]));
    mrt._vdActiveLive.get('long').stop();
    check(!next&&!heldNotes.size,'live arp timer or notes leaked');
    const prev={playing:s.playing,startCtxTime:s.startCtxTime,startBarSec:s.startBarSec,previousArrangementPass:s.previousArrangementPass};
    const bpm=old.bpm,loop=old.loopOn,readOff=mrt.UI.autoOff;
    try{
     Object.assign(s,{playing:true,startCtxTime:0,startBarSec:0,previousArrangementPass:null});
     old.tempoMap=[];old.bpm=120;old.loopOn=false;mrt.UI.autoOff=false;
     clock.currentTime=0;times.length=0;
     b.instrumentRack=rack([{target:'',start:64}],true);
     b.automation['select:instrumentRack']=[{bar:0,v:0,shape:'step'},{bar:4,v:1,shape:'step'},{bar:8,v:0,shape:'step'},{bar:12,v:1}];
     mrt.rackKeyDown('rest',b,60,111,{});
     for(let i=0;i<140&&next&&clock.currentTime<24.1;i++)next();
     check(times[0]?.[0]===8&&times[0]?.[1]===67&&times.some(([t])=>Math.abs(t-24)<.002)&&!times.some(([t])=>t>=16&&t<24),
      'held arp did not resume after a silent selector window '+JSON.stringify([times[0],times.at(-1)]));
    }finally{
     mrt._vdActiveLive.get('rest')?.stop();mrt._vdActiveLive.delete('rest');
     Object.assign(s,prev);old.bpm=bpm;old.loopOn=loop;mrt.UI.autoOff=readOff;
     delete b.instrumentRack;delete b.automation['select:instrumentRack'];
    }
   }finally{
    Object.assign(window,original);old.tempoMap=tempo;s.posBar=bar;delete b.midiRack;mrt._vdActiveLive.delete('long');
   }
   const synths=[1,2].map(i=>mrt.rackInstrument({id:'layer'+i,type:'synth',kind:'serum',name:'Synth '+i},base+i,a));
   for(const item of synths){old.serumStates[item.track.id]=item.synth;old.tracks.push(item.track);}
   a.instrumentRack=rack(synths.map(({track})=>({target:track.id})),true);
   delete a.midiRack;
   window.vdLiveNoteOn('two-synths',60,{track:a,vel:90});
   await new Promise(resolve=>setTimeout(resolve,90));
   check([...mrt._vdActiveLive.values()].filter(h=>h.kind==='serum_mirror').length===2,'isolated synth graphs');
   window.vdLiveNoteOff('two-synths');
   check(!mrt._vdActiveLive.size,'release two synths');
   for(const item of synths)delete old.serumStates[item.track.id];
   old.tracks.splice(base);
   mrt.UI.selTrack=old.tracks.findIndex(MR.target);
   mrt.setDockMode('chain');mrt.renderDeviceChain();
   return {low,high,layered};
  }));
  const show=async key=>p.locator('[data-note-rack="'+key+'"]').first().click();
  const click=async action=>p.click('#vdNoteRack [data-do="'+action+'"]');
  await p.evaluate(()=>VigilioDAW.setOctaveStd('c3'));
  await show('midiRack');
  assert.equal(await p.locator('#nrResult').innerText(),'C1'); // first pad of the drum track
  assert.match(await p.locator('#vdNoteRack [data-do="split"]').innerText(),/C3/);
  await p.evaluate(()=>{
   const inject=data=>testKeyboard.send(...data);
   inject([0x92,67,86]);inject([0x82,67,0]);
  });
  assert.equal(await p.inputValue('#nrPitch'),'67');
  assert.equal(await p.inputValue('#nrVel'),'86');
  const cursor=await p.locator('#vdNoteRack [data-zip]').evaluateAll(bars=>bars.map(b=>parseFloat(b.style.getPropertyValue('--pos'))));
  assert.equal(cursor.length,3);
  assert.deepEqual(cursor.slice(0,2),[67.5,86.5].map(v=>100*v/128));
  assert.match(await p.innerText('#nrInput'),/Keys · Canal 3/);
  await p.fill('#nrPitch','60');await p.fill('#nrVel','100');
  await p.fill('#nrPitch','36');await click('test');
  assert(await p.evaluate(()=>[...mrt._vdActiveLive.keys()].some(k=>k.startsWith('rackPreview_'))&&!mrt.P().tracks[mrt.UI.selTrack].midiRack),'draft audition');
  await click('test');
  assert(await p.evaluate(()=>!mrt._vdActiveLive.size),'stop draft');
  await p.fill('#nrPitch','60');
  await click('add');
  await p.selectOption('#vdNoteRack [data-k="chord"]','triad');
  await click('split');await settle(p);
  const panel=k=>p.click('#vdNoteRack [data-panel="'+k+'"]');
  const field=k=>p.locator('#vdNoteRack [data-fx="'+k+'"]');
  await p.check('#nrFxOn');await field('curve').fill('50');
  await panel('random');await p.check('#nrFxOn');await click('seed');
  await field('chance').fill('0');
  await panel('lengthFx');await p.check('#nrFxOn');
  await field('relative').selectOption('1');assert(await field('rate').isDisabled());
  await field('gate').fill('50');
  await panel('echo');await p.check('#nrFxOn');
  await field('count').fill('2');await field('shift').fill('12');
  assert.match(await p.innerText('#nrSummary'),/9 notas.*Duración 0.5/);
  assert.equal(await p.locator('#nrNotes rect').count(),9);
  if(process.env.VD_CAPTURE)await p.locator('#vdNoteRack').screenshot({path:process.env.VD_CAPTURE+'.midi.png'});
  await click('test');
  assert.match(await p.innerText('#nrInput'),/pads asignados/);
  await p.fill('#nrPitch','36');await click('test');
  await click('apply');assert(await p.evaluate(()=>!mrt._vdActiveLive.size),'apply cancels preview');
  await show('instrumentRack');
  await p.selectOption('#nrNew','vpiano');await click('new');await click('vel');
  await p.check('#nrNested');
  if(process.env.VD_CAPTURE)await p.locator('#vdNoteRack').screenshot({path:process.env.VD_CAPTURE+'.instrument.png'});
  await click('apply');
  assert(await p.evaluate(async()=>{
   const api=VigilioDAW,host=mrt.P().tracks[mrt.UI.selTrack];
   const pkg=await api.exportProjectPackage({quiet:true,forceBlobDownload:true,autoDownload:false,useSavePicker:false,incompletePolicy:'abort'});
   const file=new File([pkg.blob],'layers.vdawpack');
   const loaded=await api.loadProjectPackage(file,{quiet:true,incompletePolicy:'abort'});
   if(!loaded.ok)throw Error(loaded.error);
   const project=mrt.P();
   if(project.tracks.includes(host))throw Error('missing reload');
   mrt.UI.selTrack=project.tracks.findIndex(tr=>tr.id===host.id);
   mrt.setDockMode('chain');mrt.renderDeviceChain();
   const t=project.tracks.find(tr=>tr.id===host.id),layer=t.instrumentRack.chains[1];
   const route=t.midiRack.chains[1];
   if(!route.dynamics.on||route.dynamics.curve!==50||route.random.seed!==2||route.random.chance!==0||
      route.lengthFx.relative!==1||route.echo.count!==2||route.echo.shift!==12||t.midiRack.chains[0].echo)throw Error('FX package');
   return t.midiRack.chains[1].chord==='triad'&&layer.nested&&layer.min===81&&project.tracks.find(x=>x.id===layer.target)?.pluginId==='vpiano';
  }));
  await p.setViewportSize({width:360,height:780});
  await settle(p);
  await show('midiRack');
  for(const id of ['dynamics','random','lengthFx','echo']){
   await panel(id);
   assert(await p.locator('#vdNoteRack').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'mobile '+id);
  }
  await click('close');
  await show('instrumentRack');
  assert(await p.locator('#vdNoteRack').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'mobile layout');
  await click('new');await click('close');
  await p.evaluate(()=>{
   VigilioDAW.addTrack('midi');
   const host=mrt.P().tracks.at(-1);host.name='Empty';
   mrt.openNoteRack(host,true);
   const previous=document.querySelector('#vdNoteRack[open]');
   previous.close();
   mrt.openNoteRack(host,true);
   if(document.querySelectorAll('#vdNoteRack').length!==1||!document.querySelector('#vdNoteRack[open]')||previous.isConnected)
    throw Error('immediate rack reopen');
  });
  await click('lane');
  assert(await p.evaluate(()=>{
   const host=mrt.P().tracks.find(t=>t.name==='Empty');
   return !!mrt.P().serumStates[host.instrumentRack.chains[0].target]&&host.autoLanes.includes('select:instrumentRack');
  }),'empty host creates instrument and lane');
  assert(await p.evaluate(()=>mrt.P().tracks.find(t=>t.instrumentRack&&t.name!=='Empty').instrumentRack.chains.length===2),'cancel');
  await p.setViewportSize({width:1280,height:800});
  console.log(await p.evaluate(async()=>{
   const D=VigilioDAW,P=mrt.P(),host=P.tracks.find(t=>t.name==='Empty'),ti=P.tracks.indexOf(host);
   const dest=host.instrumentRack.chains[0].target,idx=P.tracks.findIndex(t=>t.id===dest);
   const clip={id:'real-loop',track:ti,name:'Live test',kind:'midi',start:0,len:2,
    notes:[{id:'tone',p:60,s:0,d:24,v:110}]};
   P.clips=[clip];P.bars=2;P.loopOn=false;
   const read=async()=>{
    let max=0;
    for(let i=0;i<18;i++){
     await new Promise(r=>setTimeout(r,32));
     const an=mrt.playbackState.activeTrackNodes?.[idx]?.an;
     if(!an)continue;
     const data=new Float32Array(an.fftSize);an.getFloatTimeDomainData(data);
     max=Math.max(max,...data.map(Math.abs));
    }
    D.stopPlayback();return max;
   };
   await D.startPlayback(0);
   const arrangement=await read();
   mrt._sessActiveClips.set(ti,clip.id);mrt._sessStoppedTracks.add(idx);
   await mrt.startSessionPlayback();
   const session=await read();
   if(!(arrangement>.0001&&session>.0001))throw Error('no live output '+JSON.stringify({arrangement,session}));
   mrt.UI.selTrack=ti;
   const inject=data=>testKeyboard.send(...data);
   const check=(x,msg)=>{if(!x)throw Error(msg)};
   const voices=mrt._vdActiveLive,chain=host.instrumentRack.chains[0];
   chain.start=64;
   host.automation['select:instrumentRack']=[{bar:0,v:1}];
   mrt.UI.autoOff=false;
   await D.startPlayback(0);
   inject([0x90,63,110]);
   check([...voices.values()].some(v=>v.trackId===dest),'live selector read');
   inject([0xB0,64,127]);inject([0x80,63,0]);
   check(voices.size>=2,'pedal down');
   inject([0xB0,64,0]);
   check(!voices.size,'pedal up');
   mrt.UI.autoOff=true;
   inject([0x90,63,100]);
   check(![...voices.values()].some(v=>v.trackId===dest),'manual selector with automation off');
   inject([0xB0,123,0]);check(!voices.size,'all notes off');
   D.stopPlayback();mrt.UI.autoOff=false;
   delete host.automation['select:instrumentRack'];chain.start=0;
   host.midiRack=mrt.MR.normalize({chains:[{echo:{on:true,count:3}}]},false);
   testKeyboard.send(0x93,60,110);testKeyboard.send(0x83,60,0);
   check([...voices.keys()].some(k=>k.includes('_tail_')),'short key leaves echo tail');
   testKeyboard.send(0xb3,123,0);
   check(!voices.size,'hardware all notes off cancels tails');
   delete host.midiRack;
   testKeyboard.send(0x93,60,110);testKeyboard.send(0x94,60,109);
   testKeyboard.send(0x83,60,0);
   check(voices.size===2,'MIDI channel isolation');
   testKeyboard.disconnect();check(!voices.size,'port disconnected');
   const pianoInput=P.tracks.find(t=>t.pluginId==='vpiano');
   const pedals=()=>{const cc=[];VigilioPiano.snapshotPedals(pianoInput,(_,k,v)=>cc.push([k,v]));return cc;};
   const send=data=>window.__vdInjectMidiTest({currentTarget:{name:'Controller',id:'pedals'},data});
   mrt.UI.selTrack=P.tracks.indexOf(pianoInput);
   send([0xb2,64,127]);
   check(pedals().length===1,'piano pedal');
   mrt.UI.selTrack=ti;
   send([0xb2,64,0]);
   check(!pedals().length,'piano still sustained after track switch');
   host.instrumentRack.chains.push({...chain,target:pianoInput.id});
   send([0xb2,67,127]);send([0xb2,66,127]);
   check(pedals().length===2,'layered piano soft and sostenuto');
   const state=mrt.playbackState,oldRec={recording:state.recording,recMidiTrackIdx:state.recMidiTrackIdx,recPianoPedals:state.recPianoPedals};
   Object.assign(state,{recording:true,recMidiTrackIdx:ti,recPianoPedals:[]});
   try{
    mrt.captureHeldPianoPedals(host);
    mrt.UI.selTrack=idx;
    send([0xb2,121,0]);
    check(!pedals().length,'reset layer pedals');
    check(state.recPianoPedals.map(e=>e.data.join('/')).join()==='66/127,67/127,121/0'&&state.recPianoPedals.every(e=>e.status===178),'record pedals across track switch');
   }finally{Object.assign(state,oldRec);mrt.UI.selTrack=ti;}
   host.instrumentRack.chains.pop();
   check(!voices.size,'MIDI pedal test leaked voices');
   const layer=P.tracks[idx];
   await mrt.toggleFreezeTrack(idx,{tailSec:.1});
   const print=layer.frozenAssetIds?.[0];
   check(print?.rackPrint,'freeze routed instrument');
   const frozen=mrt.MediaPool.get(print.assetId);
   check(frozen.channels[0].some(v=>Math.abs(v)>.01),'printed signal');
   const list=()=>mrt.getIndexedProjectClipsByTrack(P).get(idx);
   check(list().length===1&&list()[0].kind==='audio','no doubled MIDI');
   chain.shift=5;
   check(list().length===1&&list()[0].kind==='midi','stale freeze bypassed');
   const patch=P.serumStates[dest].patch;
   const align=patch.phaseAlign,clean=patch.outputClean;
   patch.phaseAlign=1;patch.outputClean=0;
   const expected=mrt.getTrackLatencyMs({...layer,frozen:false},P,48000);
   const actual=mrt.getTrackLatencyMs(layer,P,48000);
   check(actual===expected&&actual>0,'stale print latency '+actual+' expected '+expected);
   patch.phaseAlign=align;patch.outputClean=clean;
   chain.shift=0;
   check(list()[0].kind==='audio','restore print');
   await D.startPlayback(0);const freezePeak=await read();
   check(freezePeak>.0001&&Math.abs(20*Math.log10(freezePeak/arrangement))<1,'freeze playback level');
   mrt._sessActiveClips.set(ti,clip.id);mrt._sessStoppedTracks.add(idx);
   await mrt.startSessionPlayback();
   check(await read()>.0001,'session while printed');
   const pkg=await D.exportProjectPackage({quiet:true,forceBlobDownload:true,autoDownload:false,useSavePicker:false,incompletePolicy:'abort'});
   const loaded=await D.loadProjectPackage(new File([pkg.blob],'freeze.vdawpack'),{quiet:true,incompletePolicy:'abort'});
   check(loaded.ok,'package with layer freeze');
   const restored=mrt.P(),restoredLayer=restored.tracks.findIndex(t=>t.id===dest);
   const clips=()=>mrt.getIndexedProjectClipsByTrack(restored).get(restoredLayer);
   check(clips().length===1&&clips()[0].kind==='audio','print survives reload');
   await mrt.toggleFreezeTrack(restoredLayer);
   check(!restored.tracks[restoredLayer].frozen&&clips()[0].kind==='midi','unfreeze');
   const middle=restored.tracks[restoredLayer],root=restored.tracks.find(t=>t.id===host.id);
   const piano=restored.tracks.findIndex(t=>t.pluginId==='vpiano');
   root.instrumentRack.chains[0].nested=true;
   middle.instrumentRack=mrt.MR.normalize({chains:[{target:''},{target:restored.tracks[piano].id,shift:12}]},true);
   const pianoClips=()=>mrt.getIndexedProjectClipsByTrack(restored).get(piano);
   check(pianoClips().length===1,'second destination');
   await mrt.toggleFreezeTrack(restoredLayer,{tailSec:.05});
   check(clips()[0].kind==='audio'&&pianoClips().length===1,'upstream freeze keeps downstream input');
   check(mrt.getCachedClipMidiEvents(restored.tracks[piano],pianoClips()[0],16,restored)[0].p===72,'no lost octave after freeze');
   await mrt.toggleFreezeTrack(piano,{tailSec:.05});
   check(pianoClips().length===1&&pianoClips()[0].kind==='audio','nested freeze');
   middle.instrumentRack.chains[1].shift=7;
   check(pianoClips()[0].kind==='midi','nested print invalidation');
   await mrt.toggleFreezeTrack(piano);
   await mrt.toggleFreezeTrack(restoredLayer);
   restored.bpm=120;restored.tempoMap=[];restored.bars=2;
   const main=restored.tracks.indexOf(root);
   restored.clips=[0,1].map(i=>({id:'sustain'+i,track:main,start:i,len:1,kind:'midi',name:'CC64',
    notes:i?[]:[{p:53,s:8,d:3,v:110}],playMidiExpression:true,
    midiExpression:[{bar:i?.55:.1,status:176,data:[64,i?0:127]}]}));
   const pianoGates=[],play=VigilioPiano.play;
   VigilioPiano.play=(...args)=>{pianoGates.push(args[7]?.pedal?.end);return play(...args)};
   try{await mrt.toggleFreezeTrack(piano,{tailSec:.1});}finally{VigilioPiano.play=play;}
   const channels=mrt.MediaPool.get(restored.tracks[piano].frozenAssetIds[0].assetId).channels;
   const peak=t=>channels[0].subarray(t*48000,(t+.1)*48000).reduce((v,f)=>Math.max(v,Math.abs(f)),0);
   check(pianoGates[0]===1.55&&peak(2.7)>.0001,'sustain ended at bar '+pianoGates+' peak '+peak(2.7));
   // A changed upstream CC must bypass the stale print without losing the shared pedal.
   restored.clips[1].midiExpression[0].bar=.4;
   const resumed=[];
   VigilioPiano.play=(...args)=>{resumed.push(args[7]?.pedal?.end);return play(...args)};
   try{
    const oc=new OfflineAudioContext(2,48000,48000);
    mrt.buildGraph(oc,restored,1.05,1.48,0,oc.destination,{offline:true,onlyTrackIdx:piano,includeReturns:false,premaster:true});
    const audio=await oc.startRendering();
    check(resumed.includes(1.4)&&audio.getChannelData(0).some(v=>Math.abs(v)>.0001),'seek into sustain after upstream edit '+resumed);
   }finally{VigilioPiano.play=play;}
   // A "notes only" route must not leak sustain to the piano's own clips.
   middle.instrumentRack.chains[1].expression='none';
   restored.clips.push({id:'directNote',track:piano,start:0,len:1,kind:'midi',name:'Direct',
    notes:[{p:67,s:4,d:2,v:100}]});
   const gates=[];
   VigilioPiano.play=(...args)=>{if(args[2]===67)gates.push(args[7]?.pedal?.end);return play(...args)};
   try{
    const oc=new OfflineAudioContext(2,48000,48000);
    mrt.buildGraph(oc,restored,0,1,0,oc.destination,{offline:true,onlyTrackIdx:piano,includeReturns:false,premaster:true});
    await oc.startRendering();
    check(gates[0]===.375,'unrelated piano note held by excluded CC64 '+gates);
   }finally{VigilioPiano.play=play;}
   return {arrangement,session,freezePeak,pianoGates,heldPeak:peak(2.7),resumed};
  }));
  assert.deepEqual(errors,[]);
  console.log('MIDI racks, nested routing, stems, Session, simulated Web MIDI, selector, editor, layer freeze and package OK');
 }finally{await b.close();}
}
run().catch(e=>{console.error(e,errors);process.exitCode=1;});
