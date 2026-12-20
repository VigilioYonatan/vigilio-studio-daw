// node tools/test-instrument-start.cjs (Chromium). No audio files or physical MIDI ports needed.
const assert=require('node:assert/strict');
const {chromium,errors,openStudio,settle}=require('./studio-test-page.cjs');

function mockMidi(){
 const inputs=new Map(['keys','loop'].map(id=>[id,{id,name:id,state:'connected'}]));
 window.ports={inputs};
 Object.defineProperty(navigator,'requestMIDIAccess',{value:async()=>window.ports});
 window.sendMidi=(id,...data)=>{
  const port=inputs.get(id);
  return port?.onmidimessage?.({currentTarget:port,data});
 };
}
async function setup(page){
 await page.evaluate(async()=>{
  VigilioDAW.loadTemplate('empty_master');
  await s3SerumApi.ensureAudio();
  const samples=new Float32Array(2048);
  window.readPeak=()=>{
   const {anL,anR}=__vdUtilApi.getChain();
   let peak=0;
   for(const an of [anL,anR]){
    an.getFloatTimeDomainData(samples);
    for(const sample of samples)peak=Math.max(peak,Math.abs(sample));
   }
   return peak;
  };
 });
 await settle(page);
}
const click=async(page,selector)=>{
 await page.locator(selector).first().evaluate(el=>el.click());
 await settle(page);
};
const project=page=>page.evaluate(()=>VigilioDAW.getProject());
const heard=page=>page.waitForFunction(()=>readPeak()>.001,null,{timeout:2500});
const silent=async(page,ms=180)=>{
 const result=await page.evaluate(async ms=>{
  const until=performance.now()+ms;
  let peak=0,active=false;
  do{
   peak=Math.max(peak,readPeak(),s3SerumApi.liveRms);
   active||=vdLiveTelemetry.hasAnyManual()||window.__vdPlaying;
   await new Promise(done=>requestAnimationFrame(done));
  }while(performance.now()<until);
  return {active,peak};
 },ms);
 assert.ok(!result.active&&result.peak<1e-5,'Unexpected voice or audio '+JSON.stringify(result));
};
const stop=async page=>{
 await click(page,'#vdStopBtn');
 await page.waitForTimeout(500); // Release, returns and analyser window
 await silent(page);
};
const firstPoint=page=>page.evaluate(()=>{
 const canvas=document.getElementById('vdRollCanvas'),r=canvas.getBoundingClientRect();
 const x=r.left+10,y=r.top+(96-61+.5)*r.height/73;
 return {x,y,visible:document.elementFromPoint(x,y)===canvas};
});
async function checkSynth(page){
 await click(page,'#vdAddSerumBtn');
 await click(page,'#vdTabDevSerum');
 const initial=await page.evaluate(()=>s3SerumApi.exportState());
 const {patch:p}=initial;
 assert.deepEqual([p.Aon,p.Auni,p.Apos,p.Bon,p.Con,p.subOn,p.noiseOn,p.F1on,p.F2on],[1,1,67,0,0,0,0,0,0]);
 assert.deepEqual(initial.fxChain,[]);
 assert.deepEqual(initial.routes,[]);
 const tr=(await project(page)).tracks[0];
 assert.equal(tr.parameterPresetId,'init');
 assert.deepEqual([tr.sendA,tr.sendB],[0,0]);
 assert.equal(tr.devices.find(d=>d.type==='midifx').params.scale,'off');
 assert.ok(tr.devices.every(d=>d.type==='midifx'||!d.on));
 await silent(page);
 const frames=()=>page.evaluate(()=>['s3s_envActiveDisplay','s3s_s2LfoEditor'].map(id=>document.getElementById(id).toDataURL()));
 const still=await frames();
 await silent(page,315);
 assert.deepEqual(await frames(),still);
 for(const reset of ['button','list']){
  await click(page,'[data-vdp="lead"]');
  assert.equal(await page.evaluate(()=>s3SerumApi.patch.Auni),7);
  if(reset==='button')await click(page,'#s3s_init');
  else await page.selectOption('#s3s_presets','0');
  assert.deepEqual(await page.evaluate(()=>s3SerumApi.exportState()),initial);
  assert.equal((await project(page)).tracks[0].parameterPresetId,'init');
  await silent(page);
 }
 assert.equal((await project(page)).clips.length,0);
 console.log('Empty Synth, factory INIT, preset menu and idle modulation OK');
}
async function checkMidi(page){
 const send=(...args)=>page.evaluate(args=>sendMidi(...args),args);
 const input=async value=>page.locator('#vdMidiInputPort').evaluate((el,value)=>{
  el.value=value;el.dispatchEvent(new Event('change'));
 },value);
 await input('port:keys');
 await send('loop',144,64,110);
 await silent(page);
 for(let n=0;n<2;n++){
  await send('keys',144,62,110);
  await heard(page);
  await send('keys',176,64,127);
  await send('keys',128,62,0);
  assert.ok(await page.evaluate(()=>vdLiveTelemetry.hasAnyManual()));
  await stop(page);
 }
 await send('keys',144,61,108);
 await heard(page);
 await send('keys',145,61,108);
 await send('keys',176,123,0);
 assert.ok(await page.evaluate(()=>vdLiveTelemetry.hasAnyManual()),'All Notes Off crossed MIDI channels');
 await input('off');
 await send('keys',145,62,108);
 await page.waitForTimeout(500);
 await silent(page);
 await input('all');
 await send('loop',144,69,108);
 await heard(page);
 await page.evaluate(()=>{ports.inputs.delete('loop');ports.onstatechange();});
 await page.waitForTimeout(500);
 await silent(page);
 console.log('MIDI input filter, sustain, repeated key after Stop, channel isolation and disconnect OK');
}
async function checkRoll(page,touch=false){
 await click(page,'#vdTabDevRoll');
 assert.ok(await page.locator('#vdPrCreateBtn').isVisible());
 assert.ok(!await page.locator('#vdPrPlayBtn').isVisible());
 const {x,y,visible}=await firstPoint(page);
 assert.ok(visible,'C#4 outside the empty roll');
 if(touch){
  await page.touchscreen.tap(x,y);
  assert.equal((await project(page)).clips.length,0);
  await page.locator('#vdPrDrawBtn').tap();
  await page.touchscreen.tap(x,y);
 }else await page.mouse.dblclick(x,y);
 await heard(page);
 const clips=(await project(page)).clips;
 assert.equal(clips.length,1);
 assert.deepEqual(clips[0].notes.map(n=>n.p),[61]);
 await page.evaluate(()=>VigilioDAW.undo());
 await settle(page);
 assert.equal((await project(page)).clips.length,0,'First gesture should undo as a unit');
 if(touch)return;
 await page.locator('#vdPrCreateBtn').click();
 await page.waitForTimeout(420);
 assert.deepEqual((await project(page)).clips[0].notes,[]);
 await page.locator('#vdPrPlayBtn').click();
 await silent(page);
 await page.selectOption('#vdPrRoot','0');
 await page.selectOption('#vdPrScale','major');
 const pt=await firstPoint(page);
 await page.mouse.dblclick(pt.x,pt.y);
 await page.waitForTimeout(470);
 await page.locator('#vdPrPlayBtn').click();
 await heard(page);
 await stop(page);
 await page.locator('#vdPrFoldBtn').click();
 await settle(page);
 const colors=()=>page.evaluate(()=>{
  const grid=document.getElementById('vdRollCanvas'),keys=document.getElementById('vdRollKeys');
  const count=grid.height/14;
  // C7..C1, C major plus the C#4 written outside the scale.
  const row=22,y=row*14+7;
  const at=(el,x,y)=>[...el.getContext('2d').getImageData(x,y,1,1).data];
  return {count,key:at(keys,1,y),grid:at(grid,91,y),offScale:at(keys,1,y-14)};
 });
 const on=await colors();
 assert.equal(on.count,44);
 assert.notDeepEqual(on.key,on.offScale);
 await page.locator('#vdPrHighlightBtn').click();
 const off=await colors();
 assert.equal(off.count,on.count);
 assert.notDeepEqual(off.key,on.key);
 assert.notDeepEqual(off.grid,on.grid);
 assert.deepEqual((await project(page)).clips[0].notes.map(n=>n.p),[61]);
 console.log('First edit, single undo, empty clip, Play Clip, Fold and independent highlights OK');
}
async function checkDrawRecovery(page){
 await click(page,'#vdAddMidiBtn');
 await click(page,'#vdAddSerumBtn');
 await click(page,'[data-ts="1"]');
 await click(page,'#vdTabDevRoll');
 await page.selectOption('#vdPrGrid','0.5');
 await page.selectOption('#vdPrRoot','6');
 await page.selectOption('#vdPrScale','major');
 await page.locator('#vdPrDrawBtn').click();
 await page.locator('#vdPrScroll').evaluate(sc=>{
  const {left,top}=sc.getBoundingClientRect();
  for(let i=0;i<4;i++)sc.dispatchEvent(new WheelEvent('wheel',{ctrlKey:true,deltaY:-100,clientX:left,clientY:top}));
  sc.scrollLeft=0;
 });
 await settle(page);
 assert.equal(await page.locator('#vdPrRulerStub').textContent(),'181%');
 const {x,y,visible}=await firstPoint(page);
 assert.ok(visible);
 const notes=()=>page.evaluate(()=>VigilioDAW.getProject().clips.map(c=>[c.track,c.notes.map(n=>[n.p,n.s,n.d])]));
 const pixel=()=>page.evaluate(()=>{
  const canvas=document.getElementById('vdRollCanvas');
  return [...canvas.getContext('2d').getImageData(95,35*14+7,1,1).data];
 });
 const before=await pixel();
 await page.mouse.click(x+85,y);
 await heard(page);
 assert.notDeepEqual(await pixel(),before,'Paint must change the visible canvas');
 assert.deepEqual(await notes(),[[0,[]],[1,[[61,0,8]]]]);
 await page.evaluate(()=>VigilioDAW.undo());
 await settle(page);
 assert.deepEqual(await notes(),[[0,[]]]);
 assert.ok(await page.locator('#vdPrCreateBtn').isVisible(),'Undo must not select another track’s clip');
 await page.mouse.click(x+85,y);
 assert.deepEqual(await notes(),[[0,[]],[1,[[61,0,8]]]]);
 await page.locator('#vdPrPreviewBtn').click();
 await page.mouse.move(x+85,y-14);
 await page.mouse.down();
 await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
 await page.mouse.move(x+85,y+14);
 await page.mouse.up();
 assert.deepEqual(await notes(),[[0,[]],[1,[[61,0,8],[62,0,8]]]],'Blur must end painting');
 // A lost release on another control must not lock subsequent gestures.
 await page.evaluate(()=>document.getElementById('vdRollCanvas').addEventListener('pointerup',e=>e.stopPropagation(),{once:true}));
 await page.mouse.click(x+350,y);
 await page.mouse.click(x+350,y+14);
 assert.deepEqual((await notes())[1][1].slice(2),[[61,8,8],[60,8,8]]);
 const lane=await page.locator('#vdRollVelCanvas').boundingBox();
 await page.mouse.move(lane.x+8*39.8+2,lane.y+6);
 await page.mouse.down();
 await page.mouse.move(lane.x+8*39.8+2,lane.y+34);
 await page.mouse.up();
 const velocity=(await project(page)).clips[1].notes.at(-1).v;
 assert.ok(velocity>=50&&velocity<=54);
 await page.locator('#vdPrPreviewBtn').click();
 await click(page,'[data-tm="1"]');
 await page.waitForTimeout(500);
 await page.mouse.click(x+85,y+14);
 await page.waitForTimeout(100);
 assert.deepEqual((await notes())[1][1].at(-1),[60,0,8],'Mute must not disable MIDI editing');
 assert.match(await page.locator('#vdToast').innerText(),/Preescucha.*Desactiva M/);
 assert.ok(await page.evaluate(()=>readPeak()<.0001));
 await click(page,'[data-tm="1"]');
 assert.ok(await page.locator('#vdToast').isHidden());
 console.log('Draw at 181% / 1/2, visible notes, undo on track 2, lost release, velocity and muted editing OK');
}
async function checkSoloGuitar(page){
 await setup(page);
 await click(page,'#vdAddSerumBtn');
 await click(page,'[data-ts="0"]');
 await click(page,'[data-addvinst="vguitar"]');
 await click(page,'[data-viopenfloat]');
 for(const key of 'sdfg'){
  await page.waitForFunction(()=>readPeak()<.0001,null,{timeout:5000});
  await page.keyboard.down(key);
  await heard(page);
  await page.keyboard.up(key);
  const {tracks}=await project(page);
  assert.ok(tracks[0].solo&&!tracks[1].solo);
 }
 await click(page,'[data-pwin-close]');
 console.log('Floating V-Chicha Guitar S/D/F/G with Synth Solo intact OK');
}
async function checkMonitor(page){
 const message=()=>page.locator('#vdToast').innerText();
 const quietOutput=async()=>{
  // The analyser includes previously rendered buffers and post-gate FX tails.
  await page.waitForTimeout(145);
  await page.waitForFunction(()=>readPeak()<.0001,null,{timeout:2500});
  await page.waitForTimeout(80);
  assert.ok(await page.evaluate(()=>readPeak()<.0001),'Muted instrument reached the master');
 };
 await click(page,'#vdTabDevSerum');
 if(!await page.evaluate(()=>VigilioDAW.getUIState().focusTrackId))await click(page,'#vdMidiInPill');
 await page.keyboard.down('d');
 await heard(page);
 await click(page,'[data-tm="1"]');
 await page.waitForFunction(()=>s3SerumApi.getGraph()._vdLiveGate.gain.value===0,null,{timeout:500});
 await quietOutput();
 await click(page,'[data-tm="1"]');
 await heard(page);
 await page.keyboard.up('d');
 await page.waitForTimeout(500);
 await click(page,'[data-addvinst="vstrings"]');
 await click(page,'[data-viopenfloat]');
 await page.keyboard.down('d');
 await heard(page);
 assert.equal((await project(page)).tracks[1].solo,true);
 assert.doesNotMatch(await message(),/Solo \(S\)/);
 await page.keyboard.up('d');
 await click(page,'[data-ts="1"]');
 await page.keyboard.down('d');
 await heard(page);
 await page.keyboard.up('d');
 await click(page,'[data-pwin-close]');
 await click(page,'#vdAddBusBtn');
 await click(page,'#vdViewMixBtn');
 const busId=(await project(page)).tracks[3].id;
 await page.selectOption('[data-mxbus="2"]',busId);
 await click(page,'[data-tm="3"]');
 await page.evaluate(()=>VigilioDAW.selectTrack(2));
 await click(page,'#vdTabDevRoll');
 // The previous unmuted string note feeds the master delay and reverb.
 await page.waitForFunction(()=>readPeak()<1e-5,null,{timeout:4500});
 await page.locator('#vdRollKeys').click({position:{x:8,y:35*14+7}});
 await quietOutput();
 assert.match(await message(),/Preescucha.*Desactiva M en el bus/);
 assert.equal((await project(page)).tracks[3].mute,true);
 await click(page,'[data-tm="3"]');
 await page.locator('#vdRollKeys').click({position:{x:8,y:35*14+7}});
 await heard(page);
 console.log('Held Synth key, Solo through floating V-Andes Strings, bus mute and recovery OK');
}
async function checkOccupiedRoll(page){
 await page.evaluate(()=>{
  VigilioDAW.loadTemplate('empty_master');
  VigilioDAW.addTrack('serum');
  const clips=VigilioDAW.getProject().clips;
  const clip={kind:'midi',track:0,start:1,len:2,id:'later',name:'Later',notes:[{p:68,s:0,d:2,v:108}]};
  clips.push(clip,{...clip,id:'session',sessionOnly:true,start:0,notes:[]});
  VigilioDAW.setDevTab('roll');
 });
 await settle(page);
 if(await page.locator('#vdPrDrawBtn').getAttribute('aria-pressed')!=='true')await click(page,'#vdPrDrawBtn');
 const {x,y}=await firstPoint(page);
 const initial=(await project(page)).clips;
 const bar=await page.evaluate(()=>VigilioDAW.getUIState().prStepW*16);
 await page.mouse.click(x+bar,y);
 assert.deepEqual((await project(page)).clips,initial,'An occupied bar must not be overwritten');
 await page.mouse.click(x,y);
 const edited=(await project(page)).clips;
 assert.deepEqual(edited.slice(0,2),initial);
 assert.equal(edited[2].len,1);
 assert.equal(edited[2].notes.length,1);
 await page.evaluate(()=>VigilioDAW.undo());
 await settle(page);
 assert.deepEqual((await project(page)).clips,initial);
 assert.ok(await page.locator('#vdPrCreateBtn').isVisible(),'Undo must not redirect edits to a later clip');
 await page.evaluate(()=>VigilioDAW.redo());
 await settle(page);
 assert.equal(await page.evaluate(()=>[...VigilioDAW.getUIState().selClips][0]),edited[2].id);
 console.log('Occupied bar protected, free gap, independent Session clip and undo/redo OK');
}
async function checkInstruments(page){
 await page.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));
 for(const id of ['midi','drum','vguitar','vstrings','vwinds','vbrass','vwoodwinds','vorchestra','vpiano','vguitarpro','vkeys','vbass','vperc','vsampler']){
  const selector=id==='midi'?'#vdAddMidiBtn':id==='drum'?'#vdAddDrumBtn':'[data-addvinst="'+id+'"]';
  await click(page,selector);
  const p=await project(page),tr=p.tracks.at(-1);
  assert.equal(tr.pluginId||tr.kind,id);
  assert.ok(p.clips.every(c=>c.notes.length===0),id+' inserted notes');
  await silent(page);
  if(await page.locator('[data-vimod]:not(.active)').count()){
   await click(page,'[data-vimod]:not(.active)');
   await silent(page);
  }
  if(id==='vguitar'){
   await click(page,'[data-viopenfloat]');
   await click(page,'[data-vgpu="0"]');
   await silent(page);
   await click(page,'[data-virecplay]');
   await heard(page);await stop(page);
   await click(page,'[data-vgpatplay]');
   await heard(page);await stop(page);await silent(page,1050);
   await click(page,'[data-pwin-close]');
  }
  await click(page,'#vdNewClipBtn');
  assert.deepEqual((await project(page)).clips.at(-1).notes,[]);
 }
 await page.evaluate(()=>VigilioDAW.loadTemplate('dnb'));
 const demo=await project(page);
 assert.ok(demo.clips.some(c=>c.notes?.length>0));
 assert.ok(Object.values(demo.serumStates).some(st=>st.patch.Auni===7));
 console.log('MIDI, Drum Rack, 12 instruments, manual audition, strum cancellation and DnB template OK');
}
(async()=>{
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await openStudio(browser,1500,940,false,mockMidi);
  await setup(page);
  await checkSynth(page);
  await checkMidi(page);
  await checkRoll(page);
  await checkInstruments(page);
  await page.close();
  const desktop=await openStudio(browser,1440,900,false);
  await setup(desktop);
  await checkDrawRecovery(desktop);
  await checkMonitor(desktop);
  await checkOccupiedRoll(desktop);
  await checkSoloGuitar(desktop);
  await desktop.close();
  const mobile=await openStudio(browser,390,844,true);
  await setup(mobile);
  await click(mobile,'#vdAddSerumBtn');
  await checkRoll(mobile,true);
  assert.deepEqual(errors,[]);
  console.log('First touch edit on empty track OK');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
