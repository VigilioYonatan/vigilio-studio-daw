const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
 'window.test={P:()=>P,UI,buildGraph,rackInstrument,_vdActiveLive,sessionModProject,sessionMovement,_sessActiveClips,release:()=>releasePerformanceInputs(),openTrackModulation,playbackState,commitRecordedMidiBuffer,routeLiveNodeThroughTrack,modulationGestures,collectSerumClipAuto,getCachedClipMidiEvents};window.VigilioDAW={');
async function run(){
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(browser,1440,920,false);
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.test);
  await p.waitForTimeout(450);
  await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  console.log(await p.evaluate(async()=>{
   const M=VigilioMod;
   function check(x,msg){if(!x)throw Error(msg);}
   const near=(a,b,msg)=>check(Math.abs(a-b)<1e-6,msg+': '+a+' vs '+b);
   const route={field:'vol',lo:0,hi:1},source={kind:'midi',id:'src',vol:.7,pan:0,devices:[],automation:{}};
   const track={kind:'audio',name:'Test',id:'dest',devices:[],vol:.45,pan:0,automation:{}};
   const n={s:0,d:4,p:60,v:100,channel:2,releaseVelocity:79};
   const clip={id:'test',kind:'midi',start:0,len:1,track:0,notes:[n],playMidiExpression:true,midiExpression:[
    {bar:0,status:178,data:[1,63]},{bar:.1,status:210,data:[101]},{bar:.2,status:162,data:[60,45]},
    {bar:.25,status:226,data:[0,64]},{bar:.3,status:178,data:[20,80]},{bar:.4,status:178,data:[1,127]}]};
   const project={...test.P(),tracks:[source,track],clips:[clip],master:{},bars:2,bpm:120,tsNum:4,tsDen:4,tempoMap:[]};
   const config=(kind,params={})=>({kind,source:'src',targets:[route],...params});
   const setup=(kind,params)=>{
    track.modulators=M.sanitize([config(kind,params)]);
    return M.compile(track,project).bind('vol',.45);
   };
   const env={attack:100,decay:200,sustain:.4,release:200};
   const adsr=setup('envelope',env);
   for(const [bar,value] of [[0,0],[.025,.5],[.05,1],[.1,.7],[.16,.4],[.3,.2],[.36,.45],[.05,1]])near(adsr(bar),value,'ADSR');
   near(setup('envelope',{...env,channel:2})(0),.45,'channel');
   near(setup('envelope',{...env,sensitivity:1})(.05),100/127,'velocity amount');
   n.d=.4;near(setup('envelope',env)(.075),.25,'release in attack');n.d=4;
   project.tempoMap=[{bar:0,bpm:120},{bar:.25,bpm:60}];
   near(setup('envelope',env)(.275),.2,'tempo in release');project.tempoMap=[];
   clip.notes.push({...n,p:72,s:1,d:1},{...n,p:34,s:2,muted:true},{...n,p:40,prob:0});
   near(setup('envelope',{...env,legato:true})(.075),.85,'legato');
   near(setup('envelope',env)(.075),.25,'retrigger');
   const keys=setup('key',{priority:'high'});
   near(keys(.1),.75,'high');near(keys(.14),.5,'restore held');near(keys(.28),.45,'note off');
   near(setup('key',{priority:'low'})(.1),.5,'low note');
   clip.notes.length=1;
   for(const [input,bar,v] of [['velocity',.1,100],['pressure',.2,101],['poly',.21,45],['release',.3,79],['wheel',.35,63],['wheel',.5,127],['bend',.3,63.5],['cc',.35,80]]){
    const move=setup('expression',{input,channel:3,cc:20});
    near(move(bar),v/127,input);near(move(1.1),.45,'end');
   }
   near(setup('expression',{input:'wheel',glide:200})(.45),95/127,'glide');
   clip.midiExpression.push({bar:.6,status:178,data:[121,0]});
   near(setup('expression',{input:'wheel'})(.62),.45,'recorded reset');
   clip.midiExpression.pop();
   const hold={...track,modulators:M.sanitize([{kind:'expression',input:'wheel',targets:[route]}])};
   M.control(hold,176,[1,88],0);
   for(let i=0;i<1030;i++)M.control(hold,208,[i%128],i*.001);
   near(M.manual(hold,project).bind('vol',.45)(1),88/127,'wheel survives aftertouch');
   clip.playMidiExpression=false;near(setup('expression',{input:'wheel'})(.1),.45,'disabled expression');clip.playMidiExpression=true;
   clip.loopClip=true;clip.loopLen=.5;near(setup('key')(.55),.5,'loop');clip.loopClip=false;
   source.midiRack=VigilioMidiRacks.normalize({chains:[{shift:12,echo:{on:true,shift:5,rate:.5}}]});
   near(setup('key',{postFx:true})(.14),41/48,'post FX');
   near(setup('key')(.14),.5,'raw');
   source.modulators=M.sanitize([{kind:'key',postFx:true,targets:[{...route,field:'select:midiRack'}]}]);
   check(test.getCachedClipMidiEvents(source,clip,16,project).length===4,'selector cycle');
   delete source.modulators;delete source.midiRack;
   const steps={count:4,values:[0,.25,.5,1],rate:'1/16'};
   const next=setup('steps',steps);
   [0,.25,.5,1,0].forEach((v,i)=>near(next(i/16),v,'steps'));
   near(setup('steps',{...steps,swing:.5})(.08),0,'swing');
   near(setup('steps',{...steps,direction:'reverse'})(0),1,'reverse');
   near(setup('steps',{...steps,direction:'pingpong'})(4/16),.5,'pingpong');
   near(setup('steps',{...steps,gate:.5})(.1),0,'gate');
   near(setup('steps',{...steps,slide:1})(.03125),.125,'slide');
   const macro={kind:'macro',id:'a',value:.8,targets:[route]};
   track.modulators=M.sanitize([config('key',{targets:[{...route,field:'macro:a'}]}),macro]);
   near(M.compile(track,project,k=>k==='vol').bind('vol',.45)(.1),.5,'macro');
   const bad=M.sanitize([{kind:'steps',count:400,values:[-5,8,NaN]},{kind:'key',low:140,high:-2},{kind:'envelope',release:-20}]);
   check(bad[0].count===32&&bad[0].values[0]===0&&bad[0].values[1]===1&&bad[1].high===127&&bad[2].release===0,'ranges');
   async function render(kind,params,live){
    setup(kind,params);
    const ctx=new OfflineAudioContext(2,48000,48000);
    const graph=test.buildGraph(ctx,project,0,.5,0,ctx.destination,{offline:!live,skipClips:true,premaster:true,includeReturns:false});
    const src=ctx.createOscillator();src.connect(graph.trackStripNodes[1].inN);src.start();
    const data=(await ctx.startRendering()).getChannelData(0);
    check(data.every(Number.isFinite),'invalid audio');
    return [.015,.1,.34,.61,.9].map(t=>Math.sqrt(data.slice(t*48000,t*48000+480).reduce((s,x)=>s+x*x,0)/480));
   }
   const levels={};
   for(const [kind,params] of [['envelope',env],['expression',{input:'wheel'}],['key',{low:60,high:72}],['steps',steps]]){
    const a=await render(kind,params,false),b=await render(kind,params,true);
    check(Math.max(...a)-Math.min(...a)>.04&&a.every((v,i)=>Math.abs(v-b[i])<.005),kind+' '+a+' vs '+b);
    levels[kind]=a.map(v=>+v.toFixed(3));
   }
   return levels;
  }));
  const data=k=>p.locator('#vmGesture [data-key="'+k+'"]');
  await p.evaluate(()=>test.openTrackModulation(test.P().tracks[0],'vol','envelope'));
  await data('attack').fill('180');await data('attack').press('Tab');await data('legato').check();
  if(process.env.VD_CAPTURE)await p.locator('#vdModPanel').screenshot({path:process.env.VD_CAPTURE+'.envelope.png'});
  for(const kind of ['expression','key','steps']){
   await p.click('#vmNew'+kind);
   if(kind==='expression'){await data('input').selectOption('cc');await data('cc').fill('19');}
   if(kind==='key')await data('priority').selectOption('high');
   if(kind==='steps'){
    await data('restart').check();await data('rate').selectOption('2 compases');
    assert(await data('restart').isDisabled()&&!await data('restart').isChecked());
    await data('rate').selectOption('1/16');
    await p.selectOption('#vmPresetSteps','Subida');
    await p.focus('#vmScope');await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowUp');
    assert.equal(await p.inputValue('#vmLevel'),'19');
   }
   await p.selectOption('#vmDest','pan');await p.click('#vmMap');
   if(process.env.VD_CAPTURE)await p.locator('#vdModPanel').screenshot({path:process.env.VD_CAPTURE+'.'+kind+'.png'});
  }
  await p.click('#vmSave');await settle(p);
  await p.evaluate(async()=>{
   const D=VigilioDAW,project=test.P(),id=project.tracks[0].id;
   const pkg=await D.exportProjectPackage({quiet:true,forceBlobDownload:true,autoDownload:false,useSavePicker:false,incompletePolicy:'abort'});
   const result=await D.loadProjectPackage(new File([pkg.blob],'gesture.vdawpack'),{quiet:true,incompletePolicy:'abort'});
   const mods=test.P().tracks.find(t=>t.id===id).modulators;
   if(!result.ok||mods.length!==4||mods[0].attack!==180||!mods[0].legato||mods[1].cc!==19||mods[2].priority!=='high'||mods[3].values[1]!==.19)
    throw Error('roundtrip '+JSON.stringify(mods));
  });
  await p.setViewportSize({width:360,height:760});
  await p.evaluate(()=>test.openTrackModulation(test.P().tracks[0]));
  for(const kind of ['steps','expression','key','envelope']){
   await p.click('#vmNew'+kind);
   assert(await p.locator('#vdModPanel').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'mobile '+kind);
  }
  await p.click('#vmCancel');
  await p.evaluate(async()=>{
   const {UI,playbackState:s}=test,P=test.P(),t=P.tracks[0],ctx=window.vdGetMasterCtx();
   await ctx.resume();
   const check=(ok,label)=>{if(!ok)throw Error(label);};
   Object.assign(P,{clips:[],bpm:120,tempoMap:[],tsNum:4,tsDen:4});
   t.vol=.45;t.mute=false;UI.selTrack=0;UI.autoOff=false;
   t.modulators=VigilioMod.sanitize([{kind:'expression',input:'pressure',channel:3,targets:[{field:'vol',lo:0,hi:1}]}]);
   const send=(...data)=>window.__vdInjectMidiTest({currentTarget:{id:'manual',name:'Manual'},data});
   Object.assign(s,{recMidiTrackIdx:0,recording:true,recStartBar:0,posBar:0,recMidiBuf:[],recPianoPedals:[]});
   send(0x92,36,99);s.posBar=.1;send(0xd2,100);send(0xa2,36,84);send(0xb2,1,110);send(0xe2,0,64);
   s.posBar=.2;send(0x82,36,73);s.recording=false;
   const clip=test.commitRecordedMidiBuffer();
   check(clip?.notes[0]?.releaseVelocity===73&&clip.midiExpression.length===4,'capture '+JSON.stringify(clip));
   const mix=test.routeLiveNodeThroughTrack(ctx,t,ctx.createGain(),{lifeSec:0});
   async function expectVolume(want,label){
    await new Promise(r=>setTimeout(r,100));const x=mix.fader.gain.value;
    check(Math.abs(x-want)<.005,label+' '+x+' vs '+want);
   }
   await expectVolume(100/127,'aftertouch');
   send(0xd2,32);await expectVolume(32/127,'changed pressure');
   send(0xb2,121,0);await expectVolume(.45,'reset');
   send(0xd2,80);await expectVolume(80/127,'reapply');
   test.release();await expectVolume(.45,'disconnect');mix.cleanup();
   Object.assign(clip,{sessionOnly:true,arrMuted:true,start:2});
   P.clips=[clip,{...clip,id:'other',sessionOnly:false,arrMuted:false,midiExpression:[]}];
   test._sessActiveClips.set(0,clip.id);
   const view=test.sessionModProject(2,0);
   check(view.clips.length===1&&Math.abs(VigilioMod.compile(t,view).bind('vol',.45)(2.15)-100/127)<1e-5,'session source '+JSON.stringify(clip));
   s.sessionMode=true;
   const oc=new OfflineAudioContext(2,48000,48000);
   const graph=test.buildGraph(oc,P,0,1,0,oc.destination,{offline:false,skipClips:true,includeReturns:false,premaster:true});
   s.activeTrackNodes=graph.trackStripNodes;
   test.sessionMovement(oc,0,clip,0,2,view);
   const tone=oc.createOscillator();tone.connect(s.activeTrackNodes[0].inN);tone.start();
   const samples=(await oc.startRendering()).getChannelData(0);
   const rms=i=>Math.sqrt(samples.slice(i,i+4800).reduce((s,x)=>s+x*x,0)/4800);
   check(rms(18000)>rms(1000)*1.5&&rms(1000)>.01,'session audio '+[rms(1000),rms(18000)]);
   s.sessionMode=false;s.activeTrackNodes=[];
   test._sessActiveClips.set(0,'other');
   check(VigilioMod.compile(t,test.sessionModProject(2,0)).bind('vol',.45)(2.15)===.45,'slot changed');
   test._sessActiveClips.clear();
   P.clips=[clip];clip.sessionOnly=false;clip.arrMuted=false;clip.start=0;
   Object.assign(s,{recording:true,recStartBar:0,posBar:.2,recMidiBuf:[],recPianoPedals:[]});
   send(0xd2,50);s.recording=false;
   check(test.commitRecordedMidiBuffer().notes.length===1,'controller-only take preserved notes');
   Object.assign(s,{recording:true,recStartBar:4,posBar:4,recMidiBuf:[],recPianoPedals:[]});
   send(0x92,36,84);send(0xb2,64,127);s.posBar=4.1;send(0x82,36,57);
   s.posBar=4.2;send(0xb2,64,0);s.recording=false;
   check(test.commitRecordedMidiBuffer().notes[0]?.releaseVelocity===57,'sustain release velocity');
   const {track,synth}=test.rackInstrument({id:'solo',type:'synth',kind:'serum',name:'Solo'},P.tracks.length,t);
   P.tracks.push(track);P.serumStates[track.id]=synth;
   track.modulators=VigilioMod.sanitize([{kind:'expression',input:'velocity',targets:[
    {field:'serum:pitchBend',lo:.5,hi:.75},{field:'serum:Apos',lo:0,hi:1}]}]);
   window.vdLiveNoteOn('test-bend',60,{track,vel:127});
   await new Promise(r=>setTimeout(r,120));
   const v=test._vdActiveLive.get('test-bend')?.vs?.[0];
   check(v?._extBendCents===600&&v._curPatch.Apos===window.s3SerumApi.D.Apos.max,'manual synth destinations');
   window.vdLiveNoteOff('test-bend');
  });
  assert.deepEqual(errors,[]);
  console.log('MIDI gesture processing, audio graphs, clock, forms, mobile and package OK');
 }finally{await browser.close();}
}
run().catch(e=>{console.error(e,errors);process.exitCode=1;});
