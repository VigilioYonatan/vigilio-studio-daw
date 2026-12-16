// Isolated Chromium regression tests. All test hooks live in this page only.
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(browser,1440,900,false);
  const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
   'window.testStudio={playbackState,UI,drawAll,vdBindLinkedMidi,visitRollGhosts,getVisiblePitches,launchSessionScene,triggerVInstNote,MediaPool,buildNativeDeviceBody,pcmClipFrames,expandClipNotesForLength};window.VigilioDAW={');
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.testStudio);
  await p.waitForTimeout(450);
  await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  await p.evaluate(()=>{
   const q=VigilioDAW.getProject();
   Object.assign(q,{bars:96,zoom:80,loopStart:4,loopEnd:8,loopOn:true,snap:.25});
   testStudio.drawAll();
  });
  await settle(p);
  const sc=p.locator('#vdTimelineScroll'),r=await sc.boundingBox();
  const drag=async(from,to,y)=>{
   await p.mouse.move(r.x+from,r.y+y);await p.mouse.down();
   await p.mouse.move(r.x+to,r.y+y,{steps:5});await p.mouse.up();await settle(p);
  };
  const loop=()=>p.evaluate(()=>{const q=VigilioDAW.getProject();return [q.loopStart,q.loopEnd]});
  await drag(500,340,12);
  assert.deepEqual(await loop(),[2,6]);
  await drag(490,570,12);
  assert.deepEqual(await loop(),[2,7]);
  await p.keyboard.press('Shift+ArrowRight');assert.deepEqual(await loop(),[2.25,7.25]);
  await p.mouse.click(r.x+240,r.y+23,{button:'right'});
  assert.match(await p.locator('#vdCtxMenu').innerText(),/Iniciar loop/);
  await p.locator('#vdCtxMenu button').filter({hasText:'Tempo y compás'}).click({timeout:2500});
  assert.equal(await p.locator('#vdTpBarLbl').innerText({timeout:2500}),'4');
  await p.click('#vdTpCloseBtn',{timeout:2500});
  await p.evaluate(()=>{
   const start=document.getElementById('vdLoopStart');start.value=100;start.dispatchEvent(new Event('change'));
  });
  assert.deepEqual(await loop(),[7,7.25]);
  assert.equal(await p.locator('#vdLoopEnd').inputValue(),'8.25');
  await p.evaluate(()=>{
   const end=document.getElementById('vdLoopEnd');end.value=10;end.dispatchEvent(new Event('change'));
  });
  assert.deepEqual(await loop(),[7,9]);
  const ghost=await p.evaluate(()=>{
   const q=VigilioDAW.getProject(),t=testStudio;
   const c={id:'active',kind:'midi',name:'Phrase',track:1,start:2,len:1,notes:[{p:60,s:0,d:2,v:100},{p:67,s:8,d:3,v:90}]};
   const g={...c,id:'guide',track:2,start:2.5,len:1,loopClip:true,loopLen:.25,notes:[{p:62,s:0,d:2,v:94}]};
   q.clips=[c,g,{...g,id:'later',start:10}];
   t.UI.selTrack=1;t.UI.selClips=new Set([c.id]);t.drawAll();
   const found=[];t.visitRollGhosts(c,-2,(pitch,start)=>found.push([pitch,start]));
   document.getElementById('vdPrFoldBtn').dispatchEvent(new MouseEvent('click',{shiftKey:true}));
   return [found,t.getVisiblePitches(c)];
  });
  assert.deepEqual(ghost,[[[62,8],[62,12]],[67,60]]);
  await p.evaluate(()=>{
   const t=testStudio;
   document.getElementById('vdTabDevRoll').click();
   Object.assign(t.UI,{prStepW:20,prGrid:.0625,prGridAdaptive:false});
   t.drawAll();
  });
  await settle(p);
  const pr=await p.locator('#vdRollRuler').boundingBox();
  const changeLength=async (from,to)=>{
   await p.mouse.move(pr.x+from,pr.y+9);await p.mouse.down();
   await p.mouse.move(pr.x+to,pr.y+9,{steps:5});await p.mouse.up();await settle(p);
  };
  await changeLength(331,411);
  assert.equal(await p.evaluate(()=>VigilioDAW.getProject().clips[0].len),1.25);
  await changeLength(411,331);
  assert.equal(await p.evaluate(()=>VigilioDAW.getProject().clips[0].len),1);
  await drag(237,317,116);
  assert.deepEqual(await p.evaluate(()=>{const c=VigilioDAW.getProject().clips[0];return [c.len,testStudio.expandClipNotesForLength(c).length]}),[2,2]);
  await p.evaluate(()=>{
   const q=VigilioDAW.getProject(),c=q.clips[0];
   c.midiLink='shared';c.midiExpression=[{bar:.25,status:176,data:[1,100]}];
   q.clips.push({...c,id:'sibling',start:12});testStudio.vdBindLinkedMidi(q);
  });
  await p.mouse.move(r.x+164,r.y+116);await p.mouse.down();
  await p.mouse.move(r.x+84,r.y+116,{steps:5});await settle(p);
  assert.equal(await p.evaluate(()=>VigilioDAW.getProject().clips[0].start),1);
  await p.keyboard.press('Escape');await p.mouse.up();await settle(p);
  assert.deepEqual(await p.evaluate(()=>{const clips=VigilioDAW.getProject().clips;return [clips[0].start,clips[0].notes===clips[3].notes]}),[2,true]);
  await drag(164,84,116);
  assert.deepEqual(await p.evaluate(()=>{const q=VigilioDAW.getProject(),c=q.clips[0];return [c.start,c.len,c.notes[0].s,c.midiExpression[0].bar,q.clips[3].notes[0].s]}),[1,3,16,1.25,0]);
  await p.evaluate(()=>{
   const c=VigilioDAW.getProject().clips[0];
   Object.assign(c,{loopClip:true,loopLen:.5,len:2,notes:[{s:0,d:2,p:60,v:100}],midiExpression:[{bar:.25,status:176,data:[1,100]}]});
   testStudio.drawAll();
  });
  await p.mouse.click(r.x+130,r.y+116,{button:'right'});
  await p.locator('#vdCtxMenu button').filter({hasText:'Convertir repeticiones'}).click({timeout:2500});
  await drag(237,317,116);
  assert.deepEqual(await p.evaluate(()=>{const c=VigilioDAW.getProject().clips[0];return [c.len,c.loopClip,c.notes.map(n=>n.s),c.midiExpression.map(e=>e.bar)]}),[3,false,[0,8,16,24],[.25,.75,1.25,1.75]]);
  await p.evaluate(()=>{
   const q=VigilioDAW.getProject();
   for(let i=0;i<24;i++)q.tracks.push({...q.tracks[1],id:'extra'+i});
   testStudio.drawAll();
  });
  await sc.evaluate(el=>el.scrollTo(720,840));await settle(p);
  const box=await p.locator('#vdArrRuler').boundingBox();
  assert.ok(Math.abs(box.y-r.y)<1&&Math.abs(box.x-r.x)<1,JSON.stringify(box));
  await p.mouse.move(r.x+240,r.y+22);
  assert.match(await p.locator('#vdArrTimeTip').textContent(),/13\.1/);
  await p.mouse.click(r.x+240,r.y+22);
  assert.equal(await p.evaluate(()=>testStudio.playbackState.posBar),12);
  console.log('Loop handles, sticky seek, context menu, MIDI extension, Fold and Ghost OK');
  const probes=await p.evaluate(async()=>{
   const {MediaPool,triggerVInstNote,buildNativeDeviceBody,pcmClipFrames}=testStudio;
   const sr=48000,id='probe',buf=Float32Array.from({length:sr},(_,i)=>.4*Math.sin(Math.PI*2*i*(i<sr*.5?400:i<sr*.9?800:1600)/sr));
   const asset={id,name:'tone',sr,channels:[buf],duration:1};MediaPool.set(id,asset);
   const output=[];
   for(const [trim,elapsed,dur,loopOn] of [[0,0,.4],[0,.6,.4],[.9,0,.4],[0,0,.02],[0,1.1,.4],[0,1.1,.4,true]]){
    const ctx=new OfflineAudioContext(2,sr,sr);
    const tr={id:'probe',kind:'vinst',pluginId:'vsampler',pluginParams:{attack:2,decay:80,sustain:100,release:30,loopOn:!!loopOn,loopXfadeMs:0,gain:100,useStarter:false,zones:[{assetId:id,rootMidi:60,loKey:60,hiKey:60,velLo:1,velHi:127,trimStartPct:trim,trimEndPct:1,loopStartPct:.5,loopEndPct:.8}]}};
    triggerVInstNote(ctx,tr,60,127,0,dur,ctx.destination,{elapsed,offline:true});
    const y=(await ctx.startRendering()).getChannelData(0);
    if(!y.every(Number.isFinite))throw Error('Invalid samples');
    const n=Math.round((dur<.03?.07:.01)*sr);let z=0;
    for(let i=n;i<n+sr*.025;i++)if(y[i]<0&&y[i+1]>=0&&y[i]<-1e-5)z++;
    output.push(z*40);
   }
   const eq=t=>buildNativeDeviceBody({id:'check',type:'eq8',params:{sel:0,bands:[{on:true,t,f:1000,q:1,g:0}]}});
   return {output,shelf:eq('highshelf').includes('Q fija'),peak:eq('peaking').includes('data-eqq'),tail:pcmClipFrames(asset,{start:0},1.5,2,1).from};
  });
  assert.deepEqual(probes,{output:[400,800,1600,0,0,800],shelf:true,peak:true,tail:48000});
  console.log('Sampler seek, loop wrap, trim, short gates, EQ controls and silent tail OK');
  await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.testStudio);
  await p.waitForTimeout(400);
  await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  await p.evaluate(()=>testStudio.launchSessionScene(0));
  await p.waitForFunction(()=>testStudio.playbackState.sessionMode,null,{timeout:12000});
  await p.click('#vdSessionReturn');
  await p.waitForFunction(()=>!testStudio.playbackState.sessionMode&&testStudio.playbackState.playing,null,{timeout:12000});
  assert.ok(await p.locator('#vdSessionReturn').isHidden());
  assert.deepEqual(errors,[]);console.log('Session to Arrangement OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
