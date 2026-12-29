const assert=require('node:assert/strict');
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch({args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
 try{
 const p=await openStudio(browser,1280,800,false);
 const snapshot=()=>p.evaluate(()=>JSON.stringify([VigilioDAW.getProject(),s3SerumApi.exportState()]));
 await p.evaluate(()=>{
  const m=VigilioDAW;m.addTrack();
  const a=m.getProject().tracks,i=a.length-1;m.openFloatingPlugin(i,'inst_'+a[i].id)
 });
 const learn=p.locator('[data-vd-learn=synth]:visible').first();
 await learn.waitFor();
 const initial=await snapshot();
 assert.equal(await p.evaluate(()=>typeof window.vdPractice),'undefined');
 await learn.click();
 const lab=p.locator('#vdPractice'),q=s=>lab.locator(s);
 await q('dialog').waitFor();
 assert.equal(await q('#unit option').count(),23);
 await q('#check').click();
 assert.match(await q('#status').innerText(),/82/);
 await q('#before').click();
 await p.waitForFunction(()=>document.querySelector('#vdPractice').shadowRoot.querySelector('#metrics').textContent.includes('LUFS'));
 await q('#controls input[type=range]').press('Home');
 const dial=await q('.dial').boundingBox();
 await p.mouse.move(dial.x+20,dial.y+20);await p.mouse.down();await p.mouse.move(dial.x+20,dial.y-30);await p.mouse.up();
 assert(+await q('#controls input[type=range]').inputValue()>0);
 await q('[type=number]').fill('82');await q('[type=number]').press('Enter');
 assert.equal(await q('#controls input[type=range]').inputValue(),'82');
 await q('#check').click();assert.match(await q('#status').innerText(),/ambas/);
 await q('#after').click();
 await p.waitForFunction(()=>document.querySelector('#vdPractice').shadowRoot.querySelector('#status').textContent.includes('evaluar'));
 await q('#answer').selectOption('Solo más subgrave');
 await q('#check').click();assert.equal(await q('#score').innerText(),'0 / 23');
 await q('#answer').selectOption('Más agudos');
 await q('#check').click();assert.match(await q('#status').innerText(),/Aprobado/);
 await q('#next').click();await q('#close').click();await lab.waitFor({state:'detached'});
 assert.equal((await snapshot())===initial,true,'practice changed project or live synth');
 await learn.click();assert.equal(await q('#unit').inputValue(),'sources');assert.equal(await q('#score').innerText(),'1 / 23');
 await q('#unit').selectOption('path');assert.equal(await q('#controls input[type=range]').inputValue(),'82');
 await q('#read').click();
 await p.locator('#vdLearn #lesson option[value="99"]').waitFor({state:'attached'});
 assert.equal(await p.locator('#vdLearn #lesson option').count(),100);
 await p.locator('#vdLearn #openLab').click();
 await q('#tool').selectOption('all');assert.equal(await q('#list button').count(),1104);
 assert.equal(await q('#list button').filter({hasText:'Pulso, rejilla y frase musical'}).count(),1);
 assert.equal(await q('#list button').filter({hasText:'Prosodia musical'}).count(),1);
 await q('#query').fill('quena');await q('#list button').filter({hasText:/Instrumento · Quena/}).last().click();
 await p.frameLocator('#vdLearn #masteryHost iframe').locator('#routes [data-v4topic="9"].on').waitFor();
 await p.locator('#vdLearn #openLab').click();
 await q('#tool').selectOption('comp');assert.match(await q('#guide').innerText(),/dinámica/);
 assert.deepEqual(await p.evaluate(()=>{
  const r=document.querySelector('#vdPractice').shadowRoot,t=r.querySelector('#tool');
  return [...t.options].filter(o=>{t.value=o.value;t.onchange();return !r.querySelector('#list button')}).map(o=>o.value)
 }),[]);
 console.log('Device entry, evaluation, isolation, recovery, library and links OK');
 const touch=await openStudio(browser,360,680,true);
 await touch.evaluate(()=>vdOpenPractice('synth'));
 await touch.locator('#vdPractice #unit').selectOption('adsr');
 assert.equal(await touch.locator('#vdPractice dialog').evaluate(el=>el.scrollWidth-el.clientWidth),0);
 await touch.locator('#vdPractice #close').tap();
 await touch.locator('#vdPractice').waitFor({state:'detached'});
 await touch.close();
 // Inject private test access in this page only, without a public DSP hook.
 const script=require('fs').readFileSync(require('path').join(__dirname,'../academy-lab.js'),'utf8');
 await p.addScriptTag({content:script.replace('window.vdPractice=function','window.labTest={units:units.filter(u=>!u.course&&!u.studio),render,values,match,example,measured};window.vdPractice=function')});
 console.log(await p.evaluate(async()=>{
  const {units,values,render,match}=window.labTest;let total=0;
  if(units.length!==77)throw Error('Expected 23 + 34 + 20 exercises');
  for(const u of units){
   const goal=values(u,true),a=await render(u,goal);
   for(const c of [...u.controls,null]){
    const z=!c&&u.vocal?labTest.measured(labTest.example()):await render(u,c?{...goal,[c.key]:c.start}:values(u));
    const [x,y]=match([a,z]);let d=0;
    for(const j of [0,1]){
     const X=x.buffer.getChannelData(j),Y=y.buffer.getChannelData(j);
     for(let i=0;i<Math.max(X.length,Y.length);i++)d+=((X[i]??0)*x.gain-(Y[i]??0)*y.gain)**2
    }
    if(!(d>1e-7))throw Error('Inert control '+u.id+' / '+c?.key);
    if(!c){
     for(const side of [x,y]){
      const pcm=[0,1].map(j=>side.buffer.getChannelData(j).map(s=>s*side.gain));
      const sr=side.buffer.sampleRate;
      const m=__vdAnalyzePcm(pcm.map(x=>{const a=new Float32Array(Math.max(x.length,Math.ceil(sr*.45)));a.set(x);return a}),sr);
      if(!(Math.abs(m.lufsI-side.target)<.15&&m.truePeakDb< -1.95))throw Error(u.id+' / '+JSON.stringify([m.lufsI,side.target,m.truePeakDb]));
     }
    }else total++
   }
  }
  return {controls:total,comparisons:units.length}
 }));
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
