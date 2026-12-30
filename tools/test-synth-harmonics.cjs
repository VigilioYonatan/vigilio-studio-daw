// Harmonic comb test. The 200 ms window contains whole cycles for these pitches.
// Subtract the time-domain average of repeated cycles to expose non-harmonic content.
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await openStudio(browser,1366,768,false);
  const rows=await page.evaluate(async()=>{
   const api=s3SerumApi;
   const base={...api.initialSynthState().patch,master:80,engineSeed:9,Aon:1,Alevel:65,Aphase:0,Arand:0,Awave:0,AbasicExact:1,Awarp:0,Auni:1,Aoct:0,Aroute:0,Bon:0,Con:0,subOn:0,noiseOn:0,outputClean:1,phaseAlign:1,oscQuality:1,F1on:0,F2on:0,attack:2,decay:3,sustain:100,release:20};
   const gcd=(x,y)=>y?gcd(y,x%y):x;
   const rows=[];
   for(const sr of [44100,48000,88200,96000])for(const n of [57,69,81,93,105,117]){
    const f=440*2**((n-69)/12),period=sr/gcd(sr,f);
    const configs=[0,33,67,100].map(Apos=>({Apos,Amode:0,Aamount:0}));
    for(const Amode of [6,7])for(const AratioHD of [1,4,16])for(const Aamount of [10,65,100]){
     configs.push({Amode,AratioHD,Aamount,Apos:67});
    }
    for(const config of configs){
     const p={...base,...config},c=new OfflineAudioContext(2,sr*.3,sr);
     const g=api.graphFor(c,p,[],{transport:true,destination:c.destination});
     const v=api.voice(c,g,p,[],n,108,0,.29,n,false,new Set());
     const y=(await c.startRendering()).getChannelData(0);
     const mean=new Float64Array(period);
     const count=Math.floor(sr*.2/period);
     let total=0,noise=0;
     for(let i=0;i<count*period;i++){
      const x=y[sr*.05+i];total+=x*x;mean[i%period]+=x/count;
     }
     for(let i=0;i<count*period;i++)noise+=(y[sr*.05+i]-mean[i%period])**2;
     v.dispose();g.dispose?.();
     if(!Number.isFinite(total)||total<1e-9)throw Error(JSON.stringify({sr,n,config,total}));
     rows.push({sr,n,...config,db:10*Math.log10(Math.max(1e-18,noise/total))});
    }
   }
   return rows;
  });
  assert.deepEqual(errors,[]);
  assert.equal(rows.length,528);
  for(const mode of [0,6,7]){
   const group=rows.filter(r=>r.Amode===mode).sort((a,b)=>b.db-a.db);
   console.log(group.length,group[0]);
   assert.ok(group[0].db< -65);
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
