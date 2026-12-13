const {chromium}=require('./studio-test-page.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await browser.newPage();
  await p.goto(pathToFileURL(process.cwd()+'/academy10/course.html').href);
  const pack=await p.evaluate(()=>{window.qaDecode=new AudioContext();return [...__CIN_HD_PACK,...Object.values(__CIN_EX_PACK),__CIN_PR_PACK]});
  const names=fs.readdirSync('academy10/voice').filter(x=>x.endsWith('.mp3'));
  assert.equal(pack.length,212);assert.equal(names.length,212);
  assert.equal(new Set(pack.map(o=>o.a)).size,pack.length);
  const failures=[];let maxErr=0,peak=0,quiet=1;
  for(const name of names){
   const meta=pack.find(o=>o.a==='voice/'+name);
   if(!meta)throw Error('Unexpected recording '+name);
   const s=await p.evaluate(async plain=>{
    const buffer=await qaDecode.decodeAudioData(Uint8Array.from(atob(plain),c=>c.charCodeAt(0)).buffer);
    const samples=buffer.getChannelData(0);
    let sum=0,max=0;
    for(const v of samples){sum+=v*v;max=Math.max(max,Math.abs(v))}
    return {peak:max,rms:Math.sqrt(sum/samples.length),duration:buffer.duration}
   },fs.readFileSync('academy10/voice/'+name,'base64'));
   const delta=Math.abs(s.duration-meta.t.reduce((a,b)=>a+b,0));
   if(!(s.rms>.0001&&s.peak<2&&s.duration>1&&delta<.25)||!meta.t.every(t=>t>0))failures.push([name,s,delta]);
   maxErr=Math.max(maxErr,delta);peak=Math.max(peak,s.peak);quiet=Math.min(quiet,s.rms);
  }
  console.log({maxErr,peak,quiet,count:names.length,failed:failures.length});
  assert.deepEqual(failures.slice(0,2),[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
