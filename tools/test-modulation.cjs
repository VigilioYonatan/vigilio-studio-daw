const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
 'window.test={P:()=>P,UI,makeDefaultDevice,makeDefaultDrumRack,buildGraph,makeDefaultVInstParams,describeTrackAutomation,copyMixerTrack,openTrackModulation,noteAutomation,padMovement,collectSerumClipAuto,automationControl,drawAll,renderDeviceChain,barToSec,trackAutomationDevices};window.VigilioDAW={');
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
   return {a,seek,b,live,amp};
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
  await p.locator('#vmSearch').fill('band 4');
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
    results[type]=peaks;
   }
   return results;
  });
  console.log('48 kHz instrument peaks',output);
  for(const [k,peaks] of Object.entries(output))assert(peaks[0]>.001&&peaks[0]>peaks[1]*2,k);
  assert.deepEqual(errors,[]);
  console.log('Modulation audio, clock, nested targets, UI and lanes OK');
 }finally{await b.close();}
}
run().catch(e=>{console.error(errors,e);process.exitCode=1});
