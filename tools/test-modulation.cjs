const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
 'window.test={P:()=>P,UI,makeDefaultDevice,makeDefaultDrumRack,prepareProductionFx,printFollower,buildGraph,makeDefaultVInstParams,describeTrackAutomation,copyMixerTrack,openTrackModulation,noteAutomation,padMovement,collectSerumClipAuto,automationControl,drawAll,renderDeviceChain,barToSec,trackAutomationDevices};window.VigilioDAW={');
async function run(){
 const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(b,1440,900,false);
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  await p.reload();
  await p.waitForFunction(()=>window.__vdIdbRestored&&window.test);
  await p.waitForTimeout(450);
  await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  console.log(await p.evaluate(async()=>{
   const {makeDefaultDevice:fx,buildGraph,describeTrackAutomation:spec,copyMixerTrack,makeDefaultDrumRack}=test;
   function check(x,s){if(!x)throw Error(s);}
   const project={...test.P(),master:{},bpm:120,tempoMap:[],tsNum:4,tsDen:4,tracks:[],clips:[],bars:4};
   const one=fx('eq8'),two=fx('eq8'),rack=fx('rack'),nested=fx('util');
   rack.params.chains[0].devices=[nested];
   const t={id:'demo',kind:'audio',name:'Bass',vol:.7,pan:0,devices:[one,two,rack],automation:{}};
   project.tracks=[t];
   const fields=spec(t);
   const target='dev:'+two.id+':band3G',inside='dev:'+nested.id+':gainDb';
   check(fields.find(x=>x.id===target)?.label.includes('#2'),'EQ #2');
   check(fields.some(x=>x.id===inside),'nested');
   const route=(field,lo=0,hi=1)=>({field,lo,hi});
   const lfo=(...targets)=>({shape:'sine',rate:'1/4',targets});
   t.modulators=[lfo(route(target),route(inside),route('vol',.1,.85))];
   const cp=copyMixerTrack(t),copied=spec(cp);
   check(cp.modulators[0].targets.every(r=>copied.some(s=>s.id===r.field)&&![target,inside].includes(r.field)),'copy targets');
   const clock=VigilioMod.compile(t,{...project,tempoMap:[{bar:0,bpm:120,tsNum:4,tsDen:4},{bar:2,bpm:60,tsNum:3,tsDen:4}]});
   check(clock.time.bar(5.5)===2.5&&clock.bind('vol',.5)(2.5)>.84,'tempo');
   const saved=JSON.stringify(t);
   async function render(track,start=0,live=false){
    const c=new OfflineAudioContext(2,48000,48000);
    const proj={...project,tracks:[track]};
    const g=buildGraph(c,proj,start,start+.5,0,c.destination,{offline:!live,premaster:true,includeReturns:false,skipClips:true});
    const strip=g.trackStripNodes[0];
    const src=c.createOscillator(),amp=c.createGain();amp.gain.value=.1;
    src.frequency.value=440;src.connect(amp).connect(strip.inN);src.start();
    const a=(await c.startRendering()).getChannelData(0);
    const rms=offset=>Math.sqrt(a.subarray(offset,offset+1000).reduce((s,v)=>s+v*v,0)/1000);
    return [rms(1000),rms(11500),rms(23500)];
   }
   const a=await render({...t,devices:[]}),seek=await render({...t,devices:[]},.125);
   check(a[1]>a[0]*4&&a[1]>a[2]*4&&seek[0]>a[0]*4,'seek '+a+' '+seek);
   const live=await render({...t,devices:[]},0,true);
   check(live[1]>live[0]*3,'live curve '+live);
   const guitar={...t,kind:'vinst',pluginId:'vguitarpro',pluginParams:test.makeDefaultVInstParams('vguitarpro'),devices:[],
    modulators:[lfo(route('inst:vguitarpro:master',.05,.9))]};
   const amp=await render(guitar);
   check(amp[1]>amp[0]*4,'guitar '+amp);
   const b=await render(t);
   check(b.every(Number.isFinite)&&b[1]>b[0],'audio '+b);
   check(JSON.stringify(t)===saved,'serialized track changed');
   for(const kind of ['mb','gate','sat','trans','util','comp','trackfx','deesser','amp']){
    const d=fx(kind),track={...t,devices:[d]};
    if(kind==='mb')Object.assign(d.params,{dynamics:true,lowD:5});
    track.modulators=[lfo(...spec(track).filter(x=>x.id.startsWith('dev:')).map(x=>route(x.id,.31,.58)))];
    const rms=await render(track);
    check(rms.every(Number.isFinite),kind+' non-finite');
   }
   const checkEQ=async dev=>{
    const track={...t,devices:[dev],modulators:[lfo(route('dev:'+dev.id+':band3G',.2,.8))]};
    const off=await render(track),live=await render(track,0,true);
    check(off[1]>off[0]*1.1&&off.every((n,i)=>Math.abs(n-live[i])<.0002),'EQ '+off+' '+live);
   };
   await checkEQ(two);
   const drum={...t,kind:'drum',modulators:[lfo(route('pad:36:level'))]},kit=makeDefaultDrumRack();
   const pad=kit.find(p=>p.note===36),padAt=test.padMovement(drum,project,kit);
   check(padAt(pad,0).level===0&&padAt(pad,.125).level===150&&padAt(kit[1],.125)===kit[1],'pad');
   const native={...t,kind:'vinst',pluginId:'vpiano',pluginParams:test.makeDefaultVInstParams('vpiano')};
   const d=spec(native).find(x=>x.id.startsWith('inst:'));
   native.modulators=[lfo(route(d.id))];
   const at=test.noteAutomation(native,project);
   check(at(0)[d.key]===d.min&&at(.125)[d.key]===d.max,'note');
   const synth={...t,kind:'serum',modulators:[lfo(route('serum:Alevel'),route('serum:F1res',1,0))]};
   const auto=test.collectSerumClipAuto(synth,0,1,{},[],project);
   check(auto.evalAtBar(0).patch.Alevel===0&&auto.evalAtBar(.125).patch.Alevel===100&&auto.evalAtBar(.125).patch.F1res===0,'voice');
   const rand={...t,modulators:[{...lfo(route('pan')),shape:'random',seed:123,jitter:.5,smooth:.8}]};
   const get=tr=>VigilioMod.compile(tr,project).bind('pan',.5);
   check(get(rand)(1.71)===get(JSON.parse(JSON.stringify(rand)))(1.71),'random seek');
   check(!VigilioMod.compile({...t,modulators:[{...t.modulators[0],depth:0}]},project),'depth');
   const ctx=new OfflineAudioContext(1,1000,48000);
   VigilioMod.schedule(ctx.createGain().gain,clock,1,420,.053,bar=>Math.sin(bar));
   // One Shaper drives an automatable macro, including inverse and nested destinations.
   const macro={kind:'macro',name:'Space',value:.6,id:'space',targets:[route('vol',.1,.9),route('pan',1,0),route(inside,.2,.5)]};
   const shaper={kind:'shaper',points:[[0,0],[.5,1],[1,0]],rate:'1/4',targets:[route('macro:space')]};
   const mt={...t,modulators:[shaper,macro]};
   const compile=tr=>VigilioMod.compile(tr,project);
   const m=compile(mt);
   check(m.bind('pan',.5)(0)===1&&m.bind('pan',.5)(.125)===0,'inverse macro');
   check(Math.abs(m.bind(inside,0)(.0625)-.35)<1e-6,'nested mix');
   const manual={...mt,devices:[],modulators:[macro]};
   check(Math.abs(compile(manual).bind('vol',.7)(.4)-.58)<1e-6,'manual macro');
   const automated={...manual,automation:{'macro:space':[{bar:0,v:0},{bar:.125,v:1}]}};
   check(compile(automated).bind('vol',.7)(.0625)===.5,'macro automation');
   const testAudio={...manual,modulators:[{...macro,targets:[macro.targets[0]]},shaper]};
   const macroRms=await render(testAudio),macroLive=await render(testAudio,0,true);
   check(macroRms[1]>macroRms[0]*3&&macroRms.every((x,i)=>Math.abs(x-macroLive[i])<1e-5),'Shaper graph '+macroRms+' '+macroLive);
   const stationary=await render({...testAudio,modulators:testAudio.modulators.slice(0,1)});
   check(stationary.every(v=>v>.02&&v<.04),'constant macro '+stationary);
   const macroLane=await render({...automated,modulators:testAudio.modulators.slice(0,1)});
   check(macroLane[1]>macroLane[0]*3,'macro lane audio');
   const cpM=copyMixerTrack(mt);
   check(cpM.modulators[1].targets[2].field!==inside&&compile(cpM).bind('vol',.5)(.125)>.89,'copy macro');
   const sanitized=VigilioMod.sanitize([{...macro,targets:[route('macro:space')]},macro,{kind:'shaper',points:[[NaN,2]]}]);
   check(!sanitized[0].targets.length&&sanitized[0].id!==sanitized[1].id&&sanitized[2].points.length===3,'route safety');
   const pulse=compile({...mt,modulators:[{...shaper,points:[[0,.2,0,true],[.5,1],[1,0]]},macro]}).bind('vol',.5);
   check(pulse(.124)<.27&&pulse(.125)>.89,'step timing');
   const seekMod=VigilioMod.compile(mt,{...project,bpm:137});
   async function curve(start,frames){
    const c=new OfflineAudioContext(1,frames,48000),s=c.createConstantSource();
    s.connect(c.destination);
    VigilioMod.schedule(s.offset,seekMod,start,frames/48000,0,seekMod.bind('vol',.7),'vol');
    s.start();return (await c.startRendering()).getChannelData(0);
   }
   const whole=await curve(0,93745),part=await curve(.277,48000);
   const difference=part.reduce((max,v,i)=>Math.max(max,Math.abs(v-whole[13296+i])),0);
   check(difference<.0001,'partial bounce '+difference);

   // Sample a running browser audio graph, keeping its output silent.
   const realtime=new AudioContext({sampleRate:48000});
   let span;
   try{
    await realtime.resume();
    const src=realtime.createConstantSource(),capture=realtime.createAnalyser(),mute=realtime.createGain();
    capture.fftSize=32768;mute.gain.value=0;
    src.connect(capture).connect(mute).connect(realtime.destination);
    const when=realtime.currentTime+.025;
    VigilioMod.schedule(src.offset,seekMod,0,3,when,seekMod.bind('vol',.7),'vol');
    src.start(when);
    const until=Date.now()+4000;
    while(realtime.currentTime<when+.59&&Date.now()<until)await new Promise(r=>setTimeout(r,30));
    const data=new Float32Array(capture.fftSize);
    capture.getFloatTimeDomainData(data);
    const values=data.slice(-Math.round(realtime.sampleRate*.48));
    span=[Math.min(...values),Math.max(...values)];
    check(span[0]>.09&&span[0]<.15&&span[1]>.85&&span[1]<.91,'running graph '+span);
   }finally{await realtime.close();}
   const trig={...shaper,midi:true,source:'kick',note:36,velocity:95};
   const triggerTrack={...testAudio,modulators:[trig,macro]};
   const triggerProject={...project,tracks:[triggerTrack,{id:'kick',kind:'drum'}],clips:[{track:1,start:0,len:1,kind:'midi',notes:[
    {s:0,p:36,v:60,d:1},{s:1,p:38,v:124,d:1},{s:4,p:36,v:110,d:1},{s:6,p:36,v:100,d:1}]}]};
   const hit=VigilioMod.compile(triggerTrack,triggerProject).bind('vol',.7);
   check(Math.abs(hit(0)-.58)<1e-6&&hit(.125)===hit(0)&&hit(.25)<.11&&hit(.374)>.88&&hit(.375)<.11&&hit(.5)>.89&&hit(.7)===hit(0),'MIDI one shot '+[0,.125,.25,.374,.375,.5,.7].map(v=>hit(v)));
   async function follow(live){
    const c=new OfflineAudioContext(2,48000,48000);
    const tr={...t,devices:[],modulators:VigilioMod.sanitize([{kind:'follow',source:'key',gain:6,attack:2,release:25,hold:5,targets:[route('vol',.85,.03),route('pan',.5,.55)]}])};
    const pr={...project,tracks:[tr,{...t,id:'key',vol:0,devices:[],modulators:[]}]};
    await test.prepareProductionFx(c,pr,!live);
    const g=buildGraph(c,pr,0,.5,0,c.destination,{offline:!live,premaster:true,includeReturns:false,skipClips:true});
    const src=c.createOscillator(),gain=c.createGain();gain.gain.value=.1;src.connect(gain).connect(g.trackStripNodes[0].inN);src.start();
    const key=c.createConstantSource();key.offset.value=.7;key.connect(g.trackStripNodes[1].inN);key.start(.2);key.stop(.55);
    const buf=(await c.startRendering()).getChannelData(0);
    const levels=[.08,.32,.85].map(s=>buf.subarray(s*48000,s*48000+1000).reduce((a,v)=>Math.max(a,Math.abs(v)),0));
    check(levels[0]>.01&&levels[1]<levels[0]*.1&&levels[2]>levels[0]*.95,'follower '+live+' '+levels);
    return levels;
   }
   // The middle selector zone must sound even with only two automation endpoints.
   const switcher=fx('rack'),a0=switcher.params.chains[0];
   Object.assign(switcher.params,{selectorOn:true,selector:0,chains:[
    {...a0,pan:0,vol:0,zoneHi:39},{...a0,pan:0,vol:1,zoneLo:40,zoneHi:88},{...a0,pan:0,vol:0,zoneLo:89}
   ]});
   const st={...t,devices:[switcher],modulators:[],automation:{['dev:'+switcher.id+':selector']:[{bar:0,v:0},{bar:.25,v:1}]}};
   const sw=await render(st);
   check(sw[1]>.015&&sw[0]<.001&&sw[2]<.001,'chain zones '+sw);
   const follower=await follow(false),playing=await follow(true);
   check(follower.every((v,i)=>Math.abs(v-playing[i])<.0001),'follower equivalence');
   return {a,seek,b,live,amp,macroRms,difference,span,follower,sw};
  }));
  await p.evaluate(()=>{
   const t=test.P().tracks[0];test.UI.selTrack=0;
   t.devices=[test.makeDefaultDevice('eq8'),test.makeDefaultDevice('eq8')];
   t.devices[1].params.sel=2;
   test.renderDeviceChain();
   const knob=document.querySelector('[data-eqf="'+t.devices[1].id+'"]');
   if(!knob||test.automationControl(knob)?.k!=='dev:'+t.devices[1].id+':band3F')throw Error('EQ knob');
   knob.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:450,clientY:400}));
  });
  await p.getByText('Vincular LFO…',{exact:true}).first().click();
  // A device ID can contain the digit 4. Search for the specific band key.
  await p.locator('#vmSearch').fill('band 4');
  assert(await p.locator('#vmDest option').evaluateAll(opts=>opts.length>0&&opts.every(o=>o.value.includes(':band4'))));
  await p.locator('#vmSearch').fill('band4F');
  assert.match(await p.inputValue('#vmDest'),/:band4F$/);
  await p.locator('#vmMap').click();
  assert.equal(await p.locator('#vmRoutes .dest').count(),2);
  await p.selectOption('#vmRate','1/8T');
  await p.selectOption('#vmWave','triangle');
  const rect=await p.locator('#vmPlot').boundingBox();
  await p.mouse.move(rect.x+5,rect.y+95);await p.mouse.down();await p.mouse.move(rect.x+220,rect.y+18,{steps:8});await p.mouse.up();
  await p.locator('#vmCopy').click();
  await p.locator('#vmOn').uncheck();
  if(process.env.VD_CAPTURE)await p.locator('#vdModPanel').screenshot({path:process.env.VD_CAPTURE});
  await p.setViewportSize({width:360,height:780});await settle(p);
  assert.equal(await p.locator('#vdModPanel').evaluate(d=>d.scrollWidth>d.clientWidth+1),false);
  await p.locator('#vmSave').click();
  await settle(p);
  assert(await p.evaluate(()=>{const l=test.P().tracks[0].modulators;return l.length===2&&l[0].shape==='draw'&&!l[1].on;}));
  await p.setViewportSize({width:1440,height:900});
  await p.locator('#vdModOpen').evaluate(btn=>btn.click());
  await p.selectOption('#vmDest','pan');await p.locator('#vmLane').click();
  assert(await p.evaluate(()=>test.P().tracks[0].autoLanes.includes('pan')));
  await p.evaluate(()=>test.openTrackModulation(test.P().tracks[0],'vol','macro'));
  await p.fill('#vmLabel','Tensión');
  await p.selectOption('#vmDest','cutoff');await p.click('#vmMap');
  await p.locator('.dest button[title="Invertir rango"]').last().click();
  await p.locator('#vmBank input').evaluate(el=>{el.value=75;el.dispatchEvent(new Event('input'));});
  await p.locator('.dest select').first().selectOption('1');
  assert.equal(await p.evaluate(()=>VigilioMod.response({lo:0,hi:1,curve:1},.5)),.0625);
  await p.fill('#vmSceneName','Drop');await p.click('#vmStore');
  await p.locator('#vmBank input').evaluate(el=>{el.value=20;el.dispatchEvent(new Event('input'));});
  await p.click('#vmRecall');
  assert.equal(await p.inputValue('#vmBank input'),'75');
  await p.click('#vmCopy');await p.fill('#vmLabel','Brillo');
  if(process.env.VD_CAPTURE)await p.locator('#vdModPanel').screenshot({path:process.env.VD_CAPTURE+'.macro.png'});
  await p.click('#vmDel');
  await p.click('#vmNewshaper');
  await p.fill('#vmLabel','Respira');
  await p.selectOption('#vmPreset','Rebote');
  await p.fill('#vmSearch','Tensión');await p.click('#vmMap');
  const bnd=await p.locator('#vmPlot').boundingBox();
  await p.mouse.click(bnd.x+bnd.width*.5,bnd.y+45);
  assert.equal(await p.locator('#vmPoint option').count(),7);
  await p.check('#vmHold');await p.click('#vmUndo');
  assert.equal(await p.isChecked('#vmHold'),false);
  await p.click('#vmRedo');assert(await p.isChecked('#vmHold'));
  await p.click('#vmReverse');await p.click('#vmReverse');
  if(process.env.VD_CAPTURE)await p.locator('#vdModPanel').screenshot({path:process.env.VD_CAPTURE+'.shape.png'});
  await p.setViewportSize({width:360,height:780});await settle(p);
  assert(await p.locator('#vdModPanel').evaluate(d=>d.scrollWidth<=d.clientWidth+1));
  await p.click('#vmNewmacro');
  assert(await p.locator('#vdModPanel').evaluate(d=>d.scrollWidth<=d.clientWidth+1));
  await p.locator('#vmBank button[title*="automatización"]').click();
  await settle(p);
  await p.setViewportSize({width:1440,height:900});
  const id=await p.evaluate(()=>{
   const t=test.P().tracks[0],m=t.modulators.find(m=>m.kind==='macro'),s=t.modulators.find(m=>m.kind==='shaper');
   if(m.targets[0].curve!==1||m.scenes[0].name!=='Drop'||m.value!==.75||m.targets.length!==2||m.targets[1].lo<=m.targets[1].hi||s.targets[0].field!=='macro:'+m.id||s.points.length!==7)throw Error(JSON.stringify([m,s]));
   return 'macro:'+m.id;
  });
  await p.locator('[data-lane-mod="'+id+'"]').first().evaluate(b=>b.click());
  assert.equal(await p.inputValue('#vmLabel'),'Tensión');
  await p.click('#vmCancel');
  assert(await p.evaluate(async()=>{
   const api=VigilioDAW,t=test.P().tracks[0];
   const pkg=await api.exportProjectPackage({quiet:true,forceBlobDownload:true,autoDownload:false,useSavePicker:false,incompletePolicy:'abort'});
   const {project}=await api.inspectProjectPackage(new File([pkg.blob],'lfo.vdawpack'));
   return JSON.stringify(project.tracks.find(tr=>tr.id===t.id).modulators)===JSON.stringify(t.modulators);
  }));
  await p.locator('[data-lane-mod="pan"]').first().evaluate(b=>b.click());
  assert.equal(await p.locator('#vdModPanel[open]').count(),1);
  await p.locator('#vmKeep').click();
  await p.locator('#vmDel').click();
  await p.locator('#vmCancel').click();
  assert(await p.evaluate(()=>test.P().tracks[0].modulators.some(l=>l.targets.some(r=>r.field==='pan'))));
  // Manual bank controls work outside the editor and respect active modulation.
  assert(await p.evaluate(()=>{
   const t=test.P().tracks[0];
   const m=t.modulators.find(l=>l.kind==='macro');
   const shape=t.modulators.find(l=>l.kind==='shaper');
   test.renderDeviceChain();
   const slider=()=>document.querySelector('.vd-macro-bank input');
   if(!slider()?.disabled)return false;
   shape.on=false;test.renderDeviceChain();
   const input=slider();
   if(input.disabled)return false;
   input.value=19;input.dispatchEvent(new Event('input'));input.dispatchEvent(new Event('change'));
   return m.value===.19;
  }));
  await p.evaluate(id=>{
   const t=test.P().tracks[0];
   (t.automation??={})[id]=[{bar:0,v:.1}];
   (t.laneHeights??={})[id]=82;
   test.openTrackModulation(t,id);
  },id);
  p.once('dialog',d=>d.accept());
  await p.click('#vmDel');await p.click('#vmSave');
  assert(await p.evaluate(id=>{
   const t=test.P().tracks[0];
   return !t.autoLanes.includes(id)&&!t.automation[id]&&!t.laneHeights[id]&&!t.modulators.some(m=>m.targets.some(r=>r.field===id));
  },id));
  await p.evaluate(()=>VigilioDAW.setOctaveStd('c3'));
  await p.evaluate(()=>test.openTrackModulation(test.P().tracks[0],'vol','follow'));
  await p.selectOption('#vmDetect','rms');await p.fill('#vmLabel','Pulso');
  await p.setViewportSize({width:360,height:780});await settle(p);
  assert(await p.locator('#vdModPanel').evaluate(d=>d.scrollWidth<=d.clientWidth+1));
  if(process.env.VD_CAPTURE)await p.locator('#vdModPanel').screenshot({path:process.env.VD_CAPTURE+'.follow.png'});
  await p.click('#vmNewshaper');await p.selectOption('#vmTrigger','note');
  assert.equal(await p.locator('#vmNote option[value="60"]').textContent(),'60 · C3');
  await p.selectOption('#vmMidiTap','post');
  await p.selectOption('#vmNote','36');await p.check('#vmRepeat');
  await p.click('#vmSave');await settle(p);
  await p.setViewportSize({width:1440,height:900});
  const rackId=await p.evaluate(()=>{
   const t=test.P().tracks[0],r=test.makeDefaultDevice('rack');
   if(!t.modulators.some(m=>m.kind==='follow'&&m.rms&&m.targets[0].field==='vol')||
      !t.modulators.some(m=>m.midi&&m.postFx&&m.repeat&&m.note===36))throw Error('saved follower or MIDI');
   t.devices=[r];test.UI.dockMode='chain';test.renderDeviceChain();return r.id;
  });
  const rackControl=(query,action)=>p.locator(query).first().evaluate((el,a)=>{
   if(a==='click')el.click();
   else{el.value=a;el.dispatchEvent(new Event('change'));}
  },action);
  await rackControl('[data-rack-selector]','click');
  for(const [slot,type] of ['eq8','sat','util'].entries())await rackControl('[data-rackinsert="'+rackId+':0:'+slot+'"]',type);
  await rackControl('[data-slot-move="'+rackId+':0:2"][value="-1"]','click');
  await rackControl('[data-slot-power="'+rackId+':0:2"]','click');
  await rackControl('[data-rackzone][data-zone="zoneHi"]','60');
  await rackControl('[data-chain-op][value="copy"]','click');
  assert(await p.evaluate(()=>{
   const {selectorOn,chains}=test.P().tracks[0].devices[0].params;
   const [c,,cp]=chains;
   return selectorOn&&c.zoneHi===60&&c.devices.map(d=>d.type).join()==='eq8,util,sat'&&
    !c.devices[2].on&&cp.mute&&cp.devices.every((d,i)=>d.id!==c.devices[i].id);
  }));
  if(process.env.VD_CAPTURE&&await p.locator('.vd-rack-wrap').first().isVisible()){
   await p.locator('[data-rack-selector]').first().evaluate(el=>el.scrollIntoView({block:'center',inline:'center'}));
   await p.waitForTimeout(400);
   const rack=p.locator('.vd-rack-wrap').first();
   const box=await rack.boundingBox();
   assert(await rack.evaluate(el=>el.scrollWidth<=el.clientWidth+2),'rack horizontal layout');
   await p.screenshot({path:process.env.VD_CAPTURE+'.rack.png',clip:{x:box.x,y:box.y,width:box.width,height:Math.min(900-box.y,box.height)}});
  }
  assert(await p.evaluate(async()=>{
   const api=VigilioDAW,track=test.P().tracks[0];
   const pkg=await api.exportProjectPackage({quiet:true,forceBlobDownload:true,autoDownload:false,useSavePicker:false,incompletePolicy:'abort'});
   const {project}=await api.inspectProjectPackage(new File([pkg.blob],'routes.vdawpack'));
   const copy=project.tracks.find(tr=>tr.id===track.id);
   return copy.devices[0].params.chains[0].devices[2].type==='sat'&&copy.devices[0].params.selectorOn&&
    copy.modulators.some(m=>m.midi&&m.note===36)&&copy.modulators.some(m=>m.kind==='follow'&&m.rms);
  }));
  const output=await p.evaluate(async()=>{
   const a=VigilioDAW;
   const results={};
   for(const [type,field,midi] of [['drum','pad:36:level',36],['vbass','inst:vbass:gain',48],['serum','serum:Alevel',60]]){
    a.loadTemplate('empty_master');
    if(type==='vbass')a.addVInstTrack(type);else a.addTrack(type);
    const proj=a.getProject(),i=proj.tracks.length-1,t=proj.tracks[i];
    Object.assign(proj,{loopStart:0,loopEnd:1,tsNum:4,tsDen:4,bpm:120,tempoMap:[]});
    proj.clips=[{id:'mod-probe-'+type,track:i,start:0,len:1,kind:'midi',name:'Test',notes:[0,8].map(s=>({s,p:midi,v:110,d:2}))}];
    if(type==='serum')Object.assign(proj.serumStates[t.id].patch,{Aon:1,Alevel:80,Bon:0,Con:0,subOn:0,noiseOn:0});
    Object.assign(t,{devices:[],sendA:0,sendB:0,modulators:[{rate:'1 compás',shape:'square',targets:[{field,lo:0,hi:.85}]}]});
    test.UI.autoOff=true;
    const {chans}=await a.renderMasterAudioBuffer(24,48000,{mode:'premaster',range:'loop',includeReturns:false});
    const peaks=[0,0];
    for(let n=0;n<96000;n++){
     if(n%48000>11000)continue;
     const j=n<48000?0:1;
     peaks[j]=Math.max(peaks[j],Math.abs(chans[0][n]));
    }
    if(type==='drum'){
     const original=test.P(),id=original.tracks.findIndex(row=>row.id===t.id),key='pad:36:level';
     const data=original.tracks[id];
     Object.assign(data,{devices:[],modulators:[]});Object.assign(original,{loopStart:0,loopEnd:1});
     original.clips=proj.clips;test.UI.arrRange=null;
     await test.printFollower(data,VigilioMod.sanitize([{kind:'follow'}])[0],key,.05,.95,new AbortController().signal);
     const values=data.automation[key].map(pt=>pt.v);
     if(Math.max(...values)-Math.min(...values)<.25)throw Error('print envelope');
     delete data.automation[key];
    }
    results[type]=peaks;
    t.modulators=[{kind:'macro',id:'gate',value:.5,targets:[{field,lo:0,hi:.85}]},
     {kind:'shaper',rate:'1 compás',points:[[0,0,0,true],[.5,1,0,true],[1,1]],targets:[{field:'macro:gate',lo:0,hi:1}]}];
    const out=await a.renderMasterAudioBuffer(24,48000,{mode:'premaster',range:'loop',includeReturns:false});
    results[type+' shaped']=[0,48000].map(i=>out.chans[0].subarray(i,i+11000).reduce((p,x)=>Math.max(p,Math.abs(x)),0));
   }
   return results;
  });
  console.log('48 kHz instrument peaks',output);
  for(const [k,peaks] of Object.entries(output)){
   const [loud,quiet]=k.endsWith(' shaped')?[peaks[1],peaks[0]]:peaks;
   assert(loud>.001&&loud>quiet*2,k);
  }
  assert.deepEqual(errors,[]);
  console.log('Modulation audio, clock, nested targets, UI and lanes OK');
 }finally{await b.close();}
}
run().catch(e=>{console.error(errors,e);process.exitCode=1});
