// Browser regression suite including dry synthesis and the DAW's actual MIDI path.
const assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const testWind=require('./test-brass.cjs');
const testWindLive=require('./test-brass-live.cjs');

async function checkWoodwinds(){
 const browser=await chromium.launch();
 try{
  const page=await openStudio(browser,1366,840,false);
  await page.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));
  await page.locator('[data-addvinst=vwoodwinds]').first().evaluate(b=>b.click());
  await settle(page);
  const report=await page.evaluate(async()=>{
   const d=VigilioDAW,t=d.getProject().tracks[0],sr=48000;
   if(t.pluginId!=='vwoodwinds')throw Error('Wrong track');
   const synth=async(model,note,art='sustain')=>{
    const oc=new OfflineAudioContext(1,sr,sr);
    d.triggerVInstNote(oc,{...t,pluginParams:{model,natural:true,air:0,lip:0,vibrato:0,bendTime:135}},note,97,0,.9,oc.destination,{offline:true,art});
    return (await oc.startRendering()).getChannelData(0);
   };
   function harmonic(samples,freq){
    let re=0,im=0;
    for(let i=sr*.3;i<sr*.8;i++){
     const phase=i*2*Math.PI*freq/sr;
     re+=Math.cos(phase)*samples[i];im+=Math.sin(phase)*samples[i];
    }
    return Math.hypot(re,im);
   }
   const ratio=async(model,note)=>{
    const a=await synth(model,note),hz=440*2**((note-69)/12);
    return harmonic(a,hz*2)/harmonic(a,hz);
   };
   // Compare local cycle length of the two plateaus of each 10 Hz trill.
   function pitch(a,at){
    const crossings=[];
    for(let i=Math.round((at-.012)*sr);i<(at+.012)*sr;i++){
     if(a[i-1]<0&&a[i]>=0)crossings.push(i-a[i]/(a[i]-a[i-1]));
    }
    return sr*(crossings.length-1)/(crossings.at(-1)-crossings[0]);
   }
   const steps=[];
   for(const art of ['trillHalf','trillWhole']){
    const a=await synth('flute',81,art);
    steps.push(1200*Math.log2(pitch(a,.55)/pitch(a,.5)));
   }
   return {steps,low:await ratio('clarinet',57),upper:await ratio('clarinet',76),sax:await ratio('altoSax',57)};
  });
  console.log(report);
  assert.ok(report.low<report.upper*.5&&report.low<report.sax*.5,'chalumeau register');
  report.steps.forEach((cents,i)=>assert.ok(Math.abs(cents-100*(i+1))<12,'trill interval'));
  await page.locator('[data-nb=vwoodwinds]').first().evaluate(b=>b.click());
  await settle(page);
  await page.selectOption('#nbMode','both');
  await page.click('#nbApply');
  await settle(page);
  const clip=await page.evaluate(()=>{
   const d=VigilioDAW,p=d.getProject(),c=p.clips[0];
   d.openClipInDetailView(c);d.getUIState().selNotes=new Set([0]);d.renderDetailStrip();
   return c.notes.length;
  });
  assert.ok(clip>0);
  await page.locator('#vdPrNumArt').evaluate(el=>{
   el.value='trillWhole';el.dispatchEvent(new Event('change',{bubbles:true}));
  });
  assert.equal(await page.evaluate(()=>VigilioDAW.getProject().clips[0].notes[0].art),'trillWhole');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}

(async()=>{
 await testWind(true);
 await checkWoodwinds();
 await testWindLive(true);
})().catch(err=>{console.error(err);process.exitCode=1});
