const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
 'window.mrt={P:()=>P,UI,rackKeyDown,MediaPool,collectRequiredAudioJobsForWindow,buildGraph,setDockMode,startSessionPlayback,renderDeviceChain,openNoteRack,MR,STUDIO_SCALES,migrateProjectSchema,rackInstrument,applyTrackMidiFx,getIndexedProjectClipsByTrack,getCachedClipMidiEvents,encodeProjectMidi,parseMidiFileDetailed,shaperNoteHits,clipPreviewProject,_vdActiveLive,playbackState,scheduleSessionTrackPass,stopSessionTrackSources,_sessActiveClips,_sessStoppedTracks,computeAllTrackAudibility,_sessPendingEvents,gen:()=>_playGen};window.VigilioDAW={');
async function run(){
 const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(b,1440,920,false);
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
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
    b.midiRack=rack([{chord:'triad',arp:'up',arpRate:.5}]);
    mrt.rackKeyDown('long',b,60,111,{});
    for(let i=0;i<75&&next;i++)next();
    check(times.length>=36&&times.every(([t],i)=>Math.abs(t-i*.2)<.002),'tempo at live note onset');
    check(times.every(([,p],i)=>p===[60,64,67][i%3]),'live arp restarts at step '+times.findIndex(([,p],i)=>p!==[60,64,67][i%3]));
    mrt._vdActiveLive.get('long').stop();
    check(!next&&!heldNotes.size,'live arp timer or notes leaked');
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
  assert.equal(await p.locator('#nrResult').innerText(),'C3');
  assert.match(await p.locator('#vdNoteRack [data-do="split"]').innerText(),/C3/);
  await click('add');
  await p.selectOption('#vdNoteRack [data-k="chord"]','triad');
  await click('split');await settle(p);
  if(process.env.VD_CAPTURE)await p.locator('#vdNoteRack').screenshot({path:process.env.VD_CAPTURE+'.midi.png'});
  await click('apply');await show('instrumentRack');
  await p.selectOption('#nrNew','vpiano');await click('new');await click('vel');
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
   return t.midiRack.chains[1].chord==='triad'&&layer.min===81&&project.tracks.find(x=>x.id===layer.target)?.pluginId==='vpiano';
  }));
  await p.setViewportSize({width:360,height:780});
  await settle(p);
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
   return {arrangement,session};
  }));
  assert.deepEqual(errors,[]);
  console.log('MIDI racks, routing, stems, session, note-off, editor, package OK');
 }finally{await b.close();}
}
run().catch(e=>{console.error(e,errors);process.exitCode=1;});
