// Set MASTER_LEGACY to an existing .vdawpack file. No project or audio is written.
// Compare the v228 master engine to the current build, using the same device assets.
const fs=require('node:fs'),{execFileSync}=require('node:child_process'),assert=require('node:assert/strict');
const {openStudio,chromium,errors}=require('./studio-test-page.cjs');
if(!process.env.MASTER_LEGACY){console.log('Set MASTER_LEGACY to run the project regression.');process.exit(0)}
(async()=>{
const browser=await chromium.launch();
try{
 const page=await openStudio(browser,1366,768,false);
 // Optional paired run isolates repeatable DSP from free-running voices.
 const base=process.env.VD_BASE_COMMIT||'280978f39a15dbf96430acfde6f7e0ae2bddf293';
 assert.match(base,/^[a-f0-9]{7,40}$/);
 const old=execFileSync('git',['show',base+':index.html'],{maxBuffer:1e7,encoding:'utf8'});
 const code=fs.readFileSync('index.html','utf8');
 await page.route('http://127.0.0.1/legacy',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:old.replace('window.VigilioDAW={','window.legacyMeasure=measureOfflineExport;window.legacyRender=renderMasterAudioBuffer;window.VigilioDAW={')}));
 await page.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:code
  .replace('async function measureOfflineExport(buffer,sr,settings,signal){','$& window.rawMaster=[buffer,sr,settings];')
  .replace('window.VigilioDAW={','window.testRender=renderMasterAudioBuffer;window.VigilioDAW={')}));
 await page.reload();await page.waitForFunction(()=>window.testRender&&window.__vdIdbRestored);
 await page.evaluate(()=>{
  const frame=document.createElement('iframe');frame.src='/legacy';frame.id='legacy';document.body.appendChild(frame);
  const el=document.createElement('input');el.type='file';el.id='legacyTest';document.body.appendChild(el);
 });
 await page.waitForFunction(()=>document.getElementById('legacy').contentWindow.legacyMeasure);
 await page.locator('#legacyTest').setInputFiles(process.env.MASTER_LEGACY);
 const seed=Number(process.env.VD_LEGACY_SEED||0),bars=Number(process.env.VD_LEGACY_BARS||0);
 assert(Number.isInteger(seed)&&seed>=0&&seed<=65535&&Number.isInteger(bars)&&bars>=0);
 console.log({base,seed,bars});
 const result=await page.evaluate(async({seed,bars})=>{
  const legacy=document.getElementById('legacy').contentWindow;
  const input=document.getElementById('legacyTest').files[0];
  const load=async w=>{
   w.document.querySelectorAll('dialog[open]').forEach(d=>d.close());
   if(!await w.VigilioDAW.loadProjectPackage(input,{quiet:true}))throw Error('load');
   const project=w.VigilioDAW.getProject();
   if(seed)project.renderSeed=seed;
   if(bars){project.loopStart=0;project.loopEnd=Math.min(bars,project.bars)}
  };
  const render=fn=>fn(24,48000,{mode:'master',range:bars?'loop':'all',tailSec:0,inspect:true});
  await load(window);
  const {chans,report:r,history:h}=await render(testRender);
  const baseline=await legacy.legacyMeasure(...window.rawMaster);
  window.rawMaster=null;
  function compare(other){
   let worst=0,sum=0;
   for(const [i,ch] of chans.entries()){
    if(other[i].length!==ch.length)throw Error('Unequal length');
    for(let j=0;j<ch.length;j++){const d=ch[j]-other[i][j];worst=Math.max(worst,Math.abs(d));sum+=d*d}
   }
   return {worst,rms:Math.sqrt(sum/(chans.length*chans[0].length))};
  }
  const sameInput=compare(baseline.chans);
  await load(legacy);
  const oldProject=await render(legacy.legacyRender);
  return {sameInput,fullProject:compare(oldProject.chans),tracks:VigilioDAW.getProject().tracks.length,duration:r.durationSec,tp:r.truePeakDb,lufs:r.lufsI,gr:r.gainReductionDb,mean:r.averageGrDb,at:h?.maxGrSec,safety:r.safetyGrDb,clips:r.clippedSamples};
 },{seed,bars});
 console.log(result);
 assert.ok(result.duration>0&&result.tracks>0);
 assert.equal(result.sameInput.worst,0,'Master DSP changed on identical input');
 assert.ok(result.fullProject.rms<1e-5,'Project difference above -100 dBFS RMS');
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});