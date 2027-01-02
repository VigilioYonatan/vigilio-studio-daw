// Isolated Chromium, in-memory fixtures. No user projects or system microphone.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium,openStudio,settle,errors}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch({args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(browser,1440,900,false);
  p.setDefaultTimeout(10000);
  const root=path.resolve(__dirname,'..');
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace('window.VigilioDAW={',
   'window.qa={buildTemplate,scheduleAutosave,syncAfterStateChange,copySelectedClips,copySelectedNotes,trackYOffsets,tabCollect,tabInsert,tabOffer};window.VigilioDAW={');
  await p.context().route('**/*',r=>{
   const u=new URL(r.request().url()),file=path.resolve(root,'.'+u.pathname);
   if(u.origin!=='http://127.0.0.1')return r.abort();
   if(u.pathname==='/')return r.fulfill({body:html,contentType:'text/html;charset=utf-8'});
   return file.startsWith(root+path.sep)&&fs.existsSync(file)?r.fulfill({path:file}):r.abort();
  });
  await p.route('http://127.0.0.1/',r=>r.fulfill({body:html,contentType:'text/html;charset=utf-8'}));
  await p.reload();await p.waitForSelector('.vpt-tab');
  await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  const act=fn=>p.evaluate('('+fn.toString()+')(VigilioDAW,VigilioDAW.projects,qa)');
  const ready=()=>p.waitForFunction(()=>!VigilioDAW.projects.busy);
  const accept=async()=>{await p.click('.vpt-go');await ready();await settle(p)};
  const [src,dst]=await act(async(a,w,x)=>{
   async function blank(name){
    const project=x.buildTemplate('empty_master');project.name=name;
    await a.loadProjectFile(new File([JSON.stringify(project)],name+'.vdaw.json'));
    return w.active;
   }
   const dst=await blank('B');
   a.addTrack('audio');a.addTrack('drum');a.addTrack('serum');
   const b=a.getProject();
   b.bpm=120;b.clips=[{id:'base',kind:'midi',track:2,name:'Base',start:3,len:1,notes:[]}];
   x.scheduleAutosave();
   const src=await blank('A');
   a.addTrack('audio');a.addTrack('drum');a.addTrack('serum');a.addTrack('bus');
   const q=a.getProject(),ui=a.getUIState(),channels=[Float32Array.from({length:96000},(_,i)=>.2*Math.sin(i*.09))];
   channels.push(channels[0].slice());
   a.getMediaPool().set('st',{id:'st',sr:48000,name:'Signal.wav',channels,duration:2,bits:32,peaks:a.computePeaks(channels,1024)});
   q.bpm=120;q.tracks[0].automation={vol:[{bar:0,v:.2},{bar:1,v:.8}]};
   q.tracks[2].busId=q.tracks[3].id;
   q.drumRacks[q.tracks[1].id][0].wavAssetId='st';
   q.clips=[{id:'signal',kind:'audio',name:'Sample',start:0,len:1,track:0,assetId:'st',rate:1,gain:1,fadeIn:0,fadeOut:0},
    {id:'motif',kind:'midi',track:2,name:'MIDI',start:1,len:1,notes:[{s:0,d:2,p:60,v:87},{s:6,d:3,p:65,v:75}]}];
   ui.selTrack=0;ui.selClips=new Set(['signal']);x.syncAfterStateChange();x.scheduleAutosave();
   x.copySelectedClips();
   if(!w.foreign()&&w.active===src)await w.activate(dst);
   await w.sleep(src);
   return [src,dst];
  });
  await p.keyboard.press('Control+v');
  await p.keyboard.press('Escape');await ready();
  assert.equal(await act(a=>a.getProject().clips.length),1);
  await p.keyboard.press('Control+v');
  await p.selectOption('.vpt-dialog select[name=target]','0');await accept();
  await act(async(a,w)=>{
   const q=a.getProject(),clip=q.clips.find(c=>c.kind==='audio'),asset=a.getMediaPool().get(clip?.assetId);
   if(!asset||asset.id==='st'||asset.channels[0][88]!==Math.fround(.2*Math.sin(.09*88)))throw Error('media transfer');
   a.undo();if(a.getProject().clips.length!==1)throw Error('undo');
   a.redo();if(a.getProject().clips.length!==2)throw Error('redo');
   await a.flushAutosaveNow();
  });
  const activate=async id=>{await p.evaluate(id=>VigilioDAW.projects.activate(id),id);await settle(p)};
  await activate(src);
  await act((a,w,x)=>{
   const ui=a.getUIState();ui.selTrack=2;ui.selClips=new Set(['motif']);ui.selNotes=new Set([1]);
   x.copySelectedNotes();
  });
  await activate(dst);
  await act(a=>{a.getUIState().selClips=new Set(['base']);a.getUIState().selTrack=2});
  await p.keyboard.press('Control+v');await p.fill('dialog [name=pitch]','2');await accept();
  assert.equal(await act(a=>a.getProject().clips.find(c=>c.id==='base').notes[0].p),67);
  console.log('Ctrl+C/V · PCM, Undo/Redo and transposed note OK');
  await activate(src);
  const rect=await act((a,w,x)=>{
   const ui=a.getUIState();ui.selClips=new Set(['signal']);ui.selTrack=0;
   x.syncAfterStateChange();
   const r=document.querySelector('#vdArrStage').getBoundingClientRect();
   return [r.left+a.getProject().zoom*.5,r.top+x.trackYOffsets().ys[0].y+32];
  });
  const b=await p.locator('[data-project="'+dst+'"]').boundingBox();
  const drag=async()=>{
   await p.mouse.move(...rect);await p.mouse.down();
   await p.mouse.move(b.x+b.width/2,b.y+10,{steps:6});
   await p.waitForFunction(id=>VigilioDAW.projects.active===id&&!VigilioDAW.projects.busy,dst);
  };
  await drag();await p.keyboard.press('Escape');await p.mouse.up();
  await p.waitForFunction(id=>VigilioDAW.projects.active===id&&!VigilioDAW.projects.busy,src);
  await drag();await p.mouse.up();await accept();
  assert.equal(await act(a=>a.getProject().clips.length),3);
  console.log('Canvas drag, Escape, tab hover and copy OK');
  await activate(src);
  await act((a,w,x)=>{
   const u=a.getUIState();u.selTrack=3;
   const group=x.tabCollect('track');if(group.project.tracks.length!==2)throw Error('bus members');
   u.arrRange={startBar:.25,endBar:.75};
   const s=x.tabCollect('section');
   if(s.project.clips[0].len!==.5||s.project.clips[0].start||s.project.tracks[0].automation.vol[1].bar!==.5)throw Error('range');
   u.arrRange=null;u.selTrack=1;u.activePad=0;w.copy('pad');
  });
  await activate(dst);await act(a=>{const u=a.getUIState();u.selTrack=1;u.activePad=1});
  await p.keyboard.press('Control+v');await accept();
  assert(await act(a=>{const q=a.getProject();return a.getMediaPool().has(q.drumRacks[q.tracks[1].id][1].wavAssetId)}));
  await act((a,w)=>{void w.reference(w.list().find(t=>t.name==='A').id)});
  await p.click('.vpt-go');
  await p.waitForSelector('dialog[open] [data-take]:enabled',{timeout:20000});
  await p.locator('dialog[open] [data-take]').first().click();
  console.log('Reference',await p.locator('dialog[open] [data-info]').innerText());
  await p.click('dialog[open] [data-close]');await ready();await settle(p);
  const popup=p.waitForEvent('popup');
  await act((a,w)=>{void w.detach(w.active)});
  const q=await popup;q.on('pageerror',e=>errors.push(e.message));
  await q.waitForSelector('.vpt-tab');
  const fork=await q.evaluate(()=>[VigilioDAW.projects.active,VigilioDAW.getProject().name,VigilioDAW.getProject().clips.length]);
  assert.notEqual(fork[0],dst);assert.equal(fork[2],3);assert.match(fork[1],/Copia/);
  await q.evaluate(()=>VigilioDAW.startPlayback());
  assert(await q.evaluate(()=>VigilioDAW.getPlaybackState().playing));
  await act(a=>a.startPlayback());
  assert.equal(await act(a=>a.getPlaybackState().playing),false);
  await q.evaluate(async id=>{
   const a=VigilioDAW;
   await a.projects.activate(id);
   a.getProject().name='A · revisada';qa.scheduleAutosave();
   if(!(await a.flushAutosaveNow()).committed)throw Error('second window save');
  },src);
  await assert.rejects(()=>activate(src),/otra ventana/);
  assert.equal(await act((a,w)=>w.active),dst);
  await q.close();
  await p.click('.vd-projects [aria-label="Recuperar espacio de trabajo"]');
  await p.uncheck('dialog input[name="'+src+'"]');await accept();
  assert(!(await act((a,w)=>w.list())).some(t=>t.id===src));
  console.log('Window fork, exclusive transport, recovery selection OK');
  await activate(src);
  assert.equal(await act(a=>a.getProject().name),'A · revisada');
  console.log('Exclusive write and latest saved revision after closing the second window OK');
  await act(async(a,w,x)=>{
   const u=a.getUIState(),p=a.getProject();
   u.selTrack=0;
   const t=p.tracks[0];
   t.devices=[{type:'convolver',id:'ir',params:{assetId:'st',irRightId:'st'},on:false}];
   const fx=x.tabCollect('fx'),lane=x.tabCollect('automation');
   u.selTrack=2;const synth=x.tabCollect('sound');
   u.selTrack=3;const group=x.tabCollect('track');
   u.selTrack=1;const rack=x.tabCollect('track');
   u.arrRange={startBar:.25,endBar:.75};const section=x.tabCollect('section');u.arrRange=null;
   await w.activate(w.list().find(t=>t.name==='B').id);
   const b=a.getProject();
   u.selTrack=0;
   x.tabInsert(fx,{});
   const ir=b.tracks[0].devices.at(-1);
   if(!a.getMediaPool().has(ir.params.assetId)||ir.params.assetId==='st'||ir.params.irRightId!==ir.params.assetId)throw Error('lost IR '+JSON.stringify([ir,fx.project.tracks[0].devices,Array.from(fx.pool.keys()),Array.from(a.getMediaPool().keys())]).slice(0,900));
   x.tabInsert(lane,{bar:3});
   if(b.tracks[0].automation.vol[1]?.bar!==3)throw Error('automation position');
   x.tabInsert(synth,{fx:false});
   if(!b.serumStates[b.tracks.at(-1).id])throw Error('missing synth sound');
   x.tabInsert(group,{bar:5});
   if(b.tracks.at(-2).busId!==b.tracks.at(-1).id||b.clips.at(-1).start!==5)throw Error('group routing');
   x.tabInsert(rack,{});
   if(!a.getMediaPool().has(b.drumRacks[b.tracks.at(-1).id][0].wavAssetId))throw Error('drum kit');
   b.bpm=180;
   x.tabInsert(section,{bar:7,fx:false,warp:false});
   const clip=b.clips.at(-1);
   if(clip.start!==6||clip.len!==.75||clip.offset!==.375)throw Error('sample offset across BPM '+JSON.stringify(clip));
   x.tabInsert(section,{bar:8,warp:true});
   const warped=b.clips.at(-1);
   if(warped.len!==.5||!warped.warp||warped.sourceBpm!==120)throw Error('warp');
   const before=b.clips.length;
   try{x.tabInsert(group,{bar:1,pitch:90})}catch{}
   if(before!==b.clips.length)throw Error('unsafe partial paste');
   await a.flushAutosaveNow();
   const id=w.active;
   await w.activate('main');await w.sleep(id);await w.activate(id);
   const m=a.getMediaPool();
   if(!m.has(ir.params.assetId)||!m.has(clip.assetId)||!m.has(warped.assetId))throw Error('media after hibernation');
   if(!w.resources().switchCount)throw Error('metrics');
  });
  console.log('FX + stereo IR, automation, preset, group routing, Drum Rack, offsets, Warp and hibernation OK');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e,errors);process.exitCode=1});
