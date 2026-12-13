// Render actual route signals through Web Audio in a fresh offline context per example.
const {chromium}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await browser.newPage();
  await p.goto(pathToFileURL(process.cwd()+'/academy10/course.html').href);
  const report=await p.evaluate(async()=>{
   const problems=[],types=new Set();
   async function render(d,b,rate=16000){
    ctx=new OfflineAudioContext(2,rate*(d.lesson?9:5),rate);
    bus=ctx.createGain();bus.connect(ctx.destination);
    audio=()=>ctx;
    if(d.lesson)demo(d.lesson,b);else v4PlayDemo(d,b);
    const rendered=await ctx.startRendering();
    const x=new Float32Array(rendered.length*2);
    for(let ch=0;ch<2;ch++)x.set(rendered.getChannelData(ch),ch*rendered.length);
    let sum=0,peak=0;
    for(const v of x){sum+=v*v;peak=Math.max(peak,Math.abs(v))}
    const rms=Math.sqrt(sum/x.length);
    if(!(rms>1e-5&&peak<1))problems.push([d.i??d.r,d.j,d.l,b,'level',rms,peak]);
    return {x,rms}
   }
   let pairs=0;
   for(let r=0;r<15;r++)for(let j=0;j<10;j++)for(let l=0;l<4;l++){
    const d=v4Demo(r,j,l),a=await render(d,false),b=await render(d,true);
    types.add(d.type);pairs++;
    let diff=0;
    for(let i=0;i<a.x.length;i++)diff+=(a.x[i]/a.rms-b.x[i]/b.rms)**2;
    if(!(diff/a.x.length>1e-7))problems.push([r,j,l,d.type,'same']);
    if(d.type==='arp'||d.type==='delay'){
     // First pitch must be identical. Compare the dry note to the first echo input.
     if(d.type==='delay'&&!a.x.slice(0,4000).every((x,i)=>Math.abs(x-b.x[i])<1e-5))problems.push([r,j,l,'dry note']);
     if(d.type==='arp'&&d.b[0]!==d.a[0])problems.push([r,j,l,'arp'])
    }
   }
   const repeats=[];
   for(const [i,lesson] of LESSONS.entries()){
    const d={i,lesson};
    const a=await render(d,false),b=await render(d,true);
    let diff=0;for(let j=0;j<a.x.length;j++)diff+=(a.x[j]-b.x[j])**2;
    if(diff<1e-7)repeats.push(i+1);
   }
   // A pair of identical examples is deliberately used for dictation and delayed recall.
   for(const rate of [44100,48000,96000]){
    const d={i:141,lesson:LESSONS[141]};
    const ratios=[];
    for(const b of [false,true]){
     const {x}=await render(d,b,rate);
     const max=i=>Math.max(...x.subarray(rate*i*.4,rate*(i*.4+.4)).map(Math.abs));
     ratios.push(max(2)/max(3))
    }
    if(!(ratios[0]>3&&ratios[1]<2))problems.push([rate,'compression',ratios])
   }
   return {pairs,repeats,types:types.size,failures:problems.length,examples:problems.slice(0,5)}
  });
  console.log(report);assert.equal(report.pairs,600);assert.deepEqual(report.repeats,[154,159]);assert.equal(report.failures,0);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
