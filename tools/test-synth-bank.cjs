// VD_PW=playwright-core node tools/test-synth-bank.cjs [--levels]
const assert=require('node:assert/strict');
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await openStudio(browser,1440,900,false);
  const stats=await page.evaluate(async()=>{
   const bank=VigilioSynthBank,api=s3SerumApi;
   const check=(ok,msg)=>{if(!ok)throw Error(msg);};
   const matrix=api.productionMatrix(),patches=new Set(),phrases=new Set(),rows=[];
   for(const e of bank.list()){
    const s=bank.state(e),notes=bank.demo(e),id=e.id;
    const opt={seed:56,variation:80,lock:['volume','pitch','sub','envelope'],macros:{M1:18}};
    const v=bank.state(e,opt);
    check(JSON.stringify(v)===JSON.stringify(bank.state(e,opt)),id+' unstable variation');
    for(const k of ['attack','release','Afine','master','subLevel'])check(s.patch[k]===v.patch[k],id+' lock '+k);
    check(v.patch.macro1===18,id+' macro');
    for(const p of [s.patch,v.patch])for(const [k,d] of Object.entries(api.D))check(Number.isFinite(p[k])&&p[k]>=d.min&&p[k]<=d.max,id+' '+k+' = '+p[k]);
    for(const [src,t,amt] of s.routes)check(matrix.sources.includes(src)&&matrix.destinations.includes(t)&&Number.isFinite(amt),id+' '+src+' '+t);
    check(bank.macros(s).every(x=>x.target),id+' macros');
    patches.add(JSON.stringify(s));phrases.add(JSON.stringify(notes));
    const t=performance.now();
    const buffer=await api.render(s.patch,s.routes,notes,e.bpm,1,s.fxChain);
    let peak=0,sum=0,h=2166136261;
    const len=Math.min(buffer.length,Math.floor(240/e.bpm*buffer.sampleRate));
    for(let c=0;c<buffer.numberOfChannels;c++){
     const data=buffer.getChannelData(c);
     for(let i=0;i<data.length;i++){
      const v=data[i];peak=Math.max(peak,Math.abs(v));
      if(i<len)sum+=v*v;
      if(i%47===0)h=Math.imul(h^Math.round(v*32767),16777619);
     }
    }
    const db=x=>+(20*Math.log10(x)).toFixed(2);
    const rms=Math.sqrt(sum/(len*buffer.numberOfChannels));
    check(Number.isFinite(peak)&&Number.isFinite(rms)&&rms>.0001,id+' defective audio');
    rows.push({id,master:s.patch.master,peak:db(peak),rms:db(rms),hash:h,ms:Math.round(performance.now()-t)});
   }
   return {rows,patches:patches.size,phrases:phrases.size};
  });
  const {rows}=stats;
  if(process.argv.includes('--levels'))console.log(JSON.stringify(rows.map(x=>[x.id,x.master,x.peak,x.rms])));
  console.log({count:rows.length,patches:stats.patches,phrases:stats.phrases,hashes:new Set(rows.map(x=>x.hash)).size,peak:Math.max(...rows.map(x=>x.peak)),rms:[Math.min(...rows.map(x=>x.rms)),Math.max(...rows.map(x=>x.rms))],ms:rows.reduce((n,x)=>n+x.ms,0)});
  assert.equal(rows.length,174);assert.equal(stats.patches,174);assert.equal(stats.phrases,174);
  assert.equal(new Set(rows.map(x=>x.hash)).size,174);
  assert.deepEqual(rows.filter(x=>x.peak>=0||x.rms< -45),[]);
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
