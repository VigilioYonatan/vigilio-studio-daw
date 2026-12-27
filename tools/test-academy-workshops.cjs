const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
(async()=>{
 const b=await chromium.launch({args:['--mute-audio','--autoplay-policy=no-user-gesture-required','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
 try{
  const p=await openStudio(b,1100,750,false);
  p.setDefaultTimeout(12000);
  const snapshot=()=>p.evaluate(()=>JSON.stringify(VigilioDAW.getProject()));
  const before=await snapshot();
  const q=s=>p.locator('#vdPractice '+s);
  const choose=async n=>q('#group').selectOption(String(n));
  const play=async()=>{
   await q('#after').click();
   await p.waitForFunction(()=>!document.querySelector('#vdPractice').shadowRoot.querySelector('#after').disabled);
   assert.match(await q('#metrics').textContent(),/LUFS/,await q('#status').textContent())
  };
  await p.evaluate(()=>vdOpenPractice('synth'));
  assert.equal(await q('#group option').count(),12);
  const audit=await p.evaluate(()=>{
   const root=document.querySelector('#vdPractice').shadowRoot;
   const group=root.querySelector('#group'),unit=root.querySelector('#unit');
   let count=0;
   for(let g=31;g<=39;g++){
    group.value=g;group.onchange();
    for(const id of Array.from(unit.options,x=>x.value)){
     unit.value=id;unit.onchange();
     if(!root.querySelector('#recipe').textContent.includes('Init')||!root.querySelector('#question').textContent)throw Error(id);
     count++
    }
   }
   return count
  });
  assert.equal(audit,34);
  for(const g of [31,32,33]){
   await choose(g);
   if(!await q('#store').isVisible())await q('#bank summary').click();
   await q('#store').click()
  }
  await choose(40);
  assert.match(await q('#projectStatus').textContent(),/completo/);
  const get=async id=>{
   const dl=p.waitForEvent('download');await q(id).click();
   return fs.readFileSync(await (await dl).path())
  };
  const json=await get('#exportBank');
  await q('#remove').click();
  await q('#bankFile').setInputFiles({name:'bank.json',mimeType:'application/json',buffer:json});
  await q('#saved option').nth(4).waitFor({state:'attached'});
  await q('#recall').click();
  assert.equal(await q('#group').inputValue(),'33');
  await choose(41);
  assert.equal(await q('#unit option').count(),20);
  await q('#capture').click();await q('#take').filter({hasText:'Grabando'}).waitFor();
  await p.waitForTimeout(750);await q('#capture').click();
  await q('#take').filter({hasText:'Mi grabación'}).waitFor();
  await q('#demo').click();
  await play();const wav=await get('#wave');
  assert.equal(wav.toString('ascii',0,4),'RIFF');assert.equal(wav.readUInt16LE(34),24);
  await q('#audioFile').setInputFiles({name:'take.wav',mimeType:'audio/wav',buffer:wav});
  await q('#take').filter({hasText:'take.wav'}).waitFor();
  await q('#unit').selectOption('v52');
  const cycle=await get('#cycle');assert.equal(cycle.length,44+2048*8);
  for(const n of [45,46,48,52,53,54,55,56]){
   await q('#unit').selectOption('v'+n);await play()
  }
  await q('#print').click();assert.match(await q('#take').textContent(),/G1/);
  await q('#original').click();assert.match(await q('#take').textContent(),/G0/);
  await q('#unit').selectOption('v60');await play();
  assert.equal((await snapshot())===before,true,'Unrequested project change');
  await p.setViewportSize({width:360,height:680});
  assert.equal(await q('dialog').evaluate(d=>d.scrollWidth-d.clientWidth),0);
  await q('#unit').selectOption('v46');await play();
  const count=JSON.parse(before).tracks.length;
  await q('#insert').click();await p.locator('#vdPractice').waitFor({state:'detached'});
  assert.equal(JSON.parse(await snapshot()).tracks.length,count+1);
  await p.evaluate(()=>vdOpenPractice('synth'));
  await choose(39);await q('#unit').selectOption('w39-granular');await play();
  await q('#insert').click();await p.locator('#vdPractice').waitFor({state:'detached'});
  const project=JSON.parse(await snapshot()),last=project.tracks.at(-1);
  assert.equal(project.tracks.length,count+2);
  assert.equal(project.serumStates[last.id].patch.Amode,2);
  assert.notEqual(project.serumStates[last.id].patch.AsmpId,'lab-grain');
  assert.deepEqual(errors,[]);
  console.log('Bank, simulated microphone, local WAV, table, voice playback, resampling, mobile, explicit MIDI insertion OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
