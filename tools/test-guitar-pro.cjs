// Run with Playwright Chromium, as in test-piano.cjs.
const assert=require('node:assert/strict');
const {chromium,errors,openStudio,settle}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await openStudio(browser,1440,900,false);
  await page.evaluate(()=>{
   const d=VigilioDAW;d.loadTemplate('empty_master');d.addVInstTrack('vguitarpro',null,{starter:true});
  });
  await settle(page);
  const stats=await page.evaluate(async()=>{
   const d=VigilioDAW,g=VigilioGuitar,p=g.defaults;
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   const peak=a=>a.reduce((v,x)=>Math.max(v,Math.abs(x)),0);
   const rms=a=>Math.sqrt(a.reduce((v,x)=>v+x*x,0)/a.length);
   const render=async(notes,params={},sr=48000,seconds=1)=>{
    const ctx=new OfflineAudioContext(1,Math.ceil(sr*seconds),sr);
    const tr={pluginId:'vguitarpro',id:'g',pluginParams:params};
    for(const [n,t,dur,art,extra] of notes)d.triggerVInstNote(ctx,tr,n,103,t,dur,ctx.destination,{offline:true,bpm:120,art,...extra});
    return (await ctx.startRendering()).getChannelData(0);
   };
   let cases=0;
   for(const sr of [44100,48000,96000])for(const model of Object.keys(g.models)){
    const x=await render([[40,0,.2],[64,.26,.2],[83,.52,.2]],{model},sr);
    for(const start of [0,.26,.52]){
     const a=peak(x.slice(sr*start,sr*(start+.2)));
     check(a>.001&&a<1,model+' peak at '+sr+' '+a);
    }
    cases++;
   }
   const attack=await render(Array.from({length:6},(_,i)=>[69,i*.25,.22]),{},48000,1.6);
   const levels=Array.from({length:6},(_,i)=>rms(attack.slice(i*12000,i*12000+9000)));
   check(Math.min(...levels)>.8*Math.max(...levels),'voice stealing fades previous notes');
   const sustain=await render([[40,0,15]],{sustain:170},44100,15.5);
   for(const sec of [1,4,8,14])check(rms(sustain.slice(sec*44100,(sec+.2)*44100))>.00005,'sustain '+sec);
   check(!peak(sustain.slice(15.32*44100)),'tail stuck');
   const soft=await render([[57,0,4]],{tremolo:16},48000,4);
   const strong=await render([[57,0,4]],{tremolo:100},48000,4);
   check(rms(strong.slice(144000))>rms(soft.slice(144000))*2,'continuous tremolo');
   const fresh=await render([[57,0,2]],{},48000,2);
   const seek=await render([[57,0,.5,'',{elapsed:1.5}]]);
   check(rms(seek.slice(0,4800))<rms(fresh.slice(0,4800))*.65,'restarted attack on seek');
   for(const art of Object.keys(g.arts)){
    const a=peak(await render([[57,0,.6,art]]));
    check(art==='stop'?a===0:a>0&&a<1,'art '+art+' peak '+a);
   }
   // A held note must reserve its string, except when explicitly re-fretted.
   const rt=new OfflineAudioContext(1,48000,48000),tr={pluginId:'vguitarpro',pluginParams:{}};
   const struck=[59,60,62].map(n=>d.triggerVInstNote(rt,tr,n,102,0,.5,rt.destination,{held:true,offline:true}));
   check(new Set(struck.map(m=>m.string)).size===3,'live chord stole a sounding string');
   struck.forEach(m=>m.release(.3));
   await rt.startRendering();
   async function recorded(depth){
    const ctx=new OfflineAudioContext(1,48000,48000);
    const data=ctx.createBuffer(1,48000,48000);
    data.getChannelData(0).forEach((_,i,a)=>a[i]=Math.sin(i*.04)*.25);
    const clip={channels:[data.getChannelData(0)],sr:48000};
    const zone={rootMidi:57,assetId:'rr',loKey:0,hiKey:127,velLo:1,velHi:127};
    g.play(ctx,{...p,zones:[zone],engine:'Sample',tremolo:depth},57,110,0,.95,ctx.destination,
     {bpm:120,offline:true},{},()=>data,new Map([['rr',clip]]),()=>data);
    return (await ctx.startRendering()).getChannelData(0);
   }
   const low=await recorded(20),high=await recorded(100);
   check(Math.abs(rms(low.slice(0,5000))-rms(high.slice(0,5000)))<.0001,'changed initial attack');
   check(rms(high.slice(20000))>4*rms(low.slice(20000)),'recorded tremolo intensity');
   // Holding one key must not allocate 60 s of sample sources on key-down.
   const live=new AudioContext();
   try{
    await live.resume();
    const buf=live.createBuffer(1,live.sampleRate,live.sampleRate),sources=[];
    const media=new Map([['rr',{channels:[buf.getChannelData(0)],sr:live.sampleRate}]]);
    const zones=[{rootMidi:57,assetId:'rr',loKey:0,hiKey:127,velLo:1,velHi:127}];
    const m=g.play(live,{...p,zones,engine:'Hybrid',tremolo:90,division:'1/32'},57,105,live.currentTime,8,live.destination,
      {bpm:174,held:true,liveSources:sources},{},()=>buf,media,()=>buf);
    const count=()=>sources.filter(x=>x.buffer).length,first=count();
    check(first>1&&first<12,'unbounded tremolo sources');
    await new Promise(r=>setTimeout(r,360));
    check(count()>first,'tremolo stopped early');
    m.release(live.currentTime);
    const end=count();await new Promise(r=>setTimeout(r,220));
    check(end===count(),'tremolo continued after key-up');
   }finally{await live.close()}
   const open=g.shape(p,g.rhythm);
   check(open.map(x=>x.fret).join()==='0,2,2,1,0','open Am');
   check(g.positions(p,64).length===5,'E4 positions');
   check(g.strings({...p,model:'Eight String'}).length===8,'8 strings');
   const x=g.pattern(p,{...g.rhythm,steps:'DXU·',bars:2},120,16);
   check(x[5].art==='dead'&&x[6].string===1,'direction and muted hit');
   check(Math.abs(x[1].s*125-p.strumMs)<1e-6,'picking time');
   check(g.parse('E2_s6_palmMute_v2_rr1.flac').part==='palmMute','sample articulation');
   return {cases,techniques:Object.keys(g.arts).length,patterns:Object.keys(g.patterns).length};
  });
  console.log(stats);
  assert.equal(stats.cases,72);
  await page.locator('.gp [data-viopenfloat]').first().click();await settle(page);
  const gp=page.locator('.vd-pwin-body .gp').first();
  const click=async s=>{await gp.locator(s).first().click();await settle(page)};
  const tab=n=>click('[data-gpt="'+n+'"]');
  const button=id=>click('[data-gp="'+id+'"]');
  const state=()=>page.evaluate(()=>VigilioDAW.getProject().tracks[0].pluginParams);
  const visuals=await gp.evaluate(el=>{
   const g=VigilioGuitar,tr=VigilioDAW.getProject().tracks[0],notes=g.shape(tr.pluginParams,g.rhythm);
   const pitches=new Map(notes.map(x=>[x.p,{meta:x}]));
   g.visual(el.parentNode,tr,new Set(pitches.keys()),64,{snap:{pitches}});
   const active=el.querySelectorAll('[data-gp-wire].hit').length;
   const frets=el.querySelectorAll('[data-gpn].hit').length;
   g.visual(el.parentNode,tr,new Set(),null);
   return [active,frets,el.querySelectorAll('.hit,.ringing').length];
  });
  assert.deepEqual(visuals,[5,5,0]);
  assert.equal(await gp.locator('[data-gp-model]').count(),0);
  await button('gallery');
  for(const [family,count] of [['Electric',13],['Acoustic',7],['Nylon',4]]){
   await click('[data-family="'+family+'"]');
   assert.equal(await gp.locator('[data-gp-model]').count(),count);
   assert.equal(await gp.locator('[data-gp-wire]').count(),6);
  }
  await click('[data-gp-model="Classical Nylon"]');
  assert.equal((await state()).model,'Classical Nylon');
  assert.equal(await gp.locator('[data-gp-model]').count(),0);
  await button('gallery');await click('[data-exit]');
  assert.equal((await state()).model,'Classical Nylon');
  assert.equal(await gp.locator('[data-gp-model]').count(),0);
  const models=await page.evaluate(()=>Object.entries(VigilioGuitar.models).map(([name,m])=>[name,m[1]]));
  const finishes=new Set();
  for(const [model,strings] of models.reverse()){
   await gp.locator('[data-visel=model]').selectOption(model);await settle(page);
   const wires=model==='Twelve String'?12:strings;
   assert.equal(await gp.locator('[data-gp-wire]').count(),strings);
   assert.equal(await gp.locator('[data-gp-wire] path').count(),wires);
   assert.equal(await gp.locator('.gp-art').getAttribute('aria-label'),model+' · '+wires+' cuerdas');
   finishes.add(await gp.locator('.gp-art').evaluate(svg=>[...svg.querySelectorAll('radialGradient stop')].map(x=>x.getAttribute('stop-color')).join()));
   assert.ok(await gp.evaluate(el=>el.scrollWidth<=el.clientWidth));
  }
  assert.equal(finishes.size,24);
  await gp.locator('[data-visel=model]').selectOption('Vintage Single Coil');await settle(page);
  const win=gp.locator('xpath=ancestor::*[contains(@class,"vd-pwin ")]').first();
  const width=await win.evaluate(el=>el.style.width);
  await win.evaluate(el=>el.style.width='350px');
  for(let i=0;i<6;i++){
   await tab(i);
   assert.ok(await gp.evaluate(el=>el.scrollWidth<=el.clientWidth),'overflow in guitar view '+i);
  }
  await win.evaluate((el,w)=>el.style.width=w,width);
  await tab(0);
  const capo=async n=>gp.locator('[data-vip=capo]').evaluate((el,n)=>{
   el.value=n;el.dispatchEvent(new Event('input',{bubbles:true}));
  },n);
  await capo(2);
  assert.equal(await gp.locator('.gp-grid b').first().textContent(),'F♯4');
  assert.equal(await gp.locator('[data-gpn]').count(),120);
  await capo(0);
  assert.equal(await gp.locator('[data-gpn]').count(),132);
  await button('ref');await gp.locator('[data-visel=model]').selectOption('Dreadnought');
  await settle(page);await button('ab');assert.equal((await state()).model,'Vintage Single Coil');
  await click('[data-gpn="64"][data-string="2"]');
  await tab(2);
  await gp.locator('[data-gpr=style]').selectOption('Chicha');await settle(page);
  await button('play');await page.waitForTimeout(180);await button('stop');
  await button('insert');await tab(5);
  const first=await gp.locator('[data-tabnote]').count();assert.ok(first>=10);
  await click('[data-tabnote="0"]');
  await gp.locator('[data-tab-edit]').selectOption('5');
  await gp.locator('[data-gp-fret]').fill('2');await button('edit');
  const n=await page.evaluate(()=>VigilioDAW.getProject().clips.at(-1).notes[0]);
  assert.equal(n.p,47);assert.equal(n.string,5);
  await tab(4);
  assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').filter(e=>e.name.includes('/assets/guitar/')).length),0);
  for(const [bank,count] of [['electric',17],['acoustic',37],['nylon',28]]){
   await click('[data-gp-bank="'+bank+'"]');
   await page.waitForFunction(b=>VigilioDAW.getProject().tracks[0].pluginParams.zones.some(x=>x.library===b),bank,{timeout:15000});
   assert.equal((await state()).zones.length,count);
  }
  const impulse=Buffer.from(await page.evaluate(async()=>{
   const wav=new AudioBuffer({length:2205,numberOfChannels:2,sampleRate:44100});
   for(let i=0;i<2;i++){const x=wav.getChannelData(i);x[0]=.65;x[39]=.2;x[90]=-.12}
   return [...new Uint8Array(await vdAcademyTools.arrWav(wav).arrayBuffer())];
  }));
  await tab(3);
  for(const slot of [1,2]){
   const chooser=page.waitForEvent('filechooser');
   await button(slot===1?'ir':'ir2');
   await (await chooser).setFiles({name:'Cab_'+slot+'.wav',mimeType:'audio/wav',buffer:impulse});
   await page.waitForFunction(slot=>VigilioDAW.getProject().tracks[0].pluginParams.zones.some(z=>z.ir===slot),slot);
   await settle(page);
  }
  await gp.locator('[data-gp-blend]').fill('37');
  await gp.locator('[data-gp-blend]').dispatchEvent('change');
  await settle(page);
  assert.equal((await state()).irBlend,37);
  await button('fx-gate');
  assert.ok(await page.evaluate(()=>VigilioDAW.getProject().tracks[0].devices.some(d=>d.type==='gate')));
  await page.evaluate(()=>{VigilioDAW.getProject().tracks[0].devices.find(d=>d.type==='gate').on=false});
  const result=await page.evaluate(async()=>{
   const d=VigilioDAW,p=d.getProject();p.bars=2;
   const render=async()=>(await d.renderOffline(48000,2)).getChannelData(0);
   const diff=(a,b)=>a.reduce((v,x,i)=>Math.max(v,Math.abs(x-b[i])),0);
   const before=await render();
   p.tracks[0].pluginParams.engine='Physical';
   const dry=await render();
   p.tracks[0].pluginParams.engine='Hybrid';
   const pack=await d.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   if(!pack.ok)throw Error(pack.error);
   const r=await d.loadProjectPackage(new File([pack.blob],'Guitar.vdawpack'),{quiet:true});
   if(!r.ok)throw Error(r.error);
   const again=await render();
   return {diff:diff(before,again),hybrid:diff(before,dry),size:pack.blob.size,notes:d.getProject().clips.at(-1).notes.length};
  });
  console.log(result);
  assert.ok(result.diff<.0001&&result.hybrid>.001&&result.size>2000000);
  assert.equal((await state()).irBlend,37);
  assert.equal((await state()).zones.filter(x=>x.ir).length,2);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
