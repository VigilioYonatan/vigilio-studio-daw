const {chromium,openStudio}=require('./studio-test-page.cjs');
const {spawnSync}=require('node:child_process');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await openStudio(b,1280,720,false);
  const analyzer=await p.evaluate(()=>window.__vdPcmAnalyzerSource());
  const analyze=Function(analyzer+';return analyzePcm')();
  for(const sr of [44100,48000,96000]){
   for(const test of ['1k','sub','dynamics','stereo','high']){
    const n=sr*4,pcm=new Float32Array(n*2),l=new Float32Array(n),r=new Float32Array(n);
    for(let i=0;i<n;i++){
     const time=i/sr,amp=.25*Math.min(1,i/500,(n-1-i)/500);
     const f=test==='high'?sr/4:test==='sub'?50:1000;
     const v=Math.sin(2*Math.PI*time*f+Math.PI/4)*amp;
     pcm[i*2]=l[i]=v*(test==='dynamics'&&time<2?.06:1);
     pcm[i*2+1]=r[i]=test==='stereo'?v*.22:l[i]
    }
    const a=analyze([l,r],sr);
    const ref=spawnSync('ffmpeg',['-hide_banner','-nostats','-f','f32le','-ar',String(sr),'-ac','2','-i','pipe:0','-af','ebur128=peak=true','-f','null','-'],{input:Buffer.from(pcm.buffer),windowsHide:true});
    if(ref.status!==0)throw ref.error||Error(ref.stderr.toString());
    const summary=ref.stderr.toString().split('Summary:').at(-1);
    const loud=Number(summary.match(/I:\s+([-0-9.]+)/)[1]),peak=Number(summary.match(/Peak:\s+([-0-9.]+)/)[1]);
    console.log(test,sr,a.lufsI.toFixed(2),loud,a.truePeakDb.toFixed(2),peak);
    assert.ok(Math.abs(a.lufsI-loud)<.15);
    assert.ok(Math.abs(a.truePeakDb-peak)<.25)
   }
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
