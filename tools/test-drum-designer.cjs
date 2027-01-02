const assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
global.window={};require('../vigilio-drum-designer.js');
const dsp=window.VigilioDrumDesigner;
assert.equal(dsp.sounds.length,275);
assert.equal(new Set(dsp.sounds.map(s=>s.id)).size,275);
assert.deepEqual(dsp.groups.map(([f])=>dsp.sounds.filter(s=>s.family===f).length),[40,50,35,20,20,40,40,30]);
const spectra=new Set();
for(const s of dsp.sounds){
 const pcm=dsp.render(dsp.patch(s.id));
 let peak=0,power=0;
 for(const x of pcm){peak=Math.max(peak,Math.abs(x));power+=x*x}
 assert(peak<1&&power/pcm.length>1e-6,s.id);
 // Normalize level before comparing rough band energy, envelope and zero crossings.
 const features=[];
 for(let j=0;j<10;j++){
  let sum=0,diff=0,zero=0;
  for(let i=1+Math.floor(j*pcm.length/10);i<(j+1)*pcm.length/10;i++){
   sum+=pcm[i]**2;diff+=(pcm[i]-pcm[i-1])**2;zero+=pcm[i]*pcm[i-1]<0
  }
  features.push(Math.round(100*sum/power),Math.round(100*diff/power),zero)
 }
 spectra.add(features.join(','))
}
assert.equal(spectra.size,275);
const sn=dsp.kit('neuro',2);
assert.notDeepEqual(dsp.render(sn,44100,34),dsp.render(sn,44100,111));
assert.notDeepEqual(dsp.render(sn,44100,111,0),dsp.render(sn,44100,111,1));
const test=dsp.patch('kick.4.0');
test.layers.push(dsp.layer('kick.4.0',{invert:true}));
assert(dsp.render(test).every(x=>x===0));
test.layers[1].shift=2;assert(dsp.render(test).some(x=>x!==0));
test.layers.push(...Array.from({length:7},()=>dsp.layer('kick.4.0')));
assert.equal(dsp.clean(test),null);
assert.equal(dsp.clean({v:1,layers:[{id:'missing'}]}),null);
assert(dsp.bytes()<=24*1024*1024);
console.log('275 distinct normalized signatures, RR, velocity, polarity, alignment, layer limit OK');
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await openStudio(b,1440,900,false);
  const project=()=>p.evaluate(()=>VigilioDAW.getProject());
  const click=async s=>{await p.locator(s).first().evaluate(e=>e.click());await settle(p)};
  await p.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));await settle(p);
  await click('#vdAddDrumBtn');
  const orig=await project();
  await click('[data-nb=drum]');await p.click('#nbSounds');
  await p.waitForSelector('#vdLab[open]');
  await p.selectOption('#dsCategory','');
  assert.equal(await p.locator('#dsList button').count(),275);
  await p.selectOption('#dsCategory','kick');
  await p.selectOption('#dsRecipe','neuro');
  await p.click('#dsPlay');await p.waitForFunction(()=>dsMsg.textContent.includes('toma'));
  for(const [width,height] of [[390,844],[1440,900]]){
   await p.setViewportSize({width,height});await settle(p);
   assert(await p.evaluate(()=>vdLab.scrollWidth<=vdLab.clientWidth+1));
   if(process.env.DP_CAPTURE)await p.locator('#vdLab').screenshot({path:process.env.TEMP+'/ds'+width+'.png'})
  }
  await p.click('#dsBefore');
  await p.click('#dsSoft');await p.click('#dsHard');await p.click('#dsStop');
  await p.locator('#dsLayers button').nth(1).click();
  await p.click('#dsmute');await p.click('#dsSoft');await p.click('#dsSolo');
  await p.waitForFunction(()=>dsMsg.textContent==='Solo · Capa 2 · Vel 72');
  assert.equal(await p.inputValue('#dsVelocity'),'38');
  assert.equal(await p.getAttribute('#dsmute','aria-pressed'),'true');
  await p.click('#dsmute');await p.click('#dsHard');
  await p.click('#dsPool');assert.match(await p.textContent('#dsMsg'),/Media Pool/);
  assert.deepEqual((await project()).drumRacks,orig.drumRacks);
  for(let i=await p.locator('#dsLayers button').count();i<8;i++)await p.click('#dsAdd');
  assert(await p.isDisabled('#dsAdd'));
  await p.click('#dsinvert');await p.click('#dsApply');await settle(p);
  const after=await project(),pad=Object.values(after.drumRacks)[0].find(x=>x.drumDesign);
  assert.equal(pad.drumDesign.layers.length,8);
  assert(pad.drumDesign.layers[7].invert);
  await p.evaluate(()=>VigilioDAW.undo());await settle(p);
  assert.deepEqual((await project()).drumRacks,orig.drumRacks);
  await click('[data-nb=drum]');
  await p.click('[data-id="drum.stack.neuro"]');
  await p.waitForFunction(()=>nbMsg.textContent.includes('nivel'));
  await p.selectOption('#nbMode','both');await p.click('#nbApply');await settle(p);
  assert.equal(await p.evaluate(()=>nb.open?nbMsg.textContent:'ok'),'ok');
  const loaded=await project();
  assert.equal(Object.values(loaded.drumRacks)[0].filter(x=>x.drumDesign).length,16);
  assert.equal(loaded.clips.length,1);
  const result=await p.evaluate(async()=>{
   const o={quiet:true,forceBlobDownload:true,autoDownload:false,useSavePicker:false,incompletePolicy:'abort'};
   const pkg=await VigilioDAW.exportProjectPackage(o);
   if(!pkg.blob)throw Error('missing package');
   const next=await VigilioDAW.loadProjectPackage(new File([pkg.blob],'test.vdawpack'),o);
   return next.ok
  });
  assert(result);
  const reopened=await project();
  assert.deepEqual(Object.values(reopened.drumRacks)[0].map(x=>x.drumDesign),Object.values(loaded.drumRacks)[0].map(x=>x.drumDesign));
  await click('[data-nb=drum]');
  await p.click('[data-id="drum.design.dnb"]');
  await p.waitForFunction(()=>nbMsg.textContent.includes('nivel'));
  await p.click('#nbApply');await settle(p);
  const restored=Object.values((await project()).drumRacks)[0];
  assert(restored.every(x=>!x.drumDesign&&!x.drumDesignKit&&!x.drumDesignBase));
  assert.deepEqual(restored.map(x=>[x.pitch,!!x.reverse]),Object.values(orig.drumRacks)[0].map(x=>[x.pitch,!!x.reverse]));
  assert.deepEqual(errors,[]);
  console.log('PASS: designer, pool, 8 layers, Undo, native Stack, project package reload')
 }finally{await b.close()}
})().catch(e=>{console.error(e,errors);process.exitCode=1});
