const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await openStudio(b,1440,900,false);
  const browser=await b.newBrowserCDPSession(),cdp=await p.context().newCDPSession(p);
  const cpu=async()=> (await browser.send('SystemInfo.getProcessInfo')).processInfo.reduce((v,x)=>v+x.cpuTime,0);
  const usage=async()=>{await cdp.send('HeapProfiler.collectGarbage');return (await cdp.send('Runtime.getHeapUsage')).usedSize};
  const before=await usage(),start=await cpu();
  const out=await p.evaluate(async()=>{
   const opts={bars:32,style:'neuro',section:'route',energy:89,breakType:'fracture',ornament:'ruff',ghost:88,ghostKick:53,human:32,groove:'drive'};
   const dp=VigilioDrumPatterns,pattern=dp.generate(opts);
   const kit=VigilioNativeBank.find('drum.stack.neuro'),t=performance.now();
   const bus={trans:true,eq:true,parallel:true,sat:true,glue:true,clip:true,room:true,trim:-2};
   const buffer=await VigilioNativeBank.render(kit,{notes:pattern.notes,bpm:pattern.bpm,bus});
   const ms=performance.now()-t;
   let peak=0,energy=0;
   for(let c=0;c<2;c++)for(const v of buffer.getChannelData(c)){peak=Math.max(peak,Math.abs(v));energy+=v*v}
   return {hits:pattern.notes.length,ms:Math.round(ms),duration:buffer.duration,peak,rms:Math.sqrt(energy/(2*buffer.length)),cache:VigilioDrumDesigner.bytes()}
  });
  const seconds=await cpu()-start,after=await usage();
  console.log({...out,browserCpuSec:seconds,heapBefore:before,heapAfter:after});
  assert(out.cache<=24*1024*1024&&out.rms>.001&&out.peak<1);assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e,errors);process.exitCode=1})
