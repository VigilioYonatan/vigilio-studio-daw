const assert=require('node:assert/strict');
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch({args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(browser,1280,800,false);
  const snapshot=()=>p.evaluate(()=>JSON.stringify(VigilioDAW.getProject()));
  const initial=await snapshot();
  await p.keyboard.press('Alt+u');
  await p.locator('#vdLearn #mixWorkshop').click();
  const q=s=>p.locator('#vdPractice '+s);
  await q('#unit').waitFor();
  assert.equal(await q('#unit option').count(),12);
  const exercise=async id=>{
   await q('#unit').selectOption(id);
   await q('#controls').evaluate(box=>{
    for(const el of box.querySelectorAll('input[type=range]')){
     el.value=parseInt(el.parentElement.querySelector('small').textContent.split('·')[1]);
     el.oninput();el.onchange()
    }
   })
  };
  const click=async id=>q('#'+id).evaluate(el=>el.onclick());
  await exercise('lab5-25');await click('after');
  assert.match(await q('#metrics').innerText(),/LUFS/);
  await q('#monitor').selectOption({index:2});await click('after');
  assert.match(await q('#status').innerText(),/Diferencia/);
  await q('#monitor').selectOption({index:1});await click('before');await click('after');
  await click('wave');
  assert.match(await q('#status').innerText(),/WAV verificado/);
  await q('#answer').selectOption('B sin ganancia de escucha');await click('check');
  assert.match(await q('#status').innerText(),/Aprobado/);
  await click('sendMix');
  assert.equal(await q('#tool').inputValue(),'mastering');
  assert.match(await q('#material').innerText(),/05 · Proyecto/);
  await exercise('lab6-50');
  await q('#monitor').selectOption({index:1});
  await click('before');await click('after');await click('wave');
  console.log(await q('#status').innerText());
  assert.match(await q('#status').innerText(),/WAV verificado/);
  const get=async id=>{
   const pending=p.waitForEvent('download');await click(id);
   return require('node:fs').readFileSync(await (await pending).path())
  };
  const wav=await get('download'),report=JSON.parse(await get('report'));
  assert.equal(wav.readUInt16LE(34),24);assert.equal(wav.readUInt32LE(24),48000);
  assert.equal(wav.length,44+report.frames*6);assert.equal(report.wav.clippedSamples,0);
  assert(report.wav.truePeakDb<=-1&&Math.abs(report.wav.lufsI-report.B.lufsI)<.01);
  let stereo=0;
  for(let i=44;i<wav.length;i+=6)stereo+=Math.abs(wav.readIntLE(i,3)-wav.readIntLE(i+3,3));
  assert(stereo>report.frames*50&&report.B.corr<.9999,'Monitor mono printed to WAV');
  await q('#answer').selectOption('WAV decodificado');await click('check');
  assert.match(await q('#status').innerText(),/Aprobado/);
  await q('#premaster').setInputFiles({name:'reimport.wav',mimeType:'audio/wav',buffer:wav});
  await q('#material').filter({hasText:'reimport.wav'}).waitFor();
  assert(await q('#download').isHidden());
  await click('after');assert.match(await q('#metrics').innerText(),/LUFS/);
  await p.setViewportSize({width:360,height:680});
  assert.equal(await q('dialog').evaluate(d=>d.scrollWidth-d.clientWidth),0);
  await click('resetFile');await click('close');
  await p.locator('#vdPractice').waitFor({state:'detached'});
  assert((await snapshot())===initial,'Workshop modified the project');
  await p.evaluate(()=>vdOpenPractice('mastering'));
  assert.equal(await q('#unit').inputValue(),'lab6-50');
  assert.equal(await q('#score').innerText(),'1 / 12');
  await click('read');
  await p.locator('#vdLearn #ma-guided').waitFor({state:'attached'});
  assert.equal(await p.locator('#vdLearn #lesson').inputValue(),'49');
  const src=require('fs').readFileSync(require('path').join(__dirname,'../academy-lab.js'),'utf8');
  await p.addScriptTag({content:src.replace('window.vdPractice=function','window.audit={units,questions,render,values,match};window.vdPractice=function')});
  console.log(await p.evaluate(async()=>{
   const {units,questions,render,values,match}=audit;
   const list=units.filter(u=>u.course);let knobs=0;
   if(list.length!==24)throw Error('Incomplete courses');
   for(const u of list){
    if(!questions[u.id]?.every(Boolean))throw Error(u.id+' missing question');
    const goal=values(u,true),b=await render(u,goal);
    for(const c of [...u.controls,null]){
     const a=await render(u,c?{...goal,[c.key]:c.start}:values(u));
     let energy=0;
     for(let j=0;j<2;j++){
      const l=a.buffer.getChannelData(j),r=b.buffer.getChannelData(j);
      for(let i=0;i<l.length;i++)energy+=(l[i]-r[i])**2
     }
     if(!(energy>1e-6))throw Error('Inert or invalid '+u.id+' '+c?.key);
     if(c){knobs++;continue}
     for(const x of match([a,b])){
      const m=__vdAnalyzePcm([0,1].map(j=>x.buffer.getChannelData(j).map(s=>s*x.gain)),48000);
      if(!(Math.abs(m.lufsI-x.target)<.15&&m.truePeakDb< -1.95))throw Error(u.id+' loudness');
     }
    }
   }
   return {exercises:list.length,knobs}
  }));
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
