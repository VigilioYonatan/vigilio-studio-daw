const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await openStudio(browser,320,740,true);
  const root=page.locator('#vdLearn'),panel=id=>root.locator('#'+id);
  const lesson=root.frameLocator('#routeHost iframe'),body=id=>lesson.locator('#'+id);
  const current=id=>root.locator('#routeHost iframe[data-current="'+id+'"]').waitFor({state:'attached'});
  const before=await page.evaluate(()=>JSON.stringify(VigilioDAW.getProject()));
  await page.click('#vdAcademy');await current('base-1');
  assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.endsWith('/academy-01.js'))),false);
  await panel('lesson').selectOption('resumen-base');await current('resumen-base');
  const view=body('visualCourse'),jump=view.locator('[data-tv=showReview37]');
  await view.locator('[data-tv=tab1]').tap();
  await view.locator('[data-tv=project0]').tap();
  await view.locator('[data-tv=isolate2]').tap();
  // A tap can scroll its target into view. Verify the actual screen before tapping.
  const onScreen=async locator=>{
   for(let i=0;i<40;i++){
    const rect=await locator.boundingBox();
    if(rect&&rect.y>=0&&rect.y+rect.height<=page.viewportSize().height)return;
    await page.waitForTimeout(50)
   }
   throw Error('Destino de repaso fuera de la pantalla')
  };
  await jump.tap();
  const back=view.locator('#tvClass37 .tvBack');
  await onScreen(back);await back.tap();await onScreen(jump);
  assert.equal(await view.locator('.tvStudy b').textContent(),'Bass');
  await panel('lesson').selectOption('base-5');await current('base-5');
  const beatFrame=page.frames().find(frame=>frame.name()==='vdTheoryInline');
  assert.equal(await body('beatCount').locator('tr').count(),9);
  assert.deepEqual(await body('beatRoll').locator('i').allTextContents(),['1','2','3','4','1','2','3','4']);
  await beatFrame.evaluate(()=>document.querySelectorAll('#downbeat details').forEach(el=>el.open=true));
  assert.ok(await beatFrame.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  for(const id of ['beatPlay','beatFlat','beatEven','beatGap','beatKit']){
   await body(id).click();await beatFrame.waitForFunction(()=>player);
   const hits=await beatFrame.evaluate(()=>{
    const pcm=player.buffer.getChannelData(0);
    return Array.from({length:player.buffer.duration*2},(_,i)=>
     pcm.subarray(i*22050,i*22050+3000).reduce((v,s)=>Math.max(v,Math.abs(s)),0));
   });
   assert.equal(hits.length,id==='beatGap'?18:16);
   if(id==='beatGap')assert.ok(hits[7]>0&&hits[8]===0&&hits[9]===0&&hits[10]>0);
   if(id==='beatKit')assert.ok(hits.every(h=>h>0));
   if(id==='beatPlay')assert.ok(hits[0]>hits[4]&&hits[4]>hits[2]&&hits[8]===hits[0]);
   if(id==='beatFlat')assert.equal(hits[0],hits[2]);
   await body(id==='beatKit'?'kitStop':id==='beatGap'?'gapStop':'beatStop').click();
   assert.equal(await body('beatRoll').locator('.lit').count(),0);
  }
  await panel('lesson').selectOption('ligar');await current('ligar');
  assert.equal(await beatFrame.evaluate(()=>item.num),13);
  await beatFrame.evaluate(()=>document.querySelectorAll('#tieLab details').forEach(el=>el.open=true));
  assert.ok(await beatFrame.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.equal(await body('dotValues').locator('tr').count(),5);
  assert.equal(await body('tieCells').locator('tr').count(),6);
  const tieLength=body('tieLength');
  assert.equal(await tieLength.inputValue(),'3');
  await body('tieGrid').selectOption('16');
  assert.equal(await tieLength.inputValue(),'6');
  await tieLength.fill('3');
  await body('tieGrid').selectOption('8');
  assert.equal(await tieLength.inputValue(),'1.5');
  await body('tieAudition').click();await beatFrame.waitForFunction(()=>player);
  assert.equal(await beatFrame.evaluate(()=>player.buffer.duration),.75);
  await tieLength.fill('6');
  await body('tieGrid').selectOption('16');
  assert.equal(await tieLength.inputValue(),'12');
  await body('tieAudition').click();await beatFrame.waitForFunction(()=>player);
  assert.equal(await beatFrame.evaluate(()=>player.buffer.duration),3);
  for(const [i,at] of [1,1.5,null].entries()){
   await body('tieCompare').locator('button').nth(i).click();
   await beatFrame.waitForFunction(()=>player&&document.querySelector('#tieCompare i'));
   assert.ok(await beatFrame.evaluate(at=>{
    const pcm=player.buffer.getChannelData(0);
    if(pcm.length!==88200)return false;
    for(const t of [1,1.5]){
     const j=t*44100;
     const rms=Math.sqrt(pcm.slice(j-16,j+16).reduce((sum,v)=>sum+v*v,0)/32);
     if((rms<.005)!==(t===at))return false;
    }
    return true;
   },at),'retrigger at '+at);
  }
  await body('tieStop').click();
  assert.equal(await body('tieCompare').locator('i').count(),0);
  await panel('lesson').selectOption('base-10');await current('base-10');
  await beatFrame.evaluate(()=>document.querySelectorAll('#pulseLab details').forEach(el=>el.open=true));
  assert.ok(await beatFrame.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  for(let i=0;i<4;i++){
   await body('pulseCounts').locator('button').nth(i).click();
   await beatFrame.waitForFunction(()=>player&&pulseDemo);
   assert.equal(await beatFrame.evaluate(()=>player.buffer.length),44100);
   assert.equal(await beatFrame.evaluate(()=>pulseDemo.targets.length),i+1);
  }
  for(const [code,n] of Object.entries({'1/4':4,'1/4T':6,'1/8':8,'1/8T':12,'1/16':16,'1/16T':24,'1/32':32,'1/32T':48,trap:22})){
   await body('pulseSelect').selectOption(code);
   await body('pulsePlay').click();
   await beatFrame.waitForFunction(()=>player&&document.querySelector('#pulseGrid i.lit'));
   assert.equal(await body('pulseGrid').locator('i').count(),n);
   assert.ok(await beatFrame.evaluate(()=>{
    const pcm=player.buffer.getChannelData(0);
    const kick=render([[{p:'K',d:1,v:96}]],60,1);
    const hat=render([[{p:'H',d:.5,v:80}]],60,1);
    const counts=$('pulseSelect').value==='trap'?[4,6,8,4]:[document.querySelectorAll('#pulseGrid i').length];
    const steps=counts.flatMap((n,i)=>Array.from({length:n},(_,j)=>Math.round(44100*(i+j*(4/counts.length)/n))));
    const expected=new Float32Array(176400);
    for(let beat=0;beat<4;beat++)expected.set(kick,beat*44100);
    for(const at of steps)for(let k=0;k<Math.min(3000,hat.length);k++)expected[at+k]+=hat[k];
    return pcm.length===176400&&steps.concat([0,44100,88200,132300]).every(at=>Math.abs(pcm[at+100]-expected[at+100])<.00001);
   }),code);
   await body('pulseStop').click();
   assert.equal(await body('pulseLab').locator('.lit').count(),0);
  }
  for(const [id,group] of [['hear34',2],['hear68',3]]){
   await body(id).click();await beatFrame.waitForFunction(()=>player&&pulseDemo);
   assert.ok(await beatFrame.evaluate(n=>{
    const pcm=player.buffer.getChannelData(0);
    return pcm.length===132300&&Array.from({length:6},(_,i)=>Math.abs(pcm[i*22050+200]/pcm[200]-(i%n ? .4 : 1))<.0001).every(Boolean);
   },group));
  }
  await panel('lesson').selectOption('base-9');await current('base-9');
  assert.ok(await beatFrame.evaluate(()=>!player&&!pulseDemo&&$('pulseLab').hidden));
  const pads=body('kitGrid').locator('[data-step]');
  assert.equal(await pads.count(),24);
  assert.match(await body('kitTotal').textContent(),/^12 ataques/);
  assert.ok(await beatFrame.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  const soloHits=[];
  for(const key of ['K','S','H']){
   await body('kitSounds').locator('[data-voice="'+key+'"]').click();
   await beatFrame.waitForFunction(()=>player&&player.buffer.duration<.4);
   soloHits.push(await beatFrame.evaluate(()=>player.buffer.getChannelData(0)[200]));
   await body('kitGrid').locator('[data-voice="'+key+'"] .laneName button').click();
   await beatFrame.waitForFunction(()=>player&&player.buffer.duration>2);
   const steps=await beatFrame.evaluate(()=>{
    const pcm=player.buffer.getChannelData(0);
    return Array.from({length:8},(_,i)=>pcm.subarray(i*14700,i*14700+1000).some(n=>n!==0)?i:-1).filter(i=>i>=0)
   });
   assert.deepEqual(steps,{K:[0,4],S:[2,6],H:[0,1,2,3,4,5,6,7]}[key]);
  }
  assert.equal(new Set(soloHits).size,3);
  await body('kitMix').click();
  await beatFrame.waitForFunction(()=>document.querySelectorAll('#kitGrid .lit').length===3);
  await body('kitHalt').click();
  assert.equal(await body('kitGrid').locator('.lit').count(),0);
  for(const n of [1,3,5,7])await pads.nth(n).click();
  assert.match(await body('kitTotal').textContent(),/^8 ataques/);
  await body('kitClear').click();await body('kitMix').click();
  assert.match(await body('kitStatus').textContent(),/Activa una casilla/);
  await body('kitReset').click();
  assert.match(await body('kitTotal').textContent(),/^12 ataques/);
  await panel('lesson').selectOption('base-8');await current('base-8');
  const bars=body('velocityRoll').locator('input');
  const velocities=()=>bars.evaluateAll(nodes=>nodes.map(n=>n.valueAsNumber));
  assert.deepEqual(await velocities(),Array(8).fill(80));
  await beatFrame.evaluate(()=>{
   document.querySelectorAll('#accents details').forEach(el=>el.open=true);
   const original=AudioContext.prototype.createGain;
   AudioContext.prototype.createGain=function(){return window.lastGain=original.call(this)};
  });
  assert.ok(await beatFrame.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await body('velB').click();
  await beatFrame.waitForFunction(()=>velocityBus&&document.querySelector('#velocityRoll .lit'));
  assert.deepEqual(await velocities(),[110,50,50,50,110,50,50,50]);
  await bars.nth(3).press('End');
  await beatFrame.waitForFunction(()=>document.querySelector('#velocityRoll label:nth-of-type(4).lit')&&Math.abs(lastGain.gain.value-1.27)<.001);
  await body('velStop').click();
  assert.ok(await beatFrame.evaluate(()=>!velocityBus&&!player&&!document.querySelector('#velocityRoll .lit')));
  await bars.nth(3).press('Home');
  assert.equal((await velocities())[3],1);
  await body('velA').click();
  assert.deepEqual(await velocities(),Array(8).fill(80));
  for(const [i,pattern] of [[0,[110,50,50,50]],[1,[110,50,110,50]],[2,[50,110,50,110]],[3,[50,50,50,110]]]){
   await body('velPatterns').locator('button').nth(i).click();
   assert.deepEqual(await velocities(),pattern.concat(pattern));
  }
  await beatFrame.waitForFunction(()=>velocityBus);
  await panel('lesson').selectOption('base-6');await current('base-6');
  assert.ok(await beatFrame.evaluate(()=>!player&&!velocityBus&&$('accents').hidden));
  const f=page.frames().find(frame=>frame.name()==='vdTheoryInline');
  assert.equal(await body('simCells').textContent(),'8');
  assert.equal(await f.locator('#figureRows tr').count(),7);
  await body('simPlay').click();await f.waitForFunction(()=>player);
  assert.equal(await f.evaluate(()=>player.buffer.duration),2.4);
  await body('simStop').click();
  await f.evaluate(()=>document.querySelectorAll('#figures details').forEach(el=>el.open=true));
  assert.ok(await f.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  for(const [n,d] of [[4,4],[3,4],[2,4],[6,8],[7,8],[4,16],[2,16]]){
   await body('simMeter').selectOption(n+'/'+d);
   for(const grid of [4,8,16,32,64]){
    await body('simGrid').selectOption(String(grid));
    assert.equal(Number((await body('simCells').textContent()).replace(',','.')),n*grid/d);
    assert.equal(await f.locator('#miniRoll i').count(),2*n);
   }
  }
  await body('simBpm').fill('120');await body('simBpm').press('Enter');
  for(const button of await f.locator('#attacks button').all()){
   await button.click();await f.waitForFunction(()=>player);
   assert.equal(await f.evaluate(()=>player.buffer.duration),.5);
   await f.evaluate(()=>stop());
  }
  const groups={base:48,inter:41,avanzado:25,senior:41,trucos:13};
  for(const [id,count] of Object.entries(groups)){
   await panel('level').selectOption(id);await current(id+'-1');
   const options=await panel('lesson').evaluate(el=>Array.from(el.options,o=>[o.value,o.text]));
   assert.equal(options.length,count);
   for(const [key,label] of options){
    await panel('lesson').evaluate((el,key)=>{el.value=key;el.onchange()},key);
    await current(key);
    assert.equal(label.endsWith(await body('title').textContent()),true,key);
    assert.ok(await body('intro').evaluate(el=>el.textContent.length>20&&el.offsetWidth>0),key);
    assert.ok(await body('roll').evaluate(el=>!!el.querySelector('g')&&document.documentElement.scrollWidth<=innerWidth+1),key);
   }
  }
  assert.ok(await panel('next').isDisabled());
  await panel('prev').click();await current('trucos-12');
  await body('notes').fill('Prueba de repaso');
  await body('continue').click();await current('resumen-trucos');
  await panel('prev').click();await current('trucos-12');
  assert.equal(await body('notes').inputValue(),'Prueba de repaso');
  await body('a').click();await body('listen').filter({hasText:/./}).waitFor();
  await panel('mini').click();await panel('mini').click();
  await page.frames().find(f=>f.name()==='vdTheoryInline').waitForFunction(()=>!player);
  await panel('close').click();await page.keyboard.press('Alt+u');await current('trucos-12');
  assert.equal(await body('notes').inputValue(),'Prueba de repaso');
  await panel('routeWorkshops').click();await panel('t-go').waitFor({state:'attached'});
  assert.equal(await panel('lesson').locator('option').count(),24);
  await panel('routeCourse').click();await current('trucos-12');
  await panel('level').selectOption('inter');await current('inter-1');
  await panel('prev').click();
  await page.waitForFunction(()=>document.querySelector('#vdLearn').shadowRoot.getElementById('level').value==='base');
  assert.equal(await panel('lesson').evaluate(el=>el.selectedIndex),47);
  await panel('next').click();await current('inter-1');
  await panel('two').click();await panel('c-go').waitFor({state:'attached'});
  assert.equal(await panel('routeHost').locator('iframe').count(),0);
  await panel('one').click();await current('inter-1');
  await body('notes').focus();await page.keyboard.press('Escape');await root.waitFor({state:'hidden'});
  assert.equal(page.context().pages().length,1);
  assert.equal(await page.evaluate(()=>JSON.stringify(VigilioDAW.getProject())),before);
  // Local files use opaque message origins in Chromium. Verify both directions.
  const local=await browser.newPage();
  local.setDefaultTimeout(7000);
  local.on('pageerror',e=>errors.push(e.message));
  await local.goto(require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href);
  await local.locator('#vdAcademy').evaluate(button=>button.click());
  await local.waitForSelector('#routeHost iframe[data-current="base-1"]',{state:'attached'});
  await local.locator('#vdLearn #level').selectOption('senior');
  await local.waitForSelector('#routeHost iframe[data-current="senior-1"]',{state:'attached'});
  assert.deepEqual(errors,[]);
  console.log('168 lessons in the DAW, mobile, playback stop, notes, level boundaries, 24 workshops and project isolation OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
