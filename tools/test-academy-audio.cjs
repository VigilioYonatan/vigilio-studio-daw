const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
 const p=await openStudio(b,1440,900,false);p.on('pageerror',e=>console.error(e.message));
 await p.click('#vdAcademy');
 const ui=p.locator('#vdLearn');await p.click('#routeWorkshops');await ui.locator('#a').waitFor();
 await p.evaluate(()=>{
  const load=window.vdCourse;
  window.vdCourse=d=>{
   if(window.vdProduction&&!window.productionWrapped){
    const production=window.vdProduction;window.productionWrapped=true;
    window.vdProduction=args=>(window.qaLab=production(args));
   }
   if(window.vdWorkflow&&!window.workflowWrapped){
    const workflow=window.vdWorkflow;window.workflowWrapped=true;
    window.vdWorkflow=args=>(window.qaLab=workflow(args));
   }
   if(window.vdIdentity&&!window.identityWrapped){
    const identity=window.vdIdentity;window.identityWrapped=true;
    window.vdIdentity=args=>(window.qaLab=identity(args));
   }
   if(window.vdRemix&&!window.remixWrapped){
    const remix=window.vdRemix;window.remixWrapped=true;
    window.vdRemix=args=>(window.qaLab=remix(args));
   }
   if(window.vdMastering&&!window.masterWrapped){
    const master=window.vdMastering;window.masterWrapped=true;
    window.vdMastering=args=>(window.qaLab=master(args));
   }
   if(window.vdMix&&!window.mixWrapped){
    const mix=window.vdMix;window.mixWrapped=true;
    window.vdMix=args=>(window.qaLab=mix(args));
   }
   window.rowsQA=d;load(d)
  };

 });
 for(const [id,total] of [['arr',50],['sound',100],['production',40],['mixing',50],['mastering',50],['remixing',50],['identity',50],['workflow',50]]){
  await p.evaluate(()=>{window.rowsQA=null});
  await ui.locator('#'+id).click();
  await p.waitForFunction(total=>window.rowsQA?.length===total,total);
  if(id==='mastering')await ui.locator('#match').evaluate(el=>el.checked=true);
  await ui.locator('#a').click();await ui.locator('#head').waitFor({state:'attached'});
  if(id==='arr'||id==='sound')await p.evaluate(pairs=>window.packQA=pairs,require('./academy-audio-pairs.cjs')(id==='arr'?'03':'03.5'));
  if(id==='mastering')assert.equal(await ui.locator('#results p').count(),2);
  await ui.locator('#stop').click();
  const result=await ui.evaluate(async (host,id)=>{
   const $=id=>host.shadowRoot.getElementById(id),errors=[],ctx=new AudioContext();
   let peak=0,low=1;
   for(const [i,r] of rowsQA.entries()){
    $('lesson').value=i;$('lesson').onchange();
    if(!$('label').textContent||!$('prompt').textContent.includes('Paso 1')||!r.refs.length||!r.steps.every(Boolean)||!r.quiz[0][1].every(Boolean))errors.push('content '+i);
    for(const [v,part] of r.pair.entries()){
     const bytes=['mixing','production','mastering','remixing','identity','workflow'].includes(id)?null:Uint8Array.from(atob(packQA[i*2+v]),c=>c.charCodeAt(0));
     const data=bytes?await ctx.decodeAudioData(bytes.buffer):await window.qaLab.example(v,0);if(!bytes)assertStereo(data);
     function assertStereo(buf){if(buf.numberOfChannels!==2||buf.sampleRate!==48000||buf.duration<1)errors.push([i,v,'format'])}
     const samples=!bytes?data.getChannelData(0):data.getChannelData(0).subarray(Math.floor(part.offset*data.sampleRate),Math.floor((part.offset+part.duration)*data.sampleRate));
     let max=0;for(const x of samples)max=Math.max(max,Math.abs(x));
     peak=Math.max(peak,max);low=Math.min(low,max);
     if(!(max>0.00001)||bytes&&samples.length<data.sampleRate*part.duration-2)errors.push([i,v,max])
    }
   }
   await ctx.close();$('lesson').value=0;$('lesson').onchange();return {low,peak,errors}
  },id);console.log(id,result);
  assert.deepEqual(result.errors,[]);
  for(const [btn,n] of [['a',2],['b',3]]){
   await ui.locator('#'+btn).click();
   await ui.locator('#prompt').filter({hasText:'Paso '+n}).waitFor({timeout:22000})
  }
  await p.evaluate(()=>{window.qaRandom=Math.random;Math.random=()=>.2});
  await ui.locator('#answers button').evaluateAll(bs=>{for(const btn of bs)if(btn.isConnected)btn.click()});
  await ui.locator('#answers button').first().click();
  await p.waitForFunction(()=>!document.querySelector('#vdLearn').shadowRoot.querySelector('#answers button:nth-child(2)').disabled,null,{timeout:22000});
  await p.evaluate(()=>Math.random=window.qaRandom);
  await ui.locator('#answers button').nth(1).click();
  if(id==='arr')await ui.locator('#slice').selectOption('2');
  else await ui.locator('#amount').evaluate(el=>{el.value=40;el.dispatchEvent(new Event('change'))});
  await ui.locator('#prompt').filter({hasText:'Paso 6'}).waitFor({timeout:22000});
  await ui.locator('#neutral').click();
  for(let j=0;j<3;j++)await ui.locator('#confirm').click();
  assert.match(await ui.locator('#prompt').innerText(),/completada/);
  assert.deepEqual(errors,[])
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})