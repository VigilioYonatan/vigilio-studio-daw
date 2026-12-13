// Verify the actual audible excerpts, including the right channel. No project writes.
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await openStudio(b,1050,760,false);
  await p.click('#vdAcademy');
  await p.waitForSelector('#t-go',{state:'attached'});
  await p.evaluate(()=>{
   const register=window.vdCourse,save=window.vdExamples;
   window.vdCourse=rows=>{
    for(const k of ['vdProduction','vdMix','vdMastering','vdRemix','vdIdentity','vdWorkflow']){
     const lab=window[k];
     if(lab&&!lab.audit)window[k]=Object.assign(opts=>(window.currentLab=lab(opts)),{audit:true})
    }
    window.rows=rows;register(rows)
   };
   window.vdExamples=(id,data)=>{window.packQA=data;save(id,data)}
  });
  const failures=[];
  for(const id of process.argv.slice(2).length?process.argv.slice(2):['arr','sound','production','mixing','mastering','remixing','identity','workflow']){
   await p.evaluate(()=>window.rows=null);
   await p.locator('#'+id).evaluate(b=>b.click());
   await p.waitForFunction(()=>window.rows);
   if(id==='arr'||id==='sound'){
    await p.evaluate(()=>{window.packQA=null;document.querySelector('#vdLearn').shadowRoot.getElementById('a').click()});
    await p.waitForFunction(()=>window.packQA);
   }
   const result=await p.evaluate(async id=>{
    const menu=document.querySelector('#vdLearn').shadowRoot.getElementById('lesson');
    const context=new AudioContext(),problems=[],weak=[];
    let peak=0,minRms=Infinity,low=1;
    try{
     for(const [i,r] of rows.entries()){
      menu.value=i;menu.onchange();
      const pair=[];
      for(const [v,part] of r.pair.entries()){
       const clip=id==='arr'||id==='sound';
       const buf=clip?await context.decodeAudioData(Uint8Array.from(atob(packQA[2*i+v]),x=>x.charCodeAt(0)).buffer):await currentLab.example(v,0);
       const offset=clip?Math.round(part.offset*buf.sampleRate):0;
       const length=clip?Math.round(part.duration*buf.sampleRate):buf.length;
       const channels=Array.from({length:buf.numberOfChannels},(_,j)=>buf.getChannelData(j).subarray(offset,offset+length));
       let sum=0;
       for(const ch of channels)for(let j=0;j<ch.length;j++){peak=Math.max(peak,Math.abs(ch[j]));sum+=ch[j]*ch[j]}
       if(!Number.isFinite(sum)||sum<=1e-9)problems.push([i+1,v,'silence or nonfinite']);
       minRms=Math.min(minRms,Math.sqrt(sum/(length*channels.length)));
       pair.push(channels)
      }
      const [a,b]=pair;if(a.length!==b.length||a[0].length!==b[0].length)continue;
      let delta=0,energy=0,dot=0,aa=0,bb=0;
      for(let k=0;k<a.length;k++)for(let j=0;j<a[k].length;j++){
       const x=a[k][j],y=b[k][j];delta+=(x-y)**2;aa+=x*x;bb+=y*y;dot+=x*y
      }
      energy=Math.max(aa,bb);low=Math.min(low,delta/energy);
      if(delta/energy<1e-8)problems.push([i+1,r.title,'null']);
      if(dot/Math.sqrt(aa*bb)>.999999)weak.push(i+1)
     }
    }finally{await context.close()}
    return {peak,minRms,low,problems,weak}
   },id);
   console.log(id,JSON.stringify(result));failures.push(...result.problems)
  }
  assert.deepEqual(failures,[]);assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
