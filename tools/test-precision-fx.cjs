const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await openStudio(browser,1440,900,false);
  for(const name of ['Vigilio DSP Lab','Master DSP Lab']){
   await p.keyboard.press('Control+k');
   await p.getByRole('searchbox',{name:'Buscar comandos'}).fill(name);
   await p.keyboard.press('Enter');
   const status=p.locator('[role=status]').filter({hasText:/pruebas aprobadas|No se pudo completar la medición/}).first();
   await status.waitFor({timeout:30000});
   const summary=await status.innerText();
   console.log(name,summary);
   assert.match(summary,/^(\d+) de \1 pruebas aprobadas$/);
   if(name==='Vigilio DSP Lab')assert.ok(parseInt(summary)>=18);
   await p.keyboard.press('Escape');
  }
  // Expose the production graph only in the isolated browser fixture.
  const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
  await p.route('http://127.0.0.1/',route=>route.fulfill({contentType:'text/html;charset=utf-8',
   body:html.replace('async function measureFxEngine()', 'window.testGraph={connectDeviceChain,prepareProductionFx,makeDefaultDevice};async function measureFxEngine()')}));
  await p.reload();
  await p.waitForFunction(()=>window.testGraph&&window.__vdIdbRestored);
  const result=await p.evaluate(async()=>{
   const {connectDeviceChain,prepareProductionFx,makeDefaultDevice}=testGraph;
   const stats=[];
   for(const [sr,count] of [[44100,1],[96000,1],[48000,10],[48000,25],[48000,50],[48000,100]]){
    const t=performance.now(),ctx=new OfflineAudioContext(2,Math.floor(sr*.5),sr);
    const tracks=Array.from({length:count},(_,i)=>{
     const devices=['bassharm','rider','comp'].map(makeDefaultDevice);
     devices[2].params.model=['clean','vca','fet','optical','mu'][i%5];
     return {devices};
    });
    const project={tracks};
    await prepareProductionFx(ctx,project,true);
    const master=ctx.createGain();master.gain.value=.25/count;master.connect(ctx.destination);
    for(const [i,track] of tracks.entries()){
     const src=ctx.createOscillator();src.frequency.value=55+i%7;
     connectDeviceChain(ctx,track,src,master,{offline:true,project});
     src.start();src.stop(.4);
    }
    const b=await ctx.startRendering();
    let peak=0;
    for(let ch=0;ch<2;ch++)for(const x of b.getChannelData(ch))peak=Math.max(peak,Math.abs(x));
    if(!(peak>.001&&peak<1))throw Error('Invalid output '+peak);
    stats.push({sr,count,peak,offlineMs:Math.round(performance.now()-t)});
   }
   return stats;
  });
  console.table(result);
  const roundtrip=await p.evaluate(async()=>{
   const {makeDefaultDevice}=testGraph,D=VigilioDAW,project=D.getProject();
   const t=project.tracks[0];project.clips=project.clips.filter(c=>c.track===0&&c.start===0);
   const devices=['bassharm','rider','comp','trackfx'].map(makeDefaultDevice);
   const settings=[{amount:39,frequency:87,even:83},{targetDb:-24,cut:10,response:70},{model:'optical',scHpf:160},{room:'plate',duck:64}];
   devices.forEach((d,i)=>Object.assign(d.params,settings[i]));
   t.devices=devices;
   const render=async()=> (await D.renderMasterAudioBuffer(32,48000,{mode:'track',onlyTrackIdx:0,includeReturns:false,tailSec:.3})).chans[0];
   const a=await render();
   const pack=await D.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   if(!pack.ok)throw Error('export '+pack.error);
   const file=new File([pack.blob],'control.vdawpack');
   t.devices=[];
   const dry=await render();
   const imported=await D.loadProjectPackage(file,{quiet:true});
   if(!imported.ok)throw Error('import '+imported.error);
   const restored=D.getProject().tracks[0].devices;
   const b=await render();
   const diff=(u,v)=>u.reduce((m,x,i)=>Math.max(m,Math.abs(x-v[i])),0);
   return {saved:settings.map((obj,i)=>Object.keys(obj).every(k=>restored[i]?.params[k]===obj[k])),peak:a.reduce((m,x)=>Math.max(m,Math.abs(x)),0),dry:diff(a,dry),delta:diff(a,b),length:[a.length,b.length]}
  });
  console.log('VDAWPACK',roundtrip);
  assert.deepEqual(roundtrip.saved,[true,true,true,true]);
  assert.equal(roundtrip.length[0],roundtrip.length[1]);
  assert.ok(roundtrip.peak>0&&roundtrip.dry>.001&&roundtrip.delta<1e-6);
  for(const warm of [false,true]){
   await p.reload();
   await p.waitForFunction(()=>window.testGraph&&window.__vdIdbRestored);
   const report=await p.evaluate(async warm=>{
    const D=VigilioDAW;
    if(warm){D.selectTrack(1);await s3SerumApi.ensureAudio()}else D.addVInstTrack('vguitar');
    const track=D.getProject().tracks.find(t=>warm?t.kind==='serum':t.pluginId==='vguitar');
    const nodes=[],Original=window.AudioWorkletNode;
    window.AudioWorkletNode=class extends Original{constructor(ctx,name,opts){super(ctx,name,opts);if(name!=='vigilio-master')nodes.push(name)}};
    track.devices=['bassharm','rider','comp'].map(testGraph.makeDefaultDevice);
    track.devices[2].params.model='fet';
    if(warm)D.renderDeviceChain();vdLiveNoteOn('early',48,{track});vdLiveNoteOff('early');
    await new Promise(r=>setTimeout(r,150));
    const cancelled=nodes.length;
    vdLiveNoteOn('actual',48,{track});
    await new Promise(r=>setTimeout(r,170));
    vdLiveNoteOff('actual');
    window.AudioWorkletNode=Original;
    return {cancelled,nodes};
   },warm);
   if(!warm)assert.equal(report.cancelled,0);
   assert.deepEqual(report.nodes,['vigilio-bassharm','vigilio-rider','vigilio-glue-sidechain']);
  }
  console.log('Cold live note, cancellation and existing Synth graph OK');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
