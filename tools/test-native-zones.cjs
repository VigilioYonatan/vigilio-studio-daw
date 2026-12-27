const path=require('node:path'),fs=require('node:fs'),{chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
(async()=>{const b=await chromium.launch();try{
const p=await openStudio(b,1366,768,false);
const html=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8').replace('window.VigilioDAW={','window.qa={readChordTrack,renderNativeZones,parseMultisampleFilename,samplerSelection,get P(){return P},UI,makeDefaultDevice,MediaPool,exportProjectPackageInternal,inspectProjectPackage,irInsert,irBuffer,collectUsedMediaAssetIds,collectProjectMediaInventory,DEVICE_AUTOMATION,renderDeviceChain,setDockMode,openFloatingPlugin,startPlayback,stopPlayback,_liveDevNodes};window.VigilioDAW={');
await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.qa);await settle(p);await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
await p.evaluate(async()=>{
 const events=qa.readChordTrack('1 Cmaj7\n2.5 Bb\n4 F#m7');
 if(events.map(x=>x.root).join()!=='0,10,6'||events[1].bar!==1.5)throw Error('Chord map');
 const meta=qa.parseMultisampleFilename('G4_staccato_v64-95_rr16.wav');
 if(meta.rootMidi!==67||meta.velLo!==64||meta.velHi!==95||meta.articulation!=='staccato'||meta.rr!==16)throw Error('Zone mapping');
 VigilioDAW.loadTemplate('empty_master');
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
await p.evaluate(()=>{document.querySelector('#vMasterLab').close();qa.stopPlayback()});
require('node:assert/strict').deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
