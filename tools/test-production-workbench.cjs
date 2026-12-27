const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
 'window.testUnfreeze=toggleFreezeTrack;window.test={_sessActiveClips,_sessStoppedTracks,startSessionPlayback,stopPlayback,playbackState,setSessionSlotClip,P:()=>P,UI,vdProduction,vdMpe,vdMidiDraft,vdClipAutomation,vdFollow,vdGrooved,vdReadGroove,vdTakeNotes,vdPrint,vdFlattenPrint,vdNewPrint,currentPrints,makeDefaultDevice,renderMasterAudioBuffer,MediaPool,recordCaptureNote,recordCaptureNoteOff,captureExpression,captureMidiToClip,vdEngine};window.VigilioDAW={');
async function run(){
 let engine;
 if(process.env.VD_ENGINE){
  engine=require('node:child_process').spawn(process.env.VD_ENGINE,[__dirname+'/vigilio-engine.py'],{windowsHide:true,stdio:['ignore','pipe','inherit']});
  await new Promise((resolve,reject)=>{engine.once('error',reject);engine.stdout.once('data',resolve);});
 }
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(browser,1440,920,false);
  p.on('pageerror',e=>console.error(e.message));
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.test,null,{timeout:10000});
  await p.waitForTimeout(450);
  await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  console.log(await p.evaluate(()=>{
   const check=(v,m)=>{if(!v)throw Error(m);};
   const P=test.P(),ti=P.tracks.findIndex(t=>t.kind==='serum');
   check(ti>=0,'serum');
   const notes=[{p:60,s:0,d:2,v:80},{p:64,s:1.12,d:3,v:85},{p:67,s:4,d:3,v:95}];
   const c={id:'labmidi',track:ti,name:'Test 1',start:0,len:1,notes,kind:'midi'},tr=P.tracks[ti];
   P.clips.push(c,{...structuredClone(c),id:'locked',name:'Test 2'});
   test.UI.selTrack=ti;test.UI.selClips=new Set([c.id,'locked']);
   const template=test.vdReadGroove(c,1);
   const opts={template,velocity:100,duration:100,timing:100,random:0,seed:5};
   const swung=test.vdGrooved({...c,notes:[{p:60,s:1,v:40,d:1}]},opts);
   check(swung[0].s===1.12&&swung[0].v===85&&swung[0].d===3,'Groove');
   const mpe=test.vdMpe(c,1,80,100,122,27);
   check(mpe.notes[1].channel===1&&mpe.midiExpression.length===9&&mpe.midiExpression.at(-1).data[1]===64,'MPE');
   const draft=test.vdMidiDraft(c,{op:'euclid',grid:1,steps:16,pulses:5,root:60,scale:'minor',seed:4,rotation:0,velocity:99});
   check(draft.length===5,'euclidean count');
   const spec={op:'progression',grid:2,period:1,degrees:'1 4 5 1',leading:true,root:60,scale:'major',seed:7,velocity:90,variation:8};
   const song={...c,len:4,notes:[{p:76,s:0,d:16,v:85,art:'legato'}]};
   const harmony=test.vdMidiDraft(song,spec);
   const project=test.P(),saved=project.chordTrack;
   project.chordTrack=[{bar:0,root:0,kind:'maj7',name:'Cmaj7'},{bar:1.5,root:2,kind:'m',name:'Dm'}];
   const global=test.vdMidiDraft({...song,start:1,len:1},{...spec,globalChords:true,leading:false});
   if(global.length!==7||global[0].p!==60||global[4].p!==62||global[4].s<=0)throw Error('Global harmony '+JSON.stringify(global));
   project.chordTrack=saved;
   check(harmony.length===12&&harmony[0].p===60&&harmony[3].p===60,'voice leading');
   const auto=test.vdMidiDraft(song,{...spec,op:'harmonize'});
   check(auto.some(n=>n.p===76&&n.art==='legato')&&auto.every(n=>n.p<=76)&&song.notes.length===1,'preserve melody');
   const ar={...spec,op:'chordArp',pattern:'random',swing:25};
   const arp=test.vdMidiDraft(song,ar);
   check(arp[1].s===2.5&&arp.every((n,i)=>!i||arp[i-1].s+arp[i-1].d<=n.s)&&JSON.stringify(arp)===JSON.stringify(test.vdMidiDraft(song,ar)),'reproducible swing');
   check(test.vdMidiDraft(song,{...spec,op:'chordBass',fifth:true})[1].p===55,'bass fifth');
   const chord={...c,notes:notes.map(n=>({...n,s:1}))};
   const strum=test.vdMidiDraft(chord,{op:'strum',amount:10,grid:1,seed:1});
   check(strum.map(n=>n.s).join(',')==='1,1.1,1.2','strum across a chord');
   const multi=test.vdGrooved(chord,{...opts,random:50});
   check(new Set(multi.map(n=>n.s)).size===1,'groove broke chord alignment');
   const layer=test.vdMpe({...c,...mpe},0,-60,81,63,75);
   check(layer.notes[0].channel===2&&layer.notes[1].channel===1,'MPE collision');
   const repeat=test.vdMpe({...c,...mpe},1,19,100,88,33);
   check(repeat.midiExpression.length===9,'MPE duplicated a curve');
   check(test.vdTakeNotes(notes,[],1,3).length===3,'take trim');
   const env=test.vdClipAutomation(tr,[{...c,clipLanes:{vol:{values:[0,1],linked:false,period:.25,mode:'absolute'}}}]);
   check(env.automation.vol.filter(p=>p.v===0).length>=4&&env!==tr,'automation');
   c.followAction={enabled:true,a:'stop',weight:100,loops:2,seed:42};
   check(!test.vdFollow(c,ti,3)&&test.vdFollow(c,ti,3).stop,'follow');
   test.vdProduction('edit',c);
   return 'groove • MPE • MIDI • takes • curves • follow';
  }));
  if(engine){
   await p.context().grantPermissions(['local-network-access'],{origin:'http://127.0.0.1'});
   p.on('requestfailed',r=>console.log(r.url(),r.failure()));
   p.on('console',m=>{if(m.type()==='error')console.log(m.text());});
   await p.route('http://127.0.0.1:18742/**',route=>route.continue());
   console.log(await p.evaluate(async()=>{
    const a=Float32Array.from({length:48000},(_,i)=>Math.sin(i*2*Math.PI*440/48000)*.3);
    const c=test.vdNewPrint('tone',[a,a.map(v=>v*.65)],48000,.25);
    const notes=await test.vdEngine(c,'notes',new AbortController().signal);
    if(!notes.some(n=>n.p===69))throw Error('A4');
    test.vdProduction('stems',c);
    const dialog=[...document.querySelectorAll('dialog.vd-production')].at(-1);
    const model=dialog.querySelector('#vp-quality'),parts=dialog.querySelector('#vp-parts');
    if(model.value!=='standard')throw Error('FT should be opt-in');
    model.value='hq';parts.value='6';parts.dispatchEvent(new Event('change'));
    if(!model.disabled||model.value!=='standard')throw Error('6s');
    parts.value='2';parts.dispatchEvent(new Event('change'));
    if(model.disabled)throw Error('2 FT');
    dialog.close();dialog.remove();
    const stems=await test.vdEngine(c,'2',new AbortController().signal,'hq');
    if(stems.length!==2||stems[0].channels[0].length!==48000)throw Error('stems');
    for(let ch=0;ch<2;ch++)for(let i=0;i<a.length;i++){
     const err=stems[0].channels[ch][i]+stems[1].channels[ch][i]-a[i]*(ch?.65:1);
     if(!(Math.abs(err)<1e-5))throw Error('stereo sum '+i+' '+err);
    }
    return 'HTTP • audio to MIDI • stems';
   }));
  }
  const dlg=p.locator('.vd-production');
  for(const tab of ['groove','takes','pitch','stems','mpe','follow','lanes','capture','write','print','freeze','edit']){
   await dlg.locator('[data-tab="'+tab+'"]').click();
   if(tab==='write'){
    await dlg.locator('#vp-op').selectOption('progression');
    assert.match(await dlg.locator('[role=status]').innerText(),/notas/);
    await dlg.locator('#vp-degrees').fill('9');
    assert.equal(await dlg.locator('.vp-error').count(),1);
    await dlg.locator('#vp-degrees').fill('1 4 5');
   }
   assert.ok(await dlg.locator('h2').innerText());
   assert.equal(await dlg.locator('.vp-error').count(),0,tab);
  }
  await p.setViewportSize({width:390,height:820});
  if(await dlg.evaluate(d=>d.scrollWidth>d.clientWidth+1))throw Error('mobile overflow');
  await p.setViewportSize({width:1440,height:920});
  await dlg.locator('#vp-layer1').uncheck();
  await dlg.locator('#vp-amount').fill('3');
  if(process.env.VD_SCREEN)await dlg.screenshot({path:process.env.VD_SCREEN});
  await dlg.locator('.vp-go').click();
  await settle(p);
  console.log(await p.evaluate(async()=>{
   const check=(v,m)=>{if(!v)throw Error(m);};
   const P=test.P(),src=P.clips.find(c=>c.id==='labmidi');
   check(src.notes[0].p===63&&P.clips.find(c=>c.id==='locked').notes[0].p===60,'lock');
   test.recordCaptureNote(70,100,'live',2);test.captureExpression(178,[74,87]);test.recordCaptureNoteOff('live',32);
   test.captureMidiToClip();
   const last=P.clips.at(-1);
   check(last.midiExpression?.[0]?.status===178&&last.notes[0].releaseVelocity===32,'capture');
   P.bars=1;
   const a=Float32Array.from({length:24000},(_,i)=>Math.sin(i*.13)*.2);
   const audio=test.vdNewPrint('Sine',[a,a],48000,0),ti=audio.track,t=P.tracks[ti];
   audio.takes=[{assetId:audio.assetId,name:'1'},{assetId:audio.assetId,name:'2'}];
   t.devices=[test.makeDefaultDevice('eq8'),test.makeDefaultDevice('eq8')];
   const opts={mode:'freeze',through:1,tail:0,sr:48000};
   const render=async()=>{const {chans}=await test.renderMasterAudioBuffer(32,48000,{mode:'track',onlyTrackIdx:ti,range:'all',includeReturns:false});return chans[0].slice(0,24000);};
   const before=await render();
   await test.vdPrint(ti,opts,()=>{},new AbortController().signal);
   const print=test.currentPrints(P,true).get(ti);
   check(print?.through===1,'freeze');
   const after=await render();
   let peak=0,diff=0;
   before.forEach((v,i)=>{peak=Math.max(peak,Math.abs(v));diff=Math.max(diff,Math.abs(v-after[i]));});
   check(peak>.01&&diff<.001,'print '+peak+' diff '+diff);
   t.devices[0].on=!t.devices[0].on;
   check(!test.currentPrints(P,true).has(ti),'stale prefix');
   t.devices[0].on=!t.devices[0].on;
   t.devices[1].on=!t.devices[1].on;
   check(test.currentPrints(P,true).has(ti),'downstream edit');
   const snap=JSON.parse(JSON.stringify([t,P.clips.find(c=>c.track===ti)]));
   const pkg=await VigilioDAW.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   if(!pkg.ok)throw Error(pkg.error);
   const loaded=await VigilioDAW.loadProjectPackage(new File([pkg.blob],'lab.vdawpack'),{quiet:true});
   if(!loaded.ok)throw Error(loaded.error);
   const reopened=test.P(),entry=test.currentPrints(reopened,true).get(ti);
   if(!entry){
    const changes=[reopened.tracks[ti],reopened.clips.find(c=>c.track===ti)].map((obj,i)=>Object.entries(obj).filter(([key,v])=>JSON.stringify(snap[i][key])!==JSON.stringify(v)));
    throw Error(JSON.stringify([reopened.tracks[ti].frozenAssetIds,reopened.tracks[ti].frozen,changes]).slice(0,910));
   }
   check(entry?.through===1&&reopened.clips.find(c=>c.id===src.id).followAction.enabled,'roundtrip');
   await window.testUnfreeze(ti);test.vdProduction('takes',reopened.clips.find(c=>c.id===audio.id));
   return {peak,diff,ti};
  }));
  await dlg.locator('#vp-take').selectOption('1');
  await dlg.locator('.vp-go').click();
  await settle(p);
  console.log(await p.evaluate(async()=>{
   const P=test.P(),ti=P.tracks.findIndex(t=>t.name==='Sine'),t=P.tracks[ti];
   if(!P.clips.some(c=>c.track===ti&&c.compRegions?.[0].takeIdx===1))throw Error('comp');
   const check=(v,m)=>{if(!v)throw Error(m);};
   await test.vdPrint(ti,{mode:'freeze',through:1,tail:0,sr:48000},()=>{},new AbortController().signal);
   const print=test.currentPrints(P,true).get(ti);
   test.vdFlattenPrint(ti,print);
   check(t.devices.length===1&&P.clips.some(c=>c.track===ti&&c.assetId===print.assetId),'flatten');
   test.vdProduction('takes',P.clips.find(c=>c.track===ti));
   return 'package • comp • unfreeze • flatten';
  }));
  await dlg.locator('#vp-close').click();
  console.log(await p.evaluate(async()=>{
   const P=test.P(),c=P.clips.find(c=>c.id==='labmidi'),ti=c.track;
   const next=P.clips.find(c=>c.id==='locked');
   P.scenes=[{name:'One',slots:[],slotClips:{}},{name:'Two',slots:[],slotClips:{}}];
   c.len=.25;
   c.followAction={enabled:true,loops:1,weight:100,a:'next',b:'repeat',seed:18};
   c.clipLanes={vol:{mode:'absolute',linked:true,values:[0,.9,0]}};
   test.setSessionSlotClip(ti,0,c.id);test.setSessionSlotClip(ti,1,next.id);
   test._sessActiveClips.set(ti,c.id);test._sessStoppedTracks.delete(ti);
   await test.startSessionPlayback();
   const strip=test.playbackState.activeTrackNodes[ti];
   if(!strip?.clipBindings?.bindings?.length||!strip.modSources?.size)throw Error('no session bindings');
   await new Promise(resolve=>setTimeout(resolve,900));
   const id=test._sessActiveClips.get(ti);
   test.stopPlayback(false);
   if(id!==next.id)throw Error('follow failed '+id);
   return 'Session • clip modulation • next';
  }));
  console.log(await p.evaluate(async()=>{
   const P=test.P(),c=P.clips.find(c=>c.id==='labmidi'),ti=c.track,t=P.tracks[ti];
   P.clips=P.clips.filter(x=>x.track!==ti||x.id===c.id);
   t.devices=[test.makeDefaultDevice('eq8'),test.makeDefaultDevice('eq8')];
   t.solo=false;t.mute=false;
   c.sessionOnly=false;c.len=1;c.notes=[{p:64,v:114,s:0,d:7}];
   const render=async()=>{const {chans}=await test.renderMasterAudioBuffer(32,48000,{mode:'track',onlyTrackIdx:ti,range:'all',includeReturns:false});return Math.max(...chans[0].slice(0,24000).map(Math.abs));};
   c.clipLanes={vol:{mode:'absolute',linked:true,values:[0,0]}};
   const silent=await render();
   if(silent>.00001)throw Error('clip automation '+silent);
   delete c.clipLanes;
   const dry=await render();
   if(!(dry>.001))throw Error('dry '+dry);
   await test.vdPrint(ti,{mode:'freeze',through:1,tail:.5,sr:48000},()=>{},new AbortController().signal);
   const peak=await render();
   if(!test.currentPrints(P,true).has(ti)||!(peak>.001)||Math.abs(20*Math.log10(peak/dry))>1)throw Error('instrument freeze '+peak+'/'+dry);
   return {silent,dry,peak};
  }));
  assert.deepEqual(errors,[]);
 }finally{engine?.kill();await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
