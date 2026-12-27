const path=require('node:path'),fs=require('node:fs'),{chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
(async()=>{const b=await chromium.launch();try{
const p=await openStudio(b,1366,768,false);
const html=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8').replace('window.VigilioDAW={','window.qa={recomputeSamplerKeyzones,openChordTrack,readChordTrack,renderNativeZones,parseMultisampleFilename,samplerSelection,get P(){return P},UI,makeDefaultDevice,MediaPool,exportProjectPackageInternal,inspectProjectPackage,irInsert,irBuffer,collectUsedMediaAssetIds,collectProjectMediaInventory,DEVICE_AUTOMATION,renderDeviceChain,setDockMode,openFloatingPlugin,startPlayback,stopPlayback,_liveDevNodes};window.VigilioDAW={');
await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.qa);await settle(p);await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
await p.evaluate(async()=>{
 const events=qa.readChordTrack('1 Cmaj7\n2.5 Bb\n4 F#m7');
 if(events.map(x=>x.root).join()!=='0,10,6'||events[1].bar!==1.5)throw Error('Chord map');
 const meta=qa.parseMultisampleFilename('G4_staccato_v64-95_rr16.wav');
 if(meta.rootMidi!==67||meta.velLo!==64||meta.velHi!==95||meta.articulation!=='staccato'||meta.rr!==16)throw Error('Zone mapping');
 VigilioDAW.loadTemplate('empty_master');
 qa.openChordTrack();
 const field=document.querySelector('textarea[aria-label="Compases y acordes"]');
 field.value='1 Cmaj7\n2.5 Bb\n4 F#m7';
 field.parentElement.querySelector('button').click();
 if(JSON.stringify(qa.P.chordTrack)!==JSON.stringify(events))throw Error('Global timeline edit');
 const layers=[{rootMidi:48,articulation:'legato'},{rootMidi:60,articulation:'sustain'},{rootMidi:72,articulation:'legato'}];
 qa.recomputeSamplerKeyzones(layers);
 if(layers[0].hiKey!==60||layers[1].loKey!==0||layers[1].hiKey!==127||layers[2].loKey!==61)throw Error('Articulation boundary');
 for(const pid of ['vpiano','vbass']){
  VigilioDAW.addVInstTrack('vsampler');
  const track=qa.P.tracks.filter(t=>t.pluginId==='vsampler').at(-1);
  await qa.renderNativeZones(track,pid);
  const params=track.pluginParams,z=params.zones;
  if(z.length!==72)throw Error('Zones '+z.length);
  for(const zone of z){
   const matches=qa.samplerSelection(params,z,zone.rootMidi,zone.velHi,'sustain',qa.MediaPool).matches;
   if(matches.length!==2||!matches.includes(zone))throw Error('Velocity gap');
   const [x,y]=matches.map(e=>qa.MediaPool.get(e.assetId).channels[0]);
   if(!x.some((v,i)=>v!==y[i]))throw Error('Duplicate takes');
  }
 }
 const pack=await qa.exportProjectPackageInternal({forceBlobDownload:true,autoDownload:false,quiet:true,incompletePolicy:'abort'});
 if(!pack.ok)throw Error(pack.error);
 const loaded=await VigilioDAW.loadProjectPackage(new File([pack.blob],'banks.vdawpack'),{quiet:true});
 if(!loaded.ok)throw Error(loaded.error);
 if(JSON.stringify(events)!==JSON.stringify(qa.P.chordTrack))throw Error('Missing chord track');
 const zones=qa.P.tracks.filter(t=>t.pluginId==='vsampler').flatMap(t=>t.pluginParams.zones);
 if(zones.length!==144||zones.some(z=>!z.absoluteRoot||!qa.MediaPool.get(z.assetId)?.channels?.[0]?.length))throw Error('Bank restoration');
});
await p.evaluate(async()=>{
 VigilioDAW.loadTemplate('empty_master');
 await qa.startPlayback(0);
 document.getElementById('s3uMasterLab').click();
});
await p.waitForFunction(()=>window.__vdUtilApi.getChain()?.processor,null,{timeout:5000});
const lab=p.locator('#vMasterLab');
await lab.getByRole('button',{name:'Limitador',exact:true}).click();
await lab.locator('[data-master-live]:visible').check();
const ceiling=lab.locator('.hw-trims input[type=number]').first();
await ceiling.fill('-3');await ceiling.press('Tab');
await p.waitForFunction(()=>document.querySelector('#vMasterLab').innerText.includes('Escucha en vivo · aplica'),null,{timeout:4000});
await lab.getByRole('button',{name:'Aplicar al máster',exact:true}).filter({visible:true}).click();
if(!await p.evaluate(()=>qa.P.master.ceilDb===-3))throw Error('Hot master commit');
await p.evaluate(()=>{
 const port=window.__vdUtilApi.getChain().processor.port,post=port.postMessage.bind(port);
 window.testCeilings=[];
 port.postMessage=data=>{if(data.ceilDb!=null)testCeilings.push(data.ceilDb);post(data)};
});
await ceiling.fill('-5');await ceiling.press('Tab');
await p.waitForFunction(()=>testCeilings.at(-1)===-5,null,{timeout:3000});
await p.evaluate(()=>{
 qa.stopPlayback();
 if(testCeilings.at(-1)!==-3||qa.P.master.ceilDb!==-3)throw Error('Preview leaked into stop');
 document.querySelector('#vMasterLab').close();
});
require('node:assert/strict').deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
