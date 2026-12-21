// Run alone. Browser process CPU seconds and total working sets include the UI.
// Headless output is a virtual device. These are not physical interface guarantees.
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const {execFileSync}=require('node:child_process');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const snapshot=async session=>{
 const {processInfo}=await session.send('SystemInfo.getProcessInfo');
 const at=performance.now();
 const ids=processInfo.map(x=>Number(x.id)).filter(Number.isSafeInteger);
 let ram=null;
 if(process.platform==='win32'){
  const bytes=execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',
   '(Get-Process -Id '+ids.join(',')+' -ErrorAction SilentlyContinue | Measure-Object WorkingSet64 -Sum).Sum'],{windowsHide:true});
  ram=Math.round(Number(bytes)/1048576);
 }
 return {at,cpu:processInfo.reduce((s,x)=>s+x.cpuTime,0),ram};
};
(async()=>{
 const rows=[];
 const baseline=process.argv[2];
 if(baseline)assert.match(baseline,/^[0-9a-f]{7,40}$/);
 for(const ref of baseline?[baseline,'current'] : ['current']){
  const html=ref==='current'?fs.readFileSync(path.join(root,'index.html'),'utf8'):
    execFileSync('git',['-c','safe.directory='+root.replaceAll('\\','/'),'show',ref+':index.html'],{cwd:root,maxBuffer:50*1024**2,encoding:'utf8'});
  const browser=await chromium.launch({args:['--enable-precise-memory-info','--autoplay-policy=no-user-gesture-required']});
  try{
   const s=await browser.newBrowserCDPSession(),p=await openStudio(browser,1280,800,false);
   await p.route('http://127.0.0.1/',route=>route.fulfill({contentType:'text/html;charset=utf-8',body:html}));
   await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored);
   const trials=process.env.VD_LARGE==='1'?[[128,1]]:[[10,1],[25,1],[50,1],[100,1],...(ref==='current'?[[25,2]]:[])];
   for(const [count,detail] of trials){
    const config=await p.evaluate(async({count,detail})=>{
     const a=s3SerumApi,c=new AudioContext({sampleRate:48000,latencyHint:'interactive'});await c.suspend();
     const init=a.initialSynthState().patch,patch={...init,Alevel:55,Auni:3,Arand:0,F1on:1,Aroute:1,F1drive:12,
      F1cut:58,F1res:8,lfoRate:7,lfoDepth:95,matrixDetail:detail};
     const rt=[['LFO1','F1cut',20],['LFO1','Alevel',18]],plan=a.compileVoiceAutomation(rt);
     const post=c.createGain(),meter=c.createAnalyser();post.gain.value=.3/count;post.connect(meter).connect(c.destination);
     const live=[],start=c.currentTime+.12;
     for(let i=0;i<count;i++){
      const comp=c.createDynamicsCompressor();comp.connect(post);
      const graph={transport:true,input:comp};
      const v=a.voice(c,graph,patch,rt,42+i%24,95,start,12,42,false,plan.targets);
      a.scheduleVoiceAutomation(c,v,patch,rt,start,12,()=>null,{},plan);
      live.push(v);
     }
     window.testLive={c,meter,live};await c.resume();return {sr:c.sampleRate,baseMs:1000*c.baseLatency};
    },{count,detail});
    await p.waitForTimeout(500);
    const a=await snapshot(s);
    const result=await p.evaluate(async()=>{
     const {c,meter}=testLive,start=c.currentTime,wall=performance.now(),old=c.playbackStats?.underrunDuration;
     const x=new Float32Array(meter.fftSize);let peak=0;
     for(let i=0;i<30;i++){
      await new Promise(done=>setTimeout(done,100));meter.getFloatTimeDomainData(x);
      for(const v of x)peak=Math.max(peak,Math.abs(v));
     }
     return {wall:+((performance.now()-wall)/1000).toFixed(2),seconds:+(c.currentTime-start).toFixed(2),peak:+peak.toFixed(4),
       underrunMs:Number.isFinite(old)?+((c.playbackStats.underrunDuration-old)*1000).toFixed(2):null};
    });
    const b=await snapshot(s);
    await p.evaluate(async()=>{await testLive.c.close();delete window.testLive});
    const row={ref,count,detail,...config,...result,cpuCores:+((b.cpu-a.cpu)*1000/(b.at-a.at)).toFixed(2),workingSetMiB:b.ram};
    console.log(JSON.stringify(row));rows.push(row);
    assert.ok(result.peak>0&&result.peak<1);
    const dev=await p.context().newCDPSession(p);await dev.send('HeapProfiler.collectGarbage');await dev.detach();
   }
  }finally{await browser.close()}
 }
 assert.deepEqual(errors,[]);
})().catch(e=>{console.error(e);process.exitCode=1});
