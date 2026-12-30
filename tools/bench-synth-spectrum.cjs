const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
(async()=>{
 const b=await chromium.launch();
 try{
 const page=await openStudio(b,1440,900,false);
 const data=await page.evaluate(async()=>{
  const api=s3SerumApi,L=VigilioSynthLab;
  const base={...api.initialSynthState().patch,master:80,engineSeed:9,grainSeed:42,Aon:1,Alevel:65,Aphase:0,Arand:0,Apos:67,Awave:0,AbasicExact:1,Awarp:0,Auni:1,Aoct:0,Aroute:0,Bon:0,Con:0,subOn:0,noiseOn:0,outputClean:1,phaseAlign:1,oscQuality:1,F1on:0,F2on:0,attack:2,decay:3,sustain:100,release:20};
  const measurements=[],bench=[];
  for(const sr of [44100,48000,96000]){
   for(const n of [57,69,81,93,105])for(const mode of [0,6,7]){
    const p={...base,Amode:mode,Aamount:mode?45:0};
    const c=new OfflineAudioContext(2,Math.floor(sr*.55),sr),g=api.graphFor(c,p,[],{transport:true,destination:c.destination});
    const v=api.voice(c,g,p,[],n,108,0,.45,n,false,new Set());
    const a=(await c.startRendering()).getChannelData(0).slice(sr*.1,sr*.4);
    v.dispose();g.dispose?.();
    if(!a.every(Number.isFinite)||!a.some(x=>x))throw Error('silence');
    measurements.push({sr,n,mode,pcm:Array.from(a)});
   }
  }
  for(const count of [32,64,128])for(let repeat=0;repeat<4;repeat++){
   const p={...base,Aon:0,lab:{ops:L.operators({on:true,links:Array.from({length:36},(_,i)=>({depth:i&&i%7===6?25:0}))})}};
   const c=new OfflineAudioContext(2,12000,48000),g=api.graphFor(c,p,[],{transport:true,destination:c.destination});
   const start=performance.now(),vs=Array.from({length:count},(_,i)=>api.voice(c,g,p,[],36+i%48,80,.001,.20,60,false,new Set()));
   const setup=performance.now()-start,a=(await c.startRendering()).getChannelData(0);
   if(!a.every(Number.isFinite)||!a.some(x=>x))throw Error('poly');
   bench.push({count,repeat,nodes:vs[0].nodes.length,setup,total:performance.now()-start,pcm:Array.from(a)});
   vs.forEach(v=>v.dispose());g.dispose?.()
  }
  return {measurements,bench}
 });
 assert.deepEqual(errors,[]);
 const file=process.argv[2];if(file)fs.writeFileSync(path.resolve(file),JSON.stringify(data));
 console.table(data.bench.map(({pcm,...row})=>row));
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
